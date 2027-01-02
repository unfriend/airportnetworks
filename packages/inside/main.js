//#from e1_head
HOST.register('inside',(function STORY(HOST){
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
const KEY='inside';
const pkgUrl=file=>(HOST.pkgUrl?HOST.pkgUrl(KEY,file):`packages/${KEY}/${file}`);
const pkgMeta=()=>(HOST.packages&&HOST.packages.get(KEY))||(HOST.meta&&HOST.meta(KEY))||null;
//#use CARD TURN MODELS LENS FXK fxMakers FXMELT wayPath fxLight
const SETS={};
const MARK={"rest":5.8};
const FACTS=(()=>({tall:[167,182]}))();
const FITS={"plinth":0.06,"w":{"x":-0.55,"tall":1.703,"site":{"liver":[-0.0727,1.1192,0.0863],"heart":[0.0431,1.2269,0.0871],"muscle":[-0.1771,1.1746,-0.0036],"brain":[0.02108,1.66963,0.00457],"nose":[-0.0089,1.4874,0.0472]},"arm":{"shoulder":[-0.1615,1.3048,-0.0152],"elbow":[-0.1898,1.068,-0.035],"wrist":[-0.2556,0.8585,-0.0119]},"lean":[0.02411,-0.00073,0.03988,0.99891]},"m":{"x":0.55,"tall":1.846,"site":{"liver":[-0.054,1.271,0.1128],"heart":[0.0583,1.3634,0.1008],"muscle":[-0.2138,1.3179,0.0414],"brain":[0.04868,1.80974,0.03712],"nose":[0.0102,1.639,0.0821]},"arm":{"shoulder":[-0.196,1.4606,0.0024],"elbow":[-0.2283,1.2012,-0.0158],"wrist":[-0.2744,0.9407,0.0338]},"lean":[0.02899,0.02884,-0.02777,0.99878]}};
const OUTSIDE=(()=>{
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
if(typeof module!=='undefined')module.exports={OUTSIDE};
const WAYS={};
const TREE_POSE=11;
function treeOf({fit,ways,xr=false,eye=1.6,trunk=null}){
 const D=Math.PI/180,{min,max,abs,log10,hypot,pow,exp,cos,sin}=Math,cl=(v,a,b)=>(v<a?a:v>b?b:v),sm=x=>{x=cl(x,0,1);return x*x*x*(x*(6*x-15)+10);};
 const N=TREE_POSE,pose=()=>new Float64Array(N),R=6371000;
 const yaw=lw=>(xr?0:cl(8*(lw-1.1),0,47)),HALL=xr?[[0,eye/.45,0],0,0]:[[0,.97,0],.04,3.5],NEAR=1.75,HOME=xr?[[-.28,eye,NEAR],-.35,0]:null;
 const RISE=xr?eye/.45-1.6:0,rise=lw=>RISE*sm((lw+.33)/.33)*sm((.55-lw)/.5);
 const TRUNK=trunk?trunk({xr,eye}):[[6.95,[0,-R,0],42],[6.7,[0,-R,0],90],[6.0,[0,0,0],90],[5.7,[0,0,0],90],[3.7,[0,0,0],55],[2.6,[0,0,0],52],[1.5,[0,.4,0],42],[.75,[0,xr?2:1,0],29],[.3,[0,xr?2.6:.97,0],xr?8:12],[HALL[1],HALL[0],HALL[2]]];
 const TOP=TRUNK[0][0],CLEAR=-.95;
 const SLOW=[[.75,.28,.6]];
 const rails=new Map(),fig=w=>fit[w],turnY=(v,d,o)=>{const c=cos(d*D),s=sin(d*D),x=v[0],z=v[2];o[0]=c*x+s*z;o[1]=v[1];o[2]=c*z-s*x;return o;};
 const intoFig=(w,W,organ,p,o)=>{const S=fig(w).site[organ],k=(W.size&&W.size[w])||1;turnY(p,W.face||0,o);for(let c=0;c<3;c++)o[c]=S[c]+k*o[c];return o;};
 const intoWorld=(w,p,d,o,up=0)=>{turnY(p,d,o);o[0]+=fig(w).x;o[1]+=fit.plinth+up;return o;};
 function rail(id){
 let r=rails.get(id);if(r)return r;
 const[who,organ,fork]=id.split('.'),W=organ&&ways[organ],one=who==='w'||who==='m';
 if(one&&organ&&!W)throw Error('no way to '+id);
 const keys=TRUNK.map(k=>({lw:k[0],f:xr&&k[0]<.3?[k[1][0]-.27*sm((.3-k[0])/.3),k[1][1],k[1][2]]:k[1],p:k[2],y:k.length>3?k[3]:yaw(k[0]),a:0}));if(HOME)keys.push({lw:HOME[1],f:HOME[0],p:HOME[2],y:0,a:0});
 const home=keys[keys.length-1].lw,hand=W?W.hand:0,t0=min(home,.02)-.02,turn=W?W.turn||0:0,t1=max(hand+.04,min(t0-.3,hand+.25,t0-abs(turn)/160)),T0=t0;
 if(one){
 const F=fig(who),at=(q,a)=>({lw:q[0],l:intoFig(who,W,organ,q[1],[0,0,0]),p:q[2],y:q[3]||0,a});
 if(!W)keys.push({lw:xr?-.36:-.12,l:xr?[0,eye-fit.plinth,NEAR]:[0,.56*F.tall,0],p:xr?0:3,y:0,a:1});
 else{
 const f=fork&&W.forks&&W.forks[fork];if(fork&&!f)throw Error('no way to '+id);
 for(const q of W.keys)if(!f||q[0]>f.from)keys.push(at(q,1));if(f)for(const q of f.keys)keys.push(at(q,1));
 }
 }
 keys.forEach((k,i)=>{if(i&&!(k.lw<keys[i-1].lw))throw Error(`the way to ${id}: its key at lw ${k.lw} does not narrow (after ${keys[i-1].lw})`);});
 const n=keys.length,bottom=keys[n-1].lw,wt=[0,0,0],a3=[0,0,0],b3=[0,0,0],raw=pose();
 const theta=lw=>(W?turn*sm((T0-lw)/(T0-t1)):0);
 function rawAt(lw){
 const x=cl(lw,bottom,TOP),th=theta(x);let i=0;while(i<n-2&&keys[i+1].lw>x)i++;
 const a=keys[i],b=keys[i+1],d=b.lw-a.lw,u=(x-a.lw)/d,g=(pow(10,d*u)-pow(10,d))/(1-pow(10,d)),A=a.l?intoWorld(who,a.l,th,a3,rise(x)):a.f,B=b.l?intoWorld(who,b.l,th,b3,rise(x)):b.f;
 for(let c=0;c<3;c++)raw[c]=B[c]+(A[c]-B[c])*g;
 raw[4]=a.p+(b.p-a.p)*u;raw[5]=a.y+(b.y-a.y)*u;raw[8]=a.a+(b.a-a.a)*(1-g);return raw;
 }
 const M=9,n2=2*Math.ceil((TOP-bottom)/.0266),g=(TOP-bottom)/n2,G=new Float64Array(n2*N+N),Q=new Float64Array((n2+1)*7),ks=Array.from({length:2*M+1},(_,i)=>{const x=(i-M)/M*2.4;return exp(-x*x/2);}),vs=ks.map((k,i)=>k*pow(10,2*g*(i-M)));let made=0,seen=0;
 const node=i=>{const q=rawAt(TOP-g*i),k=7*i;Q[k]=q[0];Q[k+1]=q[1];Q[k+2]=q[2];Q[k+3]=q[4];Q[k+4]=q[5];Q[k+5]=q[8];};
 function even(i){
 const near=min(1,min(i,n2-i)/(2*M)),o=i*N;let s=0,sw=0,p=0,y=0,a=0;wt[0]=wt[1]=wt[2]=0;
 for(let j=-M;j<=M;j++){const z=i+2*j*near,z0=min(n2-1,Math.floor(z)),u=z-z0,k=ks[j+M],v=near===1?vs[j+M]:k*pow(10,2*g*j*near),A=7*z0,B=A+7;s+=k;sw+=v;for(let c=0;c<3;c++)wt[c]+=v*(Q[A+c]+(Q[B+c]-Q[A+c])*u);p+=k*(Q[A+3]+(Q[B+3]-Q[A+3])*u);y+=k*(Q[A+4]+(Q[B+4]-Q[A+4])*u);a+=k*(Q[A+5]+(Q[B+5]-Q[A+5])*u);}
 const lw=TOP-g*i,th=theta(lw);for(let c=0;c<3;c++)G[o+c]=wt[c]/sw;G[o+3]=lw;G[o+4]=p/s;G[o+5]=y/s;G[o+6]=who==='w'?th:0;G[o+7]=who==='m'?th:0;G[o+8]=who==='w'?a/s:0;G[o+9]=who==='m'?a/s:0;G[o+10]=rise(lw);
 if(xr&&W&&W.sink){const k=sm((W.sink[0]-lw)/(W.sink[0]-W.sink[1]))*pow(10,lw),e=G[o+5]*D;G[o+1]+=k*W.sink[2];G[o]+=k*W.sink[3]*sin(e);G[o+2]-=k*W.sink[3]*cos(e);}
 if(xr&&W&&W.aside){const L=W.aside;let j=0;while(j<L.length-2&&L[j+1][0]>lw)j++;const a=L[j],b=L[j+1],u=sm((a[0]-lw)/(a[0]-b[0])),k=pow(10,lw),x=k*(a[1]+(b[1]-a[1])*u),e=G[o+5]*D;G[o]-=x*cos(e);G[o+2]-=x*sin(e);G[o+1]-=k*(a[2]+(b[2]-a[2])*u);}
 }
 r={id,who:one?who:'',organ:W?organ:'',fork:fork||'',end:id,bottom,home,turn,W,theta,G,n:n2,
 make(most){let k=most;while(seen<=n2&&k-- >0)node(seen++);if(seen>n2)while(made<=n2&&k-- >0)even(made++);return made<=n2;},
 at(lw,o){
 if(made<=n2)this.make(Infinity);lw=cl(lw,bottom,TOP);const x=(TOP-lw)/g,i=min(n2-1,Math.floor(x)),u=x-i,v=1-u,A=i*N,B=A+N,Z=i?A-N:A,C=i<n2-1?B+N:B,hz=i? .5:1,hc=i<n2-1? .5:1;
 for(let c=0;c<N;c++){const a=G[A+c],b=G[B+c],d=b-a,ta=(b-G[Z+c])*hz,tb=(G[C+c]-a)*hc;o[c]=a+d*u*u*(3-2*u)+u*v*(ta*v-tb*u);}
 o[3]=lw;return o;
 }};
 {const f=fork&&W&&W.forks&&W.forks[fork],t=(f&&f.tip)||(W&&W.tip),T=t&&t[xr?'xr':'page'];r.tip=T?lw=>T[2]*sm((T[0]-lw)/(T[0]-T[1])):()=>0;}
 rails.set(id,r);return r;
 }
 const _r=new Float64Array(4);
 function apart(a,b,o=_r){const w=pow(10,(a[3]+b[3])/2);o[0]=b[3]-a[3];o[1]=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/w;o[2]=hypot(b[4]-a[4],b[5]-a[5]);o[3]=max(abs(b[6]-a[6]),abs(b[7]-a[7]));return hypot(o[0],o[1]/2.3,o[2]/60,o[3]/90);}
 const _t=[0,0,0],_u=[0,0,0];
 function turned(p,tw,tm,o){
 if(o!==p)o.set(p);
 for(const[w,i,d]of[['w',8,tw-p[6]],['m',9,tm-p[7]]])if(p[i]>0&&d){_t[0]=p[0]-fig(w).x;_t[1]=0;_t[2]=p[2];turnY(_t,d,_u);o[0]+=p[i]*(_u[0]-_t[0]);o[2]+=p[i]*(_u[2]-_t[2]);}
 o[6]=tw;o[7]=tm;return o;
 }
 function over(w0,w1,d,rho=1.25){
 if(d<1e-6*min(w0,w1)){const k=Math.log(w1/w0);return(t,o)=>{o[0]=t;o[1]=w0*exp(k*t);return o;};}
 const r2=rho*rho,b=i=>(w1*w1-w0*w0+(i?-1:1)*r2*r2*d*d)/(2*(i?w1:w0)*r2*d),r=i=>{const x=b(i);return x>0?-Math.log(x+Math.sqrt(x*x+1)):Math.log(-x+Math.sqrt(x*x+1));},r0=r(0),r1=r(1),S=(r1-r0)/rho;
 return(t,o)=>{const s=t*S;o[0]=cl(w0/r2*(Math.cosh(r0)*Math.tanh(rho*s+r0)-Math.sinh(r0))/d,0,1);o[1]=w0*Math.cosh(r0)/Math.cosh(rho*s+r0);return o;};
 }
 const STEP=.02,H=2.2;
 const all=it=>{let r;while(!(r=it.next()).done);return r.value;};
 function*finish(L,goalAt,halfAt,ra,rb){
 const n=L.length,P=new Float64Array(n*N),s=new Float64Array(n);L.forEach((p,i)=>{P.set(p,i*N);s[i]=i?s[i-1]+max(1e-7,apart(L[i-1],p)):0;});
 const K=new Float64Array(n),U=[2.3,2.3,2.3,1,60,60,90,90],dirAt=(i,k,o)=>{const w=pow(10,(P[i*N+3]+P[k*N+3])/2),d=s[k]-s[i]||1;for(let c=0;c<8;c++)o[c]=(P[k*N+c]-P[i*N+c])/(c<3?w:1)/U[c]/d;return o;},d0=new Float64Array(8),d1=new Float64Array(8);
 yield;for(let i=1;i<n-1;i++){if(!(i%40))yield;let a=i-1,b=i+1;while(a>0&&s[i]-s[a]<.03)a--;while(b<n-1&&s[b]-s[i]<.03)b++;dirAt(a,i,d0);dirAt(i,b,d1);let q=0;for(let c=0;c<8;c++)q+=(d1[c]-d0[c])**2;K[i]=Math.sqrt(q)/((s[b]-s[a])/2);}
 let j=0;const a=pose(),b=pose();
 const find=x=>{if(!(s[j]<=x&&(j>=n-2||x<s[j+1]))){let i=0,k=n-1;while(k-i>1){const m=(i+k)>>1;if(s[m]<=x)i=m;else k=m;}j=i;}return min(j,n-2);};
 return{n,s,P,len:s[n-1],goal:s[goalAt],half:s[halfAt],from:ra,to:rb,rail:x=>(x<s[halfAt]?ra:rb),
 at(x,o){
 x=cl(x,0,s[n-1]);const i=find(x),h=s[i+1]-s[i],u=(x-s[i])/h,v=1-u,A=i*N,B=A+N,Z=i?A-N:A,C=i<n-2?B+N:B,hz=s[i+1]-s[i?i-1:0],hc=s[i<n-2?i+2:i+1]-s[i];
 for(let c=0;c<N;c++){const a=P[A+c],b=P[B+c],ta=(b-P[Z+c])/hz*h,tb=(P[C+c]-a)/hc*h,d=b-a;o[c]=a+d*u*u*(3-2*u)+u*v*(ta*v-tb*u);}
 return o;
 },
 bend(x){const i=find(cl(x,0,s[n-1]));return max(K[i],K[i+1]);},
 rate(x,o){const h=.03,x0=cl(x-h,0,s[n-1]),x1=cl(x+h,0,s[n-1]),d=x1-x0||1;this.at(x0,a);this.at(x1,b);apart(a,b,o);for(let c=0;c<4;c++)o[c]/=d;return o;},
 where(lw){let i=halfAt,k=n-1;if(P[k*N+3]>=lw)return s[k];while(k-i>1){const m=(i+k)>>1;if(P[m*N+3]>lw)i=m;else k=m;}const x=P[i*N+3],y=P[k*N+3];return s[i]+(s[k]-s[i])*cl((x-lw)/(x-y||1),0,1);}};
 }
 const whole=new Map();
 function*warming(){for(const e of ends()){const r=rail(e);yield;while(r.make(16))yield;yield*lining(r);}}
 let warmed=null;function warm(most){warmed=warmed||warming();for(let i=0;i<most;i++)if(warmed.next().done)return false;return true;}
 function*lining(r){let L=whole.get(r.id);if(L)return L;const P=[];while(r.make(16))yield;for(let i=0;i<=r.n;i+=2)P.push(r.G.subarray(i*N,i*N+N));L=yield*finish(P,0,0,r,r);L.whole=true;whole.set(r.id,L);return L;}
 const line=r=>whole.get(r.id)||all(lining(r));
 const on=(p,r,most=1e-3)=>{if(p[3]<r.bottom-1e-6||p[3]>TOP+1e-6)return false;const q=r.at(p[3],pose());return apart(p,q)<most;};
 function clear(ra,rb){
 if(ra.organ&&ra.who===rb.who&&ra.organ===rb.organ){const a=pose(),b=pose();for(let lw=max(ra.bottom,rb.bottom);lw<CLEAR;lw+=.05){ra.at(lw,a);rb.at(lw,b);if(apart(a,b)<.35)return lw;}}
 return CLEAR;
 }
 const path=(P0,r0,r1,lw)=>all(walk(P0,r0,r1,lw)),walk=(P0,r0,r1,lw)=>walking(Float64Array.from(P0),r0,r1,lw);
 function*walking(P0,r0,r1,lw){
 while(r0.make(16)||r1.make(16))yield;
 lw=cl(lw,r1.bottom,TOP);if(r0!==r1&&on(P0,r0)&&!on(P0,r1)&&lw>=r0.bottom&&on(r1.at(lw,pose()),r0))r1=r0;
 if(on(P0,r1,.1)){const L=yield*lining(r1);return Object.assign(Object.create(L),{goal:L.where(lw),start:L.where(P0[3]),goalOf:L.where});}
 const L=[Float64Array.from(P0)],c=clear(r0,r1),up=on(P0,r0)&&P0[3]<c?c:P0[3];
 if(up>P0[3])for(let i=1,n=Math.ceil((up-P0[3])/STEP);i<=n;i++){if(!(i%40))yield;L.push(r0.at(P0[3]+(up-P0[3])*i/n,pose()));}
 const j0=L.length-1,A=L[j0],lb=max(lw,min(c,A[3]+9)),B=r1.at(lb,pose()),t0=[A[6],A[7]],t1=[B[6],B[7]],a=pose(),b=pose(),w=[0,0];
 const go=over(H*pow(10,A[3]),H*pow(10,B[3]),hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2])),m=160,C=[];
 for(let i=0;i<=m;i++){if(!(i%20))yield;const t=i/m,e=sm(t),tw=t0[0]+(t1[0]-t0[0])*e,tm=t0[1]+(t1[1]-t0[1])*e,q=pose();go(t,w);turned(A,tw,tm,a);turned(B,tw,tm,b);for(let k=0;k<N;k++)q[k]=a[k]+(b[k]-a[k])*(k<3?w[0]:k>7?w[0]:e);q[3]=log10(w[1]/H);q[6]=tw;q[7]=tm;C.push(q);}
 for(let i=1;i<=m;i++)L.push(C[i]);
 const j1=L.length-1,more=Math.ceil((lb-r1.bottom)/STEP);for(let i=1;i<=more;i++){if(!(i%40))yield;L.push(r1.at(lb+(r1.bottom-lb)*i/more,pose()));}
 const raw=yield*finish(L,j1,(j0+j1)>>1,r0,r1),out=yield*round(raw,[raw.s[j0],raw.s[j1]]),there=out.goal,off=(s,x)=>abs(out.at(s,a)[3]-x);out.goalOf=x=>{const s=x<lb+1e-6?out.where(x):there;return x<lb-1e-6||off(s,x)<off(there,x)-1e-3?s:there;};
 out.goal=out.goalOf(lw);settle(out,out.goal,r1.at(lw,B));out.start=0;return out;
 }
 function settle(W,g,B){const p=W.at(g,pose()),k=pow(10,p[3]);if(apart(p,B)>1e-4)for(let i=0;i<W.n;i++){const u=(W.s[i]-g)/.5,h=abs(u)<1?(1-u*u)*(1-u*u):0,A=i*N;if(h)for(let c=0;c<N;c++)W.P[A+c]+=h*(B[c]-p[c])*(c<3?min(1,pow(10,W.P[A+3])/k):1);}}
 function*round(W,at){
 let src=W;const G=10,D=.02;for(const j of at){
 const w=min(.45,j/2,(W.len-j)/2);if(w<.02)continue;const L=[],q=pose();let half=0,goal=0;const n=Math.ceil(src.len/D);
 for(let i=0,c=0;i<=n;i++){
 const x=src.len*i/n,u=(x-j)/(2*w),h=abs(u)<1?w*(1-u*u)*(1-u*u):0,p=src.at(x,pose());if(x<=src.half)half=i;if(x<=src.goal)goal=i;c+=h>0?12:1;if(c>40){c=0;yield;}
 if(h>0){const lw=p[3];let g=0,sw=0;p.fill(0);for(let k=-G;k<=G;k++){const y=k/(G+1),e=(1-y*y)*(1-y*y),z=src.at(x+h*y,q),v=e*pow(10,lw-z[3]);g+=e;sw+=v;for(let c=0;c<N;c++)p[c]+=(c<3?v:e)*z[c];}for(let c=0;c<N;c++)p[c]/=c<3?sw:g;}
 L.push(p);
 }
 src=yield*finish(L,goal,half,W.from,W.to);
 }
 return src;
 }
 const ends=()=>{const o=[];for(const w of['w','m'])for(const k in ways){if(ways[k].figs&&!ways[k].figs.includes(w))continue;o.push(`${w}.${k}`);for(const f in ways[k].forks||{})o.push(`${w}.${k}.${f}`);}return o;};
 return{N,TOP,CLEAR,SLOW,HALL,HOME,home:xr?HOME[1]:HALL[1],figurines:xr?HALL[1]:null,rise,rail,line,path,walk,warm,turned,apart,over,ends,pose,intoFig,intoWorld,xr,eye};
}
{
 const B=(x,y,z=.3)=>{const a=40*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[x*1e-6,(y*c-z*s)*1e-6,(y*s+z*c)*1e-6];},T=[110.1,-774.6];
 const at=(x,y,h,word,side,dy)=>[h<.1?'br_block':'br_cell',(s,v)=>s.spot(v,x,y,h),word,side,dy],cut=(x,y,word,side,dy)=>['br_block',(s,v)=>s.spot(v,x,y,.02),word,side,dy],on=(x,y,word,side,dy)=>['br_rim',(s,v)=>s.spot(v,x,y,20),word,side,dy];
 WAYS.brain={
 hand:-1.0,rest:-.72,opens:'skull',melt:[-1.72,-1.78],turn:-105,face:105,size:{w:.89011,m:.97},
 keys:[[-.7,[0,-.045,-.02],8],[-1.0,[0,-.034,-.010],8],[-1.3,[0,-.016,-.002],6],[-1.6,B(-3000,-3600,6500),1],[-1.9,B(-3200,-3600,2200),-3],[-2.2,B(-2300,-2300),-3],[-2.45,B(-900,-1300),-4],[-2.65,B(-150,-900),-5],[-2.9,B(20,-640),-8],[-3.2,B(6,-640),-14],[-3.45,B(5,-760),-21],[-3.7,B(4,-845),-28],[-3.95,B(2,-816),-28],[-4.25,B(6,-788),-28],[-4.5,B(28,-775),-28],[-4.76,B(111,-783),-28],[-4.95,B(112.2,-780.4),-28],[-5.15,B(111,-777.2),-28],[-5.4,B(...T),-28],[-5.95,B(T[0]-.02,T[1]),-28],[-6.45,B(T[0]-.085,T[1]-.030),-28],[-7.0,B(T[0]-.062,T[1]-.012,.27),-24],[-7.5,B(T[0]-.042,T[1]-.0015,.246),-21]],
 marks:[['brain',.16],['layers',3e-3],['cell',2e-5],['thorn',1.2e-6],['bag',4e-8],['receptor',1.3e-8]],stops:{layers:-2.6,cell:-3.95,thorn:-5.12,synapse:-5.95,gap:-7.25},
 tags:{
 layers:[on(1300,-1500,'grey',1),on(1100,-3700,'white',1)],
 cell:[at(2,-752,6,'gold',1,.30),['br_grove',(s,v)=>s.spot(v,'beside'),'beside',1,.20],['br_grove',(s,v)=>s.spot(v,'vessel'),'smallvessel',1,-.2],['br_grove',(s,v)=>s.spot(v,'star'),'support',-1,.2]],
 thorn:[at(110.44,-774.96,.1,'thorn',1,-.24),at(110.46,-773.94,.1,'axon',1,.34),['br_cell',(s,v)=>(TRIP.own.lw>-5.15?s.spot(v,103.5,-774.9,1.2):null),'branch',-1,-.42]],
 synapse:[cut(110.36,-774.46,'bags',1,.02),cut(109.82,-773.99,'power',-1,.2)],
 gap:[['br_syn',(s,v)=>s.spot(0,v),'bag',-1,.20],['br_syn',(s,v)=>s.spot(1,v),'receptor',1,.2]],
 },
 cards:[[-1.42,'brain.cut'],[-2.48,'brain.layers'],[-3.5,'brain.cell'],[-4.5,'brain.thorn'],[-5.35,'brain.synapse'],[-6.6,'brain.gap']],
 };
}
{
 const UM=1e-6,NM=1e-9,T=[-.024714,.011473284,-.010532],at=(x,y,z)=>[T[0]+x,T[1]+y,T[2]+z];
 const cut=(x,y,z)=>(s,v)=>(s.place?s.place(x,y,z,v):null);
 const inside=what=>(s,v)=>(s.spot&&s.inner?s.spot(what,v):null);
 WAYS.nose={
 hand:-.6,rest:-.75,opens:'head',turn:-90,face:90,clear:-.6,melt:[-1.262,-1.33],
 keys:[[-.62,[-.045,-.012,0],3],[-1.02,[-.035,-.010,0],3],[-1.36,[-.027,.006,-.004],5],[-1.62,at(0,.0008,.001),7],[-1.85,at(0,.0006,.001),9],[-2.2,at(0,-.0006,0),14],[-2.7,at(0,-.00028,0),17],[-3.2,at(0,-80*UM,0),17],[-3.7,at(0,-20*UM,0),14],[-4.1,at(0,-7*UM,0),14],[-4.42,at(0,1*UM,0),18],[-4.68,at(0,6*UM,0),23]],
 aside:[[-1.4,0,0],[-2.5,.8,1.5],[-2.75,.9,1.45],[-3.15,.3,.85],[-4.0,0,0]],
 forks:{
 virus:{from:-4.45,keys:[[-4.7,at(0,5*UM,0),23],[-5.6,at(0,.4*UM,0),16],[-6.6,at(6*NM,80*NM,0),12],[-7.1,at(12*NM,72*NM,0),10],[-7.28,at(17*NM,79*NM,-20*NM),8],[-7.45,at(18*NM,80*NM,-20*NM),8]]},
 nucleus:{from:-4.6,keys:[[-4.95,at(.4*UM,-9*UM,0),17],[-5.3,at(1.2*UM,-15.6*UM,0),14],[-5.8,at(1.3*UM,-13.9*UM,0),13],[-6.3,at(1.3*UM,-12.95*UM,0),12],[-6.95,at(1.3*UM,-12.835*UM,0),14]]},
 },
 marks:[['head',.23],['nose',.05],['aircell',1.8e-5],['hair',7*UM],['virus',1.2e-7],['hook',1.35e-8]],
 cards:[[-1.0,'nose.inside'],[-2.27,'nose.lining'],[-3.65,'nose.carpet'],[-6.2,'nose.virus','virus'],[-7.2,'nose.parts','virus'],[-5.05,'nose.nucleus','nucleus'],[-6.4,'nose.gate','nucleus']],
 tags:{
 palate:[['',[-.136,.41,.01],'fold',1],['',[.637,-.167,.053],'palate',1,-.2]],
 lining:[['ns_cut',cut(215,-640,0),'glands',1,-.10],['ns_cut',cut(70,-1330,-30),'pool',1,-.12]],
 carpet:[['ns_cut',cut(-5,3.6,-.2),'hairs',-1,.34],['ns_cut',cut(4,8.4,-30),'slime',1,.34],['ns_cut',cut(18.5,-6,3.5),'goblet',1,-.02]],
 virus:[['virus',(s,v)=>v.fromArray(s.anchors.hook()).applyMatrix4(s.group.matrixWorld),'hook',-1,.56,.64],['',[1.0,-.40,.12],'sugar',1,.34]],
 parts:[['flu_in',inside('skin'),'fluskin',1,.30],['flu_in',inside('coat'),'flucoat',1,.10],['flu_in',inside('rod'),'flurod',1,-.34],['flu_in',inside('copier'),'copier',-1,.42]],
 nucleus:[['ns_nuc',cut(1.1,-4.6,0),'nucleus',1,.1],['ns_cut',cut(3.66,-6.95,0),'power',1,.08]],
 gate:[['ns_nuc',cut(-.015,.055,.02),'gate',-1,.24],['ns_nuc',cut(.082,.045,.02),'skin',1,.2]],
 },
 stops:{palate:-1.3,lining:-3.1,carpet:-4.5,'virus/virus':-7.1,'virus/parts':-7.28,'nucleus/nucleus':-5.3,'nucleus/gate':-6.95},
 };
}
{
 const roll=17.797*Math.PI/180,c=Math.cos(roll),s=Math.sin(roll),at=(x,y,z)=>[(x*c-y*s)*1e-6,(x*s+y*c)*1e-6,z*1e-6-2.6e-3];
 const SEAM=(x,y,z)=>at(-7.6+x,-22.6+y,4.75+z);
 const end=(x,y,z)=>at(-20.28+x,-2.9+y,5.6+z);
 let body=null;const motorAt=(set,v)=>{
 if(!body||body.of!==set){body={of:set,m:null};set.group.traverse(o=>{const u=o.material&&o.material.uniforms;if(u&&u.uHero&&u.uBone&&!u.uShade&&!o.geometry.attributes.iN0)body.m=o;});}
 const m=body.m;if(!m)return null;const[q,p]=m.material.uniforms.uBone.value;m.updateWorldMatrix(true,false);return v.set(-2,-6.5,-.4).applyQuaternion(q).add(p).applyMatrix4(m.matrixWorld);
 };
 const on=(x,y,z)=>(s,v)=>(s.level?v.set(x,y,z).applyMatrix4(s.level.g.matrixWorld):null);
 const wall=(x,y,z)=>(s,v)=>(s.wallAt&&TRIP.view.lw<-1.83?s.wallAt(v,x,y,z):null);
 WAYS.heart={
 hand:-.97,melt:[-1.495,-1.50],leave:[-1.02,-1.17],rest:-.75,turn:0,
 keys:[[-.7,[0,0,0],2,0],[-1.1,[-6e-3,-8e-3,0],2,0],[-1.5,[-8e-3,-12e-3,-.2e-3],1,0],[-1.9,[-4.6e-3,-4.2e-3,-.5e-3],0,0],[-2.2,[-2.0e-3,-2.6e-3,-.8e-3],1,0],[-2.5,[-.3e-3,-2.2e-3,-1.4e-3],3,0],[-2.8,[.2e-3,-1.85e-3,-2.2e-3],2,0],[-3.15,at(0,0,0),1,0],[-3.5,at(-8,-1,0),1,4],[-4,at(-19,-2.4,6),4,8],[-4.5,at(-20.9,-8.5,6),6,14],[-5,end(-.61,-1.9,.1),8,20],[-5.6,end(.28,-.40,0),12,24],[-6,end(.30,-.33,.02),12,22],[-6.35,end(.12,-.05,.02),11,28],[-6.8,end(.02,-.01,0),10,30],[-7.25,end(1e-3,-4e-3,0),8,24],
 [-7.6,end(.6e-3,-2.6e-3,0),5,14],[-8.0,end(.6e-3,-3.4e-3,0),5,12],[-8.2,end(.2e-3,-4.0e-3,0),5,12]],
 through:true,
 forks:{seam:{from:-4.0,keys:[[-4.0,at(-19,-2.4,6),4,8],[-4.35,SEAM(.3,.2,1),4,12],[-4.8,SEAM(-1.2,-2.0,0),2,16],[-5.3,SEAM(-.1,.2,0),-4,20],[-5.6,SEAM(.25,.75,0),-8,23],[-5.9,SEAM(.25,.22,0),-11,25],[-6.2,SEAM(.19,.04,0),-14,26],[-6.5,SEAM(.105,.09,0),-15,27],[-6.75,SEAM(.06,.11,0),-15,28]]}},
 marks:[['heart',.12],['heartcell',1.1e-4],['sarcomere',2.2e-6],['motor',1.9e-8]],
 tags:{
 wall:[['ht_wall',wall(-.3,14.5,.8),'fat',-1,.30],['ht_wall',wall(7.5,11,.8),'vessel',1,.16],['ht_wall',wall(.6,-1.6,-2.6),'muscle',1,-.42]],
 net:[['',[.14,.02,.03],'one',1,.30]],
 cell:[['',[-.25,.49,.126],'vessel',1,.26],['',[-.24,0,-.029],'powers',1,-.46]],
 rod:[['ht_rods',on(1000,250,40),'disc',1,.30],['ht_rods',on(260,60,20),'thick',1,.62],['ht_rods',on(850,-110,20),'thin',1,-.22],['ht_rods',on(0,-330,10),'middle',1,-.36]],
 seam:[['ht_seam',on(-.02,2.05,0),'seam',-1,.30],['ht_seam',on(1.12,.0,-.13),'step',1,-.30],['ht_seam',on(-1.5,1.32,0),'powers',-1,.22],['ht_seam',on(3.0,-.56,-.2),'rods',1,-.34]],
 doors:[['ht_seam',on(-.05,.37,0),'rivet',-1,.20],['ht_seam',on(-.09,.11,0),'rope',-1,.05],['ht_seam',on(.32,.004,-.08),'doors',1,.34]],
 motors:[['ht_rods',on(-215,-14,8),'motor',1,-.34],['ht_rods',on(-250,0,4),'thin',1,.42],['ht_rods',on(-345,27,11),'thick',1,.30]],
 motor:[['ht_motor',motorAt,'motor',-1,-.2],['ht_rods',on(-265,0,4),'thin',1,.34],['ht_rods',on(-275.8,6.3,1),'swing',-1,.22]],
 },
 stops:{wall:-1.9,net:-3.9,cell:-4.5,rod:-6.12,motors:-6.62,motor:-8.12,'seam/seam':-5.6,'seam/doors':-6.55},
 cards:[[-1.6,'heart.wall'],[-3.42,'heart.net'],[-4.1,'heart.cell'],[-5.55,'heart.rod'],[-6.4,'heart.motors'],[-7.5,'heart.motor'],[-4.95,'heart.seam','seam'],[-5.9,'heart.doors','seam']],
 };
}
{
const IN=[.0009,.0134,-.0032];
const cut=(x,y,z)=>(s,v)=>(s.place?s.place(x,y,z,v):null),spot=k=>(s,v)=>(s.spot?s.spot(k,v):null);
WAYS.liver={
 hand:-1.7,melt:[-1.872,-1.885],rest:-.55,turn:0,
 keys:[[-.75,[0,0,0],2],[-1.05,IN,0],[-1.6,IN,0],[-8.6,IN,0]],
 marks:[['liver',.16],['lobule',1.1e-3],['cell',2.5e-5],['nucleus',7e-6],['nucleosome',1.1e-8],['helix',2e-9]],
 tip:{page:[-1.6,-2.8,35],xr:[-2.1,-3.4,46]},sink:[-2.1,-3.2,1.08,.1],
 cards:[[-1.9,'liver.lobule'],[-4.25,'liver.cell'],[-5.6,'liver.nucleus'],[-6.85,'liver.spools'],[-7.7,'liver.helix']],
 tags:{
 lobule:[['lv_cut',cut(35,-20,-365),'vein',1,.2],['lv_cut',spot('pv'),'portal',1,-.16],['lv_cut',spot('ha'),'artery',1,.2],['lv_cut',spot('bd'),'bile',-1,.1]],
 cell:[['lv_cut',cut(-2.9,.1,-4.2),'nucleus',-1],['lv_cut',spot('power'),'power',-1,-.2]],
 nucleus:[['mol_nuc',cut(2.117,.03,-1.199),'gate',-1,.1],['mol_nuc',spot('thread'),'chr4',-1]],
 spools:[['mol_fibre',spot('spool'),'spool',1,.2],['mol_gene',spot('enzyme'),'enzyme',1,-.16]],
 helix:[['mol_gene',spot('dna'),'dna',1,.24],['mol_gene',spot('face'),'enzyme',-1,-.12],['mol_gene',spot('rna'),'rna',-1,-.1]],
 },
 stops:{lobule:-3.15,cell:-4.95,nucleus:-6.1,spools:-7.4,helix:-8},
};
}
{
 const F=[2.2511e-3,2.8543e-3,-7.6771e-3],X=[-.0005,1,-.0015],Z=[0,.0015,1],Y=[Z[1]*X[2]-Z[2]*X[1],Z[2]*X[0]-Z[0]*X[2],Z[0]*X[1]-Z[1]*X[0]],mix=(a,b,c)=>[0,1,2].map(i=>X[i]*a+Y[i]*b+Z[i]*c);
 const end=(x,y,z)=>[F[0]+x,F[1]+y,F[2]+z],um=(x,y,z)=>mix(x,y,z+1.75).map((v,i)=>F[i]+v*1e-6-Z[i]*1.75e-6);
 const deep=(x,y,z)=>um(x,y,z-1.75);
 const side=(lw,d,x=0)=>{const w=4.4e6*Math.pow(10,lw);return um(x-.05*w,.13*w,-d);};
 const D=Math.PI/180,from=(up,over=0)=>{const n=mix(Math.sin(up*D)*Math.cos(over*D),Math.sin(over*D),Math.cos(up*D)*Math.cos(over*D));return[Math.atan2(n[1],Math.hypot(n[0],n[2]))/D,-Math.atan2(n[0],n[2])/D];};
 const TURN=28,on=(lw,p,look)=>[lw,p,...look];
 const spot=(x,y,z)=>(s,v)=>(s.level?v.set(x,y,z).applyMatrix4(s.level.g.matrixWorld):null);
 const NERVE=from(4,-30),END=[64,0,1.39834],ONE=[64.256,-24.997,-4.6],hero=(x,y)=>um(END[0]+(ONE[0]+x)/1e3,-ONE[2]/1e3,END[2]+(ONE[1]+y)/1e3),NTIP={page:[-3.62,-4.9,100],xr:[-3.62,-4.9,100]};
 const SK=(x,y,z)=>um(8+x,-28.4+.803*y+.596*z,-15.3-.596*y+.803*z);
 WAYS.muscle={
 hand:-1.0,melt:[-1.84,-1.94],leave:[-.80,-1.0],rest:-.75,opens:'arm',turn:TURN,
 keys:[on(-.55,[-.02,-.02,0],[2,0]),on(-.95,[-.012,-.02,0],[4,0]),on(-1.25,[-7e-3,-8e-3,-6e-3],[16,-2]),on(-1.75,[-8e-3,-5e-3,-14e-3],[38,-6]),on(-2.05,end(-3.2e-3,-2e-3,-3e-3),[40,-10]),on(-2.5,end(-1.5e-3,-.4e-3,-.6e-3),[30,-14]),on(-3,side(-3,0,-400),[8,-26]),on(-3.6,side(-3.6,0),from(4,-30)),
 on(-4.4,side(-4.4,1.75),from(8,-22)),on(-5,side(-5,1.75),from(20,-14)),on(-5.6,side(-5.6,1.75),from(30,-10)),on(-6.05,side(-6.05,1.75,.20),from(30,-10)),on(-6.4,side(-6.4,1.75,.05),from(22,-12)),on(-6.8,deep(.02,.01,0),from(16,-13)),on(-7.25,deep(1e-3,-1e-3,0),from(16,-10)),
 on(-7.6,deep(1.8e-3,-1e-3,0),from(16,-5)),on(-8.0,deep(-.6e-3,-1.4e-3,0),from(12,-4)),on(-8.2,deep(-1e-3,-2e-3,0),from(12,-4))],
 forks:{nerve:{from:-3.6,stand:NERVE,tip:NTIP,keys:[[-3.6,side(-3.6,0),...NERVE],[-4.2,um(58,0,0),...NERVE],[-4.9,um(62,2,1),...NERVE],[-5.5,um(...END),...NERVE],[-6.6,um(...END),...NERVE],[-7.0,hero(-28,4),...NERVE],[-7.5,hero(-7,1),...NERVE],[-8.05,hero(0,1),...NERVE]]},
 skin:{from:-4.4,keys:[[-4.4,side(-4.4,1.75),...from(8,-22)],[-4.75,SK(-1,7,0),...from(10,-23)],[-5.15,SK(-.3,1.4,0),...from(12,-22)],[-5.6,SK(.0,.45,0),...from(11,-20)],[-6.05,SK(.05,.10,0),...from(10,-18)],[-6.5,SK(.0,.020,0),...from(9,-17)],[-7.05,SK(-.010,.004,.002),...from(8,-16)],[-7.45,SK(-.003,-.002,.004),...from(8,-14)],[-7.8,SK(-.0008,-.0028,.0045),...from(7,-10)],[-8.1,SK(-.0004,-.0032,.0045),...from(6,-8)]]}},
 marks:[['biceps',.2],['bundle',2.6e-3],['fibre',5.3e-5],['sarcomere',2.6e-6],['motor',1.9e-8]],
 stops:{cut:-1.75,bundle:-2.55,fibre:-3.7,inside:-4.6,rod:-6.05,motors:-6.62,motor:-8.12,'nerve/nerve':-4.9,'nerve/channel':-7.75,'skin/skin':-5.55,'skin/chain':-7.05,'skin/post':-7.98},
 tags:{
 cut:[['mu_cut',spot(2.25,3.05,-7.9),'bundle',1,.22],['mu_cut',spot(-2.72,1.0,-6.62),'twig',1,.62],['mu_cut',spot(-4.42,.8,-6.02),'vessel',-1,.50]],
 bundle:[['',[.352,.38,.1],'fibres',1,.40],['',[.28,-.245,.1],'sleeve',1,-.12],['mu_cut',spot(2.05,1.08,-6.78),'fat',1,-.36],['mu_cut',spot(8.62,.75,-8.18),'twig',1,.62]],
 fibre:[['',[.55,1.45,.05],'fibre',1,.25],['mu_fibre',spot(60,48,-32),'vessel',-1,.75]],
 inside:[['mu_cell',spot(-6.4,-3.9,7.05),'nucleus',1,.40],['mu_cell',spot(-27,1.5,6.6),'rods',1,-.30]],
 rod:[['mu_rods',spot(-1235,-60,60),'disc',1,-.16],['mu_rods',spot(400,-200,20),'thick',1,.1],['mu_rods',spot(1010,-240,20),'thin',1,.1],['mu_rods',spot(0,-330,10),'middle',1,.06]],
 motors:[['mu_rods',spot(-340,-14,8),'motor',1,-.2],['mu_rods',spot(-235,0,4),'thin',1,.22],['mu_rods',spot(-270,-27,11),'thick',1,.05]],
 motor:[['mu_motor',WAYS.heart.tags.motor[0][1],'motor',1,-.2],['mu_rods',spot(-290,0,4),'thin',-1,-.12],['mu_rods',spot(-275.8,6.3,1),'swing',-1,.40]],
 nerve:[['mu_gap',spot(-19.5,8.4,-17.5),'nerve',1,.22],['mu_gap',spot(10.8,1.75,-5.6),'ending',1,.30]],
 skin:[['mu_skin',spot(1.35,-.215,0),'coat',1,.30],['mu_skin',spot(.55,-.05,-.02),'felt',1,.16],['mu_skin',spot(-1.24,.02,0),'powers',1,-.12],['mu_skin',spot(-1.75,.62,0),'rods',-1,-.05]],
 chain:[['mu_skin',spot(.086,.0145,.008),'springy',-1,.30],['mu_skin',spot(.044,.099,.006),'thread',-1,.16],['mu_skin',spot(.006,-.016,.004),'post',1,-.30],['mu_skin',spot(.0165,-.060,.007),'cross',1,.40]],
 post:[['mu_skin',spot(-.0006,-.0140,.0055),'grip',1,-.42],['mu_skin',spot(.0022,-.0086,.0052),'three',1,.62],['mu_skin',spot(-.0105,.0,.0015),'coat',1,-.20],['mu_skin',spot(.0010,.0062,.0042),'rodend',-1,.34]],
 channel:[['mu_gap',spot(ONE[0]/1e3,(ONE[1]+5)/1e3,0),'channel',1,.62]],
 },
 cards:[[-1.0,'muscle.whole'],[-1.5,'muscle.cut'],[-2.2,'muscle.bundle'],[-3.0,'muscle.fibre'],[-4.1,'muscle.inside'],[-5.45,'muscle.rod'],[-6.35,'muscle.motors'],[-7.5,'muscle.motor'],[-4.0,'muscle.nerve','nerve'],[-7.0,'muscle.channel','nerve'],[-4.85,'muscle.skin','skin'],[-6.2,'muscle.chain','skin'],[-7.55,'muscle.post','skin']],
 };
}
const SEEN={"lungs":{"w":[-0.005,1.276,0.161,0.213],"m":[0.003,1.414,0.166,0.241]},"stomach":{"w":[0.008,1.112,0.171,0.263],"m":[0.03,1.25,0.183,0.252]},"spleen":{"w":[0.054,1.132,0.128,0.088],"m":[0.082,1.287,0.129,0.097]},"pancreas":{"w":[0,1.053,0.13,0.118],"m":[0.022,1.249,0.131,0.129]},"kidneys":{"w":[-0.006,0.985,0.17,0.237],"m":[0.01,1.143,0.156,0.264]},"gut":{"w":[-0.008,0.96,0.158,0.235],"m":[0.019,1.086,0.158,0.241]},"colon":{"w":[-0.024,0.905,0.172,0.271],"m":[0.029,1.106,0.184,0.369]},"bladder":{"w":[-0.037,0.836,0.13,0.088],"m":[0.022,0.974,0.127,0.088]},"uterus":{"w":[-0.034,0.856,0.111,0.109]},"prostate":{"m":[0.024,0.981,0.133,0.111]}};
const CLOSENAMES={
 lungs:[[[-.56,.02,.70],'organ.lungs',-1,.16],[[.02,.62,.08],'tag.windpipe',1,.30]],stomach:[[[.35,.10,.9],'organ.stomach',1,.16],[[-.14,.94,-.33],'tag.gullet',1,.10]],spleen:[[[.10,.15,.9],'organ.spleen',1,.20]],
 pancreas:[[[.45,.42,.5],'organ.pancreas',1,.18],[[-.72,-.55,.5],'tag.firstbowel',-1,-.16]],kidneys:[[[.66,.57,-.19],'organ.kidneys',1,.16],[[.32,-.16,0],'tag.ureter',1,0],[[0,-.72,.7],'tag.bladder',1,-.10]],
 gut:[[[.55,.30,.9],'organ.gut',1,.18]],colon:[[[.76,.15,.02],'organ.colon',1,.18]],bladder:[[[.35,.35,.9],'organ.bladder',1,.20]],uterus:[[[.10,.20,.9],'organ.uterus',1,.30],[[.80,.25,.4],'tag.ovary',1,.10]],
 prostate:[[[.13,-.22,.45],'organ.prostate',1,-.10],[[.35,.50,.8],'tag.bladder',1,.16]],
};
for(const k in SEEN){
 const f=SEEN[k],figs=['w','m'].filter(w=>f[w]),size=Math.max(...figs.map(w=>f[w][3])),lw=Math.max(-1.24,Math.log10(size/1.62))+(k==='pancreas'? .045:0);
 for(const w of figs)FITS[w].site[k]=[f[w][0],f[w][1],f[w][2]];
 WAYS[k]={short:true,figs,hand:lw,rest:lw,turn:0,keys:[[lw+.12,[0,0,-.02],4],[lw,[0,0,-.02],4]],marks:[],stops:{},tags:{[k]:(CLOSENAMES[k]||[]).map(q=>['organs',(s,v)=>s.where(k,q[0],v),q[1],q[2],q[3]])}};
}
const SPEEDS={calm:.2,normal:.4,quick:.7};
function handOf(TREE,o={}){
 const{min,max,abs,hypot,pow,exp,sqrt,sign,sin,cos}=Math,D=Math.PI/180,cl=(v,a,b)=>(v<a?a:v>b?b:v),sm=(x,a,b)=>{const u=cl((x-a)/(b-a),0,1);return u*u*(3-2*u);};
 const N=TREE.N,base=TREE.pose(),P=TREE.pose(),last=TREE.pose(),rate=new Float64Array(4),vel=new Float64Array(8),drift=new Float64Array(8),dv=new Float64Array(8);
 const user={az:0,el:0,x:0,y:0,azT:0,elT:0,xT:0,yT:0};
 const LIVE=5,BACK=3.2,PANMAX=.6,LONG=4.2;
 let W=null,s=0,v=0,goal=0,live=false,stop=false,m=null,pushed=0,first=true,next=null,far=0,long=0;
 const _g=TREE.pose(),_a=TREE.pose(),_q=TREE.pose(),S=()=>SPEEDS[H.speed]||SPEEDS.normal;
 const H={base,pose:P,user,speed:'normal',riding:false,held:null,v:0,moved:0,twist:0,
 get rail(){return W.rail(s);},get end(){return(next?next.r:W.to).id;},get goal(){return next&&!next.aim?next.lw:W.at(goal,_q)[3];},get lw(){return base[3];},get way(){return W;},get s(){return s;},get left(){return next?1:abs(goal-s);},get gone(){return next||!far?0:cl(1-abs(goal-s)/far,0,1);},get live(){return live;}};
 const UNIT=[2.3,2.3,2.3,1,60,60,90,90];
 function take(way,to){
 const s0=way.start,g=sign(to-s0)||1,d=new Float64Array(8);way.at(cl(s0+.02,0,way.len),_g);way.at(cl(s0-.02,0,way.len),_a);const w=pow(10,_a[3]),l=cl(s0+.02,0,way.len)-cl(s0-.02,0,way.len)||1;
 let dot=0,dd=0;for(let i=0;i<8;i++){d[i]=g*(_g[i]-_a[i])/(i<3?w:1)/l;dot+=vel[i]*d[i]/UNIT[i]/UNIT[i];dd+=d[i]*d[i]/UNIT[i]/UNIT[i];}
 const v1=cl(dot/(dd||1),0,S());for(let i=0;i<8;i++)dv[i]=vel[i]-d[i]*v1;way.at(s0,_a);for(let i=0;i<8;i++)drift[i]=(base[i]-_a[i])/(i<3?pow(10,_a[3]):1);v=g*v1;W=way;s=s0;goal=to;
 }
 const inRoom=(lw,r)=>cl(lw,r.bottom,TREE.TOP);
 function begin(r,lw,aim){next={it:TREE.walk(base,W.rail(s),r,lw),r,lw,aim};if(!o.clock)work();}
 function work(){
 let q;do q=next.it.next();while(!q.done&&(!o.clock||o.clock()));if(!q.done)return;const way=q.value,{aim,lw,r}=next,l=live;next=null;if(way.to===W.to&&way.whole&&W.whole){if(!aim)goal=way.goalOf(lw);return;}
 if(way.whole)way.start=way.where(base[3]);else if(o.clock){let a=1e9;for(let x=0;x<=.8;x+=.01){const d=TREE.apart(way.at(x,_g),base);if(d<a-1e-9){a=d;way.start=x;}}}
 take(way,way.goalOf(aim?max(W.at(goal,_g)[3],r.bottom):lw));live=l;
 }
 H.go=(end,lw)=>{const r=TREE.rail(end);lw=inRoom(lw,r);live=stop=false;m=null;H.riding=true;far=0;next=null;if(W.whole&&W.to===r){goal=W.where(lw);return;}begin(r,lw,false);};
 H.jump=(end,lw)=>{next=null;const r=TREE.rail(end);W=TREE.line(r);s=goal=W.where(inRoom(lw,r));v=0;vel.fill(0);drift.fill(0);dv.fill(0);for(const k in user)user[k]=0;H.riding=live=stop=false;m=null;first=true;W.at(s,base);H.step(0);};
 function own(){
 const r=W.rail(s);if(next||W.to===r||W.from!==r)return;W.at(s,_a);const L=TREE.line(r),x=L.where(_a[3]);if(TREE.apart(L.at(x,_g),_a)>.02)return;
 const w=pow(10,_g[3]),to=W.at(goal,_q)[3];W.rate(s,rate);const a=sign(rate[0]);L.rate(x,rate);v*=a*sign(rate[0])||1;W=L;s=x;goal=L.where(inRoom(to,r));for(let i=0;i<8;i++)drift[i]+=(_a[i]-_g[i])/(i<3?w:1);
 }
 const down=x=>{W.rate(x,rate);return rate[0]<=0?1:-1;};
 const ahead=()=>1.5*S();
 H.nudge=(d,at)=>{
 if(!d)return;if(next&&!next.aim)next=null;if(!live){goal=s;own();goal=s;live=true;stop=false;H.riding=false;}
 const g=d*down(s);if(sign(goal-s)!==sign(g))goal=s;const a=max(ahead(),.12);goal=cl(cl(goal+g,s-a,s+a),0,W.len);m=d>0&&at?at:null;
 };
 H.push=x=>{if(!x)return;if(next&&!next.aim)next=null;if(!live)own();const g=sign(x)*down(s);live=true;stop=false;H.riding=false;m=null;pushed=abs(x);goal=cl(s+g*ahead(),0,W.len);};
 let hard=1;const brake=()=>{hard=5*max(S(),abs(v));return sign(v)*(v*v/(2*hard)+hard/800);},slowing=left=>(left<hard/400?20*left:sqrt(2*hard*(left-hard/800)));
 H.let=()=>{if(live)goal=cl(s+1.5*brake(),0,W.len);};
 H.touch=()=>{if(stop||(abs(v)<1e-4&&!H.riding&&!live))return;H.riding=live=false;m=null;stop=true;next=null;goal=s;own();goal=cl(s+brake(),0,W.len);};
 H.aim=end=>{const r=TREE.rail(end);if(next?next.r===r:W.to===r)return false;const was=W;next=null;if(W.to!==r)begin(r,max(W.at(goal,_g)[3],r.bottom),true);return!!next||W!==was;};
 const room=[0,0,0];
 H.room=(lw=base[3],r=H.rail)=>{
 const k=r.W&&r.W.look||DEEP,n=sm(-lw,.55,1.3),g=sm(lw,5.6,6.4),city=sm(lw,.15,.9)*(1-g);
 let az=180+(k[0]-180)*n,dn=26+(k[1]-26)*n,up=6+(k[2]-6)*n;az+=(30-az)*city;dn+=(10-dn)*city;up+=(12-up)*city;room[0]=az+(180-az)*g;room[1]=dn+(50-dn)*g;room[2]=up+(70-up)*g;return room;
 };
 const DEEP=[32,20,20],wrap=x=>x-360*Math.round(x/360),soft=(x,a,b)=>cl(x,a,b);
 H.turn=(x,y)=>{user.azT+=x;user.elT+=y;};
 const near=()=>{const l=hypot(user.xT,user.yT);if(l>PANMAX){user.xT*=PANMAX/l;user.yT*=PANMAX/l;}};
 H.pan=(x,y)=>{user.xT+=x;user.yT+=y;near();};
 function cap(x,S1){
 W.rate(x,rate);W.at(x,_q);let c=min(S1,1.18/max(.1,abs(rate[0])));if(rate[2]>1e-6)c=min(c,(_q[3]>6?28-.8*long:13)/rate[2]);if(rate[3]>1e-6)c=min(c,(35-1.5*long)/rate[3]);if(rate[1]>1e-6)c=min(c,(1.6+.6*long)/rate[1]);const k=W.bend(x);if(k>.5)c=min(c,sqrt(3.2*S1/k));
 {const r=W.rail(x),t=r.tip?abs(r.tip(_q[3]+.02)-r.tip(_q[3]-.02))/.04*abs(rate[0]):0;if(t>1e-6)c=min(c,14/t);}
 for(const[a,b,k]of TREE.SLOW)c*=1-(1-k)*(1-.6*long)*sm(-_q[3],-a-.2,-a)*sm(_q[3],b-.2,b);return c;
 }
 H.step=dt=>{
 if(next)work();
 last.set(base);let to=goal;H.held=null;
 if(o.gate&&to>s){const r=W.to,g=W.at(to,_q)[3],gl=o.gate(r,g,base[3]);if(g<gl){const x=gl===Infinity?s:max(s,W.where(gl));if(x<to){to=x;H.held=gl===Infinity?base[3]:gl;}}}
 if(o.wide&&to!==s){const c=o.wide(base[3]);if(W.at(to,_q)[3]>c&&base[3]<=c){let a=s,b=to;for(let i=0;i<18;i++){const x=(a+b)/2;if(W.at(x,_q)[3]>c)b=x;else a=x;}to=a;H.held=c;}}
 const d=to-s,dir=sign(d),left=abs(d);let ds=0;far=H.riding?max(far,left):0;
 if(dt>0){
 W.rate(s,rate);long=H.riding&&!stop?sm(far,6,13):0;
 const S0=S()*(H.riding&&!stop?(1.75-min(.75,1.2*abs(rate[0])))*(1+.5*sm(far,2.5,6)):1)*(pushed? .2+.8*pushed:1),S1=S0+max(0,min(1.65,LONG*S())-S0)*long*sm(far-left,0,.9)*sm(left,.2,1.7);let want=0;
 if(left>1e-7){
 want=stop?slowing(left):live?min(S1,LIVE*left):min(S1*min(1,.2+2*left),4*left);
 for(let k=0;k<=7;k++){const q=k*(.07+.05*long);if(q>left)break;want=min(want,sqrt(cap(s+dir*q,S1)**2+2.4*S0*q));}
 }
 want*=dir;const gain=abs(want)>abs(v)&&want*v>=0,A=(gain?2:5)*S0*dt;if(stop)v=abs(want)<abs(v)?want:v;else v+=cl((want-v)*(1-exp(-dt*(gain?9:25))),-A,A);
 ds=v*dt;if(dir&&ds*dir>left)ds=d;s=cl(s+ds,0,W.len);
 if(abs(to-s)<1e-4&&abs(v)<4e-3){s=to;v=0;if(to===goal&&!next){H.riding=false;stop=false;if(!pushed)live=false;}}
 if(s<=0||s>=W.len)v=0;pushed=0;
 }
 if(!v&&s===goal&&!next&&!live&&W.to.id!=='hall'&&base[3]>=TREE.home-1e-6){const L=TREE.line(TREE.rail('hall')),x=L.where(base[3]);if(TREE.apart(L.at(x,_g),W.at(s,_a))<1e-3){const w=pow(10,_g[3]);W=L;s=goal=x;for(let i=0;i<8;i++)drift[i]+=(_a[i]-_g[i])/(i<3?w:1);}}
 W.at(s,base);H.v=v;H.moved=ds;
 if(dt>0){const e=exp(-BACK*dt);for(let i=0;i<8;i++){const c=dv[i]+BACK*drift[i];drift[i]=(drift[i]+c*dt)*e;dv[i]=(dv[i]-BACK*c*dt)*e;}}
 const w0=pow(10,base[3]);for(let i=0;i<8;i++)base[i]+=drift[i]*(i<3?w0:1);
 if(dt>0&&!first){const w=pow(10,(base[3]+last[3])/2);for(let i=0;i<8;i++)vel[i]=(base[i]-last[i])/(i<3?w:1)/dt;}if(dt>0)first=false;
 const U=user,L=H.room(),e=1-exp(-dt*14),dl=base[3]-last[3],all=L[0]>179;
 if(H.riding&&ds){const k=exp(-abs(ds)*3.5),a=wrap(U.azT);U.az+=a-U.azT;U.azT=a*k;U.elT*=k;U.xT*=k;U.yT*=k;}
 if(!all){const a=wrap(U.azT);U.az+=a-U.azT;U.azT=soft(a,-L[0],L[0]);}U.elT=soft(U.elT,-L[2],L[1]);
 if(dt>0&&dl){const k=pow(10,-dl);if(dl>0){U.xT*=k;U.yT*=k;U.x*=k;U.y*=k;}else if(live&&m){U.xT=(U.xT+m[0])*k-m[0];U.yT=(U.yT+m[1])*k-m[1];near();}}
 U.az+=(U.azT-U.az)*e;U.el+=(U.elT-U.el)*e;U.x+=(U.xT-U.x)*e;U.y+=(U.yT-U.y)*e;
 const out=sm(base[3],.35,.9),hall=1-max(base[8],base[9]);
 TREE.turned(base,base[6]+U.az*(1-out)*max(hall,base[8]),base[7]+U.az*(1-out)*max(hall,base[9]),P);P[5]-=U.az*out;P[4]+=U.el;
 if(H.twist){TREE.turned(P,P[6]+H.twist*P[8],P[7]+H.twist*P[9],P);P[5]-=H.twist*max(P[8],P[9]);}
 const w=pow(10,P[3]),p=P[4]*D,y=P[5]*D,x=U.x*w,u=U.y*w;
 P[0]+=cos(y)*x+sin(p)*sin(y)*u;P[1]+=cos(p)*u;P[2]+=sin(y)*x-sin(p)*cos(y)*u;return P;
 };
 H.jump('hall',TREE.home);return H;
}
const ROOT={w:null,m:null};
for(const w of['w','m'])ROOT[w]={x:FITS[w].x,y:FITS.plinth,z:0,turn:0,q:[0,0,0,1],on:1};
const TRIP=wayPath([[0,[0,.97,0],Math.pow(10,.02),wayPath.ground(3.5)],[10,[0,.97,0],Math.pow(10,.02),wayPath.ground(3.5)]],{far:40});
TRIP.view={P:null,end:'hall',who:'',organ:'',fork:'',lw:.02,netOn:0,xr:false,root:ROOT,lent:new Set()};
const figureAt=(()=>{
 const n=[0,0,0,1],v=[0,0,0];return(w,g)=>{
 const r=ROOT[w],V=TRIP.view,q=g.quaternion;g.position.set(r.x,r.y,r.z);q.set(r.q[0],r.q[1],r.q[2],r.q[3]);if(V.organ!=='brain'||V.who!==w||V.lw>=-1.15)return;
 const e=Math.min(1,(-1.15-V.lw)/.95),l=FITS[w].lean,C=FITS[w].site.brain,h=Math.acos(Math.min(1,Math.abs(l[3]))),k=-Math.sign(l[3])*Math.sin(h*e*e*(3-2*e))/Math.max(1e-6,Math.sin(h));n[0]=l[0]*k;n[1]=l[1]*k;n[2]=l[2]*k;n[3]=Math.sqrt(Math.max(0,1-n[0]*n[0]-n[1]*n[1]-n[2]*n[2]));
 wayPath.turn(n,C,v);v[0]=C[0]-v[0];v[1]=C[1]-v[1];v[2]=C[2]-v[2];wayPath.turn(r.q,v,v);g.position.x+=v[0];g.position.y+=v[1];g.position.z+=v[2];const[x,y,z,a]=r.q;q.set(a*n[0]+x*n[3]+y*n[2]-z*n[1],a*n[1]-x*n[2]+y*n[3]+z*n[0],a*n[2]+x*n[1]-y*n[0]+z*n[3],a*n[3]-x*n[0]-y*n[1]-z*n[2]);
 };
})();
const mountOf=(()=>{
 const v=[0,0,0],D=Math.PI/180;
 return(w,organ,o)=>{const W=WAYS[organ],r=ROOT[w],a=(r.turn+(W.face||0))*D/2;TREES.page.intoFig(w,W,organ,[0,0,0],v);TREES.page.intoWorld(w,v,r.turn,o.at,r.y-FITS.plinth);o.q[0]=o.q[2]=0;o.q[1]=Math.sin(a);o.q[3]=Math.cos(a);o.k=(W.size&&W.size[w])||1;return o;};
})();
const TREES={page:treeOf({fit:FITS,ways:WAYS,trunk:OUTSIDE.keys}),xr:null,of(xr,eye){if(!xr)return TREES.page;if(!TREES.xr||Math.abs(TREES.xr.eye-eye)>.02)TREES.xr=treeOf({fit:FITS,ways:WAYS,trunk:OUTSIDE.keys,xr:true,eye});return TREES.xr;}};
const FX=fxLight({cuts:FXMELT,tone(W,sets){hallLight(sets.hall);const g=sets['globe:world'];if(g&&g.group.visible)for(let i=0;i<9;i++)W[i]*=.1;}});
function lookMore(o,xr){if(!xr)o.back*=GL.fit;}
const hallLight=(()=>{
 const HL={key:[-.87,.36,.33],keyC:[2.25,1.52,.94],r:[-.14,.08,.01,.200],g:[-.11,.11,-.01,.210],b:[-.07,.15,-.03,.240]};
 const u=FX.u,base={key:u.uKey.value.clone(),keyC:u.uKeyC.value.clone(),r:u.uShR.value.clone(),g:u.uShG.value.clone(),b:u.uShB.value.clone()},v=[0,0,0],mix=(a,b,k)=>a+(b-a)*k;let was=0;
 const round=(to,from,l,q,k)=>{wayPath.turn(q,l,v);to.set(mix(from.x,v[0],k),mix(from.y,v[1],k),mix(from.z,v[2],k),mix(from.w,l[3],k));};
 return Object.assign(hall=>{
 const k=hallLight.now=hall&&hall.group.visible?hall.lit||0:0;if(!k&&!was)return;was=k;const q=TRIP.last.q;
 wayPath.turn(q,HL.key,v);u.uKey.value.set(mix(base.key.x,v[0],k),mix(base.key.y,v[1],k),mix(base.key.z,v[2],k)).normalize();u.uKeyC.value.set(mix(base.keyC.x,HL.keyC[0],k),mix(base.keyC.y,HL.keyC[1],k),mix(base.keyC.z,HL.keyC[2],k));
 round(u.uShR.value,base.r,HL.r,q,k);round(u.uShG.value,base.g,HL.g,q,k);round(u.uShB.value,base.b,HL.b,q,k);
 },{of:HL});
})();
FX.half=(()=>{
 const LIT='vec3 fxLight(Mat m, vec3 V) {',END='return (c + m.emi) * uGain.w;\n}\n',OWN=[['uShR','hR'],['uShG','hG'],['uShB','hB'],['uGain','hK'],['uKeyC','hC'],['uKey','hD']];
 const wide=(t,keep)=>{const R=/\b(float|vec2|vec3|vec4)\s+(?=[A-Za-z_]\w*\s*(?:[=;,)(\[]))/g;let o='',from=0,m;while((m=R.exec(t))){if(/\b(highp|mediump|lowp)\s+$/.test(t.slice(Math.max(0,m.index-9),m.index)))continue;let i=m.index+m[0].length,deep=0;const names=[],name=j=>{const w=/^\s*([A-Za-z_]\w*)/.exec(t.slice(j,j+60));if(w)names.push(w[1]);},given=/[(,][ \t]*(?:(?:in|out|inout|const)\s+)?$/.test(t.slice(Math.max(0,m.index-12),m.index));name(i);
 for(;i<t.length;i++){const c=t[i];if(c==='('&&i===m.index+m[0].length+names[0].length)break;if(c==='('||c==='[')deep++;else if(c===')'||c===']'){if(--deep<0)break;}else if(c===';'&&!deep)break;else if(c===','&&!deep){if(given)break;name(i+1);}}if(names.some(n=>keep.has(n))){o+=t.slice(from,m.index)+'highp ';from=m.index;}}return o+t.slice(from);};
 return(m,keep)=>{
 let t=m.fragmentShader;const v=m.vertexShader,a=t.indexOf(LIT),e=a<0?-1:t.indexOf(END,a);if(e>0){let f=t.slice(a+LIT.length,e+END.length);for(const[n,h]of OWN)f=f.replace(new RegExp(`\\b${n}\\b`,'g'),h);t=t.slice(0,a)+LIT+`\nvec4 ${OWN.slice(0,4).map(([n,h])=>h+' = '+n).join(', ')}; vec3 hC = uKeyC, hD = uKey;`+f+t.slice(e+END.length);}t=t.replace('uniform highp samplerCube uEnv','uniform mediump samplerCube uEnv');
 t=t.replace(/\buniform (?!highp |mediump |lowp )(\w+) ([^;]+);/g,(s,k,n)=>(n.split(',').some(w=>new RegExp(`\\buniform [^;]*\\b${w.trim().split('[')[0]}\\b`).test(v))?`uniform highp ${k} ${n};`:s));
 m.fragmentShader='precision mediump float;\nprecision mediump sampler2D;\nprecision mediump samplerCube;\n'+wide(t,new Set(('vUv '+keep).split(' ')));m.needsUpdate=true;return m;
 };
})();
const LATE_BAD=new Set(),LATE_ASKED=new Set(),lateFile=(name,ms)=>{if(LATE_BAD.has(name))return false;if(!LATE_ASKED.has(name)){LATE_ASKED.add(name);MODELS.open([name]);}try{return MODELS.prep(name,ms);}catch(e){LATE_BAD.add(name);console.error(e);return false;}};
const PORTER=(()=>{
 function turns(){
 let first='';const hand=new Set(),off=()=>new Error('put away');
 const lane=()=>{const L={most:1e9,wait:[],on:[],
 pick(){const i=L.wait.findIndex(q=>q.m.who===first);return i>=0&&L.on.filter(q=>q.m.who===first).length<L.most?i:L.wait.length&&L.on.length<L.most?0:-1;},
 next(){for(let i;(i=L.pick())>=0;){const q=L.wait.splice(i,1)[0];L.on.push(q);q.go();}},
 async do(m,f){const q={m};await new Promise((go,no)=>{q.go=go;q.no=no;if(m.off){no(off());return;}L.wait.push(q);L.next();});try{return await f();}finally{L.on.splice(L.on.indexOf(q),1);L.next();}}};return L;},nets=lane(),files=lane(),pics=lane(),lanes=[nets,files,pics];
 const picture=(m,blob,how)=>pics.do(m,async()=>{const b=await createImageBitmap(blob,how);if(m.off){b.close();throw off();}return b;});
 async function one(m){
 if(m.pic)return picture(m,m.pic,m.how);
 const stop=typeof AbortController==='undefined'?null:new AbortController();m.stop=()=>{if(stop)stop.abort();};
 const ask=async()=>{if(m.off)throw off();const r=await fetch(m.url,stop?{signal:stop.signal}:undefined);if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();};let ab=await nets.do(m,()=>ask().catch(ask));
 return files.do(m,async()=>{
 if(ab.byteLength>2){const h=new Uint8Array(ab,0,2);if(h[0]===0x1f&&h[1]===0x8b)ab=await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}if(!m.open)return{ab};
 const d=new DataView(ab);if(d.getUint32(0,true)!==0x31545546)throw new Error('not a model file');const n=d.getUint32(4,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n))),base=Math.ceil((8+n)/4)*4,got=m.got={};
 if(m.open>1)await Promise.all(Object.entries(head.images||{}).map(async([k,[o,len,type]])=>{got[k]=await picture(m,new Blob([new Uint8Array(ab,base+o,len)],{type}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});}));
 return{ab,head,base,pics:got};
 });
 }
 const work=async m=>{hand.add(m);try{return await one(m);}finally{hand.delete(m);}};
 work.pace=n=>{nets.most=n?4:1e9;files.most=pics.most=n||1e9;for(const L of lanes)L.next();};work.first=who=>{first=who;for(const L of lanes)L.next();};
 work.drop=who=>{for(const m of hand)if(m.who===who){m.off=true;if(m.stop)m.stop();for(const k in m.got||{})m.got[k].close();}for(const L of lanes){const out=L.wait.filter(q=>q.m.who===who);L.wait=L.wait.filter(q=>q.m.who!==who);for(const q of out)q.no(off());}};
 return work;
 }
 let W=null,url='',id=0,pace=0,first='',lost=0,quiet=0,over=0,watch=0,gone=false,own=null;const due=new Map(),shut=()=>{clearTimeout(over);clearTimeout(watch);watch=0;if(W)W.terminate();W=null;if(url)URL.revokeObjectURL(url);url='';};
 const away=v=>{for(const b of v instanceof ArrayBuffer||!v?[]:v.close?[v]:Object.values(v.pics||{}))if(b&&b.close)b.close();},over4=()=>{clearTimeout(over);if(!due.size&&W)over=setTimeout(shut,4000);};
 const done=(k,v)=>{const q=due.get(k);if(!q){away(v);return;}due.delete(k);q.yes(v);},failed=(k,e)=>{const q=due.get(k);if(q){due.delete(k);q.no(e);}};
 const here=k=>{if(!own){own=turns();own.pace(pace);own.first(first);}own(due.get(k).m).then(v=>done(k,v),e=>failed(k,e));};
 const fail=why=>{if(!W)return;shut();lost++;console.warn(`inside: the files' Worker was lost (${why}); the page reads them itself`);for(const[k,q]of due)if(!q.here){q.here=true;here(k);}};
 const look=()=>{watch=0;if(!W||!due.size)return;if(++quiet>3)fail('it went silent');else watch=setTimeout(look,5000);};
 function start(){
 const t0=performance.now();if(W||gone||lost>2||typeof Worker==='undefined'||typeof Blob==='undefined'||typeof URL==='undefined'||!URL.createObjectURL)return!!W;
 try{
 url=URL.createObjectURL(new Blob([`const work = (${turns})(); work.pace(${pace}); work.first(${JSON.stringify(first)}); setInterval(() => postMessage(0), 2000);\nonmessage = e => { const m = e.data; for (const k of ['pace', 'first', 'drop']) if (m[k] !== undefined) { work[k](m[k]); return; } const id = m.id; work(m).then(v => postMessage({ id, v }, v.ab ? [v.ab, ...Object.values(v.pics || {})] : [v]), e => postMessage({ id, no: String(e && e.message || e) })); };`],{type:'text/javascript'}));
 W=new Worker(url);
 }catch(e){lost=9;shut();return false;}
 W.onerror=e=>{if(e&&e.preventDefault)e.preventDefault();fail(e&&e.message||'an error');};W.onmessageerror=()=>fail('a message it could not read');
 W.onmessage=e=>{const t0=performance.now(),m=e.data;quiet=0;if(!m)return;const q=due.get(m.id);if(m.no===undefined)done(m.id,m.v);else if(!q){}else if(/^HTTP/.test(m.no))failed(m.id,new Error(m.no));else{q.here=true;here(m.id);}STALLS.did('a file handed over',t0);over4();};
 STALLS.did('the files\' Worker begun',t0);return true;
 }
 const ask=m=>{if(gone)return new Promise(()=>{});const k=m.id=++id;return new Promise((yes,no)=>{const q={m,yes,no,here:false};due.set(k,q);if(!start()){q.here=true;here(k);return;}clearTimeout(over);if(!watch){quiet=0;watch=setTimeout(look,5000);}W.postMessage(m);});},whole=u=>(typeof document==='undefined'?u:new URL(u,document.baseURI).href);
 const of=who=>({
 read(url,say,pics){const f={ready:false,error:null,pics:{}};ask({who,url:whole(url),open:pics?2:1}).then(v=>{Object.assign(f,v);f.ready=true;}).catch(e=>{f.error=new Error(`${say} could not be read: ${e.message}`);});return f;},
 async fetch(url,o){if(o||typeof url!=='string')return fetch(url,o);let v;try{v=await ask({who,url:whole(url)});}catch(e){const s=/^HTTP (\d+)/.exec(e.message);if(!s)throw e;return{ok:false,status:+s[1]};}const words=async()=>new TextDecoder().decode(v.ab);return{ok:true,status:200,arrayBuffer:async()=>v.ab,blob:async()=>new Blob([v.ab]),text:words,json:async()=>JSON.parse(await words())};},
 bitmap(b,how,...more){return b instanceof Blob&&!more.length?ask({who,pic:b,how:how||{}}):createImageBitmap(b,how,...more);},
 }),tell=(k,v)=>{if(W)W.postMessage({[k]:v});if(own)own[k](v);};
 return Object.assign(of(''),{
 turns,of,wake(){if(start())over4();},pace(n){if(n!==pace){pace=n;tell('pace',n);}},first(who){if(who!==first){first=who;tell('first',who);}},
 drop(who){let any=false;for(const[k,q]of due)if(q.m.who===who){due.delete(k);any=true;}if(any){tell('drop',who);over4();}},
 end(){gone=true;due.clear();if(own)for(const w of['',...Object.keys(WING_LIST)])own.drop(w);shut();},get busy(){return due.size;},
 });
})();
const ORDER=(()=>{
 const TOP=-.3,R={w:null,set:'',rank:0};
 function along(s,a,b){const hi=s.lw[0],lo=s.lw[3];if(a<hi&&a>lo)return 0;if(b<a)return a>=hi&&b<hi?a-hi:-1;if(b>a)return a<=lo&&b>lo?lo-a:-1;return-1;}
 function rank(w,k,V){
 const s=w.D.sets[k],p=!!w.D.place,own=p||w.D.organ===V.organ,was=!p&&w.D.organ===V.from,off=s.net? .5:0;let d=-1;if(s.net&&!V.net)return 95;
 if(!s.fork||(own&&!p?s.fork===V.fork:false)||(was&&V.from!==V.organ&&s.fork===V.fromFork)){
 if(V.skip){if(own){d=along(s,V.goal,V.goal);if(d<0&&!p)d=.5+(s.lw[0]>V.goal?Math.abs(s.lw[3]-V.goal):9);}}
 else if(p){d=along(s,V.lw,V.from&&V.from!==V.organ&&V.organ?TOP:V.goal);}
 else if(own&&V.from===V.organ)d=along(s,V.lw,V.goal);
 else if(own){d=along(s,Math.max(V.lw,TOP),V.goal);if(d>=0)d+=V.from?TOP-Math.min(TOP,V.lw):0;}
 else if(was)d=along(s,V.lw,TOP);
 if(d>=0&&d<10)return Math.min(9.9,d+off);
 const ahead=V.goal-V.lw;if(p&&!V.organ){const up=s.lw[3]>=V.goal,x=up?s.lw[3]-V.goal:V.goal-s.lw[0];if(V.goal>.25||V.lw>.25)return 10+Math.max(0,x)+(ahead&&up!==ahead>0?5:0)+off;}
 if(own&&!p)return 10+(V.goal>s.lw[0]?V.goal-s.lw[0]:9)+off;
 }
 if(V.hint&&w.D.organ===V.hint)return 30-Math.max(-9,s.lw[0])/2+(s.fork?3:0)+off;
 let n=0;for(const j in w.D.sets)if(j!==k&&(p?w.D.sets[j].lw[0]<s.lw[0]:w.D.sets[j].lw[0]>s.lw[0]))n++;return 40+2*n+(p?1:0)+off;
 }
 function next(wings,V,not){
 R.w=null;R.rank=1e9;let held=0;for(const w of wings)if(w.W)held+=w.mb;
 for(const w of wings){if(w.fail)continue;for(const k in w.D.sets){if(w.up[k]||k===not)continue;const r=rank(w,k,V);if(r>=R.rank||r>=90||(r>=10&&r<25&&w.D.place&&held+(w.W?30:w.size||80)>V.big)||(r>=40&&(!V.still||held+(w.W?30:w.size||80)>V.big)))continue;R.w=w;R.set=k;R.rank=r;}}
 if(R.w){const a=R.w.D.sets[R.set].after;if(a&&!R.w.up[a]&&a!==not)R.set=a;}return R.w?R:null;
 }
 function drop(wings,V,made){
 let held=0,old=null;for(const w of wings)if(w.W)held+=w.mb;if(held<=V.big)return null;
 for(const w of wings){if(!w.W||w===made||V.now-w.used<6000||(w.D.organ&&(w.D.organ===V.organ||w.D.organ===V.from)))continue;let need=false;for(const k in w.D.sets)if(w.up[k]&&rank(w,k,V)<10)need=true;if(!need&&(!old||w.used<old.used))old=w;}
 return old;
 }
 return{next,drop,rank,along};
})();
const STALLS=(()=>{
 const N=40,two=()=>({n:0,ms:new Float64Array(N),who:new Array(N).fill(''),t:0,end:0,lw:0,of:''}),marks=[];let A=two(),B=two(),since=0,seen=null,count=[0,0,0];
 const met=new WeakSet();let first=true;const fresh=()=>{let name='';for(const id in GL.sets)GL.sets[id].group.traverseVisible(o=>{if(o.geometry&&!met.has(o.geometry)){met.add(o.geometry);if(!name)name=', first '+id+' '+(o.name||(o.material&&o.material.name)||'a mesh');}});return name;};
 const over=()=>{const i=GL.renderer.info;let more='';if(i.programs&&i.programs.length>count[0])more+=` +${i.programs.length-count[0]} programs`;if(i.memory.textures>count[1])more+=` +${i.memory.textures-count[1]} pictures`;if(i.memory.geometries>count[2])more+=` +${i.memory.geometries-count[2]} meshes`;if(more){more='the drawing ('+more.trim()+fresh()+')';note(more);}API.part(more||'the drawing');A.end=performance.now();since=Infinity;};
 const G=24,went=new Array(G).fill(''),when=new Float64Array(G);let gi=0,no=0;const given=()=>{const L=[];for(let i=0;i<G;i++){const j=(gi+i)%G;if(when[j]>no-10&&went[j]&&!L.includes(went[j]))L.push(went[j]);}return L.length?'given: '+L.join(', '):'';};
 const note=name=>{if(went[(gi+G-1)%G]===name)when[(gi+G-1)%G]=no;else{went[gi]=name;when[gi]=no;gi=(gi+1)%G;}};
 const add=(n,d)=>{if(A.n<N){A.who[A.n]=n;A.ms[A.n++]=d;}};
 const told=F=>{const L=[];for(let i=0;i<F.n;i++)if(F.ms[i]>=.4)L.push([F.ms[i],F.who[i]]);L.sort((a,b)=>b[0]-a[0]);return L.slice(0,5).map(l=>l[1]+' '+l[0].toFixed(1)).join(', ');};
 function watch(){seen=0;try{seen=new PerformanceObserver(l=>{for(const e of l.getEntries())for(const k in API.slow)for(const r of API.slow[k])if(e.startTime>=r.end-2&&e.startTime<r.at+r.ms)r.out+=`${r.out?'; ':''}a task of ${Math.round(e.duration)} ms, ${Math.round(e.startTime-r.end)} ms after the frame's script`;});seen.observe({type:'longtask'});}catch(e){seen=0;}}
 const API={
 slow:{},all:null,js:0,ms:11.1,late:false,
 did(name,t0){
 const t=performance.now(),d=t-t0;if(t0-since>.4)add('before '+name,t0-since);if(since<Infinity)since=t;if(name!=='the hand'&&!name.startsWith('ways '))note(name);if(d<.05)return;add(name,d);if(API.all)API.all.push([d,name]);
 if(d>=2){const n='inside: '+name;try{performance.measure(n,{start:t0,end:t});}catch(e){return;}marks.push(n);if(marks.length>300)performance.clearMeasures(marks.shift());}
 },
 part(name){const t=performance.now(),d=t-since;since=t;if(d>.05)add(name,d);},
 drawn(){if(first){first=false;fresh();}API.part('panels and hands');const i=GL.renderer.info;count[0]=i.programs?i.programs.length:0;count[1]=i.memory.textures;count[2]=i.memory.geometries;},
 frame(xr,lw,of){
 const t=performance.now(),gap=t-A.t,hz=xr&&HOST.session&&HOST.session.frameRate||(xr?72:60);if(seen===null)watch();API.js=A.end-A.t;API.ms=1000/hz;API.late=!!A.t&&gap>1500/hz;
 if(A.t&&gap>(xr?1500/hz:45)&&gap<4000){
 const k=A.of||'view',L=API.slow[k]||(API.slow[k]=[]);if(L.length<10||gap>L[L.length-1].ms){L.push({ms:Math.round(gap*10)/10,js:Math.round((A.end-A.t)*10)/10,lw:Math.round(A.lw*100)/100,ran:told(A),before:told(B),out:given(),at:A.t,end:A.end});L.sort((a,b)=>b.ms-a.ms);L.length=Math.min(L.length,10);}
 }
 const F=B;B=A;A=F;A.n=0;A.t=since=t;A.end=t;A.lw=lw;A.of=of;no++;queueMicrotask(over);
 },
 clear(){API.slow={};},gone(){if(seen)seen.disconnect();seen=null;},
 };
 return API;
})();
const LINKS=(()=>{
 const files=new Map(),known=new Set();let cur=null,last=1,ses=null,side=0;
 function file(n){
 let L=files.get(n);if(L)return L;files.set(n,L={name:n,list:null,texts:null});
 fetch(HOST.pkgUrl(KEY,`data/links_${n}.bin`)).then(r=>{if(!r.ok)throw new Error(r.status);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();}).then(j=>{L.texts=j.texts;const D=WING_LIST[n]||{},S=setsOf(n),first=p=>Math.min(...p.s.map(k=>(S[k]?(D.place?S[k].lw[3]:-S[k].lw[0])+(S[k].net?20:0):99)));L.list=j.list.sort((a,b)=>first(a)-first(b));}).catch(e=>{L.list=[];console.warn(`${KEY}: the programs of ${n} are not made ahead (${e.message||e})`);});
 return L;
 }
 const setsOf=n=>(WING_LIST[n]?WING_LIST[n].sets:{}),wants=(n,p,fork,net)=>!WING_LIST[n]||p.s.some(k=>{const s=WING_LIST[n].sets[k];return!!s&&(!s.net||net)&&(!s.fork||!fork||s.fork===fork);});
 const same=(a,b)=>{for(const k in a)if(a[k]!==b[k])return false;for(const k in b)if(!(k in a))return false;return true;};
 const KINDS={u1:Uint8Array,i1:Int8Array,u2:Uint16Array,i2:Int16Array,u4:Uint32Array,i4:Int32Array,f4:Float32Array};
 function stand(L,p){
 const m=new(p.raw?THREE.RawShaderMaterial:THREE.ShaderMaterial)({name:p.n,vertexShader:L.texts[p.v],fragmentShader:L.texts[p.f],defines:Object.assign({},p.d),uniforms:{}});Object.assign(m,p.m);if(p.x)m.extensions=p.x;
 const g=p.a.some(a=>a[4])?new THREE.InstancedBufferGeometry():new THREE.BufferGeometry();if(g.isInstancedBufferGeometry)g.instanceCount=1;
 for(const[name,size,kind,norm,each]of p.a){const l=new KINDS[kind](size*3);g.setAttribute(name,each?new THREE.InstancedBufferAttribute(l,size,norm,each):new THREE.BufferAttribute(l,size,norm));}
 g.setDrawRange(0,3);const o=p.k==='points'?new THREE.Points(g,m):p.k==='lines'?new THREE.LineSegments(g,m):p.k==='line'?new THREE.Line(g,m):p.k==='many'?new THREE.InstancedMesh(g,m,1):new THREE.Mesh(g,m);o.frustumCulled=false;return o;
 }
 const DOT={},dot=t=>{if(DOT[t]!==undefined)return DOT[t];const one=()=>new THREE.DataTexture(new Uint8Array(4),1,1);const x=t===0x8B5E?one():t===0x8B5F?new THREE.Data3DTexture(new Uint8Array(4),1,1,1):t===0x8DC1?new THREE.DataArrayTexture(new Uint8Array(4),1,1,1):t===0x8B60?new THREE.CubeTexture([1,2,3,4,5,6].map(one)):null;if(x){x.format=THREE.RGBAFormat;x.needsUpdate=true;}return DOT[t]=x;};
 const SAMPLER=t=>(t>=0x8B5D&&t<=0x8B64)||(t>=0x8DC1&&t<=0x8DC5)||(t>=0x8DC9&&t<=0x8DD8);
 function dots(m,q){let all=true;for(const u of q.getUniforms().seq||[])if(SAMPLER(u.type)){const x=dot(u.type);if(!x)all=false;m.uniforms[u.id]={value:u.size>1?new Array(u.size).fill(x):x};}return all;}
 function on(){
 const{L,p,o}=cur,m=o.material,t0=performance.now(),n='program '+p.n+' of '+L.name;
 if(cur.at===0){sendAsk({o,m});cur.at=1;cur.t=t0;}
 else if(cur.at===1){if(!sendReady(m)&&t0-cur.t<8000)return false;const q=CARD.prog(GL.renderer,m);if(q){cur.had=known.has(q);known.add(q);}if(q&&q.getUniforms)sendPlaces(q);cur.at=2;}
 else{const q=CARD.prog(GL.renderer,m);try{if(q&&dots(m,q))sendDraw(o);}catch(e){console.warn(`${KEY}: ${n} not drawn ahead`,e);}p.o=o;API.log.push([L.name+' '+p.n,Math.round(performance.now()-cur.t),Math.round(cur.own*10)/10]);last=cur.had?1:performance.now();cur=null;}
 const d=performance.now()-t0;if(cur)cur.own+=d;STALLS.did(n,t0);return true;
 }
 const pick=(n,ok)=>{const L=file(n),p=L.list&&L.list.find(p=>!p.o&&ok(p));if(p){cur={L,p,o:stand(L,p),at:0,t:0,own:0};}return!!p;};
 function again(){let p=null;for(const L of files.values())p=p||(L.list||[]).find(q=>q.o);if(!p)return;const m=p.o.material,q=CARD.prog(GL.renderer,m);sendAsk({o:p.o,m});if(CARD.prog(GL.renderer,m)!==q)free();}
 function free(){for(const L of files.values())for(const p of L.list||[])if(p.o){p.o.geometry.dispose();p.o.material.dispose();p.o=null;}known.clear();}
 const API={
 on:false,force:false,missed:[],log:[],first:null,took:[0,0],file,stand,get busy(){return!!cur;},
 step(o){
 const now=performance.now();if(STALLS.late)last=now;if(!API.on)return false;if(HOST.session!==ses){ses=HOST.session;again();}if(cur)return on();
 if(o.now){const[n,fork,net,set]=o.now;if(!pick(n,p=>(set?p.s.includes(set):wants(n,p,fork,net))))return false;}else if(!o.soft||now-last<1000||(o.head>4&&now-last<6000)||!(o.order.some(n=>pick(n,p=>wants(n,p,'',false)))||o.order.some(n=>pick(n,()=>true))))return false;last=now;return on();
 },
 *early(names,say){
 const t0=performance.now(),todo=[];names.forEach(file);while(names.some(n=>!file(n).list)&&performance.now()-t0<2e4)yield LOAD_WAIT;
 for(const n of names){const S=setsOf(n),order=Object.keys(S).sort((a,b)=>(S[a].net?50:0)-S[a].lw[0]-(S[b].net?50:0)+S[b].lw[0]);for(const p of file(n).list||[])if(!p.o)todo.push({L:file(n),p,r:Math.min(...p.s.map(k=>(order.includes(k)?order.indexOf(k):0)))});}todo.sort((a,b)=>a.r-b.r);
 if(!side)side=GL.renderer.getContext().getExtension('KHR_parallel_shader_compile')?4:1;const all=todo.length;let turn=performance.now(),long=0,n=0;API.first=null;
 while(todo.length){
 const some=todo.splice(0,side).map(q=>({L:q.L,p:q.p,o:stand(q.L,q.p),at:0,t:0,own:0})),t1=performance.now();for(const c of some){cur=c;on();}for(const c of some){cur=c;while(cur)if(!on())yield LOAD_WAIT;}
 const t=performance.now(),d=t-t1;n+=some.length;if(d>15*some.length)long++;if(API.first===null&&(long>2||n>5)){API.first=long>2;if(long>2&&say)say(todo.length);}PACE.part=1-todo.length/all;
 if(d>15||t-turn>8){yield LOAD_REST;turn=performance.now();}
 }
 API.took=[all,Math.round(performance.now()-t0)];
 },
 ready(n,fork,net){if(!API.on)return true;const L=file(n);return!!L.list&&!L.list.some(p=>!p.o&&wants(n,p,fork,net));},
 share(n,fork,net){const L=file(n);let a=0,b=0;if(L.list)for(const p of L.list)if(wants(n,p,fork,net)){b++;if(p.o)a++;}return b?a/b:L.list?1:0;},
 has(n,k){if(!API.on)return true;const L=file(n);return!!L.list&&!L.list.some(p=>!p.o&&p.s.includes(k));},
 spare(n,m){const L=file(n);return!!L.list&&L.list.length>0&&m.isShaderMaterial&&!L.list.some(p=>L.texts[p.v]===m.vertexShader&&L.texts[p.f]===m.fragmentShader&&same(p.d,m.defines||{}));},
 met(id,m,q){if(API.on&&q&&!known.has(q)&&m.isShaderMaterial&&m.name!=='fx-threads-depth'){known.add(q);if(API.missed.length<60)API.missed.push(id+' '+m.name);}},
 dispose(){cur=null;API.on=false;free();for(const t in DOT)if(DOT[t])DOT[t].dispose();files.clear();known.clear();},
 };
 return API;
})();
const LADDER=(()=>{
 const W=352,H=1040,SHORT=800,CROP=118,X0=322,TOP=7.25,LOW=-8.6,at=(w,h)=>172+(TOP-w)/(TOP-LOW)*(h-206),yOf=w=>at(w,H);
 let o=null,page=null,xr=null,sayEl=null,sig='';
 const DEC=[[6,'1,000 km'],[3,'1 km'],[0,'1 m'],[-3,'1 mm'],[-6,'1 µm'],[-9,'1 nm']];
 const long=m=>{const u=[[1e3,'km'],[1,'m'],[1e-2,'cm'],[1e-3,'mm'],[1e-6,'µm'],[1e-9,'nm']].find(x=>m>=x[0]*.995)||[1e-9,'nm'],v=m/u[0],r=v>=10?Math.round(+v.toPrecision(2)):Math.round(v*10)/10;return num(r)===String(r)||r>=1000?num(r)+' '+u[1]:r+' '+u[1];};
 function draw(ctx,P){
 if(!o)return;const H=P.h,yOf=w=>at(w,H),L=o.stops,yE=yOf(o.end+.3),GREY=a=>'rgba(168,184,206,'+a+')',name=(s,y,px,on)=>{const t=(s.short||s.name)();setFont(ctx,vfont(fits(ctx,t,X0-62,px,26,on?700:400),on?700:400));const w=textW(ctx,t);ctx.lineWidth=7;ctx.lineJoin='round';ctx.strokeStyle='rgba(3,8,16,0.8)';ctx.strokeText(t,X0-42,y+1);ctx.fillText(t,X0-42,y+1);return w;};
 ctx.lineCap='round';ctx.lineWidth=5;ctx.strokeStyle=GREY(.8);ctx.beginPath();ctx.moveTo(X0,yOf(TOP-.1));ctx.lineTo(X0,yE);ctx.stroke();
 if(P.whole&&yE<yOf(LOW)-20){ctx.strokeStyle=GREY(.3);ctx.lineWidth=4;ctx.setLineDash([3,13]);ctx.beginPath();ctx.moveTo(X0,yE+14);ctx.lineTo(X0,yOf(LOW));ctx.stroke();ctx.setLineDash([]);}
 const next=d=>{let i=o.now+d;while(L[i]&&L[i].key==='body')i+=d;return i;},N=[next(-1),o.now,next(1)].filter(i=>i>=0&&i<L.length),hov=P.hover&&P.hover.startsWith('stop:')?+P.hover.slice(5):-1,gap=82,y=N.map(i=>yOf(L[i].lw+.3));
 for(let k=0;k<40;k++)for(let j=1;j<N.length;j++){const d=gap-(y[j]-y[j-1]);if(d>0){y[j]+=d/2;y[j-1]-=d/2;}}{const lo=Math.max(0,186-y[0]),hi=Math.max(0,y[y.length-1]-(H-44));for(let j=0;j<y.length;j++)y[j]+=lo-hi;}
 ctx.textBaseline='middle';ctx.textAlign='right';setFont(ctx,vfont(29));for(const[d,t]of DEC)if(d>LOW&&yOf(d)<=yE+4){const v=yOf(d);ctx.strokeStyle=GREY(.8);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(X0-14,v);ctx.lineTo(X0,v);ctx.stroke();if(y.some(q=>Math.abs(q-v)<46))continue;ctx.fillStyle='#c9d4e3';ctx.fillText(t,X0-30,v+1);}
 L.forEach((s,i)=>{const t=yOf(s.lw+.3),on=i===o.now;ctx.fillStyle=on?VC.cyan:N.includes(i)?'#c9d4e3':GREY(.55);ctx.beginPath();ctx.arc(X0,t,on?10:N.includes(i)?9:6,0,7);ctx.fill();});
 ctx.textAlign='right';N.forEach((i,j)=>{const s=L[i],t=yOf(s.lw+.3),on=i===o.now,id='stop:'+i;ctx.strokeStyle=on?VC.cyan:GREY(.8);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(X0-8,t);ctx.lineTo(X0-28,y[j]);ctx.stroke();if(!on){rr(ctx,6,y[j]-37,X0-34,74,14);ctx.fillStyle=i===hov?'rgba(70,217,255,0.30)':'rgba(149,166,189,0.13)';ctx.fill();ctx.lineWidth=i===hov?4:2;ctx.strokeStyle=i===hov?VC.cyan:'rgba(201,212,227,0.40)';ctx.stroke();}ctx.fillStyle=on?VC.cyan:i===hov?'#ffffff':VC.ink;name(s,y[j],on?42:40,on);P.regions.push({id,key:s.key,x:6,y:y[j]-39,w:W-12,h:78,fn:()=>goTo(s)});});
 P.low=Math.min(H,Math.max(yE,y[y.length-1]+40)+22);
 ctx.textAlign='left';ctx.textBaseline='top';
 }
 const goTo=s=>{BODY.sheet='';BODY.knows=true;stopGo(s);};
 let told=null,line='';const signed=()=>{if(!o)return'';if(told!==o.stops){told=o.stops;line=o.stops.map(s=>s.name()+s.lw.toFixed(2)).join('|');}return o.end.toFixed(2)+'|'+o.now+'|'+line;};
 function onPage(){
 const el=document.createElement('div');el.id='ladder';el.setAttribute('aria-hidden','true');
 el.innerHTML='<style>#ladder{position:fixed;right:10px;border-radius:14px;background:rgba(5,10,18,.46);backdrop-filter:blur(7px);top:max(70px,calc(48vh - 215px));height:410px;width:'+(410*W/(H-CROP)).toFixed(1)+'px;z-index:4;overflow:hidden;opacity:0;transition:opacity .3s;pointer-events:none}#ladder.on{pointer-events:auto}#ladder canvas{position:absolute;left:0;top:'+(-410*CROP/(H-CROP)).toFixed(1)+'px;width:100%;height:'+(410*H/(H-CROP)).toFixed(1)+'px;display:block}#ladder i{position:absolute;pointer-events:none;left:'+(100*X0/W)+'%;top:'+(-410*CROP/(H-CROP)).toFixed(1)+'px;width:13px;height:13px;margin:-6.5px;border-radius:50%;background:#46d9ff;box-shadow:0 0 0 3px rgba(3,8,16,.55),0 0 14px rgba(70,217,255,.7)}@media (max-width:820px),(max-height:560px){#ladder{display:none}}</style><canvas width="'+W+'" height="'+H+'"></canvas><i></i>';
 const cv=el.querySelector('canvas'),P={w:W,h:H,regions:[],hover:null,ctx:null,el,bead:el.querySelector('i')},at=ev=>{const r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*W,y=(ev.clientY-r.top)/r.height*H;return P.regions.find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h);};
 cv.addEventListener('pointermove',ev=>{const q=at(ev),h=q?q.id:null;if(h!==P.hover){P.hover=h;cv.style.cursor=q?'pointer':'default';paint(P);}});cv.addEventListener('pointerleave',()=>{if(P.hover){P.hover=null;paint(P);}});cv.addEventListener('click',ev=>{const q=at(ev);if(q)q.fn();});
 P.cv=cv;GL.canvas.parentNode.appendChild(el);sayEl=document.createElement('div');sayEl.id='insidesay';sayEl.setAttribute('role','status');sayEl.innerHTML='<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="none" stroke="rgba(149,166,189,.35)" stroke-width="3"/><circle cx="10" cy="10" r="8" fill="none" stroke="#46d9ff" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 60" transform="rotate(-90 10 10)"/></svg><span></span>';GL.canvas.parentNode.appendChild(sayEl);return P;
 }
 function paint(P){if(!P.ctx){P.ctx=P.cv.getContext('2d');fontTag(P.ctx);}P.ctx.clearRect(0,0,W,H);P.regions.length=0;draw(P.ctx,P);const h=Math.round((P.low-CROP)*410/(H-CROP));if(h!==P.high){P.high=h;P.el.style.height=h+'px';}}
 let shown=0,saying='',shareIs=-1,readyIs=0;
 function readyPage(s){
 const b=document.querySelector('#explore [data-act="skip"]');if(!b)return;if(!s){if(b.dataset.ready){delete b.dataset.ready;b.textContent=T('x.skip');b.style.backgroundImage='';}return;}
 if(!b.dataset.ready){b.dataset.ready=1;b.textContent=T('x.ready');b.style.backgroundImage='linear-gradient(#46d9ff,#46d9ff)';b.style.backgroundRepeat='no-repeat';b.style.backgroundPosition='0 100%';}b.style.backgroundSize=Math.round(100*s)+'% 4px';
 }
 let goneIs=-1,goneEl=null;
 const gonePage=s=>{if(!goneEl||!goneEl.isConnected){goneEl=document.querySelector('#explore .gone');goneIs=-1;}const p=Math.round(s*250)/250;if(!goneEl||p===goneIs)return;goneIs=p;goneEl.firstChild.style.transform=`scaleX(${p})`;goneEl.setAttribute('aria-valuenow',Math.round(100*p));};
 const API={
 draw,sig:signed,long,W,H,pane:()=>page,gone(){if(page){page.el.remove();sayEl.remove();page=null;}},
 step(n){
 o=n;const inXR=XR.on,w=clamp(o.lw+.3,LOW,TOP),y=yOf(w);if(!page)page=onPage();const s=inXR?'':signed();if(s&&s!==sig){sig=s;paint(page);}
 const a=Math.round((inXR?0:o.on)*20)/20;if(a!==shown){shown=a;page.el.style.opacity=a;page.el.classList.toggle('on',a>.5);}
 if(!inXR){const k=page.cv.clientHeight/H;page.bead.style.transform=`translateY(${(y*k).toFixed(1)}px)`;}
 if(inXR&&!xr&&XR.panelGroup)API.xr();if(xr)xr.step(at(w,SHORT),inXR&&XR.main&&XR.main.mesh.visible?o.on:0);
 const say=o.say||'';if(say!==saying){saying=say;if(say)sayEl.querySelector('span').textContent=say;sayEl.style.opacity=say&&!inXR?1:0;}if(say&&Math.abs(o.share-shareIs)>.01){shareIs=o.share;sayEl.querySelectorAll('circle')[1].setAttribute('stroke-dasharray',(50.3*o.share).toFixed(1)+' 60');}
 if(!inXR&&o.gone)gonePage(o.gone);if(xr)xr.gone(inXR?o.gone||0:0);
 if(xr){xr.say(say,o.share);xr.ready(inXR?o.ready||0:0);if(inXR)xr.lit();}if(!inXR&&(o.ready||readyIs))readyPage(o.ready||0);readyIs=inXR?0:o.ready||0;
 },
 xr(){
 panelsOver();
 const H=SHORT,mw=.229,FAR=1.07,side=29*D2R,low=20*D2R,P=Object.assign(makePanel(W,H,mw,draw,()=>signed()),{whole:true}),g=new THREE.Group();g.position.set(Math.sin(side)*Math.cos(low),-Math.sin(low),-Math.cos(side)*Math.cos(low)).multiplyScalar(FAR);g.rotation.set(-low,-side,0,'YXZ');P.mesh.material.depthTest=false;g.add(P.mesh);GL.rig.add(g);XR.panels.push(P);XR.panelMeshes.push(P.mesh);panelFirst(P,30/W);
 const flat=(w,h,mw,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const tex=new THREE.CanvasTexture(cv),m=new THREE.Mesh(new THREE.PlaneGeometry(mw,mw*h/w),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false}));m.renderOrder=52;let c=null;return{m,draw(...a){if(!c){c=cv.getContext('2d');fontTag(c);}c.clearRect(0,0,w,h);fn(c,...a);tex.needsUpdate=true;}};};
 const k=mw/W,wide=flat(368,64,368*k,(c,t)=>{setFont(c,vfont(46,700));{const w=textW(c,t);if(w>298)setFont(c,vfont(Math.floor(46*298/w),700));}c.fillStyle=VC.ink;c.textBaseline='middle';c.textAlign='center';c.fillText(t,150,34);c.fillRect(302,0,10,64);c.beginPath();c.arc(340,32,20,0,7);c.fillStyle='rgba(3,8,16,0.7)';c.fill();c.beginPath();c.arc(340,32,14,0,7);c.fillStyle='#46d9ff';c.fill();});
 const gw=new THREE.BufferGeometry(),at=new Float32Array(60),quad=(i,cx,cy,w,h)=>{const a=12*i,l=cx-w/2,r=cx+w/2,t=cy+h/2,b=cy-h/2;at[a]=at[a+6]=l;at[a+3]=at[a+9]=r;at[a+1]=at[a+4]=t;at[a+7]=at[a+10]=b;},uv=(x0,y0,x1,y1)=>[x0/368,y0/64,x1/368,y0/64,x0/368,y1/64,x1/368,y1/64],ink=uv(305,40,309,24);gw.setAttribute('position',new THREE.BufferAttribute(at,3).setUsage(THREE.DynamicDrawUsage));gw.setAttribute('uv',new THREE.Float32BufferAttribute([...uv(0,64,300,0),...uv(313,60,368,4),...ink,...ink,...ink],2));gw.setIndex([0,1,2,3,4].flatMap(i=>[0,2,1,1,2,3].map(v=>4*i+v)));
 const Y=p=>(H/2-p)*k;quad(0,0,Y(62),300*k,64*k);wide.m.geometry.dispose();wide.m.geometry=gw;wide.m.frustumCulled=false;wide.m.position.z=.002;g.add(wide.m);let beadAt=1e9;
 const over=flat(608,132,1,(c,t,s)=>{rr(c,2,2,604,128,18);c.fillStyle='#12324a';c.fill();c.save();c.clip();c.fillStyle='rgba(70,217,255,0.22)';c.fillRect(0,118,608,14);c.fillStyle=VC.cyan;c.fillRect(0,118,608*s,14);c.restore();rr(c,2,2,604,128,18);c.lineWidth=3;c.strokeStyle=VC.cyan;c.stroke();setFont(c,vfont(46,700));c.fillStyle=VC.ink;c.textBaseline='middle';c.textAlign='center';c.fillText(t,304,62);});over.m.visible=false;over.m.renderOrder=53;let overAt=0,overIs=-1;
 const line=flat(640,72,.42,(c,t,s)=>{setFont(c,vfont(26));const w=Math.min(560,textW(c,t)),x=4;rr(c,x,6,w+76,60,30);c.fillStyle='rgba(6,12,22,0.86)';c.fill();c.lineWidth=6;c.strokeStyle='rgba(149,166,189,0.35)';c.beginPath();c.arc(x+32,36,14,0,7);c.stroke();c.strokeStyle=VC.cyan;c.beginPath();c.arc(x+32,36,14,-1.571,-1.571+6.283*s);c.stroke();c.fillStyle=VC.ink;c.textBaseline='middle';c.fillText(fitText(c,t,560),x+58,38);});GL.rig.add(line.m);line.m.position.set(0,-.52,-1.05);line.m.rotation.x=-.42;line.m.visible=false;line.m.renderOrder=60;
 P.lit=null;P.hover=null;Object.defineProperty(P,'hover',{configurable:true,get:()=>null,set(v){P.lit=v;}});
 const rims=[XR.main,XR.foot,P].map(P=>{const q=flat(512,160,1,(c,w,h)=>{c.save();c.scale(512/w,160/h);rr(c,3,3,w-6,h-6,Math.min(16,h/4));c.fillStyle='rgba(255,255,255,0.15)';c.fill();c.lineWidth=4;c.strokeStyle='#e4f8ff';c.stroke();c.restore();});q.m.visible=false;q.m.renderOrder=52;P.mesh.add(q.m);return{P,q,id:null,nd:-1,w:0,h:0};});
 const lit=()=>{for(const R of rims){
 const P=R.P,id=P.lit;if(id===R.id&&P.nd===R.nd)continue;R.id=id;R.nd=P.nd;const r=id?P.regions.find(q=>q.id===id):null;if(!r){R.q.m.visible=false;continue;}
 const k1=P.mesh.geometry.parameters.width/P.w;if(r.w!==R.w||r.h!==R.h){R.w=r.w;R.h=r.h;R.q.draw(r.w,r.h);}R.q.m.position.set((r.x+r.w/2-P.w/2)*k1,(P.h/2-r.y-r.h/2)*k1,.001);R.q.m.scale.set(r.w*k1,r.h*k1/(160/512),1);R.q.m.visible=true;
 }};
 const way=flat(64,16,1,c=>{c.fillStyle='#33485f';c.fillRect(0,0,32,16);c.fillStyle='#46d9ff';c.fillRect(32,0,32,16);}),wg=new THREE.BufferGeometry(),wp=new Float32Array(24);wg.setAttribute('position',new THREE.BufferAttribute(wp,3).setUsage(THREE.DynamicDrawUsage));wg.setAttribute('uv',new THREE.Float32BufferAttribute([.1,1,.4,1,.1,0,.4,0,.6,1,.9,1,.6,0,.9,0],2));wg.setIndex([0,2,1,1,2,3,4,6,5,5,6,7]);way.m.geometry.dispose();way.m.geometry=wg;way.m.frustumCulled=false;way.m.visible=false;way.m.renderOrder=53;let wayIs=-1;
 let len=1,wasAt=0,barIs=-1;const T0=new Set([g]);
 xr={lit,gone(s){
 const M=XR.main,q=s&&M&&M.mesh.visible&&!BODY.sheet&&M.regions&&M.regions.some(r=>r.id==='skip')?M.gone:null;if(!q){way.m.visible=false;return;}
 if(way.m.parent!==M.mesh){M.mesh.add(way.m);way.draw();}way.m.visible=true;const n=Math.round(s*400)+1e3*Math.round(q[1]);if(n===wayIs)return;wayIs=n;const k=M.mesh.geometry.parameters.width/M.w,x=(q[0]-M.w/2)*k,y=(M.h/2-q[1])*k,w=q[2]*k,h=12*k;[w,s*w].forEach((v,i)=>{for(let j=0;j<4;j++){const a=12*i+3*j;wp[a]=x+(j&1?v:0);wp[a+1]=y-(j>1?h:0);wp[a+2]=.0025+.0005*i;}});wg.attributes.position.needsUpdate=true;
 },ready(s){
 const M=XR.main,q=s&&M&&M.mesh.visible&&!BODY.sheet&&M.regions?M.regions.find(r=>r.id==='skip'):null;if(!q){over.m.visible=false;overIs=-1;return;}
 const n=performance.now(),p=Math.round(s*40),mw=M.mesh.geometry.parameters.width/M.w;if(over.m.parent!==M.mesh)M.mesh.add(over.m);over.m.position.set((q.x+q.w/2-M.w/2)*mw,(M.h/2-q.y-q.h/2)*mw,.002);over.m.scale.set(q.w*mw,q.h*mw/(132/608),1);
 if(p!==overIs&&(overIs<0||n-overAt>500)){overIs=p;overAt=n;over.draw(T('x.ready'),s);}over.m.visible=true;
 },
 step(y,on){
 const v=on>.5;P.want=P.mesh.visible=wide.m.visible=v;if(!v)return;const n=performance.now(),g0=XR.globeBase,g1=XR.globeOff,unit=XR.R/(XR.far||1)/Math.max(.2,Math.hypot(g0.x+g1.x,g0.y+g1.y,g0.z+g1.z))*1.03*FAR/k,m=Math.pow(10,o.lw)/unit;
 if(n-wasAt>120){const top=300*m,e=Math.pow(10,Math.floor(Math.log10(top)+1e-9));let l=e;if(2*e<=top)l=2*e;if(5*e<=top)l=5*e;if(Math.abs(l/len-1)>1e-6){len=l;wasAt=n;wide.draw(long(l));}}
 const w=Math.min(320,len/m)*k,by=Y(y);if(Math.abs(by-beadAt)>1e-5||Math.abs(w-barIs)>1e-5){beadAt=by;barIs=w;quad(1,(X0-W/2)*k,by,56*k,56*k);quad(2,0,Y(112),w,5*k);quad(3,-w/2,Y(106),5*k,17*k);quad(4,w/2,Y(106),5*k,17*k);gw.attributes.position.needsUpdate=true;}
 },say(t,s){
 const v=!!t&&XR.on,M=XR.main,by=M&&M.mesh.visible&&!BODY.sheet?M:null,home=by?M.mesh:GL.rig;line.m.visible=v;if(!v){this.told='';return;}if(line.m.parent!==home){home.add(line.m);if(by)line.m.rotation.x=0;else{line.m.position.set(0,-.52,-1.05);line.m.rotation.x=-.42;}}
 if(by){const q=M.mesh.geometry.parameters;line.m.position.set(.21-q.width/2,q.height*(.5-(M.mesh.userData.cut||0))+.034,.004);}const n=t+Math.round(s*24);if(n!==this.told){this.told=n;line.draw(t,s);}},told:'',all:T0};
 },
 };
 return API;
})();
const LEAF=(()=>{
 const AT='[data-inside]:not(.picking):not(.arr-ed)',SIDE=`body[data-inside=side]${AT}`,SHEET=`body[data-inside=sheet]${AT}`,ANY=`body${AT}`,OPEN=':is(:not(.focus),.fc-drawer,.fc-text)',CARD=`${OPEN} #top ~ #panel`,GO='.exploring';
 const css=`
#explore .tabs{display:none!important}
${ANY}{--edge:max(14px,env(safe-area-inset-left,0px));--foot:max(12px,env(safe-area-inset-bottom,0px));--card:clamp(272px,38vw,340px)}
@media (min-width:900px){${ANY}{--edge:max(22px,env(safe-area-inset-left,0px));--foot:16px;--card:min(29rem,37vw)}}
${ANY}${CARD}{display:flex;flex-direction:column;overflow:hidden;padding:0;top:auto;height:auto;scrollbar-width:none}
${ANY}:not(${GO})${CARD}{display:block;overflow-y:auto;padding:22px 24px}
${SIDE}${CARD}{left:var(--edge);right:auto;width:var(--card);bottom:var(--foot);max-height:calc(100dvh - 66px - var(--foot));border-radius:12px}
${SHEET}${CARD}{left:0;right:0;width:auto;bottom:0;padding-bottom:env(safe-area-inset-bottom,0px);max-height:min(62%,calc(100dvh - 280px));border-radius:14px 14px 0 0}
${SHEET}:not(${GO})${CARD}{bottom:0;max-height:62%;padding-bottom:26px}
@media (max-height:480px){${SIDE}${CARD}{max-height:calc(100dvh - 50px - var(--foot))}}
${SIDE}.focus #fcHandle{display:none!important}
${ANY}${GO} #explore,${ANY}${GO} #explore .pane.on{display:flex;flex-direction:column;flex:0 1 auto;min-height:0}
#explore .in-mid{flex:0 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:18px 22px 4px;scrollbar-width:thin}
#explore .in-mid.more{-webkit-mask-image:linear-gradient(to top,transparent,#000 40px);mask-image:linear-gradient(to top,transparent,#000 40px)}
#explore .in-foot{flex:none;padding:10px 22px 14px}
${SHEET} #explore .in-mid{padding:6px 18px 2px}
${SHEET}:not(.focus) #explore .in-mid{padding-top:16px}
${SHEET} #explore .in-foot{padding:8px 18px 14px}
@media (max-height:480px){#explore .in-mid{padding:12px 16px 2px}#explore .in-foot{padding:8px 16px 10px}}
#explore .kick{margin:0 0 3px;font-size:13px;font-weight:700;color:var(--cyan)}
#explore .in-mid h3{margin:0 0 7px;font-size:25px;line-height:1.18;overflow-wrap:anywhere}
#explore .in-mid p{margin:0 0 10px;font-size:16px;line-height:1.48}
#explore .in-mid p.fact{padding:1px 0 1px 11px;border-left:3px solid var(--cyan);font-weight:700;line-height:1.36}
#explore .in-mid p.key{display:flex;gap:10px;align-items:center;font-size:15px;margin-bottom:6px}
#explore .in-mid p.is{font-size:13.5px;line-height:1.4;color:var(--muted)}
#explore .in-mid .dots{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:14.5px}
#explore .ask{margin:0 0 8px;font-size:15px;line-height:1.35;font-weight:700}
#explore .row{display:grid;gap:8px;margin:0 0 8px}
#explore .row:last-child{margin-bottom:0}
#explore .row .btn,#explore .row .btn.big{margin:0}
#explore .row .btn{min-height:42px;padding:6px 8px;border-radius:9px;font-size:15px;line-height:1.2;white-space:normal;overflow-wrap:break-word;-webkit-backdrop-filter:none;backdrop-filter:none}
#explore .row .btn.big{min-height:50px;font-size:16.5px}
#explore .row .btn.small{min-height:38px;font-size:14px;background:none;color:var(--ink)}
#explore .row .btn[aria-pressed=true]{border-color:var(--cyan);box-shadow:inset 0 0 0 1px var(--cyan);color:var(--cyan);font-weight:700}
#explore .row .btn:active,#viewctl .btn:active,#viewctl .seg button:active{filter:brightness(.86)}
@media (hover:hover){#explore .row .btn.primary:hover{filter:brightness(1.12)}#explore .row .btn:not(.primary):hover{border-color:var(--cyan)}}
@media (max-height:480px){#explore .in-foot .ask{display:none}#explore .in-mid.more{-webkit-mask-image:linear-gradient(to top,transparent,#000 22px);mask-image:linear-gradient(to top,transparent,#000 22px)}#explore .in-mid h3{font-size:21px;margin-bottom:5px}#explore .in-mid p{font-size:15px;line-height:1.42;margin-bottom:8px}#explore .kick{font-size:12.5px}#explore .row{gap:7px;margin-bottom:7px}#explore .row .btn{min-height:40px;font-size:14px;padding:4px 6px}#explore .row .btn.big{min-height:44px;font-size:15px}#explore .row .btn.small{min-height:36px}}
@media (max-width:899px){${SIDE} #explore .in-mid{padding-left:15px;padding-right:15px}${SIDE} #explore .in-foot{padding-left:12px;padding-right:12px}${SIDE} #explore .row{gap:6px;margin-bottom:6px}${SIDE} #explore .row .btn{padding:4px 3px;font-size:14px}${SIDE} #explore .row .btn.small{font-size:13.5px}}
#explore .said{position:relative}
#explore .read{display:none;position:absolute;top:-5px;right:0;margin:0;min-height:34px;padding:4px 13px;font-size:14px;border-radius:9px;background:none;color:var(--ink)}
#explore .read::after{content:'';position:absolute;inset:-6px -14px -4px -14px}
#explore .said:is(.cut,.all) .read{display:block}
#explore .said:is(.cut,.all) .kick{padding-right:104px;min-height:27px}
#explore .said.cut{cursor:pointer}
#explore .said.cut.whole{cursor:auto}
#explore .said.cut.whole:not(.all) .read{display:none}
#explore .said.cut.whole:not(.all) .kick{padding-right:0}
#explore .said.cut :is(.is,.dots),#explore .said.bare :is(.key,.fact),#explore .in-mid.few>:not(.said),#explore .in-mid.lean>.off{display:none}
#explore .grp{display:flex;align-items:center;gap:10px;margin:0 0 12px;flex-wrap:wrap}
#explore .grp>span{color:var(--ink);font-size:14.5px;min-width:84px}
#explore .pane .seg,${ANY}${GO} #viewctl .seg{background:#f3f6fb;border-radius:9px;-webkit-backdrop-filter:none;backdrop-filter:none}
#explore .pane .seg button,${ANY}${GO} #viewctl .seg button{color:#0c1626;font-size:14px;padding:0 12px;min-height:40px}
#explore .pane .seg button+button,${ANY}${GO} #viewctl .seg button+button{border-left:1px solid rgba(12,22,38,.16)}
#explore .pane .seg button[aria-pressed=true],${ANY}${GO} #viewctl .seg button[aria-pressed=true]{background:#00769f;color:#fff}
${ANY}${GO} #viewctl{gap:10px;flex-wrap:nowrap}
${ANY}${GO} #viewctl .grp{gap:9px;font-size:14px;flex:none}
${ANY}${GO} #viewctl .grp>span{background:rgba(5,10,18,.80);color:#fff;font-weight:700;padding:5px 10px;border-radius:8px;text-shadow:none}
#viewctl .netsw{flex:0 1 auto;min-width:0;display:inline-flex;align-items:center;gap:9px;min-height:40px;padding:4px 13px 4px 11px;border-radius:9px;background:#f3f6fb;color:#0c1626;border-color:transparent;font-size:14px;line-height:1.15;text-align:left;-webkit-backdrop-filter:none;backdrop-filter:none}
#viewctl .netsw i{flex:none;position:relative;width:34px;height:20px;border-radius:10px;background:#8794a8;transition:background .15s}
#viewctl .netsw i::after{content:'';position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .15s}
#viewctl .netsw[aria-pressed=true]{background:#00769f;color:#fff;font-weight:700}
#viewctl .netsw[aria-pressed=true] i{background:#46d9ff}
#viewctl .netsw[aria-pressed=true] i::after{transform:translateX(14px)}
#viewctl .grp.zoom{margin-left:auto}
@keyframes inside-lit{0%,55%{box-shadow:inset 0 0 0 3px #fff}100%{box-shadow:inset 0 0 0 3px rgba(255,255,255,0)}}
#viewctl .look.flash button[aria-pressed=true]{animation:inside-lit 1.5s ease-out}
${SIDE}${OPEN} #bar{left:calc(var(--edge) + var(--card));padding-left:14px}
@media (max-width:1199px){${ANY}${GO} #viewctl .grp.look>span{display:none}}
@media (max-width:1099px){${ANY}${GO} #viewctl .grp.look>span,${ANY}${GO} #viewctl .grp.zoom{display:none}}
@media (max-width:899px){${ANY}${GO} #viewctl{gap:7px}${ANY}${GO} #viewctl .seg button{padding:0 10px;font-size:13.5px}#viewctl .netsw{padding:3px 10px 3px 8px;gap:7px;font-size:13.5px}}
${SHEET}${GO}.focus #viewctl,${SIDE}${GO}.focus #viewctl{overflow:visible;-webkit-mask-image:none!important;mask-image:none!important}
:is(${SHEET},${SIDE})${GO}.focus.fc-drawer #fcCtl{display:none}
${SHEET}${GO}${OPEN} #bar{bottom:var(--sheet-h,0px);height:auto;min-height:0;padding:0 12px;background:none;-webkit-backdrop-filter:none;backdrop-filter:none;pointer-events:none}
${SHEET}${GO}${OPEN} #bar>*{pointer-events:auto}
${SHEET}${GO}${OPEN} #viewctl:not(:empty){padding-bottom:8px}
${SIDE}${GO}.focus #bar{background:none;-webkit-backdrop-filter:none;backdrop-filter:none}
${SIDE}${GO}.focus #fcSound{width:40px;height:40px;border-radius:50%;background:rgba(5,10,18,.62)}
${SHEET}${GO}${OPEN} #fcSound{position:fixed;top:calc(var(--fc-top,60px) + 8px);right:10px;width:42px;height:42px;border-radius:50%;background:rgba(5,10,18,.62)}
${SHEET}${GO}.focus #viewctl .netsw{padding:3px 9px 3px 7px;gap:6px;font-size:12.5px}
${SHEET}${GO}.focus #viewctl .netsw span{min-width:84px}
${SHEET}${GO}.focus #viewctl .seg button{padding:0 7px;font-size:13px}
${SHEET}${GO}.focus:not(.fc-drawer) #bar{flex-wrap:wrap;height:auto;padding-top:8px;padding-bottom:calc(8px + env(safe-area-inset-bottom,0px));justify-content:flex-end}
${SHEET}${GO}.focus:not(.fc-drawer) #viewctl{flex:1 0 100%}
${ANY}:not(${GO}) :is(#bar,#slides,#btnMode){display:none!important}
${ANY}:not(${GO}) #btnGoExplore{font-size:19px;padding:14px 34px;min-height:54px}
${ANY}:not(${GO}) .credits{font-size:14px}
${SIDE}:not(${GO}) #story h1{font-size:clamp(30px,5.2vw,56px);margin-top:0}
@media (max-height:480px){${ANY}:not(${GO})${CARD}{padding:14px 18px}${SIDE}:not(${GO}) #story h1{font-size:28px;margin-bottom:6px}${SIDE}:not(${GO}) #story .lede{font-size:16px;margin-bottom:10px}${SIDE}:not(${GO}) #story p{font-size:15px;margin-bottom:10px}${ANY}:not(${GO}) #btnGoExplore{min-height:46px;padding:8px 28px;font-size:17px}}
#inscale{position:fixed;z-index:4;right:18px;bottom:76px;padding:4px 9px 8px;border-radius:8px;background:rgba(5,10,18,.62);color:#fff;font:700 15px/1.25 B612,system-ui,sans-serif;text-align:center;opacity:0;transition:opacity .3s,bottom .2s;pointer-events:none;white-space:nowrap}
#inscale i{display:block;height:6px;margin:2px auto 0;box-sizing:border-box;border:2px solid #fff;border-top:0;min-width:8px}
#explore .gone{height:6px;border-radius:3px;background:rgba(12,22,38,.16);overflow:hidden;margin:0 0 2px}
#explore .gone i{display:block;height:100%;background:#00769f;transform-origin:0 50%;transform:scaleX(0);transition:transform .12s linear}
#insidesay{position:fixed;left:12px;bottom:92px;max-width:46vw;z-index:5;font:14px B612,system-ui,sans-serif;color:#eaf6ff;background:rgba(6,12,22,.82);border-radius:18px;padding:8px 16px 8px 12px;display:flex;gap:10px;align-items:center;opacity:0;transition:opacity .25s;pointer-events:none}
#insidesay svg{width:18px;height:18px;flex:none}
body:not(.exploring) #ladder,body:not(.exploring) #insidesay,body:not(.exploring) #inscale{display:none}
#explore :focus-visible{outline:3px solid #0c5bd8;outline-offset:2px}
${ANY}${GO} #bar :focus-visible{outline:3px solid #fff;outline-offset:2px}`;
 const FULL=new WeakMap();let style=null,scale=null,bar=null,num=null,lies='',said='',wide=0,on=-1,at=0,seen=0,key='',high=-1;
 const el=id=>document.getElementById(id),box=id=>{const e=el(id),r=e&&e.getBoundingClientRect();return r&&r.width>8&&r.height>8?r:null;},coarse=typeof matchMedia==='function'?matchMedia('(pointer: coarse)'):null;
 const side=()=>window.innerWidth>=900||window.innerWidth>=1.15*window.innerHeight;
 function begin(){
 style=document.createElement('style');style.textContent=css;document.head.appendChild(style);scale=document.createElement('div');scale.id='inscale';scale.setAttribute('aria-hidden','true');scale.innerHTML='<span></span><i></i>';GL.canvas.parentNode.appendChild(scale);num=scale.firstChild;bar=scale.lastChild;
 }
 function lie(){const s=side();if(s&&!GL.wide&&!GL.bare){GL.wide=true;GL.fit=Math.max(1,1.55*window.innerHeight/window.innerWidth);}const k=s?'side':'sheet';if(k!==lies||document.body.dataset.inside!==k){lies=k;document.body.dataset.inside=k;key='';}}
 function free(){
 const w=window.innerWidth,h=window.innerHeight,p=GL.bare?null:box('panel'),b=box('bar'),l=side()&&APP.mode==='explore'&&box('ladder'),o=[0,h<480?48:60,l&&+el('ladder').style.opacity>.5?l.left:w,b?Math.min(h,b.top):h];if(p){if(side())o[0]=p.right;else o[3]=Math.min(o[3],p.top);}return o;
 }
 function stand(){const p=side()||APP.mode!=='explore'?null:box('panel'),h=p?Math.round(window.innerHeight-p.top):0;if(h!==high){high=h;document.body.style.setProperty('--sheet-h',h+'px');}}
 function fit(){
 const x=el('explore'),m=x&&x.querySelector('.in-mid'),s=m&&m.querySelector('.said');if(!s)return;const p=s.querySelector('.text'),sheet=!side(),q=el('panel'),room=Math.max(350,.5*window.innerHeight),over=()=>m.scrollHeight-m.clientHeight>2||(sheet&&q.offsetHeight>room);
 s.classList.remove('cut','bare','whole');m.classList.remove('few','lean');delete s.dataset.act;if(p){if(!FULL.has(p))FULL.set(p,p.textContent);if(p.textContent!==FULL.get(p))p.textContent=FULL.get(p);}if(s.classList.contains('all')||!s.querySelector('.read'))return;const lh=p?parseFloat(getComputedStyle(p).lineHeight)||23:1,has=p?Math.round(p.clientHeight/lh):0,small=!!s.querySelector('.is, .dots');
 if(!over()&&!(sheet&&(has>3||small)))return;s.classList.add('cut');s.dataset.act='long';const few=window.innerHeight<700?2:3,most=sheet&&has>few+1?few:has,W=p?FULL.get(p).split(' '):[],put=k=>{p.textContent=k<W.length?W.slice(0,k).join(' ').replace(/[\s,;:.(–-]+$/,'')+' …':FULL.get(p);};
 const lines=n=>{if(!p)return;put(W.length);if(n>=has)return;let a=1,b=W.length;while(a<b){const k=(a+b+1)>>1;put(k);if(p.clientHeight<(n+.5)*lh)a=k;else b=k-1;}put(a);},down=to=>{let n=most;lines(n);while(n>to&&over())lines(--n);};
 lines(most);if(over())m.classList.add('lean');down(Math.min(2,most));if(over()){s.classList.add('bare');down(1);}if(over()){m.classList.add('few');down(1);}
 const whole=!s.classList.contains('bare')&&!s.querySelector('.dots')&&(!p||p.textContent===FULL.get(p));s.classList.toggle('whole',whole);if(whole)delete s.dataset.act;
 }
 const NICE=[1,2,5,10];
 function measure(lw){
 const v=GL.camera.view,h=v&&v.enabled?v.fullHeight:window.innerHeight,z=v&&v.enabled?v.height/v.fullHeight:1,unit=h/2/Math.tan(GL.camera.fov*D2R/2)/(GL.camera.position.length()||3.6)/z,m=Math.pow(10,lw)/unit,most=Math.min(150,.3*window.innerWidth),top=most*m,e=Math.pow(10,Math.floor(Math.log10(top)+1e-9));let L=e;for(const k of NICE)if(k*e<=top*(1+1e-9))L=k*e;
 const t=LADDER.long(L),px=Math.round(L/m);if(t!==said){said=t;num.textContent=t;}if(px!==wide){wide=px;bar.style.width=px+'px';}
 }
 return{
 side,free,fit,tall:()=>window.innerHeight>=620&&side(),touch:()=>!!(coarse&&coarse.matches),get lies(){return lies;},
 step(lw){
 if(!style)begin();lie();const a=APP.mode==='explore'&&!GL.bare?1:APP.mode==='explore'? .999:0;if(a!==on){on=a;scale.style.opacity=a;}if(!a)return;measure(lw);const n=performance.now(),size=1e4*window.innerWidth+window.innerHeight;if(n-at<200&&size===seen)return;at=n;if(size!==seen){seen=size;fit();}stand();
 const f=free(),y=Math.round(window.innerHeight-f[3]+10),l=f[2]<window.innerWidth&&el('ladder').getBoundingClientRect().bottom>f[3]-56,r=l?Math.round(window.innerWidth-f[2]+8):side()?18:12,k=r+'|'+y+'|'+Math.round((f[0]+f[2])/2);if(k!==key){key=k;scale.style.right=r+'px';scale.style.bottom=y+'px';const s=el('insidesay');if(s){s.style.left=Math.round(f[0]+12)+'px';s.style.bottom=y+'px';s.style.maxWidth=Math.round(.94*(f[2]-f[0])-200)+'px';}}
 const m=document.querySelector('#explore .in-mid');if(m){if(m.scrollHeight-m.clientHeight>2&&!m.querySelector('.all'))fit();m.classList.toggle('more',m.scrollHeight-m.clientHeight-m.scrollTop>8);}
 },
 kept(draw){
 const x=el('explore'),c=document.activeElement,had=c&&c!==document.body&&c.closest&&c.closest('#explore, #viewctl'),id=had&&c.dataset.act,m0=x&&x.querySelector('.in-mid'),was=m0&&[m0.dataset.of,m0.scrollTop];draw();at=0;fit();stand();
 const m=x&&x.querySelector('.in-mid');if(m&&was&&was[0]===m.dataset.of&&was[1])m.scrollTop=was[1];if(m)m.classList.toggle('more',m.scrollHeight-m.clientHeight-m.scrollTop>8);
 if(had&&!document.contains(c)){const b=(id&&[...document.querySelectorAll('#explore [data-act], #viewctl [data-act]')].find(e=>e.dataset.act===id&&(e.dataset.v||'')===(c.dataset.v||'')))||x.querySelector('.in-foot .btn.primary')||x.querySelector('.in-foot .btn');if(b)b.focus({preventScroll:true});}
 },
 gone(){if(style){style.remove();scale.remove();style=scale=null;}delete document.body.dataset.inside;document.body.style.removeProperty('--sheet-h');lies='';on=high=-1;},
 };
})();
const TAGS={want:'',lw:0,at:[]};
const TAGWORD=q=>T(q[2].includes('.')?q[2]:'tag.'+q[2]);
TAGS.make=function(K,set){
 const{THREE}=K,MOST=4,U=NETKIT.uni(),say=NETKIT.names(set,4,U,{cols:2,order:52,lines:2*MOST+2,ground:true}),_v=new THREE.Vector3(),_p=new THREE.Vector3(),_m=new THREE.Matrix4(),WHITE=[1,1,1];set.group.add(say);say.visible=false;say.material.uniforms.uA={value:1};U.uNet.value.set(1,1,1,0);
 let key='',L=[],on=0,size=0,said=false;
 const RECT=new Float64Array(24),SIDE=[1,1,1,1],WANT=[1,1,1,1],SEEN=[0,0,0,0],_to=[0,0,0],OFF=[0,0,0,0],NOFF=[0,0,0,0],BOX=new Float64Array(16),_box=[0,0,0,0],UP=[0,.2,-.2,.4,-.4,.65,-.65];let boards=0,looked=0;
 TAGS.now={RECT,SIDE,WANT,SEEN,OFF,BOX,get boards(){return boards;}};
 const flat=(v,xr)=>{if(!xr){v.applyMatrix4(set.group.matrixWorld).project(GL.camera);return v;}const d=Math.max(.05,NETKIT.seat()-v.z);return v.set(v.x/d,v.y/d,0);};
 const board=(x0,y0,x1,y1)=>{if(boards<6)RECT.set([x0,y0,x1,y1],4*boards++);};
 function boardsNow(xr){
 boards=0;TAGS.now.scale=-1;if(!xr){for(const id of['panel','ladder','viewctl','top','inscale']){const e=document.getElementById(id),r=e&&e.getBoundingClientRect(),to=r&&id==='viewctl'&&e.lastElementChild?[...e.children].reduce((m,c)=>Math.max(m,c.getBoundingClientRect().right),0):r&&r.right;if(r&&r.width>8&&r.height>8){if(id==='inscale')TAGS.now.scale=4*boards;board(2*r.left/innerWidth-1,1-2*r.bottom/innerHeight,2*to/innerWidth-1,1-2*r.top/innerHeight);}}return;}
 for(const m of XR.panelMeshes||[]){const g=m.visible&&m.geometry.parameters,up=.5-(m.userData.cut||0);if(!g||!g.width)continue;m.updateWorldMatrix(true,false);let x0=9,y0=9,x1=-9,y1=-9;for(let i=0;i<4;i++){flat(_p.set((i&1? .5:-.5)*g.width,(i&2?up:-.5)*g.height,0).applyMatrix4(m.matrixWorld).applyMatrix4(_m),true);x0=Math.min(x0,_p.x);x1=Math.max(x1,_p.x);y0=Math.min(y0,_p.y);y1=Math.max(y1,_p.y);}board(x0,y0,x1,y1);}
 }
 const under=(x0,y0,x1,y1,more)=>{for(let i=0;i<4*boards;i+=4)if(x1>RECT[i]-more&&x0<RECT[i+2]+more&&y1>RECT[i+1]-more&&y0<RECT[i+3]+more)return true;return false;};
 TAGS.board=(x0,y0,x1,y1)=>TRIP.view.xr&&under(x0,y0,x1,y1,.008);TAGS.look=page=>{const xr=TRIP.view.xr;if(!xr&&!page)return;set.group.updateWorldMatrix(true,false);_m.copy(set.group.matrixWorld).invert();boardsNow(xr);};
 TAGS.clear=(x0,y0,x1,y1,z,high=.62)=>{const xr=TRIP.view.xr;flat(_p.set(x0,y0,z),xr);const a=_p.x,b=_p.y;flat(_p.set(x1,y1,z),xr);return!under(Math.min(a,_p.x),Math.min(b,_p.y),Math.max(a,_p.x),Math.max(b,_p.y),.008)&&(xr?Math.max(Math.abs(b),Math.abs(_p.y))<high:Math.max(Math.abs(a),Math.abs(_p.x))<.985&&Math.max(Math.abs(b),Math.abs(_p.y))<.97);};
 TAGS.free=(obj,x,y,z,r,side,letters,high)=>{const k=obj.matrixWorld.getMaxScaleOnAxis()*_m.getMaxScaleOnAxis();_v.set(x,y,z).applyMatrix4(obj.matrixWorld).applyMatrix4(_m);const h=high*Math.max(.35,Math.min(1.2,(NETKIT.seat()-_v.z)/3.6)),w=.47*letters*h,X=_v.x,Y=_v.y,Z=_v.z,R=r*k+.2*h,l=side===1?X+R:side===-1?X-R-w:X-w/2,y0=Math.abs(side)===2?Y+Math.sign(side)*(R+.22*h):Y;return TAGS.clear(l,y0-.36*h,l+w,y0+.36*h,Z);};
 TAGS.seen=(obj,x,y,z,out,j)=>{const k=obj.matrixWorld.getMaxScaleOnAxis()*_m.getMaxScaleOnAxis();_v.set(x,y,z).applyMatrix4(obj.matrixWorld).applyMatrix4(_m);const d=Math.max(.3,NETKIT.seat()-_v.z);out[j]=_v.x/d;out[j+1]=_v.y/d;out[j+2]=k/d;};
 function place(q,c,side,xr,to,off){
 const rise=(q[4]===undefined? .14:q[4])+(off||0),zt=Math.max(c[2],-.7),away=NETKIT.seat()-zt,f=away/Math.max(.3,NETKIT.seat()-c[2]);to[0]=c[0]*f+side*(q[5]||.20);to[1]=c[1]*f+rise;to[2]=zt;const h=say.uName.x*Math.max(.35,Math.min(1.2,away/3.6)),long=side*(.4+.50*TAGWORD(q).length)*h;
 if(!xr){
 const cam=GL.camera,nx=x=>_p.set(x,to[1],to[2]).applyMatrix4(set.group.matrixWorld).project(cam).x,x0=nx(to[0]+long),k1=(nx(to[0]+long+.1)-x0)/.1,over=Math.abs(x0)-.95;if(over>0&&x0*side>0&&k1>0)to[0]-=side*over/k1;
 const px=c[0]*f,dy=rise;if(side*(to[0]-px)<.05)to[1]=c[1]*f+(dy<0?-1:1)*Math.max(Math.abs(dy),.05+.95*h);
 const top=1-2*74/Math.max(300,innerHeight),ny=y=>_p.set(to[0],y,to[2]).applyMatrix4(set.group.matrixWorld).project(cam).y,y0=ny(to[1]),up=(ny(to[1]+.1)-y0)/.1;if(y0>top&&up>0)to[1]-=(y0-top)/up;
 }
 flat(_p.set(to[0],to[1]-.4*h,zt),xr);const ax=_p.x,ay=_p.y;flat(_p.set(to[0]+long,to[1]+.4*h,zt),xr);_box[0]=Math.min(ax,_p.x);_box[1]=Math.min(ay,_p.y);_box[2]=Math.max(ax,_p.x);_box[3]=Math.max(ay,_p.y);return!under(_box[0],_box[1],_box[2],_box[3],.012)&&(xr||(_box[0]>-.99&&_box[2]<.99&&_box[1]>-.99&&_box[3]<.99));
 }
 const alone=i=>{for(let k=0;k<i;k++)if(WANT[k]&&_box[2]>BOX[4*k]-.008&&_box[0]<BOX[4*k+2]+.008&&_box[3]>BOX[4*k+1]-.006&&_box[1]<BOX[4*k+3]+.006)return false;return true;};
 function seek(q,c,i,xr){for(let t=-1;t<UP.length;t++)for(let s=0;s<2;s++){const side=s?-SIDE[i]:SIDE[i],off=t<0?NOFF[i]:UP[t];if(place(q,c,side,xr,_to,off)&&alone(i)){NOFF[i]=off;for(let k=0;k<4;k++)BOX[4*i+k]=_box[k];return side;}}return 0;}
 const HOME=[0,0,0],_h=[0,0,0],_u=[0,0,0];
 function home(S){
 const lw=TRIP.own.lw,s=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};let a=.85*s((lw-2.75)/.3)*(1-(TRIP.view.netOn||0));if(a<=0)return 0;
 NAMES.seen(HOME,_h);_u[1]=Math.pow(10,lw);NAMES.seen(_u,_u);const x=_u[0]-_h[0],y=_u[1]-_h[1],z=_u[2]-_h[2],ez=NETKIT.seat()-_h[2],up=(ez*z-_h[0]*x-_h[1]*y)/Math.hypot(_h[0],_h[1],ez);_u[0]=_u[2]=0;
 if(lw>5)a*=s((up-.05)/.2);const d=Math.max(.3,ez)/3.6;say.dot(2*MOST,_h,.0085*d,WHITE,a);say.dot(2*MOST+1,_h,.030*d,WHITE,.8*a,.0017*d);return a;
 }
 const listOf=k=>{const[o,s]=k.split('.'),T1=WAYS[o]&&WAYS[o].tags;return(T1&&T1[s||o])||[];};
 const words=()=>say.say(L.length?L.map((q,i)=>[TAGWORD(q),[0,0,0],0,SIDE[i],1]):[['',[0,0,0],0,1,0]]);
 return(S,dt)=>{
 const want=(S.tags_on||0)>.01?TAGS.want:key,h=Math.min(.1,dt||.016);on=Math.max(0,Math.min(1,on+(want===key&&(S.tags_on||0)>.5?h/.5:-h/.3)));
 if(on<=0&&want!==key){key=want;size=TAGS.lw;L=listOf(key).slice(0,MOST);L.forEach((q,i)=>{SIDE[i]=WANT[i]=q[3];SEEN[i]=OFF[i]=NOFF[i]=0;});looked=0;words();}
 const show=on>0&&L.length>0,spot=home(S);if(spot>0&&key===''&&!said){said=true;words();}say.visible=show||spot>0;TAGS.at.length=0;if(!show&&!L.length&&!spot)return;
 const xr=TRIP.view.xr,wing=WINGS.on.get(WINGS.PLACE[key.split('.')[0]]),e=on*on*(3-2*on);say.uName.x=xr?NETKIT.degrees(1.6):Math.max(NETKIT.degrees(.74),NETKIT.pixels(15));say.uName.z=show?e:1;set.group.updateWorldMatrix(true,false);_m.copy(set.group.matrixWorld).invert();let shows=false;if(wing)for(const k in wing.up)if(wing.up[k].group.visible){shows=true;break;}
 const now=performance.now(),look=now-looked>200;if(look){looked=now;boardsNow(xr);}let turned=false;
 L.forEach((q,i)=>{
 const s=(wing&&wing.up[q[0]])||(q[0]&&GL.sets[q[0]]),g=s&&s.group;let there=q[0]?!!g&&g.visible:shows;
 if(there&&!q[0]){const k=Math.pow(10,size-TRIP.view.lw);_v.set(k*q[1][0],k*q[1][1],k*q[1][2]);}else if(there){g.updateWorldMatrix(true,false);if(typeof q[1]==='function'){const p=q[1](s,_v);there=!!p;if(p)_v.applyMatrix4(_m);}else _v.set(q[1][0],q[1][1],q[1][2]).applyMatrix4(g.matrixWorld).applyMatrix4(_m);}
 const c=[_v.x,_v.y,_v.z],f=(NETKIT.seat()-Math.max(c[2],-.7))/Math.max(.3,NETKIT.seat()-c[2]);if(there)TAGS.at.push(c);
 if(there&&look){flat(_p.set(c[0],c[1],c[2]),xr);const lost=under(_p.x,_p.y,_p.x,_p.y,-.006)||!xr&&(Math.abs(_p.x)>1||_p.y>1.02-2*74/Math.max(300,innerHeight));WANT[i]=lost?0:seek(q,c,i,xr);}
 SEEN[i]=Math.max(0,Math.min(1,SEEN[i]+(WANT[i]===SIDE[i]?h/.25:-h/.2)));if(WANT[i]===-SIDE[i]&&SEEN[i]<=0){SIDE[i]=WANT[i];OFF[i]=NOFF[i];turned=true;}if(WANT[i]===SIDE[i])OFF[i]=SEEN[i]<=.02+h/.25?NOFF[i]:OFF[i]+(NOFF[i]-OFF[i])*(1-Math.exp(-h/.12));
 const to=[0,0,0],a=there?e*SEEN[i]:0;place(q,c,SIDE[i],xr,to,OFF[i]);
 say.line(i,c,to,.0025,WHITE,a);say.dot(MOST+i,c,.0115/Math.min(1,f),WHITE,a);const j=4*(say.base+i);say.at.iPos[j]=to[0];say.at.iPos[j+1]=to[1];say.at.iPos[j+2]=to[2];say.at.iAux[j+1]=Math.round(255*+(there&&a>0));
 });
 if(turned)words();
 for(let i=L.length;i<MOST;i++){say.line(i,WHITE,WHITE,.001,WHITE,0);say.dot(MOST+i,WHITE,.001,WHITE,0);}say.sent('iPos','iAux','iTo','iCol');
 };
};
const NETSAY=(()=>{
 const ROOM=[.36,.50,.62];let VIEW=ROOM;
 const MOST=12,COLS=3,Z={lean:[0,0],want:[0,0],box:[-1,-1,1,1],now:null,make:null},P=new Float32Array(256),PM=new Float32Array(128),AM=new Float32Array(MOST),AY=new Float32Array(MOST),W=new Float32Array(MOST),SIDE=new Int8Array(MOST),CRAMP=new Int8Array(MOST),X=new Float32Array(MOST),Y=new Float32Array(MOST),SEEN=new Float32Array(MOST),SEES=new Float32Array(MOST),FITS9=new Float32Array(MOST).fill(1),OX=new Float32Array(MOST),OY=new Float32Array(MOST),QX=new Float32Array(MOST),QY=new Float32Array(MOST),NG=new Float32Array(MOST),NU=new Float32Array(MOST),NV=new Float32Array(MOST),CAND=Array.from({length:64},(_,k)=>[Math.cos(k%16*Math.PI/8),Math.sin(k%16*Math.PI/8),[.05,.13,.25,.42][k>>4]]),A=[0,0,0,0],B=[0,0,0],ys=[],at=[];
 let set=null,say=null,U=null,inv=null,key='',grow=0,asked=0,looked=0,leans=0,H=.16,n=0,still=true,seatIs=2.8,tidy=0,turnOf=0,WAYIS='cols',going=false,rest=0,due=false;
 const _m=typeof THREE==='undefined'?null:new THREE.Matrix4(),_v=_m&&new THREE.Vector3(),_d=_m&&new THREE.Vector3(),PX=84,clamp1=(v,a,b)=>(v<a?a:v>b?b:v);
 Z.make=(K,s)=>{
 set=s;inv=new THREE.Matrix4();U=NETKIT.uni();U.uNet.value.set(1,1,1,0);say=NETKIT.names(set,MOST,U,{cols:COLS,order:51,lines:2*MOST,two:true});say.material.uniforms.uA={value:1};set.group.add(say);say.visible=false;
 return dt=>{if(asked<1){if(say.visible)say.visible=false;grow=0;if(n){n=0;key='';}}asked--;if(asked<0)asked=0;};
 };
 function boxNow(){
 const xr=TRIP.view.xr,Q=Z.box,R=TAGS.now.RECT,D=seatIs;TAGS.look(true);let a=xr?[-VIEW[0],-VIEW[1],VIEW[0],.46]:[-.98,-.96,.98,.96];
 for(let i=0;i<4*TAGS.now.boards;i+=4){
 const l=R[i],b=R[i+1],r=R[i+2],t=R[i+3];if(r<=a[0]||l>=a[2]||t<=a[1]||b>=a[3])continue;const g=xr? .012:.015,cut=[[r+g,a[1],a[2],a[3]],[a[0],t+g,a[2],a[3]],[a[0],a[1],l-g,a[3]],[a[0],a[1],a[2],b-g]];let best=null,most=0;for(const c of cut){const s=Math.max(0,c[2]-c[0])*Math.max(0,c[3]-c[1]);if(s>most){most=s;best=c;}}if(best)a=best;
 }
 if(xr){for(let i=0;i<4;i++)Q[i]=a[i]*D;KX[0]=KX[1]=0;KX[2]=KX[3]=1/D;return;}
 const p=(x,y)=>_v.set(x,y,0).applyMatrix4(set.group.matrixWorld).project(GL.camera),o=p(0,0),ox=o.x,oy=o.y,q=p(1,1),kx=q.x-ox||1,ky=q.y-oy||1;KX[0]=ox;KX[1]=oy;KX[2]=kx;KX[3]=ky;Q[0]=(a[0]-ox)/kx;Q[1]=(a[1]-oy)/ky;Q[2]=(a[2]-ox)/kx;Q[3]=(a[3]-oy)/ky;
 }
 function reach(y0,y1){
 const R=TAGS.now.RECT,xr=TRIP.view.xr,lo=KX[1]+KX[3]*y0,hi=KX[1]+KX[3]*y1,g=xr? .012:.015,mid=KX[0]+KX[2]*(Z.box[0]+Z.box[2])/2;let l=xr?-VIEW[0]-.14:-.98,r=-l;
 for(let i=0;i<4*TAGS.now.boards;i+=4){if(R[i+3]<=lo||R[i+1]>=hi)continue;if(R[i+2]<=mid)l=Math.max(l,R[i+2]+g);else if(R[i]>=mid)r=Math.min(r,R[i]-g);}FREE[0]=(l-KX[0])/KX[2];FREE[1]=(r-KX[0])/KX[2];return FREE;
 }
 function looks(x,y){
 const R=TAGS.now.RECT,xr=TRIP.view.xr,u=KX[0]+KX[2]*x,v=KX[1]+KX[3]*y,w=xr?VIEW[0]+.14:1,h=xr?VIEW[2]:1;let s=Math.min(1,Math.max(0,Math.min(w-Math.abs(u),h-Math.abs(v))/(.05*w)));
 for(let i=0;i<4*TAGS.now.boards;i+=4)s=Math.min(s,Math.max(0,Math.max(R[i]-u,u-R[i+2],R[i+1]-v,v-R[i+3])/(.03*w)));return s;
 }
 Z.from=(obj,to)=>{obj.updateWorldMatrix(true,false);set.group.updateWorldMatrix(true,false);inv.copy(set.group.matrixWorld).invert();const m=(to||new THREE.Matrix4()).multiplyMatrices(inv,obj.matrixWorld);m.size=m.getMaxScaleOnAxis();return m;};
 Z.free=out=>{const t=performance.now(),Q=Z.box;if(t-looked>300){looked=t;seatIs=NETKIT.seat();high();boxNow();}const rows=TRIP.view.xr;out[0]=Math.max(.2,rows?(Q[2]-Q[0])/2-.10:(Q[2]-Q[0])/2-PAD-3.0*H);out[1]=Math.max(.2,(Q[3]-Q[1])/2-(rows?PAD+1.5*H:.10));return out;};
 Z.room=()=>{const t=performance.now();if(t-looked>300){looked=t;seatIs=NETKIT.seat();high();boxNow();}return Z.box;};
 const TOLD=[],KX=[0,0,1,1],FREE=[0,0],HELD=Object.assign([0,0,0,0],{key:'',lw:9}),PAD=.12,
 small=()=>!TRIP.view.xr&&(!GL.wide||innerHeight<560),high=()=>{H=TRIP.view.xr? .210:(!small()?40:innerHeight<480?28:31)*seatIs/(GL.camera.projectionMatrix.elements[5]*Math.max(200,innerHeight)/2);};
 function spread(L,get,put,gap,lo,hi){let s=0;ys.length=L.length;L.forEach((i,k)=>{if(k)s+=gap(L[k-1],i);at[k]=s;ys[k]=get(i)-s;});NETKIT.apart(ys,0);const m=L.length-1;if(m<0)return;const a=ys[0],b=ys[m]+at[m];let d=0;if(b>hi)d=hi-b;if(a+d<lo)d=lo-a;L.forEach((i,k)=>put(i,ys[k]+at[k]+d));}
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),turnd=(ax,ay,bx,by,px,py)=>(bx-ax)*(py-ay)-(by-ay)*(px-ax),over=(ax,ay,bx,by,px,py,qx,qy)=>turnd(ax,ay,bx,by,px,py)*turnd(ax,ay,bx,by,qx,qy)<0&&turnd(px,py,qx,qy,ax,ay)*turnd(px,py,qx,qy,bx,by)<0;
 Z.show=o=>{
 if(!say||o.a<=.004)return;asked=2;VIEW=o.room||ROOM;const xr=TRIP.view.xr,dt=Math.min(.1,o.dt||.016),t=performance.now();seatIs=NETKIT.seat();if(t-looked>200||o.key!==key){looked=t;boxNow();}
 high();H*=xr?Math.max(1,.88*(o.big||1)):o.big||1;say.uName.x=H/clamp1(seatIs/3.6,.35,1.2);
 const all=Math.min(64,Math.max(o.all||o.n,o.n)),m=Math.min(MOST,o.n),D=seatIs,two=!small(),Q=Z.box;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
 for(let i=0;i<all;i++){A[3]=0;o.at(i,A);const f=D/Math.max(.3,D-A[2]),j=4*i;P[j]=A[0]*f;P[j+1]=A[1]*f;P[j+2]=A[2];P[j+3]=A[3]*f;const far=D-A[2]<.6||Math.abs(P[j])>(xr?1.45:2.4)||Math.abs(P[j+1])>(xr?(i<m?3*VIEW[2]:1.40):2.4);if(i<m)SEES[i]=D-A[2]<.3?0:looks(P[j],P[j+1]);if(far)continue;x0=Math.min(x0,P[j]-P[j+3]);x1=Math.max(x1,P[j]+P[j+3]);y0=Math.min(y0,P[j+1]-P[j+3]);y1=Math.max(y1,P[j+1]+P[j+3]);}if(x1<x0){x0=-.1;x1=.1;y0=-.1;y1=.1;}
 const[lx,ly]=Z.lean;{let d=0;for(let i=0;i<all;i++)d=Math.max(d,i<m?Math.abs(P[4*i]-lx-PM[2*i])+Math.abs(P[4*i+1]-ly-PM[2*i+1]):0);const k=o.key!==HELD.key||Math.abs(TRIP.view.lw-HELD.lw)>.002?1:1-Math.exp(-dt/(d>.5? .3:6));if(k===1)due=true;rest=k===1||d>.5||!still?0:rest+dt;for(let i=0;i<all;i++){PM[2*i]+=(P[4*i]-lx-PM[2*i])*k;PM[2*i+1]+=(P[4*i+1]-ly-PM[2*i+1])*k;if(i<m){AM[i]=k===1?0:Math.max(AM[i]-.02*dt,Math.min(.25,Math.abs(P[4*i]-lx-PM[2*i])));AY[i]=k===1?0:Math.max(AY[i]-.02*dt,Math.min(.25,Math.abs(P[4*i+1]-ly-PM[2*i+1])));}}}
 {const lw=TRIP.view.lw,h=.03*dt;x0-=lx;x1-=lx;y0-=ly;y1-=ly;if(o.key!==HELD.key||Math.abs(lw-HELD.lw)>.002){HELD.key=o.key;HELD.lw=lw;HELD[0]=x0;HELD[1]=y0;HELD[2]=x1;HELD[3]=y1;}x0=HELD[0]=Math.min(x0,HELD[0]+h);y0=HELD[1]=Math.min(y0,HELD[1]+h);x1=HELD[2]=Math.max(x1,HELD[2]-h);y1=HELD[3]=Math.max(y1,HELD[3]-h);x0+=lx;x1+=lx;y0+=ly;y1+=ly;}
 const is=o.key+(two?'':'.'),idx=Array.from({length:m},(_,i)=>i),lay=is!==key?(WAYIS=o.mode||way(x1-x0,y1-y0)):WAYIS,rows=lay==='rows',near=lay==='near',c=rows?1:0,mid=rows?(y0+y1)/2:(x0+x1)/2,mid0=mid-(rows?ly:lx);
 function way(w,h){if(!two)return'cols';const bw=Q[2]-Q[0],bh=Q[3]-Q[1],wide=m=>{let s=0;for(let i=0;i<m;i++)s=Math.max(s,(o.name(i).length+2)*.23*H,(((o.what&&o.what(i))||'').length+2)*.197*H);return s;},one=Math.min(1.2,wide(m)),half=Math.ceil(m/2),tiers=half*.85*one>bw?2:1,up=x=>Math.max(0,x),R=up(w-bw)+up(half*.85*one/tiers-bw)+up(h+2*(PAD+tiers*1.15*H)-bh),f=reach((y0+y1)/2,y1),C=up(w+2*(PAD+one)-Math.max(bw,f[1]-f[0]))+up(half*1.1*H-bh);return R+.25*up(h/Math.max(w,.1)-1.5)<=C+(xr? .1:-.1)?'rows':'cols';}
 const sides=()=>{if(o.side)return idx.map(()=>o.side);const T=[[],[]];for(const i of idx)T[+(PM[2*i+c]>=mid0)].push(i);if(rows){const long=L=>L.reduce((s,i)=>s+(o.what(i).length+4+1.2*o.name(i).length),0);for(let k=0;k<MOST;k++){const a=long(T[0])>long(T[1])+26?0:long(T[1])>long(T[0])+26?1:-1;if(a<0)break;const q=T[a].reduce((x,y)=>(Math.abs(PM[2*y+c]-mid0)<Math.abs(PM[2*x+c]-mid0)?y:x));T[a].splice(T[a].indexOf(q),1);T[1-a].push(q);}}
 else for(let k=0;k<MOST;k++){const a=T[0].length>T[1].length+1?0:T[1].length>T[0].length+1?1:-1;if(a<0)break;const q=T[a].reduce((x,y)=>(Math.abs(PM[2*y+c]-mid0)<Math.abs(PM[2*x+c]-mid0)?y:x));T[a].splice(T[a].indexOf(q),1);T[1-a].push(q);}const S=[];T.forEach((L,s)=>L.forEach(i=>{S[i]=s?1:-1;}));
 if(xr&&!rows&&!near&&!o.flank)for(const i of idx){const y=P[4*i+1],f=reach(y-1.5*H,y+H/2),l=mid-.06-f[0],r=f[1]-mid-.06,w=W[i];CRAMP[i]=+(S[i]<0?w>l&&w<=r:w>r&&w<=l);if(CRAMP[i])S[i]=-S[i];}return S;};
 let fresh=false;if(is!==key||n!==m){fresh=true;key=is;n=m;tidy=t-600;CRAMP.fill(0);const S=sides();idx.forEach(i=>{SIDE[i]=S[i];SEEN[i]=SEES[i];});grow=0;tell();}
 else if(!near&&!o.flank&&t-tidy>700){tidy=t;const S=sides();let off=0;for(const i of idx)if(S[i]!==SIDE[i]&&(CRAMP[i]||Math.abs(PM[2*i+c]-mid0)>.12*((rows?y1-y0:x1-x0)||1)))off++;if(off){idx.forEach(i=>{SIDE[i]=S[i];});fresh=true;grow=.3;tell();}}
 function tell(){idx.forEach(i=>{TOLD[i]=String(o.name(i)||'').toLowerCase();});say.say(idx.map(i=>[(o.name(i)||'')+(two&&o.what&&o.what(i)?'\n'+o.what(i):''),B,0,rows||near?2:SIDE[i],1]));idx.forEach(i=>{W[i]=say.long[i]*18.2857/COLS*H;});}
 const pad=PAD,gapY=H*(o.tight||(two?1.10:.92)),there=i=>xr||SEES[i]>0||SEEN[i]>.05,lo=idx.filter(i=>SIDE[i]<0&&(rows||near||there(i))),hi=idx.filter(i=>SIDE[i]>0&&(rows||near||there(i))),Tx=[],Ty=[];let by0,by1,ol=-9,or=-9;
 if(near){
 let cx=0,cy=0;for(const i of idx){cx+=PM[2*i]/m;cy+=PM[2*i+1]/m;}
 const path=o.path||0,bad=(i,dx,dy,gap,ux,uy)=>{
 const x=PM[2*i]+dx,y=PM[2*i+1]+dy,w=W[i]/2,h=H/2*(two?1:.7),xl=x+lx,yl=y+ly,f=reach(yl-h,yl+h);let s=7*gap-1.1*(ux*(PM[2*i]-cx)+uy*(PM[2*i+1]-cy))/(Math.hypot(PM[2*i]-cx,PM[2*i+1]-cy)||1);const out=Math.max(0,f[0]-xl+w)+Math.max(0,xl+w-f[1])+Math.max(0,Q[1]-yl+h)+Math.max(0,yl+h-Q[3]);s+=60*out+(xr&&out>.030?10:0);
 for(const j of idx)if(j!==i&&QX[j]<9){const a=w+W[j]/2+.04-Math.abs(x-PM[2*j]-QX[j]),b=2*h+.03-Math.abs(y-PM[2*j+1]-QY[j]);if(a>0&&b>0)s+=14+60*Math.min(a,b);
 const pj=PM[2*j],qj=PM[2*j+1],wj=W[j]/2,ex=clamp(PM[2*i],x-w,x+w),ey=clamp(PM[2*i+1],y-h,y+h),fx=clamp(pj,pj+QX[j]-wj,pj+QX[j]+wj),fy=clamp(qj,qj+QY[j]-h,qj+QY[j]+h);
 for(const u of[.35,.7,.95]){if(Math.abs(PM[2*i]+(ex-PM[2*i])*u-pj-QX[j])<wj&&Math.abs(PM[2*i+1]+(ey-PM[2*i+1])*u-qj-QY[j])<h)s+=3;if(Math.abs(pj+(fx-pj)*u-x)<w&&Math.abs(qj+(fy-qj)*u-y)<h)s+=3;}
 if(over(PM[2*i],PM[2*i+1],ex,ey,pj,qj,fx,fy))s+=5;}
 const own=Math.hypot(Math.max(0,Math.abs(x-PM[2*i])-w),Math.max(0,Math.abs(y-PM[2*i+1])-h));
 for(let j=0;j<all;j++){const a=Math.max(0,Math.abs(x-PM[2*j])-w-(j<m?AM[j]:0)),b=Math.max(0,Math.abs(y-PM[2*j+1])-h-(j<m?AY[j]:0)),r=P[4*j+3]*(j<m?1.4:1)+.01;if(a*a+b*b<r*r)s+=j<m?9:.7;else if(j<m&&j!==i&&a*a+b*b<own*own)s+=5;}
 for(let j=1;j<path;j++)for(let k=0;k<7;k++){const u=k/6,a=Math.abs(x-PM[2*j-2]*(1-u)-PM[2*j]*u),b=Math.abs(y-PM[2*j-1]*(1-u)-PM[2*j+1]*u);if(a<w&&b<h)s+=1.6;}return s;
 };
 const spill=i=>{const h=H/2*(two?1:.7),w=W[i]/2,xl=PM[2*i]+QX[i]+lx,yl=PM[2*i+1]+QY[i]+ly,f=reach(yl-h,yl+h);return Math.max(0,f[0]-xl+w,xl+w-f[1],Q[1]-yl+h,yl+h-Q[3]);};
 const seek=i=>{const h=H/2*(two?1:.7),r=P[4*i+3]*1.35,w=W[i]/2;let b=null,least=QX[i]<9?bad(i,QX[i],QY[i],NG[i],NU[i],NV[i])-(spill(i)>.008? .6:1.2+1.6*Math.min(6,rest)):1e9;
 for(const[ux,uy,g]of CAND){const dx=ux*(r+g)+clamp1(1.7*ux,-1,1)*(w+AM[i]),dy=uy*(r+g)+clamp1(1.7*uy,-1,1)*(h+AY[i]),s=bad(i,dx,dy,g,ux,uy);if(s<least){least=s;b=[dx,dy,g,ux,uy];}}if(b)[QX[i],QY[i],NG[i],NU[i],NV[i]]=b;};
 const place=first=>{const was9=rest,total=()=>idx.reduce((s,i)=>s+bad(i,QX[i],QY[i],NG[i],NU[i],NV[i]),0),save=()=>idx.map(i=>[QX[i],QY[i],NG[i],NU[i],NV[i]]),far9=i=>Math.hypot(PM[2*i]-cx,PM[2*i+1]-cy);let best=first?null:save(),least=first?1e9:total()-2;rest=0;
 for(const L of[idx,idx.slice().reverse(),idx.slice().sort((a,b)=>far9(a)-far9(b))]){for(const i of idx)QX[i]=99;for(let k=0;k<2;k++)L.forEach(seek);const s=total();if(s<least){least=s;best=save();}}
 idx.forEach((i,k)=>{[QX[i],QY[i],NG[i],NU[i],NV[i]]=best[k];});rest=was9;};
 if(fresh&&grow<.2){place(true);due=true;for(const i of idx){OX[i]=QX[i];OY[i]=QY[i];}}else if(due&&rest>.25&&still){due=false;place(false);}else seek(turnOf=(turnOf+1)%m);
 const k=1-Math.exp(-dt/.14);x0=y0=1e9;x1=y1=-1e9;by0=by1=0;for(const i of idx){OX[i]+=(QX[i]-OX[i])*k;OY[i]+=(QY[i]-OY[i])*k;const px=PM[2*i]+lx,py=PM[2*i+1]+ly;Tx[i]=X[i]=px+OX[i];Ty[i]=Y[i]=py+OY[i];x0=Math.min(x0,px-.05,X[i]-W[i]/2);x1=Math.max(x1,px+.05,X[i]+W[i]/2);y0=Math.min(y0,py-.05,Y[i]-H/2);y1=Math.max(y1,py+.05,Y[i]+H/2);}by0=y0;by1=y1;
 }else if(!rows){
 for(const i of idx){Tx[i]=P[4*i];Ty[i]=P[4*i+1];}
 const sc=xr?-1:TAGS.now.scale,over9=sc<0?Q[1]:Math.max(Q[1],(TAGS.now.RECT[sc+3]+.02-KX[1])/KX[3]);for(const L of[lo,hi]){queue(L,1,Y);if((o.side||o.flank)&&fresh)uncross(L,o.flank?o.flank[+(L===hi)]:o.edge,L===hi?1:-1);spread(L,i=>P[4*i+1],(i,v)=>{Ty[i]=v;},()=>gapY,(o.flank?floor(L===hi?1:-1):L===hi?over9:Q[1])+H/2,Q[3]-H/2);}
 if(o.flank)for(const i of idx)Tx[i]=o.flank[+(SIDE[i]>0)];else if(o.side){const w9=idx.reduce((m,i)=>Math.max(m,W[i]),0);for(const i of idx){const f=reach(Ty[i]-H/2,Ty[i]+H/2);Tx[i]=o.side>0?Math.min(o.edge,f[1]-w9):Math.max(o.edge,f[0]+w9);}}else{
 for(const i of lo){const f=reach(Ty[i]-H/2,Ty[i]+H/2)[0]+W[i];ol=Math.max(ol,f-x0+pad);Tx[i]=Math.min(Math.max(x0-pad,f),mid-.06);}for(const i of hi){const f=reach(Ty[i]-H/2,Ty[i]+H/2)[1]-W[i];or=Math.max(or,x1+pad-f);Tx[i]=Math.max(Math.min(x1+pad,f),mid+.06);}}
 for(const[L,s]of[[lo,-1],[hi,1]])L.forEach((i,k)=>{const a=s>0?Tx[i]:Tx[i]-W[i],px=P[4*i],py=P[4*i+1],r=P[4*i+3]+.02;if(px>a-r&&px<a+W[i]+r&&Math.abs(Ty[i]-py)<H/2+r){const up=k===L.length-1&&k?1:-1,y=py+up*(H/2+r+.02),low=s>0?over9:Q[1];Ty[i]=!xr&&(y-H/2<low||y+H/2>Q[3])?py-up*(H/2+r+.02):y;}});
 const tall=Math.max(lo.length,hi.length)*gapY,my=(y0+y1)/2;by0=Math.min(y0,my-tall/2);by1=Math.max(y1,my+tall/2);
 }else{
 const wide=L=>L.reduce((s,i)=>s+W[i]+.09,0),room=y=>{const f=reach(y-H/2,y+H/2);return f[1]-f[0];},tl=wide(lo)>room(Math.max(y0-pad-H/2,Q[1]+.56*H))?2:1,th=wide(hi)>room(Math.min(y1+pad+H/2,Q[3]-.56*H))?2:1,yl=Math.max(y0-pad-H/2,Q[1]+(tl-.5)*1.12*H),yh=Math.min(y1+pad+H/2,Q[3]-(th-.5)*1.12*H);
 for(const[L,y,t,s]of[[lo,yl,tl,-1],[hi,yh,th,1]]){queue(L,0,X);for(let k=0;k<t;k++){const M=L.filter((_,i)=>i%t===k);M.forEach(i=>{Ty[i]=y+s*k*1.12*H;});if(!M.length)continue;const[l,r]=reach(y+s*k*1.12*H-H/2,y+s*k*1.12*H+H/2);spread(M,i=>P[4*i],(i,v)=>{Tx[i]=v;},(a,b)=>(W[a]+W[b])/2+.09,l+W[M[0]]/2,r-W[M[M.length-1]]/2);}}
 by0=lo.length?y0-pad-tl*1.12*H:y0;by1=hi.length?y1+pad+th*1.12*H:y1;
 }
 function floor(s){const w=idx.reduce((m,i)=>Math.max(m,SIDE[i]===s?W[i]:0),0),a=KX[0]+KX[2]*(s>0?o.flank[1]:o.flank[0]-w),b=a+KX[2]*w,R=TAGS.now.RECT;let y=s>0?Math.max(Q[1],o.flank[2]):Q[1];for(let k=0;k<4*TAGS.now.boards;k+=4)if(R[k]<b&&R[k+2]>a)y=Math.max(y,(R[k+3]-KX[1])/KX[3]+.05-.2*H);return y;}
 function uncross(L,x,s){const m=L.length,mean=L.reduce((s,i)=>s+P[4*i+1],0)/m,low=o.flank?Math.max(floor(s)+H/2,mean-(m-1)/2*gapY):mean-(m-1)/2*gapY,y=k=>low+k*gapY;for(let go=0;go<2*m;go++){let any=false;for(let k=1;k<m;k++){const a=L[k-1],b=L[k];if(over(P[4*a],P[4*a+1],x,y(k-1),P[4*b],P[4*b+1],x,y(k))){L[k-1]=b;L[k]=a;any=true;}}if(!any)break;}L.forEach((i,k)=>{Y[i]=y(k);});}
 function queue(L,c,now){L.sort((a,b)=>(fresh?P[4*a+c]-P[4*b+c]:now[a]-now[b]));if(!fresh&&!o.side&&!o.flank)for(let go=0;go<L.length;go++)for(let k=1;k<L.length;k++)if(P[4*L[k-1]+c]>P[4*L[k]+c]+.22){const q=L[k];L[k]=L[k-1];L[k-1]=q;}}
 const px0=i=>(rows||near?Tx[i]-W[i]/2:SIDE[i]>0?Tx[i]:Tx[i]-W[i]),soft=1-Math.exp(-dt/.12);let off=0;for(const i of idx){if(fresh){X[i]=Tx[i];Y[i]=Ty[i];}off=Math.max(off,Math.hypot(Tx[i]-X[i],Ty[i]-Y[i]));}if(off>.05)going=true;else if(off<.004)going=false;if(going)for(const i of idx){X[i]+=(Tx[i]-X[i])*soft;Y[i]+=(Ty[i]-Y[i])*soft;}
 if(!xr)for(const i of idx){const x=px0(i),y=Ty[i];let c=1;const l=KX[0]+KX[2]*x,r=KX[0]+KX[2]*(x+W[i]),b=KX[1]+KX[3]*(y-.30*H),t9=KX[1]+KX[3]*(y+.30*H),R=TAGS.now.RECT;if(l<-1||r>1||b<-1||t9>1)c=0;for(let k=0;c&&k<4*TAGS.now.boards;k+=4)if(r>R[k]+.004&&l<R[k+2]-.004&&t9>R[k+1]+.006&&b<R[k+3]-.006)c=0;for(const j of idx){if(j===i)break;if(c&&FITS9[j]&&SEES[j]>.05&&Math.abs(Ty[j]-y)<.60*H){const q=px0(j);if(q<x+W[i]-.01&&q+W[j]>x+.01)c=0;}}FITS9[i]=c;}
 else FITS9.fill(1);
 for(const i of idx)SEEN[i]+=Math.max(-dt/.15,Math.min(dt/.25,SEES[i]*FITS9[i]-SEEN[i]));
 grow=Math.min(1,grow+dt/.35);const g=grow*grow*(3-2*grow),WHITE=[1,.97,.91];
 for(const i of idx){
 const j=4*(say.base+i),s=SIDE[i],lit=o.lit?o.lit(i):1,here=o.a*g*SEEN[i],a=here*(.45+.55*lit),q=4*i,up=say.uName.x*clamp1((D-0)/3.6,.35,1.2);say.at.iPos[j]=X[i];say.at.iPos[j+1]=Y[i];say.at.iPos[j+2]=0;say.at.iPos[j+3]=rows||near?-.42*up:-.20*up;say.at.iAux[j+1]=NETKIT.b8(here*(.62+.38*lit));
 const px=P[q],py=P[q+1],pz=P[q+2],r=Math.max(P[q+3],.012),hh=(two&&o.what&&o.what(i)? .47:.29)*H,ex=near?clamp1(px,X[i]-.48*W[i],X[i]+.48*W[i]):rows?clamp1(px,X[i]-.40*W[i],X[i]+.40*W[i]):X[i],ey=near?clamp1(py,Y[i]-hh,Y[i]+hh):rows?Y[i]-s*hh:Y[i],dx=ex-px,dy=ey-py,d=Math.hypot(dx,dy)||1,f1=(D-pz)/D,k=Math.min(.9,1.35*r/d),col=o.col?o.col(i).map(v=>.45+.55*v):WHITE;
 A[0]=px*f1*(1-k)+ex*k;A[1]=py*f1*(1-k)+ey*k;A[2]=pz*(1-k);B[0]=ex;B[1]=ey;B[2]=0;say.line(i,A,B,.0034,col,o.bare&&o.bare(i)?0:a*(o.pale||1));A[0]=px*f1;A[1]=py*f1;A[2]=pz;say.dot(MOST+i,A,1.35*r*f1,col,o.bare&&o.bare(i)?0:a,.0052*f1);}
 for(let i=m;i<MOST;i++){say.line(i,WHITE,WHITE,.001,WHITE,0);say.dot(MOST+i,WHITE,.001,WHITE,0);}
 say.visible=true;say.sent('iPos','iAux','iTo','iCol');Z.now={P,X,Y,W,SIDE,n:m,H,SEEN,t,rows:rows||near,box:Q,D:seatIs,a:o.a,hull:[x0,y0,x1,y1]};
 if(near&&!o.lone){leans=2;{for(const i of idx)for(const[x,y,w,h]of[[X[i],Y[i],W[i]/2,H/2],[PM[2*i]+lx,PM[2*i+1]+ly,.08+AM[i],.06]]){const[l,r]=reach(y-h,y+h);ol=Math.max(ol,l+.03-x+w);or=Math.max(or,x+w-r+.03);}const d=(ol-or)/2;Z.want[0]=clamp1(Z.lean[0]+(Math.abs(d)>.08?d:0),-1.1,1.1);}
 Z.want[1]=clamp1(Z.lean[1]+(Q[1]+Q[3]-y0-y1)/2,-(o.fall===undefined? .6:o.fall),o.rise||.95);}else if(!o.lone){leans=2;{const[l,r]=reach(y0,y1);ol=Math.max(ol,l+.06-x0);or=Math.max(or,x1-r+.06);}const fx=rows?(Q[0]+Q[2])/2-(x0+x1)/2:(ol-or)/2,fy=(Q[1]+Q[3])/2-(by0+by1)/2;Z.want[0]=clamp1(Z.lean[0]+fx,-1.1,1.1);Z.want[1]=clamp1(Z.lean[1]+fy,-.6,.95);}
 };
 Z.aim=(x,y)=>{leans=2;Z.want[0]=x;Z.want[1]=y;};Z.looks=looks;
 Z.step=(dt,on)=>{if(leans<=0)Z.want[0]=Z.want[1]=0;leans--;if(leans<0)leans=0;const k=1-Math.exp(-Math.min(dt,.1)/.30),u=on>.02?1:0,x=u*Z.want[0]-Z.lean[0],y=u*Z.want[1]-Z.lean[1],d=Math.hypot(x,y);if(still&&d<.06)return Z.lean;still=d<.003;Z.lean[0]+=x*(still?1:k);Z.lean[1]+=y*(still?1:k);return Z.lean;};
 Z.says=t=>{if(!say||!say.visible||!t)return false;const q=String(t).toLowerCase();for(let i=0;i<n;i++)if(SEEN[i]>.5&&TOLD[i]&&q.startsWith(TOLD[i]))return true;return false;};
 Z.up=()=>!!say&&say.visible;
 Z.hit=ray=>{if(!say||!say.visible||!n||!_m)return-1;_m.copy(set.group.matrixWorld).invert();_v.copy(ray.origin).applyMatrix4(_m);_d.copy(ray.direction).transformDirection(_m);const t=-_v.z/(_d.z||-1);if(t<=0)return-1;const x=_v.x+t*_d.x,y=_v.y+t*_d.y,r=Z.now&&Z.now.rows;for(let i=0;i<n;i++){const a=r?X[i]-W[i]/2:SIDE[i]>0?X[i]:X[i]-W[i];if(x>a-.02&&x<a+W[i]+.02&&Math.abs(y-Y[i])<.52*H)return i;}return-1;};
 return Z;
})();
const WING_LIST={"brain":{"organ":"brain","place":"","giver":"inside","files":["br_cell","br_syn","net_regions"],"sets":{"br_fold":{"lw":[-0.92,-1.05,-3.74,-3.8]},"br_rim":{"lw":[-0.95,-1.08,-3.93,-3.94]},"br_block":{"lw":[-3.9,-3.93,-99,-100]},"br_pia":{"lw":[-2.26,-2.3,-3.34,-3.36]},"br_lit":{"lw":[-2.3,-2.34,-3.86,-3.9]},"br_grove":{"lw":[-3.02,-3.06,-5.37,-5.376]},"br_cell":{"lw":[-2.3,-2.34,-5.492,-5.5]},"br_syn":{"lw":[-6.1,-6.22,-99,-100]},"net_regions":{"lw":[0,-0.3,-1.5,-1.7],"net":true},"net_touch":{"lw":[-2.9,-3,-5,-5.2],"net":true},"net_small":{"lw":[-6.35,-6.57,-7.62,-7.8],"net":true}}},"globe":{"organ":"","place":"globe","giver":"airports3d","files":["ports","relief"],"sets":{"flights":{"lw":[6.15,6.05,4.3,4.1],"net":true},"world":{"lw":[9,8.9,5.9,5.84]}},"whole":true},"heart":{"organ":"heart","place":"","giver":"muscle","files":["heart","head"],"sets":{"ht_wall":{"lw":[-0.952,-0.964,-5.85,-6]},"ht_cell":{"lw":[-3.83,-3.95,-6.85,-7.05]},"ht_rods":{"lw":[-5.3,-5.5,-99,-100]},"ht_motor":{"lw":[-6.72,-6.74,-99,-100]},"ht_seam":{"lw":[-4.2,-4.35,-99,-100],"fork":"seam"},"net_beat":{"lw":[-2.95,-3.05,-4.3,-4.45],"net":true},"net_small":{"lw":[-5.55,-5.75,-7.45,-7.6],"net":true},"net_seam":{"lw":[-5.85,-5.95,-7.25,-7.4],"fork":"seam","net":true}},"twin":["ht_wall","ht_cell","ht_rods","ht_motor","ht_seam"]},"liver":{"organ":"liver","place":"","giver":"dive3","files":["places","shaders"],"sets":{"lv_cut":{"lw":[-0.98,-1.08,-6.4,-6.5]},"mol_nuc":{"lw":[-4.3,-4.55,-12,-12],"after":"lv_cut"},"mol_fibre":{"lw":[-5.98,-6.06,-12,-12]},"mol_gene":{"lw":[-6.7,-6.95,-12,-12]},"net_cells":{"lw":[-3.1,-3.3,-4.6,-4.8],"net":true},"net_map":{"lw":[-4.1,-4.3,-6.35,-6.55],"net":true,"after":"lv_cut"},"net_small":{"lw":[-6.95,-7.15,-8.05,-8.25],"net":true,"after":"mol_gene"}},"whole":true},"muscle":{"organ":"muscle","place":"","giver":"muscle","files":["head"],"sets":{"mu_arm":{"lw":[-0.26,-0.27,-2.62,-2.8]},"mu_cut":{"lw":[-1,-1.02,-3.86,-3.98]},"mu_fibre":{"lw":[-2.985,-2.995,-6.22,-6.23]},"mu_cell":{"lw":[-3.54,-3.6,-6.58,-6.78]},"mu_rods":{"lw":[-5.3,-5.5,-99,-100]},"mu_motor":{"lw":[-6.72,-6.74,-99,-100]},"mu_gap":{"lw":[-3.3,-3.5,-99,-100],"fork":"nerve"},"mu_skin":{"lw":[-4.7,-4.76,-99,-100],"fork":"skin"},"net_unit":{"lw":[-1.9,-2,-4.1,-4.25],"net":true},"net_small":{"lw":[-5.65,-5.72,-6.9,-7],"net":true},"net_end":{"lw":[-5.88,-6,-7.45,-7.6],"fork":"nerve","net":true},"net_skin":{"lw":[-6.1,-6.2,-7.85,-8],"fork":"skin","net":true}},"twin":["mu_arm","mu_cut","mu_fibre","mu_cell","mu_rods","mu_motor","mu_gap","mu_skin"]},"nose":{"organ":"nose","place":"","giver":"infection","files":["virus","head","carpet"],"sets":{"head":{"lw":[-0.36,-0.48,-2.7,-2.8]},"ns_cut":{"lw":[-1.36,-1.44,-12,-12]},"carpet":{"lw":[-3.3,-3.7,-12,-12]},"virus":{"lw":[-5.72,-5.95,-12,-12],"fork":"virus"},"flu_in":{"lw":[-6.35,-6.45,-12,-12],"fork":"virus"},"ns_nuc":{"lw":[-4.62,-4.84,-12,-12],"fork":"nucleus"},"net_map":{"lw":[-4.3,-4.55,-6.3,-6.5],"net":true},"net_small":{"lw":[-6.1,-6.35,-12,-12],"fork":"nucleus","net":true},"net_flu":{"lw":[-6.5,-6.6,-12,-12],"fork":"virus","net":true}}},"vienna":{"organ":"","place":"vienna","giver":"dive3","files":["places","earth","city","park"],"sets":{"globe":{"lw":[6,5.95,3.1,3]},"region":{"lw":[6,5.95,1.4,1.3]},"city":{"lw":[4.85,4.8,0.5,0.4]},"park":{"lw":[4.85,4.8,0.35,0.3]},"lines":{"lw":[4.84,4.79,3.05,3],"net":true,"after":"city"}},"whole":true}};
const WINGS=(()=>{
 const on=new Map(),PLACE={},S0={},BIG={page:420,xr:260,soft:1.5},list=[];
 for(const n in WING_LIST)if(WING_LIST[n].organ)PLACE[WING_LIST[n].organ]=n;
 const OUT=Object.keys(WING_LIST).filter(n=>WING_LIST[n].place);
 const jobs=new Map();let give=null,rest=0,heard=false,plan=null,stuck=0,stood='',ago=0,lwas=0;
 const shell={pkgUrl:(k,f)=>HOST.pkgUrl(k,f),get session(){return HOST.session;},get bench(){return HOST.bench;}};
 const gives=()=>give||(give={K,FX,FXK,THREE,HOST:shell,GL,XR,APP,KEY,T,TEXT,FITS,ROOT,VIEW:TRIP.view,TURN,late,late8,inSlices,bitsOf,inTurn,LENS,LOOK,D2R,clamp,smooth,makeKit,tagsOf,NETMAP,NETKIT,NETPROT,NETSHOW,NETSAY,NETDATA,netMapSet,netCellsSet,netSmallSet});
 const givesTo=w=>{const P=PORTER.of(w.name);return Object.assign({},gives(),{PORTER:P,fetch:P.fetch,createImageBitmap:P.bitmap});};
 const wing=n=>{let w=on.get(n);if(!w){on.set(n,w={name:n,D:WING_LIST[n],make:null,W:null,up:{},half:new Set(),sent:new Set(),broke:null,used:0,mb:0,t:0,asked:0,fail:'',parts:Object.keys(WING_LIST[n].sets)});list.push(w);}return w;};
 function fetchIt(w){
 if(w.asked)return;w.asked=1;if(!heard){heard=true;document.addEventListener('inside-wing',e=>{const w=on.get(e.detail.name);if(w)w.make=e.detail.make;});}
 const s=document.createElement('script');s.src=HOST.pkgUrl(KEY,`wings/${w.name}.js`);s.onload=()=>{s.remove();if(!w.make)w.fail='it said nothing';};s.onerror=()=>{s.remove();w.asked=0;w.fail='it could not be fetched';};document.head.appendChild(s);
 }
 function twinOf(w){
 if(!w.D.twin||w.due||typeof Worker==='undefined'||typeof Blob==='undefined')return;w.due=new Set(w.D.twin);const whole=u=>new URL(u,document.baseURI).href,at={},all=(pkgMeta()||{}).files||{};
 for(const f of w.D.files)at[`${w.D.giver}/data/${f}.bin`]=whole(HOST.pkgUrl(w.D.giver,`data/${f}.bin`));for(const f in all)if(f.startsWith('data/'))at[`${KEY}/${f}`]=whole(HOST.pkgUrl(KEY,f));
 let W=null,url='',quiet=0;const end=why=>{clearTimeout(w.watch);if(W)W.terminate();W=null;if(url)URL.revokeObjectURL(url);url='';w.due.clear();w.apart=null;if(why)console.warn(`${KEY}: the twin of ${w.name} was lost (${why}); its work is done on the page`);};const hush=()=>{if(LOAD.gone)return;if(++quiet>3)end('it went silent');else w.watch=setTimeout(hush,5000);};
 const arg={three:[...document.scripts].map(s=>s.src).filter(s=>/\/three[\w.-]*\.js/.test(s)),wing:whole(HOST.pkgUrl(KEY,`wings/${w.name}.js`)),at,sets:w.D.twin,key:KEY};
 try{url=URL.createObjectURL(new Blob([`postMessage(0); setInterval(() => postMessage(0), 2000);\nconst turns = ${PORTER.turns};\nPromise.resolve().then(() => (${apart})(${JSON.stringify(arg)}, (v, own) => postMessage(v, own || []))).catch(e => postMessage({ lost: String(e && e.message || e) }));`],{type:'text/javascript'}));W=new Worker(url);}catch(e){end(e.message);return;}
 w.apart=end;w.watch=setTimeout(hush,5000);W.onerror=e=>{if(e&&e.preventDefault)e.preventDefault();end(e&&e.message||'an error');};W.onmessageerror=()=>end('a message it could not read');
 W.onmessage=e=>{const m=e.data;quiet=0;if(m===0||!w.apart)return;if(m.lost)end(m.lost);else if(m.name){if(m.no)console.warn(`${KEY}: ${m.name} of ${w.name} cannot be sent from its twin: ${m.no}`);else if(w.W&&w.W.models)w.W.models.hand(m.name,m.v);else(w.gifts=w.gifts||[]).push([m.name,m.v]);}else if(m.done){if(m.no)console.warn(`${KEY}: ${m.done} in the twin of ${w.name}: ${m.no}`);w.due.delete(m.done);if(!w.due.size)end();}};
 }
 async function apart(A,give){
 const any=new Proxy(function(){},{get:(t,k)=>(k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){}:k==='then'?undefined:any),apply:()=>any,construct:()=>any,set:()=>true});let make=null;
 self.window=self;self.document={dispatchEvent(e){make=e.detail.make;},createElement:t=>(t==='canvas'?new OffscreenCanvas(1,1):{}),documentElement:{},addEventListener(){}};importScripts(...A.three,A.wing);
 const base=Object.values(A.at)[0],clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),f=g=>g,no=()=>false,work=turns(),O={THREE:self.THREE,HOST:{pkgUrl:(k,n)=>A.at[k+'/'+n]||base.replace(/[^/]+\/data\/[^/]*$/,k+'/'+n),session:null,bench:null},KEY:A.key,D2R:Math.PI/180,clamp,late:no,late8:no,inSlices:f,bitsOf:f,TURN:{end:Infinity},T:()=>'',fetch:(...a)=>self.fetch(...a),createImageBitmap:(...a)=>self.createImageBitmap(...a),PORTER:{read(url,say){const f={ready:false,error:null,pics:{}};work({url,open:1}).then(v=>{Object.assign(f,v);f.ready=true;}).catch(e=>{f.error=new Error(`${say}: ${e.message}`);});return f;}}};
 const g=make(new Proxy(O,{get:(t,k)=>(k in t?t[k]:any)}));let r;do r=g.next();while(!r.done);const{SETS,models}=r.value,LOAD={gone:false},rest=ms=>new Promise(q=>setTimeout(()=>{if(!LOAD.gone)q();},ms));
 models.beTwin([],(name,v)=>{const own=[];let p=null,no='';try{p=models.pack(v,own);}catch(e){no=String(e.message||e);}give(no?{name,no}:{name,v:p},no?[]:own);});
 for(const k of A.sets){let no='';try{while(!SETS[k].prep(40))await rest(2);}catch(e){no=String(e&&e.message||e);}give({done:k,no});}
 }
 const wants=(w,fork)=>w.parts.filter(k=>!w.D.sets[k].net&&(!w.D.sets[k].fork||w.D.sets[k].fork===fork));
 function*make(w,k){
 const W=w.W,id=w.name+':'+k,d=W.SETS[k],ms=()=>Math.max(1,TURN.end-performance.now());API.at=id+' files';while(w.due&&w.due.has(k)){yield LOAD_WAIT;API.at=id+' files (its twin)';}
 while(d.prep&&!d.prep(ms())){yield LOAD_WAIT;API.at=id+' files';}
 yield true;API.at=id+' made';const g=d.bits?d.bits(K):null;let s;if(g){let r;while(!(r=g.next()).done){yield true;API.at=id+' made';}s=r.value;}else s=d(K);
 s.group.visible=false;w.half.add(s);if(s.params)for(const p in s.params)if(W.S[k][p]===undefined)W.S[k][p]=s.params[p];if(W.made)W.made(k,s);
 const up=s.update,X=W.S[k];s.update=(S,t,dt)=>{if(!w.broke)try{up.call(s,X,t,dt);}catch(e){w.broke=e;}};s.setAlpha(0);s.wing=w.name;return s;
 }
 function*hang(w,k,s){
 const W=w.W,id=w.name+':'+k;w.hangs=k;while(!LINKS.has(w.name,k)){API.at=id+' programs';yield LOAD_WAIT;}w.hangs='';if(!W.root)GL.world.add(s.group);else if(!W.root.parent)GL.world.add(W.root);yield LOAD_REST;
 s.group.traverse(o=>{if(o.geometry)w.sent.add(o.geometry);});
 const P=spares(s),mine=()=>{for(const g of SEND.q){g.wing=g.wing||w.name;if(!g.called)g.called=(g.bytes?'numbers of ':'a picture of ')+id;}for(const p of SEND.ask)p.wing=p.wing||w.name;};
 API.at=id+' sent';yield*spheres(s.group);yield*spheres(P);sound(s.group,id);yield true;for(const f of[()=>sendLarge(s.group),()=>picsOf(s.group),...s.group.children.map(c=>()=>sendFind(c)),()=>sendFind(s.group),()=>{sendLarge(P);sendFind(P);}]){try{f();}finally{mine();}yield true;}
 if(LINKS.on)for(const p of SEND.ask.filter(p=>p.wing===w.name)){if(LINKS.spare(w.name,p.m)){const i=SEND.ask.indexOf(p);if(i>=0)SEND.ask.splice(i,1);}yield true;}yield*sendAll(id);yield LOAD_REST;
 GL.sets[id]=s;SET_ORDER.push(id);wingLabels(id,s,W.S[k]);w.up[k]=s;w.half.delete(s);w.used=view.now;yield LOAD_REST;w.mb+=weigh(s.group);
 }
 function*spheres(root){
 const L=[],D={Uint16Array:1/65535,Int16Array:1/32767,Uint8Array:1/255,Int8Array:1/127};root.traverse(o=>{const g=o.geometry,p=g&&g.attributes.position;if(p&&p.count>2000&&!g.boundingSphere&&p.isBufferAttribute&&!L.includes(g))L.push(g);});
 for(const g of L){
 const p=g.attributes.position,a=p.array,w=p.itemSize,n=p.count,k=p.normalized?D[a.constructor.name]:1;if(!k||w<3)continue;let x0=Infinity,y0=x0,z0=x0,x1=-x0,y1=x1,z1=x1,r=0;
 for(let i=0,e;i<n;i=e){e=Math.min(n,i+16384);for(let j=i*w;j<e*w;j+=w){const x=a[j],y=a[j+1],z=a[j+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}yield true;}
 const x=(x0+x1)/2,y=(y0+y1)/2,z=(z0+z1)/2;for(let i=0,e;i<n;i=e){e=Math.min(n,i+16384);for(let j=i*w;j<e*w;j+=w){const q=(a[j]-x)**2+(a[j+1]-y)**2+(a[j+2]-z)**2;if(q>r)r=q;}yield true;}
 if(!g.boundingSphere&&isFinite(r))g.boundingSphere=new THREE.Sphere(new THREE.Vector3(x*k,y*k,z*k),Math.sqrt(r)*k);
 }
 }
 const spares=s=>({traverse(f){for(const g of s.prime||[])f({geometry:g,material:[],userData:{}});}});
 const SAID=new Set();function sound(root,id){root.traverse(o=>{for(const m of[].concat(o.material||[],o.userData&&Array.isArray(o.userData.alt)?o.userData.alt:[]))if(m)for(const k in m.uniforms||{})if(!m.uniforms[k]){const t=`${id}: ${m.name||'a material'} has nothing under ${k}`;if(!SAID.has(t)){SAID.add(t);console.error(`${KEY}: ${t} (left out)`);}delete m.uniforms[k];}});}
 function sendLarge(root){
 const has=Object.prototype.hasOwnProperty,PART=2.5e5,one=(at,index)=>{
 const b=at.data||at,L=b.array,put=()=>(index?sendIndex(at):sendAttr(at));if(SEND.seen.has(b)||!L||L.byteLength<1.4*PART||has.call(b,'onUploadCallback')||b.updateRanges.length)return;SEND.seen.add(b);
 SEND.q.push(Object.assign((function*(){
 const gl=GL.renderer.getContext(),own=has.call(gl,'bufferData'),was=gl.bufferData,k=L.BYTES_PER_ELEMENT,n=Math.floor(PART/k);
 gl.bufferData=(t,v,u)=>was.call(gl,t,v&&v.byteLength!==undefined?v.byteLength:v,u);try{put();}finally{if(own)gl.bufferData=was;else delete gl.bufferData;}yield 1e4;
 for(let i=0;i<L.length;i+=n){const m=Math.min(n,L.length-i);b.addUpdateRange(i,m);b.needsUpdate=true;put();yield k*m;}
 })(),{bytes:PART}));
 };
 root.traverse(o=>{const g=o.geometry;if(!g||SEND.seen.has(g))return;for(const k in g.attributes)one(g.attributes[k],false);if(g.index)one(g.index,true);});
 }
 function*sendPic(t){
 const im=t.isCubeTexture?t.image[0]:t.image,w=im.width,h=im.height,deep=t.isCubeTexture?6:im.depth||1;if(typeof ImageBitmap!=='undefined'&&im instanceof ImageBitmap&&!w)throw new Error(`the picture ${t.name||''} was gone before it was on the card`);
 if(!t.generateMipmaps||t.isData3DTexture||w*h*deep<2.6e5)return yield*sendPicture(t);
 const g=sendPicture(t),r=GL.renderer,gl=r.getContext(),S=r.state;try{for(let q,k=0;!(q=g.next()).done;k++){t.generateMipmaps=false;yield q.value;}}finally{t.generateMipmaps=true;}
 const x=CARD.pic(r,t),T=t.isCubeTexture?gl.TEXTURE_CUBE_MAP:t.isDataArrayTexture?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,F=[gl.createFramebuffer(),gl.createFramebuffer()],many=T===gl.TEXTURE_2D_ARRAY;let fine=!!x&&!(many&&(t.format!==THREE.RGBAFormat||t.type!==THREE.UnsignedByteType)),n=0,via=null;
 if(many&&fine){via=gl.createTexture();S.activeTexture(gl.TEXTURE0);S.bindTexture(gl.TEXTURE_2D,via);gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(w,h)))+1,t.colorSpace===THREE.SRGBColorSpace?gl.SRGB8_ALPHA8:gl.RGBA8,w,h);}
 const at=(to,f,l,z)=>{S.bindFramebuffer(to,f);if(via&&(l||to===gl.DRAW_FRAMEBUFFER))gl.framebufferTexture2D(to,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,via,l);else if(many)gl.framebufferTextureLayer(to,gl.COLOR_ATTACHMENT0,x,l,z);else gl.framebufferTexture2D(to,gl.COLOR_ATTACHMENT0,t.isCubeTexture?gl.TEXTURE_CUBE_MAP_POSITIVE_X+z:T,x,l);};
 const back=()=>{S.bindFramebuffer(gl.READ_FRAMEBUFFER,null);r.setRenderTarget(r.getRenderTarget());};
 try{
 for(let z=0;z<deep&&fine;z++)for(let l=1;(w>>(l-1))>1||(h>>(l-1))>1;l++){
 const W0=Math.max(1,w>>(l-1)),H0=Math.max(1,h>>(l-1)),W1=Math.max(1,w>>l),H1=Math.max(1,h>>l),rows=Math.max(1,Math.floor(2.5e5/W1));
 for(let y=0;y<H1;y+=rows){
 const y1=Math.min(H1,y+rows);at(gl.READ_FRAMEBUFFER,F[0],l-1,z);at(gl.DRAW_FRAMEBUFFER,F[1],l,z);
 if(l===1&&!y&&!z&&(t.type===THREE.FloatType||gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)){fine=false;back();break;}
 S.setScissorTest(false);gl.blitFramebuffer(0,Math.round(y*H0/H1),W0,Math.round(y1*H0/H1),0,y,W1,y1,gl.COLOR_BUFFER_BIT,gl.LINEAR);
 if(via){S.bindFramebuffer(gl.READ_FRAMEBUFFER,F[1]);S.activeTexture(gl.TEXTURE0);S.bindTexture(T,x);gl.copyTexSubImage3D(T,l,0,y,z,0,y,W1,y1-y);}back();n+=W1*(y1-y);if(n>1.2e5){yield 4*n;n=0;}
 }
 if(!fine)break;
 }
 if(!fine&&x){S.bindTexture(T,x);gl.generateMipmap(T);yield 1e6;}
 }finally{for(const f of F)gl.deleteFramebuffer(f);if(via){S.unbindTexture();gl.deleteTexture(via);}}
 }
 const shut=t=>{if(typeof ImageBitmap==='undefined'||!t.image||/\.nrm$/.test(t.name||''))return;const one=b=>{if(!(b instanceof ImageBitmap))return b;const o={width:b.width,height:b.height,complete:false,sent:true};b.close();return o;},im=t.image;
 if(Array.isArray(im)?im.some(b=>b instanceof ImageBitmap):im instanceof ImageBitmap)t.image=Array.isArray(im)?im.map(one):one(im);};
 let looked=0,tired=[];
 function shutSent(all,soft){
 const S=SEND.seen,P=GL.renderer.properties;if(all||(S.size!==looked&&!SEND.q.length)){looked=S.size;tired=[];for(const t of S)if(t&&t.isTexture&&t.image&&(all||(t.version>0&&P.get(t).__version===t.version)))tired.push(t);}
 if(!tired.length)return;const t0=performance.now();do{const t=tired.pop();if(all||P.get(t).__version===t.version)shut(t);}while(tired.length&&(!soft||performance.now()-t0<.5));STALLS.did('pictures let go of',t0);
 }
 const picNow=(t,wing)=>{if(!SEND.seen.has(t)){SEND.seen.add(t);const g=sendPic(t);g.called='a picture a level asked for';g.wing=wing;SEND.q.push(g);t.userData.sending=g;}if(SEND.q.includes(t.userData.sending))return false;delete t.userData.sending;return true;};
 function picsOf(root){
 const one=v=>{if(!v||!v.isTexture||SEND.seen.has(v))return;if(v.version>0&&v.image&&!v.isRenderTargetTexture){SEND.seen.add(v);const im=[].concat(v.image)[0],g=sendPic(v);g.called=`a picture of ${im.width} x ${im.height}`;SEND.q.push(g);}};
 root.traverse(o=>{for(const m of[].concat(o.material||[],o.userData&&Array.isArray(o.userData.alt)?o.userData.alt:[]))if(m&&m.isMaterial){one(m.map);for(const k in m.uniforms||{})one((m.uniforms[k]||0).value);}for(const t of o.userData.pics||[])one(t);});
 }
 function*askSome(){if(loadPaced()&&TURN.end-performance.now()<PACE.ms-.8){PACE.one=true;yield LOAD_REST;}const p=SEND.ask.shift();if(p){sendAsk(p);SEND.seen.add(p.m);SEND.draw.push(p);}PACE.one=!!SEND.ask.length;return!!p;}
 function*sendAll(id){
 while(SEND.ask.length){yield*askSome();yield LOAD_REST;}while(SEND.q.length)yield LOAD_REST;const seen=new Set(),t0=performance.now();
 while(SEND.draw.length){
 API.at=id+' drawn';let i=SEND.draw.findIndex(p=>sendReady(p.m));if(i<0){if(performance.now()-t0<12000){yield LOAD_WAIT;continue;}i=0;}
 const{o,m}=SEND.draw.splice(i,1)[0],g=o.geometry,q=CARD.prog(GL.renderer,m);if(q&&seen.has(q))continue;if(q){seen.add(q);if(id.includes(':'))LINKS.met(id,m,q);}API.it=m.name;if(q&&q.getUniforms){API.it='places of '+m.name;sendPlaces(q);yield LOAD_REST;API.it='first drawing of '+m.name;}if(BODY.test)continue;
 const st=o.isPoints?new THREE.Points(g,m):o.isLineSegments?new THREE.LineSegments(g,m):o.isLine?new THREE.Line(g,m):new THREE.Mesh(g,m),a=g.drawRange.start,b=g.drawRange.count,c=g.instanceCount;st.frustumCulled=false;if(o.onBeforeRender)st.onBeforeRender=o.onBeforeRender;if(g.isInstancedBufferGeometry)g.instanceCount=1;g.setDrawRange(0,96);
 try{sendDraw(st);}catch(e){console.warn(KEY+': not drawn ahead',e);}finally{g.setDrawRange(a,b);if(g.isInstancedBufferGeometry)g.instanceCount=c;}yield LOAD_REST;
 }
 }
 function weigh(root){let b=0;const seen=new Set(),one=t=>{if(t&&t.isTexture&&!seen.has(t)){seen.add(t);const im=Array.isArray(t.image)?t.image[0]:t.image;if(im)b+=(im.width||1)*(im.height||1)*(im.depth||1)*(t.format===THREE.RedFormat?1:4)*1.33;}};root.traverse(o=>{const g=o.geometry;if(g&&!seen.has(g)){seen.add(g);for(const k in g.attributes){const a=g.attributes[k].data||g.attributes[k];if(!seen.has(a)){seen.add(a);b+=a.array.byteLength;}}if(g.index)b+=g.index.array.byteLength;}for(const m of[].concat(o.material||[])){one(m.map);for(const k in m.uniforms||{})one((m.uniforms[k]||0).value);}for(const t of o.userData.pics||[])one(t);});return b/1e6;}
 function*begin(w){
 API.at=w.name+' fetched';while(!w.make){fetchIt(w);if(w.fail)return;yield LOAD_WAIT;}
 if(!w.W){API.at=w.name+' twin begun';twinOf(w);yield LOAD_REST;PORTER.wake();yield LOAD_REST;API.at=w.name+' program';{const g=w.make(givesTo(w));let r;while(!(r=g.next()).done){yield true;API.at=w.name+' program';}w.W=r.value;}yield true;API.at=w.name+' files asked';if(w.gifts){for(const[n,v]of w.gifts)w.W.models.hand(n,v);w.gifts=null;}if(w.W.models){w.W.models.sender=t=>{w.sent.add(t);return picNow(t,w.name);};w.W.models.asker=(o,m)=>{w.sent.add(m);return askNow(o,m);};w.W.models.lazyFX(true);w.W.models.open(w.D.files);}yield LOAD_REST;}
 }
 function*bring(w){
 yield*begin(w);if(!w.W)return;
 let up=null,next=null;for(;;){
 if(up){const r=up.j.next();if(r.done){up=null;continue;}if(r.value!==LOAD_WAIT){yield r.value;continue;}}
 if(!next){const n=ORDER.next([w],view,up?up.k:'');if(n)next={k:n.set,s:null,j:make(w,n.set)};else if(!up)return;}
 if(next&&!next.s){const r=next.j.next();if(!r.done){yield r.value;continue;}next.s=r.value;}
 if(next&&!up){up={k:next.k,j:hang(w,next.k,next.s)};next=null;continue;}
 yield LOAD_WAIT;
 }
 }
 let own=0,other=3,ease=1,idle=false;function turn(xr,waits,dark){
 const S=STALLS;other+=(Math.min(9,Math.max(0,S.js-own))-other)*.1;own=0;ease=S.late?Math.max(.35,ease*.6):Math.min(1,ease+.015);if(!xr)return dark?30:waits?14:6;return dark?6:Math.max(1,Math.min(4,(waits? .6:.5)*S.ms-other)*ease);
 }
 const PATIENCE=3,GO={organ:'',fork:'',out:false,at:0,t:0,last:0,free:false},standAt=at=>{GO.at=at;GO.t=0;GO.free=false;};
 function wayOf(V,t,waits){const out=V.goes>.25,d=Math.min(1,(t-GO.last)/1000);GO.last=t;if(V.organ!==GO.organ||V.fork!==GO.fork||out!==GO.out||rest>.35){GO.organ=V.organ;GO.fork=V.fork;GO.out=out;standAt(V.lw);}else if(waits&&(GO.t+=d)>PATIENCE&&!LINKS.busy)GO.free=true;}
 const stay=(now,g)=>{if(GO.free&&Math.abs(now-g)<.02&&Math.abs(GO.at-now)>.3)standAt(now);return!GO.free;};
 const NEED=['','',false,''],need=(n,fork,net,set)=>{NEED[0]=n;NEED[1]=fork;NEED[2]=net;NEED[3]=set||'';return NEED;};
 function unmade(organ,fork,net,goal){
 if(!LINKS.on)return null;const n=PLACE[organ];if(n&&!LINKS.ready(n,fork||'',net)){const w=wing(n);for(const k in w.D.sets){const s=w.D.sets[k];if(goal<s.lw[0]&&(!s.net||net)&&(!s.fork||s.fork===fork))return need(n,fork||'',net);}}
 if(goal>.25)for(const o of OUT)if(!LINKS.ready(o,'',net)){const w=wing(o);for(const k in w.D.sets)if(goal>w.D.sets[k].lw[3]&&(!w.D.sets[k].net||net))return need(o,'',net);}
 return null;
 }
 const makes=new Map(),HOLDS={brain:'organs_brain'};let ownJob=null;const owed=()=>{for(const o of makes.values())if(!o.done)return o;return null;};
 function*sendOwn(o){API.at=o.name+' sent';sound(o.root,o.name);sendLarge(o.root);picsOf(o.root);sendFind(o.root);for(const L of[SEND.q,SEND.ask])for(const g of L){g.wing=g.wing||'own';if(L===SEND.q&&!g.called)g.called=(g.bytes?'numbers of ':'a picture of ')+o.name;}yield*sendAll(o.name);o.done=true;}
 let ahead=[],aheadOf=null;function turnsOf(first){if(first===aheadOf)return ahead;aheadOf=first;const L=Object.keys(PLACE).sort((a,b)=>NAMES.list.indexOf(a)-NAMES.list.indexOf(b)).map(o=>PLACE[o]).concat(OUT.slice().reverse());return ahead=first?[first].concat(L.filter(n=>n!==first)):L;}
 const view={lw:0,goal:0,organ:'',fork:'',from:'',fromFork:'',skip:false,net:false,hint:'',still:false,big:0,now:0,goes:0,moves:false,turned:0};
 const miss=lw=>{let n=0,up=0;for(const o of OUT){const w=wing(o);for(const k of w.parts){const s=w.D.sets[k];if(s.net||lw>=s.lw[0]||lw<=s.lw[3])continue;n++;if(w.up[k])up++;}}return up===n?0:Math.max(.01,Math.min(.99,(up+.5*PACE.part)/n));};
 const buffersOf=(g,into)=>{for(const k in g.attributes)into.add(g.attributes[k]);if(g.index)into.add(g.index);for(const l of g.userData.lists||[])into.add(l);};
 function shed(all){if(!all.size)return;const g=new THREE.BufferGeometry(),m=new THREE.MeshBasicMaterial({visible:false}),o=Object.assign(new THREE.Mesh(g,m),{frustumCulled:false});g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));all.add(g.attributes.position);sendDraw(o);let i=0;for(const a of all)g.attributes['a'+i++]=a;g.dispose();m.dispose();}
 const BIN=[];function empty(soft){if(!BIN.length)return;const t0=performance.now();do BIN.shift()();while(BIN.length&&(!soft||performance.now()-t0<.7));STALLS.did('what a wing left, let go of',t0);}
 function forget(x){
 const S=SEND.seen;if(x.isBufferGeometry){for(const k in x.attributes){S.delete(x.attributes[k].data||x.attributes[k]);S.delete(x.attributes[k]);}if(x.index)S.delete(x.index);}else if(x.isMaterial){S.delete(CARD.prog(GL.renderer,x));for(const t of['','i','s','is'])S.delete(x.uuid+t);}S.delete(x);BIN.push(()=>{if(x.isTexture)shut(x);x.dispose();});
 }
 const run=(w,q)=>{if(!w.broke)try{w.W.drive(q);}catch(e){w.broke=e;}};
 function lose(w,e){console.error(e);const m=String(e.message||e),n=(w.tries||0)+1;drop(w);w.tries=n;w.fail=m;w.soon=n<2;clearTimeout(w.later);if(n<2)w.later=setTimeout(()=>{if(!LOAD.gone&&w.fail===m)API.again(w.name);},2500);}
 const quit=g=>{if(g&&g.return)try{g.return();}catch(e){}};
 function drop(w,soft){
 if(w.apart)w.apart();w.due=w.gifts=null;PORTER.drop(w.name);jobs.delete(w.name);for(const L of[SEND.q,SEND.ask,SEND.draw])for(let i=L.length-1;i>=0;i--)if(L[i].wing===w.name)quit(L.splice(i,1)[0]);
 w.broke=null;w.soon=false;if(!w.W){w.fail='';return;}
 const keep=new Set(),all=new Set(),eat=(root,into)=>root.traverse(o=>{if(o.geometry)into.add(o.geometry);for(const t of o.userData.pics||[])into.add(t);for(const m of[].concat(o.material||[],o.userData.alt||[])){into.add(m);if(m.map)into.add(m.map);for(const k in m.uniforms||{}){const v=(m.uniforms[k]||0).value;if(v&&v.isTexture)into.add(v);}}}),ids=w.parts.map(k=>w.name+':'+k);
 for(const k of w.parts)if(w.up[k]){eat(w.up[k].group,all);eat(spares(w.up[k]),all);}for(const s of w.half){eat(s.group,all);eat(spares(s),all);if(s.group.parent)s.group.parent.remove(s.group);}w.half.clear();for(const id of ids){const s=GL.sets[id],i=SET_ORDER.indexOf(id);if(i>=0)SET_ORDER.splice(i,1);if(s&&!w.W.root)GL.world.remove(s.group);delete GL.sets[id];}if(w.W.root){eat(w.W.root,all);GL.world.remove(w.W.root);}wingLabels(w.name);for(const x of w.sent)all.add(x);w.sent.clear();
 const o=w.W;for(const c of[...GL.scene.children,...GL.world.children])if(c!==GL.world)BIN.push(()=>eat(c,keep));
 const had=new Set(),stay=new Set(),some=(list,n,f)=>{const L=[...list],P=[];for(let i=0;i<L.length;i+=n)P.push(()=>f(L.slice(i,i+n)));return P;};
 BIN.push(()=>{for(const g of keep)if(g.isBufferGeometry)buffersOf(g,stay);},...some(all,24,L=>{for(const x of L)if(!keep.has(x)){if(x.isBufferGeometry)buffersOf(x,had);forget(x);}}),
 ()=>{for(const a of stay)had.delete(a);BIN.push(...some(had,48,L=>shed(new Set(L))),()=>{if(o.models)o.models.dispose();},()=>{if(o.dispose)o.dispose();});});
 w.W=null;w.up={};w.size=Math.max(w.size||0,w.mb);w.mb=0;w.fail='';jobs.delete(w.name);if(!soft)empty();
 }
 async function anew(){
 for(const w of list)if(w.W)drop(w);looked=0;BODY.unmet=true;for(const id in GL.sets)if(GL.sets[id].again)GL.sets[id].again();const all=new Set(),pic=t=>{if(t&&t.isTexture&&t.image&&t.image.sent)all.add(t);};
 GL.scene.traverse(o=>{for(const m of[].concat(o.material||[],o.userData.alt||[])){pic(m.map);for(const k in m.uniforms||{})pic((m.uniforms[k]||0).value);}for(const t of o.userData.pics||[])pic(t);});
 for(const t of all)try{
 const[n,k]=(t.name||'').split('/'),f=k?MODELS.get(n):null,at=f&&f.head&&f.head.images[k];if(!at){console.warn('inside: a picture that cannot be had again: '+(t.name||t.uuid));continue;}
 const ab=f.ab||await fetch(HOST.pkgUrl('inside','data/'+n+'.bin')).then(r=>r.arrayBuffer()),z=new Uint8Array(ab,0,2),raw=z[0]===0x1f&&z[1]===0x8b?await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():ab;
 const b=await createImageBitmap(new Blob([new Uint8Array(raw,f.base+at[0],at[1])],{type:at[2]}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});if(LOAD.gone){b.close();return;}t.image=b;t.needsUpdate=true;looked=0;
 }catch(e){console.warn('inside: a picture after the card was lost',e);}
 }
 const LINK={now:null,soft:false,order:null,head:0},eyes=new Float64Array(6);
 function headOf(dt){const e=GL.camera.matrixWorld.elements;let a=0,b=0;for(let i=0;i<3;i++){a+=(e[8+i]-eyes[i])**2;b+=(e[12+i]-eyes[3+i])**2;eyes[i]=e[8+i];eyes[3+i]=e[12+i];}const v=(57.3*Math.sqrt(a)+80*Math.sqrt(b))/Math.max(dt,.004);return LINK.head+=(Math.min(v,200)-LINK.head)*(v>LINK.head? .5:.08);}
 const API={
 anew,on,PLACE,OUT,view,BIG,get plan(){return plan;},get work(){return!!plan&&plan.rank<10;},
 fore(organ){if(PLACE[organ])view.hint=organ;},
 step(dt,xr,waits,dark){
 let ms=turn(xr,waits,dark);
 const t0=performance.now(),V=view,fast=Math.abs(V.lw-lwas)>.05*dt;lwas=V.lw;for(const n in WING_LIST)wing(n);for(const w of list)if(w.W){w.t+=dt;if(w.broke)lose(w,w.broke);}
 rest=Math.abs(V.goal-V.lw)<1e-3&&!V.skip?rest+dt:0;V.now+=Math.min(dt,.1)*1000;V.big=BIG[xr?'xr':'page'];V.still=rest>1.2&&!BODY.test&&!(navigator.connection&&navigator.connection.saveData);if(V.organ)V.hint='';if(V.lw>-.6)for(const o of OUT)for(const k of wing(o).parts)if(ORDER.rank(wing(o),k,V)<1.5){wing(o).used=V.now;break;}
 plan=ORDER.next(list,V);PORTER.pace(!xr||waits||dark?0:plan&&plan.rank<10?2:1);PORTER.first(plan?plan.w.name:'');
 LINKS.on=xr&&(!BODY.test||LINKS.force);if(LINKS.on){
 wayOf(V,t0,waits);let n=waits&&!V.skip&&!V.moves&&!GO.free?unmade(V.organ,V.fork,V.net,V.goes):null;if(!n&&plan&&plan.rank<10&&(!V.moves||dark)){const h=plan.w.hangs;if(h&&!LINKS.has(plan.w.name,h))n=need(plan.w.name,'',false,h);else if(!LINKS.has(plan.w.name,plan.set))n=need(plan.w.name,'',false,plan.set);}
 headOf(dt);LINK.now=n;LINK.soft=rest>.35&&!waits&&t0-V.turned>500&&V.lw>-1.05&&V.lw<.5;LINK.order=turnsOf(PLACE[V.hint||V.organ]||'');if(LINKS.step(LINK))return;
 const o=owed();if(o&&!n&&(waits||LINK.soft)){ownJob=ownJob||sendOwn(o);const was=PACE.ms;PACE.ms=ms;TURN.end=t0+ms;try{if(SEND.q.length)sendTurn(5e5);else if(ownJob.next().done)ownJob=null;}catch(e){console.error(e);o.done=true;ownJob=null;}finally{TURN.end=Infinity;PACE.ms=was;}STALLS.did(API.at+(API.it?': '+API.it:''),t0);API.it='';return;}
 }
 shutSent(false,xr&&!dark);empty(xr&&!dark);const w=plan&&plan.w,old=ORDER.drop(list,V,w);if(old){const t1=performance.now();drop(old,xr);STALLS.did(old.name+' put away',t1);}if(!w){stuck=0;return;}
 if(xr&&fast&&!waits&&!dark&&plan.rank>3)return;
 const soft=xr&&!waits&&!dark&&plan.rank>=25;if(soft&&(idle=!idle))return;if(soft)ms=Math.min(ms,BIG.soft);
 let job=jobs.get(w.name),r=null;if(!job)jobs.set(w.name,job=bring(w));
 let whose=null;const was=PACE.ms;PACE.ms=ms;TURN.end=t0+ms;try{
 if(SEND.q.length){whose=on.get(SEND.q[0].wing);const n0=SEND.q[0].called||(SEND.q[0].bytes?'numbers':'a picture');sendTurn(soft?1:xr&&!dark?5e5:waits?2e6:1e6);whose=null;STALLS.did(w.name+' to the card: '+n0,t0);if(soft){TURN.end=0;if(SEND.q.length){own=performance.now()-t0;return;}}}do{const t1=performance.now();API.it='';r=job.next();for(const g of SEND.q)if(!g.wing)g.wing=w.name;STALLS.did(API.it?API.at+': '+API.it:API.at,t1);}while(!r.done&&r.value===true&&performance.now()<TURN.end);if(r.done)jobs.delete(w.name);
 const at=API.at+'|'+SEND.q.length+'|'+SEND.ask.length+'|'+SEND.draw.length;stuck=r.value===LOAD_WAIT&&at===stood&&!/programs/.test(at)?stuck+Math.min((t0-ago)/1000,.1):0;stood=at;ago=t0;if(stuck>(/files|fetched/.test(API.at)?30:10)){stuck=0;throw new Error('it waits for ever at '+API.at);}
 }catch(e){lose(whose||w,e);}finally{TURN.end=Infinity;PACE.ms=was;}
 const d=own=performance.now()-t0;if(d>API.worst)API.worst=d;if(API.log){API.log.push([d,API.at,r&&(r.done?'done':String(r.value)),API.it]);API.it='';}
 },
 sum(){const by={};for(const[d,what]of API.log||[]){const o=by[what]||(by[what]=[0,0,0]);o[0]++;o[1]+=d;o[2]=Math.max(o[2],d);}return Object.keys(by).map(k=>`${k}: ${by[k][0]} turns, ${by[k][1].toFixed(0)} ms, longest ${by[k][2].toFixed(0)}`);},
 get slow(){return STALLS.slow;},it:'',
 picture:sendPic,
 send(name,root){if(!makes.has(name))makes.set(name,{name,root,done:false});},sent(name){const o=makes.get(name);return!LINKS.on||LATE_BAD.has(name)||!!(o&&o.done);},
 *whole(n){const w=wing(n);yield*begin(w);if(w.W)for(const k of w.parts)if(!w.up[k])yield*hang(w,k,yield*make(w,k));},
 drop(n){const w=on.get(n);if(w)drop(w);},
 worst:0,log:null,at:'',
 ready(organ,fork){const n=PLACE[organ];if(!n)return true;const w=on.get(n);return!!(w&&w.W&&wants(w,fork).every(k=>w.up[k]));},
 gate(r,lw,now){
 if(HOLDS[r.organ]&&lw<-.2&&!API.sent(HOLDS[r.organ]))return Infinity;let g=lw;if(now>.25)for(const o of OUT){const w=wing(o);for(const k of w.parts){const s=w.D.sets[k];if(!s.net&&!w.up[k]&&now>=s.lw[0])g=Math.max(g,s.lw[0]);}}
 const n=PLACE[r.organ];if(n){const w=wing(n);for(const k of wants(w,r.fork))if(!w.up[k])g=Math.max(g,w.D.sets[k].lw[0]);}return unmade(r.organ,r.fork,view.net,lw)&&stay(now,g)?Infinity:g;
 },
 wide(now){let c=99;for(const o of OUT){const w=wing(o);for(const k of w.parts){const s=w.D.sets[k];if(!s.net&&!w.up[k]&&now<=s.lw[3]+.001)c=Math.min(c,s.lw[3]);}}return unmade('','',view.net,view.goes)&&stay(now,c)?now:c;},
 making(end,lw){const[,o,f]=end.split('.'),n=unmade(o||'',f||'',view.net,lw);return n?Math.max(.01,Math.min(.99,LINKS.share(n[0],n[1],n[2]))):0;},
 busy(end,lw){const[,o,f]=end.split('.'),n=PLACE[o];if(!n||lw>.3)return miss(lw);const w=wing(n),L=wants(w,f||'').filter(k=>lw<w.D.sets[k].lw[0]&&lw>w.D.sets[k].lw[3]),up=L.filter(k=>w.up[k]).length;return up===L.length?0:Math.max(.01,Math.min(.99,(up+.5*PACE.part)/L.length));},
 failed(organ){if(organ){const w=on.get(PLACE[organ]);return w&&w.fail&&!w.soon?w.name:'';}for(const o of OUT){const w=on.get(o);if(w&&w.fail&&!w.soon)return w.name;}return'';},again(n){const w=on.get(n);if(w){w.fail='';w.soon=false;w.asked=w.make?1:0;}},
 drive(S,V,dt){
 for(const f of TRIP.view.lent)f();TRIP.view.lent.clear();
 for(const w of on.values()){
 if(!w.W)continue;const d=w.D;let any=false;if(d.place){outdoors(w,S,V,dt);continue;}if(V.organ===d.organ){w.who=V.who;w.past=false;}else if(V.organ&&!WAYS[d.organ].opens)w.past=true;for(const k in w.up){S[w.name+':'+k+'_a']=0;const l=d.sets[k].lw;if(V.lw<l[0]&&V.lw>l[3])any=true;}
 if(!any||!w.who||w.past)continue;const M=mountOf(w.who,d.organ,w.M||(w.M={at:[0,0,0],q:[0,0,0,1],k:1})),O=TRIP.own,q=w.V||(w.V={f:[0,0,0],q:[0,0,0,1],lw:0,t:0,dt:0,netOn:0});
 for(let c=0;c<3;c++)_d[c]=(O.f[c]-M.at[c])/M.k;if(V.organ!==d.organ&&(!BODY.kind[w.who+(WAYS[d.organ].opens||'open')]||Math.hypot(_d[0],_d[1],_d[2])>5*Math.pow(10,O.lw)))continue;w.used=view.now;wayPath.back(M.q,_d,q.f);const[ax,ay,az,aw]=O.q,[bx,by,bz,bw]=M.q;q.q[0]=aw*bx+ax*bw+ay*bz-az*by;q.q[1]=aw*by-ax*bz+ay*bw+az*bx;q.q[2]=aw*bz+ax*by-ay*bx+az*bw;q.q[3]=aw*bw-ax*bx-ay*by-az*bz;
 q.lw=O.lw-Math.log10(M.k);q.who=w.who;q.organ=d.organ;q.fork=V.organ===d.organ?V.fork:'';q.look=V.look;q.net=V.net;q.nets=V.nets;q.tip=V.tip||0;q.ar=!!V.ar;q.netOn=V.netOn;q.xr=V.xr;q.end=V.end;q.t=w.t;q.dt=dt;run(w,q);for(const k in w.up)S[w.name+':'+k+'_a']=w.W.on[k];
 }
 },
 dispose(){LINKS.dispose();PORTER.end();makes.clear();ownJob=null;
 const room=new Set(),give=a=>{const b=a&&a.buffer;if(b instanceof ArrayBuffer&&b.byteLength>65536&&b.transfer)room.add(b);},shape=g=>{for(const k in g.attributes)give((g.attributes[k].data||g.attributes[k]).array);if(g.index)give(g.index.array);},pic=t=>{if(t&&t.isTexture&&t.image)give(t.image.data);};
 for(const id in GL.sets){const s=GL.sets[id];for(const g of s.prime||[])shape(g);s.group.traverse(o=>{if(o.geometry)shape(o.geometry);for(const m of[].concat(o.material||[],o.userData.alt||[])){pic(m.map);for(const k in m.uniforms||{})pic((m.uniforms[k]||0).value);}for(const t of o.userData.pics||[])pic(t);});}
 for(const w of on.values()){clearTimeout(w.later);clearTimeout(w.watch);try{drop(w);}catch(e){console.warn(e);}}empty();
 const own=new Set(),rest=new Set();for(const x of SEND.seen)if(x&&(x.isBufferAttribute||x.isInterleavedBuffer))own.add(x);else if(x&&(x.isTexture||x.isMaterial))rest.add(x);for(const id in GL.sets)for(const g of GL.sets[id].prime||[]){rest.add(g);buffersOf(g,own);}GL.scene.traverse(o=>{if(o.isInstancedMesh||o.isBatchedMesh)rest.add(o);for(const m of[].concat(o.userData.alt||[]))if(m&&m.isMaterial)rest.add(m);});SEND.q.splice(0).forEach(quit);shutSent(true);for(const x of rest)x.dispose();try{shed(own);}catch(e){console.warn(e);}for(const h of[SEND.put,SEND.put2])if(h)h.geometry.dispose();Promise.resolve().then(()=>{for(const b of room)try{if(!b.detached)b.transfer(0);}catch(e){}});on.clear();list.length=0;jobs.clear();},
 },_d=[0,0,0];
 function outdoors(w,S,V,dt){
 const O=TRIP.own,q=w.V||(w.V={f:O.f,q:O.q,lw:0,t:0,dt:0,netOn:0});let any=false;for(const k in w.up){S[w.name+':'+k+'_a']=0;const l=w.D.sets[k].lw;if(O.lw<l[0]&&O.lw>l[3])any=true;}
 if(w.W.root)w.W.root.visible=any;if(!any)return;w.used=view.now;q.f=O.f;q.q=O.q;q.lw=O.lw;q.look=V.look;q.net=V.net;q.nets=V.nets;q.netOn=V.netOn;q.xr=V.xr;q.ar=!!LOOK.o.ar;q.end=V.end;q.t=w.t;q.dt=dt;run(w,q);for(const k in w.up)S[w.name+':'+k+'_a']=w.W.on[k];
 }
 return API;
})();
function tagsOf(TRIP){
 return(L,list)=>{
 const anchors={origin:[0,0,0]},v=new THREE.Vector3(),sm=x=>(x<=0?0:x>=1?1:x*x*(3-2*x)),has=k=>Object.prototype.hasOwnProperty.call(TEXT.strings,k),labels=list.map(([k,at,a,b,minor],i)=>{const id='n'+i,q=[0,0,0];anchors[id]=()=>{const p=typeof at==='function'?at():at;v.set(p[0],p[1],p[2]).multiplyScalar(L.g.scale.x).applyQuaternion(L.g.quaternion).add(L.g.position);q[0]=v.x;q[1]=v.y;q[2]=v.z;return q;};
 return{text:()=>(has('lbl.'+k+'.is')?[T('lbl.'+k),T('lbl.'+k+'.is')]:[T('lbl.'+k)]),at:id,minor:!!minor,alpha:()=>(L.on?sm((a-L.lw)/.08)*sm((L.lw-b)/.08):0)};});
 return{anchors,labels};
 };
}
function wingLabels(id,s,X){
 if(!s){for(let i=LBL.sets.length-1;i>=0;i--)if(LBL.sets[i].set.startsWith(id+':')){const L=LBL.sets[i];if(typeof dropSprite==='function'&&L.sp)dropSprite(L);L.el.remove();LBL.sets.splice(i,1);}return;}
 for(const L of s.labels||[]){const fn=typeof L.text==='function'?L.text:null,[b,r]=fn?fn():L.text;if(!b||/^lbl\./.test(b))continue;LBL.sets.push({kind:'set',el:labelEl(`<b>${esc(b)}</b>${sfxSpan(r||'')}`,L.cls),set:id,at:L.at,alpha:L.alpha?()=>L.alpha(X):null,minor:!!L.minor,o:-1,fn,tx:fn?b+'|'+r:'',none:false,cls:L.cls});}
}
const NAMES={list:Object.keys(WAYS).filter(o=>!WAYS[o].short),at:{},to:{},half:.05,on:{},go:'',lit:0,seen(p,o){const Q=TRIP.own,w=Math.pow(10,Q.lw),q=NAMES.q;q[0]=(p[0]-Q.f[0])/w;q[1]=(p[1]-Q.f[1])/w;q[2]=(p[2]-Q.f[2])/w;return TRIP.turn(Q.q,q,o);},q:[0,0,0]};
const SKIN={wnose:[.0155,.030,.115],mnose:[.019,.026,.127]};
SETS.trip=inSlices(function*(K){
 const set=K.newSet('trip');if(late())yield;const L=NAMES.list;if(late())yield;const n=L.length;if(late())yield;const anchors={origin:[0,0,0]};if(late())yield;const labels=[];if(late())yield;const M={at:[0,0,0],q:[0,0,0,1],k:1};if(late())yield;const c=L.map(()=>[0,0,0]);if(late())yield;const ax=[0,0,0];if(late())yield;const y=[];if(late())yield;const order=L.map((_,i)=>i);if(late())yield;const col=[1,1,1];if(late())yield;const to=[0,0,0];if(late())yield;const q1=[0,0,0];if(late())yield;
 const U=NETKIT.uni();if(late())yield;const say=NETKIT.names(set,n,U,{cols:2,order:50,lines:2*n+1,ground:true});if(late())yield;const tags=TAGS.make(K,set);if(late())yield;const nets=NETSAY.make(K,set);if(late())yield;let said='';if(late())yield;let longest=10;if(late())yield;U.uNet.value.set(1,1,1,0);if(late())yield;set.group.add(say);if(late())yield;say.visible=false;if(late())yield;say.material.uniforms.uA={value:1};if(late())yield;
 for(const w of['w','m']){if(late())yield;for(const o of L){if(late8())yield;const id=w+o;NAMES.at[id]=[0,0,0];}}if(late())yield;
 return Object.assign(set,{
 params:{names_w:0,names_m:0,names_go:0,names_lit:0,names_ring:0,tags_on:0},anchors,labels,controls:[],explore:()=>({}),cam:{default:[0,0,3.6,0,0,0]},
 update(S,t,dt){
 set.uA.value=0;
 tags(S,dt);nets(dt);
 const go=Math.abs(S.names_go||0)-1,lit=go>=0?S.names_lit||0:0,ring=lit*(S.names_ring||0),a=Math.max(S.names_w||0,S.names_m||0),w=lit>.01?(S.names_go<0?'m':'w'):(S.names_w||0)>=(S.names_m||0)?'w':'m',on=Math.max(0,((S['names_'+w]||0)-.06)/.94);NAMES.on.w=S.names_w||0;NAMES.on.m=S.names_m||0;NAMES.go=go>=0?w+L[go]:'';NAMES.lit=lit;say.visible=on>0||lit>.01;if(!say.visible)return;
 if(said!==w){said=w;longest=Math.max(...L.map(o=>T('organ.'+o).length));say.say(L.map(o=>[T('organ.'+o),[0,0,0],0,w==='w'?1:-1,1]));}say.uName.x=TRIP.view.xr?NETKIT.degrees(1.5):Math.max(NETKIT.degrees((GL.wide? .66:.86)*SEAT.z),NETKIT.pixels(14.5));
 say.uName.z=1;
 const r=ROOT[w],u=Math.pow(10,TRIP.own.lw),side=w==='w'?1:-1,zs=NETKIT.seat();ax[0]=r.x;ax[1]=r.y+1;ax[2]=r.z;NAMES.seen(ax,ax);if(TRIP.view.xr)say.uName.x*=Math.max(1,Math.min(1.5,(zs-ax[2])/4.32));
 const arm=w==='w'? .27:.31,gap=(Math.abs(ROOT.m.x-ROOT.w.x)-(w==='w'? .36:.32))/u-(.55+.47*longest)*say.uName.x*Math.max(.35,Math.min(1.2,(zs-ax[2])/3.6)),x=ax[0]+side*Math.max(arm/u,Math.min((arm+.09)/u,gap)),zn=ax[2]+.12;
 for(let i=0;i<n;i++){mountOf(w,L[i],M);const k=SKIN[w+L[i]];if(k){const b=r.turn*Math.PI/180,cb=Math.cos(b),sb=Math.sin(b);M.at[0]+=k[0]*cb+k[2]*sb;M.at[1]+=k[1];M.at[2]+=k[2]*cb-k[0]*sb;}NAMES.seen(M.at,c[i]);}order.sort((p,q)=>c[p][1]-c[q][1]);
 for(let j=0;j<n;j++){const p=c[order[j]];y[j]=p[1]*(zs-zn)/(zs-p[2]);}NETKIT.apart(y,NETKIT.room(say.uName.x,zs-zn,1.22));NAMES.half=.5*NETKIT.room(say.uName.x,zs-zn,1.22);
 for(let j=0;j<n;j++){
 const i=order[j],p=NAMES.at[w+L[i]],one=i===go,z=one?Math.max(zn,c[i][2]+.04):zn,x1=one?c[i][0]+side*Math.min(Math.abs(x-c[i][0]),.48):x,l=one?lit:0,h=1+1.1*l,al=one?Math.max(.9*on,lit):.9*on*(1-.7*lit);
 p[0]=w==='w'?x1:x1-.30;p[1]=y[j];p[2]=z;NAMES.to[w+L[i]]=x1+side*(.30+.47*T('organ.'+L[i]).length)*say.uName.x*Math.max(.35,Math.min(1.2,(zs-z)/3.6));{const k=4*(say.base+i);say.at.iPos[k]=x1;say.at.iPos[k+1]=y[j];say.at.iPos[k+2]=z;say.at.iAux[k+1]=Math.round(255*Math.min(1,one?Math.max(on,lit):on*(1-.7*lit)));}
 col[0]=1-.97*l;col[1]=1-.5*l;col[2]=1-.2*l;to[0]=x1;to[1]=y[j];to[2]=z;say.line(i,c[i],to,.0022*h,col,al);say.dot(n+i,c[i],.010*h,col,al);
 }
 const q=go>=0?c[go]:c[0],b=.5-.5*Math.cos(4.2*(t||0));q1[0]=q[0];q1[1]=q[1];q1[2]=Math.max(zn,q[2]+.04);col[0]=.03;col[1]=.5;col[2]=.8;say.dot(2*n,q1,.045+.02*b,col,ring*(1-.55*b),.0028);
 say.sent('iPos','iAux','iTo','iCol');
 },
 });
});
const HALL={
 aside:[1.25,0,-20],
 board:.9,
 title:'Arrivals',rows:[['brain','17 cm'],['nose','5 cm'],['heart','12 cm'],['liver','25 cm'],['muscle','30 cm']],
};
SETS.hall=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('hall');if(late())yield;const f=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS.hall.world);if(late())yield;const G=L.g;if(late())yield;f.fog(1e6,1e-6);if(late())yield;
 const{sin,cos,max,min,abs,PI}=Math;if(late())yield;const sm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);};if(late())yield;
 const M=MODELS.meta('hall');if(late())yield;const pic=(n,o)=>({value:MODELS.tex('hall',n,o)});if(late())yield;const fx=v=>v.toFixed(5);if(late())yield;const rect=r=>'vec4('+r.map(fx).join(', ')+')';if(late())yield;
 const light=(yield*(function*(){const n=M.light.size;if(late())yield;const a=MODELS.arr('hall','light');if(late())yield;const d=new Uint8Array(4*n*n);if(late())yield;const q=new Uint8Array(n*n);if(late())yield;for(let c=0;c<4;c++){if(late())yield;q.set(a.subarray(c*n*n,(c+1)*n*n));for(let y=0;y<n;y++){if(late8())yield;for(let x=0,i=y*n;x<n;x++,i++){if(late8())yield;const v=(q[i]+(x?q[i-1]-(y?q[i-n-1]:0):0)+(y?q[i-n]:0))&255;q[i]=v;d[4*i+c]=v;}}}if(late())yield;const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);if(late())yield;t.minFilter=t.magFilter=THREE.LinearFilter;if(late())yield;t.needsUpdate=true;if(late())yield;return t;})());if(late())yield;
 const BD=M.board;if(late())yield;const BH=1272;if(late())yield;const BT0=1344;if(late())yield;const cv=document.createElement('canvas');if(late())yield;cv.width=1024;if(late())yield;cv.height=BT0;if(late())yield;const bt=new THREE.CanvasTexture(cv);if(late())yield;bt.anisotropy=8;if(late())yield;bt.generateMipmaps=true;if(late())yield;bt.minFilter=THREE.LinearMipmapLinearFilter;if(late())yield;const CLOCK={x:[762,816,886,940],y:38,w:50,h:70};if(late())yield;let shown=null;if(late())yield;
 const paint=rows=>{
 shown=rows;const c=cv.getContext('2d'),F=(px,b)=>`${b?700:400} ${px}px B612, sans-serif`,ink='#f1ebdd',dim='#a9a59c',gold='#e6b05a';c.fillStyle='#131416';c.fillRect(0,0,1024,BT0);c.textBaseline='alphabetic';
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);},leaf=(x,y,w,h)=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#34353a');g.addColorStop(.49,'#28292d');g.addColorStop(.5,'#393a3f');g.addColorStop(1,'#2b2c30');box(x-1.5,y-1.5,w+3,h+8,'#060607');box(x+2,y+h+1.5,w-4,1.5,'#3a3b3f');box(x+4,y+h+4,w-8,1.5,'#2b2c2f');c.fillStyle=g;c.fillRect(x,y,w,h);};
 const hinge=(x,y,w,h)=>{const m=y+h/2;box(x,m-1.6,w,3.2,'rgba(6,6,7,.85)');box(x,m+1.6,w,1.2,'rgba(255,255,255,.10)');box(x,m-6,4,12,'#060607');box(x+w-4,m-6,4,12,'#060607');};
 const say=(s,x,y,px,b,col,al,wide)=>{c.font=F(px,b);c.fillStyle=col;c.textAlign=al||'left';if(wide>0)c.fillText(s,x,y,wide);else c.fillText(s,x,y);},cell=(s,x,y,w,h,px,al,col,b)=>{leaf(x,y,w,h);if(s)say(s,al==='left'?x+px*.30:x+w/2,y+h/2+px*.365,px,b,col||ink,al||'center',w-px*(al==='left'? .45:.1));hinge(x,y,w,h);};
 say(HALL.title,32,108,104,1,ink);for(const[i,d]of[[0,'1'],[1,'8'],[2,''],[3,'']])cell(d,CLOCK.x[i],CLOCK.y,CLOCK.w,CLOCK.h,56,'center',ink,1);box(CLOCK.x[2]-14,60,8,8,ink);box(CLOCK.x[2]-14,82,8,8,ink);box(32,142,960,3,'#6a6048');
 const h0=(BH-174-14)/rows.length,h=h0-26,px=min(108,h*.60),cw=px*.80,uw=px*1.55,g=7;rows.forEach((r,i)=>{const y=174+h0*i,m=/^([\d.,]+)\s*(.*)$/.exec(r[1])||[0,'',r[1]],x2=992-uw-2*(cw+g);cell(T('organ.'+r[0]),32,y,x2-32-g,h,px,'left',ink,1);const d=m[1].padStart(2,' ');for(let k=0;k<2;k++)cell(d[k].trim(),x2+k*(cw+g),y,cw,h,px,'center',gold);cell(m[2],992-uw,y,uw,h,px*.86,'center',gold);});
 for(let i=0;i<10;i++)cell(String(i),8+56*i,BH+2,CLOCK.w,CLOCK.h-2,56,'center',ink,1);
 bt.needsUpdate=true;
 };if(late())yield;
 const own=v=>({value:v});if(late())yield;const U={uOut:pic('out',{repeat:false}),uBits:pic('bits',{repeat:false}),uLeaves:pic('leaves',{repeat:true}),uBirch:pic('birch',{repeat:false}),uLight:own(light),uBoard:own(bt),uDim:own(new THREE.Vector4(1,1,1,0)),uDark:own(0),uSpin:own(0),uSlide:own(0),uSolid:own(0),uBare:own(0),uGloss:own(0),uFront:own(new THREE.Vector4()),uMouth:own(1),uUnder:own(0),uUp:own(.06),uTurn:own(new THREE.Vector2()),uPair:own(new THREE.Vector2(-.55,.55)),uSils:pic('figures',{repeat:false}),uFeet:pic('feet',{repeat:false}),uSunS:own(new THREE.Vector4(...[-.72027,.66932].map(v=>v/Math.hypot(.72027,.66932)),0,0)),uFigs:own(1),uBack:own(new THREE.Vector3(1,1,1)),uStep:own(0),uSheet:own(1),uSeen:own(0),uDone:own(0),uFar:own(400),uMove:own(new THREE.Vector4(0,0,1,0))};if(late())yield;
 const O=M.out;if(late())yield;const BT=M.bits;if(late())yield;
 const HEAD=`uniform vec4 uFront; uniform float uUnder, uMouth; flat varying vec3 vEye; varying vec3 vMet, vNo;

float hSink(vec2 q) { if (uFront.w < 0.5) return 0.0; float k = clamp((uFront.y - 0.42 * min(max(abs(q.x), abs(q.y - 2.0)) / 16.0, 1.0)) / 0.58, 0.0, 1.0); return 7.2 * (1.0 - k * k * (3.0 - 2.0 * k)); }
float hSet(float y, vec2 q) { float s = hSink(q); return s > 0.0 ? max(y - s, min(y, -0.05)) : y; }

void hRoof(inout vec3 p) { if (uMouth > 1.001 && abs(p.x) < 16.25 && p.z > -14.25 && p.z < 17.3) { vec2 q = p.xz - vec2(0.0, 10.0); float r = max(max(abs(q.x), abs(q.y)) / 4.2, 1e-3); q *= (r < 1.04 ? r + uMouth - 1.0 : max(r, uMouth + 0.04)) / r; p.xz = clamp(q + vec2(0.0, 10.0), vec2(-16.2, -14.2), vec2(16.2, 17.2)); } float s = hSink(vec2(16.0, 2.0)); p.y = hSet(p.y - max(p.y - 6.9, 0.0) * s / 7.2, vec2(16.0, 2.0)); }
float hOval(vec2 q) { q.x -= clamp(q.x, -0.55, 0.55); return length(q); }
float hReach(vec2 d, float r) { d = abs(d); float t = r / max(d.y, 1e-4); return t * d.x < 0.55 ? t : 0.55 * d.x + sqrt(max(r * r - 0.3025 * d.y * d.y, 0.0)); }
float hWin() { if (uFront.w < 0.5) return 1.0; vec3 D = vMet - vEye; float t = min(((D.x > 0.0 ? 16.0 : -16.0) - vEye.x) / (abs(D.x) > 1e-4 ? D.x : 1e-4), ((D.z > 0.0 ? 18.0 : -14.0) - vEye.z) / (abs(D.z) > 1e-4 ? D.z : 1e-4)); return vEye.y + D.y * t < 6.72 - hSink(vec2(16.0, 2.0)) + uFront.z ? 1.0 : 0.0; }
uniform sampler2D uOut, uBits, uLeaves, uLight, uBoard; uniform vec4 uDim, uSunS, uMove; uniform sampler2D uSils, uFeet; uniform float uDark, uSpin, uUp, uFigs, uStep, uDone, uFar; uniform vec3 uBack; uniform vec2 uTurn, uPair;
const vec3 HE = vec3(0.0, 1.45, 2.0), H_SUN = vec3(-0.72027, 0.18224, 0.66932), H_SUNO = vec3(-0.63234, 0.37461, 0.67810);
const float H_S = ${M.scale.toFixed(3)};

vec3 hBoardAt(vec3 p, float k) { vec2 c = vec2(${fx(BD[0])}, ${fx(BD[2])}) * k, q = p.xz - c; float s = 1.0 - ${(1-HALL.board).toFixed(3)} * k; return vec3(c.x + uMove.x * k + (uMove.z * q.x + uMove.w * q.y) * s, p.y * s, c.y + uMove.y * k + (uMove.z * q.y - uMove.w * q.x) * s); }
vec3 hBoardOf(vec3 p, float k) { vec2 c = vec2(${fx(BD[0])}, ${fx(BD[2])}) * k, q = (p.xz - c - uMove.xy * k) * ${(1/HALL.board).toFixed(5)}; return vec3(c.x + uMove.z * q.x - uMove.w * q.y, p.y * ${(1/HALL.board).toFixed(5)}, c.y + uMove.w * q.x + uMove.z * q.y); }
vec3 hSq(vec3 c) { return c * c * H_S; }
`;if(late())yield;const PIC0=`
float hNo(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec4 k = i.xyxy + vec4(0.0, 0.0, 1.0, 1.0); vec4 q = fract(vec4(k.x * 0.1031 + k.y * 0.11369, k.z * 0.1031 + k.y * 0.11369, k.x * 0.1031 + k.w * 0.11369, k.z * 0.1031 + k.w * 0.11369)); q = fract(q * (q + 33.33) * 17.17); return mix(mix(q.x, q.y, f.x), mix(q.z, q.w, f.x), f.y); }
float hSlot(float z) { return mod(z + 14.0, 4.0); }
const float H_OPEN = 10.0, H_LOW = 6.27;

float hBar(float d, float h, float w) { return clamp((h + w - abs(d)) / (2.0 * w), 0.0, min(1.0, h / w)); }

float hFleck(vec2 zy, float w) { float k = floor((zy.x + 14.0) / 4.0), on = 0.55 + 0.35 * sin(k * 2.4), l = log2(max(w, 0.01) * 80.0); vec2 u = vec2((zy.x + 1.7 * k) / 9.6 + 0.004 * sin(uT * 0.7 + k), clamp((6.9 - zy.y) / 6.9 + 0.002 * sin(uT * 1.1 + zy.x), 0.02, 0.98)); return 1.0 - on * (1.0 - textureLod(uLeaves, vec2(u.x, u.y * 0.5), l).g * textureLod(uLeaves, vec2(u.x + 0.003 * sin(uT * 0.9), u.y * 0.5 + 0.5), l).g); }


float hRow(vec3 p, float far) {
vec2 s = normalize(H_SUN.xz); float k = 1.0; for (int i = 0; i < 8; i++) { vec2 o = vec2(i < 4 ? -8.0 : 8.0, -10.0 + 8.0 * float(i < 4 ? i : i - 4)) - p.xz; float t = dot(o, s); if (t < 0.3 || p.y + t * 0.18535 > 6.9) continue; k *= 1.0 - hBar(o.x * s.y - o.y * s.x, 0.15, 0.006 + 0.0062 * t + far); } return k; }
float hSunny(vec3 p, float far) {
float t = (-16.0 - p.x) / H_SUN.x, s = 0.0, w; vec3 q;
if (t > 0.0) { q = p + H_SUN * t; w = 0.006 + 0.0062 * t + far; if (q.y < H_LOW + w && q.z > -14.5 && q.z < 18.0 + w) {
float a = hBar(mod(q.z + 15.75, 4.0) - 2.0, 0.25, w), b = (1.0 - hBar(mod(q.z - 8.0, 4.0) - 2.0, 0.109, w)) * (1.0 - hBar(mod(q.z, 2.0) - 1.0, 0.085, w)), o = smoothstep(-w, w, q.z - H_OPEN);
s = mix(a, b, o) * smoothstep(w, -w, q.z - 18.0) * smoothstep(H_LOW + w, H_LOW - w, q.y) * mix(hFleck(q.zy, w), 1.0, 0.55 * o); } }
t = (18.0 - p.z) / H_SUN.z; if (t > 0.0) { q = p + H_SUN * t; w = 0.006 + 0.0062 * t + far; if (q.x > -16.0 - w && q.y < H_LOW + w) {
float in_ = smoothstep(2.25 + w, 2.25 - w, abs(q.x)), low = smoothstep(2.80 + w, 2.80 - w, q.y), b = (1.0 - hBar(mod(q.x, 4.0) - 2.0, 0.118, w)) * (1.0 - hBar(mod(q.x, 2.0) - 1.0, 0.095, w) * (1.0 - in_ * low));
b *= (1.0 - low * max(hBar(q.x - 2.30, 0.52, w), hBar(q.x + 2.00, 0.52, w))) * (1.0 - in_ * hBar(q.y - 2.71, 0.18, w));
s += b * smoothstep(-w, w, q.x + 16.0) * smoothstep(H_LOW + w, H_LOW - w, q.y) * mix(hFleck(vec2(q.x * 0.9 + 3.0, q.y), w), 1.0, 0.45); } }
t = (7.2 - p.y) / H_SUN.y; q = p + H_SUN * t; w = 0.0062 * t + far; vec2 e = 4.0 - abs(q.xz - vec2(0.0, 10.0)); if (min(e.x, e.y) > -0.5) { vec2 l = abs(vec2(mod(q.x + 1.0, 2.0) - 1.0, mod(q.z + 1.0, 2.0) - 1.0)), b = clamp(0.09 / w, 0.0, 1.0) * smoothstep(0.045 + w, 0.045 - w, l); s += 0.8 * smoothstep(-w, w, e.x) * smoothstep(-w, w, e.y) * (1.0 - 0.8 * b.x) * (1.0 - 0.8 * b.y); }
return s * hRow(p, far); }

float hSunAll(vec3 p, float far) { return p.x < -16.05 || p.z > 18.05 ? 0.35 + 0.65 * hFleck(vec2(p.x + p.z, 3.0), 0.25) : hSunny(p, far); }
const vec3 H_WARM = vec3(1.38, 0.95, 0.59), H_COOL = vec3(0.955, 0.995, 1.05), H_NIGHT = vec3(0.52, 0.66, 0.90), H_LEFT = vec3(0.007, 0.011, 0.018);
vec3 hLit(vec4 e) { return e.x * vec3(1.02, 0.77, 0.53) * uDim.x + e.y * vec3(0.76, 0.93, 1.16) * uDim.y + e.z * H_COOL * uDim.z + e.w * H_NIGHT * uDim.w; }
vec4 hLm(vec2 u) { vec4 c = texture2D(uLight, u); return c * c * H_S; }
vec3 hHaze(vec3 c, float k) { return mix(c, vec3(1.30, 1.02, 0.72), k); }

vec3 hTint(vec3 c, float away) { float k = smoothstep(0.0, 1.0, clamp(uDark * 1.9 - 0.9 * away, 0.0, 1.0)); float y = dot(c, vec3(0.25, 0.6, 0.15)); return mix(c * vec3(0.405, 0.408, 0.400), vec3(0.008, 0.012, 0.020) + y * vec3(0.042, 0.074, 0.138), k); }
vec3 hGlow(float y) { return mix(vec3(1.0), mix(vec3(0.55, 0.58, 0.68), vec3(1.80, 1.15, 0.78), exp(-max(y - 0.01, 0.0) * 9.0) * smoothstep(-0.08, 0.0, y)), uDark); }
float hLine(float x, float w, float px) { return clamp((w * 0.5 - abs(x)) / px + 0.5, 0.0, 1.0) * min(1.0, w / px); }
`;if(late())yield;
 const ROOF=`

float hBox(vec3 p, vec3 a, vec3 b) { vec3 u = (a - p) / H_SUNO, v = (b - p) / H_SUNO, n = min(u, v), f = max(u, v); float t0 = max(max(n.x, n.y), max(n.z, 0.0)), t1 = min(min(f.x, f.y), f.z); return smoothstep(0.05, -0.05 - 0.02 * t0, t1 - t0); }
float hRoofSun(vec3 p, vec3 n) { p += n * 0.015; const vec3 H = H_HOLE; float s = 1.0, o = 8.75 * uSlide; s *= hBox(p, vec3(-18.4, 7.4, -16.4), vec3(-18.06, 7.62, 20.4)) * hBox(p, vec3(-18.4, 7.4, 20.06), vec3(18.4, 7.62, 20.4)); s *= hBox(p, vec3(-14.6, 7.4, 17.4), vec3(-13.2, 8.12, 19.0)) * hBox(p, vec3(-11.4, 7.4, 17.4), vec3(-10.0, 8.12, 19.0));
if (p.y < 7.49) { if (abs(p.x) < H.x + 0.02 && p.z > H.y - 0.02 && p.z < H.z + 0.02) s *= smoothstep(-0.03, 0.03, p.y + H_SUNO.y * min((-H.x - p.x) / H_SUNO.x, (H.z - p.z) / H_SUNO.z) - 7.78); }
else if (p.y < 7.76) s *= hBox(p, vec3(-H.x, 7.4, H.y), vec3(H.x, 7.78, H.z)); s *= mix(0.42, 1.0, hBox(p, vec3(-4.3, 7.81, 5.7 - o), vec3(4.3, 8.03, 14.3 - o))); return s; }


float hSlab(vec2 p, vec2 c, vec2 h) { vec2 d = abs(p - c) - h; return max(d.x, d.y); }
vec4 hRoofSkin(vec2 p, float px) {
vec2 e2 = vec2(18.06) - abs(p - vec2(0.0, 2.0)); const vec3 H = H_HOLE; float e = min(e2.x, e2.y), r = hSlab(p, vec2(0.0, 0.5 * (H.y + H.z)), vec2(H.x, 0.5 * (H.z - H.y))), box = min(hSlab(p, vec2(-13.9, 18.2), vec2(0.7, 0.8)), hSlab(p, vec2(-10.7, 18.2), vec2(0.7, 0.8)));
float way = min(min(hSlab(p, vec2(-8.3, 14.0), vec2(4.5, 0.5)), hSlab(p, vec2(-12.3, 15.8), vec2(0.5, 2.3))), min(hSlab(p, vec2(0.0, -5.2), vec2(0.5, 10.0)), max(r - 1.25, 0.25 - r))), soft = 0.03 + px;

float w1 = hNo(p * 0.17 + 3.1), w2 = hNo(p * 0.55 + 7.7), up = hNo(p * 13.0) - 0.5, l = 1.0, one = smoothstep(0.24, 0.05, px), two = smoothstep(0.09, 0.02, px); vec2 sn = normalize(H_SUNO.xz) * 0.055, b = p + 0.22 * vec2(hNo(p * 3.1), hNo(p * 3.1 + 17.0));
float n1 = hNo(b * 3.3), n2 = hNo(b * 8.7 + 4.0), n3 = hNo(b * 21.0 + 8.0), h1 = 0.55 * n1 + 0.45 * n2, h2 = 0.55 * hNo((b + sn) * 3.3) + 0.45 * hNo((b + sn) * 8.7 + 4.0), h3 = hNo((b + 0.4 * sn) * 21.0 + 8.0);
float dry = smoothstep(0.25, 0.80, 0.62 * w1 + 0.42 * w2 + 0.22 * (n1 - 0.5) * one); vec3 c = mix(mix(vec3(0.112, 0.128, 0.092), vec3(0.158, 0.172, 0.124), n2 * one + 0.5 - 0.5 * one), mix(vec3(0.190, 0.098, 0.070), vec3(0.265, 0.146, 0.100), n2 * one + 0.5 - 0.5 * one), dry); c = mix(c, vec3(0.265, 0.232, 0.092), 0.42 * smoothstep(0.60, 0.80, 0.72 * hNo(p * 0.31 + 21.0) + 0.28 * n1));
l += 1.05 * (h1 - h2) * one + 0.8 * (n3 - h3) * two; l *= 1.0 - 0.20 * smoothstep(0.52, 0.20, h1) * one - 0.18 * smoothstep(0.5, 0.15, n3) * two; c *= 1.0 + 0.16 * (n3 - 0.5) * two;
{ vec2 q = p * 5.0, i = floor(q), f = q - i - 0.5; float k = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453), m = step(0.93, k) * smoothstep(0.45, 0.62, 0.6 * w2 + 0.5 * n1 - 0.05); c = mix(c, k > 0.965 ? vec3(0.62, 0.52, 0.48) : vec3(0.52, 0.42, 0.12), 0.8 * m * smoothstep(0.17, 0.10, length(f + 0.25 * vec2(sin(k * 90.0), cos(k * 70.0)))) * smoothstep(0.13, 0.04, px)); }

float g = min(min(e - 1.25, r - 0.25), box - 0.55); vec3 pale = vec3(0.440, 0.425, 0.385) * (0.93 + 0.5 * up * smoothstep(0.09, 0.03, px) + 0.14 * (w2 - 0.5)); float k = smoothstep(-soft, soft, g + (n2 - 0.5) * 0.22 * one * smoothstep(0.5, 1.0, r)); c = mix(pale, c, k); l = mix(1.0, l, k);

float y = smoothstep(soft, -soft, way); if (y > 0.0) { vec2 u = p * 2.0, i = floor(u), f = abs(fract(u) - 0.5); float j = max(hLine((0.5 - f.x) * 0.5, 0.022, px), hLine((0.5 - f.y) * 0.5, 0.022, px)); c = mix(c, vec3(0.450, 0.436, 0.402) * (0.92 + 0.16 * fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453)) * (1.0 - 0.55 * j), y); l = mix(l, 1.0, y); }
return vec4(c, l); }
`;if(late())yield;
 const moved=m=>(m?new THREE.Vector4(m[0],m[1],cos(m[2]*PI/180),sin(m[2]*PI/180)):new THREE.Vector4(0,0,1,0));if(late())yield;
 const FLAPS=`

vec3 hSoft(vec2 u) { vec2 x = dFdx(vUv) * vec2(0.7, 0.66), y = dFdy(vUv) * vec2(0.7, 0.66); if (uStep < 0.002) return textureGrad(uBoard, u, x, y).rgb;
float l = 0.5 * log2(max(1.0, max(dot(x * 1024.0, x * 1024.0), dot(y * ${fx(BT0)}, y * ${fx(BT0)})))) + 2.6 * uStep; vec2 r = vec2(0.5, 0.38) * exp2(l) / 1024.0; return 0.25 * (textureLod(uBoard, u + r, l).rgb + textureLod(uBoard, u - r, l).rgb + textureLod(uBoard, u + vec2(r.x, -r.y), l).rgb + textureLod(uBoard, u + vec2(-r.x, r.y), l).rgb); }
vec3 hDigit(float n, vec2 u) { return hSoft(vec2((8.0 + 56.0 * n + u.x) / 1024.0, 1.0 - (${fx(BH)} + 1.0 + u.y) / ${fx(BT0)})); }
vec3 hBoard(vec2 q) { vec3 t = hSoft(vec2(q.x / 1024.0, 1.0 - q.y / ${fx(BT0)})); float y = q.y - 38.0; if (y < 0.0 || y > 68.0 || q.x < 886.0 || q.x > 990.0) return t; bool last = q.x > 939.0; float x = q.x - 886.0 - (last ? 54.0 : 0.0); if (x > 50.0) return t;
float m = 40.0 + mod(floor(uT / 60.0), 20.0), p = m < 40.5 ? 59.0 : m - 1.0, a = last ? mod(m, 10.0) : floor(m / 10.0), b = last ? mod(p, 10.0) : floor(p / 10.0), f = clamp(fract(uT / 60.0) * 60.0 / 0.5, 0.0, 1.0), h = 35.0, k = y - h; if (uT < 1.0 || a == b) f = 1.0;
if (k < 0.0) { float c = cos(f * 3.1416); return c > 0.02 && -k < h * c ? hDigit(b, vec2(x, h + k / c)) * (1.0 - 0.5 * f) : hDigit(a, vec2(x, y)); }
float c = -cos(f * 3.1416); return c > 0.02 && k < h * c ? hDigit(a, vec2(x, h + k / c)) : hDigit(b, vec2(x, y)); }
`;if(late())yield;
 const stand=()=>{const P=GL.camera.projectionMatrix.elements,D=3.6*(GL.fit||1)*1.047,hw=BD[3]/2*HALL.board+.10,R=(GL.bare===false? .77:.975)+P[8];if((BD[0]+hw)*P[0]/(D-BD[2])<=R)return[0,0,0];
 const a=.84*P[0]/D+.045,room=R-a,z=room>0?max(-BD[2],2*hw*P[0]/room-D):99;return z>12.7?[400,0,0]:[a*(D+z)/P[0]+hw-BD[0],-z-BD[2],0];};if(late())yield;
 const beside=()=>{const m=stand();if(m[0]>99||L.lw>-.1)return m;const P=GL.camera.projectionMatrix.elements,e=L.eye(EYE),hw=BD[3]/2*HALL.board+.16,x=BD[0]+m[0]-e[0],z=max(.5,e[2]-BD[2]-m[1]),cut=(x+hw)*P[0]/z-(GL.bare===false? .77:.975)-P[8];
 return[m[0]+max(0,(1.02+P[8])*z/P[0]-x+hw)*sm(0,.10,cut)*sm(-.1,-.35,L.lw),m[1],m[2]];};if(late())yield;
 const TOEYE='vEye = (eye - W[3].xyz) * mat3(W) / dot(W[0].xyz, W[0].xyz);';if(late())yield;const NOLIGHT='m.col = vec3(0.0); m.open = 0.0; m.sun = 0.0; m.rough = 1.0;';if(late())yield;const add=(g,m,o)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;if(o)e.renderOrder=o;G.add(e);return e;};if(late())yield;
 const HOLE='const vec3 H_HOLE = vec3(4.2, 5.8, 14.2);\n';if(late())yield;
 const form=(n,bare)=>{const g=new THREE.BufferGeometry();for(const[k,w,q]of[['position',3,true],['aN',2,true],['aCol',4,true],['aBake',4,true],['aUv',2,true]])if(!bare||k!=='aBake')g.setAttribute(k,new THREE.BufferAttribute(MODELS.arr('hall',n+'.'+k),w,q));g.setIndex(new THREE.BufferAttribute(MODELS.arr('hall',n+'.index'),1));g.userData={box:M[n].box};return g;};if(late())yield;const hg=form('hall');if(late())yield;
 const ceilOf=inSlices(function*(){
 const p=[];if(late())yield;const n=[];if(late())yield;const k=[];if(late())yield;const ix=[];if(late())yield;const quad=(P,N,K)=>{const b=p.length/3;P.forEach((v,i)=>{p.push(...v);n.push(...N);k.push(...(K[i]||K[0]));});ix.push(b,b+1,b+2,b,b+2,b+3);};if(late())yield;const T=6.9;if(late())yield;const down=[0,-1,0];if(late())yield;const cut=(a,b,step)=>{const m=max(1,Math.round((b-a)/step));return Array.from({length:m+1},(_,i)=>a+(b-a)*i/m);};if(late())yield;
 const sheet=(xs,zs,y,K)=>{for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++)quad([[xs[i],y,zs[j]],[xs[i+1],y,zs[j]],[xs[i+1],y,zs[j+1]],[xs[i],y,zs[j+1]]],down,typeof K==='function'?[K(xs[i],zs[j]),K(xs[i+1],zs[j]),K(xs[i+1],zs[j+1]),K(xs[i],zs[j+1])]:[K]);};if(late())yield;
 const Z0=-16.4;if(late())yield;const Z1=20.4;if(late())yield;const XW=18.4;if(late())yield;const W=.46;if(late())yield;const A=-12.4;if(late())yield;const FR=.045;if(late())yield;const strips=[-10,-6,-2,2,6,10];if(late())yield;const end=x=>(abs(x)<3?5:15.6);if(late())yield;const UP=T+.30;if(late())yield;
 for(const x of strips){if(late())yield;const z0=A,z1=end(x),o=W+FR,y=T-.012;sheet([x-o,x-W],cut(z0-FR,z1+FR,3),y,[3,1]);sheet([x+W,x+o],cut(z0-FR,z1+FR,3),y,[3,1]);sheet([x-W,x+W],[z0-FR,z0],y,[3,1]);sheet([x-W,x+W],[z1,z1+FR],y,[3,1]);
 const zs=cut(z0,z1,2.5);for(let i=0;i+1<zs.length;i++){if(late8())yield;const a=zs[i],b=zs[i+1];for(const d of[-1,1]){if(late8())yield;const e=x+d*W;quad([[e,y,a],[e,y,b],[e,UP,b],[e,UP,a]],[-d,0,0],[[3,.5],[3,.5],[3,2.7],[3,2.7]]);}sheet([x-W,x-.30,x,x+.30,x+W],[a+(i? .006:0),(a+b)/2,b-.006],UP,v=>[2,1-.40*Math.pow(abs(v-x)/W,2)]);if(i)sheet([x-W,x+W],[a-.006,a+.006],UP,[2,.45]);}
 for(let z=z0+.62;z<z1-.3;z+=1.25){if(late8())yield;for(const d of[-1,1]){if(late8())yield;const e=z+d*.007;quad([[x-W,T+.02,e],[x+W,T+.02,e],[x+W,T+.21,e],[x-W,T+.21,e]],[0,0,d],[[3,.75],[3,.75],[3,2.5],[3,2.5]]);}sheet([x-W,x+W],[z-.007,z+.007],T+.02,[3,.35]);}
 for(const[z,d]of[[z0,1],[z1,-1]]){if(late8())yield;quad([[x-W,y,z],[x+W,y,z],[x+W,UP,z],[x-W,UP,z]],[0,0,d],[[3,.5],[3,.5],[3,2.7],[3,2.7]]);}}if(late())yield;
 const near_=(x,z)=>[1,strips.reduce((m,s)=>{const d=max(0,abs(x-s)-W,A-z,z-end(s));return max(m,Math.exp(-d/.22));},0)];if(late())yield;
 const H=4.24;if(late())yield;const HA=5.76;if(late())yield;const HB=14.24;if(late())yield;const xs=[-XW,...strips.flatMap(x=>[x-W,x+W]),XW];if(late())yield;for(let i=0;i+1<xs.length;i++){if(late())yield;const a=xs[i],b=xs[i+1],light=i%2;const bands=light?[[Z0,A],[end((a+b)/2),Z1]]:[[Z0,Z1]];for(const[z0,z1]of bands){if(late8())yield;const cx=[a,...(light?[]:[a+.16,a+.5,b-.5,b-.16]),...[-H,H].filter(v=>v>a&&v<b),b].sort((p,q)=>p-q);for(let c=0;c+1<cx.length;c++){if(late8())yield;const m=(cx[c]+cx[c+1])/2,zz=abs(m)<H?[[z0,min(z1,HA)],[max(z0,HB),z1]]:[[z0,z1]];for(const[u,v]of zz){if(late8())yield;if(v>u+.01)sheet(cut(cx[c],cx[c+1],1.5),cut(u,v,1.6),T,near_);}}}}if(late())yield;
 for(const[x0,x1,z0,z1]of[[-XW,XW,Z0,HA],[-XW,XW,HB,Z1],[-XW,-H,HA,HB],[H,XW,HA,HB]]){if(late())yield;sheet([x0,x1],[z0,z1],T+.32,[1,-1]);}if(late())yield;
 for(const[x0,x1,z0,z1]of[[-H-.014,-4,HA-.014,HB+.014],[4,H+.014,HA-.014,HB+.014],[-4,4,HA-.014,6],[-4,4,14,HB+.014]]){if(late())yield;sheet([x0,x1],cut(z0,z1,3),T-.012,[3,1]);}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));if(late())yield;g.setAttribute('aUv',new THREE.Float32BufferAttribute(k,2));if(late())yield;g.setIndex(ix);if(late())yield;return g;});if(late())yield;const cg=(yield*ceilOf.bits());if(late())yield;
 const target=(w,h,o)=>new THREE.WebGLRenderTarget(w,h,Object.assign({minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,depthBuffer:false,anisotropy:4},o));if(late())yield;const rtW=target(512,1024,{wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,anisotropy:8});if(late())yield;
 const ceiling=add(cg,FX.solid(set,{geo:cg,col:'#ffffff',uv:true,side:THREE.DoubleSide,uniforms:Object.assign({},U,{uWood:own(rtW.texture)}),head:HEAD+`varying vec3 vLit, vShe; varying float vWood;\n#ifdef attribute\n${PIC0}\n#endif\n`,fhead:'uniform sampler2D uWood;',move:'if (aUv.y < -0.5 && uMouth > 1.001) p = vec3(0.0, 6.9, -14.2); hRoof(p); vMet = p; vNo = n; vUv = vec2(p.x, p.z * 0.25);',last:`${TOEYE} { vec2 q = vMet.xz; vec4 l = hLm((vec2(160.5, 0.5) + clamp((q + vec2(16.0, 14.0)) / 32.0, 0.0, 1.0) * 95.0) / 256.0); vec3 e = hLit(l), D = normalize(vMet - vEye); float k = aUv.x, out_ = smoothstep(0.0, 1.5, max(abs(q.x), abs(q.y - 2.0)) - 16.0), F = 1.0 - abs(D.y); F *= F; F *= F * (1.0 - abs(D.y)); vWood = k > 0.5 && k < 1.5 ? 1.0 : 0.0; vShe = vec3(0.0);
vLit = k < 0.5 ? 0.80 * e : k < 1.5 ? e * 1.05 * (1.0 - 0.35 * out_) + vec3(1.0, 0.985, 0.955) * (0.42 * max(aUv.y, 0.0) * uDim.z) + 0.05 * H_COOL * uDim.z + H_WARM * (0.16 * out_ * uDim.x) : k < 2.5 ? vec3(1.0, 0.985, 0.955) * ((2.7 - 1.2 * uStep) * aUv.y * uDim.z) + e * 0.12 : k < 3.5 ? e * 0.80 + H_COOL * (0.16 * aUv.y * uDim.z) : e * 0.05; if (vWood > 0.5) vShe = vec3(0.44, 0.385, 0.32) * (0.42 * F * smoothstep(0.1, 0.6, abs(D.z)) * (uDim.x * 0.8 + 0.05)); }`,
 body:'vec3 w = texture2D(uWood, vUv, 4.0 * uStep).rgb, k = fxFin((vLit * mix(vec3(1.0), w * w, vWood) + vShe) * uBack) + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0 * uFin; gl_FragColor = vec4(k, 1.0) * uMelt; return;'}),4);if(late())yield;
 const pick=(g,ks)=>{const k=g.attributes.aCol.array,I=g.index.array,o=[];for(let i=0;i<I.length;i+=3)if(ks.includes(Math.round(k[4*I[i]+3]/20)))o.push(I[i],I[i+1],I[i+2]);const q=new THREE.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(o);q.userData=g.userData;return q;};if(late())yield;
 const DR=.345;if(late())yield;
 const FIGS=`

float hSil(int w, vec2 q, float a, float lod) {
if (abs(q.x) > 0.48 || q.y < 0.0 || q.y > 1.96) return 0.0; float i = floor(a), v = (float(w) + 1.0 - 0.5 * q.y) * 0.5; return mix(textureLod(uSils, vec2(fract((i + 0.5 + q.x) / 32.0), v), lod).r, textureLod(uSils, vec2(fract((i + 1.5 + q.x) / 32.0), v), lod).r, a - i); }
vec3 hIn(vec3 p, int i) { p.x -= i == 0 ? uPair.x : uPair.y; p.y -= uUp; float a = radians(i == 0 ? uTurn.x : uTurn.y), c = cos(a), s = sin(a); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }
float hSide32(vec2 s, int i) { return mod((atan(s.x, s.y) - radians(i == 0 ? uTurn.x : uTurn.y)) * 5.0929582, 32.0); }
vec2 hFigure(vec3 p, vec3 R, float blur) {
vec2 best = vec2(0.0, 1e3), s = normalize(R.xz); float hz = max(length(R.xz), 1e-4); for (int i = 0; i < 2; i++) { vec3 o = p - vec3(i == 0 ? uPair.x : uPair.y, uUp, 0.0); float u = o.x * s.y - o.z * s.x, t = -dot(o.xz, s) / hz, e = abs(u); if (e > 0.75 || t < -0.5) continue; float b = blur * max(t, 0.0) + 0.004, a = t < 0.0 ? 0.0 : uFigs * hSil(i, vec2(u, o.y + R.y * t), hSide32(s, i), max(log2(b * 120.0), 0.0));
float half_ = sqrt(max(${fx(DR*DR)} - u * u, 0.0)) / hz, y0 = o.y + R.y * (t - half_), pl = smoothstep(-b, b, ${fx(DR)} - e) * smoothstep(b, -b, y0) * smoothstep(-0.01, 0.01, t - half_); a = max(a, pl); if (a > best.x) best = vec2(a, max(t - 0.1, 0.02)); } return best; }
float hPosts(vec3 p) { p = hBoardOf(p, 1.0); float s = 1.0; for (int i = 0; i < 2; i++) { vec2 g = abs(p.xz - vec2(${fx(BD[0])} + (i == 0 ? -1.0 : 1.0) * ${fx(BD[3]/2+.03)}, ${fx(BD[2])})) - vec2(0.08, 0.26); s *= 1.0 - 0.45 * exp(-length(max(g, 0.0)) / 0.05); } return s; }
float hFeet(vec3 p) {
float r = 9.0; for (int i = 0; i < 8; i++) r = min(r, distance(p.xz, vec2(i < 4 ? -8.0 : 8.0, -10.0 + 8.0 * float(i < 4 ? i : i - 4)))); r = max(r - 0.15, 0.0); vec2 e = max(abs(p.xz - vec2(15.7, -5.0)) - vec2(0.32, 3.0), 0.0); return (1.0 - 0.55 * exp(-r / 0.05) - 0.20 * exp(-r / 0.30)) * (1.0 - 0.40 * exp(-length(e) / 0.09) - 0.22 * exp(-length(e) / 0.55)); }
float hPool(vec3 p) { float s = 0.0; for (int i = 0; i < 2; i++) { float r = max(length(p.xz - vec2(i == 0 ? uPair.x : uPair.y, 0.0)) - ${fx(DR-.01)}, 0.0); s += 0.52 * exp(-r / 0.045) + 0.15 * exp(-r / 0.36); } return s; }
float hShade(vec3 p) {
float s = 1.0; for (int i = 0; i < 2; i++) { vec3 o = hIn(p, i); float r = length(o.xz), h = uUp; float k = smoothstep(0.08, 0.40, h); s *= 1.0 - mix(0.82, 0.30, k) * exp(-max(r - ${fx(DR-.01)}, 0.0) / (0.012 + 0.05 * h)) * step(${fx(DR-.05)}, r) - mix(0.20, 0.34, k) * exp(-max(r - ${fx(DR)}, 0.0) / (0.10 + 0.30 * min(h, 1.2))) - 0.10 * uFigs * exp(-r * r / 1.6); s *= 1.0 - 0.95 * step(r, ${fx(DR-.04)}); } return s; }
`;if(late())yield;
 const flat=(x0,x1,z0,z1,y)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x0,y,z1,x1,y,z1,x1,y,z0,x0,y,z0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);return g;};if(late())yield;
 const STAND=new THREE.Vector2(1,1);if(late())yield;
 const drum=(S,fl)=>{const p=[],n=[],k=[],ix=[];[-.55,.55].forEach((x0,w)=>{const prof=[[-.035,0,1,0,0],[-.035,.012,1,0,0],[-.013,.012,0,-1,1],[-.013,.02,1,0,1],[-.013,1,1,0,1],[-.035,1,1,0,2],[-.035,1.008,1,0,2],[-.0035,1.008,0,-1,3],[0,1.0115,1,0,3],[0,1.0475,.93,.37,3],[-.0042,1.0564,.62,.78,3],[-.013,1.06,0,1,3],[-DR,1.06,0,1,3]].map(q=>[DR+q[0],...q.slice(1)]);const b=p.length/3;prof.forEach(([r,y,nr,ny,kind])=>{for(let i=0;i<=S;i++){const a=i/S*2*PI;p.push(x0+r*sin(a),y,r*cos(a));n.push(nr*sin(a),ny,nr*cos(a));k.push(w,kind);}});const R=S+1;for(const j of fl?[0,2,5,7,8,9,10,11]:[0,2,3,5,7,8,9,10,11])for(let i=0;i<S;i++){const q=b+j*R+i;if(j!==11)ix.push(q,q+1,q+R+1);if(j===11)ix.push(q,q+1,q+R);else ix.push(q,q+R+1,q+R);}if(fl){const c=p.length/3,C=38,W=[0,.28,.72,1],D=[0,.7,.7,0];for(let i=0;i<C;i++)for(let m=0;m<3;m++)for(const[t,y]of[[m,.02],[m+1,.02],[m+1,1],[m,1]]){const a=(i+W[t])/C*2*PI,r=DR-.013-.010*D[t],l=a+(W[t]<.5?1:-1)*.5*(D[t]? .35:1);p.push(x0+r*sin(a),y,r*cos(a));n.push(sin(l),0,cos(l));k.push(w,10+D[t]);}for(let q=c;q<p.length/3;q+=4)ix.push(q,q+1,q+2,q,q+2,q+3);}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aUv',new THREE.Float32BufferAttribute(k,2));g.setIndex(ix);return g;};if(late())yield;const pg=drum(72);if(late())yield;
 const PR=M.probe[0][0];if(late())yield;const amb=`(${[0,1,2,3,4,5].map(i=>`hLit(vec4(${PR[i].map(fx).join(', ')})) * max(${['N.x','-N.x','N.y','-N.y','N.z','-N.z'][i]}, 0.0) * abs(${['N.x','N.x','N.y','N.y','N.z','N.z'][i]})`).join(' + ')})`;if(late())yield;
 const PLMOVE='vPl = aUv; p.x += aUv.x < 0.5 ? uPair.x + 0.55 : uPair.y - 0.55; { float y = p.y, up = uUp; p.y = y >= 0.999 ? up + y - 1.06 : y > 0.5 ? max(up - 0.06, 0.012) : min(y, max(up - 0.06, 0.012)); } vMet = p; vNo = n;';if(late())yield;const OWNS='float hOwn(vec3 q) { vec2 f = hFigure(q, H_SUN, 0.010); return f.x * smoothstep(0.0, 0.16, f.y); }\n';if(late())yield;
 const nearOf=inSlices(function*(){
 const quads=()=>{const p=[],n=[],u=[],c=[],ix=[];return{p,n,u,c,ix,
 quad(P,N,UV,C=[[1,1,1,0]]){const b=p.length/3;P.forEach((v,i)=>{p.push(...v);n.push(...N);const q=UV?UV[i]:[0,0];u.push(...q);c.push(...(C[i]||C[0]));});ix.push(b,b+1,b+2,b,b+2,b+3);},
 sheet(R,S,at){const b=p.length/3;for(let j=0;j<=R;j++)for(let i=0;i<=S;i++){const q=at(i/S,j/R,i,j);p.push(...q.p);n.push(...(q.n||[0,1,0]));u.push(...q.u);c.push(...(q.c||[1,1,1,0]));if(i<S&&j<R){const a=b+j*(S+1)+i;ix.push(a,a+1,a+S+2,a,a+S+2,a+S+1);}}},
 done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aUv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('aX',new THREE.Float32BufferAttribute(c,4));g.setIndex(ix);return g;}};};if(late())yield;
 const END='{ vec3 k = fxFin(c * uBack) + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0 * uFin; gl_FragColor = vec4(k, 1.0) * uMelt; return; }';if(late())yield;const VS='\n#ifdef attribute\n';if(late())yield;const VE='\n#endif\n';if(late())yield;const COL='attribute vec4 aX;';if(late())yield;
 const mat=(g,o)=>FX.solid(set,Object.assign({geo:g,col:'#ffffff',uv:true},o,{uniforms:Object.assign({},U,o.uniforms),body:'{ '+o.body+' }'}));if(late())yield;const put=(g,m,order,name)=>{const e=add(g,m,order);e.name='hall-'+name;return e;};if(late())yield;
 const laid=m=>{for(const[k,v]of[['transparent',true],['blending',THREE.CustomBlending],['blendSrc',THREE.OneFactor],['blendDst',THREE.OneMinusSrcAlphaFactor],['blendSrcAlpha',THREE.OneFactor],['blendDstAlpha',THREE.OneMinusSrcAlphaFactor],['depthWrite',false]])Object.defineProperty(m,k,{configurable:true,enumerable:true,get:()=>v,set(){}});return m;};if(late())yield;
 const BAKE=HEAD.replace(/float hWin\(\)[^\n]*\n/,'').replace(/(flat )?varying [^;]*;/g,'')+PIC0+FIGS+`
varying vec2 vQ; uniform float uWhat;
float chipT(vec2 q, float s, float n) { q /= s; vec2 i = mod(floor(q), n), f = fract(q) - 0.5; float h = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453), g = fract(h * 57.31), a = h * 40.0, c = cos(a), k = sin(a), r = 0.16 + 0.20 * g; f = mat2(c, k, -k, c) * (f - 0.12 * vec2(c, k)); return (fract(h * 91.7) > 0.5 ? 0.085 : -0.11) * smoothstep(r + 0.08, r - 0.08, length(f * vec2(1.0, 1.3 + 0.8 * g)) + 0.05 * sin(a + 5.0 * f.x / 0.3)); }
float along(vec2 p, float n) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec2 a = i, b = i + 1.0; a.y = mod(a.y, n); b.y = mod(b.y, n); vec4 h = fract(sin(vec4(dot(a, vec2(12.9898, 78.233)), dot(vec2(b.x, a.y), vec2(12.9898, 78.233)), dot(vec2(a.x, b.y), vec2(12.9898, 78.233)), dot(b, vec2(12.9898, 78.233)))) * 43758.5453); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
vec3 oak(vec2 u) { u.x *= 8.0; float b = floor(u.x), f = u.x - b, r = fract(sin(b * 91.17 + 4.1) * 43758.5453), t = fract(r * 47.3), y = fract(u.y + r), piece = step(0.55 + 0.2 * t, y); t = fract(t + 0.37 * piece); float bend = along(vec2(f * 1.7 + b * 7.0, u.y * 3.0), 3.0) * 2.0, wide = along(vec2(f * 5.0 + bend + b * 13.0, u.y * 4.0), 4.0), line = along(vec2(f * 26.0 + bend * 6.0 + b * 41.0, u.y * 12.0), 12.0), pore = along(vec2(f * 60.0 + b * 77.0, u.y * 48.0), 48.0);
vec3 c = mix(vec3(0.55, 0.408, 0.272), vec3(0.43, 0.295, 0.182), 0.30 * wide + 0.42 * line * line + 0.10 * pore) * (0.90 + 0.20 * t); float e = min(f, 1.0 - f), j = min(min(y, 1.0 - y), abs(y - 0.55 - 0.2 * fract(r * 47.3))); return c * mix(0.20, 1.0, smoothstep(0.026, 0.046, e)) * mix(0.35, 1.0, smoothstep(0.0004, 0.0014, j)); }
void main() {
if (uWhat > 1.5 && uWhat < 2.5) { gl_FragColor = vec4(sqrt(oak(vQ)), 1.0); return; }
if (uWhat > 0.5 && uWhat < 1.5) { vec2 q = vQ * 1.56; float g = max(chipT(q, 0.026, 60.0), chipT(q + 3.744, 0.015, 104.0)) + min(chipT(q + 9.1, 0.026, 60.0), chipT(q + 5.304, 0.012, 130.0)); gl_FragColor = vec4(vec3(0.5 + 2.0 * g), 1.0); return; }
vec2 q = vQ * vec2(1280.0, 1536.0); if (q.y > 1282.0) { gl_FragColor = vec4(sqrt(hSunny(vec3(15.98, (q.y - 1284.0) / 32.0, q.x / 32.0 - 18.0), 0.02) / 1.25), 1.0, 0.0, 1.0); return; }
vec3 p = vec3(q.x / 32.0 - 20.0, 0.0, min(q.y, 1280.0) / 32.0 - 18.0); float sun = hSunAll(p, 0.0), o = 1.0;
{ vec2 u = (p.xz - vec2(${fx(M.patch[0])}, ${fx(M.patch[2])})) / vec2(${fx(M.patch[1]-M.patch[0])}, ${fx(M.patch[3]-M.patch[2])}); if (max(abs(u.x - 0.5), abs(u.y - 0.5)) < 0.495) { vec4 r = ${rect(BT.patch)}; vec3 k = textureLod(uBits, r.xy + u * r.zw, 0.0).rgb; vec2 e = smoothstep(0.5, 0.46, abs(u - 0.5)); sun *= mix(1.0, k.r, e.x * e.y); o *= mix(1.0, k.g, e.x * e.y); } }
o *= hPosts(p) * (0.965 + 0.05 * hNo(p.xz * 1.7) + 0.02 * hNo(p.xz * 9.0)) * hFeet(p) * (0.935 + 0.095 * fract(sin(dot(floor(vec2(p.x, p.z + 1.0) * 0.5), vec2(127.1, 311.7))) * 43758.5453));
gl_FragColor = vec4(sqrt(sun / 1.25), o / 1.05, 0.0, 1.0); }`;if(late())yield;
 const rtF=target(1280,1536,{format:THREE.RGFormat});if(late())yield;const rtG=target(1024,1024,{format:THREE.RedFormat,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping});if(late())yield;
 const room=new THREE.WebGLCubeRenderTarget(384,{type:THREE.HalfFloatType,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true});if(late())yield;const eye6=new THREE.CubeCamera(.1,400,room);if(late())yield;const HC=[0,1.1,1];if(late())yield;
 const once=(yield*(function*(){
 const m=new THREE.ShaderMaterial({name:'hall-once',uniforms:Object.assign({uT:own(0),uWhat:own(0)},U,{uMove:own(moved(HALL.aside))}),depthTest:false,depthWrite:false,blending:THREE.NoBlending,toneMapped:false,vertexShader:'varying vec2 vQ; void main() { vQ = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',fragmentShader:'uniform highp float uT;\n'+BAKE});if(late())yield;
 const sc=new THREE.Scene();if(late())yield;const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),(late()?(yield):0,m));if(late())yield;q.frustumCulled=false;if(late())yield;sc.add(q);if(late())yield;const jobs=[];if(late())yield;yield*inTurn([[rtW,2,4],[rtG,1,4],[rtF,0,24]],function*([rt,k,n]){for(let i=0;i<n;i++){if(late8())yield;jobs.push([rt,k,i,n]);}});return{m,sc,q,cam:new THREE.Camera(),jobs,at:0};
 })());if(late())yield;const painted=()=>once.at>=once.jobs.length;if(late())yield;
 function paint(r){
 if(!MODELS.ask(once.q,once.m))return false;const[rt,k,i,n]=once.jobs[once.at++],h=rt.height/n,was=r.getRenderTarget(),xr=r.xr.enabled,ac=r.autoClear;r.xr.enabled=false;r.autoClear=false;once.m.uniforms.uWhat.value=k;rt.scissorTest=true;rt.scissor.set(0,i*h,rt.width,h);rt.texture.generateMipmaps=i===n-1;
 try{r.setRenderTarget(rt);r.render(once.sc,once.cam);}finally{r.setRenderTarget(was);r.xr.enabled=xr;r.autoClear=ac;}return true;
 }
 const TINT=`vec3 hSee(vec3 c) { c = c * 0.925 + vec3(0.075 * 0.42) * uDim.z / 0.405; return hTint(c, vAway.x) * hGlow(vAway.y); }\n`;if(late())yield;const AWAY='vAway = vec2(clamp(abs(vEye.x + (vMet.x - vEye.x) * (vEye.z + 14.0) / max(vEye.z - vMet.z, 0.1)) / 16.0, 0.0, 1.0), normalize(vMet - vEye).y);';if(late())yield;
 const tg=pick(hg,[0,1,2,3,4,5]);if(late())yield;const things=put(tg,mat(hg,{uniforms:{uOnce:own(rtF.texture)},head:HEAD+`varying vec3 vLit; flat varying float vKind;${VS}${PIC0} uniform float uBare;${VE}`,fhead:'uniform sampler2D uOnce;'+PIC0+FLAPS,move:'vKind = floor(aCol.a * 12.75 + 0.5); if (vKind > 0.5 && vKind < 1.5 || vKind > 2.5 && vKind < 3.5) { p = uBare > 0.5 ? vec3(0.0, -9.0, 0.0) : hBoardAt(p, 1.0); n = hBoardAt(n, 0.0); } vMet = p; vNo = n; p.y = hSet(p.y, vKind > 0.5 && vKind < 1.5 || vKind > 2.5 && vKind < 3.5 ? hBoardAt(vec3('+fx(BD[0])+', 0.0, '+fx(BD[2])+'), 1.0).xz : p.xz);',
 last:`${TOEYE} { vec3 D = normalize(vMet - vEye), N = vNo; vec4 lamp = aBake * aBake * ${M.scale.toFixed(3)}; vec3 e = hLit(lamp); vLit = vec3(0.0); if (vKind < 4.5) { float s = uDim.x > 0.001 ? max(dot(N, H_SUN), 0.0) : 0.0; if (s > 0.0) s *= hSunny(vMet + N * 0.02, 0.0); e += H_WARM * (1.25 * s * uDim.x); vLit = vKind > 0.5 && vKind < 1.5 ? e : aCol.rgb * e; if (vKind < 0.5 || vKind > 1.5) { float F = pow(1.0 - max(dot(N, -D), 0.0), 5.0); vLit += e * (0.03 + 0.22 * F) * (vKind > 1.5 ? 1.0 : 0.6); } } }`,
 body:`vec3 c = vLit; if (vKind > 4.5) {
float a = vMet.z, px = max(fwidth(a) + fwidth(vMet.y), 1e-4), j = max(hLine(mod(a + 1.0, 2.0) - 1.0, 0.014, px), hLine(vMet.y - 2.72, 0.014, px)), k = floor((a + 32.0) * 0.5) + 17.0 * step(2.72, vMet.y); vec4 lamp = texture2D(uLight, vUv); c = hLit(lamp * lamp * H_S); float s = texture2D(uOnce, vec2((a + 18.0) / 40.0, (1284.0 + vMet.y * 32.0) / 1536.0)).r; c += H_WARM * (1.25 * 1.25 * 0.72027 * uDim.x) * (s * s);
c *= vCol.rgb * (0.985 + 0.03 * fract(sin(k * 12.9898) * 43758.5453)) * (1.0 - 0.62 * (1.0 - 0.7 * uStep) * j); { float t = 6.9 - vMet.y, d = -8.0 - a, u = d / 0.66932, w = 0.02 + 0.03 * max(d, 0.0); c += vCol.rgb * vec3(1.0, 0.955, 0.88) * (0.80 * uDim.z * exp(-t / 1.0) * smoothstep(0.03, 0.07, t)); c *= mix(0.10, 1.0, smoothstep(0.035 - px, 0.035 + px, t));
vec2 e = max(abs(vec2(a + 5.0, vMet.y - 1.3)) - vec2(3.0, 1.42), 0.0); c *= 1.0 - 0.30 * exp(-length(e) / 0.10) - 0.16 * exp(-length(e) / 0.45); if (s > 0.01 && d > -0.02) c -= vCol.rgb * H_WARM * (1.25 * 1.25 * 0.72027 * uDim.x) * (s * s) * (smoothstep(0.576 + w, 0.576 - w, d) * smoothstep(2.72 + w, 2.72 - w, vMet.y + 0.18224 * u)); }
float g = smoothstep(px, -px, vMet.y - 0.045); c = mix(c * (1.0 - 0.10 * exp(-vMet.y * 14.0) * (1.0 - uDim.w)), c * 0.16 + H_NIGHT * 1.1 * uDim.w, g); }
else if (vKind > 3.5) { float px = max(length(fwidth(vMet)), 1e-4), rib = abs(fract(vUv.x * 1.4 / 0.028) - 0.5) * 2.0; c *= 1.0 - (0.30 * smoothstep(0.55, 1.0, rib) - 0.10 * smoothstep(0.45, 0.0, rib)) * smoothstep(0.012, 0.003, px); c *= 1.0 - 0.7 * hLine((vUv.y - 0.5) * 0.6, 0.006, px); }
else if (vKind > 0.5 && vKind < 1.5) { vec3 t = hBoard(vec2(vUv.x * 1024.0, (1.0 - vUv.y) * ${fx(BH)})); t = mix(t, min(t, vec3(0.17)), smoothstep(0.0, 0.25, uStep)); c = t * t * (0.30 + 0.55 * vLit) * (1.0 - 0.45 * uDark); float F = 1.0 - max(dot(vNo, normalize(vEye - vMet)), 0.0); F *= F;  c += vLit * (0.004 + 0.026 * F * F); }
${END}`}),2,'things');if(late())yield;
 const COLS=[-8,8].flatMap(x=>[-10,-2,6,14].map(z=>[x,z]));if(late())yield;
 const fitOf=inSlices(function*(){
 const q=quads();if(late())yield;const W=(z,y)=>[z,y*.25];if(late())yield;const box=(x0,x1,y0,y1,z0,z1,k,f,m=0,o=0)=>{const K=[[k,o,0,0]];
 if(f.includes('x'))q.quad([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],m?[[y0,z0/4],[y0,z1/4],[y1,z1/4],[y1,z0/4]]:[W(z0,y0),W(z1,y0),W(z1,y1),W(z0,y1)],K);
 if(f.includes('X'))q.quad([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],m?[[y0,z1/4],[y0,z0/4],[y1,z0/4],[y1,z1/4]]:[W(z1,y0),W(z0,y0),W(z0,y1),W(z1,y1)],K);
 if(f.includes('z'))q.quad([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1],[W(x1,y0),W(x0,y0),W(x0,y1),W(x1,y1)],K);if(f.includes('Z'))q.quad([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],[W(x0,y0),W(x1,y0),W(x1,y1),W(x0,y1)],K);
 if(f.includes('Y'))q.quad([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],[[x0,z1/4],[x1,z1/4],[x1,z0/4],[x0,z0/4]],K);if(f.includes('y'))q.quad([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0],[[x0,z0/4],[x1,z0/4],[x1,z1/4],[x0,z1/4]],K);};if(late())yield;
 for(const[x,z]of COLS){if(late())yield;const ring=(r,r2,y0,y1,R,k)=>q.sheet(R,24,(u,v)=>{const a=-u*2*PI,y=y0+(y1-y0)*v;return{p:[x+(r+(r2-r)*v)*sin(a),y,z+(r+(r2-r)*v)*cos(a)],n:[sin(a),0,cos(a)],u:[0,0],c:[k,0,0,0]};});ring(.142,.142,0,.022,1,2);ring(.142,.15,.022,.0221,1,0);ring(.15,.15,.0221,6.80,10,0);ring(.15,.13,6.80,6.801,1,0);ring(.13,.13,6.80,6.9,1,2);}if(late())yield;
 box(-15.86,15.98,6.58,6.86,-14,-13.80,0,'Zy');if(late())yield;box(-15.86,15.98,6.86,6.90,-14,-13.86,2,'Z');if(late())yield;box(-16,-15.82,6.58,6.86,-14,10,0,'Xy');if(late())yield;box(-16,-15.88,6.86,6.90,-14,10,2,'X');if(late())yield;box(-16,-15.82,6.58,6.86,10,18,0,'Xy');if(late())yield;box(15.82,16,6.58,6.86,10.0,18,0,'xyz');if(late())yield;box(-15.86,15.86,6.58,6.86,17.80,18,0,'zy');if(late())yield;
 {const a=-8;if(late())yield;const b=-2;if(late())yield;const h=2.72;if(late())yield;const f=.10;if(late())yield;const x=15.38;if(late())yield;box(x,16,0,h,a,a+f,1,'xzZ');if(late())yield;box(x,16,0,h,b-f,b,1,'xzZ');if(late())yield;box(x,16,h-f,h,a+f,b-f,1,'xyY',1);if(late())yield;box(x,16,0,f,a+f,b-f,1,'xY',1);if(late())yield;box(15.90,16,f,h-f,a+f,b-f,1,'x');if(late())yield;box(x+.10,15.90,f+.24,.44,a+f,b-f,1,'xy',1);if(late())yield;
 for(let i=0;i<3;i++){if(late())yield;const z=a+f+.012+1.9333*i;box(x+.08,15.88,.44,.53,z,z+1.91,3,'xYzZ');}if(late())yield;box(15.44,15.50,h-f-.012,h-f,a+f+.05,b-f-.05,4,'y');}if(late())yield;
 for(const a of[-12,4]){if(late())yield;const b=a+2,h=2.72,m=a+1;box(15.955,16,.012,h-.03,a+.035,m-.004,1,'x');box(15.955,16,.012,h-.03,m+.004,b-.035,1,'x');box(15.935,16,0,h,a-.004,a+.03,2,'xzZ');box(15.935,16,0,h,b-.03,b+.004,2,'xzZ');box(15.935,16,h-.03,h+.004,a+.03,b-.03,2,'xyY');box(15.965,16,0,h,m-.005,m+.005,2,'x');for(const s of[-1,1]){if(late8())yield;const z=m+s*.09;box(15.885,15.91,.80,1.80,z-.012,z+.012,5,'xXzZyY');for(const y of[.90,1.68]){if(late8())yield;box(15.91,15.955,y,y+.02,z-.008,z+.008,5,'zZyY');}}}if(late())yield;
 return q.done();});if(late())yield;
 const wallUv=(yield*(function*(){const g=hg.attributes;if(late())yield;const P=g.position.array;if(late())yield;const C=g.aCol.array;if(late())yield;const T_=g.aUv.array;if(late())yield;const[lo,sz]=hg.userData.box;if(late())yield;let u0=1;if(late())yield;let u1=0;if(late())yield;let v0=0;if(late())yield;let v1=0;if(late())yield;for(let i=0;i<C.length/4;i++){if(late())yield;if(Math.round(C[4*i+3]/20)===5){const x=lo[0]+sz[0]*P[3*i]/65535,y=lo[1]+sz[1]*P[3*i+1]/65535,z=lo[2]+sz[2]*P[3*i+2]/65535,u=T_[2*i]/65535,v=T_[2*i+1]/65535;if(abs(x-16)>.01)continue;if(z<-13.9)u0=u;else if(z>9.9)u1=u;if(y<.1)v0=v;else v1=v;}}if(late())yield;return[u0,v0,(u1-u0)/24,(v1-v0)/6.9];})());if(late())yield;
 const ig=(yield*fitOf.bits());if(late())yield;const fit=put(ig,mat(ig,{uniforms:{uOnce:own(rtF.texture),uWood:own(rtW.texture),uRoom:own(room.texture)},head:HEAD+`varying vec3 vLit; flat varying float vK;`+VS+COL+PIC0+VE,fhead:'uniform sampler2D uOnce, uWood; uniform samplerCube uRoom; uniform float uSeen;'+PIC0,move:'vMet = p; vNo = n; vK = aX.x; p.y = hSet(p.y, p.xz);',
 last:`${TOEYE} { vec3 N = vNo; float y = clamp(vMet.y / 6.9, 0.0, 1.0); vec2 q = clamp((vMet.xz + vec2(16.0, 14.0)) / 32.0, 0.0, 1.0); vLit = vec3(0.0); if (vK < 0.5) { vec3 e = hLit(mix(hLm((q * 159.0 + 0.5) / 256.0) * 0.92, hLm((vec2(160.5, 0.5) + q * 95.0) / 256.0), y)); float s = uDim.x > 0.001 ? max(dot(N, H_SUN), 0.0) : 0.0; if (s > 0.0) s *= hSunny(vMet + N * 0.02, 0.05); vLit = vec3(0.83, 0.80, 0.755) * (e * (0.74 + 0.34 * max(-N.z, 0.0) + 0.12 * max(N.z, 0.0) - 0.16 * max(N.x, 0.0) - 0.25 * max(-N.y, 0.0)) * (1.0 - 0.30 * exp(-vMet.y / 0.12)) + H_WARM * (1.25 * s * uDim.x)); } }`,
 body:`vec3 N = vNo, D = normalize(vMet - vEye), c, a; float px = max(length(fwidth(vMet)), 1e-4);
if (vK < 0.5) { vec3 R = reflect(D, N); float f = 1.0 - max(-dot(N, D), 0.0); f *= f; f *= f; c = vLit * (1.0 - 0.5 * f) + textureLod(uRoom, R, 4.0).rgb * uSeen * (0.025 + 0.32 * f); }
else { float t = max(15.98 - vMet.x, 0.0) / 0.72027, o = 1.0; vec2 q = vec2(vMet.z - 0.66932 * t, vMet.y - 0.18224 * t); float s = texture2D(uOnce, vec2((q.x + 18.0) / 40.0, (1284.0 + max(q.y, 0.0) * 32.0) / 1536.0)).r; s *= s * 1.25 * max(dot(N, H_SUN), 0.0) * step(0.0, q.y); vec4 l = texture2D(uLight, vec2(${wallUv[0].toFixed(6)}, ${wallUv[1].toFixed(6)}) + vec2(${wallUv[2].toFixed(7)}, ${wallUv[3].toFixed(7)}) * vec2(vMet.z + 14.0, vMet.y)); vec3 e = hLit(l * l * H_S), g = vec3(0.0);
bool in_ = vMet.z > -7.91 && vMet.z < -2.09 && vMet.y < 2.63 && vMet.x > 15.381;
if (in_) {
float u = (vMet.x - 15.38) / 0.72027, w = 0.012 + 0.03 * u, z1 = -2.10 - vMet.z, z0 = vMet.z + 7.90, h = 2.62 - vMet.y; s *= smoothstep(-w, w, -2.10 - (vMet.z + 0.66932 * u)) * smoothstep(-w, w, 2.62 - (vMet.y + 0.18224 * u)); float d = vMet.x - 15.38, k = N.x < -0.5 ? 1.0 : 0.0;
o = (0.90 - 0.42 * d) * (1.0 - 0.42 * exp(-z0 / 0.22) * (1.0 - abs(N.z))) * (1.0 - 0.42 * exp(-z1 / 0.22) * (1.0 - abs(N.z))) * (1.0 - 0.45 * exp(-h / 0.20) * (1.0 - abs(N.y))) * (N.y > 0.5 || vMet.y > 0.531 ? 1.0 - 0.45 * exp(-max(vMet.y - 0.53, 0.0) / 0.16) * k : 0.55) * (1.0 - 0.45 * exp(-(15.90 - vMet.x) / 0.15) * (1.0 - k)); vec2 r = vec2(vMet.x - 15.47, h); float m = 1.0 / (0.05 + dot(r, r)); g = vec3(1.0, 0.74, 0.46) * (uDim.z * 0.42 * m * max(dot(N, normalize(vec3(15.47 - vMet.x, h, 0.0))), 0.0) * smoothstep(-0.2, 0.6, min(z0, z1)) * (vMet.y < 0.44 ? 0.12 : 1.0)); }
else o = N.y < -0.5 ? 0.4 : N.z < -0.5 ? 0.80 : 1.0;
vec3 R = reflect(D, N); float f = 1.0 - max(-dot(N, D), 0.0); f *= f; f *= f; a = vec3(0.045); float sh = 0.10;
if (vK < 1.5) { vec3 w = texture2D(uWood, vUv, 4.0 * uStep).rgb; a = w * w * 0.94; sh = 0.045; } else if (vK > 2.5 && vK < 3.5) { a = vec3(0.105, 0.108, 0.112) * (0.92 + 0.16 * hNo(vMet.zy * vec2(190.0, 170.0) + vMet.x * 150.0) * smoothstep(0.012, 0.004, px)); sh = 0.02; } else if (vK > 4.5) { a = vec3(0.50, 0.49, 0.47); sh = 0.30; }
c = a * (e * o + g + H_WARM * (1.25 * s * uDim.x)) + textureLod(uRoom, R, 3.5).rgb * (uSeen * o * (sh * 0.5 + (sh + 0.10) * f)); if (vK > 3.5 && vK < 4.5) c = vec3(1.9, 1.52, 1.10) * uDim.z; }
${END}`}),2,'fit');if(late())yield;
 const shellOf=inSlices(function*(){
 const p=[];if(late())yield;const n=[];if(late())yield;const u=[];if(late())yield;const c=[];if(late())yield;const ix=[];if(late())yield;const quad=(P,N,X,U)=>{const b=p.length/3;P.forEach((v,i)=>{p.push(...v);n.push(...N);u.push(...(U?U[i]:[0,0]));c.push(...(Array.isArray(X[0])?X[i]:X));});ix.push(b,b+1,b+2,b,b+2,b+3);};if(late())yield;
 const E=18.4;if(late())yield;const A=-16.4;if(late())yield;const B=20.4;if(late())yield;const R=.34;if(late())yield;const YR=7.5;if(late())yield;const SIDES=[[1,1,1,-1,1,0],[1,-1,-1,-1,0,-1],[-1,-1,-1,1,-1,0],[-1,1,1,1,0,1]];if(late())yield;
 for(const[x0,z0,x1,z1]of SIDES){if(late())yield;const o=(sx,sz)=>[sx*(E-R),YR,sz>0?B-R:A+R],i=(sx,sz)=>[sx*4.2,YR,sz>0?14.2:5.8];quad([o(x0,z0),o(x1,z1),i(x1,z1),i(x0,z0)],[0,1,0],[0,-1,0,0]);}if(late())yield;
 for(const[x0,z0,x1,z1,nx,nz]of SIDES){if(late())yield;const at=(sx,sz,o,Y,k)=>[[sx*(4.2-o),Y,sz>0?14.2-o:5.8+o],[0,0],[k,-1,0,0]],put=(q,N)=>quad(q.map(v=>v[0]),N,q.map(v=>v[2]),q.map(v=>v[1]));
 put([at(x0,z0,0,YR,1),at(x1,z1,0,YR,1),at(x1,z1,0,YR+.28,1),at(x0,z0,0,YR+.28,1)],[nx,0,nz]);put([at(x0,z0,0,YR+.28,1),at(x1,z1,0,YR+.28,1),at(x1,z1,.2,YR+.28,1),at(x0,z0,.2,YR+.28,1)],[0,1,0]);
 put([at(x1,z1,.2,YR,1),at(x0,z0,.2,YR,1),at(x0,z0,.2,YR+.28,1),at(x1,z1,.2,YR+.28,1)],[-nx,0,-nz]);{const w=(sx,sz)=>(nx?(sz>0?14:6):sx*4),e=(sx,sz,Y,k)=>{const v=at(sx,sz,.2,Y,k);v[1]=[w(sx,sz),Y];return v;};put([e(x1,z1,6.84,9),e(x0,z0,6.84,9),e(x0,z0,YR,9),e(x1,z1,YR,9)],[-nx,0,-nz]);}
 {const o=.26,y0=7.30,y1=7.345;put([at(x1,z1,o,y0,14),at(x0,z0,o,y0,14),at(x0,z0,o,y1,14),at(x1,z1,o,y1,14)],[-nx,0,-nz]);put([at(x0,z0,.2,y1,14),at(x1,z1,.2,y1,14),at(x1,z1,o,y1,14),at(x0,z0,o,y1,14)],[0,1,0]);put([at(x1,z1,.2,y0,14),at(x0,z0,.2,y0,14),at(x0,z0,o,y0,14),at(x1,z1,o,y0,14)],[0,-1,0]);}}if(late())yield;
 const bar=(x0,x1,z0,z1,y0,y1,k=[1,-1,0,0])=>{quad([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],k);quad([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0],k);quad([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],k);quad([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1],k);quad([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],k);quad([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],k);};if(late())yield;
 for(const s of[-1,1]){if(late())yield;bar(s*4.1-.08,s*4.1+.08,-3.3,5.8,YR+.17,YR+.27);for(let z=-3.1;z<5.6;z+=2.1){if(late8())yield;bar(s*4.1-.035,s*4.1+.035,z-.035,z+.035,YR,YR+.19);}bar(s*4.1-.14,s*4.1+.14,-3.46,-3.3,YR+.05,YR+.46);}if(late())yield;
 {const k=[8,0,0,0];if(late())yield;const a=4.30;if(late())yield;const z0=5.70;if(late())yield;const z1=14.30;if(late())yield;const y0=YR+.30;if(late())yield;const y1=YR+.54;if(late())yield;const w=.17;if(late())yield;bar(-a,a,z0,z0+w,y0,y1,k);if(late())yield;bar(-a,a,z1-w,z1,y0,y1,k);if(late())yield;bar(-a,-a+w,z0+w,z1-w,y0,y1,k);if(late())yield;bar(a-w,a,z0+w,z1-w,y0,y1,k);if(late())yield;for(const x of[-1.38,1.38]){if(late())yield;bar(x-.045,x+.045,z0+w,z1-w,y0+.04,y1-.03,k);}if(late())yield;for(const z of[8.62,11.38]){if(late())yield;bar(-a+w,a-w,z-.035,z+.035,y0+.05,y1-.05,k);}if(late())yield;
 quad([[-a+w,y1-.10,z1-w],[a-w,y1-.10,z1-w],[a-w,y1-.10,z0+w],[-a+w,y1-.10,z0+w]],[0,1,0],[10,0,0,0]);}if(late())yield;
 for(const[x0,z0,x1,z1,nx,nz]of SIDES){if(late())yield;const o=(sx,sz,d)=>[sx*(E-d),sz>0?B-d:A+d],at=(sx,sz,d,y)=>{const[x,z]=o(sx,sz,d);return[x,y,z];};
 quad([at(x0,z0,.02,6.9),at(x1,z1,.02,6.9),at(x1,z1,.02,7.38),at(x0,z0,.02,7.38)],[nx,0,nz],[2,-1,0,0]);quad([at(x0,z0,0,7.36),at(x1,z1,0,7.36),at(x1,z1,0,7.62),at(x0,z0,0,7.62)],[nx,0,nz],[1,-1,0,0]);quad([at(x0,z0,0,7.36),at(x0,z0,.02,7.36),at(x1,z1,.02,7.36),at(x1,z1,0,7.36)],[0,-1,0],[1,-1,0,0]);
 quad([at(x0,z0,0,7.62),at(x1,z1,0,7.62),at(x1,z1,R,7.62),at(x0,z0,R,7.62)],[0,1,0],[1,-1,0,0]);quad([at(x1,z1,R,YR),at(x0,z0,R,YR),at(x0,z0,R,7.62),at(x1,z1,R,7.62)],[-nx,0,-nz],[1,-1,0,0]);}if(late())yield;
 for(const x of[-14.6,-11.4]){if(late())yield;const X=x+1.4,z=17.4,Z=19,y=YR,Y=YR+.62,k=[1,-1,0,0];quad([[x,Y,Z],[X,Y,Z],[X,Y,z],[x,Y,z]],[0,1,0],k);quad([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],[0,0,1],k);quad([[X,y,z],[x,y,z],[x,Y,z],[X,Y,z]],[0,0,-1],k);quad([[X,y,Z],[X,y,z],[X,Y,z],[X,Y,Z]],[1,0,0],k);quad([[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]],[-1,0,0],k);}if(late())yield;
 for(let i=0;i<6;i++){if(late())yield;const z=-14+4*i;quad([[16.3,-.02,z+4],[16.3,-.02,z],[16.3,6.9,z],[16.3,6.9,z+4]],[1,0,0],[11,-1,0,0]);}if(late())yield;quad([[16.3,-.02,-14],[16,-.02,-14],[16,6.9,-14],[16.3,6.9,-14]],[0,0,-1],[11,-1,0,0]);if(late())yield;
 {const y=-.02;if(late())yield;const Xo=19;if(late())yield;const Za=-17;if(late())yield;const Zb=21;if(late())yield;const P=(x0,x1,z0,z1)=>quad([[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],[0,1,0],[12,-1,0,0]);if(late())yield;P(-Xo,Xo,18,Zb);if(late())yield;P(-Xo,Xo,Za,-14);if(late())yield;P(-Xo,-16,-14,18);if(late())yield;P(16,Xo,-14,18);if(late())yield;
 for(const[a,b,N]of[[[-Xo,Zb],[Xo,Zb],[0,0,1]],[[Xo,Zb],[Xo,Za],[1,0,0]],[[Xo,Za],[-Xo,Za],[0,0,-1]],[[-Xo,Za],[-Xo,Zb],[-1,0,0]]]){if(late())yield;quad([[a[0],-.16,a[1]],[b[0],-.16,b[1]],[b[0],y,b[1]],[a[0],y,a[1]]],N,[13,-1,0,0]);}}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));if(late())yield;g.setAttribute('aUv',new THREE.Float32BufferAttribute(u,2));if(late())yield;g.setAttribute('aX',new THREE.Float32BufferAttribute(c,4));if(late())yield;g.setIndex(ix);if(late())yield;return g;
 });if(late())yield;
 const sg=(yield*shellOf.bits());if(late())yield;const shell=put(sg,mat(sg,{uniforms:{uOnce:own(rtF.texture),uWood:own(rtW.texture)},head:HEAD+HOLE+'uniform float uSlide; flat varying vec4 vK; varying vec2 vAway;'+VS+COL+VE,fhead:'uniform sampler2D uOnce, uWood; uniform float uSheet;'+PIC0+ROOF+TINT,move:`vK = aX; if (aX.x > 7.5 && aX.x < 8.5 || aX.x > 9.5 && aX.x < 10.5) p.z -= 8.75 * uSlide; if (uFront.w > 0.5 && aX.x > 11.5 && aX.x < 13.5) p.xz = clamp(p.xz - vec2(0.0, 2.0), -max(uFront.x, 16.0), max(uFront.x, 16.0)) + vec2(0.0, 2.0); vMet = p; vNo = n; if (aX.x > 10.5 && aX.x < 11.5) p.y = hSet(p.y, vec2(16.0, 2.0)); else if (aX.x < 10.5 || aX.x > 13.5) { hRoof(p); if (aX.x < 0.5) vMet = p; }`,last:TOEYE+' '+AWAY,
 body:`vec3 N = vNo, D = normalize(vMet - vEye), c, a = vec3(0.70, 0.695, 0.68), sky = vec3(0.22, 0.28, 0.40) * (0.62 + 0.38 * N.y); float k = vK.x, px = max(length(fwidth(vMet)), 1e-4), s = max(dot(N, H_SUNO), 0.0), lamp = 0.0; vec3 add = vec3(0.0); const vec3 KEY = vec3(1.55, 1.055, 0.64); bool indoor = false;
if (s > 0.0 && (k < 11.5 || k > 13.5) && k != 2.0) s *= hRoofSun(vMet, N);
if (k < 0.5) {
vec2 e = vec2(18.06) - abs(vMet.xz - vec2(0.0, 2.0)); const vec3 H = H_HOLE; vec2 r = max(abs(vMet.xz - vec2(0.0, 0.5 * (H.y + H.z))) - vec2(H.x, 0.5 * (H.z - H.y)), 0.0); sky *= 1.0 - 0.45 * exp(-max(min(e.x, e.y), 0.0) / 0.20) - 0.40 * exp(-length(r) / 0.16);
{ vec2 q = abs(vMet.xz - vec2(0.0, 10.0 - 8.75 * uSlide)) - 4.30; float d = max(q.x, q.y); sky *= 1.0 - 0.55 * smoothstep(0.55, -0.30, d); d = min(abs(vMet.x - 4.1), abs(vMet.x + 4.1)); if (vMet.z < 5.8 && vMet.z > -3.45) sky *= 1.0 - 0.45 * smoothstep(0.26, 0.05, d); }
vec4 q = hRoofSkin(vMet.xz, px); s *= max(q.a, 0.0); sky *= 0.7 + 0.3 * q.a; a = q.rgb; }
else if (k < 1.5) {
bool kerb = max(abs(vMet.x), abs(vMet.z - 10.0)) < 4.3; float u = abs(N.x) > 0.5 ? vMet.z : vMet.x, m = hLine(mod(u, 2.0) - 1.0, 0.008, px); a = kerb ? vec3(0.170, 0.158, 0.140) : vMet.z < 5.7 && abs(vMet.x) < 5.0 && vMet.z > -4.0 ? vec3(0.42, 0.415, 0.40) : vec3(0.62, 0.605, 0.57); a *= 1.0 - 0.5 * m; if (abs(N.y) < 0.5 && vMet.y > 7.3) a *= 1.0 - 0.35 * hLine(vMet.y - 7.40, 0.02, px); if (kerb) sky = dot(sky, vec3(0.34)) * vec3(1.10, 1.0, 0.88); if (kerb && abs(N.y) < 0.5) { a *= 1.0 - 0.6 * hLine(vMet.y - 7.70, 0.012, px); sky *= 1.0 + 0.5 * smoothstep(7.5, 7.78, vMet.y); }
float f = 1.0 - max(-dot(N, D), 0.0); f *= f; add = (0.03 + 0.35 * f * f) * mix(vec3(0.62, 0.57, 0.53), vec3(0.27, 0.31, 0.38), smoothstep(0.0, 0.7, reflect(D, N).y)); }
else if (k < 2.5) {
float u = abs(N.x) > 0.5 ? vMet.z : vMet.x; vec3 w = texture2D(uWood, vec2(u * 0.55, vMet.y * 0.25), -0.5).rgb; a = w * w * 1.25; s *= 1.0 - 0.7 * smoothstep(7.27, 7.36, vMet.y); sky *= 0.9; }
else if (k < 8.5) { a = vec3(0.190, 0.180, 0.165); if (N.y < -0.5) { sky *= 0.25; lamp = 0.5; } else sky *= 1.1; float f = 1.0 - max(-dot(N, D), 0.0); f *= f; add = (0.03 + 0.35 * f * f) * mix(vec3(0.62, 0.57, 0.53), vec3(0.27, 0.31, 0.38), smoothstep(0.0, 0.7, reflect(D, N).y)); }
else if (k < 9.5) {
float y = vMet.y - 6.84, up = vMet.y - 7.345; vec3 w = texture2D(uWood, vec2(vUv.x, vUv.y * 0.25), -0.5).rgb; a = w * w * 1.1 * (1.0 - 0.5 * hLine(y - 0.01, 0.02, px)); sky *= mix(0.30, 0.95, smoothstep(0.0, 0.66, y)); lamp = mix(0.35, 0.30 * exp(-y * 2.6), smoothstep(6.7, 7.5, vEye.y));
lamp += up > 0.0 ? 1.5 * exp(-up / 0.09) : up > -0.045 ? 0.0 : 0.10 * exp((up + 0.045) / 0.1); s *= 1.0 - 0.7 * smoothstep(-0.10, -0.05, up) * step(up, 0.0); }
else if (k < 10.5) { vec3 R = reflect(D, N); float up = clamp(R.y, 0.0, 1.0), f = 0.07 + 0.80 * pow(1.0 - up, 4.0);
if (vEye.y > vMet.y) {
vec3 q = vMet; float t = (q.y - 6.86) / max(-D.y, 0.05); vec2 e = q.xz + D.xz * t; vec3 in_ = vec3(0.62, 0.555, 0.46) * 0.62; const vec3 H = H_HOLE; float over = smoothstep(H.y - 0.06, H.y + 0.06, q.z + D.z * 0.55 / max(-D.y, 0.05));
if (abs(e.x) < H.x - 0.2 && e.y > H.y + 0.2 && e.y < H.z - 0.2) { t = q.y / max(-D.y, 0.05); e = q.xz + D.xz * t; vec2 j = abs(fract(e * 0.5) - 0.5); in_ = vec3(0.40, 0.345, 0.275) * (0.55 + 0.35 * exp(-dot(e, e) * 0.02)) * (1.0 - 0.18 * max(hLine(0.5 - j.x, 0.012, px * 0.5), hLine(0.5 - j.y, 0.012, px * 0.5)));
float z = q.z / max(-D.z, 1e-3); vec3 b = q + D * z; if (D.z < -0.05 && z < t) { float w = 0.03 + px, x = abs(abs(b.x) - 0.55); in_ = mix(in_, vec3(0.66, 0.62, 0.55), smoothstep(w, -w, max(x - 0.42, abs(b.y - 0.10) - 0.10))); float him = step(0.0, b.x); vec2 g = vec2(b.x - (him * 2.0 - 1.0) * 0.55, b.y - 0.20) * mix(1.085, 1.0, him); float x2 = abs(g.x), v = w * 0.6;
float skin = min(min(length(vec2(x2 - 0.095, max(abs(g.y - 0.42) - 0.40, 0.0))) - 0.065, length(vec2(x2 - 0.235 - 0.05 * (1.35 - g.y), max(abs(g.y - 1.09) - 0.29, 0.0))) - 0.042), length((g - vec2(0.0, 1.64)) * vec2(1.25, 1.0)) - 0.12), suit = min(length(max(abs(g - vec2(0.0, 1.14)) - vec2(0.10 + 0.05 * smoothstep(1.0, 1.4, g.y), 0.25), 0.0)) - 0.06, length(max(abs(vec2(x2 - 0.095, g.y - 0.74)) - vec2(0.03, 0.14), 0.0)) - 0.06), hair = max(length((g - vec2(0.0, 1.66)) * vec2(1.2, 1.0)) - 0.13, 1.67 - g.y);
in_ = mix(in_, vec3(0.62, 0.45, 0.34), smoothstep(v, -v, skin)); in_ = mix(in_, vec3(0.085, 0.110, 0.135), smoothstep(v, -v, suit)); in_ = mix(in_, mix(vec3(0.045, 0.026, 0.018), vec3(0.26, 0.145, 0.065), him), smoothstep(v, -v, hair)); } }
else if (e.y < H.y + 0.2) in_ *= 1.25;
c = mix(vec3(0.060, 0.062, 0.040) * (0.9 + 0.2 * hNo(q.xz * 0.9)), in_ * (1.35 * uDim.z / 0.52), over) * (1.0 - f) + mix(vec3(0.62, 0.58, 0.56), vec3(0.17, 0.25, 0.40), smoothstep(0.0, 0.75, up)) * f * 1.5; float g = pow(max(dot(R, H_SUNO), 0.0), 60.0); c += vec3(1.6, 1.05, 0.55) * g; }
else { c = mix(vec3(0.30, 0.34, 0.42), vec3(0.10, 0.16, 0.27), up) * f * 1.6; c = mix(c, vec3(0.80, 0.68, 0.54) * f * 1.5, 0.85 * smoothstep(0.05, -0.45, R.x)); c += vec3(0.16, 0.165, 0.165) * uDim.z * up * up + vec3(0.010, 0.014, 0.016); }
indoor = true; }
else if (k < 11.5) {
float u = vMet.z, y = vMet.y; vec2 i = vec2(floor((u + 41.0) * 0.5), step(2.72, y)); a = vec3(0.74, 0.735, 0.715) * (0.965 + 0.07 * fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453)); a *= 1.0 - 0.6 * max(hLine(mod(u + 1.0, 2.0) - 1.0, 0.020, px), hLine(y - 2.72, 0.020, px)); a *= 1.0 - 0.07 * smoothstep(0.35, 0.75, hNo(vec2(u * 2.3, 1.0))) * smoothstep(3.0, 6.7, y) - 0.10 * exp(-y * 1.6); a = mix(a, vec3(0.30, 0.295, 0.28), smoothstep(0.12 + px, 0.12 - px, y)); s *= smoothstep(6.4, 6.0, y); sky *= (1.0 - 0.45 * exp(-y * 1.9)) * mix(0.55, 1.0, smoothstep(6.9, 4.0, y)); }
else if (k > 13.5) { a = vec3(0.16); lamp = N.y > 0.5 ? 9.0 : 0.1; }
else {
vec2 q = vMet.xz, j = abs(fract(q * vec2(0.5, 1.0)) - 0.5), i = floor(q * vec2(0.5, 1.0)); a = vec3(0.400, 0.388, 0.362) * (0.90 + 0.14 * fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453) + 0.10 * (hNo(q * 3.0) - 0.5)); if (k < 12.5) { a *= 1.0 - 0.55 * max(hLine((0.5 - j.x) * 2.0, 0.014, px), hLine(0.5 - j.y, 0.014, px)); float o = texture2D(uOnce, (q + vec2(20.0, 18.0)) / vec2(40.0, 48.0)).r; s = 0.42 * o * o * 1.25 * mix(0.0, 1.0, uDone); vec2 e = max(vec2(abs(q.x), abs(q.y - 2.0)) - 16.0, 0.0); float d = length(e); sky *= mix(0.62, 1.0, smoothstep(-0.2, 3.2, d)); lamp = 0.16 * exp(-d / 1.6); } else sky *= 0.5; }
if (!indoor) c = a * (KEY * (s * mix(1.0, uDim.x, uSheet)) + sky * mix(1.0, uDim.y / 0.85, uSheet)) + a * vec3(1.0, 0.86, 0.64) * (lamp * 1.6 * uDim.z / 0.74) + add * mix(1.0, uDim.y / 0.85, uSheet);
if (k > 11.5 && k < 13.5 && uSheet > 0.001) c = mix(c, hSee(c * vec3(2.5, 2.25, 1.9)), uSheet);
${END}`}),5,'shell');if(late())yield;
 const ng=drum(72,1);if(late())yield;const plinthsN=put(ng,mat(ng,{uniforms:{uOnce:own(rtF.texture),uStand:own(STAND)},head:'uniform vec2 uStand; flat varying vec2 vPl; varying vec3 vLit; varying float vSun;'+HEAD+VS+PIC0+VE,fhead:'uniform sampler2D uOnce;'+PIC0+FIGS+OWNS,move:PLMOVE,last:`${TOEYE} { vec3 N = vNo; float kd = vPl.y, side = smoothstep(0.75, 0.2, abs(N.y)); vec3 e = ${amb}; vLit = vec3(0.62, 0.62, 0.615) * e * (1.0 - side * (0.10 + 0.22 * smoothstep(0.045, 0.0, vMet.y - uUp + 0.06))) + e * 0.30 * smoothstep(0.35, 0.62, N.y) * smoothstep(0.98, 0.80, N.y);
if (aUv.y > 9.5) { float w = aUv.y - 10.0; vPl.y = 1.0; vLit *= 0.66 + 0.40 * smoothstep(0.0, 0.7, w); } vSun = max(dot(N, H_SUN), 0.0) * (N.y > 0.5 && kd > 2.5 ? 2.2 : 1.0) * uDim.x; if (kd < 0.5 || kd > 1.5 && kd < 2.5) { vLit = vec3(0.045) * e + H_NIGHT * uDim.w * 1.2; vSun = 0.0; } }`,
 body:`vec2 o = vMet.xz - vec2(vPl.x < 0.5 ? uPair.x : uPair.y, 0.0); vec3 c = vLit; float px = max(length(fwidth(vMet)), 1e-4), kd = vPl.y, up = step(0.75, vNo.y);
if (vSun > 0.001 && uAR < 0.5) { float s = texture2D(uOnce, (vMet.xz - H_SUN.xz * (vMet.y / H_SUN.y) + vec2(20.0, 18.0)) / vec2(40.0, 48.0)).r; s *= s * 1.25; if (s > 0.004) c += vec3(0.62, 0.62, 0.615) * H_WARM * (s * vSun * (1.0 - hOwn(vMet + vec3(0.0, 0.004, 0.0)))); }
if (kd > 0.5 && kd < 1.5) c *= 0.80 + 0.20 * smoothstep(0.0, 0.25, vMet.y) * smoothstep(0.0, 0.10, uUp - 0.06 - vMet.y);
if (kd > 2.5 && up < 0.5) { float t = degrees(atan(o.x, o.y) - radians(vPl.x < 0.5 ? uTurn.x : uTurn.y)) / 10.0, s = abs(fract(t + 0.5) - 0.5) * ${fx(DR*.1745)}, h = vMet.y - uUp + 0.06, lng = abs(mod(floor(t + 0.5), 9.0)) < 0.5 ? 0.020 : 0.010; c *= 1.0 - 0.45 * hLine(s, 0.0014, px) * smoothstep(px, -px, abs(h - 0.036) - lng * 0.5); }
float an = radians(vPl.x < 0.5 ? uTurn.x : uTurn.y), r = length(o); vec2 q = vec2(cos(an) * o.x - sin(an) * o.y, sin(an) * o.x + cos(an) * o.y);

if (kd > 0.5 && (kd < 1.5 || kd > 2.5)) { vec2 u = vNo.y > 0.4 ? q : vec2(atan(o.x, o.y) * ${fx(DR)}, vMet.y - uUp) + 3.0; float n1 = hNo(u * 7.0 + 2.0), n2 = hNo(u * vec2(34.0, 27.0) + 11.0), fine = smoothstep(0.008, 0.002, px), n3 = fine > 0.0 ? hNo(u * 190.0) : 0.5, s = fine > 0.0 ? smoothstep(0.80, 0.90, hNo(u * vec2(58.0, 83.0) + 31.0)) * fine : 0.0;
c *= vec3(1.03, 0.985, 0.915) * (0.90 + 0.13 * n1 + 0.09 * (n2 - 0.5) + 0.16 * (n3 - 0.5) * fine) * (1.0 - 0.10 * s); c *= mix(0.70, 1.0, smoothstep(0.1, 0.6, vNo.y)); }
if (kd > 2.5 && up > 0.5) { float a = textureLod(uFeet, vec2((q.x + (vPl.x < 0.5 ? 0.5 : 1.5)) * 0.5, 0.5 + q.y), clamp(log2(px * 256.0), 0.0, 4.0)).r; c *= mix(1.0, a * a * (0.35 + 0.65 * a), uFigs); c += H_NIGHT * uDim.w * (0.06 * smoothstep(${fx(DR-.05)}, ${fx(DR)}, r) + 0.20 * a * exp(-r * r / 0.034)); }
c *= vPl.x < 0.5 ? uStand.x : uStand.y;
c *= uBack; ${END.replace('c * uBack','c')}`}),1,'plinths');if(late())yield;
 const lq=quads();if(late())yield;for(let k=0;k<6;k++){if(late())yield;const z0=-14+4*k+.5,z1=-14+4*k+4;lq.sheet(14,3,(u,v)=>({p:[-16,6.9*v,z1+(z0-z1)*u],n:[1,0,0],u:[u,v],c:[k,(z1-z0),0,0]}));}if(late())yield;const lg=lq.done();if(late())yield;
 const panes=put(lg,laid(mat(lg,{head:HEAD+'flat varying float vOn2; varying vec4 vB, vW; varying vec3 vLamp3; '+VS+COL+PIC0+VE,fhead:PIC0,side:THREE.DoubleSide,
 move:`vMet = p; vNo = n; { float k = aX.x, on = k < 0.5 ? 0.5 : k < 1.5 ? 1.0 : k < 2.5 ? 0.6 : k < 3.5 ? 0.75 : k < 4.5 ? 1.0 : k < 5.5 ? 0.55 : 0.9, z = p.z + 2.3 * k, y = p.y, w = 0.6 + 0.4 * sin(uT * 0.37 + k), s = mod(k, 2.0) < 0.5 ? 1.0 : -1.0; vOn2 = on; vec2 u = vec2(s * z / 9.6, (6.9 - y) / 6.9);
vec2 a = vec2(0.0042, 0.0016) * w * vec2(sin(uT * 1.27 + y * 1.9 + k * 2.0), sin(uT * 1.9 + z * 2.3)), b = vec2(0.0062, 0.0020) * w * vec2(sin(uT * 0.93 + y * 1.3 + k), sin(uT * 1.4 + z * 1.7 + 1.0)); vB = vec4(u + a, u + b);
vec4 r = ${rect(BT.wall)}; vec2 q = clamp(vec2((p.z + 14.0) / 32.0, 1.0 - y / 7.0), 0.004, 0.996), m = vec2(sin(uT * 0.83 + p.z * 1.7), sin(uT * 1.13 + y * 2.3 + p.z)) * vec2(0.0030, 0.011) + vec2(sin(uT * 0.31), 0.0) * 0.0025; vW = vec4(r.xy + clamp(q + m, 0.004, 0.996) * r.zw, r.xy + clamp(q - m.yx * vec2(0.25, 3.0), 0.004, 0.996) * r.zw); vLamp3 = hLit(hLm(vec2((p.z + 14.0) * 4.0, 190.0 + y * 4.0) / 256.0)); vLamp3 = vec3(vLamp3 * 0.10); vNo = vec3(aX.y, 0.0, 0.0); p.y = hSet(p.y, vec2(16.0, 2.0)); }`,last:TOEYE,
 body:`float bl = 2.5 * uStep, l = texture2D(uBits, vW.xy, bl).g * texture2D(uBits, vW.zw, bl).g * (1.0 - vOn2 * (1.0 - texture2D(uLeaves, vec2(vB.x, clamp(vB.y, 0.01, 0.99) * 0.5), bl + 0.7).g * texture2D(uLeaves, vec2(vB.z, clamp(vB.w, 0.01, 0.99) * 0.5 + 0.5), bl + 0.2).g)), y = vUv.y, e = min(vUv.x, 1.0 - vUv.x) * vNo.x - 0.025, to = max(dot(normalize(vMet - vEye), H_SUN), 0.0);
vec3 c = vec3(0.120, 0.128, 0.138) * uDim.z / 0.52 + H_WARM * uDim.x * (0.30 * (0.12 + 0.88 * l) * (0.82 + 0.30 * y) * (0.84 + 0.70 * to * to * to)); float k = 0.40 + 0.16 * smoothstep(0.0, 1.0, clamp(uDark * 1.9 - 0.5, 0.0, 1.0)); c = mix(c, vec3(0.010, 0.015, 0.024), smoothstep(0.0, 1.0, clamp(uDark * 1.9 - 0.5, 0.0, 1.0))) + vLamp3; k = mix(k, 1.0, 0.45 * smoothstep(0.05, 0.0, e) + 0.40 * smoothstep(0.10, 0.0, 6.85 - vMet.y)); gl_FragColor = vec4(fxFin(c * uBack), 1.0) * (k * uMelt); return;`})),8.8,'panes');if(late())yield;
 const fg=(yield*(function*(){const A=Array.from({length:96},(_,i)=>i/96*2*PI).concat([[16,-14],[16,18],[-16,-14],[-16,18]].map(([x,z])=>(Math.atan2(x,z)+2*PI)%(2*PI))).sort((a,b)=>a-b);if(late())yield;const p=[0,0,0];if(late())yield;const n=[0,1,0];if(late())yield;const ix=[];if(late())yield;const q=A.length;if(late())yield;yield*inTurn(A,function*(a,i){const s=sin(a),c=cos(a),r=min(16/max(abs(s),1e-9),(c>0?18:14)/max(abs(c),1e-9));p.push(r*s,0,r*c);n.push(0,1,0);ix.push(0,i+1,(i+1)%q+1);});const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));if(late())yield;g.setIndex(ix);if(late())yield;return g;})());if(late())yield;const FH='varying vec4 vF, vS;';if(late())yield;const floorN=put(fg,mat(fg,{uv:false,uniforms:{uOnce:own(rtF.texture),uGrit:own(rtG.texture),uRoom:own(room.texture),uSideE:own(new THREE.Vector4())},head:HEAD+FH,fhead:'uniform sampler2D uOnce, uGrit; uniform samplerCube uRoom; uniform float uSeen; uniform vec4 uSideE;'+PIC0+FIGS,
 move:'if (uFront.w > 0.5) { float l = max(length(p.xz), 1e-4); p.xz *= min(1.0, hReach(p.xz / l, uFront.x) / l); } vMet = p; vNo = n; vF = vec4((clamp((p.xz + vec2(16.0, 14.0)) * 5.0, 0.5, 159.5)) / 256.0, (p.x + 20.0) / 40.0, (p.z + 18.0) / 48.0); { vec2 s = uSunS.xy, a = p.xz - vec2(uPair.x, 0.0), b = p.xz - vec2(uPair.y, 0.0); float k = H_SUN.y / length(H_SUN.xz); vS = vec4(a.x * s.y - a.y * s.x, -dot(a, s) * k - uUp, b.x * s.y - b.y * s.x, -dot(b, s) * k - uUp); }',last:TOEYE,
 body:`vec2 q = vMet.xz; vec4 lm = texture2D(uLight, vF.xy); vec2 k0 = mix(vec2(0.0, 0.95), texture2D(uOnce, vF.zw, 3.5 * uStep).rg, uDone);
if (uFront.w > 0.5 && uFront.y < 1.0) { float w = hSink(q) / 7.2; vec2 e = smoothstep(0.0, 0.6, min(q - vec2(${fx(M.patch[0])}, ${fx(M.patch[2])}), vec2(${fx(M.patch[1])}, ${fx(M.patch[3])}) - q)); k0 = vec2(mix(k0.r, textureLod(uOnce, vF.zw - H_SUN.xz * 7.0 / vec2(40.0, 48.0), 0.0).r, w * e.x * e.y * uDone), mix(k0.g, max(k0.g, 0.88), w)); }
vec3 irr = hLit(lm * lm * H_S) * (k0.g * 1.05); float sun = k0.r * k0.r * (1.25 * uDim.x), px = max(length(fwidth(q)), 1e-4), shade = 1.0;
vec2 d1 = q - vec2(uPair.x, 0.0), d2 = q - vec2(uPair.y, 0.0); if (min(dot(d1, d1), dot(d2, d2)) < 4.0) shade = hShade(vMet);
if (sun > 0.002) { float s = 0.0, b; for (int i = 0; i < 2; i++) { vec2 u = i == 0 ? vS.xy : vS.zw; if (abs(u.x) > 0.47 || u.y < -uUp || u.y > 2.0) continue; b = 0.066 * (u.y + uUp) + 0.004; float h = sqrt(max(${fx(DR*DR)} - u.x * u.x, 0.0)) * 0.2217; s = max(s, max(smoothstep(-b, b, ${fx(DR)} - abs(u.x)) * smoothstep(b, -b, u.y - h) * smoothstep(-0.004, 0.004, u.y + uUp - h), uFigs * hSil(i, u, i == 0 ? uSunS.z : uSunS.w, log2(max(b * 120.0, 1.0))))); } sun *= 1.0 - s; }
irr = irr * shade + H_WARM * (0.98 * sun) * mix(1.0, shade, 0.8); vec2 j = mod(q + vec2(1.0, 0.0), 2.0) - 1.0; vec3 c = irr * vec3(0.425, 0.425, 0.424) * mix(1.0, 0.80, smoothstep(0.5, -9.0, q.y)) * (1.0 + (0.5 * texture2D(uGrit, q / 1.56).r - 0.25) * (1.0 - uStep) * uDone) * (1.0 - 0.55 * (1.0 - uStep) * (uFront.w < 0.5 ? 1.0 : smoothstep(1.6, 5.0, uFront.x)) * max(hLine(j.x, 0.009, px), hLine(j.y, 0.009, px))); vec2 sl = floor((q + vec2(0.0, 1.0)) * 0.5); vec3 of = fract(sin(vec3(dot(sl, vec2(127.1, 311.7)), dot(sl, vec2(269.5, 183.3)), dot(sl, vec2(113.5, 271.9)))) * 43758.5453) - 0.5;
vec3 D = normalize(vMet - vEye), R = vec3(D.x + 0.011 * of.x, max(-D.y + 0.010 * of.y, 0.002), D.z), iv = 1.0 / (abs(R) + 1e-5), to = vec3((R.x < 0.0 ? q.x + 16.0 : 16.0 - q.x) * iv.x, 6.9 * iv.y, (R.z < 0.0 ? q.y + 14.0 : 18.0 - q.y) * iv.z); float t = min(min(to.x, to.y), to.z), f = 1.0 + min(D.y, 0.0), F = 0.045 + 0.72 * f * f * f * sqrt(f); F *= 1.0 + 0.45 * of.z; F += (0.10 + 0.10 * F) * uDim.w; c *= 1.0 - uDim.w * (0.74 - 0.30 * exp(-dot(q, q) / 5.0)); if (uDim.w > 0.001) c += H_NIGHT * (0.49 * uDim.w * hPool(vMet));
vec3 b = textureLod(uRoom, vec3(q.x, 0.0, q.y) + R * t - vec3(${HC.map(fx).join(', ')}), 0.5 + 0.7 * of.z + 3.3 * smoothstep(0.0, 14.0, t)).rgb; b = mix(vec3(0.30, 0.285, 0.265) * uDim.z, b, uSeen);
{ vec2 s = normalize(R.xz); float hz = length(R.xz); for (int i = 0; i < 2; i++) { vec2 o = i == 0 ? d1 : d2; float u = o.x * s.y - o.y * s.x, tt = -dot(o, s) / hz; if (abs(u) > 0.47 || tt < 0.0) continue; float w = 0.05 * tt + 0.004, y = R.y * tt - uUp, h = sqrt(max(${fx(DR*DR)} - u * u, 0.0)) / hz, a = max(uFigs * hSil(i, vec2(u, y), i == 0 ? uSideE.x : uSideE.y, log2(max(w * 120.0, 1.0))), smoothstep(-w, w, ${fx(DR)} - abs(u)) * smoothstep(w, -w, y - R.y * h) * step(h, tt)); b = mix(b, (vec3(0.60, 0.585, 0.56) * uDim.z + H_LEFT + vec3(0.24, 0.25, 0.27) * uDim.w) * (0.55 + 0.45 * smoothstep(0.0, 0.5, tt)), a); } }
c = c * (1.0 - 0.9 * F) + b * F; ${END}`}),3,'floor-near');if(late())yield;
 const mq=quads();if(late())yield;const slab=(x0,x1,y0,y1,z,c,k=0,f=(x,y)=>[x,y,z])=>{const w0=.02+.16*y0,w1=.02+.16*y1,h=(x1-x0)/2,top=Math.min(1,h/w1),xs=w=>[x0-w,Math.min(x0+w,x0+h),Math.max(x1-w,x1-h),x1+w],ys=[[Math.max(0,y0-w0),y0>.02?0:1,w0],[y0+(y0>.02?w0:.001),1,w0],[Math.max(y0+w0+.002,y1-w1),top,w1],[y1+w1,0,w1]];mq.sheet(3,3,(u,v,i,j)=>({p:f(xs(ys[j][2])[i],ys[j][0]),u:[c,k],c:[i===0||i===3?0:ys[j][1],0,0,0]}));};if(late())yield;
 {const[bx,by,bz,bw,bh]=BD;if(late())yield;for(const s of[-1,1]){if(late())yield;slab(bx+s*(bw/2+.028)-.024,bx+s*(bw/2+.028)+.024,0,by+bh/2,bz,.42,1);}if(late())yield;slab(bx-bw/2,bx+bw/2,by-bh/2,by+bh/2,bz,.05,1);if(late())yield;for(let i=0;i<5;i++){if(late())yield;const x=-6.1+.56*i;slab(x-.235,x+.235,.38,.84,-8.85,.5);}if(late())yield;slab(-3.36,-2.88,.02,.68,-8.62,.52);if(late())yield;slab(-6.02,-5.98,0,.4,-8.85,.4);if(late())yield;slab(-3.90,-3.86,0,.4,-8.85,.4);if(late())yield;for(const[x,z]of COLS){if(late())yield;const r=Math.hypot(x,z-2.4);slab(-.15,.15,0,6.6,0,.78,0,(u,y)=>[x-(z-2.4)/r*u,y,z+x/r*u]);}}if(late())yield;
 const mg=mq.done();if(late())yield;const thrown=put(mg,laid(mat(mg,{head:HEAD+'varying vec4 vC;'+VS+COL+PIC0+VE,move:'vMet = p; vNo = n;',last:`${TOEYE} { vec3 m = aUv.y > 0.5 ? hBoardAt(vMet, 1.0) : vMet, q = vEye + (vec3(m.x, -m.y, m.z) - vEye) * (vEye.y / (vEye.y + m.y)); float f = 1.0 - vEye.y / max(distance(q, vEye), 1e-3), F = 0.045 + 0.72 * f * f * f * sqrt(f); q.y += 0.002; vC = vec4(fxFin((vec3(1.0, 0.99, 0.97) * aUv.x * uDim.z + H_LEFT) * uBack), aX.x * (F + 0.14 * uDim.w) * (1.0 - 0.8 * uDim.w)); vP = (W * vec4(q, 1.0)).xyz; }`,body:'gl_FragColor = vec4(vC.rgb, 1.0) * (vC.a * uMelt * (uFront.w < 0.5 ? 1.0 : smoothstep(0.92, 1.0, uFront.y))); return;',side:THREE.DoubleSide})),6,'thrown');if(late())yield;thrown.material.polygonOffset=true;if(late())yield;thrown.material.polygonOffsetFactor=-1;if(late())yield;thrown.material.polygonOffsetUnits=-8;if(late())yield;
 const D2=PI/180;if(late())yield;const HX=[0,1.45,2];if(late())yield;const bear=(a,r,y)=>[HX[0]+r*sin(a*D2),y,HX[2]-r*cos(a*D2)];if(late())yield;const away=n=>Array.from({length:n},(e,i)=>i);if(late())yield;const clip=(v,m)=>max(m,min(1-m,v));if(late())yield;
 const ROUND=[['F',away(19).map(i=>-72+8*i),a=>1536+Math.sign(a)*(abs(a)<45?abs(a)*25:1125+(abs(a)-45)*15.2222)],['B',away(19).map(i=>72+12*i),a=>(a-72)*14.2222]];if(late())yield;
 const round=(q,name,rows,k)=>ROUND.forEach(([s,A,u])=>q.sheet(rows.length-1,18,(x,y,i,j)=>{const[p,v]=rows[j],b=O[name+s];return{p:p(A[i]),u:[clip(u(A[i])/3072,.0004),b[0]+b[1]*clip(v,.006)],c:[k,0,0,0]};}));if(late())yield;const up=(h,r)=>a=>bear(a,r,HX[1]+h*r);if(late())yield;
 const PULL=' { vec3 e = vMet - vEye; float d = length(e), a = min(max(0.35 * uFar, 27.0), 0.8 * uFar); bool sky = aX.x > -0.5 && aX.x < 0.5; if (sky || d > a) vP = (W * vec4(vEye + e * ((sky ? min(d, uFar * 1.12) : a + (uFar - a) * (1.0 - exp((a - d) / (uFar - a)))) / d), 1.0)).xyz; }';if(late())yield;
 const oq=quads();if(late())yield;const CP=BT.cap;if(late())yield;const FV=h=>h>.2? .28*(1-Math.log(h/.2)/Math.log(6.25)):.28+.72*(.2-h)/.214;if(late())yield;
 round(oq,'far',[-.06,-.014,0,.1,.2,.3,.45,.65,.92,1.25].map(h=>[up(h,190),FV(h)]),0);if(late())yield;
 {const S=[1.25,1.7,2.6,5,40];if(late())yield;oq.sheet(4,24,(x,y,i,j)=>{const a=15*i,h=S[j],k=.6/h;return{p:bear(a,237.5/h,HX[1]+237.5),u:[CP[0]+CP[2]*(.5+k*sin(a*D2)),CP[1]+CP[3]*(.5-k*cos(a*D2))],c:[.3,0,0,0]};});}if(late())yield;
 round(oq,'ground',away(17).map(i=>{const g=i/16,s=Math.pow(.10247+.200845*g,2);return[a=>bear(a,1.6/s,-.15),g];}),-1);if(late())yield;
 const og=oq.done();if(late())yield;const out=put(og,mat(og,{part:U.uSheet,side:THREE.DoubleSide,uniforms:{uRoom:own(room.texture)},head:HEAD+'varying vec2 vAway; flat varying float vK;'+VS+COL+VE,fhead:'uniform samplerCube uRoom; uniform float uSeen, uGloss;'+PIC0+TINT,move:'vMet = p; vNo = n; vK = aX.x;',last:TOEYE+' '+AWAY+PULL,
 body:`if (hWin() < 0.5) { gl_FragColor = vec4(0.0); return; } vec3 c = 2.5 * hSq((vK > 0.2 ? texture2D(uBits, vUv, 1.5 * uStep) : texture2D(uOut, vUv, 3.5 * uStep)).rgb);
if (vK < -0.5) { float px = length(fwidth(vMet.xz)); c *= 1.0 + 0.5 * (hNo(vMet.xz * vec2(31.0, 17.0)) - 0.5) * smoothstep(0.09, 0.02, px) * (1.0 - uStep); } c = hSee(c); float fade = 1.0; if (uFront.w > 0.5 && uFront.z > 0.0) { vec3 D = normalize(vMet - vEye); float t = min(((D.x > 0.0 ? 16.0 : -16.0) - vEye.x) / (abs(D.x) > 1e-4 ? D.x : 1e-4), ((D.z > 0.0 ? 18.0 : -14.0) - vEye.z) / (abs(D.z) > 1e-4 ? D.z : 1e-4)); if (vEye.y + D.y * t > 6.72) fade = smoothstep(0.0, 14.0, uFront.z) * smoothstep(0.24, 0.05, D.y); }
if (uGloss > 0.0) { vec3 D = normalize(vMet - vEye); float t = (-14.0 - vEye.z) / min(D.z, -1e-3); vec3 g = vEye + D * t; if (D.z < -0.05 && t > 0.0 && abs(g.x) < 16.0 && g.y < 6.9) {
vec3 R = vec3(D.x, D.y, -D.z), iv = 1.0 / (abs(R) + 1e-5), to = vec3((R.x < 0.0 ? g.x + 16.0 : 16.0 - g.x) * iv.x, (R.y < 0.0 ? g.y : 6.9 - g.y) * iv.y, 32.0 * iv.z); float m = min(min(to.x, to.y), to.z); vec3 h = g + R * m; c += (R.y < 0.0 && m == to.y ? vec3(0.16, 0.16, 0.165) * uDim.z : textureLod(uRoom, h - vec3(${HC.map(fx).join(', ')}), 2.0).rgb * uSeen) * (uGloss * (0.045 + 0.55 * pow(1.0 + D.z, 4.0))); } }
${END.replace('* uMelt','* (uMelt * fade)')}`}),7,'evening');if(late())yield;
 const bq=quads();if(late())yield;const rot=(r,i)=>[r[0]+(i===1||i===2?r[2]:0),r[1]+(i>1?0:r[3])];if(late())yield;const WX=[.9788,0,-.2048];if(late())yield;const WC=[-30.57,34.12,-146.1];if(late())yield;const wh=(x,y)=>[WC[0]+WX[0]*x,WC[1]+y,WC[2]+WX[2]*x];if(late())yield;const four=(r,a,b,c,d,X)=>bq.quad([a,b,c,d],[0,0,1],[0,1,2,3].map(i=>rot(r,i)),X);if(late())yield;
 for(let i=0;i<4;i++){if(late())yield;const r=BT.tower,x=-34+17*i,q=[r[0]+r[2]*i/4,r[1],r[2]/4,r[3]];four(q,wh(x,-34.27),wh(x+17,-34.27),wh(x+17,5),wh(x,5),[[1,x,.13,0],[1,x+17,.13,0],[1,x+17,.13,0],[1,x,.13,0]]);}if(late())yield;
 for(let i=0;i<4;i++){if(late())yield;for(let j=0;j<4;j++){if(late8())yield;const r=BT.ring,x=-30.8+15.4*i,y=-30.8+15.4*j;four([r[0]+r[2]*i/4,r[1]+r[3]*(3-j)/4,r[2]/4,r[3]/4],wh(x,y),wh(x+15.4,y),wh(x+15.4,y+15.4),wh(x,y+15.4),[[2,x,.15,0],[2,x+15.4,.15,0],[2,x+15.4,.15,0],[2,x,.15,0]]);}}if(late())yield;
 for(let i=0;i<15;i++){if(late())yield;four(BT.cabin,wh(-2.45,-5.67),wh(2.45,-5.67),wh(2.45,.35),wh(-2.45,.35),[[3,i,.10,0]]);}if(late())yield;
 round(bq,'wood',[-.034,.05,.13,.215].map(h=>[up(h,74),(.215-h)/.249]),6);if(late())yield;
 const bg=bq.done();if(late())yield;const wood=put(bg,laid(mat(bg,{part:U.uSheet,side:THREE.DoubleSide,head:HEAD+'varying vec2 vAway; flat varying float vK; varying vec4 vG;'+VS+COL+VE,fhead:PIC0+TINT,
 move:`vK = aX.x; vG = vec4(1.0, 1.0, 1.0, 0.0); { vec3 w = vec3(-30.57, 34.12, -146.1), ax = vec3(0.9788, 0.0, -0.2048); float x = aX.y;
if (vK > 1.5 && vK < 2.5) { vec3 d = p - w; vec2 q = vec2(dot(d, ax), d.y); float c = cos(uSpin), s = sin(uSpin); q = vec2(c * q.x - s * q.y, s * q.x + c * q.y); p = w + ax * q.x + vec3(0.0, q.y, 0.0); x = q.x; }
else if (vK > 2.5 && vK < 3.5) { float h = aX.y * 0.4188790 + uSpin; vec2 q = 30.48 * vec2(cos(h), sin(h)); p += ax * q.x + vec3(0.0, q.y, 0.0); x = q.x; }
if (vK < 3.5) { vec3 lit = mix(vec3(1.0), vec3(1.65, 1.32, 0.95), smoothstep(12.0, -30.0, x)); vG = vec4(vK > 2.5 ? mix(vec3(1.0), lit, 0.5) : lit, aX.z); } } vMet = p; vNo = n;`,last:TOEYE+' '+AWAY+PULL,
 body:`vec4 t = vK < 3.5 ? texture2D(uBits, vUv, 2.0 * uStep) : texture2D(uOut, vUv, 3.5 * uStep); if (vK > 5.5) t.a *= smoothstep(0.0, 0.02, abs(vUv.y - ${fx(O.woodF[0])}) + 0.02 * (1.0 - uStep)); float a = t.a * uMelt * hWin(); if (a < 0.004) discard; vec3 c = hSq(t.rgb); if (vK < 2.5) c = mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, 0.30) * vec3(2.10, 2.08, 2.02); else if (vK < 3.5) c = mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, 1.25); c *= vG.rgb; if (vK < 3.5) c = hHaze(c, vG.w); else c *= 2.5; c = hSee(c); gl_FragColor = vec4(fxFin(c * uBack), 1.0) * a; return;`})),8,'wood');if(late())yield;
 const kg=(yield*(function*(){const g=form('birch',true);if(late())yield;const A=g.attributes;if(late())yield;const I=Array.from(g.index.array);if(late())yield;const P=Array.from(A.position.array);if(late())yield;const N=Array.from(A.aN.array);if(late())yield;const C=Array.from(A.aCol.array);if(late())yield;const T=Array.from(A.aUv.array);if(late())yield;const[lo,sz]=g.userData.box;if(late())yield;const S=[-.72027/.2588,.66932/.2588].map(v=>-v*Math.sin(75*D2)/Math.hypot(.72027,.66932)*1.0174);if(late())yield;const ix=[];if(late())yield;let b=P.length/3;if(late())yield;const sl=Math.hypot(S[0],S[1]);if(late())yield;
 for(const[x,z,hw,hh,u,v,w,h]of M.stems){if(late())yield;for(let j=0;j<6;j++){if(late8())yield;for(let i=0;i<2;i++){if(late8())yield;const t=j/5,s=i?1:-1,q=[x+S[0]*hh*t-S[1]/sl*s*hw,-.11,z+S[1]*hh*t+S[0]/sl*s*hw];P.push(...q.map((c,k)=>Math.round(max(0,min(1,(c-lo[k])/sz[k]))*65535)));N.push(0,32767);C.push(0,0,0,250);T.push(Math.round((u+w*clip(t,.01))*65535),Math.round((v+h*clip(.5+.5*s,.02))*65535));if(j&&!i)ix.push(b+2*j-2,b+2*j-1,b+2*j+1,b+2*j-2,b+2*j+1,b+2*j);}}b+=12;}if(late())yield;
 g.setAttribute('position',new THREE.BufferAttribute(new Uint16Array(P),3,true));if(late())yield;g.setAttribute('aN',new THREE.BufferAttribute(new Int16Array(N),2,true));if(late())yield;g.setAttribute('aCol',new THREE.BufferAttribute(new Uint8Array(C),4,true));if(late())yield;g.setAttribute('aUv',new THREE.BufferAttribute(new Uint16Array(T),2,true));if(late())yield;g.setIndex(ix.concat(I));if(late())yield;return g;})());if(late())yield;
 kg.userData.trees=3*M.birch.trees+90;if(late())yield;const birch=put(kg,laid(mat(kg,{side:THREE.DoubleSide,head:HEAD+HOLE+`varying vec2 vAway; flat varying float vK; varying vec3 vLit;`,fhead:'uniform sampler2D uBirch; uniform float uSheet;'+PIC0+TINT,uniforms:{uBirch:U.uBirch},
 move:'vK = step(0.5, aCol.a); { float w = (aCol.a * 255.0 - 128.0 * vK) * 0.01; if (aCol.a > 0.97) vK = 2.0; else if (aCol.a > 0.90) { vK = 3.0; const vec3 H = H_HOLE; vec2 q = max(abs(vec2(p.x, p.z - 0.5 * (H.y + H.z))) - vec2(H.x, 0.5 * (H.z - H.y)), 0.0); float on = smoothstep(0.1, 0.6, q.x + q.y) * smoothstep(-0.3, 0.0, max(abs(p.x), abs(p.z - 10.0)) / 4.2 - 1.0 - 1.1 * (uMouth - 1.0)); p.y = mix(7.2, p.y, on); p.xz += 0.03 * sin(uT * 1.3 + p.x * 0.9 + p.z * 0.6) * max(p.y - 7.5, 0.0) * 4.0; } else p += vec3(0.05, 0.02, 0.03) * (w * sin(uT * 0.7 + p.x * 1.3 + p.y * 0.5) + (vK > 0.5 ? 0.35 : 0.0) * sin(uT * 2.1 + p.y * 5.0 + p.z * 4.0)); } vMet = p; vNo = n; vLit = aCol.rgb * aCol.rgb * 4.0;',last:TOEYE+' '+AWAY,
 body:`vec3 c = vLit; float a = 1.0; if (vK > 1.5 && vK < 2.5) { a = texture2D(uBirch, vUv, 1.0 + 3.0 * uStep).a * 0.62 * uDim.x; c = vec3(0.0); } else if (vK > 0.5) { if (vK > 2.5 && vMet.y < 7.47) discard; vec4 t = texture2D(uBirch, vUv, 3.0 * uStep - 0.5); a = smoothstep(0.12, 0.62, t.a); c *= t.rgb * t.rgb * 1.7; if (vK > 2.5) c *= vec3(1.05, 0.80, 0.62); } else { float b = hNo(vec2(vUv.x * 7.0 + vMet.x, vMet.y * 34.0)) * 0.62 + hNo(vec2(vUv.x * 4.0, vMet.y * 7.0)) * 0.38, l = smoothstep(1.6, 0.2, vMet.y); c *= (0.90 + 0.18 * hNo(vMet.xy * vec2(9.0, 5.0))) * mix(vec3(1.0), vec3(0.30, 0.27, 0.25), smoothstep(0.66 - 0.10 * l, 0.76 - 0.06 * l, b)); }
a *= vMet.y < 7.0 || uFront.w > 0.5 ? hWin() : 1.0; if (a * uMelt < 0.02) discard; c = mix(c * ${fx(.375)}, hSee(c), uSheet); gl_FragColor = vec4(fxFin(c * uBack), 1.0) * (a * uMelt); return;`})),8.5,'birch');if(late())yield;Object.defineProperty(birch.material,'depthWrite',{configurable:true,enumerable:true,get:()=>true,set(){}});if(late())yield;
 const fq=quads();if(late())yield;const pane=(a,b,N)=>{for(let i=0;i<4;i++){const A=[0,1,2].map(j=>a[j]+(b[j]-a[j])*i/4),B=[0,1,2].map(j=>a[j]+(b[j]-a[j])*(i+1)/4);fq.quad([[A[0],0,A[2]],[B[0],0,B[2]],[B[0],6.9,B[2]],[A[0],6.9,A[2]]],N,null,[[0,0,0,0]]);}};if(late())yield;
 pane([-16,0,18],[16,0,18],[0,0,1]);if(late())yield;pane([16,0,18],[16,0,10],[1,0,0]);if(late())yield;pane([-16,0,10],[-16,0,18],[-1,0,0]);if(late())yield;pane([16,0,-14],[-16,0,-14],[0,0,-1]);if(late())yield;
 for(const[x0,z0,x1,z1]of[[19,21,19,-17],[19,-17,-19,-17],[-19,-17,-19,21],[-19,21,19,21]]){if(late())yield;const o=(x,z,d)=>[x+Math.sign(x)*d,-.142,z+(z>0?d:-d)];fq.quad([o(x0,z0,1.1),o(x1,z1,1.1),o(x1,z1,0),o(x0,z0,0)],[0,1,0],null,[[1,0,0,0],[1,0,0,0],[1,1,0,0],[1,1,0,0]]);}if(late())yield;
 const fg2=fq.done();if(late())yield;const facade=put(fg2,laid(mat(fg2,{uniforms:{uRoom:own(room.texture)},side:THREE.DoubleSide,head:HEAD+'varying vec2 vF2;'+VS+COL+VE,fhead:'uniform samplerCube uRoom; uniform float uSeen, uSolid;'+PIC0,move:'vMet = p; vNo = n; vF2 = aX.xy;',last:TOEYE,body:`vec3 D = normalize(vMet - vEye), c; float a, o = dot(D, vNo), px = max(length(fwidth(vMet)), 1e-4);
if (vF2.x > 0.5) { a = 0.55 * vF2.y * vF2.y; c = vec3(0.0); }
else if (o < 0.0) {
vec3 R = reflect(D, vNo); float F = 0.075 + 0.70 * pow(1.0 + o, 3.0), up = R.y, h = vMet.y, wood = 0.10 + 0.07 * hNo(vec2(atan(R.x, R.z) * 9.0, 1.0)) + 0.03 * hNo(vec2(atan(R.x, R.z) * 40.0, 5.0)); vec3 S = mix(vec3(0.98, 0.78, 0.54), vec3(0.42, 0.52, 0.68), smoothstep(0.05, 0.6, up)); S = mix(vec3(0.075, 0.085, 0.040), S, smoothstep(wood - 0.02, wood + 0.02, up)); if (up < 0.0) S = mix(vec3(0.24, 0.25, 0.11), vec3(0.98, 0.80, 0.58), 0.55 * smoothstep(1.0, 6.9, h));
c = S * F; a = F + 0.05; c = mix(c, vec3(0.62, 0.545, 0.42), uSolid); a = mix(a, 1.0, uSolid); }
else { float F = 0.05 + 0.55 * pow(1.0 - o, 4.0); vec3 R = reflect(D, vNo), iv = 1.0 / (abs(R) + 1e-5), to = vec3((R.x < 0.0 ? vMet.x + 16.0 : 16.0 - vMet.x) * iv.x, (R.y < 0.0 ? vMet.y : 6.9 - vMet.y) * iv.y, (R.z < 0.0 ? vMet.z + 14.0 : 18.0 - vMet.z) * iv.z); float t = min(min(to.x, to.y), to.z); vec3 h = vMet + R * t; c = R.y < 0.0 && t == to.y ? vec3(0.16, 0.16, 0.165) * uDim.z : textureLod(uRoom, h - vec3(${HC.map(fx).join(', ')}), 2.0).rgb * uSeen; c *= F; a = F * 0.9; }
gl_FragColor = vec4(fxFin(c * uBack), a) * uMelt; return;`})),9,'facade');if(late())yield;
 const all=[things,fit,panes,floorN,thrown,shell,out,wood,birch,facade,plinthsN];if(late())yield;let seen=[-9,-9,-9];if(late())yield;let last=seen;if(late())yield;const _s=new THREE.Vector3();if(late())yield;
 const FACES=[0,1,4,5,2];if(late())yield;let face=5;if(late())yield;let rise=0;if(late())yield;let came=0;if(late())yield;
 function look6(r){
 const d=U.uDim.value,now=[d.x,d.z,U.uDark.value];if(face>4){const off=max(...now.map((v,i)=>abs(v-seen[i]))),run=max(...now.map((v,i)=>abs(v-last[i])));last=now;if(off<.02||run>.0005&&off<.3){const t=performance.now();rise=min(1,rise+min(.25,max(.04,came?(t-came)/400:0)));came=t;U.uSeen.value=max(U.uSeen.value,rise*rise*(3-2*rise));return;}face=0;seen=now;}
 const hide=G.children.filter(e=>e.visible&&(e===floorN||e===thrown||e===facade||e===plinthsN)),fin=FX.u.uFin.value,melt=set.fx.uMelt.value,ar=FX.u.uAR.value,bk=U.uBack.value.clone(),st=U.uStep.value,sh=U.uSheet.value;for(const e of hide)e.visible=false;FX.u.uFin.value=0;set.fx.uMelt.value=1;FX.u.uAR.value=0;U.uBack.value.set(1,1,1);U.uSheet.value=1;U.uBare.value=1;const gl=U.uGloss.value,ru=[out,fit].map(o=>o.material.uniforms.uRoom);U.uGloss.value=0;for(const u of ru)u.value=null;
 G.updateWorldMatrix(true,false);set.group.updateMatrixWorld(true);G.matrixWorld.decompose(eye6.position,eye6.quaternion,_s);eye6.position.set(...HC).applyMatrix4(G.matrixWorld);if(eye6.coordinateSystem!==r.coordinateSystem){eye6.coordinateSystem=r.coordinateSystem;eye6.updateCoordinateSystem();}const k=FACES[face++],c=eye6.children[k];c.near=.1*_s.x;c.far=400*_s.x;c.updateProjectionMatrix();eye6.updateMatrixWorld(true);room.texture.generateMipmaps=face===5;
 const was=r.getRenderTarget(),wf=r.getActiveCubeFace(),wm=r.getActiveMipmapLevel(),xr=r.xr.enabled,ac=r.autoClear;r.xr.enabled=false;r.autoClear=true;
 try{r.setRenderTarget(room,k);r.render(G,c);}finally{r.setRenderTarget(was,wf,wm);r.xr.enabled=xr;r.autoClear=ac;for(const e of hide)e.visible=true;FX.u.uFin.value=fin;set.fx.uMelt.value=melt;FX.u.uAR.value=ar;U.uBack.value.copy(bk);U.uStep.value=st;U.uSheet.value=sh;U.uBare.value=0;U.uGloss.value=gl;for(const u of ru)u.value=room.texture;}
 }
 return{all,put,mat,laid,plinths:plinthsN,floor:floorN,things,fit,panes,shell,out,wood,birch,thrown,facade,look6,paint,painted,once,again(){once.at=0;U.uDone.value=U.uSeen.value=rise=0;seen=last=[-9,-9,-9];face=5;},sides:floorN.material.uniforms.uSideE.value,free(){rtF.dispose();rtG.dispose();rtW.dispose();room.dispose();once.m.dispose();once.q.geometry.dispose();}};
 });if(late())yield;
 const near=(yield*nearOf.bits());if(late())yield;
 const ag=flat(-3,3,-2.4,2.4,0);if(late())yield;const shade=near.put(ag,near.laid(near.mat(ag,{uv:false,head:HEAD,fhead:PIC0+FIGS,move:'p.xz *= 1.0 + 0.5 * uFront.x; p.y -= uUnder; vMet = p; vNo = n;',last:TOEYE,body:'vec2 q = vMet.xz; float r = min(length(q - vec2(uPair.x, 0.0)), length(q - vec2(uPair.y, 0.0))), d = hOval(q) - uFront.x, on = smoothstep(0.30, 0.42, uFront.x), a = mix((1.0 - hShade(vec3(q.x, 0.0, q.y))) * 0.8 * smoothstep(2.2, 1.0, r), 0.62 * exp(-max(d, 0.0) / (0.05 + 0.30 * uUnder)) * smoothstep(1.4 + 0.4 * uFront.x, 0.0, d), on) * smoothstep(7.0, 3.0, uFront.x); if (a < 0.004) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, a) * uMelt; return;'})),1,'shade');if(late())yield;
 const rg=(yield*(function*(){const p=[];if(late())yield;const n=[];if(late())yield;const ix=[];if(late())yield;const S=96;if(late())yield;for(let i=0;i<=S;i++){if(late())yield;const a=i/S*2*PI;for(const[y,r]of[[0,0],[.018,1],[1,1]]){if(late8())yield;p.push(sin(a),y,cos(a));n.push(r*sin(a),r?0:1,r*cos(a));}if(i<S)for(let j=0;j<2;j++){if(late8())yield;const b=3*i+j;ix.push(b,b+1,b+4,b,b+4,b+3);}}if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));if(late())yield;g.setIndex(ix);if(late())yield;return g;})());if(late())yield;
 const rim=near.put(rg,near.mat(rg,{uv:false,side:THREE.DoubleSide,head:HEAD+'varying vec3 vLit;\n#ifdef attribute\n'+PIC0+'\n#endif\n',fhead:PIC0,move:`{ float r = min(hReach(p.xz, uFront.x), min(16.0 / max(abs(p.x), 1e-4), (p.z > 0.0 ? 18.0 : 14.0) / max(abs(p.z), 1e-4))), e = p.y < 0.01 ? 0.006 : 0.0; vNo = n; p = vec3(p.x * (r - e), p.y < 0.01 ? 0.0 : p.y < 0.1 ? -0.006 : -max(uUnder, 0.07), p.z * (r - e)); } vMet = p;`,
 last:`${TOEYE} { vec3 e = hLit(hLm(vec2(clamp((vMet.xz + vec2(16.0, 14.0)) * 5.0, 0.5, 159.5)) / 256.0)); vLit = vec3(0.425, 0.42, 0.405) * (e * (vNo.y > 0.5 ? 1.1 : 0.62 + 0.10 * vNo.z) + H_WARM * (0.75 * max(dot(normalize(vNo + vec3(0.0, 0.25, 0.0)), H_SUN), 0.0) * uDim.x)); }`,
 body:'float y = clamp(-vMet.y / max(uUnder, 0.07), 0.0, 1.0), px = max(length(fwidth(vMet)), 1e-4); vec3 c = vLit * (1.0 - 0.45 * y * y) * (0.94 + 0.12 * hNo(vec2(atan(vMet.x, vMet.z) * 9.0 * max(uFront.x, 1.0), vMet.y * 22.0)) * smoothstep(0.03, 0.008, px)); gl_FragColor = vec4(fxFin(c * uBack), uMelt); return;'}),3,'rim');if(late())yield;
 const card=GL.renderer;if(late())yield;const todo=card?near.once.jobs.length:0;if(late())yield;
 if(card)for(const t of['uBits','uLeaves','uLight','uSils','uFeet','uBirch']){if(late())yield;while(!MODELS.send(U[t].value,card)){if(late8())yield;continue;}}if(late())yield;
 while(near.once.at<todo){if(late())yield;near.paint(card);}if(late())yield;
 if(todo)U.uDone.value=1;if(late())yield;
 const EYE=[0,0,0];if(late())yield;const _e=new THREE.Vector3();if(late())yield;const _i=new THREE.Matrix4();if(late())yield;
 cg.addEventListener('dispose',()=>near.free());if(late())yield;
 set.again=near.again;if(late())yield;
 near.floor.onBeforeRender=(r,sc,cam)=>{_e.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_i.copy(G.matrixWorld).invert());const u=near.sides,t=U.uTurn.value,a=(x,d)=>((Math.atan2(x-_e.x,-_e.z)/(2*PI)*32-d*32/360)%32+32)%32;u.x=a(-.55,t.x);u.y=a(.55,t.y);};if(late())yield;
 const outnames=OUTNAMES.make(set);if(late())yield;const alpha0=set.setAlpha;if(late())yield;set.setAlpha=function(a){outnames();return alpha0.call(set,a);};if(late())yield;
 return Object.assign(set,{params:{hall_glass:0,hall_roof:0,plinth_w:0,plinth_m:0,plinth_up:.06},mood:{top:'#8f9499',low:'#a9a8a4',pool:'#c9c6bf',size:1.2},scene:'world',
 update(S,t,dt){
 if(!L.put(S)){if(set.lit!==null)FX.hide(!!FX.sky);set.lit=null;return;}const eyeY=L.eye(EYE)[1],rows=SETS.hall.board||HALL.rows;if(rows!==shown)paint(rows);const g=S.hall_glass*(1-sm(.02,.30,L.lw));
 U.uDark.value=sm(0,.62,g);U.uDim.value.set(1-sm(0,.40,g),.70*(1-.97*sm(.05,.60,g)),(1-.965*sm(.22,.80,g))*.52,sm(.62,1,g));U.uSpin.value=-t*2*PI/255;{const l=L.lw,on=min(1,4*S.hall_roof);U.uSlide.value=l>.7?on*(1-sm(.80,1.03,l)):S.hall_roof;}U.uTurn.value.set(S.plinth_w,S.plinth_m);STAND.set(ROOT.w?ROOT.w.on:1,ROOT.m?ROOT.m.on:1);U.uPair.value.set(ROOT.w?ROOT.w.x:-.55,ROOT.m?ROOT.m.x:.55);U.uUp.value=max(.06,S.plinth_up,ROOT.w?ROOT.w.y:0);
 {const k=sm(-.42,-.85,L.lw),d=U.uDim.value;U.uStep.value=k;U.uBack.value.set(1-.27*k,1-.23*k,1-.19*k).multiplyScalar((1-.72*(S.org_pick>0?S.org_lift||0:0))*(1-(TRIP.view.organ==='brain'?0:.97)*sm(-.86,-1.12,L.lw)));d.x*=1-.45*k;}
 {const k=sm(6.2,16,eyeY),b=U.uBack.value;b.x*=1+.06*k;b.y*=1-.03*k;b.z*=1-.16*k;}
 U.uFar.value=.85*GL.camera.far*Math.pow(10,L.lw)/Math.max(1,GL.world.scale.x);
 set.stop=.1+.9*sm(-.15,-.7,L.lw);
 set.lit=sm(-1,-.35,L.lw)*L.share*(1-sm(0,.7,g));
 const ar=XR.on?!XR.clear:FX.u.uAR.value>.5,far=L.lw>2.2,up=eyeY>6.4;
 FX.hide(!ar&&(!!FX.sky||!far&&!up&&L.lw>-1.1&&L.share>.999));
 U.uSolid.value=sm(1.75,2.15,L.lw);{const o=GL.sets['vienna:park'];U.uSheet.value=o&&o.group.visible?1-(ar?sm(6.3,6.9,eyeY):sm(4.9,6.3,eyeY)):1;}
 const l=L.lw,coming=ar&&l<OUTSIDE.WHOLE,ez=x=>(x<=0?0:x>=1?1:x*x*(3-2*x)),g0=min(1,max(0,(l-.04)/.20)),grow=.55*g0+.45*ez(g0),rise=11*sm(.335,.378,l)*(1-sm(.380,.405,l)),F=U.uFront.value;F.set(l>.04? .64*sm(.04,.085,l)*Math.exp(3.9*grow):0,min(1,max(0,(l-.215)/.13)),rise,coming?1:0);if(!coming)F.set(99,1,ar&&!up?rise:0,ar&&!up?1:0);U.uMouth.value=1+4.8*(ar?1:sm(.29,.40,l))*(1-sm(.52,.74,l));
 const eyes=TREES.xr?TREES.xr.eye:1.6;U.uUnder.value=ar?max(0,eyes*Math.pow(10,l)/.45-eyeY):0;const room=F.x>.01?1:0,stands=F.y>0,roofed=!coming||l>.215;
 U.uGloss.value=XR.on||HALL.hs?1:0;near.shell.visible=stands&&(roofed||F.x>15);near.birch.visible=stands;near.birch.geometry.setDrawRange(0,up?Infinity:near.birch.geometry.userData.trees);near.floor.visible=room>0&&!far;near.panes.visible=stands&&!far;near.things.visible=near.fit.visible=stands&&L.lw<1.3;rim.visible=coming&&F.x>.01&&F.x<24;near.plinths.visible=L.lw<1.3;near.thrown.visible=F.y>.9&&!up;near.out.visible=near.wood.visible=stands&&!up;ceiling.visible=roofed&&eyeY<7.1;near.facade.visible=!coming&&(up||!XR.on&&!HALL.hs);shade.visible=coming&&F.x<7;
 U.uMove.value.copy(moved(XR.on||HALL.hs?HALL.aside:beside()));
 {const s=U.uSunS.value,a=Math.atan2(s.x,s.y)/(2*PI)*32;s.z=((a-S.plinth_w*32/360)%32+32)%32;s.w=((a-S.plinth_m*32/360)%32+32)%32;}
 if(room>0&&!far&&GL.renderer){if(!near.painted())near.paint(GL.renderer);else{U.uDone.value=min(1,U.uDone.value+.05);if(!up&&!ar)near.look6(GL.renderer);}}
 },anchors:{origin:[0,0,0]},labels:[],cam:{default:[0,0,3.6,0,0,0]}});
});
SETS.hall.prep=()=>MODELS.prep('hall')&&FX.prep();
SETS.hall.world={unit:1,at:[0,0,0],lw:[3.35,3.1,-1.15,-1.35]};
const OUTNAMES={danube:[[44100,-33000]],
 river:[[-347,306],[-329,245],[-291,204],[-287,180],[-274,151],[-227,134],[-195,138],[-169,120],[-132,114],[-86,93],[-57,58],[-61,37],[-55,27],[-33,14],[-17,-4],[16,-4],[29,-15],[33,-27],[43,-33],[86,-32],[108,-39],[135,-66],[153,-104],[163,-107],[166,-118],[173,-118],[183,-109],[212,-59],[257,-33],[259,-19],[296,10],[293,15],[299,35],[319,38],[337,46],[346,56],[378,63],[392,58],[399,45],[447,6],[463,7],[467,17],[479,19],[489,14],[494,5],[518,9],[533,-37],[549,-46],[565,-47],[581,-63],[603,-63],[594,-85],[598,-99],[610,-98],[620,-80],[640,-82],[651,-76],[672,-84],[692,-63],[705,-72],[715,-96]],
 prater:[[-.05,-.05],[.45,-.05],[.95,-.25],[1.3,-.55],[1.55,-.8],[1.95,-.95],[2.35,-1.05],[2.75,-1.15],[3.05,-1.45],[3.4,-1.75],[3.9,-2.25],[4.4,-2.75],[4.65,-3.2],[4.7,-3.7],[4.75,-3.95],[4.3,-3.75],[3.9,-3.5],[3.3,-3.25],[2.6,-3],[2.1,-2.75],[1.6,-2.35],[1.2,-2.1],[1.05,-1.7],[.85,-1.45],[.4,-1.2],[.15,-.9],[.12,-.5]]};
OUTNAMES.make=function(set){
 const R=6371000,H=47*Math.PI/180,down=p=>(p[1]=Math.sqrt(R*R-p[0]*p[0]-p[2]*p[2])-R,p),sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
 let E=OUTNAMES.prater;for(let k=0;k<2;k++)E=E.flatMap((p,i)=>{const q=E[(i+1)%E.length];return[[.75*p[0]+.25*q[0],.75*p[1]+.25*q[1]],[.25*p[0]+.75*q[0],.25*p[1]+.75*q[1]]];});E=E.map(([e,n])=>down([1000*(e*Math.cos(H)-n*Math.sin(H)),0,-1000*(e*Math.sin(H)+n*Math.cos(H))]));
 const n=E.length,P=[[0,0,0],...OUTNAMES.danube.map(p=>down([p[0],0,p[1]])),E.reduce((a,p)=>(Math.hypot(p[0]-1290,p[2]+580)<Math.hypot(a[0]-1290,a[2]+580)?p:a))],WORD=['Vienna','Danube','Prater'],RV=OUTNAMES.river.flatMap((p,i,a)=>{const q=a[i+1];return q?[.25,.75].map(k=>[p[0]+k*(q[0]-p[0]),p[1]+k*(q[1]-p[1])]):[p];}).map(p=>down([1000*p[0],0,1000*p[1]])),RC=RV.map(()=>[0,0,0]),LINES=n+2*P.length+RV.length,U=NETKIT.uni(),say=NETKIT.names(set,P.length,U,{cols:2,order:49,lines:LINES,ground:true}),WARM=[1,.97,.9],BLUE=[.62,.86,1];
 U.uNet.value.set(1,1,1,0);say.visible=false;say.material.uniforms.uA={value:1};say.material.uniforms.uMelt={value:1};say.say(WORD.map(w=>[w,[0,0,0],0,1,1]));const V=E.map(()=>[0,0,0]),C=P.map(()=>[0,0,0]),T1=P.map(()=>[0,0,0]),TRY=[[.22,.20],[-.22,.20],[.22,.42],[-.22,.42],[.22,-.22],[-.22,-.22],[.40,.62],[-.40,.62]],LOW=[[.14,-.20]],BOX=P.map(()=>[0,0,0,0]),AT=[0,0,0,0],GO=[0,0,0,0],SEEN=[0,0,0,0],_u=[0,0,0],HELD=P.map(()=>0);set.outnames={say,SEEN,WORD,share:[0,0,0]};
 let looked=0,last=0,back=1;
 const share=l=>[sm(4.40,4.58,l),sm(4.88,5.02,l)*(1-sm(5.78,5.92,l)),sm(3.24,3.42,l)*(1-sm(4.24,4.40,l))];
 return()=>{
 const Q=TRIP.own,home=GL.sets.trip;if(!home)return;if(!say.parent)home.group.add(say);const l=Q.lw,on=1-(TRIP.view.netOn||0),a=share(l).map(v=>v*on);set.outnames.share=a;say.visible=Math.max(...a)>.002;if(!say.visible)return;
 NAMES.seen(P[0],C[0]);{_u[1]=Math.pow(10,l);NAMES.seen(_u,_u);const h=C[0],ez=NETKIT.seat()-h[2],x=_u[0]-h[0],y=_u[1]-h[1],z=_u[2]-h[2];_u[0]=_u[2]=0;back=1;if(l>5){const k=sm(.05,.25,(ez*z-h[0]*x-h[1]*y)/Math.hypot(h[0],h[1],ez));back=k;for(let i=0;i<2;i++)a[i]*=k;}}
 const xr=TRIP.view.xr,now=performance.now(),look=now-looked>200,h=Math.min(.1,Math.max(.001,(now-last)/1000));last=now;say.uName.x=xr?NETKIT.degrees(1.75):Math.max(NETKIT.degrees(.86),NETKIT.pixels(17));if(look){looked=now;TAGS.look(true);}
 for(let i=0;i<P.length;i++){
 if(i)NAMES.seen(P[i],C[i]);const c=C[i],d=Math.max(.3,NETKIT.seat()-c[2])/3.6,H1=say.uName.x*Math.max(.35,Math.min(1.2,d)),long=.30*H1+.50*WORD[i].length*H1,at=q=>{const s=Math.sign(q[0]),x=c[0]+q[0]*d,y=c[1]+q[1]*d;return[Math.min(x,x+s*long),y-.45*H1,Math.max(x,x+s*long),y+.45*H1];},eye=b=>{const f=Math.max(1.08,NETKIT.seat()-c[2]);return b.map(v=>v/f);},free=q=>{const b=eye(at(q)),f=Math.max(1.08,NETKIT.seat()-C[0][2]),X=C[0][0]/f,Y=C[0][1]/f,w=.019;if(i&&a[0]>0&&b[0]<X+w&&b[2]>X-w&&b[1]<Y+w&&b[3]>Y-w)return false;for(let j=0;j<i;j++){const o=BOX[j],g=.3*H1/(3.6*d);if(a[j]>0&&b[0]<o[2]+g&&b[2]>o[0]-g&&b[1]<o[3]+g&&b[3]>o[1]-g)return false;}return true;},box=q=>free(q)&&TAGS.clear(...at(q),c[2],.78);
 const ways=i===1?LOW:TRY;if(i===1){if(look&&!box(LOW[0]))HELD[i]=now+(SEEN[i]>.05?1500:250);}
 else if(look&&a[i]>0&&!box(ways[GO[i]])){let k=ways.findIndex(box);if(k<0)k=ways.findIndex(free);GO[i]=k<0?GO[i]:k;}
 if(GO[i]===AT[i]&&now>=HELD[i])SEEN[i]=Math.min(1,SEEN[i]+h/.25);else if((SEEN[i]-=h/.2)<=0||a[i]<=0){SEEN[i]=0;AT[i]=GO[i];}
 const q=ways[AT[i]],t=T1[i],v=a[i]*SEEN[i],bx=eye(at(q)),j=4*(say.base+i),col=i===1?BLUE:WARM;t[0]=c[0]+q[0]*d;t[1]=c[1]+q[1]*d;t[2]=c[2];for(let e=0;e<4;e++)BOX[i][e]=bx[e];say.line(n+i,c,t,.0026*d,col,v);say.dot(n+P.length+i,c,(i? .013:.017)*d,col,a[i]);
 say.at.iPos[j]=q[0]<0?t[0]-long:t[0];say.at.iPos[j+1]=t[1];say.at.iPos[j+2]=t[2];say.at.iAux[j]=85;say.at.iAux[j+1]=Math.round(255*v);
 }
 {const c=C[0],d=Math.max(.3,NETKIT.seat()-c[2])/3.6;say.dot(n+2*P.length,c,.056*d,WARM,a[0],.0032*d);}
 if(a[2]>0)for(let i=0;i<n;i++)NAMES.seen(E[i],V[i]);for(let i=0;i<n;i++){const b=V[(i+1)%n];say.line(i,V[i],b,.0024*Math.max(.3,(NETKIT.seat()-V[i][2])/3.6),WARM,.62*a[2]);}
 {const r=.6*sm(5.22,5.5,l)*(1-sm(6.1,6.28,l))*on*back;if(r>0)for(let i=0;i<RV.length;i++)NAMES.seen(RV[i],RC[i]);for(let i=0;i<RV.length-1;i++)say.line(n+2*P.length+1+i,RC[i],RC[i+1],.0019*Math.max(.3,(NETKIT.seat()-RC[i][2])/3.6),BLUE,r);}
 say.sent('iPos','iAux','iTo','iCol');OUTNAMES.now={BOX,a:P.map((_,i)=>a[i]*SEEN[i])};
 };
};
SETS.shell=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('shell');if(late())yield;const L=TRIP.level(set,SETS.shell.world);if(late())yield;const fig={};if(late())yield;const v4=()=>({value:new THREE.Vector4()});if(late())yield;const v3=new THREE.Vector3();if(late())yield;
 const F_=FX.of(set).gain(.92,.84,.6);if(late())yield;
 const overRoom=()=>(XR.on?!XR.clear:FX.u.uAR.value>.5);if(late())yield;
 const lit={value:1};if(late())yield;
 const OPS=['open','skull','head','arm'];if(late())yield;const NU=192;if(late())yield;const NO=17;if(late())yield;
 const HEAD=`uniform vec4 uTurn, uOpen, uGo, uWipe[2];
#ifdef attribute
attribute vec4 aKind, aStage; attribute vec2 aLift, aSoft; attribute float aHem; attribute vec4 aLow;
#endif
varying vec4 vCut; varying float vFree, vHem; varying vec2 vWipe;
`;if(late())yield;const SWAY=`uniform vec3 uEl, uHinge, uFore, uHeadC, uHeadV, uArmS, uArmE; uniform vec2 uHeadY, uMove; uniform float uDraw; float sw9 = 1.0;
vec3 fxRot(vec3 v, vec3 w) { float a = length(w); if (a < 1e-5) return v; vec3 k = w / a; return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
void sway(inout vec3 p, inout vec3 n, float arm) {
if (uDraw > 0.0) p += vec3(0.040, 0.0, -0.014) * (sw9 * min(uDraw, 1.3) * (1.0 - smoothstep(0.0, 0.48, arm)));

if (uDraw > 0.0 && arm > 0.5) { vec3 a = uArmE - uArmS, u = normalize(a), r = p - uArmS; float s = dot(r, u); r -= u * s; s /= length(a); vec3 e = normalize(cross(u, vec3(1.0, 0.0, 0.0))), f = cross(u, e); float w = atan(dot(r, f), dot(r, e)) - 0.54, b = abs(w); w = sign(w) * uDraw * (b < 0.87 ? b / 0.87 : (3.1416 - b) / 2.2716) * smoothstep(0.08, 0.34, s) * (1.0 - smoothstep(0.74, 1.0, s)); p = p - r + fxRot(r, u * w) * (1.0 + 0.30 * abs(w)); n = fxRot(n, u * w); }
if (uMove.y > 0.0 && arm > 0.0) { vec3 r = uHinge * (arm * uMove.y * smoothstep(-0.04, 0.04, dot(p - uEl, uFore))); p = uEl + fxRot(p - uEl, r); n = fxRot(n, r); }
if (uMove.x > 0.0) { vec3 r = uHeadV * (uMove.x * smoothstep(uHeadY.x, uHeadY.y, p.y)); p = uHeadC + fxRot(p - uHeadC, r); n = fxRot(n, r); } }
`;if(late())yield;const CUTAT='vec4 st = aStage * 2.0; vWipe = vec2(dot(uWipe[0], vec4(p, 1.0)), dot(uWipe[1], vec4(p, 1.0))); vHem = aHem * 0.0855 - 0.020 - (0.0120 + 0.0036 * sin(p.y * 13.0 + 1.0) + 0.0020 * sin(p.x * 31.0)); vCut = uOpen - st - 0.006; ';if(late())yield;const EARLY='float hem9 = max(vHem, -vWipe.x - 0.010), cut9 = min(vCut.x, vWipe.x * 8.0);';if(late())yield;const CUT='{ vec4 q = mix(vec4(-1.0), vec4(cut9, vCut.y, min(vCut.z, vWipe.y * 8.0), vCut.w), uGo); float e = -max(max(q.x, q.y), max(q.z, q.w)); fxCov *= clamp(e / clamp(fwidth(e), 1e-6, 0.05) + 0.5, 0.0, 1.0); }';if(late())yield;
 const KEYED=`{ float a = uTurn.x * 8.0, i = floor(a), f = a - i; vec4 k0 = aCol, k1 = aKind / 255.0; int q = int(i); float s0 = q < 4 ? k0[q] : k1[q - 4]; int r = q == 7 ? 0 : q + 1; float s1 = r < 4 ? k0[r] : k1[r - 4]; vBake.y = mix(mix(s0, s1, f), max(aLift.y, 0.86 * smoothstep(0.92, 0.70, aStage.w)), uMove.y); vFree = mix(1.0, max(1.0, aLift.x * 3.0), uMove.y); vCol = vec4(uCol, uRM.x); }

if (aSoft.x > 0.0) { float px = length((modelViewMatrix * vec4(p, 1.0)).xyz) / (length(modelViewMatrix[0].xyz) * uPx * projectionMatrix[1][1]), f = max(0.88, smoothstep(0.00015, 0.0008, px)); n = normalize(mix(n, fxOct((aSoft * 255.0 - 1.0) / 127.0 - 1.0), f)); vBake.x = mix(vBake.x, 0.97, smoothstep(0.0006, 0.0018, px)); }
LOWER sway(p, n, aBake.y);
`.replace('LOWER',`if (uGo.x > 0.5 && aLow.w > 0.0) { float lo = uTurn.z, q = aLow.w * 65535.0 + 0.5, h = floor(q / 256.0); p += (aLow.xyz * 0.16 - 0.08) * lo; n = normalize(mix(n, fxOct(vec2(floor(q - h * 256.0), h) / 127.5 - 1.0), lo)); lo *= 1.0 - smoothstep(0.020, 0.065, aHem * 0.0855 - 0.020); vBake.y = mix(vBake.y, max(vBake.y, 0.80), lo); vFree = mix(vFree, 2.4, lo); }
`);if(late())yield;
 const HEM=`float lip = 0.0; vec3 hx = dFdx(vP), hy = dFdy(vP); vec2 hd_ = vec2(dFdx(hem9), dFdy(hem9)), wx = dFdx(vUv), wy = dFdy(vUv);
if (uGo.x > 0.5 && hem9 < 0.03 && cl > 0.0) { float he = hem9, fw = max(abs(hd_.x) + abs(hd_.y), 1e-5), in_ = clamp(he / fw + 0.5, 0.0, 1.0); { float some = clamp(2.0 + uGleam.w, 0.0, 1.0); vec3 hg = cross(hy, m.n) * hd_.x + cross(m.n, hx) * hd_.y; hg *= sign(dot(hx, cross(hy, m.n))); float hl = length(hg), near = some * clamp(0.00014 / fw, 0.35, 1.0), wl = max(0.0032, 1.4 * fw), wt = max(0.0007, 0.8 * fw), wu = max(0.0007, 2.0 * fw), ws = max(0.0026, 1.5 * fw); vec3 hd = hl > 1e-12 ? hg / hl : vec3(0.0);
float up = exp(-max(he, 0.0) / wu) * in_, seam = exp(-pow((he - 0.0062) / wt, 2.0)); m.n = normalize(m.n - hd * near * (1.1 * up - 0.5 * seam * sign(he - 0.0062))); float sh = some * 0.72 * 0.0026 / ws * exp(min(he, 0.0) / ws) * (1.0 - in_); m.open *= (1.0 - sh) * (1.0 - 0.30 * seam * near); m.sun *= 1.0 - sh; lip = in_ * (1.0 - smoothstep(0.72 * wl, wl, he)); } cl *= in_; if (ct.r * ct.g > 0.5) fxCov *= in_; }`;if(late())yield;const PLAINHEM=`float lip = 0.0, fw_ = max(fwidth(hem9), 1e-5); if (uGo.x > 0.5 && hem9 < 0.03 && cl > 0.0) { float in_ = clamp(hem9 / fw_ + 0.5, 0.0, 1.0), wl = max(0.0032, 1.4 * fw_); lip = in_ * (1.0 - smoothstep(0.72 * wl, wl, hem9)); cl *= in_; if (ct.r * ct.g > 0.5) fxCov *= in_; }`;if(late())yield;const BARE='if (uGo.x > 0.5 && hem9 < 0.0) { e = vec3(0.0); t.a = mix(t.a, 1.0, 0.6); }';if(late())yield;
 const WEAVE=`if (cl > 0.5 && uGleam.w > -0.5) { vec2 w = vUv * 1350.0, f2 = (abs(wx) + abs(wy)) * 1350.0; float wk = (1.0 - smoothstep(0.16, 0.46, max(f2.x, f2.y))) * clamp(1.0 + 2.2 * uGleam.w, 0.0, 1.0); if (wk > 0.0) { vec2 c = fract(w) - 0.5, i = floor(w), r = fract(sin(i * vec2(12.9898, 78.233)) * 43758.5453); float o = step(0.5, fract((i.x + i.y) * 0.5)); vec2 g = c * mix(vec2(0.9, 2.2), vec2(2.2, 0.9), o);
vec3 a = cross(hy, m.n), b = cross(m.n, hx), tu = a * wx.x + b * wy.x, tv = a * wx.y + b * wy.y; float iv = inversesqrt(max(max(dot(tu, tu), dot(tv, tv)), 1e-20)); m.n = normalize(m.n + (tu * g.x + tv * g.y) * iv * 0.34 * wk * (1.0 - uCool)); m.col *= 1.0 + wk * (1.0 - uCool) * (0.10 - 0.62 * dot(c, c) + 0.16 * (mix(r.y, r.x, o) - 0.5)); } }`;if(late())yield;
 const COOL='m.col = mix(m.col, vec3(dot(m.col, vec3(0.35, 0.45, 0.20))) * vec3(0.95, 1.0, 1.06), 0.62 * uCool);';if(late())yield;
 const HAIR=`float hair = ct.b * (1.0 - cl); vec3 f9 = (vKeep.yzw - uFaceC) * uFaceM * 1000.0; float px9 = length(fwidth(f9)); if (hair > 0.01) { float raw9 = hair; vec3 d9 = f9 - uHairP[0]; float r9 = length(d9); d9 /= r9; vec3 a9 = d9 - uHairP[1], b9 = d9 - uHairP[2]; float q9 = max(0.5 * dot(a9, a9), 1e-3); vec2 z9 = vec2(dot(d9, uHairP[3]), dot(d9, uHairP[4])) / q9 - uHairZ; float l9 = length(z9), lod9 = log2(max(690.0 * px9 / (q9 * l9 * r9), 1.0)); vec3 h9 = textureLod(uHairs, vec2(atan(z9.y, z9.x), log(l9 + 1e-6) * uHairL) * 1.90986, lod9).rgb;
float full9 = min(raw9 / 0.56, 1.0), w9 = min(0.07 + 0.10 * lod9, 0.48), k9 = w9 * (1.3 - 2.6 * w9), st = 2.0 * (h9.r - 0.5), brow = smoothstep(-8.0, -15.0, f9.y) * smoothstep(-46.0, -40.0, f9.y) * (1.0 - smoothstep(51.0, 58.0, abs(f9.x))) * smoothstep(45.0, 55.0, f9.z + 0.3 * abs(f9.x)); hair = clamp(0.5 + (full9 * (1.0 + 2.0 * k9) - k9 - h9.g) / (2.0 * w9), 0.0, 1.0); hair *= (0.5 + hair * (1.5 - hair)) * smoothstep(0.0, 0.06, full9); tip9 = hair * (0.003 + 0.016 * h9.r * h9.r);
if (brow > 0.0) { float bx9 = abs(f9.x), sb9 = fxLine((f9.y * 0.80 + bx9 * 0.62) * 1.25 + 30.0) * 0.6 + fxLine((f9.y * 0.86 + bx9 * 0.50) * 2.7 + 70.0) * 0.4; hair = mix(hair, smoothstep(0.10, 1.00, raw9 + 0.35 * (sb9 - 0.5)) * (0.52 + 0.50 * mix(0.5, sb9, 1.0 - smoothstep(0.25, 0.9, px9 * 2.0))) * mix(0.55, 1.0, smoothstep(12.0, 25.0, bx9)) * (1.0 - 0.45 * smoothstep(38.0, 55.0, bx9)), brow); }
vec3 T9 = normalize(uTurnM * (uFaceM * (b9 / dot(b9, b9) - a9 / dot(a9, a9)))); m.n = normalize(m.n + normalize(cross(m.n, T9)) * ((h9.b - 0.5) * 0.9 * hair * (1.0 - brow))); T9 = normalize(T9 + m.n * (0.5 * st - dot(T9, m.n)));
vec3 kn9 = f9 - vec3(0.0, -82.0, -98.0); float dk9 = clamp((ct.b - 0.57) / 0.43, 0.0, 1.0) * (1.0 - 0.68 * smoothstep(4400.0, 2300.0, dot(kn9, kn9))); vec3 tint9 = uHairC * (1.55 - 1.20 * dk9 * dk9) * (1.0 + 0.75 * st * (1.0 - brow)) * (1.0 - 0.12 * brow); m.col = mix(m.col * (1.0 - 0.28 * min(1.2 * full9, 1.0) * (1.0 - brow)), tint9, hair); float th_ = dot(T9, normalize(uKey + V)), tv_ = dot(T9, normalize(vec3(0.2, 0.9, 0.4) + V)); hairS = hair * (1.0 - 0.8 * brow) * (tint9 * 2.2 + 0.018) * (pow(max(1.0 - th_ * th_, 0.0), 42.0) * uKeyC * 0.15 + pow(max(1.0 - tv_ * tv_, 0.0), 26.0) * 0.22); }`;if(late())yield;
 const FACE=`{ float d8 = dot(f9 + vec3(0.0, 55.0, -20.0), f9 + vec3(0.0, 55.0, -20.0)); if (d8 < 16000.0 && cl < 0.5) { float w8 = (1.0 - hair) * (1.0 - smoothstep(9000.0, 15000.0, d8)), ax8 = abs(f9.x); vec3 e8 = vec3(ax8 - uEye.x, f9.y - uEye.y, f9.z - uEye.z); float er = length(e8);

float ch = exp(-dot(vec2(ax8 - uEye.x - 6.0, f9.y - uEye.y + 35.0), vec2(ax8 - uEye.x - 6.0, f9.y - uEye.y + 35.0)) / 420.0) * step(20.0, f9.z), ns = exp(-dot(vec2(f9.x, f9.y + uNose.x), vec2(f9.x, f9.y + uNose.x)) / 150.0) * smoothstep(uNose.y - 26.0, uNose.y - 8.0, f9.z), ea = smoothstep(63.0, 70.0, ax8) * smoothstep(-90.0, -70.0, f9.y) * (1.0 - smoothstep(-25.0, -15.0, f9.y)), ro = exp(-pow((er - uEye.w - 3.5) / 5.0, 2.0));
m.col *= mix(vec3(1.0), vec3(1.0, 0.80, 0.74), w8 * min(1.0, 0.62 * ch + 0.66 * ns + 0.85 * ea)) * mix(vec3(1.0), vec3(0.93, 0.83, 0.80), w8 * 0.75 * ro);
float jaw = uLips.w * smoothstep(-88.0, -100.0, f9.y) * smoothstep(-158.0, -146.0, f9.y) * smoothstep(20.0, 45.0, f9.z + 0.4 * (-90.0 - f9.y)); m.col *= mix(vec3(1.0), vec3(0.86, 0.88, 0.90), w8 * jaw * (0.75 + 0.5 * (fract(sin(dot(floor(vUv * 2600.0), vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * (1.0 - smoothstep(0.2, 0.7, length(fwidth(vUv)) * 2600.0))));

float u8 = f9.x / uLips.y, q8 = max(1.0 - u8 * u8, 0.0), y8 = f9.y - uLips.x + 1.8 * u8 * u8, hi8 = uLips.z * pow(q8, 0.75) * (1.0 - 0.26 * exp(-u8 * u8 / 0.022)), lo8 = -1.18 * uLips.z * pow(q8, 0.60), lp = smoothstep(-0.9, 0.9, hi8 - y8) * smoothstep(-0.9, 0.9, y8 - lo8) * step(0.01, q8) * smoothstep(30.0, 50.0, f9.z) * w8;
m.col = mix(m.col, m.col * (y8 > 0.0 ? uLipC * 0.93 : uLipC), lp); m.col *= 1.0 - 0.55 * lp * exp(-y8 * y8 / 0.5) * smoothstep(1.0, 0.8, abs(u8)); m.rough = mix(m.rough, 0.42, lp); m.coat = mix(m.coat, 0.16, lp);

{ float la = (1.0 - smoothstep(0.5, 2.1, er - uEye.w)) * smoothstep(2.0, 5.0, e8.z); m.col = mix(m.col, vec3(0.055, 0.030, 0.022), w8 * la * (e8.y > 0.0 ? 0.92 : 0.50)); }

vec2 p8 = abs(vUv.x - uEyeUv.x) < abs(vUv.x - uEyeUv.z) ? vUv - uEyeUv.xy : vUv - uEyeUv.zw; float eb = length(p8) * 85.33; if (eb < 1.47) { float fw = max(fwidth(eb), 1e-4), an = atan(p8.y, p8.x), k8 = smoothstep(0.17, 0.30, eb) * (1.0 - smoothstep(0.32, 0.47, eb)), fb = 0.5 + 0.28 * sin(an * 41.0 + 2.0 * sin(an * 7.0)) + 0.22 * sin(an * 23.0 + 3.0 * sin(an * 3.0) + eb * 9.0); fb = mix(0.5, fb, 1.0 - smoothstep(0.01, 0.05, fw));
vec3 wh = mix(vec3(0.66, 0.615, 0.575), vec3(0.60, 0.40, 0.34), 0.75 * smoothstep(0.75, 1.25, eb)), ir = uIris * (0.50 + 1.00 * fb * k8 + 0.30 * k8) * (1.0 - 0.72 * smoothstep(0.37, 0.46, eb)); ir = mix(ir, vec3(0.004), smoothstep(fw, -fw, eb - 0.20)); vec3 ec = mix(wh, ir, smoothstep(max(fw, 0.02), -max(fw, 0.02), eb - 0.47)); float sh8 = mix(0.34, 1.0, smoothstep(6.4, 1.2, e8.y));
m.col = ec * sh8; m.rough = 0.35; m.coat = 0.0; m.open = max(m.open, 0.62); m.sun = max(m.sun, 0.35) * sh8; tn = 0.0; vec3 r8 = reflect(-V, gn); m.emi += vec3(1.0, 0.97, 0.92) * ((0.85 * smoothstep(0.955, 0.985, dot(r8, normalize(vec3(-0.42, 0.50, 0.76)))) + 0.10 * smoothstep(0.90, 0.99, dot(r8, normalize(vec3(0.55, -0.10, 0.83))))) * (0.4 + 0.6 * uGain.x)); } } }`;if(late())yield;
 const BODY=plain=>`${EARLY} float tip9 = 0.0;
{ m.coat = 0.07; vec3 gn = normalize(vN); gn *= sign(dot(gn, m.n)); vec4 t = texture2D(uSheet, vUv); vec3 e = t.rgb * 2.0 - 1.0; e *= abs(e); ${BARE} if (uGo.y > 0.5) { float q_ = 1.0 - smoothstep(0.0, 0.36, -vCut.y); e *= 1.0 - uHairQ * q_; t.a = mix(t.a, 1.0, 0.82 * uHairQ * q_); } if (uGo.w > 0.5) t.a = mix(t.a, 1.0, 0.85 * smoothstep(1.0, 0.35, -vCut.w));  m.n = normalize(m.n + uTurnM * e * uTurn.y); t.a = max(min(1.0, t.a * vFree), min(0.80, (vFree - 1.0) * 0.55)); vec3 ct = texture2D(uCloth, vUv).rgb; t.a = mix(t.a, clamp(vBake.x, 0.0, 1.0), step(0.5, ct.r * ct.g)); float ao = t.a / (1.0 - 0.56 * (1.0 - t.a)); m.open = min(1.0, ao * 1.04);
float k = 1.0 - ao, tn, tn_ = ct.g; float cl = smoothstep(0.44, 0.56, ct.r); tn = ct.g * (1.0 - cl); ${plain?PLAINHEM:HEM} vec3 hairS = vec3(0.0); ${HAIR} vec3 bare = mix(m.col, vec3(dot(m.col, vec3(0.35, 0.45, 0.20))) * vec3(0.95, 1.0, 1.06), 0.62 * uCool); m.col = mix(m.col * mix(vec3(1.0), vec3(0.85, 0.755, 0.69), tn), uClothC * (1.0 - 0.10 * tn_), cl); ${FACE} ${COOL} m.emi += hairS * m.open * (1.0 - 0.7 * uCool); m.col *= 1.0 + 0.42 * lip * cl; m.rough = mix(m.rough + 0.14 * tn, 0.86, cl); m.coat *= (1.0 - 0.9 * tn) * (1.0 - hair); ${plain?'':WEAVE} float ed = 1.0 - max(dot(m.n, V), 0.0); m.emi += bare * vec3(1.0, 0.96, 0.92) * (ed * ed * ed * ed * 0.20 * m.open * (1.0 - cl)) + uClothC * vec3(1.05, 1.02, 1.0) * (cl * m.open * 0.34 * ed * ed);    m.col *= mix(vec3(1.0), mix(vec3(0.90, 0.74, 0.66), vec3(0.93, 0.89, 0.85), cl), k * mix(0.6, 0.9, cl)); m.wrap = (0.15 + 0.10 * min(vBake.z, 0.3)) * (1.0 - cl); m.n = normalize(m.n + 0.34 * cl * uKey);    m.thin = 0.45 * vBake.z * uMore.y * (1.0 - cl); m.open = max(m.open, 0.24); m.emi += m.col * uKeyC * (0.045 * m.open * smoothstep(0.25, -0.75, m.n.y + 0.35 * dot(m.n, uKey))); m.coat *= (1.0 - cl) * (1.0 - 0.7 * tn);

${plain?'':`if (uGleam.w > 0.0 && m.coat > 0.01) { vec3 r_ = reflect(-V, normalize(gn + 0.4 * uTurnM * e * uTurn.y)); float s_ = max(dot(reflect(-V, m.n), uKey), 0.0), w_ = smoothstep(0.30, 0.85, dot(r_.xz, normalize(uKey.xz))) * smoothstep(-0.12, 0.18, r_.y) * (1.0 - smoothstep(0.70, 0.95, r_.y)); float f_ = 0.04 + 0.96 * ed * ed * ed * ed * ed; m.emi += uKeyC * (m.coat * uGleam.w * (min(f_, 0.35) * w_ * uGleam.x * min(1.0, m.open * 1.3) + min(f_, 0.06) * pow(s_, uGleam.z) * uGleam.y * m.sun)); }`} }
${CUT.replace('vCut.y','vCut.y - tip9')}
`;if(late())yield;
 const QUIET='m.col = mix(m.col, vec3(dot(m.col, vec3(0.35, 0.45, 0.20))) * mix(vec3(1.06, 0.98, 0.96), vec3(0.94, 0.98, 1.02), max(uCalm - 1.0, 0.0)), min(0.46 * uCalm, 0.85)) * (1.0 - 0.40 * uCalm);';if(late())yield;
 const ARMSKIN=`{ float a_ = uArmed * step(m.rough, 0.83); if (a_ > 0.0) { vec3 e9 = vKeep.yzw * 100.0; float fw = max(fwidth(e9.y), 1e-4), w1 = sin(e9.y * 1.30 + 1.7 * sin(e9.x * 1.10 + e9.z * 0.70)) * sin(e9.x * 1.70 + 1.3 * sin(e9.y * 0.90 + 2.0)), w2 = sin(e9.y * 3.70 + 1.9 * sin(e9.x * 2.90 + e9.z * 2.10 + 1.0)) * sin(e9.z * 3.10 + e9.x * 2.3 + 1.6 * sin(e9.y * 2.60));
m.col *= mix(vec3(1.0), vec3(1.0, 0.945, 0.915) + vec3(0.045, -0.050, -0.055) * w1 + vec3(0.020, -0.030, -0.030) * w2, a_);
float in_ = a_ * smoothstep(-0.6, 1.4, e9.z), bend = 0.22 * sin(e9.x * 1.2 + 0.6) + 0.09 * sin(e9.x * 3.4 + 1.0), y1 = e9.y - 0.35 - bend, y2 = e9.y + 1.05 + 0.8 * bend, y3 = e9.y + 0.30 - 0.6 * bend - 0.05 * sin(e9.x * 5.0), k1 = exp(-y1 * y1 / (0.0045 + fw * fw)), k2 = exp(-y2 * y2 / (0.0035 + fw * fw)), k3 = exp(-y3 * y3 / (0.0010 + fw * fw)), fade = 0.55 + 0.45 * sin(e9.x * 2.1 + 0.7), fold = in_ * max(max(k1 * (0.5 + 0.5 * fade), 0.75 * k2 * (1.1 - 0.7 * fade)), 0.30 * k3 * fade), deep = in_ * (0.5 * exp(-y1 * y1 * 9.0) + 0.4 * exp(-y2 * y2 * 10.0));
m.col *= mix(vec3(1.0), vec3(0.80, 0.60, 0.53), 0.80 * fold) * mix(vec3(1.0), vec3(0.97, 0.87, 0.83), deep); m.open *= 1.0 - 0.30 * fold; m.sun *= 1.0 - 0.35 * fold;
float v1 = e9.x + 1.9 - 0.45 * sin(e9.y * 0.42 + 0.8) - 0.12 * sin(e9.y * 1.3), v2 = e9.x - 1.5 - 0.40 * sin(e9.y * 0.36 + 2.6) - 0.10 * sin(e9.y * 1.1 + 1.0), v3 = e9.x + 0.62 * e9.y + 4.6 - 0.25 * sin(e9.y * 0.9), low = smoothstep(1.0, -2.5, e9.y); float vein = max(max(exp(-v1 * v1 * 26.0), exp(-v2 * v2 * 30.0)), 0.7 * exp(-v3 * v3 * 34.0) * smoothstep(-9.0, -7.0, e9.y) * low) * (0.55 + 0.45 * sin(e9.y * 0.55 + 1.0)) * smoothstep(-1.5, 0.8, e9.z) * smoothstep(11.0, 4.0, e9.y);
m.col *= mix(vec3(1.0), vec3(0.76, 0.86, 0.90), 0.62 * a_ * vein);
{ float lit9 = clamp(m.sun * max(dot(m.n, uKey), 0.0) * 1.6, 0.0, 1.0); m.col *= mix(vec3(1.0), vec3(1.12, 0.80, 0.63), a_ * (1.0 - lit9)); m.emi += m.col * vec3(0.060, 0.022, 0.012) * (a_ * (1.0 - lit9)); } } }`;if(late())yield;
 const SEAMED='uniform highp vec4 uSeam, uEdge, uEnd; varying highp vec4 vKeep;\n';if(late())yield;const GONE=`highp float gone9(highp vec3 p, float arm, float cloth) { highp float y = p.y - uEnd.x, q = max(0.0, uEnd.y - max(y, -0.012)), b = max(0.0, 0.002 - y), s = dot(uEdge, vec4(p, 1.0)); float w = smoothstep(0.35, 0.65, arm), rest = max(cloth, (1.0 - smoothstep(-0.004, 0.008, y)) * (1.0 - w)); s -= 10.0 * q * q * (1.0 - rest) * w * smoothstep(0.03, 0.0, uEnd.z); return s - mix(max(uEnd.z, 0.0), uEnd.z - uEnd.w * min(b, 0.5), rest) - 2.0 * b * w * (1.0 - cloth); }
`;if(late())yield;const KEEPAT=`vKeep = vec4(aBake.y, p - uArmE); sw9 = max(smoothstep(0.0, 0.012, uEnd.x + 0.002 - vKeep.z) * (1.0 - smoothstep(0.35, 0.65, aBake.y)), smoothstep(0.0, 0.05, dot(uSeam, vec4(vKeep.yzw, 1.0)))); `;if(late())yield;
 const KEEP=`if (uKeep.x > 0.0) { float c9 = smoothstep(0.76, 0.84, m.rough), i9 = vUv.y < 0.012 && vUv.x < 0.15 ? 1.0 : 0.0, y9 = vKeep.z - uEnd.x, f9 = dot(uSeam, vec4(vKeep.yzw, 1.0)), g9 = gone9(vKeep.yzw, vKeep.x, c9) + 0.16 * smoothstep(0.46, 0.36, uEnd.z) * max(smoothstep(0.10, 0.16, f9) * max(1.0 - c9, i9) * smoothstep(0.035, 0.020, y9), 0.5 * i9 * smoothstep(0.03, 0.07, dot(vKeep.yw, vec2(uSeam.z, -uSeam.x))) * max(smoothstep(-0.06, -0.10, y9), smoothstep(0.10, 0.07, f9))), d9 = clamp(fwidth(g9), 1e-5, 0.004), t9 = 0.0; if (uAR < 0.5) t9 = uKeep.y * smoothstep(0.0, mix(0.055, 0.003, uKeep.y * uKeep.y), g9); if (uAR > 0.5 || uKeep.y > 0.999) { fxCov *= clamp(0.5 - g9 / d9, 0.0, 1.0); m.n = normalize(mix(m.n, uTurnM * uEdge.xyz, 0.7 * exp(min(g9, 0.0) / max(0.0015, 1.2 * d9)))); } m.n = normalize(mix(m.n, normalize(vN), min(1.0, 1.6 * t9))); m.col *= 1.0 - t9; m.emi = mix(m.emi, vBk, t9); m.open *= 1.0 - t9; m.sun *= 1.0 - t9; m.coat *= 1.0 - t9; ${ARMSKIN} }\n`;if(late())yield;
 const CARD=`{ float d9 = (texture2D(uRim, vUv).r * 255.0 - 128.0) * 0.05 - 1.5 * min(1.0, 8.0 - 8.0 * uFaceS.y); fxCov *= clamp(0.5 + d9 / max(fwidth(d9), 1e-4), 0.0, 1.0); vec3 c9 = texture2D(uFace, vUv).rgb; m.col = mix(vec3(0.190, 0.050, 0.038), c9 * c9, uFaceS.y) * uFaceS.x; m.open = 0.8; m.sun *= 0.5; m.emi += m.col * 0.45 * min(1.0, uGain.x); }\n`;if(late())yield;
 const BACKS=`${KEEPAT} sway(p, n, aBake.y); { mat4 W9 = uSI * modelMatrix; if (dot(fxEye() - (W9 * vec4(uFaceO + uSeam.xyz * max(uEnd.z, 0.0), 1.0)).xyz, mat3(W9) * uEdge.xyz) < -0.02) on = 0.0; } p -= n * 0.0008 + uEdge.xyz * (0.004 * smoothstep(0.012, 0.0, uEnd.z)); n = uEdge.xyz; vLid = uGo.w * (uOpen.w - aStage.w * 2.0 - 0.006); vCol = vec4(mix(vec3(0.190, 0.050, 0.038), vec3(0.470, 0.265, 0.190), smoothstep(0.012, 0.0, uEnd.z)), 0.95); vCol.rgb = mix(vCol.rgb, vec3(0.022, 0.028, 0.036), max(smoothstep(0.06, 0.02, abs(dot(uSeam, vec4(vKeep.yzw, 1.0)))), smoothstep(0.20, 0.25, dot(uSeam, vec4(vKeep.yzw, 1.0))) * smoothstep(0.02, 0.05, vKeep.z - uEnd.x)) * smoothstep(0.03, 0.07, uEnd.z)); `;if(late())yield;const BACK='fxCov *= step(vLid, 0.0); float g9 = gone9(vKeep.yzw, vKeep.x, smoothstep(0.44, 0.56, texture2D(uCloth, vUv).r)); fxCov *= clamp(0.5 - g9 / clamp(fwidth(g9), 1e-5, 0.004), 0.0, 1.0); m.col *= uFaceS.x; m.open = 0.8; m.sun *= 0.4; m.emi += m.col * 0.45 * min(1.0, uGain.x);\n';if(late())yield;
 const SMILE=`{ vec3 c = ((vKeep.yzw - uFaceC) * uFaceM) * 1000.0; if (c.z > 30.0 && abs(c.x) < 60.0 && c.y > -150.0) { vec2 m8 = vec2(abs(c.x) - uLips.y - 1.0, c.y - uLips.x + 1.0), b8 = vec2(abs(c.x) - 11.0, c.y + 27.0); float m = exp(-dot(m8, m8) / 150.0), b = exp(-dot(b8, b8) / 150.0); p += uFaceM * (vec3(sign(c.x) * 0.9 * m, 2.7 * m + 1.6 * b, -1.0 * m) * 0.001); } } `;if(late())yield;
 const LINED=`vCut = uOpen - aStage * 2.0; vHem = 1.0; vWipe = vec2(dot(uWipe[0], vec4(p, 1.0)), dot(uWipe[1], vec4(p, 1.0))); float mask = aBake.y; sway(p, n, mask); vCol = vec4(uCol, 0.35); vBake.y = 0.0; n = -n;  `;if(late())yield;const LINING=`m.open *= 0.5; ${QUIET} float cut9 = min(vCut.x, vWipe.x * 8.0); ${CUT}`;if(late())yield;
 const DARK=`vCol = vec4(uCol, uRM.x); vBake = vec4(0.7, 0.0, 0.0, 0.0); n = -n;`;if(late())yield;const CLEAR=`vCol = vec4(uCol, uRM.x); vBake = vec4(1.0, 1.0 - aHid, 0.0, 0.0);`;if(late())yield;
 const HALF='#ifdef attribute\nuniform vec4 uHalf;\n#endif\n';if(late())yield;const HALVED=' vFt = min(vFt, (0.01 - dot(p, uHalf.xyz) - uHalf.w) * 40.0);';if(late())yield;
 const DARKBODY=`{ float e = 1.0 - clamp(dot(m.n, V), 0.0, 1.0); m.emi += vec3(0.020, 0.048, 0.090) * e * e * e; }`;if(late())yield;const FOOT='varying float vFt;\n#ifdef attribute\nuniform float uFoot;\n#endif\n';if(late())yield;const FOOTED=' vFt = (p.y - uFoot) * 8.0;';if(late())yield;const FEET='fxCov *= clamp(vFt, 0.0, 1.0); ';if(late())yield;const CLEARHEAD='uniform float uFaded;\n#ifdef attribute\nattribute float aHid;\n#endif\n';if(late())yield;const CLEARBODY=`m.n = normalize(mix(V, m.n, m.sun)); m.sun = 1.0; { float e = 1.0 - abs(dot(m.n, V)); m.emi *= e * e; }`;if(late())yield;
 const X=MODELS.meta('shell');if(late())yield;
 const MID=set.midline={uniforms:{uMid:{value:MODELS.tex('ns_head','mid')},uMids:{value:MODELS.tex('ns_head','mids')},uMidB:{value:new THREE.Vector4(...MODELS.meta('ns_head').box)}},head:'uniform sampler2D uMid, uMids; uniform vec4 uMidB; ',
 body:at=>`{ vec2 u = (${at} - uMidB.xy) / uMidB.zw, e = min(u, 1.0 - u) * uMidB.zw; float w = k > 4 && k < 11 ? smoothstep(0.0, 0.10, e.x) * smoothstep(0.0, u.y < 0.5 ? 0.7 : 0.05, e.y) : 0.0; vec3 c = texture2D(uMid, u).rgb; m.col = mix(m.col, c * c * (0.80 + 0.20 * c), w); s = mix(s, vec3(0.0, texture2D(uMids, u).gb * 2.0 - 1.0), w); }`};if(late())yield;
 const WALL=`
attribute vec4 aW; attribute vec3 aS; uniform highp sampler2D uRing; uniform vec4 uAt, uTurn, uEdge9; uniform vec3 uMid; varying vec4 vS; varying vec3 vF, vT; varying vec2 vL0;
vec4 rg(float i, float j, int q) { return texelFetch(uRing, ivec2(3 * int(mod(i, ${NU}.0)) + q, int(j)), 0); }
vec4 rat(float i, int q) { float a = uAt.x * ${NO-1}.0, j = min(floor(a), ${NO-2}.0); return mix(rg(i, j + uAt.y, q), rg(i, j + 1.0 + uAt.y, q), a - j); }
float leaps(float i) { float a = uAt.x * ${NO-1}.0, j = min(floor(a), ${NO-2}.0); vec3 d = rg(i, j + uAt.y, 0).xyz - rg(i, j + 1.0 + uAt.y, 0).xyz; return dot(d, d); }
`;if(late())yield;const WALLED=`
{ float iu = p.x; vec4 c = rat(iu, 0), e = rat(iu, 1); vec3 tn = rat(iu + 1.0, 0).xyz - rat(iu - 1.0, 0).xyz, E = vec3(c.w, e.xy); if (KIND == 2 && uAt.x < 0.995 && (dot(tn, tn) > 0.0005 || leaps(iu) > 0.0013)) E *= 0.001; tn = normalize(tn); float L = length(E);
vec3 h = E / L, f = normalize(cross(tn, h)) * uAt.z, sk = -e.z * h + sqrt(max(0.0, 1.0 - e.z * e.z)) * f, tg = normalize(h - sk * dot(h, sk));
float in0 = min(1.0, L / 0.012), rest = max(L - 0.0046 * in0, 0.0), fat = rest * e.w * (KIND == 3 ? clamp(0.84 + 0.16 * sin(iu * 0.147 + 1.0) + 0.10 * sin(iu * 0.41) + 0.06 * sin(iu * 1.13 + 2.0), 0.5, 1.0) : 1.0), mus = (rest - fat) * (KIND == 3 ? 1.0 - 0.80 * min(uDraw, 1.0) : 1.0), s = aW.x * in0 + aW.y * fat + aW.z * mus, big = min(1.0, L / 0.02);
float stp = 0.0;
#if KIND == 1

if (aW.z > 0.05) { stp = aW.w > -0.003 ? 0.0062 : 0.0; if (aW.z < 0.2) s = aW.x * in0 + aW.y * fat + 0.02 * mus; }
#endif
float mv = 1.0 - smoothstep(0.90, 0.995, uAt.x); p = aW.x < 0.0 && aW.y + aW.z == 0.0 ? c.xyz + (tg * aW.x * (0.3 + 0.7 * mv) + sk * mix(0.00015, aW.w, mv)) * in0 : c.xyz + h * s + f * (aW.w + stp) * big;
#if KIND == 1

if (aW.y + aW.z == 0.0 && aW.x < 0.0014) p = c.xyz + h * 0.0013 * in0 + f * min(aW.x, 0.0);
#endif
n = aS.x < -1.5 ? sk : aS.x < -0.5 ? normalize(sk + f * 0.8) : normalize(f + h * aS.y); if (stp > 0.0 && aW.z < 0.2) n = normalize(f * 0.25 - h); vF = p; vT = tn; vS = vec4(s / in0, s - 0.0046 * in0, fat, mus); vL0.x = aS.z; vec4 k4 = rat(iu, 2); float tk = clamp((uTurn.x > 0.5 ? uTurn.x - 1.0 : uTurn.x) * 8.0 - uAt.w, 0.0, 3.0), lit = tk < 1.0 ? mix(k4.x, k4.y, tk) : tk < 2.0 ? mix(k4.y, k4.z, tk - 1.0) : mix(k4.z, k4.w, tk - 2.0); vBake = vec4(aS.z, aW.x < 0.0 ? mix(lit, 1.0, 0.4) : lit, 0.0, 0.0); p += uMid; vL0.y = dot(uEdge9, vec4(p, 1.0)); sway(p, n, KIND == 3 ? 1.0 : 0.0); vCol = vec4(uCol, 0.5); }
`;if(late())yield;
 const NECK=`uniform mat3 uHead; uniform vec4 uNeck; uniform vec2 uPipe;
#define NKIN(d) clamp(0.5 - (d) / pw, 0.0, 1.0)
float nkOval(vec2 p, vec2 c, vec2 r) { vec2 q = (p - c) / r; float l = length(q); return (l - 1.0) * l / max(length(q / r), 1e-3); }
`;if(late())yield;
 const EDGED=at=>`{ float w9 = ${at}; fxCov *= clamp(w9 / clamp(fwidth(w9), 1e-7, 0.01) + 0.5, 0.0, 1.0); float d9 = 0.30 + 0.70 * smoothstep(-0.002, 0.030, w9); m.col *= d9; m.emi *= d9; }`;if(late())yield;
 const CUTFACE=`
{ float s = vS.x, t = vS.y; vec3 at = vF + uMidF; float up = smoothstep(0.35, 0.65, abs(vT.y)); vec2 w1 = vec2(at.y, t + at.z * 0.3) * 20.0, w2 = vec2(at.x, t + at.z * 0.3) * 20.0; vec4 g = meat(w2, w1, up); float fat = vS.z, mus = vS.w, u = (t - fat) / max(mus, 1e-4), k;

vec3 yl = mix(vec3(0.84, 0.58, 0.27), vec3(0.93, 0.70, 0.36), g.g); yl = mix(vec3(0.93, 0.79, 0.57), yl, smoothstep(0.04, 0.40, g.r)); yl = mix(yl, vec3(0.60, 0.20, 0.10), 0.35 * smoothstep(0.93, 0.99, g.g)); float hh = sqrt(g.r) * 0.0012;

vec3 rd = mix(vec3(0.33, 0.055, 0.040), vec3(0.47, 0.10, 0.070), g.a); rd = mix(vec3(0.62, 0.34, 0.27), rd, smoothstep(0.02, 0.30, g.b)); float wv = u + 0.10 * sin(at.y * 61.0 + at.x * 47.0) * sin(at.y * 23.0 - at.x * 31.0) + 0.05 * (g.b - 0.5), sh = abs(fract(wv * 2.6 + 0.35) - 0.5) / 2.6 * mus;
float aslant = up * max(t - fat, 0.0) * (0.85 + 0.50 * sin(at.y * 43.0 + (at.x > uMidF.x ? 1.9 : 0.0))); vec4 rb = texture2D(uRibs, (at.xy - vec2(0.0, aslant) - uBox.xy) / uBox.zw); float rd0 = (rb.r * 255.0 - 128.0) / 127.0 * 0.008 + 0.0016 * sin(at.y * 71.0 + at.x * 23.0), deep = rb.g * 0.04, chest = rb.a; vec3 white = vec3(0.70, 0.49, 0.40); float torn = smoothstep(0.30, 0.95, 0.5 + 0.28 * mix(sin(at.x * 57.0), sin(at.y * 57.0), up) + 0.24 * mix(sin(at.x * 139.0 + 1.0), sin(at.y * 139.0 + 1.0), up));

#if KIND == 0
float tm = t - fat, belly = (1.0 - smoothstep(0.35, 0.65, chest)) * smoothstep(1.32, 1.26, at.y), mx = rb.b * 0.1;
#define WV(a, b) mix(sin(at.x * a + b), sin(at.y * a + b), up)
if (belly > 0.0) {
float st = 1.0 - smoothstep(0.054, 0.062, mx), wh = max(1.0 - smoothstep(0.0025, 0.0050, mx), exp(-pow((mx - 0.060) / 0.0045, 2.0)) * 0.9), lay = u * 3.0 + 0.16 * WV(83.0, 0.0) + 0.10 * WV(211.0, 1.0), li = floor(lay), lf = abs(lay - floor(lay + 0.5)) / 3.0 * mus;
float fine = clamp(1.0 + 2.2 * uGleam.w, 0.0, 1.0); vec4 al = g; if (fine > 0.0) al = mix(g, meat(vec2(at.x * 7.0, tm * 85.0), vec2(at.y * 7.0, tm * 85.0), up), fine); vec3 mid = mix(vec3(0.40, 0.085, 0.060), vec3(0.58, 0.19, 0.145), al.g) * (0.80 + 0.35 * smoothstep(0.05, 0.4, al.b)), sheets = li == 1.0 ? mid : rd * (li < 1.0 ? 1.12 : 0.86);
sheets = mix(sheets, vec3(0.66, 0.42, 0.33), 0.75 * torn * (1.0 - min(1.0, smoothstep(0.0002, 0.0007, lf) + step(2.5, lay) + step(lay, 0.3)))); vec3 straight = rd * vec3(1.10, 1.05, 1.05); vec3 bl = mix(sheets, straight, st); float sheath = 1.0 - smoothstep(0.0003, 0.0008, min(tm, mus - tm)); bl = mix(bl, white, max(sheath * (0.25 + 0.6 * torn) * st, wh * 0.85)); rd = mix(rd, bl, belly); }
if (belly < 1.0) {
float fine = clamp(1.0 + 2.2 * uGleam.w, 0.0, 1.0); vec4 sl = g; if (fine > 0.0) sl = mix(g, meat(vec2((at.x + tm * 0.8) * 60.0, (tm - at.x * 0.5) * 14.0), vec2((at.y + tm * 0.8) * 60.0, (tm - at.y * 0.5) * 14.0), up), fine); vec3 bt = mix(vec3(0.36, 0.075, 0.055), vec3(0.62, 0.23, 0.18), sl.g) * (0.82 + 0.3 * smoothstep(0.04, 0.35, sl.b)); float f1 = abs(u - 0.36 - 0.03 * WV(97.0, 0.0)) * mus; vec3 ch = mix(rd * 1.05, bt, step(0.36 + 0.03 * WV(97.0, 0.0), u)); ch = mix(ch, white, 0.6 * torn * (1.0 - smoothstep(0.0002, 0.0007, f1))); rd = mix(ch, rd, belly); }

{ float fs = fat * (0.60 + 0.07 * WV(57.0, 0.0) + 0.04 * WV(131.0, 0.0)); yl = mix(yl, vec3(0.93, 0.80, 0.60), (1.0 - smoothstep(0.0002, 0.0006, abs(t - fs))) * smoothstep(0.009, 0.013, fat) * 0.45 * torn); }
#endif
vec3 c = mix(yl, rd, smoothstep(-0.0004, 0.0004, t - fat + 0.0015 * (g.r - 0.5))); float hm = sqrt(g.b) * 0.0006; hh = mix(hh, hm, smoothstep(-0.0008, 0.0008, t - fat)); float ro = t < fat ? 0.52 : 0.46; vec3 low = vec3(0.0);
c = mix(c, vec3(0.50, 0.21, 0.17), smoothstep(mus - 0.0011, mus - 0.0005, t - fat));
#if KIND == 0

{ float br = 1.0 - smoothstep(0.018, 0.026, mx), vy = 0.5 + 0.5 * sin(at.y * 97.0 + step(uMidF.x, at.x) * 1.3), half_ = min(0.44 * mus, mix(0.0021 + 0.0028 * vy, 0.0062, br)), mid = vS.z + mix(0.68, 0.56, br) * mus, dy = abs(t - mid + 0.0006 * WV(140.0, 0.0)), e = min(rd0, 0.0085), r2 = half_ * sqrt(clamp(1.0 - pow(1.0 - clamp(e / mix(0.0066, 0.0045, br), 0.0, 1.0), 2.0), 0.0, 1.0)), q = r2 - dy, fw = max(fwidth(q), 1e-5);
float isB = clamp(q / fw + 0.5, 0.0, 1.0) * step(0.0001, rd0) * (1.0 - belly); if (isB > 0.0) { vec4 g2 = meat(w2 * 3.8 + 0.3, w1 * 3.8 + 0.3, up); vec3 sp = mix(vec3(0.60, 0.31, 0.20), vec3(0.83, 0.62, 0.45), smoothstep(0.86, 0.34, g2.r)), bn = mix(vec3(0.92, 0.86, 0.75), sp, smoothstep(0.0006, 0.0012, q + 0.0003 * (g2.g - 0.5))); float gs = rb.b * (1.0 - belly); bn = mix(bn, mix(vec3(0.80, 0.76, 0.68), vec3(0.66, 0.68, 0.64), smoothstep(0.0, 0.0025, q)), gs);
c = mix(c, bn, isB); hh = mix(hh, 0.0005 * smoothstep(0.0, 0.001, q) - 0.0007 * smoothstep(0.34, 0.86, g2.r) * smoothstep(0.0007, 0.0011, q) * (1.0 - gs), isB); ro = mix(ro, mix(0.55, 0.38, gs), isB); } }
#endif
#if KIND == 2
if (vS.z + vS.w < 0.0002) fxCov = 0.0;
#endif
#if KIND == 1 || KIND == 2
#if KIND == 2
if (dot(vF, uHead[1]) > 0.042 + (dot(vF, uHead[2]) - 0.09) * 0.36)
#endif
{ float b = t - fat, rim = min(b, mus - 0.0006 - b); vec3 bn = mix(vec3(0.92, 0.85, 0.72), mix(vec3(0.52, 0.22, 0.14), vec3(0.88, 0.71, 0.54), smoothstep(0.86, 0.34, g.b)), smoothstep(0.0013, 0.0018, rim)); vec3 sc = mix(vec3(0.70, 0.36, 0.26), vec3(0.84, 0.60, 0.38), smoothstep(0.1, 0.5, g.r)); c = mix(sc, bn, smoothstep(-0.0003, 0.0003, b)); c = mix(c, vec3(0.70, 0.56, 0.52), smoothstep(mus - 0.0009, mus - 0.0005, b)); hh = mix(hh * 0.5, 0.0006 * g.b * smoothstep(0.0011, 0.0017, rim), smoothstep(-0.0008, 0.0008, b)); ro = 0.5; }
#endif
#if KIND == 2

if (dot(vF, uHead[1]) < -0.080) { vec2 h = vec2(dot(vF, uHead[0]), dot(vF, uHead[2])); float pw = max(length(fwidth(h)), 1e-5), zv = uNeck.x, hv = uNeck.y, zc = uNeck.z, hc = uNeck.w, d, e; vec3 film = white * vec3(1.0, 0.92, 0.84), sp = mix(vec3(0.52, 0.22, 0.14), vec3(0.88, 0.71, 0.54), smoothstep(0.86, 0.34, g.b)), rim = vec3(0.92, 0.85, 0.72), nk = mix(rd * 0.8, film, 0.16);
d = min(min(nkOval(h, vec2(0.036, zv + 0.011), vec2(0.0095, 0.017)), nkOval(h, vec2(0.0215, zv + 0.001), vec2(0.0068, 0.0085))), min(nkOval(h, vec2(0.0150, zc - hc - 0.013), vec2(0.0120, 0.0110)), min(nkOval(h, vec2(0.0340, zc - 0.010), vec2(0.0110, 0.0165)), nkOval(h, vec2(0.0165, zc - hc - 0.034), vec2(0.0170, 0.0080)))));
nk = mix(nk, film, NKIN(d - 0.0004) * 0.75); nk = mix(nk, rd * (0.92 + 0.3 * g.a), NKIN(d + 0.0003));
e = nkOval(h, vec2(0.0165, uPipe.x - 0.003), vec2(0.0058, 0.0105)); nk = mix(nk, mix(film, vec3(0.42, 0.115, 0.075) * (0.85 + 0.3 * g.g), NKIN(e + 0.0004)), NKIN(e));
e = length(h - vec2(0.0205, zv + hv + 0.0045)) - 0.0040; nk = mix(nk, mix(vec3(0.80, 0.42, 0.34), vec3(0.20, 0.012, 0.010), NKIN(e + 0.0010)), NKIN(e)); e = nkOval(h, vec2(0.0290, zv + hv + 0.0030), vec2(0.0052, 0.0066)); nk = mix(nk, mix(vec3(0.36, 0.33, 0.44), vec3(0.075, 0.012, 0.030), NKIN(e + 0.0006)), NKIN(e));
e = length(max(abs(h - vec2(0.0, zv)) - vec2(0.0070, hv - 0.0030), 0.0)) - 0.0030; d = length(h - vec2(0.0165, zv - 0.0045)) - 0.0052; e = min(e, d); nk = mix(nk, mix(rim, sp, smoothstep(0.0008, 0.0013, -e)), NKIN(e)); e = d + 0.0032; nk = mix(nk, vec3(0.20, 0.012, 0.010), NKIN(e));
e = nkOval(h, vec2(0.0, zc), vec2(0.0088, hc)); d = min(e - 0.0030, length(max(abs(h - vec2(0.0, zc - hc - 0.0085)) - vec2(0.0012, 0.0070), 0.0)) - 0.0014); nk = mix(nk, mix(rim, sp, smoothstep(0.0008, 0.0013, -d)), NKIN(d)); nk = mix(nk, vec3(0.80, 0.62, 0.42), NKIN(e)); e = nkOval(h, vec2(0.0, zc), vec2(0.0062, hc * 0.66)); nk = mix(nk, vec3(0.86, 0.80, 0.72), NKIN(e)); e = nkOval(h, vec2(0.0024, zc), vec2(0.0016, hc * 0.36)); nk = mix(nk, vec3(0.62, 0.50, 0.46), NKIN(e) * 0.8);
e = nkOval(h, vec2(0.0, uPipe.x - uPipe.y - 0.0032), vec2(0.0082, 0.0026)); nk = mix(nk, mix(vec3(0.62, 0.25, 0.20), vec3(0.34, 0.06, 0.05), NKIN(e + 0.0014)), NKIN(e));
e = length(h - vec2(0.0, uPipe.x)) - uPipe.y; nk = mix(nk, mix(vec3(0.74, 0.70, 0.62), vec3(0.62, 0.22, 0.18), NKIN(e + 0.0018)), NKIN(e)); e += 0.0030; d = NKIN(e); nk = mix(nk, vec3(0.10, 0.018, 0.014), d);
k = smoothstep(fat, fat + 0.0010, t); c = mix(c, nk, k); hh = mix(hh, 0.0003 * g.b, k); ro = mix(ro, 0.48, k); }
#elif KIND == 3
c = mix(yl, vec3(0.78, 0.62, 0.52), smoothstep(-0.0002, 0.0002, t - fat)); c = mix(c, vec3(0.190, 0.034, 0.030), smoothstep(0.0006, 0.0012, t - fat));
{ vec4 g3 = meat(w2 * 2.3 + 0.2, w1 * 2.3 + 0.2, up); c *= 0.90 + 0.18 * g3.g; c = mix(c, vec3(0.70, 0.24, 0.15), 0.30 * smoothstep(0.55, 0.95, g3.g) * smoothstep(0.4, 0.9, g.g) * step(t, fat)); }
#endif
vec3 skn = vec3(0.80, 0.54, 0.40); k = 0.80 * (1.0 - smoothstep(0.0012, 0.0036, s + 0.0014 * (g.r - 0.5)));
c = mix(c, skn, k); hh = mix(hh, 0.0, k); ro = mix(ro, 0.5, k);
k = 1.0 - smoothstep(0.0011, 0.0014, s);
c = mix(c, uCol0, k); ro = mix(ro, 0.62, k);
hh *= 1.0 - k;
{ vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, m.n), r2 = cross(m.n, dx); float dt = dot(dx, r1); float px = length(fwidth(vP)), hx = clamp(dFdx(hh) * uScale, -px, px), hy = clamp(dFdy(hh) * uScale, -px, px); vec3 gd = sign(dt) * (hx * r1 + hy * r2); m.n = normalize(abs(dt) * m.n - gd * 0.45 * (1.0 - smoothstep(0.0004, 0.0016, px / uScale))); }
m.col = c; m.rough = ro; m.metal = 0.0; m.wrap = 0.35; m.coat = KIND == 3 ? 0.35 * (1.0 - k) : m.coat; m.thin = 0.25 * (1.0 - k); m.open = vBake.x; m.sun = vBake.y; ${QUIET} ${EDGED('vL0.y')} }
`;if(late())yield;
 const FIBRES=`
{ vec4 a = texture2D(uMeat, vec2(vUv.x * 7.1, vUv.y * 0.9)), b = texture2D(uMeat, vec2(vUv.x * 18.6 + 0.3, vUv.y * 2.1)); float red = smoothstep(0.42, 0.75, 1.0 - m.col.g / max(m.col.r, 1e-3)), f = 0.6 * a.b + 0.4 * b.b;
m.col *= mix(1.0, 0.72 + 0.5 * f, red); m.col = mix(m.col, vec3(0.58, 0.36, 0.30), 0.28 * red * (1.0 - smoothstep(0.02, 0.22, a.b))); m.rough += 0.12 * (0.5 - f);
if (uEnds > 0.0) { float k = mix(1.0, smoothstep(0.01, 0.20, vUv.y) * smoothstep(0.98, 0.72, vUv.y), uEnds); m.col *= k; m.coat *= k; m.emi += (1.0 - k) * vec3(0.012, 0.022, 0.040); fxCov *= clamp(k * 5.0, 0.0, 1.0); } }
`;if(late())yield;
 const CUTTINT='if (k == 6) s = vec3(min(s.r, 0.0) * 1.25 + max(s.r, 0.0) * 0.25, s.gb * 1.8); m.col *= k == 12 ? vec3(1.30, 1.38, 1.34) : k == 13 || k == 14 ? vec3(0.74, 0.66, 0.68) : k == 15 ? vec3(1.12, 1.16, 1.10) : k == 22 ? vec3(0.70, 0.60, 0.62) : k == 3 || k == 4 ? vec3(1.06) : k == 6 ? vec3(1.10, 0.98, 0.96) : vec3(1.0); if (k > 22 && k < 27) m.col *= mix(vec3(0.30, 0.17, 0.17), vec3(1.16, 1.10, 1.10), smoothstep(0.10, 0.72, m.open));';if(late())yield;
 const SECTION=`
{ fxCov *= smoothstep(0.004, 0.014, abs(dot(m.n, V))); vec3 s = mix(vec3(0.5), texture2D(uCut, vUv).rgb, smoothstep(0.02, 0.26, vFlat.x)) * 2.0 - 1.0; int k = int(vK + 0.5);
${CUTTINT} m.col *= s.r > 0.0 ? mix(vec3(1.0), uPale[k], s.r) : mix(vec3(1.0), uDark[k], -s.r);
${MID.body('vUv * vec2(24.5, 38.0) - vec2(10.0, 20.0)')}
vec3 q1 = dFdx(vP), q2 = dFdy(vP), a = cross(q2, m.n), b = cross(m.n, q1); vec2 u1 = dFdx(vUv), u2 = dFdy(vUv); vec3 tu = a * u1.x + b * u2.x, tv = a * u1.y + b * u2.y; float iv = inversesqrt(max(max(dot(tu, tu), dot(tv, tv)), 1e-20)); m.n = normalize(m.n - (tu * s.g + tv * s.b) * iv * 0.42); m.rough = clamp(m.rough * (1.0 - 0.18 * s.r), 0.08, 1.0);
float fc = max(dot(m.n, V), 0.0), look = smoothstep(0.30, 0.92, fc); m.open = max(m.open, 0.46 + 0.42 * fc); m.sun = max(m.sun, 0.34 * fc * fc); m.emi += m.col * (0.09 + 0.24 * smoothstep(0.30, -0.10, dot(m.n, uKey))) * min(1.0, uGain.x * 1.087); m.col *= uLit; m.emi *= uLit; m.coat *= smoothstep(0.32, 0.85, fc); m.rough = mix(max(m.rough, 0.95), m.rough, look); ${EDGED('vFlat.y')} }
`;if(late())yield;
 const HAIRCUT=`
{ fxCov *= smoothstep(0.004, 0.014, abs(dot(m.n, V))); highp vec2 P9 = vHair.xy; highp float w9 = max(fwidth(P9.x) + fwidth(P9.y), 1e-3) * 0.7, all9 = vHair.z + vHair.w, L9, k9, S9, own9, along; vec2 T9, K9 = (P9 - uKnot.xy) / max(uKnot.zw, 1e-3); float r9 = uKnot.z > 0.0 ? length(K9) : 9.0, rim9 = 1.0;
if (r9 < 1.05) { float a9 = atan(K9.y, K9.x); L9 = r9 * 5.4 + a9 / 6.28319 + 0.22 * sin(2.0 * a9); k9 = floor(L9); S9 = a9 - 6.28319 * k9; own9 = hv(vec2(S9 * 0.8, 3.0)); T9 = normalize(vec2(-K9.y, K9.x)); along = S9 * r9 * uKnot.z; S9 *= 2.2; rim9 = 1.0 - 0.6 * smoothstep(0.93, 1.05, r9); }
else { float a9 = atan(-0.77 * P9.x - 0.64 * P9.y, 0.77 * P9.y - 0.64 * P9.x); along = a9 * 95.0; S9 = along * 0.05; L9 = vHair.z / max(all9, 0.5) * min(all9, 16.0) / 4.2 + 0.55 * hv(vec2(along * 0.035, 0.7 * vHair.z / max(all9, 0.5))) + 0.12 * sin(along * 0.07); k9 = floor(L9); own9 = hv(vec2(k9 * 1.37 + 0.5, S9 * 0.35)); T9 = normalize(vec2(-P9.y, P9.x)); rim9 = uKnot.z > 0.0 ? 1.0 - 0.6 * smoothstep(1.22, 1.05, r9) : 1.0; }
float f9 = L9 - k9; if (r9 < 1.05) k9 = 0.0;
float slit9 = mix(0.30, 1.0, smoothstep(0.25, 0.75, hv(vec2(S9 * 0.55 + k9 * 3.0, 5.0)))), lock9 = mix(0.85, mix(slit9, 1.0, pow(max(sin(3.14159 * f9), 0.0), 0.6)), smoothstep(3.2, 0.9, w9));
float n0 = hv(vec2(f9 * 3.1 + k9 * 7.0 + 0.6 * hv(vec2(S9 * 0.5, k9)), S9 * 0.6)), n1 = mix(0.5, hv(vec2(f9 * 8.0 + k9 * 7.0, S9)), smoothstep(1.3, 0.45, w9)), n2 = mix(0.5, hv(vec2(f9 * 19.0 + k9 * 11.0, S9 * 1.7 + 9.0)), smoothstep(0.60, 0.20, w9)), n3 = mix(0.5, hv(vec2(f9 * 44.0 + k9 * 5.0, S9 * 2.6)), smoothstep(0.20, 0.07, w9));
n0 = smoothstep(0.15, 0.85, n0); n1 = smoothstep(0.10, 0.90, n1);
float c9 = dot(T9, vec2(0.45, 0.89)) + 0.40 * (n0 - 0.5) + 0.25 * (n1 - 0.5) + 0.30 * (own9 - 0.5), sh9 = pow(max(1.0 - c9 * c9, 0.0), 8.0), lum9 = lock9 * (0.72 + 0.40 * own9) * (0.22 + 0.52 * n0 + 0.56 * n1 + 0.34 * n2 + 0.22 * n3) * (0.60 + 0.40 * smoothstep(0.0, 5.0, vHair.z)) * rim9;
fxCov *= smoothstep(0.0, max(1.2 * w9, 0.12), vHair.w - 0.75 * hv(vec2(along * 1.3, 2.0)) - 0.9 * hv(vec2(along * 0.23, 7.0)) + 0.35 + 2.0 * smoothstep(7.0, 3.0, all9));
m.col = uHairC * (1.45 * lum9) + (uHairC * 1.9 + 0.020) * (sh9 * (0.10 + 0.95 * n1 * (0.4 + 0.6 * n0) + 0.5 * (n2 - 0.5)) * lock9 * rim9); m.coat = 0.0; m.rough = 0.9;
float fc = max(dot(m.n, V), 0.0); m.open = max(m.open, 0.46 + 0.42 * fc); m.sun = max(m.sun, 0.34 * fc * fc); m.emi += m.col * (0.09 + 0.24 * smoothstep(0.30, -0.10, dot(m.n, uKey))) * min(1.0, uGain.x * 1.087); m.col *= uLit; m.emi *= uLit; ${EDGED('vFlat.y')} }
`;if(late())yield;
 const TUFTHEAD=`#ifdef attribute
attribute vec3 aTip; attribute vec4 aAt, aCol; uniform float uHairW, uHairN;
#endif
varying vec4 vTuft;
`;if(late())yield;const TUFTMOVE=`
{ float a = uTurn.x * 8.0, i = floor(a), f = a - i; vec4 k0 = aCol, k1 = aKind / 255.0; int j = int(i), r = j == 7 ? 0 : j + 1; vBake = vec4(0.9, mix(j < 4 ? k0[j] : k1[j - 4], r < 4 ? k0[r] : k1[r - 4], f), 0.0, 0.0); vCol = vec4(1.0, 1.0, 1.0, 0.85);
vec3 q = p + aTip, n_ = n; float off = uGo.y > 0.5 ? uOpen.y - aStage.y * 2.0 + 0.012 : -1.0; if (uGo.z > 0.5) off = max(off, min(uOpen.z - aStage.z * 2.0, dot(uWipe[1], vec4(p, 1.0)) * 8.0)); sway(p, n, 0.0); sway(q, n_, 0.0); q -= p;
vec4 v_ = modelViewMatrix * vec4(p, 1.0); vec3 V_ = normalize(-(transpose(mat3(modelViewMatrix)) * v_.xyz)); float mm = 1000.0 * length(v_.xyz) / (length(modelViewMatrix[0].xyz) * uPx * projectionMatrix[1][1]), face = dot(n, V_), full = aAt.w * smoothstep(0.30, 0.12, face) * smoothstep(-0.10, 0.0, face) * smoothstep(0.85, 0.35, mm) * step(off, 0.0);
vTuft = vec4(aAt.x * uHairN * 0.5 + aAt.z * 60.0, aAt.y, full, aAt.z); if (full > 0.01) p += q * aAt.y - n * (0.10 * length(q) * aAt.y * aAt.y) + normalize(cross(n, V_)) * (aAt.x * uHairW); }
`;if(late())yield;const TUFTS=`{ float i = floor(vTuft.x), c = vTuft.x - i, fw = max(fwidth(vTuft.x), 1e-4); vec3 r = fract(sin(vec3(i * 12.9898, i * 78.233, i * 39.425) + vTuft.w * 90.0) * 43758.5453); float u = vTuft.y / (0.35 + 0.65 * r.x), hw = 0.10 * sqrt(max(1.0 - u, 0.0)); c = abs(c - 0.5 - 0.5 * (r.y - 0.5) * (1.0 + 0.5 * u)) * 1.0;
fxCov *= step(u, 1.0) * step(r.z, vTuft.z) * clamp(0.5 + (max(hw, 0.6 * fw) - c) / fw, 0.0, 1.0); m.col = uHairC * (0.95 + 0.95 * r.y); m.coat = 0.0; m.rough = 0.9; m.open = 0.95; m.emi += m.col * 0.32; m.col = mix(m.col, vec3(dot(m.col, vec3(0.35, 0.45, 0.20))) * vec3(0.95, 1.0, 1.06), 0.62 * uCool); }
`;if(late())yield;
 const HAIRHEAD=`uniform vec3 uHairC; uniform vec4 uKnot; highp float hh(highp vec2 p) { highp vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
highp float hv(highp vec2 p) { highp vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + vec2(1.0, 1.0)), f.x), f.y); }
`;if(late())yield;
 const combed=(geo,list,mid)=>{
 const P=geo.attributes.position,U=geo.attributes.aUv,[low,wide]=geo.userData.box,at=i=>[1000*(low[2]+P.getZ(i)*wide[2]-mid[2]),1000*(low[1]+P.getY(i)*wide[1]-mid[1])],near=new Map(),row=new Map(),E=new Map(),D=new Map(),gap=(i,j)=>{const a=at(i),b=at(j);return Math.hypot(a[0]-b[0],a[1]-b[1]);};
 for(let i=0;i<list.length;i+=3)for(let a=0;a<3;a++){const k=list[i+a];let q=near.get(k);if(!q)near.set(k,q=new Set());q.add(list[i+(a+1)%3]);q.add(list[i+(a+2)%3]);}
 let now=[...near.keys()].filter(k=>U.getY(k)<1e-4),deep=0;for(const k of now){row.set(k,0);E.set(k,0);}
 const by=(k,r)=>{let best=-1,l=1e9;for(const j of near.get(k))if(row.get(j)===r){const d=gap(k,j);if(d<l){l=d;best=j;}}return[best,l];};
 for(;now.length;deep++){const next=new Set();for(const k of now)for(const j of near.get(k))if(!row.has(j))next.add(j);for(const k of next){const[j,l]=by(k,deep);E.set(k,E.get(j)+l);}for(const k of next)row.set(k,deep+1);now=[...next];}
 for(let r=deep;r>=0;r--)for(const[k,q]of row)if(q===r){const[j,l]=by(k,r+1);D.set(k,j<0?0:D.get(j)+l);}
 const out=new Float32Array(4*P.count),box=[1e9,-1e9,1e9,-1e9];for(const k of row.keys()){const[x,y]=at(k),e=E.get(k),d=D.get(k);out.set([x,y,e,d],4*k);if(e+d>20){box[0]=Math.min(box[0],x);box[1]=Math.max(box[1],x);box[2]=Math.min(box[2],y);box[3]=Math.max(box[3],y);}}
 for(const[k,r]of row)if(!r){const j=by(k,1)[0],f=.005*Math.min(1,Math.max(0,(D.get(k)-1)/3));if(j<0||!f)continue;const a=at(k),b=at(j),l=Math.hypot(a[0]-b[0],a[1]-b[1]),to=v=>Math.min(1,Math.max(0,v));P.setXYZ(k,to(P.getX(k)-.4*f/wide[0]),to(P.getY(k)+f*(a[1]-b[1])/l/wide[1]),to(P.getZ(k)+f*(a[0]-b[0])/l/wide[2]));}
 return{at:new THREE.BufferAttribute(out,4),knot:box[1]>box[0]?[(box[0]+box[1])/2,(box[2]+box[3])/2,(box[1]-box[0])/2,(box[3]-box[2])/2]:[0,0,0,0]};
 };if(late())yield;
 const PROF=[[-.0038,0,0,-.0016,-2,1],[-.0012,0,0,.0002,-2,1],[-.0004,0,0,.0005,-2,1],[.0002,0,0,.0002,-1,1],[.0007,0,0,0,0,1],[.0012,0,0,0,0,.95],[.0014,0,0,-.0002,0,.92],[.0046,0,0,.0002,0,.95],[.0046,.04,0,.0006,0,.96],[.0046,.25,0,.0018,0,1],[.0046,.55,0,.0021,0,1],[.0046,.85,0,.0014,0,.9],[.0046,1,0,0,0,.7],[.0046,1,.1,-.0004,0,.7],[.0046,1,.35,.0004,0,.8],[.0046,1,.7,.0005,0,.75],[.0046,1,.95,0,0,.6],[.0046,1,1,-.0012,0,.5],[.0046,1,.99,-.005,0,.3],[.0046,1,.96,-.011,0,.1]];if(late())yield;
 const band=(yield*(function*(){
 const R=PROF.length;if(late())yield;const n=(NU+1)*R;if(late())yield;const P=new Float32Array(3*n);if(late())yield;const N=new Float32Array(3*n);if(late())yield;const W=new Float32Array(4*n);if(late())yield;const A=new Float32Array(3*n);if(late())yield;const I=[];if(late())yield;const at=q=>q[0]+q[1]*.014+q[2]*.012;if(late())yield;
 for(let i=0;i<=NU;i++){if(late())yield;for(let r=0;r<R;r++){if(late8())yield;const q=PROF[r],a=PROF[Math.max(0,r-1)],b=PROF[Math.min(R-1,r+1)],k=i*R+r,d=Math.max(at(b)-at(a),2e-4);P[3*k]=i;N[3*k+2]=1;W.set(q.slice(0,4),4*k);A.set([q[4],r>R-4?(r-R+4)*1.2:Math.max(-1.6,Math.min(1.6,-(b[3]-a[3])/d)),q[5]],3*k);if(i<NU&&r<R-1)I.push(k,k+1,k+R,k+1,k+R+1,k+R);}}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.BufferAttribute(N,3));if(late())yield;g.setAttribute('aW',new THREE.BufferAttribute(W,4));if(late())yield;g.setAttribute('aS',new THREE.BufferAttribute(A,3));if(late())yield;g.setIndex(I);if(late())yield;return g;
 })());if(late())yield;
 const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};if(late())yield;
 const ways9=H=>{const V3=a=>new THREE.Vector3(...a),K9=V3(H.to).normalize(),S9=V3(H.from).normalize(),U9=V3([0,1,0]).cross(K9).normalize(),W9=K9.clone().cross(U9),q=1-S9.dot(K9);return{uHairP:{value:[V3([-H.mid,0,0]),K9,S9,U9,W9]},uHairZ:{value:new THREE.Vector2(S9.dot(U9)/q,S9.dot(W9)/q)}};};if(late())yield;
 const GLEAM={value:new THREE.Vector4(10,90,60,0)};if(late())yield;
 const COOLED={value:0};if(late())yield;
 const CLOTH={value:new THREE.Color('#5a6a7b').convertSRGBToLinear()};if(late())yield;
 for(const w of['w','m']){if(late())yield;
 const g=fig[w]=new THREE.Group(),front={value:0},foot={value:-9},half={value:new THREE.Vector4(0,0,0,-1)},share={value:1},bare={value:1},meat={value:1},ends={value:0},go=v4(),turn=v4(),turnM={value:new THREE.Matrix3()},open=v4(),calm={value:0},cutBall=v4(),ball=v4(),x=X[w],col=w==='w'?'#ecd3c1':'#e3c6b1';turn.value.y=1;
 for(const i of[0,1]){if(late8())yield;MODELS.geo('shell',w+['','_lining'][i]).setAttribute('aStage',new THREE.BufferAttribute(MODELS.arr('shell',w+'_stage'+i),4,true));}
 const near=MODELS.geo('shell',w),hollow=MODELS.geo('shell',w+'_lining'),V=a=>({value:new THREE.Vector3(...a)}),hm=x.move.head,am=x.move.arm,move={value:new THREE.Vector2()},M={uEl:V(am.slice(0,3)),uHinge:V(am.slice(3,6)),uFore:V(am.slice(6,9)),uHeadC:V(hm.slice(0,3)),uHeadV:V(hm.slice(3,6)),uHeadY:{value:new THREE.Vector2(hm[6],hm[7])},uMove:move,uArmS:V(FITS[w].arm.shoulder),uArmE:V(FITS[w].arm.elbow),uDraw:{value:0}},wipe={value:[new THREE.Vector4(0,0,0,9),new THREE.Vector4(0,0,0,9)]},keep={value:new THREE.Vector2()},alone={value:0},A9=FITS[w].arm,U={uTurn:turn,uTurnM:turnM,uOpen:open,uGo:go,uWipe:wipe,...M},VS='#ifdef attribute\n'+SWAY+'#endif\n';
 const H9=SETS.shell.faces[w],C9=x.balls.head[0],face={uFaceM:{value:new THREE.Matrix3().fromArray(x.axes)},uFaceC:V([0,1,2].map(i=>C9[i]+H9.mid*.001*x.axes[i]-A9.elbow[i])),...ways9(H9),uHairC:{value:new THREE.Color(H9.hair).convertSRGBToLinear()},uHairs:{value:MODELS.tex('shell','hair',{repeat:true})},uHairL:{value:H9.along},uHairQ:{value:H9.along<1? .92:.25},uIris:{value:new THREE.Color(H9.iris).convertSRGBToLinear()},uLipC:V(H9.lip),uEye:{value:new THREE.Vector4(...H9.eye)},uEyeUv:{value:new THREE.Vector4(...H9.uv)},uLips:{value:new THREE.Vector4(...H9.lips)},uNose:{value:new THREE.Vector2(...H9.nose)}};
 const E9=MODELS.meta('shell_end')[w],seam={value:new THREE.Vector4(...E9.n,E9.n.reduce((a,b,i)=>a+b*A9.elbow[i],0)-E9.d)},edge={value:seam.value.clone()},end={value:new THREE.Vector4(E9.pit-A9.elbow[1],E9.up,9,0)};
 const clay=(part,plain)=>FX.solid(set,{geo:near,hole:ball,col,rough:.64,thin:.35,wrap:.25,uv:true,near:1,soft:true,part,grain:{tile:2,scale:62,bump:.34,col:.07,rough:.16},uniforms:Object.assign({uSheet:{value:MODELS.tex('shell',w)},uCloth:{value:MODELS.tex('shell',w+'_cloth')},uClothC:CLOTH,uGleam:GLEAM,uCool:COOLED,uKeep:keep,uArmed:alone,uSeam:seam,uEdge:edge,uEnd:end},face,U),head:HEAD+VS+'#ifdef attribute\nuniform vec3 uFaceC; uniform mat3 uFaceM; uniform vec4 uLips;\n#endif\nuniform vec2 uKeep;\n'+SEAMED,fhead:'uniform sampler2D uSheet, uCloth, uHairs; uniform mat3 uTurnM, uFaceM; uniform vec2 uHairZ; uniform vec3 uClothC, uFaceC, uHairP[5], uHairC, uIris, uLipC; uniform vec4 uGleam, uEye, uEyeUv, uLips; uniform vec2 uNose; uniform float uCool, uArmed, uHairL, uHairQ; float fxLine(float x) { float i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f); return mix(fract(sin(i * 12.9898) * 43758.5453), fract(sin((i + 1.0) * 12.9898) * 43758.5453), f); } '+GONE,move:KEEPAT+SMILE+KEYED+CUTAT,body:BODY(plain)+KEEP}),skin=clay(bare);
 const lining=cuts=>FX.solid(set,{geo:hollow,...cuts,col:'#a8564c',rough:.6,wrap:.3,part:bare,side:THREE.BackSide,uniforms:{...U,uCalm:calm},head:HEAD+VS,fhead:'uniform float uCalm; ',move:LINED,body:LINING}),lined=lining({near:1,soft:true});
 const tuft=(yield*(function*(){
 const I=MODELS.arr('shell',w+'_tuft'),A=near.attributes,[lo,wi]=near.userData.box,n=I.length,v=6*n,P=new Float32Array(3*v),N=new Float32Array(3*v),T=new Float32Array(3*v),Q=new Float32Array(4*v),C=new Uint8Array(4*v),D=new Uint8Array(4*v),S=new Uint16Array(4*v),J=new Uint16Array(12*n),st=MODELS.arr('shell',w+'_stage0'),F=ways9(H9).uHairP.value,M=new THREE.Matrix3().fromArray(x.axes).transpose(),long=H9.along<1;let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
 const p=new THREE.Vector3(),q=new THREE.Vector3(),nn=new THREE.Vector3(),a=new THREE.Vector3(),t=new THREE.Vector3();
 for(let i=0;i<n;i++){if(late8())yield;
 const k=I[i],e=[A.aN.getX(k),A.aN.getY(k)];p.set(lo[0]+A.position.getX(k)*wi[0],lo[1]+A.position.getY(k)*wi[1],lo[2]+A.position.getZ(k)*wi[2]);nn.set(e[0],e[1],1-Math.abs(e[0])-Math.abs(e[1]));if(nn.z<0){const s=-nn.z;nn.x-=Math.sign(nn.x)*s;nn.y-=Math.sign(nn.y)*s;}nn.normalize();
 q.set(p.x-C9[0],p.y-C9[1],p.z-C9[2]).multiplyScalar(1000).applyMatrix3(M);q.x-=H9.mid;q.normalize();t.copy(q).sub(F[2]);t.multiplyScalar(1/t.lengthSq());a.copy(q).sub(F[1]);t.addScaledVector(a,-1/a.lengthSq()).applyMatrix3(M.clone().transpose());t.addScaledVector(nn,-t.dot(nn)).normalize();a.crossVectors(nn,t);const turn=(rnd()-.5)*(long? .5:.9),lift=long? .10+.20*rnd():.30+.45*rnd(),l=long? .012+.012*rnd():.0034+.0026*rnd(),own=rnd(),full=long? .35+.35*rnd():.75+.25*rnd();t.multiplyScalar(Math.cos(turn)).addScaledVector(a,Math.sin(turn)).addScaledVector(nn,lift).normalize().multiplyScalar(l);
 for(let c=0;c<6;c++){if(late8())yield;const o=6*i+c;p.toArray(P,3*o);nn.toArray(N,3*o);t.toArray(T,3*o);Q.set([c&1?1:-1,(c>>1)/2,own,full],4*o);for(let j=0;j<4;j++){if(late8())yield;C[4*o+j]=A.aCol.array[4*k+j];D[4*o+j]=A.aKind.array[4*k+j];S[4*o+j]=st[4*k+j];}}for(let c=0;c<2;c++){if(late8())yield;J.set([0,1,2,1,3,2].map(j=>6*i+2*c+j),12*i+6*c);}
 }
 const g9=new THREE.BufferGeometry();for(const[k,b]of[['position',new THREE.BufferAttribute(P,3)],['normal',new THREE.BufferAttribute(N,3)],['aTip',new THREE.BufferAttribute(T,3)],['aAt',new THREE.BufferAttribute(Q,4)],['aCol',new THREE.BufferAttribute(C,4,true)],['aKind',new THREE.BufferAttribute(D,4,A.aKind.normalized)],['aStage',new THREE.BufferAttribute(S,4,true)]]){if(late8())yield;g9.setAttribute(k,b);}g9.setIndex(new THREE.BufferAttribute(J,1));
 const m=new THREE.Mesh(g9,(late()?(yield):0,FX.solid(set,{rough:.85,wrap:.3,near:1,soft:true,part:bare,side:THREE.DoubleSide,uniforms:{...U,uHairC:face.uHairC,uCool:COOLED,uHairW:{value:long? .0036:.003},uHairN:{value:long?4:5}},head:'uniform vec4 uTurn, uOpen, uGo, uWipe[2];\n#ifdef attribute\nattribute vec4 aKind, aStage;\n#endif\n'+VS+TUFTHEAD,fhead:'uniform vec3 uHairC; uniform float uCool; ',move:TUFTMOVE,body:TUFTS})));m.name='fringe '+w;m.frustumCulled=m.visible=false;g.add(m);return m;
 })());
 const mesh=new THREE.Mesh(near,(late()?(yield):0,skin)),inner=new THREE.Mesh(hollow,(late()?(yield):0,lined));mesh.userData.skins=[skin,clay(bare,true)];inner.renderOrder=1;g.add(mesh);inner.visible=false;g.add(inner);inner.userData.skins=[lined,lining({})];
 {const s=hollow.attributes.aStage.array,a=hollow.index.array,stay=[],go=[];for(let i=0;i<a.length;i+=3){if(late8())yield;(Math.max(s[4*a[i]],s[4*a[i+1]],s[4*a[i+2]])>=32768?stay:go).push(a[i],a[i+1],a[i+2]);}inner.userData.stay=stay.length;a.set(stay);a.set(go,stay.length);}
 for(const[q,n]of[[hollow,'lining '+w+', never cut'],[near,'skin '+w+', plain']]){if(late8())yield;const x=new THREE.Mesh(q,(late()?(yield):0,(q===near?mesh:inner).userData.skins[1]));x.visible=false;x.name=n;g.add(x);}
 const part=(name,hid)=>{const g0=MODELS.geo('shell',w+name),q=new THREE.BufferGeometry();if(hid!==undefined&&!g0.attributes.aHid)g0.setAttribute('aHid',new THREE.BufferAttribute(MODELS.arr('shell',w+'_hid'+hid),1,true));for(const n in g0.attributes)q.setAttribute(n,g0.attributes[n]);q.setIndex(g0.index);q.userData=g0.userData;q.boundingBox=g0.boundingBox;q.boundingSphere=g0.boundingSphere;return q;};
 const G={near:1,part:share},back=part('_night'),dark=new THREE.Mesh(back,(late()?(yield):0,FX.solid(set,{...G,geo:back,col:'#080e1a',rough:.95,wrap:.2,soft:true,side:THREE.BackSide,uniforms:{uFoot:foot,uHalf:half},head:FOOT+HALF,move:DARK+FOOTED+HALVED,body:FEET+DARKBODY}))),forms=[dark];dark.userData.form=-3;dark.userData.rows=x.rows.night;mesh.geometry=part('');mesh.geometry.setAttribute('aStage',near.attributes.aStage);mesh.geometry.setAttribute('aHem',new THREE.BufferAttribute(MODELS.arr('shell',w+'_hem'),1,true));mesh.geometry.setAttribute('aLow',new THREE.BufferAttribute(MODELS.arr('shell',w+'_low'),4,true));mesh.geometry.setAttribute('aLift',new THREE.BufferAttribute(MODELS.arr('shell',w+'_lift'),2,true));mesh.geometry.setAttribute('aSoft',new THREE.BufferAttribute(MODELS.arr('shell',w+'_soft'),2,true));const whole=mesh.geometry,less=new THREE.BufferGeometry();for(const n in whole.attributes){if(late8())yield;less.setAttribute(n,whole.attributes[n]);}less.setIndex(new THREE.BufferAttribute(MODELS.arr('shell',w+'_less'),1));less.boundingBox=whole.boundingBox;less.boundingSphere=whole.boundingSphere;less.userData=whole.userData;const limb=new THREE.BufferGeometry();{const I=whole.index.array,B=whole.attributes.aBake,b=new Uint8Array(B.count),T=[];const Q9=whole.attributes.position,[low9,wide9]=whole.userData.box;for(let i=0;i<b.length;i++){if(late8())yield;v3.set(low9[0]+Q9.getX(i)*wide9[0],low9[1]+Q9.getY(i)*wide9[1],low9[2]+Q9.getZ(i)*wide9[2]);b[i]=B.getY(i)>.34||v3.y>E9.pit-.004&&v3.x*E9.n[0]+v3.y*E9.n[1]+v3.z*E9.n[2]<E9.d+.004?1:0;}for(let t=0;t<I.length;t+=3){if(late8())yield;if(b[I[t]]||b[I[t+1]]||b[I[t+2]])T.push(I[t],I[t+1],I[t+2]);}for(const n in whole.attributes){if(late8())yield;limb.setAttribute(n,whole.attributes[n]);}limb.setIndex(new THREE.BufferAttribute(I.constructor.from(T),1));limb.boundingBox=whole.boundingBox;limb.boundingSphere=whole.boundingSphere;limb.userData=whole.userData;}
 {const s=near.attributes.aStage.array,gone=(a,i,k)=>s[4*a[i]+k]<32100&&s[4*a[i+1]+k]<32100&&s[4*a[i+2]+k]<32100;mesh.userData.cuts=[];for(const l of[whole,less,limb]){if(late8())yield;const a=l.index.array,H=[],K=[],T=[];for(let i=0;i<a.length;i+=3){if(late8())yield;(gone(a,i,2)?H:gone(a,i,0)?T:K).push(a[i],a[i+1],a[i+2]);}a.set(H);a.set(K,H.length);a.set(T,H.length+K.length);mesh.userData.cuts.push([H.length,H.length+K.length]);}}
 const bald=l=>{const s=near.attributes.aStage.array,a=l.index.array,k=mesh.userData.cuts[l===whole?0:1],T=[],cut=[0,0],q=new THREE.BufferGeometry();for(let i=0;i<a.length;i+=3){if(i===k[0])cut[0]=T.length;if(i===k[1])cut[1]=T.length;if(!(s[4*a[i]+1]<32100&&s[4*a[i+1]+1]<32100&&s[4*a[i+2]+1]<32100))T.push(a[i],a[i+1],a[i+2]);}if(k[1]>=a.length)cut[1]=T.length;for(const n in l.attributes)q.setAttribute(n,l.attributes[n]);q.setIndex(new THREE.BufferAttribute(a.constructor.from(T),1));q.boundingBox=l.boundingBox;q.boundingSphere=l.boundingSphere;q.userData=l.userData;mesh.userData.cuts.push(cut);return q;};
 mesh.userData.lists=[whole,less,limb,bald(whole),bald(less)];const ended=[less,limb].map(l=>{const q=new THREE.BufferGeometry();for(const n of['position','aN','aUv','aBake','aCol','aStage'])q.setAttribute(n,l.attributes[n]);q.setIndex(l.index);q.userData=l.userData;q.boundingBox=l.boundingBox;q.boundingSphere=l.boundingSphere;return q;}),faceS={value:new THREE.Vector2(1,1)},card=new THREE.BufferGeometry(),F9=(geo,side,own,fhead,move,body,head='')=>FX.solid(set,{geo,hole:ball,rough:.9,wrap:.25,uv:true,near:1,soft:true,part:bare,side,uniforms:{...M,uFaceS:faceS,...own},head,fhead:'uniform vec2 uFaceS; '+fhead,move,body});
 {const P=[],h=MODELS.meta('shell_end').wide/2;const Nn=[],Uu=[],T=[],R=48;for(let j=0;j<=R;j++){if(late8())yield;for(const a of[-1,1]){if(late8())yield;const b=2*j/R-1,p=E9.o.map((v,i)=>v+(E9.e1[i]*a+E9.e2[i]*b)*h),y=p[1]-E9.pit,q=Math.max(0,E9.up-Math.max(y,0)),o=5*q*q;P.push(...p.map((v,i)=>v+E9.n[i]*o));Nn.push(...E9.n);Uu.push((a+1)/2,1-j/R);if(j<R&&a<0){const k=2*j;T.push(k,k+1,k+3,k,k+3,k+2);}}}
 card.setAttribute('position',new THREE.Float32BufferAttribute(P,3));card.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));card.setAttribute('aUv',new THREE.Float32BufferAttribute(Uu,2));const turned=new THREE.Vector3(...E9.e1).cross(new THREE.Vector3(...E9.e2)).dot(new THREE.Vector3(...E9.n))<0;if(turned)for(let i=0;i<T.length;i+=3){if(late8())yield;[T[i+1],T[i+2]]=[T[i+2],T[i+1]];}card.setIndex(T);}
 const endFace=new THREE.Mesh(card,(late()?(yield):0,F9(card,THREE.FrontSide,{uFace:{value:MODELS.tex('shell_end',w)},uRim:{value:MODELS.tex('shell_end',w+'_rim')}},'uniform sampler2D uFace, uRim; ','',CARD))),endBack=new THREE.Mesh(ended[1],(late()?(yield):0,F9(near,THREE.BackSide,{uSeam:seam,uEdge:edge,uEnd:end,uCloth:{value:MODELS.tex('shell',w+'_cloth')},uFaceO:V(E9.o),uOpen:open,uGo:go},'uniform sampler2D uCloth; '+GONE,BACKS,BACK,VS+SEAMED+'varying float vLid;\n#ifdef attribute\nattribute vec4 aStage; uniform vec4 uOpen, uGo; uniform vec3 uFaceO;\n#endif\n')));
 endFace.name='end '+w;endBack.name='end, behind '+w;for(const e of[endFace,endBack]){if(late8())yield;e.visible=false;e.frustumCulled=false;g.add(e);}
 const low={value:1};
 const see=(a,f,order,o,rows)=>{for(const first of f<0?[0]:[1,0]){const e=new THREE.Mesh(a,FX.glass(set,{...G,geo:a,...o,...(f<0?{uniforms:{uFoot:foot,uFront:front,uAxis:{value:new THREE.Vector2(x.mid[0][0],x.mid[0][1])}},head:CLEARHEAD+FOOT+'varying float vFold;\n#ifdef attribute\nuniform vec2 uAxis; uniform float uFront;\n#endif\n',move:CLEAR+FOOTED+' vFold = 1.0 - uFront * smoothstep(0.01, 0.05, p.z) * smoothstep(0.17, 0.12, abs(p.x - uAxis.x)) * smoothstep(0.34, 0.26, abs(p.y - uAxis.y));',body:FEET+CLEARBODY.replace('m.emi *= e * e;','m.emi *= e * e * vFold;')}:{uniforms:{uFaded:low,uFoot:foot},head:CLEARHEAD+FOOT,move:CLEAR.replace('1.0 - aHid, 0.0','1.0, aHid')+FOOTED,last:'gl_Position.z += projectionMatrix[3][2] * 0.012 * smoothstep(0.24, 0.14, aHid);',body:FEET+SETS.shell.milk.replace('MILK','vBake.z').replace(/LOW/g,'uFaded')})}));if(first){e.material.colorWrite=false;e.material.depthWrite=true;}e.renderOrder=order-.5*first;e.userData.form=f;e.userData.rows=rows;forms.push(e);}};
 for(const f of[-1,-2]){if(late8())yield;const c=part('_clear',0);if(f<-1)c.setIndex(new THREE.BufferAttribute(MODELS.arr('shell',w+'_clear1'),1));see(c,f,31,{col:'#cfe2f6',rough:.30,cover:.03,edge:.40,shine:.2,emi:[.46,.66,.92]},x.rows[f<-1?'clear1':'clear']);}
 for(const f of[0,1]){if(late8())yield;see(part(f?'_bones1':'_bones',f+1),f,30,{col:'#c9d6e4',rough:.5,cover:.04,edge:.50,shine:0,emi:[.40,.54,.70]},x.rows[f?'bones1':'bones']);}
 for(const a of forms){if(late8())yield;a.visible=false;g.add(a);}
 const r16=MODELS.arr('shell',w+'_ring'),f=new Float32Array(r16.length);for(let i=0;i<f.length;i++){if(late8())yield;const c=i%12;f[i]=r16[i]/32767*(c<3? .5:c<6? .1:1);}
 const course=[0,2].map(i=>{let lo=9,hi=-9,z=-9;for(let n=0;n<NU;n++){const o=12*((i*NO+NO-1)*NU+n);lo=Math.min(lo,f[o+1]);hi=Math.max(hi,f[o+1]);z=Math.max(z,f[o+2]);}return[x.mid[i][0],x.mid[i][2]+(i?0:.6*z),x.mid[i][1]+hi+.012,x.mid[i][1]+lo-.012];});
 const ring=new THREE.DataTexture(f,NU*3,NO*4,THREE.RGBAFormat,THREE.FloatType);ring.needsUpdate=true;
 const reach=[0,0];for(let i=0;i<NU;i++){if(late8())yield;const o=12*((NO-1)*NU+i);reach[0]=Math.max(reach[0],Math.abs(f[o]+x.mid[0][0])+.02);reach[1]=Math.max(reach[1],f[o+2]+x.mid[0][2]+.02);}g.userData.reach=reach;
 const wall=(i,part)=>{
 const at=v4();at.value.set(1,i*NO,(x.sign||[1,-1,-1,1])[i],[-1,-2,-3,-1][i]);const made=cuts=>FX.solid(set,{...cuts,rough:.5,thin:.2,wrap:.35,part,uniforms:{uEdge9:i===0?{value:wipe.value[0]}:i===2?{value:wipe.value[1]}:{value:new THREE.Vector4(0,0,0,9)},uGleam:GLEAM,uRing:{value:ring},uAt:at,uTurn:turn,uMid:{value:new THREE.Vector3(...x.mid[i])},uMidF:{value:new THREE.Vector3(...x.mid[i])},uMeat:{value:MODELS.tex('shell','meat',{repeat:true})},uRibs:{value:MODELS.tex('shell',w+'_ribs')},uBox:{value:new THREE.Vector4(...x.ribs)},uCol0:{value:new THREE.Color(col).convertSRGBToLinear()},uScale:{value:1},uCalm:i?{value:0}:calm,...(i===2?{uHead:{value:new THREE.Matrix3().fromArray(x.axes)},uNeck:{value:new THREE.Vector4(...x.neck)},uPipe:{value:new THREE.Vector2(x.neck[4],x.neck[5])}}:{}),...M},
 defines:{KIND:i},head:'varying vec4 vS; varying vec3 vF, vT; varying vec2 vL0;\n#ifdef attribute\n'+WALL.replace(/varying [^;]*; /g,'').replace(/varying vec2 vL0;/,'')+SWAY+'#endif\n',fhead:'uniform float uCalm; uniform vec4 uGleam; uniform sampler2D uMeat, uRibs; vec4 meat(vec2 a, vec2 b, float up) { if (up <= 0.0) return texture2D(uMeat, a); if (up >= 1.0) return texture2D(uMeat, b); return mix(texture2D(uMeat, a), texture2D(uMeat, b), up); } uniform vec4 uBox; uniform vec3 uMidF, uCol0; uniform float uScale; '+(i===2?NECK:''),move:WALLED,body:CUTFACE}),mat=made(i>1?{near:1,hole:ball}:{near:1});
 const a=new THREE.Mesh(band,mat);a.frustumCulled=false;a.visible=false;a.userData.at=at;g.add(a);if(!i){a.userData.skins=[mat,made({})];const x=new THREE.Mesh(a.geometry,a.userData.skins[1]);x.visible=false;x.name='wall '+w+', never cut';g.add(x);}return a;
 },walls=OPS.map((o,i)=>wall(i,bare));
 const cutGeo=MODELS.geo('shell',w+'_head'),hairGeo=new THREE.BufferGeometry();let knot=[0,0,0,0];
 {const I=cutGeo.index.array,K=cutGeo.attributes.aKind,kind=i=>Math.round(K.getX(i)*(K.normalized?255:1)),a=[],b=[];for(let i=0;i<I.length;i+=3){if(late8())yield;(kind(I[i])===X.cut.hair?b:a).push(I[i],I[i+1],I[i+2]);}for(const[q,l]of[[cutGeo,a],[hairGeo,b]]){if(late8())yield;q.setIndex(new THREE.BufferAttribute(new Uint16Array(l),1));}Object.assign(hairGeo.attributes,cutGeo.attributes);hairGeo.userData=cutGeo.userData;if(b.length){const c=combed(cutGeo,b,x.balls.head[0]);hairGeo.setAttribute('aHair',c.at);knot=c.knot;}}
 const cutFace=(geo,hole,cut)=>new THREE.Mesh(geo,FX.solid(set,{geo,hole,rough:.42,coat:.34,wrap:.26,uv:true,near:1,part:bare,side:THREE.DoubleSide,uniforms:{...M,...MID.uniforms,uAcross:V(x.axes.slice(0,3)),uEdge9:{value:wipe.value[1]},uLit:lit,uCut:{value:MODELS.tex('shell','cut')},uPale:{value:X.cut.pale.map(a=>new THREE.Vector3(...a))},uDark:{value:X.cut.dark.map(a=>new THREE.Vector3(...a))},...(cut?{uHairC:face.uHairC,uKnot:{value:new THREE.Vector4(...knot)}}:{})},head:(cut?'varying highp vec4 vHair;\n#ifdef attribute\nattribute highp vec4 aHair;\n#endif\n':'')+VS+'\n#ifdef attribute\nattribute vec4 aKind;\n#endif\nflat varying float vK; varying vec2 vFlat;\n#ifdef attribute\nuniform vec3 uAcross; uniform vec4 uEdge9;\n#endif\n',fhead:`${cut?HAIRHEAD:''}${MID.head}uniform sampler2D uCut; uniform float uLit; uniform vec3 uPale[${X.cut.pale.length}], uDark[${X.cut.pale.length}]; `,move:(cut?'vHair = aHair; ':'')+'vK = aKind.x; vFlat = vec2(abs(dot(n, uAcross)), dot(uEdge9, vec4(p, 1.0))); sway(p, n, 0.0);',body:cut?HAIRCUT:SECTION})),plate=cutFace(cutGeo,cutBall),whole_={value:new THREE.Vector4(0,0,0,0)},hair=cutFace(hairGeo,whole_,true);
 const flesh=new THREE.Mesh(MODELS.geo('shell',w+'_arm'),(late()?(yield):0,FX.solid(set,{geo:MODELS.geo('shell',w+'_arm'),rough:.4,coat:.2,wrap:.35,uv:true,near:1,soft:true,part:meat,uniforms:{...M,uEnds:ends,uMeat:{value:MODELS.tex('shell','meat',{repeat:true})}},head:VS,fhead:'uniform sampler2D uMeat; uniform float uEnds; ',move:'sway(p, n, 1.0);',body:FIBRES})));
 const vault=!x.sign?new THREE.Group():new THREE.Mesh(MODELS.geo('shell',w+'_vault'),(late()?(yield):0,FX.solid(set,{geo:MODELS.geo('shell',w+'_vault'),coat:.2,wrap:.3,near:1,soft:true,part:bare,uniforms:{...M,uOpen:open},head:VS+'varying float vGo;\n',fhead:'uniform vec4 uOpen; ',move:'vGo = aBake.y * 2.0; vBake.y = 0.15; sway(p, n, 0.0);',body:'fxCov *= fxEdge(vGo - uOpen.y);'})));
 for(const a of[plate,hair,flesh,vault]){if(late8())yield;a.visible=a.frustumCulled=false;g.add(a);}
 L.g.add(g);plate.name='plate '+w;hair.name='cut hair '+w;vault.name='vault '+w;mesh.name='skin '+w;yield*inTurn(walls,function*(a,i){a.name='wall '+OPS[i]+' '+w;});Object.assign(g.userData,{tuft,half,share,bare,meat,low,front,foot,go,calm,cutBall,ball,wipe,course,turn,turnM,mesh,forms,open,walls,inner,plate,hair,flesh,ends,vault,move,keep,alone,end,edge,seam,elbow9:A9.elbow,end9:E9,endFace,endBack,ended,faceS,draw:M.uDraw});
 }if(late())yield;
 const opened=set.opened={w:0,m:0};if(late())yield;set.given=w=>L.lw<-1.30? .38:SETS.shell.given(L.lw,opened[w],(ROOT[w]?ROOT[w].turn:0)-WAYS.nose.turn);if(late())yield;let nosed='';if(late())yield;
 const TRUNK={heart:1,liver:1};if(late())yield;
 const noseBall=(w,g,b,b2)=>{
 if(TRIP.view.organ==='nose')nosed=TRIP.view.who;const N=nosed===w&&GL.sets['nose:head'];b.set(0,0,0,0);b2.copy(b);if(!N||!N.level||!N.level.on)return;
 const W=WAYS.nose,r=set.given(w);if(r<.001)return;
 const at=z=>{v3.fromArray(FITS[w].site.nose);v3.z+=z;return v3.applyMatrix4(g.matrix).applyMatrix4(L.g.matrix);};L.g.updateMatrix();at(0);b.set(v3.x,v3.y,v3.z,Math.max(0,r*((W.size&&W.size[w])||1)*.985-.0008)*L.k);
 at(.09);b2.set(v3.x,v3.y,v3.z,.2*Math.max(0,r-.005)*L.k*sm((-.80-L.lw)/.08));
 };if(late())yield;
 const m4=new THREE.Matrix4();if(late())yield;const wiped=(o,g,c,by)=>{
 if(by<=0||by>=.999)return o.set(0,0,0,by>0?9:-9);const e=m4.multiplyMatrices(L.g.matrix,g.matrix).elements,k=Math.hypot(e[0],e[1],e[2]),z9=NETKIT.seat();by=by*(.55+.45*by*(3-2*by));v3.set(c[0],c[2]+(c[3]-c[2])*by,c[1]).applyMatrix4(m4);
 const dy=v3.y-.10,dz=v3.z-z9,l=Math.hypot(dy,dz)*k,ny=-dz/l,nz=dy/l;return o.set(ny*e[1]+nz*e[2],ny*e[5]+nz*e[6],ny*e[9]+nz*e[10],ny*(e[13]-.10)+nz*(e[14]-z9));
 };if(late())yield;
 const x9=new THREE.Vector3();if(late())yield;const fanned=(u,g)=>{
 const off=Math.max(0,u.end.value.z),f=sm(off/.10),n=v3.set(...u.end9.n);if(f<=0){u.edge.value.copy(u.seam.value);return;}const e=m4.multiplyMatrices(L.g.matrix,g.matrix).invert(),k=Math.min(u.draw.value,1.3),E=new THREE.Vector3(0,0,NETKIT.seat()).applyMatrix4(e),Q=new THREE.Vector3(...u.end9.o).addScaledVector(n,off);
 E.x-=.040*k;E.z+=.014*k;x9.set(0,1,0).addScaledVector(n,-n.y).cross(E.sub(Q)).normalize();if(x9.dot(n)<0)x9.negate();n.lerp(x9,f).normalize();u.edge.value.set(n.x,n.y,n.z,off-n.dot(Q.sub(x9.set(...u.elbow9))));
 };if(late())yield;
 const within=(w,u,far)=>{
 const s=GL.sets['muscle:mu_arm'],f=u.fibres||(u.fibres=s&&s.group.getObjectByName('arm '+w));if(!f)return;const G=f.geometry;if(u.kept===undefined){const P=G.attributes.position,[lo,wide]=G.userData.box,at=FITS[w].site.muscle,e=u.end9,A=FITS[w].arm,S=A.shoulder.map((v,i)=>(v-at[i])*1e3),D=A.elbow.map((v,i)=>(v-at[i])*1e3-S[i]),dd=D[0]*D[0]+D[1]*D[1]+D[2]*D[2],out=new Uint8Array(P.count),a=G.index.array,K=[],T=[];
 for(let i=0;i<P.count;i++){const p=[P.getX(i),P.getY(i),P.getZ(i)].map((v,j)=>lo[j]+v*wide[j]),q=Math.max(0,Math.min(1,((p[0]-S[0])*D[0]+(p[1]-S[1])*D[1]+(p[2]-S[2])*D[2])/dd)),b=S.map((v,j)=>v+D[j]*q),l=Math.hypot(p[0]-b[0],p[1]-b[1],p[2]-b[2]),tube=w==='m'?48:40,o=Math.max(0,l-tube),k=1-o/(o+tube);const c9=p.map((v,j)=>at[j]+(b[j]+(v-b[j])*k)*1e-3),y=c9[1]-e.pit,r=Math.max(0,e.up-Math.max(y,-.012));out[i]=c9[0]*e.n[0]+c9[1]*e.n[1]+c9[2]*e.n[2]-e.d-10*r*r-2*Math.max(0,.002-y)>-5e-4?1:0;}
 for(let i=0;i<a.length;i+=3)(out[a[i]]||out[a[i+1]]||out[a[i+2]]?T:K).push(a[i],a[i+1],a[i+2]);u.kept=K.length;u.all=a.length;G.setIndex(new THREE.BufferAttribute(a.constructor.from(K.concat(T)),1));}
 const c=far?u.kept:u.all;if(G.drawRange.count!==c)G.setDrawRange(0,c);
 };if(late())yield;
 return Object.assign(set,{
 mood:{top:'#2a2d33',low:'#1c1e22',pool:'#5b6068',size:1.4},params:Object.fromEntries(['w','m'].flatMap(w=>['open','glass','head','skull','arm'].map(k=>[w+'_'+k,0])).concat([['shell_a',1]])),
 update(S){
 if(!L.put(S))return;{const cool=S.org_pick>0?S.org_lift||0:0,d=(1-.26*cool)*(1-(TRIP.view.organ==='nose'? .985:.94)*SETS.shell.dusk());F_.gain(.92*d,.84*d,.6*d);{const l=Math.min(1,Math.max(0,(-1.187-TRIP.view.lw)/.026));lit.value=TRIP.view.organ==='nose'?1/Math.max(d,.015)*(1-.985*l*l*(3-2*l)):1;}COOLED.value=cool;{const lw=TRIP.view.lw,at=(a,b)=>Math.min(1,Math.max(0,(a-lw)/b)),q=TRIP.view.organ==='liver'?at(-.80,.08)+at(-.88,.08)+at(-.96,.12):TRIP.view.organ==='heart'?at(-.80,.06)+at(-.86,.06)+at(-.92,.05):TRIP.view.organ==='muscle'?at(-.64,.08)+at(-.70,.06)+at(-.75,.05):TRIP.view.organ==='nose'?at(-.98,.06)+at(-1.02,.05)+at(-1.06,.05):0;GLEAM.value.w=cool>.98?-2:d<.30?-1:(hallLight.now||0)*d*Math.min(1,(d-.30)*4)*(1-cool)*Math.max(0,1-q)-Math.max(0,q-1);}}
 set.group.scale.set(1,1,1);for(const w of['w','m']){
 const g=fig[w],u=g.userData,r=ROOT[w],on=r.on;g.visible=on>0;if(!g.visible)continue;
 figureAt(w,g);if(TRIP.view.organ==='liver'&&TRIP.view.who===w&&TRIP.view.lw<-1.58)g.position.x-=.06*sm((-1.58-TRIP.view.lw)/.20);u.turn.value.x=(((r.turn/360)%1)+1)%1;g.updateMatrixWorld();u.turnM.value.setFromMatrix4(g.matrix);
 const gl=Math.max(0,Math.min(1,S[w+'_glass']||0));(set.glass=set.glass||{})[w]=gl;u.bare.value=on*(1-sm(gl));u.share.value=on*sm(gl/.4);u.mesh.visible=gl<.999;u.mesh.material=u.mesh.userData.skins[GLEAM.value.w<=-2?1:0];if(u.clears!==gl>.001){u.clears=gl>.001;for(const m of[u.mesh,u.inner,...u.walls,u.plate,u.hair,u.flesh,u.vault])m.renderOrder=u.clears?40:m===u.inner?1:0;}
 const own=TRIP.view.who===w&&L.lw<(u.near?-.10:-.16);u.near=own;u.close=!!TRUNK[TRIP.view.organ]&&L.lw<(u.close?-1.02:-1.05);u.mesh.geometry=u.mesh.userData.lists[own&&TRIP.view.organ==='muscle'&&L.lw<(q=>q[0]-q[1]+(overRoom()? .019:-.001))(SETS.shell.LEAVE[+overRoom()])?2:own&&TRIP.view.organ==='muscle'&&overRoom()&&L.lw<-.80?0:own&&SETS.shell.dusk()<.7&&!(S.org_pick>0&&S.org_lift>.8)&&!u.close?0:1];{const q=TRIP.view.who===w&&TRIP.view.organ?Math.min(1,Math.max(0,(-.30-L.lw)/.28)):0;u.calm.value=q*q*(3-2*q);const o=TRIP.view.organ,head=o==='brain'||o==='nose';u.low.value=1-(head?0:.62)*u.calm.value;if(S.org_pick>0&&(!TRIP.view.who||TRIP.view.who===w)){const c=S.org_lift||0;u.low.value=Math.min(u.low.value,1-.72*c);u.calm.value+=(2.05-u.calm.value)*c;}}
 opened[w]=Math.max(0,Math.min(1,S[w+'_head']||0));noseBall(w,g,u.cutBall.value,u.ball.value);const hv=/^(nose|brain|)$/.test(TRIP.view.organ||'')?opened[w]:Math.max(0,Math.min(1,(opened[w]-.35)/.5));
 {const in_=TRIP.view.organ==='muscle'&&TRIP.view.who===w,a=in_?Math.min(1,Math.max(0,(-.70-L.lw)/.30)):0,ar=overRoom(),[from,over]=SETS.shell.LEAVE[+ar],k9=ar?Math.max(0,Math.min(1,(from-L.lw)/over)):.30*sm((-.95-L.lw)/.25)+.70*sm((from-L.lw)/over),leaves=in_&&ar,alone9=in_&&k9>.999;u.keep.value.set(a>0?9:0,k9);u.end.value.z=leaves? .46*Math.pow(1-k9,1.2)-.05*k9:-.05;u.end.value.w=.25+.40*sm(1-u.end.value.z/.10);
 if(in_)within(w,u,gl<.5&&(alone9||u.end.value.z<.06&&leaves));u.endFace.visible=u.endBack.visible=(leaves&&k9>0||alone9)&&gl<.999;if(u.endBack.visible){u.endBack.geometry=u.ended[+(k9>.999||leaves&&L.lw<from-over+.019)];u.faceS.value.set(ar? .62:.5*sm((from-over-L.lw)/.08),sm(1-u.end.value.z/.03));u.endFace.visible=u.end.value.z<.06;}u.draw.value=a>0?1.13*sm((-.74-L.lw)/.90):0;if(leaves)fanned(u,g);u.alone.value=a;const q=in_&&L.lw<-1.32?Math.min(1,(-1.32-L.lw)/.17):0;u.apart=q>0?Math.exp(2.6*sm(q)):1;if(q>0)set.group.scale.set(u.apart,u.apart,1);if(q>=1&&gl<.01)g.visible=false;}
 u.tuft.visible=own&&u.mesh.visible&&L.lw>-1.40&&!/^(muscle|heart|liver)$/.test(TRIP.view.organ||'')&&!(TRIP.view.organ==='nose'&&L.lw<-.75);
 const O_=TRIP.view.organ,foot=u.foot.value=own?SETS.shell.foot(w):-9;
 const bare9=O_==='muscle'&&own?Math.min(1,Math.max(0,(-.72-L.lw)/.24)):0,clear9=O_==='muscle'&&own?sm((-1.16-L.lw)/.24):0;if(bare9>0)u.low.value*=1-bare9;if(clear9>0)u.share.value*=1-clear9;
 for(const e of u.forms){e.visible=gl>.001&&clear9<1&&!(bare9>=1&&e.userData.form>=0)&&(e.userData.form<-2||e.userData.form===(own?0:1)||e.userData.form===(own?-1:-2));if(e.visible){const q=e.userData.rows.find(q=>q[0]<foot);e.geometry.setDrawRange(0,q?3*q[2]:Infinity);}}
 {const e=L.g.matrix.elements,f=g.matrix.elements,z=e[2]*f[8]+e[6]*f[9]+e[10]*f[10],l=Math.hypot(e[0],e[1],e[2])*Math.hypot(f[8],f[9],f[10]);u.front.value=.8*sm(gl)*sm((z/Math.max(l,1e-9)-.3)/.3);}
 {const e=L.g.matrix.elements,f=g.matrix.elements,k=own&&O_==='brain'&&gl>.001?sm((-.45-L.lw)/.25):0;if(k>0){v3.fromArray([0,1,2].map(i=>e[2]*f[4*i]+e[6]*f[4*i+1]+e[10]*f[4*i+2])).normalize();const C=FITS[w].site.brain;u.half.value.set(v3.x,v3.y,v3.z,-(v3.x*C[0]+v3.y*C[1]+v3.z*C[2])-.4*(1-k));}else u.half.value.set(0,0,0,-1);}
 const arm=own&&O_==='muscle'?sm(gl)*sm((-.20-L.lw)/.22):0;u.meat.value=Math.max(u.bare.value,on*arm);
 OPS.forEach((o,i)=>{
 const by=i===2?hv:S[w+'_'+o]||0,runs=i===0||i===2,v=gl<.999&&by>.004?runs?1:sm(by):0,W=u.walls[i],is=v>.004,all=!runs||(i?by:(by-.16)/.84);u.go.value.setComponent(i,i===2||is?1:0);u.open.value.setComponent(i,is?v+.012*Math.max(0,(v-.97)/.03):-1);W.visible=is;W.userData.at.value.x=v;
 if(runs)wiped(u.wipe.value[i/2],g,u.course[i/2],all);if(!i)u.turn.value.z=sm(by/.22);
 if(W.userData.skins){const clean=all>=.999&&gl<.01&&u.bare.value>.999&&(SETS.shell.beyond(L,g,u.reach[0],u.reach[1])||(S.org_pick>0&&S.org_lift>0))?1:0;W.material=W.userData.skins[clean];{const c=clean&&v>.999?1:0;u.inner.material=u.inner.userData.skins[c];u.inner.geometry.setDrawRange(0,c?u.inner.userData.stay:Infinity);}}
 });
 {const M9=u.mesh,k=M9.userData.lists.indexOf(M9.geometry);if(k<2&&u.go.value.y>0&&u.open.value.y>1)M9.geometry=M9.userData.lists[k+3];}
 {const G=u.mesh.geometry,c=u.mesh.userData.cuts[u.mesh.userData.lists.indexOf(G)],a=u.wipe.value[1].w===9&&hv>=.999&&u.open.value.z>1?c[0]:0,b=u.wipe.value[0].w===9&&(S[w+'_open']||0)>=.999&&u.open.value.x>1&&u.go.value.x>0?c[1]:G.index.count;G.setDrawRange(a,b-a);}
 const av=Math.max(0,Math.min(1,S[w+'_arm']||0));u.inner.visible=u.walls[0].visible;u.hair.visible=hv>.004&&gl<.999;u.plate.visible=u.hair.visible&&u.cutBall.value.w<.37*L.k;u.flesh.visible=u.walls[3].visible||arm>.001;if(arm>.001)u.flesh.renderOrder=0;u.ends.value=arm;u.vault.visible=u.walls[1].visible;u.move.value.set(sm(hv*2),sm(av*(1-gl)));
 }
 },
 cam:SETS.shell.cams,
 });
});
SETS.shell.beyond=(()=>{let m=null;return(L,g,x,z)=>{m=m||L.g.matrix.clone();L.g.updateMatrix();g.updateMatrix();const e=m.multiplyMatrices(L.g.matrix,g.matrix).elements;return e[14]+Math.abs(x*e[2])+Math.abs(z*e[10])+1.9*Math.max(0,e[6])<1.74;};})();
SETS.shell.given=(lw,open,turned)=>{const c=x=>Math.max(0,Math.min(1,x)),o=c((-.50-lw)/.17),e=c((open-.80)/.18)*c((9-Math.abs(((turned+540)%360)-180))/7);return .38*Math.pow(o*o*(3-2*o)*e*e*(3-2*e),1.5);};
SETS.shell.foot=w=>{const V=TRIP.view,s=V.who===w&&V.lw<-.6&&V.organ&&FITS[w].site[V.organ];return s?Math.max(-9,s[1]-Math.pow(10,V.lw)*6.0-.18):-9;};
SETS.shell.dusk=()=>{const V=TRIP.view,o=V.organ,up=(a,b)=>{const x=Math.min(1,Math.max(0,(a-V.lw)/b));return x*x*(3-2*x);};return!o||o==='muscle'?0:up(SETS.shell.world.lw[2]+.21,.19)*(o==='liver'? .5:1)+(o==='liver'&&!V.xr? .5*up(-1.12,.28):0);};
SETS.shell.milk=`{ float e = 1.0 - abs(dot(m.n, V)), f = MILK * (0.80 + 0.35 * e), rim = e * e * e * min(1.0, 0.2 + 1.3 * f) * LOW; vec4 n1 = vec4(m.n, 1.0); vec3 all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0), c = m.col * f * (all * 0.62 + uKeyC * (0.05 + 0.34 * max(dot(m.n, uKey), 0.0))) + m.emi * rim * 0.62; float a = clamp(f + 0.30 * rim, 0.0, 0.92); gl_FragColor = vec4(fxFin(c * uGain.w * LOW), a * LOW) * vOn * fxCov; return; }`;
SETS.shell.LEAVE=[[-1.09,.16],[-.83,.25]];
SETS.shell.faces={
 w:{mid:8.6,eye:[33.8,-41.8,69.2,12.57],uv:[.04425,.02245,.33895,.02245],lips:[-111.5,26,8.2,0],nose:[76,116],from:[0,-.30,.95],to:[0,-.60,-.80],along:.34,hair:'#493b31',iris:'#6b4a30',lip:[.93,.60,.56]},
 m:{mid:-6.2,eye:[35.3,-41.3,89.7,13.11],uv:[.0420,.02245,.30955,.02245],lips:[-118,30,6.6,1],nose:[80,135],from:[-.14,.86,-.49],to:[.20,-.80,.57],along:1,hair:'#624e3c',iris:'#6c7f88',lip:[.92,.68,.63]},
};
SETS.shell.prep=ms=>MODELS.prep('shell shell_end ns_head',ms);
SETS.shell.world={unit:1,at:[0,0,0],lw:[2.2,1.6,-1.35,-1.6]};
SETS.shell.cams=(()=>{
 const k=1.0471,c=(az,el,d,x,y,z=0)=>[az,el,d/k,x/k,(y-.93)/k,z/k],o={default:c(0,3,3.6,0,.93)};
 for(const[n,x,top]of[['w',-.55,1.55],['m',.55,1.70]])for(const[a,az]of[['',0],['q',35],['r',-40],['s',90],['b',180]])Object.assign(o,{[n+a]:c(az,3,3.1,x,.92),[n+'f'+a]:c(az,1,3.1,x,top,.03),[n+'t'+a]:c(az,3,3.1,x,top-.47)});
 Object.assign(o,{we:c(-14,0,3.1,-.55,1.57,.08),me:c(-14,0,3.1,.55,1.725,.08),wo:c(-20,0,3.1,-.68,1.12,.05),wo2:c(20,0,3.1,-.43,1.12,.05),wo3:c(0,8,3.1,-.55,.84,.08),wh:c(-60,0,3.1,-.76,.82,.05),mh:c(60,0,3.1,.80,.9,.05),wk:c(20,10,3.1,-.55,.15,.05),mk:c(-20,10,3.1,.55,.15,.05)});
 for(const[n,x,y]of[['w',-.55,1.44],['m',.55,1.56]])for(const[b,az,el]of[['',35,14],['s',88,4],['r',-35,6],['b',140,14]])o[n+'n'+b]=c(az,el,3.1,x,y,.02);
 return o;
})();
SETS.organs=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('organs');if(late())yield;const L=TRIP.level(set,SETS.organs.world);if(late())yield;const D=MODELS.meta('organs');if(late())yield;const f=FX.of(set).gain(1,1,.32,1).fog(9,.05);if(late())yield;const NK=D.keys.length;if(late())yield;const HEART=D.keys.indexOf('heart');if(late())yield;
 const flat=a=>a.map(p=>new THREE.Vector4(p.tile[0],p.tile[1],0,0));if(late())yield;const v3=k=>D.paint.map(p=>new THREE.Vector3(...p[k]));if(late())yield;
 const RELIEF=[.22,.11,.28,.50,.42,.24,.30,.50];if(late())yield;const WET=[.52,1.7,1.4,1.5,1.1,1.3,.4,1.2];if(late())yield;const RED=[[.30,.03,.02],[.45,.10,.11],[.42,.035,.03],[.50,.06,.03],[.35,.04,.03],[.42,.04,.035],[.5,.3,.2],[.45,.07,.05]];if(late())yield;const VEIN=[0,.35,.72,.55,0,.62,0,0];if(late())yield;const GRAIN=[.55,.30,.66,.72,.62,.68,.3,.66];if(late())yield;
 const SK={uSkin:{value:skins()},uTile:{value:flat(D.paint)},uPale:{value:v3('pale')},uDark:{value:v3('dark')},uRelief:{value:RELIEF.map((r,i)=>new THREE.Vector4(r,WET[i],VEIN[i],GRAIN[i]))},uRed:{value:RED.map(c=>new THREE.Vector3(...c))}};if(late())yield;
 function skins(){
 const im=MODELS.tex('organs','tiles').image,n=im.width/2,k=im.height/n,c=document.createElement('canvas');c.width=2*n;c.height=n;const x=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(4*n*n*k);
 for(let t=0;t<k;t++){x.drawImage(im,0,t*n,2*n,n,0,0,2*n,n);const q=x.getImageData(0,0,2*n,n).data;for(let i=0,o=4*n*n*t;i<n;i++)for(let j=0;j<n;j++,o+=4){const a=4*(i*2*n+j);d[o]=q[a];d[o+1]=q[a+1];d[o+2]=q[a+2];d[o+3]=q[a+4*n];}}
 const t=new THREE.DataArrayTexture(d,n,n,k);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;t.name='organ skins';set.own?set.own(t):0;return t;
 }
 SETS.organs.keep.value=new Float32Array(NK);if(late())yield;
 const GREY='if (uGrey > 0.0) { float ky = uKeep[int(vK.x + 0.5)], gy = uGrey * (1.0 - max(ky, 0.4 * step(abs(vK.x - uState.z), 0.5))); m.emi = (m.emi + m.col * 0.10 * ky * uGrey) * (1.0 + 1.6 * ky * uGrey); m.col = mix(m.col, vec3(0.80, 0.90, 1.0) * dot(m.col, vec3(0.45, 0.45, 0.10)), gy); m.emi = mix(m.emi, vec3(0.80, 0.90, 1.0) * dot(m.emi, vec3(0.45, 0.45, 0.10)), gy); }';if(late())yield;
 const LIVER=D.keys.indexOf('liver');if(late())yield;const SKIN9=D.paint[D.names.indexOf('liver')].tile;if(late())yield;const GRAIN9=(SKIN9[1]*.0013).toFixed(5);if(late())yield;const SLAB=`const highp vec3 SO = vec3(-0.276999, 0.060000, 0.958995); const highp vec3 SZ = vec3(-0.016650, -0.998198, 0.057643); const highp vec3 SX = vec3(0.960726, 0.0, 0.277499); const vec3 LAMP9 = vec3(-0.450, 0.300, 0.841); uniform highp vec4 uSlab, uKnife; uniform highp vec3 uSlabAt; uniform vec3 uSlabTone;
highp vec4 wall9(highp vec2 p) { highp vec4 w = vec4(dot(p, vec2(uKnife.y, -uKnife.x)), dot(p, vec2(0.2431, -0.97)), dot(p, vec2(0.199, 0.98)), dot(p, vec2(0.80, 0.60))); return vec4(dot(p, uKnife.xy), dot(p, vec2(0.97, 0.2431)), dot(p, vec2(-0.98, 0.199)), dot(p, vec2(-0.60, 0.80))) - vec4(uSlab.x, 34.0, 38.0, 43.0) + vec4(uKnife.z, 0.0085, 0.004, 0.004) * w * w; }
highp vec4 up9(highp vec4 u) { highp vec4 q = u * vec4(2.0, 1.5, 0.60, 0.70), r = q * q; return max(0.5 * (q + sqrt(r + 4.0)) - inversesqrt(r + 16.0), 0.0); }
highp float slab9(highp vec2 p) { highp vec4 u = wall9(p); highp vec2 f = smoothstep(-9.0, 0.0, u.xy); f.x *= smoothstep(-36.0, -14.0, p.x); return length(up9(u)) - uKnife.w * (1.0 - (1.0 - f.x) * (1.0 - f.y)); }
float drop9(highp vec2 p, vec2 t, float much, float px) { highp vec2 i = floor(p); float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453), b = fract(a * 57.31), c = fract(a * 311.7), e = fract(a * 913.3); vec2 d = p - i - 0.5 - (vec2(b, c) - 0.5) * 0.5; float r = mix(0.045, 0.13, e * e * e), w = max(r, px); d = vec2(dot(d, t) / (1.0 + 4.0 * b), dot(d, vec2(-t.y, t.x))) / w; return exp2(-1.5 * dot(d, d)) * (r * r) / (w * w) * smoothstep(a, a + 0.12, much); }
`;if(late())yield;const FACE=`{ highp vec3 p9 = vQ - uSlabAt; highp vec2 q9 = vec2(dot(p9, SX), dot(p9, SZ)); float e9 = max(abs(q9.x), abs(q9.y)), lw9 = smoothstep(-36.0, -6.0, q9.x); highp vec4 u9 = wall9(q9), a9 = up9(u9); q9 += uKnife.xy * (0.62 * a9.x) + vec2(0.97, 0.2431) * (0.53 * a9.y); highp vec2 gx = dFdx(q9), gy = dFdy(q9); float k1 = uSlab.y * (1.0 - smoothstep(13.0, 20.4, e9)), k2 = uSlab.z * (1.0 - smoothstep(5.7, 9.0, e9)), wt = smoothstep(0.4, 3.2, a9.x), wr9 = smoothstep(0.4, 3.0, a9.y) * (1.0 - wt), sh9 = smoothstep(-6.5, -2.0, u9.x) * lw9, in9 = exp2(-1.3 * u9.x * u9.x) * lw9; vec3 c9 = vec3(0.0), t9 = vec3(0.5, 0.5, 0.3);
if (k1 < 0.998) { c9 = textureGrad(uCut0, q9 / 130.0 + 0.5, gx / 130.0, gy / 130.0).rgb; t9 = textureGrad(uFace0, q9 / 130.0 + 0.5, gx / 130.0, gy / 130.0).rgb; }
if (k1 > 0.002 && k2 < 0.998) { c9 = mix(c9, textureGrad(uCut1, q9 / 42.0 + 0.5, gx / 42.0, gy / 42.0).rgb, k1); t9 = mix(t9, textureGrad(uFace1, q9 / 42.0 + 0.5, gx / 42.0, gy / 42.0).rgb, k1); }
if (k2 > 0.002) { c9 = mix(c9, textureGrad(uCut2, q9 / 18.5 + 0.5, gx / 18.5, gy / 18.5).rgb, k2); t9 = mix(t9, textureGrad(uFace2, q9 / 18.5 + 0.5, gx / 18.5, gy / 18.5).rgb, k2); }
vec2 r9 = vec2(0.0), g3 = r9; float k0 = 1.0 - min(uSlab.y * 1.8, 1.0); if (k0 > 0.0) { vec3 e3 = textureGrad(uSkin, vec3(q9 * ${GRAIN9}, ${SKIN9[0].toFixed(1)}), gx * ${GRAIN9}, gy * ${GRAIN9}).rgb; c9 *= 1.0 + (e3.r - 0.5) * 0.14 * k0; g3 = e3.gb * 2.0 - 1.0; r9 = g3 * 0.045 * k0; }
vec2 n9 = t9.xy * 2.0 - 1.0 + r9; vec3 f9 = SX * n9.x - SZ * n9.y + SO * sqrt(max(1.0 - dot(n9, n9), 0.03)); m.n = normalize(vA0 * f9.x + vA1 * f9.y + vA2 * f9.z); float nv = clamp(dot(m.n, V), 0.0, 1.0), s9 = clamp(dot(m.n, normalize(uKey + V)), 0.0, 1.0), w9 = t9.z * t9.z; c9 *= c9 * 1.55 * uSlabTone;
float l9 = mix(1.0 - 0.40 * sh9, 0.62 + 0.026 * a9.x, wt) * (1.0 - 0.36 * in9) * (1.0 - 0.34 * smoothstep(-3.5, 0.2, u9.y) * (1.0 - wr9)) * mix(1.0, 0.72 + 0.045 * a9.y, wr9); c9 *= mix(vec3(l9 * l9, l9 * l9, l9 * l9) * vec3(1.05, 0.80, 0.78), vec3(1.0), l9);
vec3 rr = 2.0 * dot(m.n, V) * m.n - V, h9 = uKeyC * (w9 * (pow(s9, 420.0) * 0.60 + pow(s9, 60.0) * 0.03)) + vec3(0.34, 0.25, 0.22) * ((0.03 + 0.5 * exp2(-9.28 * nv)) * w9 * (0.25 + 0.75 * smoothstep(-0.1, 0.9, rr.y)));
if (uSlab.y < 0.90) { vec2 nw = (textureLod(uFace0, q9 / 130.0 + 0.5, 3.0).xy * 2.0 - 1.0) * 1.5, nf = nw + 1.5 * (textureLod(uFace0, q9 / 130.0 + 0.5, 1.5).xy * 2.0 - 1.0) + 0.30 * n9 + 0.16 * g3; vec3 fw = SX * nw.x - SZ * nw.y + SO * sqrt(max(1.0 - dot(nw, nw), 0.03)), ff = SX * nf.x - SZ * nf.y + SO * sqrt(max(1.0 - dot(nf, nf), 0.03)), wn = normalize(vA0 * fw.x + vA1 * fw.y + vA2 * fw.z), wf = normalize(vA0 * ff.x + vA1 * ff.y + vA2 * ff.z);
vec2 t0 = normalize(vec2(-nf.y, nf.x) + 1e-3); float p0 = 0.6 * max(length(gx), length(gy)); vec3 dx9 = dFdx(wf), dy9 = dFdy(wf); float k9 = 1.0 / (1.0 + 2200.0 * (dot(dx9, dx9) + dot(dy9, dy9))), a0 = dot(2.0 * dot(wn, V) * wn - V, LAMP9) - 1.0, a1 = dot(2.0 * dot(wf, V) * wf - V, LAMP9) - 1.0; h9 += uKeyC * ((1.0 - uSlab.y / 0.9) * smoothstep(0.30, 0.62, t9.z) * (0.08 * k9 * exp2(2000.0 * k9 * a1) * exp2(30.0 * a0) + 0.022 * exp2(70.0 * a0) + 0.55 * drop9(q9 / 1.7, t0, 0.26 * exp2(150.0 * a0), p0 / 1.7) + 0.30 * drop9(q9 / 0.8 + 31.5, t0, 0.22 * exp2(95.0 * a0), p0 / 0.8))); }
h9 *= (1.0 - 0.94 * max(wt, sh9)) * (1.0 - 0.7 * wr9);
c9 = c9 * (1.0 - 0.2 * w9) + h9 * min(1.0, 0.15 + 2.6 * max(c9.r, c9.g));
m.col = vec3(0.0); m.emi = c9; m.coat = m.open = m.sun = m.thin = 0.0; m.rough = 1.0; }`;if(late())yield;const
 EDGE=`if (abs(d9) < 1.6 && o9 > 1.5) { highp vec3 q9 = vQ - uSlabAt; highp vec2 s9 = vec2(dot(q9, SX), dot(q9, SZ)); highp vec4 a9 = up9(wall9(s9)); float px = fwidth(d9), no = 0.5 + 0.25 * (sin(s9.x * 2.1 + 1.7 * sin(s9.y * 1.3)) + sin(s9.y * 2.6 + 1.9 * sin(s9.x * 1.1 + 2.0))), n2 = 0.5 + 0.25 * (sin(s9.x * 0.55 + 1.3 * sin(s9.y * 0.37)) + sin(s9.y * 0.61 + 1.2 * sin(s9.x * 0.43))), x9 = d9 + (no - 0.5) * 0.22, turn = smoothstep(-0.8, 0.6, x9), on = smoothstep(0.9 + px, 0.1, abs(x9)) * smoothstep(1.5, 7.0, o9);
vec2 sl = uKnife.xy * (2.0 * smoothstep(0.3, 3.0, a9.x)) + vec2(0.97, 0.2431) * (1.5 * smoothstep(0.3, 3.0, a9.y)); vec3 f9 = normalize(SO - SX * sl.x - SZ * sl.y), fo = vA0 * f9.x + vA1 * f9.y + vA2 * f9.z, nb = normalize(mix(g9, fo, turn) + (no - 0.5) * 0.18 * (g9 - fo));
float lit = smoothstep(0.72, 0.98, dot(nb, LAMP9)) * (0.35 + 0.65 * smoothstep(0.30, 0.66, n2)), th = smoothstep(0.15 + 0.9 * px, 0.10 - 0.9 * px, abs(x9 + 0.1)) * min(1.0, 0.18 / (0.05 + px)); if (d9 <= 0.0) { m.n = normalize(mix(m.n, nb, 0.4 * on)); m.col *= 1.0 - 0.10 * on; m.emi *= 1.0 - 0.6 * on; m.coat *= 1.0 - on; }
m.emi += vec3(0.170, 0.072, 0.050) * (on * th * (0.10 + 0.90 * lit)); if (d9 <= 0.0) { float half9 = smoothstep(-1.1 * px, 0.1 * px, d9) * 0.6; m.col *= 1.0 - half9; m.emi = mix(m.emi, vec3(0.105, 0.021, 0.011) * uSlabTone * mix(1.35, 0.85, smoothstep(0.4, 3.2, a9.x)), half9); } vec3 wr = 2.0 * dot(nb, V) * nb - V; float a1 = max(dot(wr, LAMP9), dot(wr, vec3(-0.300, 0.620, 0.725))) - 1.0; m.emi += uKeyC * ((0.26 * exp2(520.0 * a1) + 0.012 * exp2(70.0 * a1)) * on * smoothstep(0.45, 0.10, abs(x9)) * n2 * n2); }`;if(late())yield;
 const GLSL={
 head:`
#ifdef attribute
attribute vec4 aKind;
#endif
flat varying vec4 vK; varying vec3 vQ, vM; flat varying vec3 vA0, vA1, vA2; varying float vLone; flat varying float vCalm, vBed; varying highp float vOver;
${SLAB}uniform float uCalm[${NK}]; uniform vec4 uAside; uniform vec4 uLift[${NK}]; uniform vec4 uTone[${NK}]; uniform vec4 uState; uniform float uMany, uLine, uGL, uGrey, uKeep[${NK}]; uniform vec4 uTurn;
`,
 fhead:`
uniform highp sampler2DArray uSkin; uniform sampler2D uCut0, uCut1, uCut2, uFace0, uFace1, uFace2; uniform vec4 uTile[${D.paint.length}], uRelief[8]; uniform vec3 uPale[${D.paint.length}], uDark[${D.paint.length}], uRed[8];
`,
 move:`{ int o = int(aKind.x + 0.5); vQ = p; vM = n; vOver = -99.0; if (o == ${LIVER} && uSlab.x < 98.0) { highp vec3 q9 = p - uSlabAt; highp vec2 s9 = vec2(dot(q9, SX), dot(q9, SZ)); vOver = dot(q9, SO) - slab9(s9); highp float b9 = 5.0 * smoothstep(0.1, -0.3, dot(n, SO)); if (vOver + b9 > 0.0 || uSlab.w > 35.0) { highp float r9 = max(length(s9), 0.1); highp vec2 v9 = s9 / r9; highp vec4 e9 = vec4(13.5, 25.0, 27.0, 23.0) / max(vec4(dot(v9, vec2(-0.16, -0.987)), dot(v9, vec2(0.97, 0.2431)), dot(v9, vec2(-0.98, 0.199)), dot(v9, vec2(0.30, 0.954))), 1e-3); highp vec3 f9 = vec3(22.0, 19.0, 20.0) / max(vec3(dot(v9, vec2(-0.40, 0.9165)), dot(v9, vec2(0.6, -0.8)), dot(v9, vec2(-0.6, -0.8))), 1e-3); highp float w9 = uSlab.w > 9e4 ? 1e5 : min(uSlab.w, min(min(min(e9.x, e9.y), min(e9.z, e9.w)), min(f9.x, min(f9.y, f9.z))) + 2.0 * max(uSlab.w - 35.0, 0.0)); highp float in9 = smoothstep(w9 - 1.0, w9 - 7.0, r9), o9 = vOver + b9 > 0.0 ? vOver + b9 + 3.0 * in9 : 0.0; if (uSlab.w > 35.0) o9 = max(o9, (dot(q9, SO) + 3.0) * in9); p -= SO * o9; } } if (o == ${D.keys.indexOf('fat')} && uSlab.x < 98.0) { highp vec3 q9 = p - uSlabAt; highp vec2 s9 = vec2(dot(q9, SX), dot(q9, SZ)); highp float d9 = dot(q9, SO) - slab9(s9); if (d9 > -9.0 && abs(s9.x - 15.0) < 65.0 && abs(s9.y + 4.0) < 46.0) p -= SO * (d9 + 11.0); } if (uLift[o].w > 0.0) { vec2 q = p.xz - uTurn.zw; p.xz = uTurn.zw + vec2(dot(q, uTurn.xy), dot(q, vec2(-uTurn.y, uTurn.x))); n.xz = vec2(dot(n.xz, uTurn.xy), dot(n.xz, vec2(-uTurn.y, uTurn.x))); } vK = vec4(aKind.xyz, uLift[o].w); vLone = aKind.w * (1.0 / 255.0); vBed = max(uCalm[o] - 10.0, 0.0); vCalm = vBed > 0.0 ? 1.1 * vBed : uCalm[o]; if (o == ${D.keys.indexOf('lungs')} || o == ${D.keys.indexOf('fat')}) { vec2 q = p.xy - uAside.xy; p.xy += q * (uAside.z * aKind.z * (1.0 / 255.0) * exp(-dot(q, q) * uAside.w) / max(length(q), 8.0)); } p.y = uGL > 0.5 ? max(p.y, uLine) : min(p.y, uLine); p = uLift[o].w < -0.5 ? vec3(0.0) : p + uLift[o].xyz * (uLift[o].w > 0.0 ? 1.0 : aKind.z * (1.0 / 255.0)); }`,
 last:'{ vec2 cs = vK.w > 0.0 ? uTurn.xy : vec2(1.0, 0.0); vA0 = normalize(A * vec3(cs.x, 0.0, -cs.y)); vA1 = normalize(A[1]); vA2 = normalize(A * vec3(cs.y, 0.0, cs.x)); }',
 body:`
vec3 g9 = m.n; float d9 = vOver < -90.0 ? -99.0 : vUv.x > 0.001 ? vUv.x * 40.0 - 20.0 : vOver * 1.2, o9 = 99.0; if (uSlab.x < 24.9 && d9 > -2.0) { highp vec3 p9 = vQ - uSlabAt; o9 = 0.45 * (dot(p9, SO) - slab9(vec2(dot(p9, SX), dot(p9, SZ)))) + 2.0 * max(uSlab.x - 20.5, 0.0); d9 = min(d9, o9); }
if (d9 > 0.0) { FACE9 } else { vec3 WETN; float wet; int k = int(vK.y + 0.5), kt = int(vK.x + 0.5); vec4 tl = uTile[k]; int ti = int(tl.x + 0.5); vec4 s; vec3 g;
if (ti == 2) { s = texture(uSkin, vec3(vUv.x * uMany, vUv.y * 2.0, 2.0)); vec3 q1 = dFdx(vQ), q2 = dFdy(vQ); vec2 u1 = dFdx(vUv) * vec2(uMany, 2.0), u2 = dFdy(vUv) * vec2(uMany, 2.0); vec3 N = normalize(vM), a = cross(q2, N), b = cross(N, q1), tu = a * u1.x + b * u2.x, tv = a * u1.y + b * u2.y; float iv = inversesqrt(max(max(dot(tu, tu), dot(tv, tv)), 1e-12)); vec2 h = s.gb * 2.0 - 1.0; g = (tu * h.x + tv * h.y) * iv; }
else {
vec3 an = abs(normalize(vM)), w = an * an * an * an; w = max(w / (w.x + w.y + w.z) - (0.06 + 0.27 * clamp(vCalm, 0.0, 1.0)), 0.0); w /= w.x + w.y + w.z; float r = tl.y * 0.001; vec2 ua = vQ.zy * r, ub = vQ.xz * r + 0.37, uc = vQ.xy * r + 0.71; vec4 a = vec4(0.5), b = a, c = a; if (w.x > 0.0) a = texture(uSkin, vec3(ua, tl.x)); if (w.y > 0.0) b = texture(uSkin, vec3(ub, tl.x)); if (w.z > 0.0) c = texture(uSkin, vec3(uc, tl.x));
s = a * w.x + b * w.y + c * w.z; g = vec3(0.0, a.b * 2.0 - 1.0, a.g * 2.0 - 1.0) * w.x + vec3(b.g * 2.0 - 1.0, 0.0, b.b * 2.0 - 1.0) * w.y + vec3(c.g * 2.0 - 1.0, c.b * 2.0 - 1.0, 0.0) * w.z; }
vec4 rl = uRelief[ti]; vec3 nn = m.n; float d = s.r * 2.0 - 1.0; m.col *= d > 0.0 ? mix(vec3(1.0), uPale[k], min(d * 1.25, 1.0)) : mix(vec3(1.0), uDark[k], min(-d * 1.25, 1.0)); m.col = mix(m.col, uRed[ti] * (0.55 + 0.45 * m.col / max(max(m.col.r, m.col.g), 0.02)), s.a * rl.z);
vec3 q = vA0 * g.x + vA1 * g.y + vA2 * g.z; m.n = normalize(m.n - (q - dot(q, m.n) * m.n) * rl.x); m.rough = clamp(m.rough + 0.24 - 0.10 * d, 0.10, 1.0); WETN = normalize(mix(nn, m.n, rl.w)); wet = rl.y * (0.35 + 1.15 * s.r);
if (ti != 2 && vUv.y > 0.0) { float go = smoothstep(0.0, 0.55, vUv.y); fxCov *= fxEdge(0.60 - vUv.y); m.col *= 1.0 - 0.90 * go; m.coat *= 1.0 - go; }
{ int o = int(vK.x + 0.5); float own = clamp(-vCalm, 0.0, 1.0); if (k == ${D.names.indexOf('bladder')}) kt = ${D.keys.indexOf('bladder')}; if (k == ${D.names.indexOf('duo')}) kt = ${D.keys.indexOf('gut')};
if (own > 0.0) { float lu = dot(m.col, vec3(0.35, 0.45, 0.20)); if (o == ${D.keys.indexOf('prostate')}) m.col = k == ${D.names.indexOf('prostate')} ? m.col * mix(vec3(1.0), vec3(1.22, 0.74, 0.62), own) : mix(m.col, lu * vec3(0.66, 0.60, 0.56), own * 0.85); else if (o == ${D.keys.indexOf('pancreas')} && k == ${D.names.indexOf('duo')}) m.col = mix(m.col, lu * vec3(1.02, 0.52, 0.44), own * 0.8); } }
LIT
} EDGE9 GREY`,
 };if(late())yield;
 const ROOM=`{ vec3 wr = 2.0 * dot(WETN, V) * WETN - V, w3 = textureLod(uEnv, wr, 1.7).rgb; w3 *= w3 / (w3 + 3.0); float e = 1.0 - max(dot(WETN, V), 0.0); m.emi += w3 * vec3(1.0, 0.93, 0.84) * ((0.050 + 0.19 * e * e * e * e) * wet * smoothstep(0.10, 0.60, m.open) * smoothstep(0.02, 0.35, fc)); }`;if(late())yield;const LAMPS=`float lk = GL > 0.5 ? 1.0 : min(1.0, 1.0 - 1.11 * vCalm); if (lk > 0.0) { vec3 wr = 2.0 * dot(WETN, V) * WETN - V; float e = 1.0 - max(dot(WETN, V), 0.0), a1 = dot(wr, vec3(-0.300, 0.620, 0.725)) - 1.0, a2 = dot(wr, vec3(0.560, 0.300, 0.772)) - 1.0; float x1 = exp2(26.0 * a1), x4 = x1 * x1; x4 *= x4; float x12 = x4 * x4 * x4; float ls = 1.05 * x12 * x12 + 0.10 * x4 + 0.028 * x1 + 0.30 * exp2(380.0 * a2); m.emi += vec3(1.0, 0.95, 0.88) * (0.33 * ls / (0.33 + ls) * (0.75 + 2.2 * e * e * e) * wet * lk * clamp(2.0 * m.open - 0.2, 0.0, 1.0) * clamp(3.0 * fc - 0.06, 0.0, 1.0)); }`;if(late())yield;
 const TONE={lungs:[1.12,.92,1.0,1.45],heart:[2.1,.30,.26,1.05],liver:[1.55,.52,.30,.62],gall:[.60,1.25,.30,1.0],stomach:[1.55,.72,.52,-1.2],spleen:[1.15,.36,.72,.75],pancreas:[1.35,1.0,.42,1.2],kidneys:[1.55,.42,.34,.85],gut:[1.60,.70,.62,-1],colon:[1.46,.95,.68,-1],bladder:[1.25,1.02,.74,1.25],uterus:[1.6,.62,.62,1.05],ovaries:[1.2,1.05,.85,1.3],prostate:[1.4,.82,.64,1.1],airway:[.95,1.05,1.15,1.3]};if(late())yield;const tone={value:D.keys.map(k=>new THREE.Vector4(...(TONE[k]||[1.2,.9,.8,1])))};if(late())yield;
 const near=1;if(late())yield;const soft=true;if(late())yield;const LIT=`float out1 = max(max(vK.w, 0.0), GL); m.open = mix(m.open, vLone, out1); m.sun = mix(m.sun, 0.85 * vLone, out1); float fc = max(dot(m.n, V), 0.0); m.open = max(m.open, 0.20 + 0.22 * fc); m.sun = max(m.sun, 0.16 * fc * fc); m.emi += m.col * vec3(0.060, 0.040, 0.036); WETS m.rough = mix(0.95, m.rough, smoothstep(0.25, 0.75, fc)); if (GL < 0.5 && vCalm < 0.0) { float mine = clamp(-vCalm, 0.0, 1.0), spot = max(-vCalm - 1.0, 0.0); m.open = mix(m.open, max(m.open, 0.30 + 0.55 * vLone), 0.7 * mine); m.sun = mix(m.sun, max(m.sun, (0.20 + 0.45 * vLone) * fc), 0.7 * mine); m.col = mix(m.col, dot(m.col, vec3(0.35, 0.45, 0.20)) * vec3(1.30, 0.86, 0.74), 0.22 * mine) * (1.0 + 0.10 * mine); m.col *= 1.0 + 0.85 * spot; m.emi += m.col * (0.03 * mine + 0.10 * spot); } if (GL < 0.5 && vCalm > 0.0) { float cq = vCalm; m.col.g *= 1.0 - 0.17 * cq * smoothstep(0.08, 0.45, (m.col.g - m.col.b) / max(m.col.r, 0.001)); if (vBed > 0.0) m.col = mix(m.col, dot(m.col, vec3(0.35, 0.45, 0.20)) * vec3(0.66, 0.21, 0.17) * (abs(vK.x - ${D.keys.indexOf('fat')}.0) < 0.5 ? 0.42 : 1.0), min(vBed, 1.0)); float lq = dot(m.col, vec3(0.35, 0.45, 0.20)); lq = mix(lq, 0.40 * sqrt(lq), smoothstep(1.05, 1.60, cq)); m.col = mix(m.col, vec3(lq) * mix(vec3(1.16, 0.91, 0.84), vec3(1.26, 0.80, 0.68), smoothstep(1.05, 1.60, cq)), min(0.30 * cq, 0.55)) * (1.0 - 0.40 * cq) + vec3(0.021, 0.016, 0.014) * min(cq, 1.0); m.emi *= max(1.0 - 0.88 * cq, 0.0); m.rough = mix(m.rough, 0.95, min(cq, 1.0)); } if (GL > 0.0) { float quiet = GL * step(0.5, abs(vK.x - uState.z)), e = 1.0 - fc; vec4 tn = uTone[kt]; float lamp = 1.0 + 0.5 * max(-vCalm - 1.0, 0.0), dim = 1.0 - 0.74 * clamp((vCalm - 1.0) / 0.75, 0.0, 1.0); float hollow = max(-tn.w, 0.0), fold = smoothstep(0.25, 0.95, vLone); m.col = mix(m.col, (0.35 * m.col + 0.65 * dot(m.col, vec3(0.35, 0.45, 0.20)) * tn.rgb) * (tn.w < 0.0 ? mix(1.1, 0.10 + 0.32 * fold * fold, quiet) : tn.w), GL); m.emi = mix(m.emi, m.emi * 0.35 + tn.rgb * (tn.w < 0.0 ? hollow * (0.004 + 0.26 * e * e * (0.25 + 0.75 * fold)) : 0.022 * tn.w + 0.30 * e * e * e), quiet); m.col *= (1.0 - 0.70 * quiet) * lamp * dim; m.emi *= dim; m.col *= 1.0 - 0.66 * uState.w; m.emi *= 1.0 - 0.66 * uState.w; }`;if(late())yield;
 const CUTS={near,soft};if(late())yield;const WHOLE={};if(late())yield;const worn=(m,clean)=>{m.material=m.userData.skins[clean?1:0];};if(late())yield;
 const skin=(geo,part,uniforms,clear,cuts=CUTS)=>FX.solid(set,{geo,uv:true,...cuts,part,wrap:.28,thin:.75,uniforms:Object.assign({uGrey:SETS.organs.grey,uKeep:SETS.organs.keep,uGL:clear.value===undefined?{value:clear}:clear},uniforms),head:GLSL.head,fhead:GLSL.fhead,move:GLSL.move,last:GLSL.last,body:GLSL.body.replace('FACE9',FACE).replace('EDGE9',EDGE).replace('LIT',LIT).replace(/GREY/g,GREY).replace('WETS',LAMPS).replace(/\bGL\b/g,'uGL')});if(late())yield;
 const lines=(geo,part,uniforms,only,o)=>FX.glass(set,Object.assign({geo,near,part,rough:.5,cover:0,shine:.10,uniforms:Object.assign({uOnly:{value:only},uFaint:{value:new THREE.Vector2(0,1)}},uniforms),head:'\n#ifdef attribute\nattribute vec4 aKind;\n#endif\nvarying float vHigh, vFaint, vMilk; uniform float uLine; uniform vec4 uOnly; uniform vec2 uFaint;',move:'vHigh = p.y; vFaint = uFaint.y * (1.0 - uFaint.x * aKind.x * 0.01); vMilk = uFaint.x > 0.0 ? aKind.y * (1.0 / 255.0) : 0.0;',body:'if (vMilk > 0.0) { fxCov *= smoothstep(0.0, 120.0, vHigh - uLine); '+SETS.shell.milk.replace('MILK','vMilk').replace(/LOW/g,'vFaint')+' }\n{ float e = 1.0 - abs(dot(m.n, V)); fxCov *= smoothstep(0.0, 120.0, vHigh - uLine) * uOnly.x * smoothstep(uOnly.y, uOnly.z, e) * vFaint; m.emi *= uOnly.w * vFaint * (0.10 + 0.90 * e * e); }'},o));if(late())yield;
 const vessels=(geo,part,uniforms)=>FX.solid(set,{geo,near,soft,part,rough:.45,uniforms:Object.assign({uGrey:SETS.organs.grey,uFaded:{value:1},uCrown:{value:1e5}},uniforms),head:'\n#ifdef attribute\nattribute vec4 aKind;\n#endif\nflat varying float vVein; varying float vHigh; uniform float uLine, uThin, uGrey, uFaded, uCrown;',move:'vHigh = p.y; vVein = aKind.x + min(aKind.y * 0.05, 9.0) * 0.1; p += n * max(uThin - aKind.y * 0.05, 0.0); p.y = max(p.y, uLine);',body:'fxCov *= smoothstep(0.0, 120.0, vHigh - uLine) * smoothstep(8.0, -8.0, vHigh - uCrown); { float e = 1.0 - max(dot(m.n, V), 0.0), big = smoothstep(0.03, 0.48, fract(vVein)); m.col = (vVein > 0.99 ? vec3(0.06, 0.09, 0.30) : vec3(0.50, 0.040, 0.028)) * mix(0.45, 1.0, big); m.emi += (vVein > 0.99 ? vec3(0.13, 0.20, 0.62) : vec3(0.95, 0.13, 0.08)) * (0.14 + 0.55 * e * e) * mix(0.22, 1.05, big); m.col = mix(m.col, vec3(0.07, 0.08, 0.09), uGrey); m.emi = mix(m.emi, vec3(0.11, 0.13, 0.15) * (0.2 + 0.8 * e * e) * mix(0.35, 1.0, big), uGrey); m.col *= uFaded; m.emi *= uFaded; }'});if(late())yield;
 const none=new THREE.DataTexture(new Uint8Array([120,60,50,255]),1,1);if(late())yield;none.needsUpdate=true;if(late())yield;if(set.own)set.own(none);if(late())yield;const CUT9={uSlabTone:{value:new THREE.Vector3(1,1,1)}};if(late())yield;for(const n of['uCut','uFace']){if(late())yield;for(let i=0;i<3;i++){if(late8())yield;CUT9[n+i]={value:none};}}if(late())yield;
 const slab=(F,V)=>{const q=V.organ==='liver'&&V.lw<-.95&&V.slab?V.slab:null,mine=q&&V.who===F.k,u=F.U.uSlab.value;for(let i=0;i<3;i++){CUT9['uCut'+i].value=q?q.col[i]:none;CUT9['uFace'+i].value=q?q.nor[i]:none;}if(!mine){F.cut=null;u.x=99;return;}const now=performance.now(),t=F.cut?Math.min(1,F.cut[0]+Math.min(60,now-F.cut[1])/700):V.lw<-1.12?0:1;F.cut=[t,now];const x=Math.min(t,S01(-1.06,-1.32,V.lw));{const[a0,c0]=F.k==='w'?[-.345,-45]:[.12,-33],a=a0+(-.1612-a0)*x,y=1-Math.pow(1-x,3);F.U.uKnife.value.set(Math.sin(a),-Math.cos(a),.0095*y,4.5*y);u.set(x>0?c0+(25-c0)*x:99,q.part(1,V.lw),q.part(2,V.lw),q.wide(V.lw));}CUT9.uSlabTone.value.copy(q.tone(V.lw));};if(late())yield;
 const figs=['w','m'].filter(k=>D[k]).map(k=>{
 const g=new THREE.Group(),M=D[k],share={value:1},U={uLift:{value:D.keys.map(()=>new THREE.Vector4(0,0,0,0))},uState:{value:new THREE.Vector4(1,0,-1,0)},uMany:{value:M.many},uLine:{value:9000},uTone:tone,uCalm:{value:new Float32Array(NK)},uAside:{value:new THREE.Vector4(0,0,0,1)},uTurn:{value:new THREE.Vector4(1,0,0,0)},uSlab:{value:new THREE.Vector4(99,0,0,0)},uKnife:{value:new THREE.Vector4(-.16,-.987,.0095,4.5)},uSlabAt:{value:new THREE.Vector3(.0009,.0134,-.0032).add(new THREE.Vector3(...FITS[k].site.liver)).multiplyScalar(1000)},...CUT9};const inn=new THREE.Group();inn.scale.setScalar(.001);g.add(inn);L.g.add(g);
 const beat={value:new THREE.Vector4(0,0,0,0)};
 const lift=[U.uLift,0,0].map(q=>q||{value:D.keys.map(()=>new THREE.Vector4(0,0,0,0))});
 return{k,g,inn,lift,line:U.uLine,M,U,beat,share,faint:{value:new THREE.Vector2(.62,1)},low:{value:1}};
 });if(late())yield;
 const pic={col:{value:MODELS.tex('organs','heartCol')},hgt:{value:MODELS.tex('organs','heartHgt')}};if(late())yield;
 function dress(F,file,lists){
 const k=F.k,U=F.U,forms=(name,n)=>{const a=MODELS.geo(file,name),out=[a];for(let i=1;i<=n;i++){const b=new THREE.BufferGeometry();for(const q in a.attributes)b.setAttribute(q,a.attributes[q]);b.userData=Object.assign({},a.userData);b.setIndex(new THREE.BufferAttribute(MODELS.arr(file,name+'_'+i),1));b.boundingSphere=a.boundingSphere;out.push(b);}return out;};
 const G=forms(k,lists),body=new THREE.Mesh(G[0],skin(G[0],F.share,Object.assign({},SK,U),0));body.userData.skins=[body.material,skin(G[0],F.share,Object.assign({},SK,U),0,WHOLE)];body.frustumCulled=body.visible=false;body.name='organs '+k;F.inn.add(body);
 const H=forms('heart_'+k,lists&&lists+1);for(const q of H){q.setAttribute('aSq',new THREE.BufferAttribute(MODELS.arr(file,`heart_${k}_sq`),3));q.setAttribute('aAt',new THREE.BufferAttribute(MODELS.arr(file,`heart_${k}_at`),3));}
 const flesh=cuts=>FX.solid(set,{geo:H[0],uv:true,...cuts,part:F.share,wrap:.28,thin:.7,rough:.40,uniforms:{uLift:U.uLift,uState:U.uState,uLine:U.uLine,uTone:tone,uCalm:U.uCalm,uBeat:F.beat,uCol1:pic.col,uHgt:pic.hgt,uGrey:SETS.organs.grey,uKeep:SETS.organs.keep},head:`
#ifdef attribute
attribute vec3 aSq, aAt;
#endif
varying vec3 vQ; varying float vLone, vGl; flat varying float vCalm, vBed; flat varying vec4 vK; uniform float uCalm[${NK}]; uniform vec4 uLift[${NK}]; uniform vec4 uTone[${NK}]; uniform vec4 uState, uBeat; uniform float uLine, uGrey, uKeep[${NK}];
`,fhead:'uniform sampler2D uCol1, uHgt;',move:`vGl = smoothstep(-25.0, 25.0, p.y - uLine); vLone = vBake.x; vCalm = uCalm[${HEART}]; vBed = 0.0; vK = vec4(${HEART}.0, 0.0, 0.0, uLift[${HEART}].w); p += (aSq * uBeat.x + aAt * uBeat.y) * 0.001 + uLift[${HEART}].xyz; vQ = p;`,body:`
{ vec3 WETN; float wet; int kt = int(vK.x + 0.5); vec3 c = texture2D(uCol1, vUv).rgb; m.col = pow(c, vec3(1.55, 1.75, 1.75)) * 1.15; float h = texture2D(uHgt, vUv).r; vec3 q1 = dFdx(vP), q2 = dFdy(vP); float hx = dFdx(h), hy = dFdy(h); vec3 r1 = cross(q2, m.n), r2 = cross(m.n, q1); float dt = dot(q1, r1); vec3 sg = sign(dt) * (hx * r1 + hy * r2); m.n = normalize(abs(dt) * m.n - sg * 0.0032 * length(q1) / max(length(dFdx(vQ)), 1e-4) * 1000.0 * 0.30); m.rough = 0.62; WETN = m.n; wet = 1.3;
LIT GREY }`.replace('LIT',LIT).replace('GREY',GREY).replace('WETS',ROOM).replace(/\bGL\b/g,'vGl')}),heart=new THREE.Mesh(H[0],flesh(CUTS));heart.userData.skins=[heart.material,flesh(WHOLE)];heart.frustumCulled=heart.visible=false;heart.name='heart '+k;F.inn.add(heart);
 for(const[L,m]of[[G,body],[H,heart]])for(const g of L.slice(1)){const x=new THREE.Mesh(g,m.material);x.visible=false;x.name=m.name+', fewer';F.inn.add(x);}
 for(const m of[body,heart]){const x=new THREE.Mesh(m.geometry,m.userData.skins[1]);x.visible=false;x.name=m.name+', never cut';F.inn.add(x);}
 if(!lists)return{G,H,body,heart};
 const like=new THREE.BufferGeometry();for(const q in G[1].attributes)like.setAttribute(q,G[1].attributes[q]);like.setIndex(G[1].index);like.userData=G[1].userData;like.boundingSphere=G[1].boundingSphere;const more=new THREE.Mesh(like,body.material);more.userData.skins=body.userData.skins;more.frustumCulled=more.visible=false;more.name='behind the lifted organ '+k;F.inn.add(more);return{G,H,body,heart,more};
 }
 for(const F of figs){if(late())yield;F.far=dress(F,'organs',0);F.reach=[0,0];for(const k in F.M.where){if(late8())yield;const q=F.M.where[k];F.reach[0]=Math.max(F.reach[0],.001*(Math.abs(q.mid[0])+q.size[0]/2));F.reach[1]=Math.max(F.reach[1],.001*(q.mid[2]+q.size[2]/2));}}if(late())yield;
 {const F=figs[0];if(late())yield;const g=F.far.G[0];if(late())yield;const o={uLine:F.line,uThin:{value:0}};if(late())yield;const W=[vessels(g,F.share,o),lines(g,F.share,o,new THREE.Vector4(1,-1,0,1),{col:'#c3d6ea',emi:[.24,.33,.45]})].map(m=>new THREE.Mesh(g,m));if(late())yield;yield*inTurn(W,function*(m,i){m.visible=m.frustumCulled=false;m.name=['vessels','bones'][i]+', the program';F.inn.add(m);});}
 let fine=null;if(late())yield;const fines=()=>{if(!fine&&lateFile('organs_fine')){fine=MODELS.meta('organs_fine');for(const F of figs)F.all=dress(F,'organs_fine',1);WINGS.send('organs_fine',set.group);}return fine&&WINGS.sent('organs_fine')?fine:null;};if(late())yield;
 let laid=null;if(late())yield;const bag=()=>{if(!laid&&lateFile('ht_bag')){laid={};for(const F of figs){const hush={value:D.keys.map(()=>0)};laid[F.k]=['vessels'].map(n=>{const g=MODELS.geo('ht_bag',F.k+'_'+n),U=Object.assign({},SK,F.U,{uCalm:hush}),m=new THREE.Mesh(g,skin(g,F.share,U,0));m.userData.alt=m.userData.skins=[m.material,skin(g,F.share,U,0,WHOLE)];m.frustumCulled=m.visible=false;m.name=`the heart's bag, ${n} ${F.k}`;F.inn.add(m);return m;});laid[F.k].hush=hush.value;}WINGS.send('ht_bag',set.group);}return laid&&WINGS.sent('ht_bag')?laid:null;};if(late())yield;
 const down=(b,y)=>{const n=Math.ceil((b[0]-y)/b[1]);return n<=0?0:b[2][Math.min(n,b[2].length)-1];};if(late())yield;
 let clear=null;if(late())yield;const thin={value:0};if(late())yield;let stood=0;if(late())yield;let was=0;if(late())yield;
 function glassy(){
 if(clear||!lateFile('organs_glass'))return clear;clear=true;const C=MODELS.meta('organs_glass');
 for(const F of figs){
 const[o,t,b]=['organs_','tree_','bones_'].map(n=>MODELS.geo('organs_glass',n+F.k)),scan=F.scan={value:-1000},foot=F.foot={value:-1000},U={uLine:foot,uThin:thin},body=new THREE.Mesh(o,skin(o,F.share,Object.assign({},SK,F.U,{uLine:scan,uMany:{value:C[F.k].many},uLift:F.lift[1]}),1));
 const tree=new THREE.Mesh(t,vessels(t,F.share,{...U,uFaded:F.low,uCrown:F.crown={value:1e5}}));
 const[deep,bones]=[1,0].map(first=>{const m=new THREE.Mesh(b,lines(b,F.share,{...U,uFaint:F.faint},new THREE.Vector4(1,-1,0,1),{col:'#c9d6e4',cover:.03,edge:.42,emi:[.40,.54,.70]}));if(first){m.material.colorWrite=false;m.material.depthWrite=true;}m.renderOrder=29-.5*first;return m;});
 F.clear=[body,tree,bones,deep];F.bands=[C[F.k].bands,C[F.k].bands1];F.lists=[o,t,b].map((g,i)=>{const q=new THREE.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.userData=g.userData;q.boundingSphere=g.boundingSphere;q.setIndex(new THREE.BufferAttribute(MODELS.arr('organs_glass',['organs_','tree_','bones_'][i]+F.k+'_far'),1));return[g,q];});['organs in glass ','vessels ','bones ',"bones' depth "].forEach((n,i)=>{const m=F.clear[i];m.name=n+F.k;m.frustumCulled=m.visible=false;F.inn.add(m);});
 }
 WINGS.send('organs_glass',set.group);return clear;
 }
 const ghost=new THREE.Vector4(0,.35,1,.5);if(late())yield;const inGlass={value:0};if(late())yield;
 function wholes(F){
 const name=F.k==='w'?'organs_whole_w':'organs_whole_m';if(F.whole)return WINGS.sent(name)?F.whole:null;if(!lateFile(name))return null;F.whole=MODELS.meta(name).at;
 const geo=MODELS.geo(name,'close'),U=Object.assign({},SK,F.U,{uLift:F.lift[2],uMany:{value:MODELS.meta(name).many}}),m=F.near=new THREE.Mesh(geo,skin(geo,F.share,U,inGlass));m.name='organ '+F.k;m.renderOrder=-1;m.frustumCulled=m.visible=false;
 const like=new THREE.BufferGeometry();for(const q in geo.attributes)like.setAttribute(q,geo.attributes[q]);like.setIndex(new THREE.BufferAttribute(MODELS.arr(name,'close_1'),1));like.userData=geo.userData;like.boundingSphere=geo.boundingSphere;m.userData.forms=[geo,like];
 const o=F.ghost=new THREE.Mesh(like,lines(like,F.share,{uLine:{value:F.k==='w'?768:892}},ghost,{col:'#e8d9cc',edge:.30,emi:[.62,.50,.42]}));o.renderOrder=28;o.name='place of the organ '+F.k;o.frustumCulled=o.visible=false;
 const turned=new THREE.BufferGeometry();for(const q in geo.attributes)turned.setAttribute(q,geo.attributes[q]);turned.setIndex(new THREE.BufferAttribute(MODELS.arr(name,'hole_1'),1));turned.userData=geo.userData;turned.boundingSphere=geo.boundingSphere;
 const h=F.hole=new THREE.Mesh(turned,skin(turned,F.share,Object.assign({},U,{uLift:{value:D.keys.map(()=>new THREE.Vector4(0,0,8,.01))},uCalm:{value:D.keys.map(()=>11)}}),0));h.name='hollow of the organ '+F.k;h.frustumCulled=h.visible=false;
 const both=new THREE.Group();both.add(m,o,h);F.inn.add(both);WINGS.send(name,both);return null;
 }
 const CLEAR={spleen:96,lungs:74,kidneys:108,uterus:80,bladder:82,prostate:82};if(late())yield;const INTO={spleen:-20};if(late())yield;const UP={uterus:34,bladder:44,prostate:44,kidneys:24};if(late())yield;const S01=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;
 function comes(k,w,l,u){const e=S01(0,1,l);u.set((INTO[k]||0)*e,(UP[k]||0)*e,((CLEAR[k]||100)-w.lo[2])*e,1);}
 const arrive=lw=>{const x=Math.min(1,Math.max(0,(-.30-lw)/.28));return x*x*(3-2*x);};if(late())yield;const BED=10;if(late())yield;const LUNGS_=D.keys.indexOf('lungs');if(late())yield;const WITH={heart:{vessels:.45,veins:.45},liver:{gall:.2},stomach:{gullet:.4},lungs:{airway:.3},uterus:{ovaries:.001},pancreas:{fat:BED},kidneys:{fat:BED,bladder:BED},gut:{fat:BED},colon:{fat:BED}};if(late())yield;
 const LIFTED={heart:.15,liver:.5,spleen:1.7,kidneys:1.35,lungs:1.1,stomach:1.0,pancreas:1.0,uterus:1.35,bladder:1.0,prostate:1.4,gut:.9,colon:.9};if(late())yield;const DIM=.75;if(late())yield;const HUSH={fat:.62,lungs:.72,liver:.62,diaphragm:.72,stomach:.82,gut:.82,colon:.82};if(late())yield;
 const W_OUT=new Set(['lungs','stomach','spleen','pancreas','kidneys','gut','colon','bladder','uterus','prostate']);if(late())yield;
 const W_FULL=new Set(['gut']);if(late())yield;
 const P0=D.paint.map((p,i)=>[i,p]).filter(q=>q[1].tile[0]===0);if(late())yield;let grained=-1;if(late())yield;const grain=g=>{g=.14+.86*g;if(Math.abs(g-grained)<.004)return;grained=g;SK.uRelief.value[0].x=RELIEF[0]*g;SK.uRelief.value[0].y=WET[0]*(.30+.70*g);for(const[i,p]of P0){const h=i===P0[0][0]?g:Math.min(g,.4);for(const[u,k]of[[SK.uPale,'pale'],[SK.uDark,'dark']])u.value[i].set(...p[k].map(c=>1+(c-1)*h));}};if(late())yield;
 const pulse=t=>{const q=(t*70/60)%1,up=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};return[up(.16,.40,q)*(1-up(.46,.72,q)),up(.0,.12,q)*(1-up(.16,.34,q))];};if(late())yield;
 return Object.assign(set,{
 mood:{top:'#3a3230',low:'#141011',pool:'#6a5348',size:1.4},
 params:{w_open:1,m_open:0,w_glass:0,m_glass:0,org_pick:0,org_lift:0,organs_a:1},
 update(S,t){
 if(!L.put(S))return;grain(1-S01(-1.02,-.62,TRIP.view.lw));thin.value=Math.min(2.2,.38*Math.pow(10,TRIP.view.lw));const V_=TRIP.view,pick=Math.round(S.org_pick||0)-1,lifted=S.org_lift||0,[sq,at]=pulse(t),now=performance.now();
 if(Math.abs(TRIP.view.lw-was)>1e-4){was=TRIP.view.lw;stood=now;}if(!clear&&now-stood>4000)glassy();const ready=clear&&WINGS.sent('organs_glass');
 for(const F of figs){
 const open=S[F.k+'_open']||0,glass=S[F.k+'_glass']||0,r=ROOT[F.k],gone=V_.who===F.k&&V_.organ==='muscle'?S01(.72,.98,-V_.lw):0;F.g.visible=r.on>0&&(open>.001||glass>.001)&&gone<1;if(!F.g.visible)continue;
 figureAt(F.k,F.g);F.share.value=r.on*(1-S01(.10,1,gone));r.top=r.top||FITS[F.k].tall;if(glass>.001)glassy();F.line.value=1000*(glass>.001?-1:9);if(glass>.001&&!ready)F.wait=now;if(F.clear){const s=F.wait?S01(0,1100,now-F.wait):1;if(s>=1)F.wait=0;F.scan.value=s<1?(1-s)*(r.top*1000+160)-140:-1000;}
 const up=V_.who===F.k&&V_.lw<(F.up?-.10:-.16),head=V_.organ==='brain'||V_.organ==='nose',aside=V_.organ==='muscle'&&V_.lw>-.85;F.up=up;if(F.clear)F.foot.value=Math.max(F.scan.value,1000*SETS.shell.foot(F.k));
 if(F.clear&&F.crown){const b=V_.who===F.k&&V_.organ==='brain'?V_.bare||0:0,top=F.bands[0][1][0];F.crown.value=b>0?top+15-165*b:1e5;}
 if(F.clear)F.clear.forEach((m,i)=>{const l=Math.min(i,2),far=up&&!((head||aside)&&!l)?0:1;m.geometry=F.lists[l][far];const y=i?F.foot.value:F.scan.value,n=glass>.001&&ready?y<=-999?Infinity:down(F.bands[far][l],y):0;m.visible=n>0;m.geometry.setDrawRange(0,n);});const away=V_.who===F.k&&V_.organ==='muscle'?arrive(V_.lw):0;F.U.uState.value.set(open,glass,pick,away);F.low.value=(1-.45*away)*(1-.93*gone)*(1-.66*(pick>=0?lifted:0));F.faint.value.y=1-Math.max(.66*away,.78*(pick>=0?lifted:0),V_.who===F.k&&V_.organ&&V_.organ!=='brain'&&V_.organ!=='nose'? .30*arrive(V_.lw):0);F.beat.value.set(sq,at,0,0);
 slab(F,V_);const V=TRIP.view,W=F.M.where,Q=pick>=0&&lifted>0&&(!V.who||V.who===F.k)&&W[D.keys[pick]];
 const own=V.who===F.k?D.keys.indexOf(V.organ):-1,stir=Math.max(own>=0&&own===pick?lifted:0,own>=0?SETS.shell.dusk()*1.2:0),near=own<0?0:Math.min(1,Math.max(arrive(V.lw),stir)),calm=F.U.uCalm.value,hush=own===HEART? .95*S01(-1.12,-1.32,V.lw):0;for(let i=0;i<NK;i++){const w=(WITH[V.organ]||{})[D.keys[i]];calm[i]=w===BED?near&&BED+near:near*(i===own?-(LIFTED[V.organ]||.6):(w||1-(1-(HUSH[D.keys[i]]||1))*(1-stir))*(1+DIM*stir));if(hush>0&&i!==own&&w!==BED)calm[i]+=(Math.max(calm[i],hush)-calm[i])*hush/.95;}
 F.U.uAside.value.set(W.heart.mid[0],W.heart.mid[1],own===HEART?20*near:0,1/(78*78));
 const one=Q&&(wholes(F)||{})[D.keys[pick]];if(Q&&!one)F.late=now;const lift=lifted*(F.late&&one?S01(0,500,now-F.late):1),P=one&&lift>0?Q:null,out=P&&lift>.02?one:null,all=fines();if(all&&(V.who===F.k&&V.organ?open>.01||glass>.01:(open>.99||glass>.99)&&(!V.who||V.who===F.k||figs.every(q=>q===F||q.whole))))wholes(F);
 D.keys.forEach((k,i)=>{
 const u=F.lift[0].value[i],q=W[k];u.set(0,0,0,0);
 if(P&&q&&lift){if(i===pick){if(out)comes(k,out,lift,u);else u.set(0,0,80+.5*P.size[2],1).multiplyScalar(lift);}else if(!out&&k!=='fat'&&k!=='colon'&&k!=='diaphragm'&&k!=='vessels'&&k!=='veins'){const dx=q.mid[0]-P.mid[0],dy=q.mid[1]-P.mid[1],l=Math.hypot(dx,dy)||1,a=lift*14*Math.exp(-l/110);u.set(dx/l*a,dy/l*a,0,0);}}
 F.lift[1].value[i].copy(u);F.lift[2].value[i].copy(u);if(out&&i===pick)u.w=F.lift[1].value[i].w=-1;
 });
 if(F.near){if(out){const T=out.turn||[0,0,0],a=T[0]*Math.PI/180*S01(.12,1,lift);F.U.uTurn.value.set(Math.cos(a),Math.sin(a),T[1],T[2]);}F.near.visible=!!out;F.ghost.visible=!!out&&glass>.5;F.hole.visible=!!out&&glass<=.5;if(out){const few=V.lw>-.9&&!W_FULL.has(D.keys[pick]),m=F.near;m.geometry=m.userData.forms[few?1:0];m.userData.forms[0].setDrawRange(out.at[0],out.at[1]);m.userData.forms[1].setDrawRange(out.few[0],out.few[1]);F.hole.geometry.setDrawRange(out.hole[0],out.hole[1]);inGlass.value=glass>.5?1:0;ghost.x=lift*.3;}}
 const inside=V.organ&&V.who===F.k&&!W_OUT.has(V.organ)&&V.lw<(F.fine?-.22:-.28),still=glass<.01&&!P;F.fine=inside;const seen=open>.001&&glass<.999&&F.line.value>F.M.low-30,far=!all||(still&&!inside);
 const clean=glass<.01&&r.on>.999&&(P||SETS.shell.beyond(L,F.g,F.reach[0],F.reach[1]));for(const q of[F.far,F.all])if(q){worn(q.body,clean);worn(q.heart,clean);if(q.more)worn(q.more,clean);}
 F.far.body.visible=seen&&far;F.far.heart.visible=far;{const B=bag();if(B)B[F.k].hush.forEach((v,i,h)=>{h[i]=calm[i]>=BED?calm[LUNGS_]:calm[i];});if(B)for(const m of B[F.k]){worn(m,clean);m.visible=seen&&glass<.01&&!(P&&D.keys[pick]==='lungs');}}
 if(F.all){const A=F.all,e=inside&&!(V.organ==='heart'&&V.lw<-1.33)?0:1,h=glass>.999&&(!inside||V.organ==='brain'||V.organ==='nose')?2:e;A.body.visible=seen&&!far;A.heart.visible=!far&&!(own===HEART&&V.lw<-1.12);const b=!far&&P&&glass<.01&&e?all[F.k].out[D.keys[pick]]||all[F.k].out.spleen:null;A.more.visible=seen&&!!b;if(!far){A.body.geometry=A.G[e];A.heart.geometry=A.H[h];const N=all[F.k];A.G[e].setDrawRange(0,glass>=.01?Infinity:e?N.far:N.front);A.H[h].setDrawRange(0,glass>=.01||h?Infinity:N.heart);if(b)A.more.geometry.setDrawRange(b[0],b[1]);}}
 }
 },
 ready(who,k){const F=figs.find(f=>f.k===who);return!!(F&&(wholes(F)||{})[k]);},
 where(k,at,v){const F=figs.find(f=>f.k===TRIP.view.who),q=F&&F.g.visible&&F.near&&F.near.visible&&F.whole&&F.whole[k];if(!q)return null;const u=F.lift[2].value[D.keys.indexOf(k)];if(!(u.w>0))return null;const c=i=>(q.lo[i]+q.hi[i])/2+at[i]*(q.hi[i]-q.lo[i])/2;F.inn.updateWorldMatrix(true,false);return v.set(c(0)+u.x,c(1)+u.y,c(2)+u.z).applyMatrix4(F.inn.matrixWorld);},
 anchors:{origin:[0,0,0]},labels:[],
 });
});
SETS.organs.world={unit:1,at:[0,0,0],lw:[2.2,1.6,-1.35,-1.6]};
SETS.organs.keys=()=>MODELS.meta('organs').keys;
SETS.organs.grey={value:0};SETS.organs.keep={value:null};
SETS.organs.prep=ms=>MODELS.prep('organs',ms);
SETS.organs_brain=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('organs_brain');if(late())yield;const L=TRIP.level(set,SETS.organs_brain.world);if(late())yield;const F_=FX.of(set).gain(1,1,.32,1).fog(9,.05);if(late())yield;let figs=null;if(late())yield;let forms=null;if(late())yield;let uDew=null;if(late())yield;const SITE=[37.324,63.690,1.4455];if(late())yield;
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};if(late())yield;
 const body=`
if (vD < 1.0) discard;
{ vec3 nn = m.n; int k = int(vK + 0.5); float fc0 = max(dot(nn, V), 0.0);
if (k == 0 || k > 3) { vec3 c = texture2D(uCol1, vUv).rgb; m.col *= c * c; vec2 h = texture2D(uRel, vUv).rg * 2.0 - 1.0; vec3 q1 = dFdx(vP), q2 = dFdy(vP); vec2 u1 = dFdx(vUv), u2 = dFdy(vUv); vec3 a = cross(q2, nn), b = cross(nn, q1), tu = a * u1.x + b * u2.x, tv = a * u1.y + b * u2.y; float iv = inversesqrt(max(max(dot(tu, tu), dot(tv, tv)), 1e-20)); m.n = normalize(nn - (tu * h.x + tv * h.y) * iv * 0.85); }
float wet = k == 3 ? 0.35 : k == 4 ? 0.45 : k == 5 ? 0.60 : 1.0; bool ves = k == 1 || k == 2; if (ves) m.rough = 0.7; m.open = max(m.open, 0.14 + 0.16 * fc0); m.sun = max(m.sun, 0.14 * fc0 * fc0); m.col *= mix(vec3(1.0, 0.80, 0.78), vec3(1.0), smoothstep(0.1, 0.7, m.open)); m.emi += m.col * vec3(0.055, 0.040, 0.038);
vec3 wn = normalize(mix(nn, m.n, k == 0 ? 0.80 : k > 3 ? 0.5 : 0.0)), wr = 2.0 * dot(wn, V) * wn - V; float e = 1.0 - max(dot(wn, V), 0.0), a1 = dot(wr, vec3(-0.300, 0.620, 0.725)) - 1.0, a2 = dot(wr, vec3(0.560, 0.300, 0.772)) - 1.0;
m.emi += vec3(1.0, 0.96, 0.92) * ((ves ? 0.15 * exp2(34.0 * a1) + 0.06 * exp2(30.0 * a2) : mix(0.34 * exp2(210.0 * a1) + 0.10 * exp2(22.0 * a1) + 0.12 * exp2(170.0 * a2), 0.34 * exp2(380.0 * a1) + 0.055 * exp2(30.0 * a1) + 0.13 * exp2(240.0 * a2), uDew)) * (0.75 + 2.0 * e * e * e) * wet * smoothstep(0.03, 0.16, m.col.g) * smoothstep(0.15, 0.65, m.open) * (1.0 - 0.8 * uGlass));
if (uGlass > 0.0) { float r = 1.0 - max(dot(m.n, V), 0.0); m.emi = mix(m.emi, m.emi * 0.35 + (k == 1 ? vec3(1.0, 0.16, 0.09) : k == 2 ? vec3(0.22, 0.26, 0.9) : vec3(1.0, 0.66, 0.58)) * (0.030 + 0.30 * r * r * r + 0.05 * (1.0 - m.open)), uGlass); m.col *= 1.0 - 0.74 * uGlass; }
m.col = mix(m.col, vec3(0.80, 0.90, 1.0) * dot(m.col, vec3(0.45, 0.45, 0.10)), uGrey); m.emi = mix(m.emi, vec3(0.80, 0.90, 1.0) * dot(m.emi, vec3(0.45, 0.45, 0.10)), uGrey); }`;if(late())yield;
 function made(){
 if(figs||!lateFile('organs_brain'))return figs;const D=MODELS.meta('organs_brain'),G=MODELS.geo('organs_brain','brain'),like=n=>{const b=new THREE.BufferGeometry();for(const q in G.attributes)b.setAttribute(q,G.attributes[q]);b.userData=Object.assign({},G.userData);b.setIndex(new THREE.BufferAttribute(MODELS.arr('organs_brain',n),1));b.boundingSphere=G.boundingSphere;return b;};if(D.rings)G.userData.rings=D.rings;forms=[G,like('far'),like('clear')];
 const pic=(n,a)=>{const t=MODELS.tex('organs_brain',n);t.anisotropy=a;return t;},uCol1={value:pic('col',4)},uRel={value:pic('rel',1)};uDew={value:0};
 return figs=['w','m'].map(k=>{
 const g=new THREE.Group(),inn=new THREE.Group(),share={value:1},uGlass={value:0},uHole={value:0},uPress={value:new THREE.Vector3(1.05,1,1.5)},P=D[k],R=P.turn,s=P.scale/1000;L.g.add(g);g.add(inn);inn.matrixAutoUpdate=false;inn.matrix.set(...[0,1,2].flatMap(i=>[R[i][0]*s,R[i][1]*s,R[i][2]*s,P.shift[i]]),0,0,0,1);
 const o=MODELS.geo('organs_brain','dura_'+k),skin=(geo,uHole)=>FX.solid(set,{geo,uv:true,near:1,soft:true,part:share,wrap:.30,thin:.7,uniforms:{uCol1,uRel,uGlass,uHole,uPress,uDew,uGrey:SETS.organs.grey},head:'\n#ifdef attribute\nattribute vec4 aKind;\n#endif\nflat varying float vK; varying highp float vD; uniform float uGlass, uHole, uDew, uGrey; uniform vec3 uPress;',fhead:'uniform sampler2D uCol1, uRel;',move:`vK = aKind.x; vD = 9.0; if (uHole > 0.0) { float d = distance(p, vec3(${SITE.map(x=>x.toFixed(3))})); vD = d / uHole; p -= normalize(p) * uPress.z * smoothstep(uPress.x, uPress.y, vD); }`,body}),m=new THREE.Mesh(forms[1],skin(G,uHole)),bag=new THREE.Mesh(o,skin(o,{value:0}));inn.add(bag);bag.frustumCulled=false;bag.name='dura '+k;m.frustumCulled=false;m.name='brain '+k;inn.add(m);return{k,g,m,bag,inn,share,uGlass,uHole,uPress,net:0,iris:0};
 });
 }
 return Object.assign(set,{
 mood:{top:'#3a3230',low:'#141011',pool:'#6a5348',size:1.4},params:{w_skull:0,m_skull:0,w_glass:0,m_glass:0,organs_brain_a:1},anchors:{origin:[0,0,0]},labels:[],site:SITE,figure:k=>(figs?figs.find(F=>F.k===k)||figs[0]:null),shape:()=>(made()?{geo:forms[0],fine:forms[0].index.array,far:forms[1].index.array,col:figs[0].m.material.uniforms.uCol1.value,rel:figs[0].m.material.uniforms.uRel.value}:null),
 update(S){
 if(!L.put(S)||!made())return;WINGS.send('organs_brain',set.group);if(!WINGS.sent('organs_brain')){for(const F of figs)F.g.visible=false;return;}const V=TRIP.view;uDew.value=smooth((-.72-V.lw)/.26);
 F_.gain(1,1,.32,V.organ==='brain'?1:(1-.5*Math.max(S.w_glass||0,S.m_glass||0))*(1-.72*(S.org_pick>0?S.org_lift||0:0)));
 for(const F of figs){const r=ROOT[F.k],open=S[F.k+'_skull']||0,glass=S[F.k+'_glass']||0;F.g.visible=r.on>0&&(open>.001||glass>.001);if(!F.g.visible)continue;figureAt(F.k,F.g);F.on=V.who===F.k&&V.organ==='brain'?(NETSHOW.now.net_regions||0)*NETSHOW.now.net_node:0;F.net=smooth(F.on);F.share.value=r.on;F.uGlass.value=Math.min(1,glass*7)*(1-Math.max((V.bare||0)*smooth((-1.12-V.lw)/.10),V.organ==='brain'&&V.who===F.k?smooth((-.88-V.lw)/.16):0));F.bag.visible=open>.001&&glass<.5;{if(V.who===F.k){{const now=performance.now();V.ticks=(V.ticks||0)+1;F.up=V.ticks-(V.foldsAt||-99)<9?Math.min(1,(F.up||0)+Math.min(.1,(now-(F.upAt||now))/500)):0;F.upAt=now;}V.brim=V.organ==='brain'?66*smooth((-1.06-V.lw)/.12)*smooth(F.up):0;F.iris=190*Math.min(1,Math.max(0,(F.on-.3)/.7));V.brim*=1-smooth(F.net/.3);F.uHole.value=Math.max(0,F.iris,V.brim*.76);if(V.brim>0)F.uPress.value.set(1.42,1.30,1.1);else F.uPress.value.set(1.05,1,1.5);}else F.uHole.value=F.iris=0;F.m.visible=F.iris<185;}{const own=V.organ==='brain'&&V.who===F.k,inside=own&&V.lw<(F.fine?-.62:-.68);F.fine=inside;{const R=forms[0].userData.rings;if(R&&own){const a=inside&&F.uHole.value>0?R[Math.max(0,Math.min(30,(F.uHole.value/8|0)-1))]:0;forms[0].setDrawRange(a,inside&&V.lw<-1.26&&glass<.01&&!(F.iris>0)?R[14]-a:Infinity);}}F.m.geometry=forms[inside?V.lw<-1.92&&!(F.iris>0)?1:0:glass>.999&&!(own&&V.lw<-.3)?2:1];}}
 },
 });
});
SETS.organs_brain.world={unit:1,at:[0,0,0],lw:[2.2,1.6,-2.1,-2.25]};
const NETMAP=(()=>{
 const SOFT=.25,SIZES=[['globe',99,6],['country',6,4.7],['city',4.7,3.4],['land',3.4,.8],['body',.8,-.7],['organ',-.7,-2],['tissue',-2,-4],['cell',-4,-5.5],['machine',-5.5,-7],['molecule',-7,-99]];
 const WHY={
 land:'','organ.close':'',gone:'',small:'',shut:'',molecule:'',other:'',none:'',
 'organ.nose':'The nose was not measured in the scans.',
 'organ.brain':'The body\'s network joins eleven organs, and the brain is not one of them. Its own begins a step closer.',
 'tissue.nose':'We drew these cells. A network of them would be made up.',
 rooms:'The map of proteins needs every room of a cell. Only our liver cell and our airway cell have them all.',
 folds:'From here on we go into the folds. The bundles run deeper; they are one step back.',
 };
 const MEASURED=['lungs','spleen','pancreas','kidneys','gut','colon'],WHOLE=['hall','globe','vienna',''];
 const NETS={
 routes:{label:'the airline routes',best:7.1},vienna:{label:'Vienna\'s own routes',best:5.6},city:{label:'the underground and the trams',best:3.9,clock:true},
 body:{label:'the body\'s network',best:-.30,page:[-.24,-.08],at:{muscle:.3,brain:.45}},
 limb:{label:'what moves the elbow',best:-.45,till:-1.05},cells:{label:'the liver\'s cells',best:-3.45,from:-3.15},unit:{label:'one nerve cell and its fibres',best:-2.25},regions:{label:'the brain\'s regions and bundles',best:-.70,page:[-.62,-.52],from:-.36,till:-.86,past:'folds',clock:true},touch:{label:'the nerve cell\'s touch points',best:-3.3,from:-2.9,clock:true},
 map:{label:'the proteins of a cell',best:-4.7,at:{nose:-5,'nose.virus':-4.87,liver:-4.7}},
 gate:{label:'the gate of the nucleus',best:-6.62,page:[-6.50,-6.48],from:-6.2},gene:{label:'the start of the albumin gene',best:-7.2,from:-6.93},synapse:{label:'the synapse',best:-6.95,from:-6.4},
 beat:{label:'the heart\'s net of cells',best:-3.6,from:-2.75},seam:{label:'the seam between two heart cells',best:-6.2,from:-5.65},skin:{label:'the ties of a fibre\'s skin',best:-6.75,page:[-6.55,-6.55],from:-5.9},flu:{label:'the proteins of a flu virus',best:-6.98,page:[-6.9,-6.86],from:-6.5},
 ending:{label:'the nerve\'s ending',best:-6.35,from:-5.85},arm:{label:'the muscle\'s pulling piece',best:-5.95,page:[-5.78,-5.80],from:-5.49},heart:{label:'the heart\'s pulling piece',best:-5.93,page:[-5.82,-5.82],from:-5.56},
 };
 const RULE={
 liver:{organ:'!organ.close',tissue:'cells',cell:'map',machine:'gene'},
 heart:{organ:'!organ.close',tissue:'beat',cell:'!rooms',machine:'heart','machine.seam':'seam'},
 nose:{organ:'!organ.nose',tissue:'!tissue.nose',cell:'map',machine:'gate','machine.virus':'flu'},
 brain:{organ:'regions',tissue:'touch',cell:'!rooms',machine:'synapse'},
 muscle:{organ:'limb',tissue:'unit',cell:'!rooms',machine:'arm','machine.nerve':'ending','machine.skin':'skin','machine.engine':'arm'},
 other:{organ:'!organ.close',tissue:'!other',cell:'!other',machine:'!other'},
 none:{organ:'!none',tissue:'!none',cell:'!none',machine:'!none'},
 };
 const EDGE={brain:{organ:.15,cell:-4.55,molecule:-7.25},muscle:{organ:.01,tissue:-1.85,cell:-3.65,machine:-5.2,molecule:-6.28,'molecule.nerve':-7,'molecule.skin':-7.2},heart:{machine:-5.2,molecule:-6.28,'molecule.seam':-6.9},none:{organ:.15},nose:{organ:.15,cell:-4.4,machine:-5.65,'machine.virus':-5.12,'molecule.virus':-7.4},liver:{cell:-4.15,machine:-5.25,molecule:-7.6}};
 const FROM={brain:{regions:['!organ.brain',-.36]},liver:{map:['!shut',-4.43],gene:['!gone',-6.93]},nose:{map:['!shut',-4.62],gate:['!gone',-6.2]}};
 const OUTSIDE=['brain','nose'];
 const sm=x=>(x<=0?0:x>=1?1:x*x*(3-2*x));
 const kind=p=>(RULE[p.at]?p.at:p.organ?'other':WHOLE.includes(p.at||'')||MEASURED.includes(p.at)?'':'none');
 const kept=new Map();
 function sizes(place){
 const at=kind(place),key=at+'.'+(place.fork||'');let L=kept.get(key);if(L)return L;
 const E=EDGE[at]||{},R=RULE[at]||{};L=SIZES.map(([n,a,b])=>({n,a,b}));
 L.forEach((s,i)=>{const e=place.fork&&E[s.n+'.'+place.fork]!==undefined?E[s.n+'.'+place.fork]:E[s.n];if(e!==undefined){s.a=e;L[i-1].b=e;}});
 for(const s of L)s.what=s.n==='globe'?'routes':s.n==='country'?'vienna':s.n==='city'?'city':s.n==='land'?'!land':s.n==='body'?'body':s.n==='molecule'?'!molecule':(place.fork&&R[s.n+'.'+place.fork])||R[s.n]||'body';
 if(!at)for(const s of L)if(s.b<-.7)s.what='body';
 L=L.flatMap(s=>{const n=NETS[s.what],own=FROM[at]&&FROM[at][s.what],a=own?own[1]:n&&n.from;return a!==undefined&&a<s.a-1e-9?[{what:own?own[0]:'!small',a:s.a,b:a},{what:s.what,a,b:s.b}]:[s];});
 L=L.flatMap(s=>{const n=NETS[s.what],e=n&&n.till;return e!==undefined&&e>s.b+1e-9&&e<s.a?[{what:s.what,a:s.a,b:e},{what:'!'+(n.past||'small'),a:e,b:s.b}]:[s];});
 L=L.reduce((o,s)=>{const p=o[o.length-1];if(p&&p.what===s.what)p.b=s.b;else o.push({what:s.what,a:s.a,b:s.b});return o;},[]);
 kept.set(key,L);return L;
 }
 function nearest(place,w){
 if(kind(place)==='none')return null;let best=null,d=1e9;
 for(const s of sizes(place)){if(s.what[0]==='!'||(s.what==='body'&&OUTSIDE.includes(place.at)))continue;const x=Math.max(s.b-w,w-s.a,0);if(x<d-1e-9){d=x;best=s.what;}}
 if(!best)return null;const N=NETS[best];return{net:best,label:N.label,at:place.at,fork:place.fork||'',w:bestOf(best,place.at,0,place.fork)};
 }
 function bestOf(net,at,page,fork){const N=NETS[net];if(fork&&N.at&&N.at[at+'.'+fork]!==undefined)return N.at[at+'.'+fork];return N.at&&N.at[at]!==undefined?N.at[at]:page&&N.page?N.page[page-1]:N.best;}
 const clock=k=>!!(NETS[k]&&NETS[k].clock);
 function at(place,w){
 const L=sizes(place),on=[];let why=null,most=0;
 L.forEach((s,i)=>{
 const none=s.what[0]==='!',by=j=>!none&&L[j]&&L[j].what[0]==='!',hard=j=>clock(s.what)||(L[j]&&clock(L[j].what)),up=s.a>90?1:hard(i-1)?+(w<=s.a):by(i-1)?sm((s.a-w)/SOFT):sm((s.a+SOFT/2-w)/SOFT),down=s.b<-90?1:hard(i+1)?+(w>s.b):by(i+1)?sm((w-s.b)/SOFT):sm((w-s.b+SOFT/2)/SOFT),a=up*down;if(a<=0)return;
 if(none){if(a>most){most=a;why=s.what.slice(1);}}else on.push([s.what,a]);
 });
 const off=why&&!on.length?{why:WHY[why],near:nearest(place,w)}:null;
 return{on,off};
 }
 const IN=1.4,OUT=.5,come=t=>({dim:sm(t/.55),node:sm((t-.12)/.68),link:sm((t-.38)/(IN-.38))}),go=t=>1-sm(t/OUT);
 const WITH='#1fd67a',AGAINST='#ff3cc8',STRONG=.3;
 const WAYS=['#ff7d5e','#6fd67c','#6ba6ff'],BENDS='#ff6410',STRETCHES='#3f8bff',NERVE='#fff0c8';
 const WAY={source:'The path: textbook; Skolnik and others, 1993 (PubMed 8491186), and Lavoie and others, 2020 (PubMed 32576977).',who:[
 ['INSR','hears insulin','It sits in the cell\'s skin. Insulin docks on its outside, and its inside wakes up.','the receptor'],
 ['SHC1','takes it on','It docks on the woken receptor and passes the message on.','Shc'],
 ['GRB2','the coupling','It holds on to one with its middle and to the next with its two ends.','Grb2'],
 ['SOS1','turns on Ras','It turns the next one on.','SOS'],
 ['HRAS','the switch','A switch on the inner side of the cell\'s skin: on or off.','Ras'],
 ['RAF1','wakes MEK','The first of three that wake each other, one after the other.','Raf'],
 ['MAP2K1','wakes ERK','The second of three that wake each other.','MEK'],
 ['MAPK1','goes inside','The third of the three. Woken, it goes into the nucleus.','ERK'],
 ['ELK1','starts genes','It sits on the DNA and starts genes when it is told to.','Elk-1'],
 ]};
 const ROOMS={
 heart:{disc:'#c3b8ff',rim:'#c3b8ff',spring:'#ffd27a',thin:'#8fbcff',tip:'#8fbcff',thick:'#ff9270',mid:'#7fe0b4'},gate:{cargo:'#ffcf8c',out:'#8fd3c0',ring:'#8fd3c0',mesh:'#a9c4f5',in:'#eba3cc',home:'#f7ab86'},
 gene:{far:'#8fd0bf',near:'#ffd08a',bridge:'#c9c2f2',start:'#f4a58a',read:'#a4c6f2'},ending:{nerve:'#ffd27a',felt:'#79dfb6',skin:'#ff9b7a',under:'#ff9b7a',deep:'#ff9b7a'},synapse:{bubble:'#ffd08a',zone:'#ffd08a',from:'#ffd08a',to:'#8fe0c4',mat:'#a9b8f5'},
 seam:{rivet:'#b7b2ff',rope:'#ffb07c',door:'#6fe3d2'},skin:{out:'#ffd27a',skin:'#ff9b7a',in:'#93c2ff'},flu:{skin:'#ff9db0',coat:'#8fd0ff',plan:'#ffd27a'},
 };ROOMS.arm=ROOMS.heart;
 const PLAIN={
 arm:{TTN:['titin','the spring'],ACTN2:['actinin','holds thin threads'],ACTA1:['actin','the thin thread'],NEB:['nebulin','along the thin thread'],TNNI2:['troponin','keeps the motors off'],MYH2:['myosin','the motor'],MYOM1:['myomesin','holds thick threads']},
 heart:{TTN:['titin','the spring'],ACTN2:['actinin','holds thin threads'],ACTC1:['actin','the thin thread'],TNNI3:['troponin','keeps the motors off'],MYH7:['myosin','the motor'],MYOM1:['myomesin','holds thick threads']},
 ending:{AGRN:['agrin','calls the muscle'],LRP4:['LRP4','hears the call'],MUSK:['MuSK','passes it inside'],DOK7:['DOK7','keeps MuSK awake'],RAPSN:['rapsyn','packs receptors'],CHRNB1:['receptors','feel the messenger']},
 gate:{KPNB1:['importin','carries in'],XPO1:['exportin','carries out'],RAN:['Ran','marks the inside'],NUP62:['the mesh','lets few through'],NUP93:['the ring','holds the mesh'],NUP153:['the basket','on the inner side'],RANBP2:['long threads','catch what comes']},
 gene:{FOXA2:['FOXA2','opens the DNA'],CEBPA:['C/EBP alpha','turns on liver genes'],DBP:['DBP','follows the clock'],EP300:['p300','a go-between'],TBP:['TBP','finds the start'],POLR2A:['RNA polymerase','reads the gene']},
 seam:{DSG2:['desmoglein','grips the next cell'],DSP:['desmoplakin','holds the cable'],DES:['desmin','the cable'],CDH2:['N-cadherin','grips the next cell'],VCL:['vinculin','holds the thread'],ACTC1:['actin','the thread that pulls'],GJA1:['connexin-43','the door'],SCN5A:['sodium channel','starts the next cell']},
 skin:{LAMA2:['laminin','the felt outside'],'alpha-DAG1':['dystroglycan outside','holds on to the felt'],'beta-DAG1':['dystroglycan inside','goes through the skin'],DMD:['dystrophin','takes hold inside'],ACTG1:['actin','a thread inside'],SGCB:['a sarcoglycan','part of a stiff post'],DES:['desmin','the cable to the rod'],NOS1:['nNOS','calls for more blood']},
 flu:{HA:['hook','grips the cell'],M1:['coat','under the skin'],NP:['wrapping','winds up the plan'],PB1:['copier','copies the plan'],NA:['scissors','cut it free'],M2:['channel','lets acid in'],NEP:['ferry','takes copies out'],PB2:['copier\'s hand','grabs our messages']},
 synapse:{SYT1:['synaptotagmin','feels the calcium'],STX1A:['syntaxin','helps bags open'],NRXN1:['neurexin','reaches across'],NLGN1:['neuroligin','grips neurexin'],GRIN1:['NMDA receptor','opens if both fire'],GRIA2:['AMPA receptor','opens first'],DLG4:['PSD-95','holds them all']},
 };
 const NAMED={
 all:{
 ACTN2:'alpha-actinin',ACTN3:'alpha-actinin 3',MYOZ1:'calsarcin 2',MYOZ2:'calsarcin 1',LDB3:'ZASP',TCAP:'telethonin',MYPN:'myopalladin',MYOT:'myotilin',FLNC:'filamin',VCL:'vinculin',DES:'desmin',ANKRD1:'CARP',TPM1:'tropomyosin',TPM2:'tropomyosin 2',TNNT2:'troponin T',TNNT3:'troponin T',TNNI2:'troponin I',TNNI3:'troponin I',TNNC1:'troponin C',TNNC2:'troponin C',TMOD4:'tropomodulin',CAPZA1:'CapZ alpha',CAPZB:'CapZ beta',CAPN3:'calpain 3',NEB:'nebulin',ACTA1:'actin',ACTC1:'actin',ACTG1:'gamma-actin',
 MYH2:'myosin',MYH7:'myosin',MYL1:'light chain 1',MYL2:'light chain 2',MYL11:'light chain 2',MYBPC2:'myosin binder',MYBPC3:'myosin binder',MYOM1:'myomesin',MYOM2:'myomesin 2',OBSCN:'obscurin',TRIM63:'MuRF1',
 KPNB1:'importin beta',KPNA1:'importin alpha 5',KPNA2:'importin alpha 1',KPNA3:'importin alpha 4',KPNA4:'importin alpha 3',KPNA5:'importin alpha 6',KPNA6:'importin alpha 7',TNPO1:'transportin',RANBP1:'Ran binder 1',RANBP2:'Ran binder 2',NUP214:'Nup214',NUP88:'Nup88',NUP93:'Nup93',NUP98:'Nup98',NUP62:'Nup62',NUP54:'Nup54',NUP58:'Nup58',NUP153:'Nup153',TPR:'Tpr',XPO1:'exportin',NXF1:'message carrier',NUTF2:'NTF2',RAN:'Ran',CSE1L:'CAS',RCC1:'RCC1',
 HNF1A:'HNF-1 alpha',CEBPA:'C/EBP alpha',CEBPB:'C/EBP beta',DBP:'DBP',NFYA:'NF-Y A',NFYB:'NF-Y B',NFYC:'NF-Y C',FOXA2:'FoxA2',EP300:'p300',CREBBP:'CBP',MED1:'mediator',TBP:'TBP',GTF2B:'TFIIB',POLR2A:'RNA polymerase',POLR2B:'polymerase part 2',
 SNAP25:'SNAP-25',STX1A:'syntaxin 1A',STX1B:'syntaxin 1B',VAMP1:'synaptobrevin 1',VAMP2:'synaptobrevin 2',STXBP1:'Munc18',UNC13A:'Munc13',RIMS1:'RIM',BSN:'bassoon',CACNA1A:'calcium channel',AGRN:'agrin',LAMB2:'laminin beta 2',LAMA5:'laminin alpha 5',LAMC1:'laminin gamma 1',LAMB1:'laminin beta 1',LAMA2:'laminin alpha 2',ACHE:'acetylcholinesterase',COLQ:'collagen Q',HSPG2:'perlecan',NID1:'nidogen',CHRNA1:'receptor alpha',CHRNB1:'receptor beta',CHRND:'receptor delta',CHRNE:'receptor epsilon',LRP4:'LRP4',MUSK:'MuSK',DAG1:'dystroglycan',RAPSN:'rapsyn',DOK7:'DOK7',CRKL:'CrkL',UTRN:'utrophin',DTNA:'dystrobrevin',SNTA1:'alpha-syntrophin',SNTB1:'beta-syntrophin',SNTB2:'beta-syntrophin 2',DMD:'dystrophin',SCN4A:'sodium channel',
 SYT1:'synaptotagmin',SYP:'synaptophysin',RAB3A:'Rab3A',SYN1:'synapsin 1',SYN2:'synapsin 2',NSF:'NSF',NAPA:'alpha-SNAP',CPLX1:'complexin 1',CPLX2:'complexin 2',CASK:'CASK',NRXN1:'neurexin 1',NRXN2:'neurexin 2',NLGN1:'neuroligin 1',NLGN3:'neuroligin 3',GRIN1:'NMDA receptor 1',GRIN2A:'NMDA receptor 2A',GRIN2B:'NMDA receptor 2B',GRIA1:'AMPA receptor 1',GRIA2:'AMPA receptor 2',CACNG2:'stargazin',DLG4:'PSD-95',DLG3:'SAP102',DLG2:'PSD-93',DLGAP1:'GKAP',SHANK1:'Shank 1',SHANK2:'Shank 2',SHANK3:'Shank 3',HOMER1:'Homer',SYNGAP1:'SynGAP',CAMK2A:'CaM kinase alpha',CAMK2B:'CaM kinase beta',GRIP1:'GRIP',PICK1:'PICK',CDK5:'Cdk5',CDK5R1:'p35',
 DSG2:'desmoglein',DSC2:'desmocollin',PKP2:'plakophilin',DSP:'desmoplakin',JUP:'plakoglobin',CDH2:'N-cadherin',CTNNB1:'beta-catenin',CTNNA1:'alpha-catenin',CTNNA3:'alpha-T-catenin',CTNND1:'p120-catenin',GJA1:'connexin-43',TJP1:'ZO-1',SCN5A:'sodium channel',SCN1B:'channel\'s partner',ANK3:'ankyrin',
 'alpha-DAG1':'dystroglycan outside','beta-DAG1':'dystroglycan inside',SGCA:'alpha-sarcoglycan',SGCB:'beta-sarcoglycan',SGCG:'gamma-sarcoglycan',SGCD:'delta-sarcoglycan',SSPN:'sarcospan',NOS1:'nNOS',PLEC:'plectin',
 },
 flu:{HA:'hook',NA:'scissors',M2:'channel',M1:'coat',NEP:'ferry',NP:'wrapping',PB1:'copier',PB2:'copier\'s hand',PA:'copier\'s blade'},
 };
 const nameOf=(k,c)=>(NAMED[k]&&NAMED[k][c])||NAMED.all[c]||(PLAIN[k]&&PLAIN[k][c]&&PLAIN[k][c][0])||c;
 const cap=s=>(/^[a-z][a-z]/.test(s)?s.charAt(0).toUpperCase()+s.slice(1):s);
 function saidOf(k,c,all){
 const e=all.search(/\.\s+[A-Z]/),t0=(e<0?all:all.slice(0,e)).replace(/\.$/,''),t=/^[A-Z]([a-z]| )/.test(t0)?t0.charAt(0).toLowerCase()+t0.slice(1):t0,rest=e<0?'':' '+all.slice(e+1).trim();
 const m=/^([^,:]+)([,:])\s+([\s\S]+)$/.exec(t),own=m&&!/^(the|a|an|one|another|part|what|makes|ties|holds|caps|hears|takes|lets|brings|marks|goes|is)\b/i.test(m[1])?m:null,r=own?own[3]:t,is=/^(the|a|an|one|another|what|part|wound)\b/i.test(r);
 return`${own&&own[2]===':'?cap(own[1])+':':/^the scissors/.test(r)?'These are':is?'It is':'It'} ${r}.${rest}`;
 }
 const KIN={seam:['PKP2','DSC2','CTNNB1','ANK3','SCN1B']};
 const PATH={ending:{who:['AGRN','LRP4','MUSK','DOK7','RAPSN','CHRNB1'],over:[4],also:['CHRNA1','CHRND','CHRNE']},skin:{who:['LAMA2','alpha-DAG1','beta-DAG1','DMD','ACTG1'],over:[],also:[]},flu:{who:['HA','M1','NP','PB1'],over:[],also:[]}};
 const REGION={
 precentral:['Moves the {side} hand','Each half of the brain moves the other side of the body.'],postcentral:['Feels the {side} hand','Touch from the skin arrives here, from the other side of the body.'],paracentral:['Moves and feels the leg','Here the folds turn down between the two halves.'],
 superiorfrontal:['Prepares movements','Its rear part gets a movement ready before it begins.'],caudalmiddlefrontal:['Steers the eyes','From here the eyes are sent to what you want to look at.'],rostralmiddlefrontal:['Plans','It keeps in mind what you are about to do.'],
 parsopercularis:{L:['Speaks','Broca\'s area, in most people on this side. Where it is hurt, words come only with effort.'],R:['Side of the forehead','Its twin on the left is needed for speaking.']},parstriangularis:{L:['Speaks, front part','The front of Broca\'s area.'],R:['Forehead, further front','Its twin on the left helps with speaking.']},
 parsorbitalis:['Forehead, lower edge','It lies just above the outer corner of the eye.'],lateralorbitofrontal:['Weighs what is worth it','It lies on the roof of the eye socket and compares what you could have.'],medialorbitofrontal:['Between the eyes','It lies on the inner side, just above the nose.'],frontalpole:['Tip of the forehead','The foremost end of the brain.'],
 rostralanteriorcingulate:['Front of the belt','A belt of folds runs round the bridge between the two halves.'],caudalanteriorcingulate:['Notices mistakes','It lies on the belt of folds round the bridge between the two halves.'],posteriorcingulate:['Middle of the belt','A belt of folds runs round the bridge between the two halves.'],isthmuscingulate:['Back of the belt','From here the belt goes on towards the places of memory.'],
 precuneus:['Inner side, at the top','It lies between the two halves, above the places that see.'],superiorparietal:['Guides the reach','It knows where the hand is and where the cup stands.'],inferiorparietal:['Brings senses together','What you see, hear and feel comes together here.'],supramarginal:['Above the ear','What you feel and what you hear meet here.'],
 pericalcarine:['Sees','The first of the folds to get what the eyes send, from the other half of the view.'],cuneus:['Sees what is below','It gets the lower half of what you see.'],lingual:['Sees what is above','It gets the upper half of what you see.'],lateraloccipital:['Sees shapes','Here lines and patches become the shape of a thing.'],
 fusiform:['Knows faces','Part of it answers to faces more than to anything else.'],parahippocampal:['Knows places','Part of it answers to rooms and streets more than to things.'],entorhinal:['Finds the way, remembers','The gate to memory. Cells in here keep a map of where you are.'],temporalpole:['Tip of the temple','The foremost end of the lobe behind the temple.'],
 inferiortemporal:['Knows things','It knows a cup for a cup, from whichever side you look.'],middletemporal:['Side of the temple','It runs from the temple back past the ear.'],bankssts:['Groove of the temple','It lies in the long groove above and behind the ear.'],superiortemporal:{L:['Understands speech','Its rear part is Wernicke\'s area. Where it is hurt, words lose their meaning.'],R:['Follows sounds','It goes on with what has just been heard.']},
 transversetemporal:['Hears','The first of the folds to get what the ears send.'],insula:['Tastes, feels within','It lies hidden in the deep groove at the side. Taste arrives here, and news from inside the body.'],
 stem:['To the body','From here on the fibres run down the back, on their way to the muscles.'],cerebellum:['Keeps the balance','The little brain at the back smooths every movement. Its bundle crosses over to the other half.'],
 };
 const REGIONS={first:[['precentral',-1],['postcentral',-1],['parsopercularis',-1],['pericalcarine',-1],['transversetemporal',-1],['superiortemporal',-1],['rostralmiddlefrontal',-1],['entorhinal',-1],['cerebellum',-1]],say(k,side){const r=REGION[k],e=Array.isArray(r)?r:r[side<0?'L':'R'];return e.map(s=>s.replace('{side}',side<0?'right':'left'));},half:side=>(side?`on the ${side<0?'left':'right'} half`:''),
 source:'What a region does: Kandel and others, Principles of Neural Science, 6th edition, 2021. Bundles: Griffa and others, 2019 (CC BY 4.0); Yeh, 2022 (CC BY-SA 4.0).'};
 const nf=x=>String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g,','),many=(n,one,more)=>`${nf(n)} ${n===1?one:more}`;
 const PROT='Links: Menche et al., Science 347, 1257601 (2015).',HPA='Addresses: Human Protein Atlas, proteinatlas.org (CC BY 4.0), seen in cells grown in the lab.',PET='Geist and others, Med 2025, CC BY 4.0. The arcs are drawn by us.',GREEN='#3ce493',PINK='#ff62d6';
 const SCANS=f=>`${nf(f.scans)} scans of ${nf(f.people)} people, lying at rest after hours without food: ${nf(f.healthy)} scans of healthy volunteers, ${nf(f.cancer)} of people with cancer. A link is drawn where two organs go together from person to person more than chance would have it (p < ${f.p}), the other organs allowed for. It does not say that one makes the other change.\nWomen and men are in one network (${nf(f.male)} in 100 were men's), so both figures show the same. Of a pair one ball stands for both; the buttock muscle is the large one we sit on.`;
 const CARD={
 routes:f=>({title:'The airline routes',lines:['This is how a flu travels. Press an airport, and its flights light up.'],count:`${nf(f.airports)} airports, ${nf(f.routes)} routes`,is:f.shown<f.routes?`As they were in 2014. The ${nf(f.shown)} busiest are drawn.`:'As they were in 2014.',source:'OpenFlights, 2014, ODbL.'}),
 vienna:f=>({title:'Vienna\'s own routes',lines:['One flight away: whoever coughs there today may sit here tonight.'],count:`${nf(f.direct)} airports, one flight away`,is:'Real routes, as of 2014; the arcs are drawn.',source:'OpenFlights, 2014, ODbL.'}),
 city:f=>({title:'Underground and trams',lines:[`Every dot is a stop, every white bar a train, sixty times as fast as in life. From ${nf(f.one)} of the ${nf(f.stations)} stations you reach our hall with one change at most.`],dots:f.tints.map(([n,c])=>[c,n]),count:`${nf(f.under)} underground lines, ${nf(f.trams)} trams`,is:'Real courses. Press a stop for its way to us.',source:`Left out: buses, the S-Bahn and the Badner Bahn. The trains are as many as the timetable has on a weekday evening.\nWiener Linien, timetable of December ${f.year}, CC BY 4.0. Data source: City of Vienna, data.wien.gv.at.`}),
 body:f=>({title:'The body\'s network',lines:['A line joins two organs whose use of sugar goes together from person to person.','It is a pattern found by comparing many people, not a wire.',`Whoever uses more in the ${f.most[0]} tends to use more in the ${f.most[1]} too.`],
 keys:[[GREEN,false,'more in one, more in the other'],[PINK,true,'more in one, less in the other']],count:`${nf(f.organs)} organs, ${nf(f.links)} links, ${nf(f.scans)} scans`,is:`Bright: the ${nf(f.bold)} strongest. Point at an organ for its own.`,source:`${SCANS(f)}\n${PET}`}),
 organ:(f,o)=>({title:`${f.name(o.organ)}: ${many(f.of(o.organ).length,'link','links')}`,lines:[`People who use more sugar in the ${f.low(o.organ)} tend to use more, or less, of it in these organs.`],keys:f.say(o.organ).map(([up,t])=>[up?GREEN:PINK,!up,t]),count:'',is:`${nf(f.of(o.organ).length)} of the body's ${nf(f.links)} links.`,source:PET}),
 regions:f=>({title:'The brain\'s bundles',lines:['Water drifts along the brain\'s fibres, and a scanner can follow it. Each cord stands for many thousands of fibres. Which way their messages run, it cannot tell. Press a ball for its own cords.'],keys:[[WAYS[0],false,'from side to side'],[WAYS[1],false,'from front to back'],[WAYS[2],false,'up and down']],
 count:`${nf(f.regions)} regions, ${nf(f.bundles)} bundles`,is:`Averages of ${nf(f.people)} and of ${nf(f.atlas)} people: not her brain, not his.`,source:`The rule: of the pairs of regions found joined in at least ${nf(f.found)} of the ${nf(f.people)} people (${nf(f.pairs)}), those whose course the atlas of bundles knows (${nf(f.known)}); of these the hundred strongest, each region's own two strongest, and the ways of speech: ${nf(f.links)}. The atlas leaves out the short loops between next-door folds; ${nf(f.own)} of them, for seeing, hearing and speech, are drawn by us. Not counted: ${nf(f.balls)} balls and ${nf(f.ways)} ways that are the atlas's alone, down to the body and up from the little brain; and the red arch in the middle, the bridge between the two halves.\nWho is joined to whom: Griffa, Alemán-Gómez and Hagmann, 2019, CC BY 4.0. How the bundles run: Yeh, 2022, the average of ${nf(f.atlas)} people, CC BY-SA 4.0. The ways of speech: Catani and others, 2005. Regions: Desikan and others, 2006.`}),
 cells:f=>({title:'Neighbours in the liver',lines:['Real cells from a healthy liver, another person\'s. A line joins near neighbours. The slice is held up on its glass before our drawn liver.'],
 count:`${nf(f.cells)} cells, ${nf(f.links)} lines`,is:'The cells are measured; the lines are worked out from them.',source:`The slice is ${nf(f.side)} thousandths of a millimetre wide; no line is longer than ${nf(f.reach)}.\nHistoPLUS, CC BY 4.0.`}),
 limb:f=>({title:'What moves the elbow',lines:['A muscle can only pull. So it takes two sides: some bend the elbow, and the one behind stretches it again.','Yet one nerve serves both sides: the radial nerve drives the triceps, and also a muscle that bends.'],keys:[[BENDS,false,'a nerve drives a muscle that bends'],[STRETCHES,false,'a nerve drives the one that stretches'],[PINK,true,'two that pull against each other']],count:`${nf(f.muscles)} muscles, ${nf(f.nerves)} nerves`,is:'Textbook anatomy; the lines are drawn by us.',source:'Anatomy, Shoulder and Upper Limb: reviews in StatPearls. Not shown: the small muscles at the elbow, and the small branch of the radial nerve that the brachialis often gets as well.'}),
 unit:(f,o)=>(o.near?{title:'Where each branch ends',lines:['Each branch of the one nerve cell ends on the side of one fibre, on a small flat plate. One plate is all a fibre gets, about half way along it.'],count:'',is:'Which fibres, and the branches, are drawn by us.',source:'One plate to a fibre, near its middle: textbook. Which fibres they are is ours, and so are the branches, lit and thicker than life.'}:{title:'One nerve cell, many fibres',lines:['Each dot is one fibre that this one nerve cell drives. When the cell fires, they all pull together, scattered among thousands that obey other cells.','The cell itself sits in the spinal cord; its long branch arrives here and divides.'],count:`A couple of hundred fibres, ${nf(f.here)} of them in this bundle`,is:`Estimates differ, and some are higher; ${nf(f.fibres)} are drawn.`,source:'How many: Gath and Stålberg, 1981, for the biceps. Which fibres they are is ours, and so are the branches, lifted out of the muscle to be seen: in the body each ends on the side of its fibre, deep inside.'}),
 beat:(f,o)=>({title:o.chosen?'A beat begins here':'How a beat spreads',lines:['One cell switches on, and wakes the cells it is joined to. So the beat runs on from cell to cell: fast along them, slowly across. Then they all pull.'],dots:[['#86b9d6','at rest'],['#ff9a3c','switched on']],
 count:`Shown ${nf(f.slow)} times slower than life`,is:'Drawn by us, the speed measured. In life a pacemaker of its own starts the beat, and a cell touches about nine others.',source:`${nf(f.cells)} cells, ${nf(f.joints)} joints, drawn by us after microscope pictures: here a cell is joined to ${nf(f.mean)} others.\nIn life it is joined to about nine (dogs: Hoyt and others 1989, PubMed 2645060). The beat runs through this very net: ${f.speed} metres a second along the cells, as measured (dogs: Yan and others 2021, PubMed 34048725). Across them it is about ${nf(f.slant)} times slower on this net; measured in calves, about three times (Clerc 1976, PubMed 1255523). In life a cell stays on for about a third of a second: far longer than the beat takes to cross this view.`}),
 touch:f=>({title:'Where others touch it',lines:['Each dot is a place where another cell touches this one. The light runs the way each touch is felt: along its branches, in to its body.'],count:`${nf(f.all)} places counted, ${nf(f.shown)} drawn`,is:'Found by a program, in the pictures of one thin slice of brain.',
 source:'Not known: which cells they come from. A real cell of another person\'s temporal lobe, from an operation; the cells round it are grown by us.\nH01, Shapson-Coe and others, Science 2024, CC BY 4.0.'}),
 map:(f,o)=>({title:o.flu?'What the flu holds on to':'The proteins of a cell',lines:o.flu?[`Bright: ${nf(f.held)} proteins caught together with the flu's own proteins.`]:['Each speck is a protein at its main address. The bright line is one message out of thousands: insulin knocks at the cell\'s skin, and nine proteins hand the news on until it starts genes.'],
 count:`${nf(f.placed)} proteins, ${nf(f.links)} links`,is:'The same general map is shown for every kind of cell.',source:`${o.flu?'':`Bright: the ${nf(f.way)} of that message; fainter, ${nf(f.others)} others that they hold on to. Press a speck for its own.\n`}${PROT} ${HPA}${o.flu?' Flu: IntAct.':` ${WAY.source}`}`}),
 };
 const SMALL={
 gate:['The gate of the nucleus',['Cargo carriers, and the gate they pass through.'],[['cargo','carriers'],['out','ring and outer threads'],['mesh','the mesh'],['in','the basket'],['home','on the DNA']]],
 gene:['Where the albumin gene starts',['What holds the start of the gene, and what reads it.'],[['far','opens the DNA'],['near','turn the gene on'],['bridge','bridges'],['start','mark its start'],['read','the reader']]],
 synapse:['Who meets whom at the gap',['Above the gap what sends, under it what listens.'],[['zone','sends'],['to','listens'],['mat','holds the listeners']]],
 ending:['The proteins where nerve meets muscle',['The nerve above sends a messenger, and receptors in the muscle catch it. The bright path is how they come to sit right opposite: the nerve\'s agrin calls them together.'],[['nerve','lets the messenger out'],['felt','in the gap'],['skin','feels it']],[['#f0835f',false,'they hold on to each other'],['#f0835f',true,'joined by way of others not shown']],'Known to meet, some only in animals. Our choice; the gap is drawn wide.'],
 seam:['What holds two heart cells together',['Rivets hold the two cells together; ropes pass on the pull. Through the doors slip small charged particles, and the channels beside them start the next cell: so the beat goes on.'],[['rivet','hold on'],['rope','pass on the pull'],['door','pass on the beat']],[['#d9c9e8',false,'known to hold on to each other']],'Found to bind in the lab. Our choice of proteins, each drawn once.'],
 flu:['The proteins a flu virus carries',['Hooks and scissors outside, a coat under the skin, and in it the plan, wound up. The rest it takes from us.'],[['skin','in its skin'],['coat','the coat'],['plan','its plan and copiers']],[['#ffd27a',false,'they hold on to each other']],'Found to bind in the lab. Our choice of proteins, each drawn once.',
 ['Who holds whom in the virus',['From the hook to the copier, each holds on to the next: the hook to the coat, the coat to the wound-up plan, the plan to its copier. Press one, and see how many of our own proteins were caught on it.']]],
 skin:['What holds the skin on',['A chain runs from the felt outside to a thread within: laminin, dystroglycan, dystrophin, actin. It keeps the skin on the muscle while that pulls.'],[['out','outside'],['skin','in the skin'],['in','inside']],[['#f0a45f',false,'they hold on to each other']],'Found to bind in the lab. Our choice of proteins, each drawn once.'],
 arm:['What holds the threads',['Half of one pulling piece: from the disc, where the thin threads hang, to the middle, where the thick ones are tied. When the motors pull, the disc comes nearer.'],[['disc','the disc'],['spring','the spring'],['thin','thin threads'],['thick','thick threads'],['mid','the middle line']],null,'Some links are shown in animals only. The choice is ours.'],
 heart:['The parts of one pulling piece',['From the disc on the left to the middle line, where the thick threads are tied. The spring, titin, reaches the whole way.'],[['disc','the disc'],['spring','the spring'],['thin','thin threads'],['thick','thick threads'],['mid','the middle line']],null,'Found to bind in lab experiments. The choice of proteins is ours.']};
 const READ={ending:1,arm:1,seam:1,skin:1,flu:1};
 for(const k in SMALL)CARD[k]=(f,o={})=>({title:(o.deep&&SMALL[k][5]||SMALL[k])[0],lines:[...(o.deep&&SMALL[k][5]||SMALL[k])[1],...(f[k].ours&&!o.deep?[`In the lab, ${nf(f[k].ours)} of our own proteins were caught on these.`]:[]),...(SMALL[k][3]?[]:['A line joins two proteins that are known to meet.'])],keys:SMALL[k][3],dots:SMALL[k][2].map(([r,t])=>[ROOMS[k][r],t]),count:`${nf(f[k].nodes)} proteins, ${nf(f[k].links)} links in this map`,is:SMALL[k][4]||'The links are measured; each stands where it works, set by us.',source:READ[k]?`Not every link known is here. Each place from the literature, set on our model by us.\nLinks: UniProt (CC BY 4.0), Complex Portal (CC0) and single papers: press a protein for its own.${k==='ending'?' The path: Tintignac and others, 2015 (PubMed 26109340).':''}${k==='ending'||k==='arm'?' Some contacts are shown only with proteins of rat, mouse, rabbit or chicken.':''}${k==='flu'?' A few more, which the virus makes only inside our cells, are not shown.':''}${f[k].ours?' Which of ours: IntAct (CC BY 4.0).':''}`:`${PROT}${k==='heart'?' What that map lacks: UniProt (CC BY 4.0), press a protein for its own.':''} Each place from the literature, set on our model by us.`});
 const card=(net,facts,o={})=>CARD[net](facts,o);
 const BEAT={speed:.65,slow:1500,every:8.6,pull:[4.9,5.7],rest:[5.9,7.4]};
 function wave(D,from){const it=wave.bits(D,from);let r;do r=it.next();while(!r.done);return r.value;}
 wave.bits=function*(D,from){
 const n=D.cell.length/3,m=D.pair.length/2,cell=new Float32Array(n).fill(1e9),joint=new Float64Array(m).fill(1e9),of=Array.from({length:n},()=>[]),X=i=>D.cell[3*i],jx=j=>D.way[9*j+3],jy=j=>D.way[9*j+4];for(let j=0;j<m;j++){of[D.pair[2*j]].push([j]);of[D.pair[2*j+1]].push([j]);}yield;let done=0;
 const H=[],put=(d,j)=>{let i=H.push([d,j])-1;for(;i;){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p;}},take=()=>{const top=H[0],e=H.pop();if(H.length){H[0]=e;for(let i=0;;){let k=2*i+1;if(k>=H.length)break;if(k+1<H.length&&H[k+1][0]<H[k][0])k++;if(H[i][0]<=H[k][0])break;[H[k],H[i]]=[H[i],H[k]];i=k;}}return top;};
 const go=(d,j)=>{if(d<joint[j]){joint[j]=d;put(d,j);}};cell[from]=0;for(const[j]of of[from])go(Math.abs(jx(j)-X(from)),j);
 while(H.length){if(++done%250===0)yield;const[d,j]=take();if(d>joint[j])continue;for(const s of[0,1]){const c=D.pair[2*j+1-s];cell[c]=Math.min(cell[c],d+Math.abs(jx(j)-X(c)));for(const[i]of of[c])if(i!==j)go(d+Math.abs(jx(i)-jx(j)),i);}}
 return{cell,joint};
 };
 function slant(D,from,W){const L=[[],[]],n=D.cell.length/3,mid=l=>l.sort((a,b)=>a-b)[l.length>>1];for(let i=0;i<n;i++){const x=Math.abs(D.cell[3*i]-D.cell[3*from]),y=Math.abs(D.cell[3*i+1]-D.cell[3*from+1]),r=Math.hypot(x,y);if(r<150)continue;if(y<.12*x)L[0].push(W.cell[i]/r);if(x<.3*y)L[1].push(W.cell[i]/r);}return mid(L[1])/mid(L[0]);}
 function graph(n,a,b){const it=graph.bits(n,a,b);let r;do r=it.next();while(!r.done);return r.value;}
 graph.bits=function*(n,a,b){
 const deg=new Uint32Array(n),off=new Uint32Array(n+1),m=a.length,PART=6000;for(let i=0;i<m;i++){deg[a[i]]++;if(a[i]!==b[i])deg[b[i]]++;if(i%PART===PART-1)yield;}
 for(let i=0;i<n;i++)off[i+1]=off[i]+deg[i];const at=off.slice(),to=new Uint32Array(off[n]),link=new Uint32Array(off[n]);yield;
 for(let i=0;i<m;i++){const x=a[i],y=b[i];to[at[x]]=y;link[at[x]++]=i;if(x!==y){to[at[y]]=x;link[at[y]++]=i;}if(i%PART===PART-1)yield;}
 return{n,deg,off,to,link};
 };
 function partners(G,i,o={}){
 const L=[];for(let k=G.off[i];k<G.off[i+1];k++)if(G.to[k]!==i)L.push([G.to[k],G.link[k]]);
 const by=o.by||(j=>G.deg[j]);L.sort((x,y)=>by(y[0],y[1])-by(x[0],x[1])||x[0]-y[0]);return{all:L.length,some:L.slice(0,o.most||12)};
 }
 function*balls(P,n,step){
 const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<3*n;i++){const c=i%3,v=P[i];if(v<lo[c])lo[c]=v;if(v>hi[c])hi[c]=v;}
 const N=lo.map((v,c)=>Math.max(1,Math.ceil((hi[c]-v)/step+1e-6))),id=i=>Math.min(N[0]-1,(P[3*i]-lo[0])/step|0)+N[0]*(Math.min(N[1]-1,(P[3*i+1]-lo[1])/step|0)+N[1]*Math.min(N[2]-1,(P[3*i+2]-lo[2])/step|0));
 const m=N[0]*N[1]*N[2],many=new Uint32Array(m+1);for(let i=0;i<n;i++)many[id(i)+1]++;for(let k=0;k<m;k++)many[k+1]+=many[k];yield true;
 const go=many.slice(),list=new Uint32Array(n);for(let i=0;i<n;i++)list[go[id(i)]++]=i;yield true;
 const at=[],off=[];for(let k=0;k<m;k++){if(k%512===511)yield true;const p=many[k],q=many[k+1];if(p===q)continue;let x=0,y=0,z=0,r=0;for(let j=p;j<q;j++){const i=3*list[j];x+=P[i];y+=P[i+1];z+=P[i+2];}x/=q-p;y/=q-p;z/=q-p;for(let j=p;j<q;j++){const i=3*list[j];r=Math.max(r,Math.hypot(P[i]-x,P[i+1]-y,P[i+2]-z));}at.push(x,y,z,r);off.push(p,q);}
 return{at:new Float64Array(at),off:new Uint32Array(off),list};
 }
 function pick(o,d,P,n,k=.02,ok,B){
 const l=Math.hypot(d[0],d[1],d[2])||1,x=d[0]/l,y=d[1]/l,z=d[2]/l;let best=-1,s=k;
 const one=i=>{
 const a=P[i*3]-o[0],b=P[i*3+1]-o[1],c=P[i*3+2]-o[2],t=a*x+b*y+c*z;if(t<=0)return;
 const q=Math.sqrt(Math.max(0,a*a+b*b+c*c-t*t))/t;if(q<s&&(!ok||ok(i))){s=q;best=i;}
 };
 if(!B){for(let i=0;i<n;i++)one(i);return best;}
 for(let g=0,m=B.at.length/4;g<m;g++){
 const a=B.at[4*g]-o[0],b=B.at[4*g+1]-o[1],c=B.at[4*g+2]-o[2],r=B.at[4*g+3],t=a*x+b*y+c*z;if(t+r<=0)continue;
 const w=r+s*(t+r);if(a*a+b*b+c*c-t*t>=w*w)continue;for(let j=B.off[2*g];j<B.off[2*g+1];j++)one(B.list[j]);
 }
 return best;
 }
 return{BEAT,wave,slant,SIZES,SOFT,bestOf,WITH,AGAINST,STRONG,BENDS,STRETCHES,NERVE,WAY,PLAIN,KIN,PATH,ROOMS,WAYS,REGIONS,NETS,WHY,IN,OUT,sizes,at,nearest,come,go,card,graph,partners,balls,pick,nf,named:nameOf,told:saidOf,MEASURED};
})();
const NETDATA={"body":{"scans":658,"people":548,"healthy":241,"cancer":417,"male":63,"p":0.05,"organs":["adrenal","marrow","heart","intestine","kidneys","liver","lungs","muscle","pancreas","spleen","thyroid"],"names":["Adrenal glands","Bone marrow","Heart","Intestine","Kidneys","Liver","Lungs","Buttock muscle","Pancreas","Spleen","Thyroid"],"links":[[0,2,-0.19],[0,6,0.3],[1,2,-0.19],[1,3,0.37],[1,6,0.15],[2,3,0.27],[2,4,0.23],[2,5,0.31],[2,6,0.73],[2,7,0.17],[2,8,0.22],[2,9,-0.16],[3,4,-0.19],[3,6,-0.31],[3,7,0.23],[4,6,-0.21],[4,8,0.15],[4,9,0.2],[5,6,-0.42],[5,7,0.17],[5,9,0.42],[6,8,-0.16],[6,9,0.2],[6,10,0.25],[7,9,0.18]],"w":{"at":{"adrenal":[-50,1094,149],"marrow":[-6,1133,149],"heart":[33,1219,153],"intestine":[-54,925,154],"kidneys":[82,1054,137],"liver":[-62,1152,151],"lungs":[-83,1255,146],"muscle":[111,877,121],"pancreas":[26,1072,150],"spleen":[102,1160,142],"thyroid":[-9,1353,122]},"light":{"adrenal":[[-49,1092,-7],[38,1095,-4]],"marrow":[[-12,1116,6]],"heart":[[42,1233,47]],"intestine":[[-19,955,64]],"kidneys":[[-81,1042,-3],[63,1029,-1]],"liver":[[-20,1133,32]],"lungs":[[-68,1276,19],[60,1280,14]],"muscle":[[-123,853,-91],[94,852,-73]],"pancreas":[[23,1062,28]],"spleen":[[74,1130,-18]],"thyroid":[[-9,1356,53]]},"links":[[[-50,1094,148],[-44,1113,148],[-37,1130,148],[-29,1147,149],[-20,1164,151],[-9,1179,151],[3,1193,152],[17,1207,152],[33,1219,152]],[[-50,1094,149],[-63,1112,148],[-72,1131,148],[-80,1151,150],[-85,1171,152],[-88,1191,153],[-88,1212,153],[-87,1234,150],[-83,1255,146]],[[-6,1133,148],[-5,1146,149],[-2,1157,150],[2,1168,151],[7,1179,151],[13,1189,152],[20,1199,152],[26,1209,152],[33,1219,152]],[[-6,1133,150],[-21,1109,150],[-32,1084,152],[-41,1059,155],[-47,1033,158],[-51,1006,160],[-54,980,161],[-55,952,159],[-54,925,155]],[[-6,1133,148],[-14,1149,149],[-23,1165,150],[-33,1181,151],[-42,1196,152],[-52,1211,152],[-62,1226,151],[-73,1241,148],[-83,1255,144]],[[33,1219,153],[25,1181,152],[16,1144,150],[7,1107,149],[-4,1070,153],[-16,1033,159],[-28,997,162],[-41,961,160],[-54,925,154]],[[33,1219,152],[42,1199,153],[50,1179,152],[57,1159,150],[64,1139,146],[70,1118,142],[75,1097,138],[79,1076,137],[82,1054,136]],[[33,1219,153],[18,1214,153],[5,1208,153],[-8,1201,153],[-20,1192,153],[-31,1183,153],[-42,1173,153],[-52,1162,152],[-62,1152,151]],[[33,1219,154],[18,1224,153],[4,1229,153],[-11,1233,152],[-25,1238,151],[-39,1243,151],[-54,1247,150],[-68,1251,149],[-83,1255,147]],[[33,1219,152],[60,1180,151],[80,1140,143],[95,1098,130],[105,1055,123],[111,1012,118],[114,967,115],[113,922,116],[111,877,120]],[[33,1219,152],[34,1200,153],[35,1182,152],[35,1163,151],[34,1145,149],[33,1127,147],[31,1108,147],[28,1090,147],[26,1072,149]],[[33,1219,152],[41,1212,152],[50,1204,152],[59,1197,152],[68,1190,151],[76,1182,150],[85,1175,148],[94,1167,145],[102,1160,140]],[[-54,925,153],[-32,936,157],[-12,949,159],[6,964,159],[23,980,158],[39,997,154],[53,1016,149],[68,1035,143],[82,1054,136]],[[-54,925,154],[-74,965,156],[-92,1005,151],[-107,1045,141],[-118,1086,134],[-122,1127,137],[-119,1169,146],[-107,1212,151],[-83,1255,146]],[[-54,925,154],[-35,915,154],[-15,905,152],[5,896,150],[25,889,146],[46,883,141],[67,879,135],[89,877,129],[111,877,120]],[[82,1054,136],[67,1084,140],[51,1113,144],[33,1140,148],[14,1166,151],[-8,1191,152],[-31,1214,152],[-56,1236,150],[-83,1255,145]],[[82,1054,135],[75,1059,138],[69,1062,140],[62,1065,142],[55,1067,143],[48,1068,145],[40,1070,146],[33,1071,147],[26,1072,148]],[[82,1054,136],[85,1067,134],[88,1080,133],[91,1094,132],[94,1107,132],[96,1120,133],[98,1133,136],[100,1147,138],[102,1160,141]],[[-62,1152,152],[-66,1164,153],[-70,1177,154],[-73,1190,155],[-76,1203,155],[-78,1216,154],[-80,1229,152],[-82,1242,150],[-83,1255,147]],[[-62,1152,150],[-67,1100,146],[-60,1057,151],[-43,1019,158],[-19,987,161],[11,958,158],[45,931,147],[79,904,133],[111,877,120]],[[-62,1152,152],[-42,1153,152],[-21,1155,152],[-1,1156,152],[20,1157,152],[41,1158,152],[61,1159,151],[82,1159,148],[102,1160,143]],[[-83,1255,144],[-75,1229,150],[-65,1204,152],[-54,1179,152],[-42,1155,150],[-28,1133,148],[-13,1111,148],[5,1091,149],[26,1072,149]],[[-83,1255,145],[-52,1258,145],[-23,1257,146],[3,1252,147],[28,1243,149],[50,1229,151],[70,1211,152],[87,1187,150],[102,1160,141]],[[-83,1255,145],[-77,1270,141],[-70,1284,137],[-62,1297,134],[-53,1310,131],[-43,1321,128],[-32,1332,126],[-21,1343,124],[-9,1353,121]],[[111,877,120],[127,913,108],[135,948,97],[137,984,92],[135,1019,95],[129,1054,103],[121,1090,113],[111,1125,126],[102,1160,141]]]},"m":{"at":{"adrenal":[-33,1259,173],"marrow":[11,1275,176],"heart":[42,1369,167],"intestine":[14,1083,168],"kidneys":[96,1240,171],"liver":[-56,1307,167],"lungs":[-74,1394,161],"muscle":[124,979,142],"pancreas":[49,1255,177],"spleen":[125,1309,160],"thyroid":[5,1539,112]},"light":{"adrenal":[[-29,1258,-2],[54,1272,-21]],"marrow":[[6,1272,-1]],"heart":[[30,1383,57]],"intestine":[[16,1083,80]],"kidneys":[[-55,1198,7],[80,1216,-5]],"liver":[[-29,1283,33]],"lungs":[[-67,1422,19],[73,1415,19]],"muscle":[[-103,937,-86],[114,939,-115]],"pancreas":[[28,1253,29]],"spleen":[[90,1281,-18]],"thyroid":[[3,1536,71]]},"links":[[[-33,1259,171],[-29,1276,171],[-23,1292,171],[-15,1307,170],[-6,1321,170],[5,1334,169],[16,1346,168],[29,1358,167],[42,1369,166]],[[-33,1259,173],[-51,1272,169],[-64,1286,166],[-73,1302,165],[-78,1319,164],[-79,1337,164],[-79,1356,164],[-77,1375,163],[-74,1394,161]],[[11,1275,175],[13,1288,174],[15,1300,173],[18,1312,172],[22,1324,170],[26,1335,169],[30,1347,168],[36,1358,167],[42,1369,166]],[[11,1275,176],[4,1251,178],[0,1227,178],[-2,1203,178],[-3,1179,177],[-1,1155,175],[2,1131,173],[7,1107,171],[14,1083,168]],[[11,1275,174],[0,1290,172],[-12,1304,170],[-23,1318,168],[-34,1333,167],[-44,1348,165],[-55,1363,164],[-64,1378,162],[-74,1394,160]],[[42,1369,166],[37,1333,170],[32,1298,174],[27,1262,177],[23,1226,178],[19,1190,177],[17,1155,175],[15,1119,171],[14,1083,167]],[[42,1369,166],[51,1354,168],[59,1338,169],[67,1323,170],[74,1307,170],[81,1290,171],[87,1274,171],[92,1257,171],[96,1240,170]],[[42,1369,167],[26,1366,167],[12,1362,167],[-1,1355,168],[-13,1347,168],[-24,1338,168],[-35,1328,168],[-46,1317,168],[-56,1307,167]],[[42,1369,168],[28,1373,167],[14,1377,166],[-1,1381,166],[-15,1384,165],[-30,1386,165],[-45,1389,164],[-59,1392,163],[-74,1394,162]],[[42,1369,165],[80,1326,168],[110,1281,164],[132,1235,155],[147,1187,145],[154,1138,138],[152,1087,138],[142,1034,139],[124,979,141]],[[42,1369,166],[45,1355,168],[47,1341,169],[49,1327,170],[50,1313,172],[50,1298,173],[50,1284,174],[50,1270,175],[49,1255,176]],[[42,1369,165],[53,1363,166],[64,1356,166],[75,1349,166],[85,1341,166],[95,1333,165],[105,1325,164],[115,1317,162],[125,1309,159]],[[14,1083,167],[24,1102,169],[35,1122,171],[45,1142,172],[55,1161,174],[65,1181,174],[76,1201,174],[86,1220,173],[96,1240,170]],[[14,1083,168],[-11,1117,170],[-39,1152,170],[-66,1186,167],[-88,1222,160],[-103,1260,154],[-108,1300,156],[-99,1345,161],[-74,1394,161]],[[14,1083,167],[31,1073,166],[47,1062,164],[62,1051,162],[76,1039,158],[90,1025,154],[102,1011,149],[114,995,145],[124,979,141]],[[96,1240,170],[79,1264,172],[61,1287,173],[42,1309,172],[22,1329,170],[0,1348,168],[-23,1365,165],[-48,1380,163],[-74,1394,160]],[[96,1240,169],[90,1241,171],[83,1242,172],[77,1243,173],[71,1244,174],[65,1246,175],[59,1249,175],[54,1252,175],[49,1255,176]],[[96,1240,170],[97,1249,169],[99,1259,168],[102,1268,167],[105,1276,166],[109,1285,164],[114,1293,163],[119,1301,161],[125,1309,159]],[[-56,1307,168],[-59,1318,168],[-61,1329,167],[-63,1340,167],[-65,1350,166],[-67,1361,166],[-69,1372,165],[-72,1383,164],[-74,1394,162]],[[-56,1307,166],[-64,1249,166],[-61,1197,167],[-48,1151,167],[-26,1110,166],[3,1073,165],[39,1039,161],[80,1008,152],[124,979,141]],[[-56,1307,168],[-34,1303,171],[-11,1299,173],[12,1296,175],[34,1293,176],[57,1293,175],[80,1295,172],[102,1300,168],[125,1309,161]],[[-74,1394,160],[-57,1378,163],[-41,1361,165],[-25,1345,166],[-9,1328,168],[7,1311,171],[21,1293,173],[35,1275,175],[49,1255,176]],[[-74,1394,160],[-42,1400,161],[-12,1401,161],[16,1398,161],[42,1390,162],[66,1378,164],[88,1360,164],[107,1337,163],[125,1309,159]],[[-74,1394,161],[-67,1414,158],[-60,1433,153],[-53,1453,147],[-45,1472,139],[-35,1490,131],[-24,1508,123],[-11,1524,117],[5,1539,112]],[[124,979,141],[120,1020,145],[117,1061,151],[115,1103,155],[114,1144,158],[114,1185,162],[116,1226,163],[120,1268,161],[125,1309,159]]]}},"cells":{"side":214.087,"tile":640,"patch":[212.956,212.956,214.087],"reach":13,"pts":[6.34,209.72,60.61,197.9,4.32,197.13,63.67,188.6,33.54,188.82,2.61,183.94,22.88,183.8,61.88,182.17,8.42,175.94,39.47,173.89,66.61,170.49,62,170.54,56.31,168.61,20.36,159.31,2.88,159.04,60.47,159.23,51.49,157.28,8.81,155.58,22.9,149.65,12.82,148.85,33.94,147.13,11.32,144.25,68.64,142.17,22.32,141.69,56.64,139.78,47.03,136.98,29.04,135.22,21.56,131.96,40.84,131.26,35.03,130.49,7.97,129.56,65.18,126.36,39.03,125.33,55.4,123.48,61.69,123.49,41.97,120.5,13.14,115.06,54.14,115.81,19.74,112.29,46.52,110.09,0.26,100.14,21.05,93.87,26.62,92.6,24.5,85.71,4.66,69.67,25.03,66.96,29.07,60.83,26.32,39.36,24.52,30.93,34.87,28.28,20.8,24.86,51.41,20.21,34.19,20.07,35.4,11.72,45.37,9.74,13.87,7.25,71.11,5.28,135.01,213.26,150.35,213.23,116.07,204.21,114.72,191.26,84.34,186.82,91.59,184.06,109.5,182.86,149.22,181.14,131.31,176.69,158.68,171.2,120.49,168.71,133.14,165.83,85.1,158.99,165.29,153.88,141.38,153.85,138.98,148.68,152.27,147.09,179.28,146.78,145.35,145.58,155.74,139.92,134.86,133.43,149.03,114.66,175.94,91.31,144.3,90.97,128.74,75.82,177.62,66.83,160.59,64.28,138.97,57.61,171.61,54.04,121.1,38.77,96.69,34.34,97.25,22.84,163.31,21.69,123.52,20.76,173.98,17.63,85.08,16.62,118.05,16.57,91.75,15.32,155.66,12.59,80.99,6.4,87.54,1.72,174.65,0.73,201.24,190.65,202.33,157.8,190.52,141.29,213.48,140.57,208.83,131.63,192.1,121.08,208.89,98.27,196.45,77.57,202.48,67.56,212.65,63.1,210.51,53.53],"links":[31,34,2.257,10,11,2.307,19,21,2.421,32,35,2.827,71,72,2.852,41,42,2.854,28,29,2.932,11,12,3.004,28,32,3.098,33,34,3.15,29,32,3.265,3,7,3.339,92,94,3.397,14,17,3.429,90,93,3.447,73,75,3.542,72,75,3.545,48,50,3.558,36,38,3.579,42,43,3.604,45,46,3.672,26,29,3.816,61,62,3.881,33,37,3.885,17,19,3.916,73,76,3.981,18,23,3.992,96,97,4.024,26,27,4.081,49,52,4.121,25,28,4.217,52,53,4.22,47,48,4.31,41,43,4.429,71,75,4.591,15,16,4.594,88,94,4.661,23,26,4.664,37,39,4.762,23,27,4.882,1,3,4.896,108,109,4.904,60,63,4.943,5,8,4.948,56,96,4.972,13,18,4.993,24,25,4.999,102,103,5.036,18,19,5.057,53,54,5.083,12,15,5.133,48,49,5.343,34,37,5.46,92,96,5.503,65,68,5.505,107,108,5.552,21,23,5.645,18,20,5.663,35,39,5.681,11,15,5.709,89,91,5.712,87,88,5.758,7,11,5.813,106,107,5.84,4,6,5.893,89,95,5.942,19,23,5.949,51,54,6.043,13,17,6.069,75,76,6.083,22,24,6.12,12,16,6.159,74,101,6.256,7,10,6.304,0,2,6.374,20,23,6.417,20,26,6.437,13,19,6.445,10,15,6.461,67,68,6.487,59,60,6.511,35,37,6.525,71,73,6.591,2,5,6.65,65,67,6.721,64,66,6.858,33,35,6.876,27,30,6.9,47,49,7.002,82,85,7.063,50,52,7.111,94,96,7.113,94,97,7.118,28,35,7.235,68,71,7.268,70,73,7.341,48,52,7.371,83,85,7.521,21,30,7.534,88,92,7.55,57,58,7.671,27,29,7.682,30,36,7.698,17,21,7.708,7,12,7.709,70,74,7.842,72,77,7.898,25,33,7.943,24,31,7.956,75,77,8.026,4,9,8.03,31,33,8.055,52,54,8.072,22,31,8.09,21,27,8.092,24,33,8.175,6,8,8.227,107,109,8.241,28,33,8.251,20,25,8.281,70,76,8.46,91,98,8.46,51,52,8.609,82,83,8.61,20,28,8.653,20,29,8.665,9,12,8.826,8,14,8.893,63,67,8.956,62,63,8.974,86,90,9.087,16,24,9.119,49,51,9.2,64,65,9.228,38,41,9.23,66,70,9.273,43,45,9.38,27,36,9.439,15,22,9.459,50,55,9.462,6,9,9.661,36,40,9.856,27,38,9.876,103,104,9.886,15,24,9.911,91,95,10.06,101,104,10.136,16,20,10.137,100,101,10.147,56,92,10.22,5,6,10.222,8,13,10.234,9,16,10.255,100,102,10.26,44,45,10.277,13,20,10.297,101,103,10.348,3,61,10.372,16,25,10.388,8,17,10.414,81,84,10.446,57,59,10.496,68,72,10.522,46,47,10.823,82,106,10.839,80,81,10.859,88,93,10.859,40,41,10.86,10,69,10.887,38,42,10.898,53,55,10.995,60,65,11.041,50,53,11.116,64,68,11.133,76,77,11.188,95,98,11.194,83,84,11.316,63,65,11.336,2,6,11.427,101,102,11.483,14,21,11.599,87,92,11.619,32,38,11.642,7,61,11.671,77,78,11.759,22,69,11.768,35,38,11.849,29,38,11.887,7,9,11.989,9,13,12.02,10,61,12.053,38,40,12.075,105,106,12.076,78,80,12.079,66,71,12.25,79,82,12.272,6,13,12.311,15,69,12.318,79,106,12.346,51,56,12.36,74,76,12.362,86,87,12.406,82,107,12.44,56,97,12.548,66,73,12.56,43,44,12.758,86,93,12.915,62,69,12.951,74,100,12.958,84,86,12.98]},"small":{"heart":{"nodes":[["ACTN2","Alpha-actinin, ties the thin threads together. It sits in the disc.","PubMed 19932097",-1070,102.2,193.6,1,"disc"],["MYOZ2","Calsarcin, ties several proteins of the disc together. It sits in the disc.","PubMed 11114196",-1130,18.1,200.4,1,"disc"],["LDB3","ZASP, rests on alpha-actinin. It sits in the disc.","PubMed 10427098",-1130,-159.7,181.4,1,"disc"],["TCAP","Telethonin, the clasp on titin's end. It sits in the disc.","PubMed 9817758",-1070,-67.9,162.5,1,"disc"],["MYPN","Myopalladin, sits in the disc. It sits in the disc.","PubMed 11309420",-1130,186.3,150.3,1,"disc"],["FLNC","Filamin, reaches from the disc towards the surface. It sits in the disc.","PubMed 11038172",-1070,270,136,1,"disc"],["VCL","Vinculin, ties the threads to the cell's skin. It sits at the disc's rim, between one rod and the next.","PubMed 9415431",-1070,430,-37.8,1,"rim"],["DES","Desmin, holds rod to rod. It sits at the disc's rim, between one rod and the next.","PubMed 24200904",-1070,533.4,-81.9,1,"rim"],["TTN","Titin, the spring: one molecule from the disc to the middle line. Its ball stands where titin stretches.","PubMed 9817758",-880,10.2,152.9,1,"spring"],["ANKRD1","Sits on titin's spring. Its ball stands where titin stretches.","PubMed 19525294",-928.2,330,100.2,1,"spring"],["ACTC1","Actin, what the thin threads are made of. It sits on a thin thread.","PubMed 16288873",-590.3,198.9,227.9,1,"thin"],["TPM1","Tropomyosin, covers the thin thread at rest. It sits on a thin thread.","PubMed 8205619",-716.5,97.5,187.5,1,"thin"],["TNNT2","Troponin T, holds the other two troponins on the thread. It sits on a thin thread.","PubMed 12186860",-590,-97.5,162.8,1,"thin"],["TNNI3","Troponin I, keeps the motors off the thread. It sits on a thin thread.","PubMed 25771144",-590,46.3,174,1,"thin"],["TNNC1","Troponin C, feels the calcium. It sits on a thin thread.","PubMed 10850966",-724,-75.2,176.5,1,"thin"],["MYH7","Myosin, the motor itself. It sits on a thick thread.","PubMed 19336582",-420,257,122.8,0,"thick"],["MYL2","A light chain on the motor's neck. It sits on a thick thread.","PubMed 25771144",-230,157.8,221,0,"thick"],["MYBPC3","Holds the motors in check. It sits on a thick thread.","PubMed 10024460",-420,13.5,176.5,0,"thick"],["MYOM1","Myomesin, ties the thick threads. It sits in the middle, where the thick threads are tied.","PubMed 6537951",-40,202.5,154.3,0,"mid"],["MYOM2","Myomesin 2, ties the thick threads. It sits in the middle, where the thick threads are tied.","UniProt P54296",-40,330,84.5,0,"mid"],["OBSCN","Obscurin, lies round the rod. It sits in the middle, where the thick threads are tied.","PubMed 12527750",-40,-98.1,133.4,0,"mid"],["TRIM63","Marks worn parts to be taken away. It sits in the middle, where the thick threads are tied.","PubMed 22821932",-40,77.3,224.9,0,"mid"]],"links":[[0,1,3],[0,8,3],[3,8,3],[8,20,3],[8,21,3],[0,10,2,"UniProt P35609"],[1,5,2],[3,21,2],[5,21,2],[7,21,2],[8,15,2,"UniProt Q8WZ42"],[10,11,2,"UniProt P09493"],[10,13,2,"UniProt P19429"],[10,15,2,"UniProt P12883"],[10,17,2,"UniProt Q14896"],[10,21,2],[11,13,2,"UniProt P19429"],[13,21,2],[15,16,2,"UniProt P12883"],[15,17,2,"UniProt Q14896"],[15,18,2,"UniProt P52179"],[15,19,2,"UniProt P54296"],[16,21,2],[17,21,2],[0,2,1],[0,4,1],[0,6,1],[1,2,1],[1,3,1],[4,8,1],[4,9,1],[6,10,1],[8,9,1],[8,17,1],[8,18,1],[8,19,1],[11,12,1],[12,13,1],[12,14,1],[13,14,1]]},"arm":{"eye":[[-0.014,-0.961,0.275],[0.853,-0.155,-0.498]],"nodes":[["ACTN2","Alpha-actinin, ties the thin threads together. It sits in the disc.","PubMed 19932097",-1255,193.3,40,1,"disc"],["ACTN3","The alpha-actinin of the fast fibres. It sits in the disc.","PubMed 19932097",-1345,79,285,1,"disc"],["MYOZ1","Calsarcin, ties several proteins of the disc together. It sits in the disc.","PubMed 11114196",-1341.8,-89.8,211.6,1,"disc"],["MYOT","Myotilin, holds the thin threads' ends in the disc. It sits in the disc.","PubMed 10958653",-1255,-119.5,40,1,"disc"],["LDB3","ZASP, rests on alpha-actinin. It sits in the disc.","PubMed 10427098",-1345,240.5,285,1,"disc"],["TCAP","Telethonin, the clasp on the ends of two titins. It sits in the disc.","PubMed 9817758",-1255,-282.7,40,1,"disc"],["MYPN","Myopalladin, ties nebulin to alpha-actinin. It sits in the disc.","PubMed 11309420",-1255,42.2,40,1,"disc"],["FLNC","Filamin, reaches from the disc towards the surface. It sits in the disc.","PubMed 11038172",-1345,-268.3,285,1,"disc"],["CAPZA1","Caps the thin threads' ends. It sits in the disc.","PubMed 18272787",-1345,430,156.5,1,"disc"],["CAPZB","Caps the thin threads' ends. It sits in the disc.","PubMed 18272787",-1255,351.5,40,1,"disc"],["DES","Desmin, holds rod to rod. It sits at the disc's rim, between one rod and the next.","PubMed 24200904",-1270,440,0,1,"rim"],["TTN","Titin, the spring: one molecule from the disc to the middle line. Its ball stands where titin stretches.","PubMed 9817758",-1060,135.6,60,1,"spring"],["CAPN3","Cuts other proteins when it is woken, and rests on titin till then. Its ball stands where titin stretches.","PubMed 18310072",-1005.9,-200.8,66.4,1,"spring"],["NEB","Nebulin, runs along the thin thread. It sits on a thin thread.","PubMed 9501083",-1000,315.2,180,1,"thin"],["ACTA1","Actin, what the thin threads are made of. It sits on a thin thread.","PubMed 15198992",-911,234.7,55.3,1,"thin"],["TPM1","Tropomyosin, the cord that covers the motors' places. It sits on a thin thread.","PubMed 8205619",-607.1,262.4,55.8,1,"thin"],["TPM2","Tropomyosin, the cord that covers the motors' places. It sits on a thin thread.","PubMed 7606936",-716.1,224.6,139.5,1,"thin"],["TNNT3","Troponin T, ties the other two troponins to the cord. It sits on a thin thread.","PubMed 17194691",-866.1,39.9,163.6,1,"thin"],["TNNI2","Troponin I, keeps the motors off until calcium comes. It sits on a thin thread.","PubMed 17194691",-869,122.3,108.9,1,"thin"],["TNNC2","Troponin C, feels the calcium. It sits on a thin thread.","PubMed 17194691",-769.4,30.4,90.3,1,"thin"],["TMOD4","Tropomodulin, caps the other end of a thin thread. It sits at the free end of a thin thread.","PubMed 28640448",-160,107.5,180,1,"tip"],["MYH2","Myosin, the motor. It sits on a thick thread.","PubMed 19336582",-405.1,191.1,56.1,0,"thick"],["MYL1","A light chain on the motor's neck. It sits on a thick thread.","PubMed 8145163",-377.4,-5.1,99,0,"thick"],["MYL11","A light chain on the motor's neck. It sits on a thick thread.","PubMed 28640448",-448.1,388,71.4,0,"thick"],["MYBPC2","A band round the thick thread that steadies the motors. It sits on a thick thread.","PubMed 28640448",-560,157,180,0,"thick"],["MYOM1","Myomesin, ties the thick threads. It sits in the middle, where the thick threads are tied.","PubMed 6537951",0,340,180,0,"mid"],["MYOM2","Myomesin 2, ties the thick threads. It sits in the middle, where the thick threads are tied.","UniProt P54296",0,177.3,180,0,"mid"],["OBSCN","Obscurin, lies round the rod. It sits in the middle, where the thick threads are tied.","PubMed 12527750",0,0.6,180,0,"mid"]],"links":[[0,1,2,"UniProt Q08043"],[0,2,2,"UniProt Q9NP98"],[0,4,2,"UniProt O75112"],[0,6,2,"UniProt Q86TC9"],[0,9,2,"PubMed 28640448"],[0,11,2,"PubMed 28640448"],[0,14,2,"PubMed 27287556"],[1,2,2,"UniProt Q9NP98"],[2,3,2,"UniProt Q9UBF9"],[2,4,2,"UniProt O75112"],[2,5,2,"UniProt O15273"],[2,7,2,"UniProt Q14315"],[3,7,2,"UniProt Q14315"],[3,14,2,"UniProt Q9UBF9"],[5,11,2,"Complex Portal CPX-101"],[6,11,2,"UniProt Q86TC9"],[6,13,2,"UniProt Q86TC9"],[8,9,2,"Complex Portal CPX-8695"],[8,14,2,"PubMed 17110933"],[9,13,2,"PubMed 18272787"],[9,14,2,"PubMed 17110933"],[10,13,2,"UniProt P17661"],[11,12,2,"UniProt P20807"],[11,13,2,"UniProt P20929"],[11,21,2,"PubMed 37914935"],[11,24,2,"PubMed 28640448"],[11,25,2,"PubMed 9029142"],[11,27,2,"UniProt Q5VST9"],[13,14,2,"PubMed 30265400"],[14,15,2,"PubMed 15923195"],[14,16,2,"PubMed 22084935"],[14,18,2,"PubMed 17194691"],[14,20,2,"PubMed 10497209"],[14,21,2,"PubMed 20080549"],[14,24,2,"PubMed 29422607"],[15,16,2,"PubMed 15562513"],[15,20,2,"PubMed 10497209"],[16,17,2,"PubMed 17194691"],[17,18,2,"PubMed 10747208"],[17,19,2,"PubMed 10747208"],[18,19,2,"PubMed 10747208"],[21,22,2,"PubMed 8316857"],[21,23,2,"PubMed 8316857"],[21,24,2,"PubMed 31591218"],[21,25,2,"PubMed 9029142"],[21,26,2,"PubMed 9529381"],[25,27,2,"PubMed 28640448"]]},"gate":{"hand":1,"nodes":[["KPNB1","Importin beta, the carrier inwards. It is on its way, with cargo, to the gate and through it.","PubMed 27999437",-84,66,20,0,"cargo"],["KPNA1","Importin alpha, holds the cargo. It is on its way, with cargo, to the gate and through it.","PubMed 27999437",-114,90,10,0,"cargo"],["KPNA2","Importin alpha, holds the cargo. It is on its way, with cargo, to the gate and through it.","PubMed 27999437",-98,104,5,0,"cargo"],["KPNA3","Importin alpha, holds the cargo. It is on its way, with cargo, to the gate and through it.","PubMed 27999437",-78,112,0,0,"cargo"],["KPNA4","Importin alpha, holds the cargo. It is on its way, with cargo, to the gate and through it.","PubMed 27999437",-58,106,5,0,"cargo"],["KPNA5","Importin alpha, holds the cargo. It is on its way, with cargo, to the gate and through it.","PubMed 27999437",-42,96,0,0,"cargo"],["KPNA6","Importin alpha, holds the cargo. It is on its way, with cargo, to the gate and through it.","PubMed 27999437",-118,68,10,0,"cargo"],["TNPO1","Another carrier inwards. It is on its way, with cargo, to the gate and through it.","PubMed 27999437",56,96,5,0,"cargo"],["RANBP1","Lets a carrier go, outside. It is on its way, with cargo, to the gate and through it.","PubMed 27999437",-58,82,15,0,"cargo"],["RANBP2","The longest thread outside. It hangs out of the gate into the cell.","PubMed 7603572",31,56,-13,0,"out"],["NUP214","A thread outside. It hangs out of the gate into the cell.","PubMed 8108440",-40,54,1,0,"out"],["NUP88","Holds the threads outside. It hangs out of the gate into the cell.","PubMed 30543681",-11,36,-44,0,"out"],["NUP93","Holds the mesh to the ring. It sits in the gate's inner ring.","PubMed 27999437",-35,2,23,0,"ring"],["NUP98","One of the threads of the mesh. The mesh fills the channel, and lets only some things through.","PubMed 27999437",-17,-6,6,0,"mesh"],["NUP62","One of the threads of the mesh. The mesh fills the channel, and lets only some things through.","PubMed 27999437",0,2,12,0,"mesh"],["NUP54","One of the threads of the mesh. The mesh fills the channel, and lets only some things through.","PubMed 27999437",16,9,6,0,"mesh"],["NUP58","One of the threads of the mesh. The mesh fills the channel, and lets only some things through.","PubMed 27999437",13,-10,8,0,"mesh"],["XPO1","Exportin, the carrier outwards. It takes its load inside the nucleus, by the gate.","PubMed 27999437",86,-38,20,0,"mesh"],["NXF1","Carries messages out. The mesh fills the channel, and lets only some things through.","PubMed 27999437",-8,17,4,0,"mesh"],["NUTF2","Brings Ran back in. The mesh fills the channel, and lets only some things through.","PubMed 27999437",4,-20,8,0,"mesh"],["RAN","Tells a carrier on which side it is. It is on both sides: loaded inside the nucleus, unloaded outside.","PubMed 27999437",-84,-46,20,0,"mesh"],["NUP153","The foot of the basket. It hangs from the gate into the nucleus.","PubMed 11839768",45,-53,-13,0,"in"],["TPR","The basket itself. It hangs from the gate into the nucleus.","PubMed 11839768",0,-91,26,0,"in"],["CSE1L","Takes importin alpha back out. It hangs from the gate into the nucleus.","PubMed 27999437",106,-62,10,0,"in"],["RCC1","Sits on the DNA and loads Ran. It stays inside the nucleus.","UniProt P18754",-58,-108,10,0,"home"]],"links":[[8,20,4],[0,2,3],[0,20,3],[7,18,3],[7,20,3],[10,18,3],[14,15,3],[14,16,3],[14,18,3],[14,19,3],[17,20,3],[18,21,3],[19,20,3],[0,3,2],[0,6,2],[0,8,2],[0,9,2],[0,13,2],[0,14,2],[0,23,2],[3,24,2],[6,23,2],[7,9,2],[7,10,2],[7,13,2],[8,24,2],[9,14,2],[9,17,2],[9,20,2],[10,11,2],[10,17,2],[11,13,2],[13,14,2],[13,18,2],[13,22,2],[13,24,2],[14,17,2],[14,21,2],[17,21,2],[17,24,2],[18,20,2],[20,21,2],[20,23,2],[20,24,2],[0,1,1],[0,4,1],[0,7,1],[0,15,1],[0,19,1],[0,21,1],[1,3,1],[1,9,1],[1,14,1],[1,15,1],[1,23,1],[2,14,1],[2,23,1],[3,5,1],[3,19,1],[3,20,1],[4,23,1],[5,19,1],[5,20,1],[7,21,1],[8,17,1],[9,10,1],[9,21,1],[10,14,1],[10,21,1],[12,22,1],[13,17,1],[15,16,1],[15,19,1],[19,21,1],[21,22,1]]},"gene":{"hand":1,"nodes":[["HNF1A","Turns on genes of the liver. It sits just before the start of the gene.","PubMed 3690666",-19.5,0,1.6,0,"near"],["CEBPA","Turns on genes of the liver. It sits just before the start of the gene.","PubMed 2711183",-34,0,1,0,"near"],["CEBPB","Turns on genes of the liver. It sits just before the start of the gene.","PubMed 2711183",-38.5,6.5,2,0,"near"],["DBP","Turns on genes by the clock of the day. It sits just before the start of the gene.","PubMed 2331750",-43,0,1,0,"near"],["NFYA","One of three that bind as one. It sits just before the start of the gene.","PubMed 2711183",-27,3.4,2,0,"near"],["NFYB","One of three that bind as one. It sits just before the start of the gene.","PubMed 2711183",-23.8,-3,2,0,"near"],["NFYC","One of three that bind as one. It sits just before the start of the gene.","PubMed 2711183",-29.6,-3,2,0,"near"],["FOXA2","Opens the packed DNA. It sits on a piece of DNA of its own, before the gene.","PubMed 10635321",-54,0,1,0,"far"],["EP300","A bridge that loosens the DNA's spools. It sits over them, and joins those on the DNA to the reader.","UniProt Q09472",-23,18,3,0,"bridge"],["CREBBP","A bridge that loosens the DNA's spools. It sits over them, and joins those on the DNA to the reader.","UniProt Q92793",-36,20,3,0,"bridge"],["MED1","Part of the mediator. It sits over them, and joins those on the DNA to the reader.","UniProt Q15648",-9,20,3,0,"bridge"],["TBP","Finds the start and bends the DNA there. It sits where the reading starts.","UniProt P20226",-10.5,0,1,0,"start"],["GTF2B","Sets the reader on the start. It sits where the reading starts.","UniProt Q00403",-6,3.6,2,0,"start"],["POLR2A","The largest part of the reader. It runs along the gene and reads it.","UniProt P24928",2,0,1,0,"read"],["POLR2B","The second part of the reader. It runs along the gene and reads it.","UniProt P30876",7,4,2,0,"read"]],"links":[[4,5,3],[5,6,3],[8,9,3],[9,12,3],[9,13,3],[11,12,3],[12,13,3],[0,1,2],[0,8,2],[0,9,2],[1,2,2],[1,3,2],[1,4,2],[1,8,2],[1,9,2],[2,8,2],[2,9,2],[3,8,2],[4,6,2],[5,8,2],[5,11,2],[8,13,2],[10,13,2],[11,13,2],[13,14,2],[6,11,1],[8,10,1],[8,11,1],[8,12,1],[11,14,1],[12,14,1]]},"ending":{"eye":[[0,-0.69,0.8],[1,0,0]],"nodes":[["SNAP25","One of the three that open a bag. It is in the nerve's end.","PubMed 26109340",4.5,278.5,16.6,0,"nerve"],["STX1B","One of the three that open a bag. It is in the nerve's end.","PubMed 26203110",60.2,217.3,-9.8,0,"nerve"],["VAMP1","One of the three that open a bag: it sits on the bag itself. It is in the nerve's end.","PubMed 26109340",-28.8,202.2,-0.5,0,"nerve"],["STXBP1","Helps the three to close round each other. It is in the nerve's end.","PubMed 26109340",130.9,265.4,31.4,0,"nerve"],["UNC13A","Makes a bag ready to open. It is in the nerve's end.","PubMed 26109340",69.8,310,-20,0,"nerve"],["RIMS1","Holds the bags where they will open. It is in the nerve's end.","PubMed 23252894",-1.8,310,-20,0,"nerve"],["BSN","Bassoon, marks the place where bags open. It is in the nerve's end.","PubMed 23252894",137.6,310,-20,0,"nerve"],["CACNA1A","The gate that lets calcium in: at that the bags open. It is in the nerve's end.","PubMed 23252894",-101,176.6,34.6,0,"nerve"],["AGRN","Agrin, the nerve's word to the muscle: gather here. It is in the gap, in the thin felt between nerve and muscle.","PubMed 26109340",185,33.6,31.2,0,"felt"],["LAMB2","A part of laminin that marks the place where a nerve ends. It is in the gap, in the thin felt between nerve and muscle.","PubMed 23252894",-48.4,89.3,8.6,0,"felt"],["LAMA5","A part of laminin, a thread of the felt. It is in the gap, in the thin felt between nerve and muscle.","PubMed 26109340",23.5,110.4,-15.8,0,"felt"],["LAMC1","A part of laminin, a thread of the felt. It is in the gap, in the thin felt between nerve and muscle.","UniProt P11047",36.8,73.9,26.5,0,"felt"],["ACHE","Clears the messenger away. It is in the gap, in the thin felt between nerve and muscle.","PubMed 26109340",194.4,114,-20,0,"felt"],["COLQ","The tail that holds the clearing enzyme in the felt. It is in the gap, in the thin felt between nerve and muscle.","PubMed 26109340",107.3,112.1,-17.8,0,"felt"],["HSPG2","Perlecan, what the tail of the clearing enzyme holds on to. It is in the gap, in the thin felt between nerve and muscle.","PubMed 11802174",128.3,67.8,13.7,0,"felt"],["CHRNA1","Part of the receptor. It is in the muscle's skin, across from the nerve.","PubMed 26109340",-126,6,-10,0,"skin"],["CHRNB1","Part of the receptor. It is in the muscle's skin, across from the nerve.","PubMed 26109340",-156,-8,40,0,"skin"],["CHRND","Part of the receptor. It is in the muscle's skin, across from the nerve.","PubMed 26109340",-204.4,6,-10,0,"skin"],["CHRNE","Part of the receptor. It is in the muscle's skin, across from the nerve.","PubMed 26109340",-240,-8,40,0,"skin"],["LRP4","Catches agrin. It is in the muscle's skin, across from the nerve.","PubMed 26109340",122,-8,40,0,"skin"],["MUSK","Hears of agrin through LRP4, and calls the receptors together. It is in the muscle's skin, across from the nerve.","PubMed 26109340",42,-6.3,38.1,0,"skin"],["DAG1","Dystroglycan, ties the felt to the muscle. It is in the muscle's skin, across from the nerve.","PubMed 26109340",84.4,4.6,-8.3,0,"skin"],["RAPSN","Rapsyn, packs the receptors side by side. It is just under the muscle's skin.","PubMed 26109340",-88,-50,-20,0,"under"],["DOK7","Switches MuSK on from within. It is just under the muscle's skin.","PubMed 26109340",-18,-50,-20,0,"under"],["CRKL","Is called in by DOK7. It is just under the muscle's skin.","PubMed 21041412",-49.1,-95,40,0,"under"],["UTRN","Utrophin, ties the surface to the threads within. It is just under the muscle's skin.","PubMed 26109340",60.5,-93.8,38.6,0,"under"],["DTNA","Dystrobrevin, goes with utrophin and dystrophin. It is just under the muscle's skin.","PubMed 26109340",234.9,-92.7,37.3,0,"under"],["SNTA1","Syntrophin, holds others to utrophin and dystrophin. It is just under the muscle's skin.","PubMed 10736203",131.1,-95,40,0,"under"],["DMD","Dystrophin, ties the surface to the threads within. It is down in the folds of the muscle's skin.","PubMed 26109340",265,-175,40,0,"deep"],["SNTB2","The syntrophin of the folds. It is down in the folds of the muscle's skin.","PubMed 10736203",32.2,-175,40,0,"deep"],["SCN4A","The channel that starts the muscle's own signal. It is down in the folds of the muscle's skin.","PubMed 26109340",164.3,-120,-20,0,"deep"]],"links":[[0,1,2,"Complex Portal CPX-26399"],[0,2,2,"Complex Portal CPX-26399"],[0,5,2,"PubMed 11438518"],[1,2,2,"Complex Portal CPX-26399"],[1,3,2,"PubMed 19164740"],[1,4,2,"PubMed 8999968"],[4,5,2,"PubMed 16732694"],[4,6,2,"PubMed 19812333"],[7,9,2,"PubMed 23252894"],[8,11,2,"PubMed 10581249"],[8,19,2,"UniProt O00468"],[8,21,2,"UniProt O00468"],[9,10,2,"Complex Portal CPX-1780"],[9,11,2,"Complex Portal CPX-1780"],[10,11,2,"Complex Portal CPX-1780"],[10,21,2,"PubMed 14701821"],[12,13,2,"UniProt P22303"],[13,14,2,"UniProt Q9Y215"],[13,20,2,"PubMed 23553736"],[14,21,2,"PubMed 10022829"],[15,16,2,"Complex Portal CPX-26535"],[15,17,2,"Complex Portal CPX-26535"],[15,18,2,"Complex Portal CPX-26535"],[16,17,2,"Complex Portal CPX-26535"],[16,22,2,"PubMed 18987183"],[19,20,2,"PubMed 24234652"],[20,23,2,"UniProt Q18PE1"],[21,22,2,"PubMed 11342559"],[21,25,2,"UniProt Q14118"],[21,28,2,"UniProt Q14118"],[23,24,2,"PubMed 21041412"],[25,27,2,"PubMed 8576247"],[25,29,2,"PubMed 8576247"],[26,27,2,"Complex Portal CPX-2424"],[26,28,2,"PubMed 9356463"],[27,28,2,"UniProt P11532"],[27,30,2,"PubMed 9412493"],[28,29,2,"UniProt P11532"],[29,30,2,"PubMed 9412493"]]},"synapse":{"hand":1,"nodes":[["SYT1","Feels the calcium. It sits on a bag of the sending side.","UniProt P21579",13,48,24,0,"bubble"],["VAMP1","One of the three that open a bag. It sits on a bag of the sending side.","UniProt P23763",34,68,16,0,"bubble"],["VAMP2","One of the three that open a bag. It sits on a bag of the sending side.","UniProt P63027",29,38,16,0,"bubble"],["SYP","Sits on every bag. It sits on a bag of the sending side.","UniProt P08247",-9,64,16,0,"bubble"],["RAB3A","Brings the bag in. It sits on a bag of the sending side.","UniProt P20336",58,60,16,0,"bubble"],["SYN1","Keeps the bags in store. It sits on a bag of the sending side.","UniProt P17600",-29,62,16,0,"bubble"],["SYN2","Keeps the bags in store. It sits on a bag of the sending side.","UniProt Q92777",-47,50,16,0,"bubble"],["NSF","Takes the three apart again. It is where the sending side opens its bags.","UniProt P46459",70,46,16,0,"zone"],["NAPA","Helps to take the three apart. It is where the sending side opens its bags.","UniProt P54920",76,30,16,0,"zone"],["SNAP25","One of the three that open a bag. It is where the sending side opens its bags.","UniProt P60880",62,13,16,0,"zone"],["STX1A","One of the three that open a bag. It is where the sending side opens its bags.","UniProt Q16623",50,24,24,0,"zone"],["STX1B","One of the three that open a bag. It is where the sending side opens its bags.","UniProt P61266",36,15,16,0,"zone"],["STXBP1","Guides the three. It is where the sending side opens its bags.","UniProt P61764",54,42,16,0,"zone"],["CPLX1","Holds the three till the calcium comes. It is where the sending side opens its bags.","UniProt O14810",23,20,16,0,"zone"],["CPLX2","Holds the three till the calcium comes. It is where the sending side opens its bags.","UniProt Q6PUV4",11,25,16,0,"zone"],["RIMS1","Marks the place. It is where the sending side opens its bags.","UniProt Q86UR5",-4,31,16,0,"zone"],["UNC13A","Makes the bag ready. It is where the sending side opens its bags.","UniProt Q9UPW8",-15,22,16,0,"zone"],["BSN","Bassoon, the frame of the place. It is where the sending side opens its bags.","UniProt Q9UPA5",-23,38,16,0,"zone"],["CASK","Lies under the skin of the sending side. It is where the sending side opens its bags.","UniProt O14936",-51,28,16,0,"zone"],["NRXN1","Neurexin, reaches over the gap. It is in the skin of the sending side.","UniProt Q9ULB1",-35,12,24,0,"from"],["NRXN2","Neurexin, reaches over the gap. It is in the skin of the sending side.","UniProt P58401",-53,12,16,0,"from"],["NLGN1","Neuroligin, meets neurexin. It is in the skin of the listening side.","UniProt Q8N2Q7",-35,-12,24,0,"to"],["NLGN3","Neuroligin, meets neurexin. It is in the skin of the listening side.","UniProt Q9NZ94",-53,-12,16,0,"to"],["GRIN1","Part of the NMDA receptor. It is in the skin of the listening side.","UniProt Q05586",45,-12,24,0,"to"],["GRIN2A","Part of the NMDA receptor. It is in the skin of the listening side.","UniProt Q12879",59,-16,16,0,"to"],["GRIN2B","Part of the NMDA receptor. It is in the skin of the listening side.","UniProt Q13224",33,-17,16,0,"to"],["GRIA1","Part of the AMPA receptor. It is in the skin of the listening side.","UniProt P42261",17,-17,16,0,"to"],["GRIA2","Part of the AMPA receptor. It is in the skin of the listening side.","UniProt P42262",5,-12,24,0,"to"],["CACNG2","Stargazin, goes with the AMPA receptor. It is in the skin of the listening side.","UniProt Q9Y698",-7,-14,16,0,"to"],["DLG4","PSD-95, holds the receptors. It is in the mat under the skin of the listening side.","UniProt P78352",3,-48,24,0,"mat"],["DLG3","SAP102, holds the receptors. It is in the mat under the skin of the listening side.","UniProt Q92796",21,-42,16,0,"mat"],["DLG2","PSD-93, holds the receptors. It is in the mat under the skin of the listening side.","UniProt Q15700",-15,-38,16,0,"mat"],["DLGAP1","Joins the mat's layers. It is in the mat under the skin of the listening side.","UniProt O14490",-3,-64,16,0,"mat"],["SHANK1","The mat's frame. It is in the mat under the skin of the listening side.","UniProt Q9Y566",-23,-68,16,0,"mat"],["SHANK2","The mat's frame. It is in the mat under the skin of the listening side.","UniProt Q9UPX8",19,-68,16,0,"mat"],["SHANK3","The mat's frame. It is in the mat under the skin of the listening side.","UniProt Q9BYB0",1,-77,16,0,"mat"],["HOMER1","Ties the frame together. It is in the mat under the skin of the listening side.","UniProt Q86YM7",-39,-60,16,0,"mat"],["SYNGAP1","A brake. It is in the mat under the skin of the listening side.","UniProt Q96PV0",35,-57,16,0,"mat"],["CAMK2A","Remembers a strong signal. It is in the mat under the skin of the listening side.","UniProt Q9UQM7",49,-42,16,0,"mat"],["CAMK2B","Remembers a strong signal. It is in the mat under the skin of the listening side.","UniProt Q13554",59,-57,16,0,"mat"],["GRIP1","Holds the AMPA receptor. It is in the mat under the skin of the listening side.","UniProt Q9Y3R0",-51,-38,16,0,"mat"],["PICK1","Takes the AMPA receptor in. It is in the mat under the skin of the listening side.","UniProt Q9NRD5",-39,-33,16,0,"mat"],["CDK5","Marks other proteins, and so changes what they do. It is in the mat under the skin of the listening side.","UniProt Q00535",65,-32,16,0,"mat"],["CDK5R1","P35, starts CDK5. It is in the mat under the skin of the listening side.","UniProt Q15078",71,-46,16,0,"mat"]],"links":[[9,10,4],[42,43,4],[2,9,3],[2,10,3],[5,42,3],[18,19,3],[21,29,3],[23,29,3],[24,29,3],[24,42,3],[25,29,3],[25,38,3],[27,41,3],[0,9,2],[0,10,2],[0,15,2],[0,19,2],[2,3,2],[2,13,2],[4,15,2],[4,18,2],[5,6,2],[7,8,2],[7,10,2],[8,10,2],[9,12,2],[9,13,2],[9,15,2],[10,13,2],[10,14,2],[10,42,2],[12,42,2],[12,43,2],[18,20,2],[18,24,2],[18,29,2],[19,21,2],[19,22,2],[20,22,2],[22,29,2],[22,30,2],[22,31,2],[23,24,2],[23,25,2],[23,30,2],[23,31,2],[23,37,2],[23,38,2],[24,30,2],[24,31,2],[24,32,2],[24,38,2],[24,39,2],[25,30,2],[25,31,2],[25,37,2],[25,39,2],[26,28,2],[26,36,2],[26,41,2],[27,40,2],[28,29,2],[28,30,2],[28,31,2],[29,30,2],[29,31,2],[29,32,2],[29,33,2],[29,34,2],[29,37,2],[30,37,2],[31,32,2],[32,33,2],[32,34,2],[33,36,2],[37,38,2],[38,39,2],[38,43,2],[0,8,1],[0,13,1],[1,10,1],[1,11,1],[2,7,1],[2,8,1],[2,11,1],[2,14,1],[3,10,1],[4,17,1],[7,27,1],[8,9,1],[8,13,1],[9,14,1],[10,12,1],[10,15,1],[11,12,1],[15,17,1],[15,38,1],[16,17,1],[20,21,1],[21,30,1],[21,31,1],[23,28,1],[26,27,1],[26,38,1],[26,39,1],[26,40,1],[27,28,1],[27,29,1],[30,32,1],[30,38,1],[32,35,1],[38,42,1],[40,41,1]]},"seam":{"hand":1,"close":{"lw":[-6.2,-6.75],"at":[[-14,268,6],[15,274,6],[-40,236,8],[-64,264,8],[-114,252,12],[58,246,8],[1,150,6],[-34,128,8],[-58,96,8],[-60,190,8],[44,168,8],[-76,142,10],[-122,122,12],[168,6,6],[118,-50,8],[262,20,6],[288,-22,6],[216,70,8]]},"nodes":[["DSG2","Desmoglein, reaches out of our cell and grips desmocollin of the next one. It is at a rivet between two heart cells.","UniProt Q14126",-17,338,6,0,"rivet"],["DSC2","Desmocollin, reaches out of the next cell and grips desmoglein of ours. It is at a rivet between two heart cells.","PubMed 16600422",17,344,6,0,"rivet"],["PKP2","Plakophilin, ties the grips and the cables together. It is at a rivet between two heart cells.","UniProt Q99959",-78,306,8,0,"rivet"],["DSP","Desmoplakin, holds the cables to the rivet. It is at a rivet between two heart cells.","PubMed 16600422",-128,366,8,0,"rivet"],["DES","Desmin, the cable: it runs on through the whole cell. It is at a rivet between two heart cells.","UniProt P17661",-222,380,14,0,"rivet"],["JUP","Plakoglobin, sits on the grips from within, at rivets and ropes. It is at a rivet between two heart cells.","PubMed 16600422",84,296,8,0,"rivet"],["CDH2","N-cadherin, reaches out of both cells, and the two halves grip each other in the gap. It is at a rope between two heart cells, where the last thin threads end.","UniProt P19022",1,150,6,0,"rope"],["CTNNB1","Beta-catenin, sits on the tail of N-cadherin. It is at a rope between two heart cells, where the last thin threads end.","PubMed 16600422",-66,132,8,0,"rope"],["CTNNA1","Alpha-catenin, passes the pull on to the threads. It is at a rope between two heart cells, where the last thin threads end.","PubMed 16600422",-112,82,8,0,"rope"],["CTNNA3","A second alpha-catenin: it also holds the rivet's plakophilin. It is at a rope between two heart cells, where the last thin threads end.","UniProt Q9UI47",-104,226,8,0,"rope"],["CTNND1","Keeps N-cadherin in its place in the skin. It is at a rope between two heart cells, where the last thin threads end.","PubMed 16600422",66,176,8,0,"rope"],["VCL","Vinculin, fastens the thin threads where they pull. It is at a rope between two heart cells, where the last thin threads end.","PubMed 16600422",-142,164,10,0,"rope"],["ACTC1","The thin thread of the heart's muscle, tied to the seam at its end. It is at a rope between two heart cells, where the last thin threads end.","UniProt P68032",-226,116,12,0,"rope"],["GJA1","Connexin-43: twelve of it, six from each cell, make one door. It is at the doors between two heart cells.","UniProt P17302",262,6,6,0,"door"],["TJP1","ZO-1, sits at the rim of a patch of doors. It is at the doors between two heart cells.","PubMed 16600422",170,-74,8,0,"door"],["SCN5A","Nav1.5: it opens when the beat arrives, and lets sodium in. It is at the doors between two heart cells.","UniProt Q14524",464,22,6,0,"door"],["SCN1B","Goes with the sodium channel, and holds the two skins close beside the doors. It is at the doors between two heart cells.","PubMed 30106376",512,-34,6,0,"door"],["ANK3","Ankyrin-G, keeps the sodium channels where the cells meet. It is at the doors between two heart cells.","UniProt Q12955",372,98,8,0,"door"]],"links":[[0,1,2,"PubMed 27298358"],[0,2,2,"UniProt Q14126"],[1,5,2,"UniProt Q02487"],[2,3,2,"UniProt Q99959"],[2,9,2,"UniProt Q99959"],[3,4,2,"PubMed 9261168"],[5,6,2,"PubMed 7650039"],[6,7,2,"PubMed 10462708"],[6,10,2,"UniProt O60716"],[7,8,2,"UniProt P35221"],[7,9,2,"UniProt Q9UI47"],[7,11,2,"PubMed 20086044"],[8,11,2,"UniProt P18206"],[8,12,2,"PubMed 7568023"],[8,14,2,"PubMed 9214391"],[11,12,2,"PubMed 7816144"],[13,14,2,"UniProt Q07157"],[13,17,2,"PubMed 21617128"],[15,16,2,"UniProt Q14524"],[15,17,2,"UniProt Q14524"]]},"skin":{"hand":1,"close":{"lw":[-6.8,-7.35],"at":[[16,-60,8],[34,-66,6],[30,-88,6],[12,-98,6],[-16,-66,4],[3,-26,8],[0,4,8],[-17,-46,6],[-34,-9,8],[-34,-34,6],[-15,-18,6],[-17,4,6],[40,13.5,10],[-3,9,7],[-14,15,9],[-18.6,18.6,9],[-27,26,11],[66,66,7.5],[-52,24,12],[-62,60,13]]},"nodes":[["LAMA2","Laminin, stands in the felt and holds on to dystroglycan with its foot. It is in the felt outside the muscle fibre.","UniProt P24043",30,-98,8,0,"out"],["LAMB1","One of the three strands that laminin is made of. It is in the felt outside the muscle fibre.","UniProt P07942",66,-86,6,0,"out"],["LAMC1","One of the three strands that laminin is made of; nidogen holds on to it. It is in the felt outside the muscle fibre.","UniProt P11047",58,-134,6,0,"out"],["NID1","Nidogen, ties laminin to the rest of the felt. It is in the felt outside the muscle fibre.","UniProt P14543",14,-150,6,0,"out"],["HSPG2","Perlecan, a long thread of the felt that carries sugar chains. It is in the felt outside the muscle fibre.","UniProt P98160",-24,-92,4,0,"out"],["alpha-DAG1","The outer half of dystroglycan: it sits on the skin and holds on to the felt. It is in the skin of the muscle fibre.","UniProt Q14118",3,-26,8,0,"skin"],["beta-DAG1","The inner half of dystroglycan: it goes through the skin, and dystrophin holds its end. It is in the skin of the muscle fibre.","UniProt Q14118",0,4,8,0,"skin"],["SGCA","Alpha-sarcoglycan, stands on the skin beside dystroglycan. It is in the skin of the muscle fibre.","UniProt Q16586",-28,-52,6,0,"skin"],["SGCB","Beta-sarcoglycan, wound together with two others into one stiff post. It is in the skin of the muscle fibre.","UniProt Q16585",-56,-9,8,0,"skin"],["SGCG","Gamma-sarcoglycan, wound together with two others into one stiff post. It is in the skin of the muscle fibre.","UniProt Q13326",-58,-38,6,0,"skin"],["SGCD","Delta-sarcoglycan, wound together with two others into one stiff post. It is in the skin of the muscle fibre.","UniProt Q92629",-26,-20,6,0,"skin"],["SSPN","Sarcospan, lies wholly in the skin and keeps the others side by side. It is in the skin of the muscle fibre.","UniProt Q14714",-27,5,6,0,"skin"],["DMD","Dystrophin, a long springy molecule under the skin: one end on dystroglycan, the other on actin. It is just under the skin of the muscle fibre.","UniProt P11532",62,14,10,0,"in"],["DTNA","Dystrobrevin, sits beside dystrophin's end. It is just under the skin of the muscle fibre.","UniProt Q9Y4J8",-14,32,8,0,"in"],["SNTA1","Alpha-syntrophin, a holder: it keeps the messenger maker at the skin. It is just under the skin of the muscle fibre.","UniProt Q13424",-38,48,8,0,"in"],["SNTB1","Beta-syntrophin, a second holder at dystrophin's end. It is just under the skin of the muscle fibre.","UniProt Q13884",10,50,8,0,"in"],["NOS1","NNOS, makes nitric oxide, a messenger that is gone within seconds. It is just under the skin of the muscle fibre.","UniProt P29475",-22,82,10,0,"in"],["ACTG1","Gamma-actin, a thin thread under the skin; not the one that pulls. It is just under the skin of the muscle fibre.","PubMed 10974007",127,24,10,0,"in"],["PLEC","Plectin, ties the cables to the skin. It is just under the skin of the muscle fibre.","PubMed 17389230",-76,28,12,0,"in"],["DES","Desmin, the cable: it runs from the skin to the discs of the rods. It is just under the skin of the muscle fibre.","UniProt P17661",-88,82,14,0,"in"]],"links":[[0,1,2,"Complex Portal CPX-1771"],[0,2,2,"Complex Portal CPX-1771"],[0,5,2,"PubMed 10022829"],[1,2,2,"Complex Portal CPX-1771"],[2,3,2,"Complex Portal CPX-1282"],[4,5,2,"PubMed 10022829"],[5,6,2,"PubMed 39663457"],[5,10,2,"PubMed 39663457"],[6,11,2,"PubMed 39663457"],[6,12,2,"UniProt P11532"],[6,18,2,"PubMed 17389230"],[7,10,2,"PubMed 39663457"],[8,9,2,"PubMed 39663457"],[8,10,2,"PubMed 39663457"],[8,11,2,"PubMed 39663457"],[9,10,2,"PubMed 39663457"],[12,13,2,"UniProt Q9Y4J8"],[12,14,2,"UniProt Q13424"],[12,15,2,"UniProt Q13884"],[12,16,2,"PubMed 19229108"],[12,17,2,"PubMed 10974007"],[12,18,2,"PubMed 17389230"],[13,14,2,"PubMed 9214383"],[13,15,2,"PubMed 9214383"],[14,16,2,"PubMed 8625413"],[18,19,2,"UniProt P17661"]]},"flu":{"ours":1019,"hand":1,"nodes":[["HA","Haemagglutinin, the hook: it grips the sugars on a cell, and later melts the virus's skin into the cell's. It is in the virus's skin.","UniProt P03452",43.6,33.4,-0.7,0,"skin",45],["NA","Neuraminidase, the scissors: they cut new viruses free of the sugars. It is in the virus's skin.","UniProt P03468",54,2.8,15.7,0,"skin",16],["M2","A channel: inside a cell it lets acid into the virus, and the coat lets go. It is in the virus's skin.","UniProt P06821",14.1,40,6.3,0,"skin",173],["M1","The coat: thousands of these, side by side. It lies under the virus's skin.","UniProt P03485",29.5,14,17.5,0,"coat",191],["NEP","The ferry: later it takes new copies of the plan out of the cell's nucleus. It sits on the inside of the virus's coat.","PubMed 8356796",32,-7.8,-19.6,0,"coat",6],["NP","The wrapping: the plan is wound up on many of these. It is on one of the eight strands inside the virus.","UniProt P03466",9.5,-12.4,19,0,"plan",213],["PB1","The middle of the copier: it strings a copy of the plan together. It sits at the end of a strand inside the virus.","PubMed 25226414",2,8,32,0,"plan",265],["PB2","A part of the copier: it takes hold of our cell's own messages where they begin. It sits at the end of a strand inside the virus.","PubMed 25226414",-11.1,6.2,32,0,"plan",494],["PA","A part of the copier: it cuts that beginning off, and the virus's own messages start with it. It sits at the end of a strand inside the virus.","PubMed 25226414",6.8,15.3,27.7,0,"plan",58]],"links":[[0,3,2,"PubMed 28794042"],[1,3,2,"PubMed 10954572"],[2,3,2,"PubMed 18701586"],[3,4,2,"PubMed 8356796"],[3,5,2,"PubMed 17622633"],[5,6,2,"PubMed 9621005"],[5,7,2,"PubMed 9621005"],[6,7,2,"UniProt P03431"],[6,8,2,"UniProt P03431"],[7,8,2,"PubMed 25409142"]]}},"limb":{"nodes":[["mc","musculocutaneous nerve","The nerve of the front of the upper arm.","nerve","PubMed 30480938"],["ra","radial nerve","The nerve of the back of the arm. It winds round the bone to the front of the elbow.","nerve","PubMed 30521261"],["bi","biceps","It bends the elbow, and turns the palm up.","bends","PubMed 30137823"],["br","brachialis","It lies under the biceps and does one thing only: it bends the elbow.","bends","PubMed 31869094"],["bd","brachioradialis","It helps to bend the elbow, though the nerve of the stretching side drives it.","bends","PubMed 30252366"],["tr","triceps","It stretches the elbow.","stretches","PubMed 30725681"]],"links":[["mc","bi",1,"PubMed 30480938"],["mc","br",1,"PubMed 30480938"],["ra","tr",1,"PubMed 30725681"],["ra","bd",1,"PubMed 30252366"],["bi","tr",-1,"PubMed 30137823, 30725681"],["br","tr",-1,"PubMed 31869094, 30725681"],["bd","tr",-1,"PubMed 30252366, 30725681"]]},"unit":{"here":23,"mid":[2128,3272,-8313],"root":[-913,995,-6978],"at":[[1273,3087,-8406],[1402,3050,-8111],[1517,3445,-8971],[1625,3031,-8198],[1638,3000,-7793],[1809,3202,-8493],[1849,3443,-8692],[1866,2990,-7772],[1924,3653,-9437],[1982,2994,-7783],[2096,3518,-8897],[2154,3090,-7753],[2180,3058,-7952],[2180,3764,-9169],[2249,3208,-7704],[2321,3421,-8438],[2404,3167,-7773],[2552,3117,-7820],[2648,3334,-8491],[2757,3574,-8736],[2772,3367,-8251],[2857,3393,-8467],[2887,3339,-8095],[436,1197,-10580],[3682,1139,-10569],[760,964,-7365],[1163,1185,-10660],[3518,1138,-10404],[2056,799,-5598],[2336,880,-6264],[803,1090,-8512],[-507,980,-7646],[16,877,-6617],[3537,821,-6061],[900,982,-7540],[-609,1185,-9972],[3840,908,-7040],[2688,879,-6393],[1715,788,-5389],[-607,1128,-8984],[544,1034,-7793],[4819,1017,-8590],[996,1176,-10438],[864,1200,-10873],[598,1172,-9325],[-610,958,-7484],[1525,885,-6203],[-513,1069,-8543],[4159,837,-6435],[3068,956,-7038],[810,1155,-9225],[4769,985,-8248],[2849,943,-6964],[-275,933,-7171],[1264,1187,-9561],[3115,934,-6871],[271,1153,-9196],[2774,1181,-11402],[3379,903,-6646],[4086,1165,-10571],[549,1158,-9063],[747,1157,-10132],[464,936,-7039],[1731,843,-5852],[3967,1038,-8517],[5017,1071,-9721],[2825,798,-5729],[4693,919,-7506],[2543,793,-5629],[4066,1128,-9869],[4170,1032,-8626],[-739,994,-7912],[4030,1186,-11009],[3276,1178,-11407],[4427,1142,-10140],[4214,936,-7449],[2075,889,-6261],[4214,1145,-10150],[3847,829,-6342],[4828,1045,-9036],[1432,1190,-10876],[4769,967,-8071],[-590,1161,-9480],[2211,1163,-10267],[-405,1145,-9242],[-219,1188,-10426],[-233,1060,-8267],[4029,1051,-8734],[469,1170,-10250],[3425,1068,-8713],[-184,1071,-8443],[838,1189,-10607],[-714,1148,-9231],[396,1200,-10841],[219,1205,-10629],[-134,1204,-10657],[2273,774,-5495],[4021,990,-8051],[694,1194,-9921],[2021,891,-6435],[1078,917,-7080],[3421,1000,-7729],[4417,911,-7214],[2504,1168,-10725],[3093,808,-5853],[3229,987,-7379],[574,959,-7318],[573,1154,-10074],[4894,907,-7437],[599,1080,-8290],[3038,1167,-11243],[5118,1034,-9039],[3785,1023,-8157],[4271,965,-7766],[3855,891,-6825],[3429,1122,-10104],[2941,1151,-10356],[674,1107,-8759],[309,891,-6729],[4151,1117,-9719],[3715,1098,-9908],[1408,860,-5985],[415,1048,-7936],[-265,1155,-9445],[-226,1095,-8788],[3959,1138,-10069],[1543,1219,-11141],[4355,1163,-10454],[2703,1127,-9945],[751,1023,-7717],[3581,971,-7366],[1143,1212,-10007],[-217,1142,-9863],[962,1168,-10270],[3612,998,-7646],[4618,886,-6883],[391,1049,-8109],[-313,856,-6484],[3950,1149,-10340],[3065,781,-5551],[350,969,-7447],[77,1121,-8985],[4619,1129,-10043],[1287,1199,-9891],[-834,1112,-8755],[4238,908,-7157],[2781,964,-7211],[2454,1151,-10064],[84,1188,-10411],[2647,1155,-10294],[3121,1109,-9254],[1475,1212,-10225],[2611,831,-5839],[3603,1049,-8541],[1281,797,-5451],[4515,1074,-9591],[5163,923,-7761],[4870,891,-7149],[1079,797,-5489],[-86,980,-7600],[-552,1174,-9738],[3369,814,-5954],[4600,1030,-8662],[5128,902,-7536],[-456,935,-7245],[-11,985,-7760],[3193,1028,-7950],[4612,1013,-8490],[931,1140,-8903],[2031,832,-5825],[4552,1117,-9857],[4402,1054,-9054],[4448,1003,-8377],[810,835,-5811],[3304,1119,-9532],[1173,970,-7520],[1350,942,-7262],[850,884,-6139],[1635,1184,-10842],[4057,1077,-9198],[-249,1114,-9049],[1133,1177,-9366],[1981,849,-5999],[5088,1048,-9249],[3915,1168,-10694],[3994,899,-6925],[3345,1160,-10887],[36,1089,-8414],[5248,981,-8411],[271,944,-7242],[4879,938,-7813],[26,1170,-10190],[3460,984,-7494],[25,967,-7421],[4506,935,-7677],[1118,1033,-7872],[2458,770,-5439],[3885,976,-7526],[-323,1079,-8643],[-967,1157,-9358],[2353,1152,-10421],[3150,913,-6689],[3933,1065,-8982],[1975,787,-5440],[2809,1145,-10148],[454,1087,-8416],[50,1175,-9503],[2113,1180,-11297],[630,1189,-10512]],"tips":[[436,142,-10580,154,60,36],[3682,110,-10569,51,79,43],642,[1163,128,-10660,69,157,34],[3518,113,-10404,118,42,32],[2056,69,-5598,148,209,47],485,1545,[-507,75,-7646,66,62,40],[16,46,-6617,16,121,52],[3537,66,-6061,139,102,26],838,[-609,157,-9972,129,184,37],1777,747,[1715,74,-5389,69,97,32],[-607,148,-8984,25,168,41],871,[4819,104,-8590,3,161,32],[996,127,-10438,2,218,40],[864,135,-10873,201,50,33],2043,[-610,64,-7484,197,127,31],160,[-513,110,-8543,78,141,27],[4159,61,-6435,226,55,52],1380,2056,[4769,91,-8248,152,175,37],1192,[-275,61,-7171,201,211,25],2469,1251,1843,[2774,111,-11402,249,143,28],1176,[4086,146,-10571,195,216,48],1856,[747,119,-10132,129,162,38],262,72,2850,[5017,102,-9721,188,57,34],[2825,64,-5729,148,194,33],[4693,72,-7506,223,70,26],[2543,64,-5629,247,103,31],[4066,137,-9869,23,191,30],3030,[-739,71,-7912,4,172,36],[4030,150,-11009,73,143,41],[3276,115,-11407,202,173,33],[4427,146,-10140,62,118,29],2181,369,[4214,145,-10150,158,146,34],[3847,55,-6342,77,214,42],[4828,108,-9036,82,66,29],[1432,127,-10876,190,211,39],[4769,84,-8071,196,160,41],[-590,156,-9480,3,109,49],3330,[-405,151,-9242,1,205,30],[-219,138,-10426,121,136,33],[-233,118,-8267,9,175,55],3053,[469,127,-10250,103,188,33],2760,[-184,118,-8443,219,161,33],[838,134,-10607,93,136,23],[-714,156,-9231,19,125,35],[396,136,-10841,149,128,37],[219,149,-10629,17,192,31],[-134,147,-10657,166,188,38],[2273,54,-5495,134,125,42],2519,[694,170,-9921,162,185,47],478,558,2059,[4417,80,-7214,169,98,39],[2504,118,-10725,129,121,42],[3093,66,-5853,164,144,26],1770,519,[573,118,-10074,48,71,41],[4894,68,-7437,145,99,40],1220,[3038,105,-11243,143,63,34],[5118,102,-9039,197,132,33],2500,2423,1615,[3429,108,-10104,150,71,37],[2941,121,-10356,132,206,40],1711,93,[4151,134,-9719,33,95,41],[3715,96,-9908,68,118,38],59,907,[-265,151,-9445,123,78,32],[-226,123,-8788,143,63,44],[3959,137,-10069,60,194,32],[1543,150,-11141,144,52,63],[4355,154,-10454,96,136,29],3307,891,1883,2744,[-217,114,-9863,154,211,40],[962,125,-10270,208,95,37],2083,[4618,85,-6883,200,196,37],999,[-313,36,-6484,48,140,40],[3950,136,-10340,246,73,50],[3065,66,-5551,197,94,41],521,1605,[4619,141,-10043,33,104,30],2720,[-834,145,-8755,68,92,32],[4238,78,-7157,132,104,40],1384,3297,[84,139,-10411,234,205,41],3445,3051,3068,276,2705,[1281,74,-5451,64,128,40],[4515,101,-9591,233,181,46],[5163,67,-7761,98,101,29],[4870,74,-7149,222,161,53],[1079,69,-5489,40,95,43],442,[-552,157,-9738,28,193,35],[3369,67,-5954,225,105,49],[4600,109,-8662,8,44,40],[5128,61,-7536,137,208,36],[-456,57,-7245,50,158,41],606,2126,[4612,102,-8490,8,63,32],1892,127,[4552,136,-9857,216,110,47],[4402,107,-9054,59,81,32],[4448,94,-8377,101,106,35],[810,77,-5811,242,161,31],3273,918,824,22,[1635,123,-10842,72,179,37],3327,[-249,127,-9049,210,155,33],2285,186,[5088,104,-9249,82,155,35],[3915,141,-10694,22,168,32],1763,[3345,115,-10887,121,157,32],1051,[5248,87,-8411,117,144,28],325,[4879,73,-7813,13,74,31],[26,129,-10190,6,168,36],1921,353,[4506,72,-7677,186,42,43],1114,[2458,57,-5439,184,79,28],2111,[-323,114,-8643,246,199,34],[-967,160,-9358,79,87,39],[2353,112,-10421,186,46,38],1099,3177,[1975,70,-5440,187,186,28],3422,1264,[50,170,-9503,165,129,39],[2113,105,-11297,87,87,37],[630,137,-10512,7,219,45]],"tree":[[209,-913,995,-6978,92,28,65,97,1,61],[135,-724,1024,-6852,144,-107,89,67,-29,162,82,23,150],[134,-431,911,-6451,96,-12,109,113,-24,84,139,0,45],[132,-83,875,-6213,192,49,21,180,1,55,188,-19,10],[110,477,906,-6127,142,-3,-100,135,23,-104,127,1,-112,118,10,-130],[103,999,937,-6573,101,-27,-117],[102,1100,910,-6690,118,18,-110,129,22,-90,150,28,-61,160,21,-38],[98,1657,999,-6989,40,-4,-16],[74,-724,1024,-6852,65,-30,-76,60,8,-82],[72,-599,1002,-7010,27,-28,-159,-21,-18,-161],[69,-593,956,-7330,-70,21,-120],[68,-663,977,-7450,-30,-5,-40],[67,-693,972,-7490,-86,10,-117,-83,12,-123],[66,-862,994,-7730,-78,13,-150,-8,57,-170],[59,1697,995,-7005,120,-25,-81],[59,-948,1064,-8050,93,13,-145,90,11,-138,68,14,-157],[57,-697,1102,-8490,-2,4,-40],[54,-699,1106,-8530,-51,15,-180],[52,-750,1121,-8710,-9,9,-120,4,10,-120],[51,-755,1140,-8950,44,10,-142,69,8,-129],[49,-642,1158,-9221,65,2,-53],[48,-577,1160,-9274,18,1,-9],[47,-559,1161,-9283,156,-2,-10],[46,-403,1159,-9293,59,-2,18],[45,-344,1157,-9275,154,-1,-13],[39,1697,995,-7005,170,38,28,174,15,-6,175,-1,1,165,-32,52,136,-19,101],[38,2517,996,-6829,114,-50,105,126,-40,97],[38,-190,1156,-9288,41,24,-157,20,9,-163],[36,2757,906,-6627,168,-7,34,170,0,22,158,-3,62],[36,1817,970,-7086,148,44,-75,169,12,-24,170,-47,15,166,-17,36,167,-4,39],[35,2637,958,-7095,109,-2,20,111,-1,9],[34,2857,955,-7066,40,0,-10],[34,-129,1189,-9608,91,2,-114],[33,2897,955,-7076,130,13,-103,104,12,-123,113,12,-127],[33,-38,1191,-9722,122,4,-65,122,4,-52,131,1,-46],[32,3244,992,-7429,36,1,-24],[31,3253,896,-6509,85,-19,101,71,-18,115],[31,3280,993,-7453,87,4,-52,84,2,-55],[30,3409,859,-6293,129,-21,115],[30,3451,999,-7560,18,0,-14],[29,3538,838,-6178,108,-15,20,111,-9,8],[29,3469,999,-7574,44,1,-46],[28,3513,1000,-7620,23,2,-35],[28,337,1200,-9885,100,0,-33,100,0,-33],[27,3757,814,-6150,183,22,35,174,-18,57,183,-14,25,174,-2,-50,166,6,-82],[27,3536,1002,-7655,17,2,-37],[27,537,1200,-9951,20,0,-6],[26,4637,808,-6165,183,-2,-53,187,-3,-41,182,2,-58,148,9,-106,73,15,-164,-32,18,-185,-64,21,-180,-77,10,-174,-96,10,-164],[26,3553,1004,-7692,25,10,-139,15,5,-138,16,4,-141],[25,5141,888,-7290,-61,8,-78],[25,3609,1023,-8110,52,6,-180],[25,557,1200,-9957,100,0,-33],[24,5080,896,-7368,-16,2,-19],[24,3661,1029,-8290,9,-9,-60],[23,3670,1020,-8350,9,11,-150,12,11,-150],[23,1817,970,-7086,46,12,-150,23,-2,-155,11,4,-159],[22,477,906,-6127,80,-31,-14],[22,657,1200,-9990,40,0,-17],[21,697,1200,-10007,20,0,-9],[20,3691,1042,-8650,4,3,-40],[20,717,1200,-10016,121,3,-62,116,2,-56,123,-9,-59],[19,3695,1045,-8690,12,8,-100,10,9,-100],[18,3717,1062,-8890,10,11,-140,3,8,-140],[18,1077,1196,-10193,60,-27,-32],[17,3730,1081,-9170,-2,1,-20],[17,1137,1169,-10225,100,-1,-52],[16,3728,1082,-9190,-19,7,-135,-16,7,-130,-3,3,-135],[16,557,875,-6141,162,-7,-76,180,8,-33,182,19,-17,177,1,-37,179,5,-35],[16,1237,1168,-10277,60,1,-25],[15,3690,1099,-9590,17,-16,-60],[15,1437,901,-6339,196,-20,23,176,-13,77,168,-7,101],[15,1297,1169,-10302,121,8,-29,119,15,-35],[14,3707,1083,-9650,17,2,-40],[13,5064,898,-7387,-150,20,-116,-171,10,-96],[13,1977,861,-6138,20,-7,12],[12,3724,1085,-9690,41,8,-107,30,36,-113],[12,1997,854,-6126,20,0,12],[11,5064,898,-7387,37,13,-158],[11,3795,1129,-9910,17,9,-140],[11,2017,854,-6114,100,-7,56],[10,3812,1138,-10050,8,4,-100,4,5,-100],[10,2117,847,-6058,80,-7,40],[9,5101,911,-7545,43,0,-32],[9,3824,1147,-10250,-1,1,-20],[8,5144,911,-7577,160,2,-77,147,5,-90,97,10,-142,35,18,-171,10,30,-176,-7,15,-177],[8,3823,1148,-10270,-13,5,-100],[8,1537,1192,-10366,110,-35,-93,92,25,-111],[7,999,937,-6573,32,-28,-164,-44,-2,-157,-95,13,-136],[7,5586,991,-8410,-8,12,-180,-1,10,-180,0,11,-180],[7,4743,928,-7599,-38,13,-123,-8,12,-128],[7,3810,1153,-10370,-4,0,-20],[7,-948,1064,-8050,151,-35,-60,163,12,14,156,-3,53,162,0,38,164,4,-18,149,8,-69],[7,1537,1192,-10366,180,22,17],[7,-190,1156,-9288,165,4,14],[6,892,920,-7030,-132,24,-140],[6,5577,1024,-8950,15,6,-160],[6,4697,953,-7850,0,8,-80],[6,4743,928,-7599,-27,-2,4],[6,557,875,-6141,127,-17,-48,132,2,-34],[6,-3,1050,-8092,60,5,-41],[6,-25,1160,-9274,62,1,-7],[5,3253,896,-6509,22,-11,-5],[5,5592,1030,-9110,56,7,-170,63,2,-161,0,7,-168,-111,10,-127,-143,10,-104],[5,4697,961,-7930,0,15,-150,0,14,-150],[5,4716,926,-7595,-108,3,-2,-111,5,-12],[5,3806,1153,-10390,-29,9,-180],[5,2197,840,-6018,9,-12,168],[5,2197,840,-6018,60,-12,23],[5,816,860,-6223,109,8,40,88,0,75],[5,337,1200,-9885,13,-43,-152,-9,13,-153],[5,1739,1182,-10570,29,3,-107,6,5,-111],[4,1657,999,-6989,79,-51,-154,-7,-7,-174,-96,3,-144],[4,3275,885,-6514,136,4,-22,113,6,-68,46,-14,-126],[4,5457,1066,-9840,-171,16,-76,-186,22,-9,-182,4,48,-181,4,57],[4,4697,990,-8230,2,8,-80],[4,4497,934,-7609,-40,1,-6],[4,3777,1162,-10570,-12,3,-80],[4,2206,828,-5850,-34,-19,180],[4,2257,828,-5995,185,-8,35,175,-2,60],[4,57,1055,-8133,20,2,-15],[4,341,1170,-10190,-20,5,-60],[4,1717,1214,-10349,101,-46,1,99,-4,-17],[4,1774,1190,-10788,-6,-1,-19],[4,-129,1189,-9608,-107,-17,-142],[4,37,1161,-9281,180,2,-25],[3,760,944,-7170,-116,15,-132],[3,1633,944,-7461,-144,19,-71,-148,33,-52,-159,2,-34],[3,3570,881,-6730,70,4,-129,137,5,-55],[3,4737,1112,-9820,-40,1,13],[3,4699,998,-8310,14,11,-120],[3,4457,935,-7615,-182,9,-61],[3,3765,1165,-10650,-14,3,-80],[3,3691,1042,-8650,102,-9,0,104,-1,1],[3,2617,818,-5900,98,-5,58,102,-7,54],[3,1013,868,-6108,81,-12,127],[3,77,1057,-8148,140,15,-124,140,10,-125],[3,321,1175,-10250,-39,7,-80],[3,657,1200,-9990,37,-37,-180],[3,1717,1214,-10349,92,-42,151,112,-20,120,136,-11,113],[3,1917,1164,-10365,136,-8,-72,147,-2,-44,157,1,-9],[3,1739,1182,-10570,178,34,-75,173,-35,-89,133,-9,-136],[3,1768,1189,-10807,-68,-3,-78,-83,4,-61],[3,-236,1172,-9750,-78,4,-98,-74,-25,-102],[3,217,1163,-9306,128,-1,16,128,-1,23],[3,-699,1106,-8530,29,-10,-13],[3,-593,956,-7330,53,-6,-40],[2,-83,875,-6213,72,-10,-84,64,1,-93],[2,644,959,-7302,-45,-1,-48],[2,760,944,-7170,-22,1,-11],[2,1182,998,-7618,-18,2,-4],[2,2757,906,-6627,40,-21,9],[2,3777,890,-6914,80,1,-7],[2,3757,814,-6150,39,-6,-14],[2,4697,1113,-9807,-138,2,9],[2,5101,911,-7545,-19,-1,-27],[2,4713,1009,-8430,4,15,-167],[2,4275,944,-7676,-20,1,-21],[2,3806,1153,-10390,108,3,-60],[2,3751,1168,-10730,-55,-11,-129,-113,-1,-77,-141,4,-25],[2,3724,1085,-9690,133,32,12],[2,3897,1032,-8649,120,-1,8],[2,1977,861,-6138,29,-9,-32],[2,2172,809,-5670,23,-31,167],[2,2172,809,-5670,-14,-9,78],[2,2817,806,-5788,78,-5,44],[2,1094,856,-5981,97,-12,112,90,-11,119],[2,1013,868,-6108,-29,-16,131,-39,-13,127],[2,-599,1002,-7010,13,-20,-20],[2,357,1082,-8397,95,2,-46,105,-2,-32],[2,57,1055,-8133,100,-5,53],[2,-697,1102,-8490,168,-37,14,164,2,53],[2,282,1182,-10330,-20,2,-40],[2,694,1163,-10170,-17,14,-160],[2,2057,1141,-9965,20,-10,13],[2,2357,1155,-10490,160,2,1],[2,2223,1172,-10870,90,6,-137,91,7,-130,118,9,-96,155,-2,-7],[2,1617,1190,-10946,-134,4,-4],[2,1077,1196,-10193,28,5,34],[2,557,1200,-9957,90,-8,71,90,-1,71],[2,-388,1151,-9950,-13,12,-151,39,11,-142,56,11,-145],[2,473,1161,-9267,66,0,-11],[2,37,1161,-9281,28,-15,101],[2,-750,1121,-8710,-39,-9,-16],[2,-670,1096,-8543,109,-26,-47,117,5,-41],[2,-540,950,-7370,114,16,-94,123,10,-91],[1,-431,911,-6451,80,-55,-24],[1,53,866,-6390,108,6,-88,85,1,-94,64,18,-129],[1,53,866,-6390,-21,11,-179],[1,892,920,-7030,4,19,-160,1,15,-158,1,28,-160],[1,760,944,-7170,-2,20,-174],[1,599,958,-7350,-40,11,-138,-19,23,-144,0,42,-148],[1,599,958,-7350,-106,0,-62,-120,11,-36],[1,644,959,-7302,-36,0,-6],[1,738,945,-7181,-144,-4,35,-119,-5,86],[1,738,945,-7181,-140,7,-50,-149,5,-17,-152,-13,1],[1,1182,998,-7618,-5,-28,67],[1,1164,1000,-7622,-19,11,-106,-20,22,-104],[1,1164,1000,-7622,-186,4,-68,-196,19,-22],[1,1633,944,-7461,-127,-2,95,-133,0,89],[1,2517,996,-6829,90,-54,121,64,-38,129,25,-25,151],[1,2797,885,-6618,137,34,-122,150,15,-113],[1,2797,885,-6618,174,2,3,163,26,-52],[1,3570,881,-6730,123,-2,-70,138,12,-25],[1,3777,890,-6914,53,18,-103],[1,3857,891,-6921,113,6,-81,110,4,-70,124,7,-67],[1,3857,891,-6921,99,8,-5],[1,3275,885,-6514,91,18,-110],[1,3409,859,-6293,-27,-23,144,-6,-22,148],[1,3796,808,-6164,49,21,-137],[1,3796,808,-6164,117,9,-75,97,10,-82,107,10,-88],[1,4637,808,-6165,15,15,-170,-3,21,-171,-12,21,-170,-15,21,-171],[1,5586,991,-8410,-155,-17,0,-156,7,0],[1,4737,1112,-9820,-64,7,-91,-49,10,-103],[1,4697,1113,-9807,-102,4,-32],[1,4559,1115,-9798,-38,-41,163],[1,4559,1115,-9798,-112,11,-135,-29,16,-181],[1,5457,1066,-9840,-131,3,60,-133,1,39,-144,1,12],[1,5592,1030,-9110,-139,3,-92,-160,8,-54,-171,7,3],[1,5577,1024,-8950,-144,-5,-24,-142,4,-22,-144,11,-29],[1,5144,911,-7577,0,-9,9],[1,5082,910,-7572,7,8,-94,47,5,-86],[1,5082,910,-7572,-79,14,-116,-100,14,-108],[1,4697,961,-7930,61,6,-103],[1,4697,990,-8230,38,-5,-10],[1,4699,998,-8310,-76,15,-151],[1,4713,1009,-8430,89,8,-134],[1,4717,1024,-8597,67,10,-124,33,5,-141,13,6,-147],[1,4717,1024,-8597,-79,6,-58],[1,4697,953,-7850,-127,15,-140,-90,17,-162,-26,18,-191],[1,4497,934,-7609,1,1,-27],[1,4275,944,-7676,-58,-8,179],[1,4255,945,-7697,-105,14,-81,-78,29,-98,-49,2,-128],[1,4255,945,-7697,-4,20,-38],[1,4457,935,-7615,-7,-12,182,-25,-12,181],[1,4716,926,-7595,-16,-7,65],[1,5080,896,-7368,-149,11,-58],[1,5141,888,-7290,-109,3,64,-114,0,58],[1,3538,838,-6178,-1,-17,91],[1,2637,958,-7095,116,6,-101],[1,3661,1029,-8290,140,-15,-103,145,24,-105],[1,3717,1062,-8890,93,-14,-49,100,17,-40],[1,3812,1138,-10050,116,0,-17],[1,3824,1147,-10250,184,-1,27,175,-1,61],[1,3823,1148,-10270,85,1,-46],[1,3914,1156,-10450,130,9,-101],[1,3914,1156,-10450,137,3,-30,137,2,1,139,2,21],[1,3765,1165,-10650,120,3,-37],[1,3751,1168,-10730,22,6,-141,81,6,-108,136,6,-30],[1,3442,1160,-10961,-58,-4,-138,-39,8,-141,-55,14,-138],[1,3442,1160,-10961,-85,0,45],[1,3777,1162,-10570,-53,-23,0],[1,3810,1153,-10370,-129,-21,-30,-133,6,-9],[1,3795,1129,-9910,-44,-31,0],[1,3857,1117,-9678,103,4,-75,87,7,-94],[1,3857,1117,-9678,132,-1,4,129,1,-23],[1,3707,1083,-9650,-105,9,-133,-92,12,-132,-71,18,-155],[1,3690,1099,-9590,-184,3,-15,-180,17,37],[1,3728,1082,-9190,145,-18,0,146,13,-1],[1,3730,1081,-9170,-158,-1,3,-154,5,13,-152,3,2,-131,21,-71],[1,3695,1045,-8690,-123,0,-14,-124,23,-7],[1,3897,1032,-8649,121,19,-72],[1,4017,1031,-8641,123,8,-130,104,8,-146,131,7,-122],[1,4017,1031,-8641,119,1,11],[1,3670,1020,-8350,-42,29,-161],[1,3609,1023,-8110,150,0,-39],[1,3553,1004,-7692,-51,1,-138,-133,6,-69,-150,17,-43],[1,3536,1002,-7655,38,-4,4],[1,3513,1000,-7620,-76,0,-98],[1,3469,999,-7574,193,-19,39,199,-4,5],[1,3451,999,-7560,5,-15,42],[1,3280,993,-7453,137,-17,18,133,-5,41],[1,3244,992,-7429,1,-5,11],[1,2897,955,-7076,139,1,42],[1,2857,955,-7066,-4,-12,64],[1,1100,910,-6690,-1,-23,-173,-19,30,-173],[1,2006,852,-6170,9,14,-119,4,25,-119],[1,2006,852,-6170,55,37,-73],[1,2195,778,-5503,37,-4,7],[1,2195,778,-5503,111,-6,60,126,-2,9],[1,2158,800,-5592,-57,-1,-1],[1,2158,800,-5592,-57,-10,95,-100,-3,48],[1,2206,828,-5850,-144,4,21],[1,2895,801,-5744,95,0,-35,90,7,-53],[1,2895,801,-5744,78,-9,76,68,-11,85],[1,2817,806,-5788,2,-8,28],[1,2617,818,-5900,-1,13,26],[1,2257,828,-5995,94,-11,114,86,-9,103,89,-15,124],[1,2117,847,-6058,87,10,-108,108,23,-89],[1,2017,854,-6114,-29,-5,87],[1,1997,854,-6126,-104,-10,143,-129,-1,117],[1,1437,901,-6339,73,-16,115],[1,1094,856,-5981,150,-10,81,152,14,-48],[1,1281,833,-5750,134,-13,118,127,-11,118,146,-21,110],[1,1281,833,-5750,17,-15,129,-12,-21,132],[1,945,839,-5850,-105,-4,33],[1,945,839,-5850,-30,-16,138,20,-13,131,103,-13,85],[1,816,860,-6223,27,24,60],[1,-586,982,-7030,133,-58,-81,155,9,-57],[1,-586,982,-7030,41,-29,-100,53,-18,-99],[1,-693,972,-7490,73,-4,-69,79,12,-67],[1,-862,994,-7730,106,0,-152],[1,-3,1050,-8092,29,14,-146,10,25,-153],[1,557,1082,-8475,75,3,-118,42,22,-137],[1,557,1082,-8475,111,-3,-19,112,11,-15],[1,357,1082,-8397,58,5,-11],[1,77,1057,-8148,175,3,-13,173,4,-24,151,16,-80],[1,157,1050,-8080,107,2,-21,109,-3,-8],[1,157,1050,-8080,111,-10,71,117,8,65],[1,-365,1067,-8423,149,4,-24],[1,-365,1067,-8423,108,-7,108],[1,-577,1160,-9274,27,-4,-140,10,7,-145,-6,11,-147],[1,-559,1161,-9283,145,-11,-56,132,5,-81],[1,-38,1191,-9722,39,-31,-141,14,-2,-145,3,12,-148],[1,341,1170,-10190,100,0,-45],[1,262,1184,-10370,20,13,-152,43,9,-143,56,-6,-143],[1,262,1184,-10370,-31,10,-112,-13,11,-117],[1,282,1182,-10330,41,7,-127,87,8,-101],[1,321,1175,-10250,-92,5,-82,-107,8,-66],[1,537,1200,-9951,28,-46,-83],[1,694,1163,-10170,109,3,-59,123,2,-38],[1,677,1177,-10330,41,9,-153,99,3,-117],[1,677,1177,-10330,-35,12,-140],[1,717,1200,-10016,28,-43,-79],[1,2057,1141,-9965,183,-5,-70,164,4,-93,188,3,-49,193,2,20],[1,2077,1131,-9952,170,3,-54,168,17,-56],[1,2077,1131,-9952,141,0,55,152,1,14,149,0,-28,150,-5,-34],[1,2357,1155,-10490,-1,-3,33],[1,2517,1157,-10489,115,-2,156],[1,2517,1157,-10489,137,0,25,121,-2,48,127,-4,56],[1,1917,1164,-10365,129,-23,57,140,22,36],[1,2677,1192,-11240,84,-11,-139],[1,2677,1192,-11240,164,-25,33,165,0,-31],[1,2223,1172,-10870,117,-2,68,126,-2,61],[1,1774,1190,-10788,86,14,-176,102,8,-156,126,-32,-151],[1,1617,1190,-10946,-60,29,-135],[1,1483,1194,-10950,-151,1,-24,-156,1,5,-152,1,16,-145,3,52],[1,1483,1194,-10950,-33,-4,41],[1,1768,1189,-10807,-97,-5,-36],[1,1297,1169,-10302,168,43,56],[1,1237,1168,-10277,-38,4,-173,-31,13,-178],[1,1137,1169,-10225,-41,-1,-103,-70,8,-86],[1,1105,1201,-10159,108,-1,112,75,-1,140],[1,1105,1201,-10159,33,11,127],[1,697,1200,-10007,-1,-6,40],[1,737,1191,-9815,151,0,6,147,1,31,120,-1,76,94,-4,116],[1,737,1191,-9815,145,-3,131,133,-3,132,112,-8,161],[1,-236,1172,-9750,11,-30,-74],[1,-306,1185,-10388,56,3,-28],[1,-306,1185,-10388,75,9,-120,77,10,-119],[1,-388,1151,-9950,-185,34,-19],[1,-25,1160,-9274,46,5,-92,30,10,-99],[1,539,1161,-9278,122,-2,34,131,-4,16],[1,539,1161,-9278,34,11,-25],[1,473,1161,-9267,43,-11,89,35,8,97],[1,217,1163,-9306,43,-10,82],[1,65,1146,-9180,145,-5,103,159,-6,90,175,-5,57,176,-4,41,178,14,12],[1,65,1146,-9180,12,-25,158],[1,-344,1157,-9275,55,-18,93,39,-25,102],[1,-403,1159,-9293,-1,-14,22],[1,-642,1158,-9221,30,-6,-104,24,9,-108],[1,-642,1158,-9221,-38,-10,-5],[1,-755,1140,-8950,108,-12,-31],[1,-789,1112,-8726,-76,12,-145,-79,11,-133,-42,11,-155,16,11,-161],[1,-789,1112,-8726,-20,0,-9],[1,-444,1075,-8631,86,9,-73,94,11,-66],[1,-444,1075,-8631,88,4,-14],[1,-670,1096,-8543,131,-27,-5],[1,-663,977,-7450,27,-19,-18],[1,-303,976,-7555,133,3,-85,139,6,-89],[1,-303,976,-7555,99,-1,-24,103,5,-12],[1,-540,950,-7370,179,10,-33,182,9,-24,183,-2,-1]],"flank":[[23,1897,984,-7550,0,100,-141,11,118,5,19,119,15,24,119,23,26,118,25,30,119,30,32,119,5,34,118,-54,37,119,-45,0,-20,-45],[1,2107,2546,-7710,-176,21,-26,-158,27,15,-140,34,-31,-123,41,-66,-105,47,-191,-88,55,-168,-70,61,-140],[1,2114,2385,-7709,-150,20,-31,-136,27,14,-120,32,10,-106,39,-41,-90,45,-55,-75,52,-115,-60,57,-128],[1,2113,2180,-7710,-99,20,-21,-89,27,-3,-80,34,6,-69,40,10,-60,46,0,-50,53,-11,-39,60,-17],[1,2109,2469,-7709,93,20,6,85,27,32,74,34,-59,66,40,-15,56,47,-20,46,53,-6,38,60,-19]],"plates":[[1247,2852,-8355],[1377,2677,-8083],[1627,2480,-7755],[2567,2770,-7804]],"near":{"ends":[[[64.4,360.2,-58.5],[0.062,0.414,0.908],60],[[-16.1,262.4,-70.5],[0.068,0.202,0.977],60],[[87.2,94.5,-41.5],[0.07,-0.043,0.997],60],[[62.8,2.8,0],[0.07,0.016,0.997],40],[[27.6,-136.4,-73.7],[0.063,-0.449,0.891],60]],"ways":[[[-1015.1,150.7,-95.4],[-965.9,149,-81.8],[-906.9,147.3,-69.3],[-843.9,145.5,-58.3],[-782,143.9,-49],[-725.8,142.7,-41.3],[-676.5,141.7,-35.6],[-629.8,140.9,-32.9],[-586.2,140.3,-33.2],[-544.2,140,-33.6],[-505.3,140.1,-34],[-470.5,140.7,-34.2],[-439.9,142.1,-34.3],[-412.1,144,-34.4],[-386.1,145.9,-34.3],[-360.8,147.5,-34.3],[-334.9,148.3,-34.3],[-308.9,147.8,-34.3],[-283.3,146.5,-34.4],[-258.4,145.1,-34.5],[-234,144.6,-34.7],[-210.4,145.7,-35.2],[-187.9,148.2,-36.3],[-166.5,151.3,-38.7],[-146,155.9,-43.3],[-125.6,162.5,-48.9],[-104.5,171.9,-53.3],[-81.7,184.9,-55.7],[-56.2,202.5,-57.2],[-29.9,223.1,-58.7],[-5.4,244.6,-60.2],[15.1,265.2,-61.4],[29.2,282.8,-61.5],[36.4,299.3,-59.5],[38.5,314.8,-55.7],[37.8,328.9,-51.9],[36.3,341.7,-52.3],[36.1,351.2,-52.9]],[[-1013.4,148.7,-94.2],[-964.4,147.1,-80.6],[-905.4,145.4,-68.1],[-842.5,143.7,-57.2],[-780.8,142.1,-47.9],[-724.7,140.9,-40.3],[-675.5,139.9,-34.5],[-628.9,139.1,-31.9],[-585.3,138.6,-32.2],[-543.5,138.3,-32.6],[-504.6,138.4,-33],[-469.9,139,-33.3],[-439.3,140.4,-33.5],[-411.6,142.2,-33.5],[-385.7,144,-33.5],[-360.3,145.5,-33.5],[-334.5,146.3,-33.4],[-307.6,145.4,-33.5],[-280.6,143.4,-33.7],[-254.6,141.5,-34.1],[-230.6,141,-34.5],[-209.8,142.9,-35.4],[-193.2,148.2,-37.7],[-180.5,156.4,-42.5],[-170.1,166.5,-48.5],[-160.4,177.3,-53.2],[-150.2,187.7,-55.5],[-139,197.3,-56.6],[-128.1,207.7,-57.5],[-117.6,218.4,-58.5],[-107.5,228.5,-59.5],[-97.7,237.3,-60.5],[-88.1,243.7,-61.3],[-77.9,247.9,-61.9],[-67.7,250.3,-62.3],[-58.2,251.7,-62.6],[-50.3,252.9,-64.7],[-44.6,254.1,-66.6]],[[-1011.8,146.8,-93],[-962.8,145.2,-79.4],[-904,143.5,-67],[-841.2,141.9,-56],[-779.6,140.4,-46.8],[-723.5,139.1,-39.2],[-674.4,138.2,-33.5],[-628,137.4,-30.9],[-584.5,136.9,-31.3],[-542.7,136.6,-31.7],[-503.9,136.7,-32.1],[-469.3,137.3,-32.4],[-438.8,138.6,-32.6],[-411.1,140.4,-32.7],[-385.2,142.2,-32.7],[-359.9,143.6,-32.7],[-334.1,144.3,-32.8],[-308,144.2,-32.9],[-282.1,143.5,-33],[-256.9,142.6,-33.2],[-232.7,141.6,-33.5],[-209.8,140.8,-33.7],[-188.5,140.5,-33.8],[-168.7,140.5,-33.7],[-149.9,140.6,-33.7],[-131.6,140.2,-33.8],[-113.2,139.1,-34],[-94.1,136.7,-34.2],[-74.3,133.2,-34.4],[-54.4,128.9,-34.6],[-35.2,124.3,-34.8],[-17.2,120,-35.1],[-1.1,116.3,-35.5],[14.2,112.8,-35.9],[28.6,109.4,-36.2],[41.5,106.3,-36.5],[52.2,103.7,-37.5],[60,101.8,-38.3]],[[-1010.1,144.8,-91.7],[-961.3,143.3,-78.2],[-902.5,141.7,-65.8],[-839.9,140,-54.9],[-778.4,138.6,-45.7],[-722.4,137.4,-38.1],[-673.4,136.5,-32.4],[-627,135.7,-29.8],[-583.7,135.2,-30.3],[-542,135,-30.7],[-503.3,135,-31.2],[-468.7,135.6,-31.5],[-438.2,136.9,-31.7],[-410.6,138.6,-31.9],[-384.7,140.3,-31.9],[-359.5,141.7,-31.9],[-333.8,142.3,-32.1],[-307.9,142.6,-32.2],[-282.6,142.6,-32.4],[-257.7,142.2,-32.5],[-233.4,140.9,-32.7],[-209.7,138.6,-32.9],[-186.3,135.2,-33.1],[-163.3,131.2,-33.3],[-140.8,126.3,-33.6],[-119.2,120.2,-34.1],[-98.7,112.6,-34.6],[-79.6,102.8,-35.2],[-61.1,90.1,-35.3],[-43.4,75.8,-32.7],[-26.9,61.7,-24.5],[-12.2,49.3,-12.7],[0.1,39.8,-2.7],[10.5,31.8,2.3],[19.4,24.6,4],[26.7,18.5,4.4],[32.7,13.5,3.3],[37.3,9.6,2.4]],[[-1008.5,142.9,-90.5],[-959.7,141.4,-77],[-901.1,139.8,-64.6],[-838.5,138.2,-53.8],[-777.2,136.8,-44.6],[-721.3,135.6,-37],[-672.4,134.7,-31.4],[-626.1,134,-28.8],[-582.8,133.5,-29.3],[-541.2,133.3,-29.8],[-502.6,133.4,-30.3],[-468.1,133.9,-30.7],[-437.7,135.1,-30.9],[-410.1,136.8,-31],[-384.3,138.5,-31.1],[-359.1,139.7,-31.1],[-333.3,140.3,-31.2],[-306.3,141.5,-31.4],[-278.9,143.2,-31.7],[-252.5,144,-32],[-228.8,142.3,-32.6],[-208.9,136.8,-33.3],[-194.6,126.5,-34.1],[-185.2,112.2,-34.2],[-177.8,95.1,-31.3],[-169.2,76.4,-22.5],[-157.8,57.7,-9.7],[-143.4,38.9,0.7],[-128.1,17.4,4.8],[-112.5,-5.9,3.9],[-96.8,-29.3,-0.2],[-81.7,-50.9,-6.8],[-67.7,-68.9,-14.9],[-52.9,-84.3,-24.7],[-37.5,-98,-36.2],[-22.7,-109.8,-47.5],[-9.9,-119.5,-57.6],[-0.5,-127.7,-67.3]]],"mid":[[-0.6,368.7,-61.2],[-82.8,265,-71],[24.8,95.5,-40.7],[3.9,4.2,1],[-37.9,-156.2,-80.6]],"hold":[-282.1,143.5,-33]}}};
const NETSHOW=(()=>{
 const IDS=Object.keys(NETMAP.NETS),now={net_node:0,net_link:0,net_dim:0,net_sel:'',net_xr:0,net_shut:0},own={};for(const k of IDS){now['net_'+k]=0;own[k]=-1;}
 const Z={now,off:null,ready:{},gone:1,LEFT:.45,glass:0,at:{at:'hall',fork:'',organ:''}};let t=0,out=1,seenAt='',seenF='',seenW=99,R={on:[],off:null};
 const CLOCK={regions:.42,vienna:.8,city:.7,touch:.5},part={regions:0,vienna:0,city:0,touch:0};Z.ready.regions=()=>Z.glass>.6;
 const SET={map:'net_map',cells:'net_cells',unit:'net_unit',touch:'net_touch',ending:'net_end',regions:'net_regions',beat:'net_beat',seam:'net_seam',skin:'net_skin',flu:'net_flu'},here=k=>{if(typeof WINGS==='undefined'||k==='body'||k==='organ'||k==='limb'||k==='routes'||k==='vienna')return true;if(k==='city'){const v=WINGS.on.get('vienna');return!!(v&&v.up.lines);}const w=WINGS.on.get(WINGS.PLACE[Z.at.at]);return!!(w&&w.up[SET[k]||'net_small']);};
 Z.step=(V,on,sel,dt)=>{
 now.net_xr=V.xr?1:0;
 Z.at.at=V.organ||'hall';Z.at.fork=V.fork||'';if(!on&&out>=1&&now.net_dim===0&&!t){Z.off=null;return now;}
 if(Z.at.at!==seenAt||Z.at.fork!==seenF||Math.abs(V.lw-seenW)>1e-4){R=NETMAP.at(Z.at,V.lw+.30);seenAt=Z.at.at;seenF=Z.at.fork;seenW=V.lw;}Z.off=on?R.off:null;
 out=on?Math.max(0,out-dt/NETMAP.OUT):Math.min(1,out+dt/NETMAP.OUT);if(!on&&out>=1)t=0;else if(on)t+=dt;
 const left=NETMAP.go(out*NETMAP.OUT);let dim=0,young=t;
 for(const k of IDS)now['net_'+k]=0;
 for(const k in CLOCK){
 const q=R.on.find(q=>q[0]===k),can=here(k)&&(part[k]>0||!Z.ready[k]||Z.ready[k]()),to=q&&can?q[1]:0;if(k==='regions')now.net_shut=to&&on?0:1;part[k]=!can?0:to>part[k]?Math.min(to,part[k]+dt/CLOCK[k]):Math.max(to,part[k]-dt/CLOCK[k]);if(!part[k]){own[k]=k==='regions'?t:-1;continue;}
 const a=part[k]*part[k]*(3-2*part[k])*left;if(own[k]>=0)young=Math.min(young,t-own[k]);now['net_'+k]=a;dim+=a;
 }
 for(const[k,a]of R.on){if(CLOCK[k])continue;const has=here(k)&&(!Z.ready[k]||Z.ready[k]());if(!has){own[k]=t;continue;}if(own[k]>=0)young=Math.min(young,t-own[k]);now['net_'+k]=a*left;dim+=a*left;}
 if(!on&&out>=1)for(const k of IDS)own[k]=-1;
 const C=NETMAP.come(young);now.net_node=C.node;now.net_link=C.link;now.net_dim=Math.min(1,dim)*C.dim;now.net_sel=sel||'';return now;
 };
 const KEEP={cells:.20,beat:.40,seam:.30,skin:.34,flu:.46,touch:.16,unit:.14,heart:.18,arm:.18,gate:.50,gene:.16,map:.16,synapse:.15,ending:.18,regions:.34},OWN={'brain:br_fold':['net_regions',1],'brain:br_rim':['net_regions',1],'brain:br_cell':['net_touch',.42],'brain:br_block':['net_touch',.10],'nose:ns_cut':['net_map',.085],'nose:ns_nuc':['net_map',.11],'muscle:mu_fibre':['net_unit',.42,-3.02,-3.3]},keep=k=>(KEEP[k]===undefined?Z.LEFT:KEEP[k]);
 const ownOf=(O,lw)=>(O[2]===undefined?O[1]:O[1]+(keep(O[0].slice(4))-O[1])*Math.min(1,Math.max(0,(lw-O[3])/(O[2]-O[3]))));
 let laid=1;
 Z.lay=sets=>{
 const body=now.net_dim*Math.min(1,now.net_body),all=Z.light(now.net_dim,1),organs=1-now.net_dim*Math.min(1,now.net_body)*(.45+.20*Z.glass);if(typeof SETS!=='undefined'&&SETS.organs)SETS.organs.grey.value=body;const V=TRIP.view,x=Math.min(1,Math.max(0,(-1.04-seenW)/.08)),quiet=1-.62*(V.bare||0)*x*(1-now.net_dim*Math.min(1,now.net_regions));if(all*quiet===1&&laid===1)return;laid=all*quiet;
 for(const id in sets){
 const f=sets[id].fx;if(!f)continue;if(f.netOwn===undefined)f.netOwn=/(^|:)net_/.test(id);if(f.netOwn)continue;
 const k=id==='organs'?Math.min(all,organs)*(1-.5*now.net_dim*now.net_regions)*quiet:id==='shell'?all*quiet:OWN[id]!==undefined&&now[OWN[id][0]]>0?1-(1-ownOf(OWN[id],seenW))*now.net_dim:all,g=f.uGain.value;if(g.w!==f.netW)f.net0=g.w;g.w=f.netW=f.net0*k;
 }
 };
 Z.light=(dim,gain)=>{let s=0,l=0;for(const k of IDS){const a=now['net_'+k];s+=a;l+=a*keep(k);}return gain*(1-(1-(s>0?l/s:Z.LEFT))*dim);};
 return Z;
})();
const NETKIT=(()=>{
 const v4=(...a)=>({value:new THREE.Vector4(...a)}),sq=c=>(typeof c==='string'?FX.lin(c):c).map(Math.sqrt),b8=v=>Math.max(0,Math.min(255,Math.round(255*v))),cuts=typeof FXMELT==='undefined'?null:FXMELT,share=cuts?cuts.share:'';
 const HEAD='uniform vec4 uNet, uNetB;\n';
 const depthOnly=(set,m,more)=>{const q=new THREE.ShaderMaterial(Object.assign({name:'fx-threads-depth',defines:Object.assign({NET_CORE:1},m.defines),uniforms:m.uniforms,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,transparent:true,depthWrite:true,colorWrite:false,toneMapped:false},more));set.mats.push(q);return q;};
 const behind=(e,g,q)=>{const w=new THREE.Mesh(g,q);w.frustumCulled=false;w.renderOrder=900;Object.defineProperty(w,'visible',{configurable:true,get:()=>FX.u.uFin.value<.5,set(){}});e.add(w);return e;};
 const SEAT='float fxRoom(vec3 P) { return smoothstep(0.80, 1.05, length(fxSeat() - P)); }\n';
 const VSILK=`
attribute vec4 iA, iB, iTa, iTb, iOa, iOb, iCol, iAux; attribute float iSee;
#ifdef NET_MID
attribute vec4 iMid;
#endif
varying vec3 vC, vL; varying vec4 vX; varying vec4 vS;
${HEAD}${SEAT}FX_HEAD
void main() {
float k = position.x, wa = iA.w, wb = iB.w, light = iCol.a, s0 = iAux.x, s1 = max(iAux.y, iAux.x + 1e-4); vec3 col = iCol.rgb * iCol.rgb, up = vec3(0.0, 0.0, 1.0); float more = 1.0, phase = 0.0, much = 1.0;
vec3 A = iA.xyz + iOa.xyz * uNetB.x + up * (iOa.w * uNetB.y), B = iB.xyz + iOb.xyz * uNetB.x + up * (iOb.w * uNetB.y), Ta = iTa.xyz + up * (iTa.w * uNetB.y), Tb = iTb.xyz + up * (iTb.w * uNetB.y);
FX_MOVE
float grow = clamp(uNet.y * 1.75 - iAux.z, 0.0, 0.75) / 0.75; grow = grow * grow * (3.0 - 2.0 * grow);
float e = clamp((grow * 1.0002 - s0) / (s1 - s0), 0.0, 1.0); k *= e;

mat4 W = uSI * modelMatrix; float sc = length(W[0].xyz), s = mix(s0, s1, k), w = mix(wa, wb, k) * uNetB.x * sc, l = distance(A, B), k2 = k * k, k3 = k2 * k;
vec3 P = (2.0 * k3 - 3.0 * k2 + 1.0) * A + (k3 - 2.0 * k2 + k) * l * Ta + (3.0 * k2 - 2.0 * k3) * B + (k3 - k2) * l * Tb, T = 6.0 * (k2 - k) * (A - B) + l * ((3.0 * k2 - 4.0 * k + 1.0) * Ta + (3.0 * k2 - 2.0 * k) * Tb);
P = (W * vec4(P, 1.0)).xyz; T = normalize(mat3(W) * T + vec3(1e-9)); vec3 E = fxEye() - P; float d = length(E); vec3 V = E / max(d, 1e-4);
float px = fxWide(fxClip(P)), wide = max(w, uNetB.z * px); vec3 D = P; vec3 side = cross(V, T); side /= max(length(side), 1e-4); vec3 F = normalize(cross(T, side));
float see = mix(uNet.z, 1.0, max(iSee, 1.0 - uNet.w)), on = uA${share} * fxFog(d) * fxRoom(P) * min(w * much / wide, 1.0) * see * min(more, 1.0) * step(1e-5, e);
FX_LAST
P += side * (wide * position.y);
float tl = dot(T, uKey), tv = dot(T, V), sl = sqrt(max(1.0 - tl * tl, 0.0)), sv = sqrt(max(1.0 - tv * tv, 0.0)), sp = max(sl * sv - tl * tv, 0.0); sp *= sp; sp *= sp; sp *= sp; sp *= sp;
vL = vec3(dot(side, uKey), dot(F, uKey), sp * (0.35 + 0.65 * sl)); vC = col; vX = vec4(position.y, s, wide / px, iAux.w); vS = vec4(on, light, see, phase);
vec4 c1 = fxClip(P), c2 = fxClip(D); c1.z = c2.z / c2.w * c1.w; NET_NIGH gl_Position = on > 0.003 ? c1 : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
 const FSILK=`
varying vec3 vC, vL; varying vec4 vX; varying vec4 vS; uniform vec4 uSilk;
${HEAD}FX_HEAD
void main() {
float y = vX.x, r = 1.0 - y * y, z = sqrt(max(r, 0.0)), a = clamp((1.0 - abs(y)) * vX.z + 0.18, 0.0, 1.0) * vS.x;
#ifdef NET_DASH
if (vX.w > 0.5) { float q = fract(vX.y * uSilk.w * (vX.w * 2.0 - 1.0) * 8.0 + vS.w) / 0.70, e = q < 1.0 ? min(1.0, 2.6 * min(q, 1.0 - q)) : 0.0; e *= 2.0 - e; a *= e * clamp((e - abs(y)) * max(vX.z, 1.0) + 0.6, 0.0, 1.0); }
#endif
FX_BODY
#ifdef NET_CORE
if (a < 0.5 || abs(y) > 0.8) discard;
#endif
if (a < 0.004) discard;
float k = clamp((vL.x * y + vL.y * z + 0.30) / 1.30, 0.0, 1.0); vec3 c = vC * (uSilk.x + (1.0 - uSilk.x) * 1.35 * k) + (vC * 0.45 + vec3(0.42, 0.40, 0.37)) * (vL.z * z * uSilk.y) + vC * (vS.y * uSilk.z * z);
c *= uGain.w * uNetB.w; vec3 o = fxFin(c); gl_FragColor = vec4(o * a, a);
}
`;
 const over=m=>{FX.over(m);return m;};
 const flat=n=>{const g=new THREE.InstancedBufferGeometry();g.instanceCount=n;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);return g;};
 const put=(g,k,w,T,n,live)=>{const a=new THREE.InstancedBufferAttribute(new T(n*w),w,T!==Float32Array);if(live)a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a.array;};
 const uni=()=>({uNet:v4(1,1,.2,0),uNetB:v4(1,1,.75,1)});
 const extra=(m,o)=>{if(o.ride||o.mid)m.defines.NET_MID=1;if(o.dash)m.defines.NET_DASH=1;return m;};
 const vertexOnly=(m,o)=>{const R=o.ride||{};m.vertexShader=m.vertexShader.replace('NET_RIDE',R.head||'').replace('NET_NIGH',R.depth||'');m.fragmentShader=m.fragmentShader.replace('NET_RIDE','');return m;};
 const asked=o=>({head:(o.ride?'NET_RIDE':'')+(o.head||''),move:o.move,last:o.last,body:o.body,part:o.part});
 function mesh(g,m,order){const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=order;e.at={};for(const k in g.attributes)if(k!=='position')e.at[k]=g.attributes[k].array;e.sent=(...ks)=>{for(const k of ks.length?ks:Object.keys(e.at))g.attributes[k].needsUpdate=true;return e;};return e;}
 function silk(set,n,U,o={}){
 const sub=o.sub||1,strip={a:[],ix:[]};for(let j=0;j<=sub;j++){strip.a.push(j/sub,-1,0,j/sub,1,0);if(j){const q=2*j;strip.ix.push(q-2,q,q-1,q-1,q,q+1);}}
 const g=flat(n);g.setAttribute('position',new THREE.Float32BufferAttribute(strip.a,3));g.setIndex(strip.ix);
 for(const k of['iA','iB','iTa','iTb','iOa','iOb'])put(g,k,4,Float32Array,n);for(const k of['iCol','iAux'])put(g,k,4,Uint8Array,n);put(g,'iSee',1,Uint8Array,n,true);if(o.ride||o.mid)put(g,'iMid',4,Uint8Array,n);
 const own=Object.assign({uSilk:v4(o.base===undefined? .34:o.base,o.sheen===undefined? .9:o.sheen,o.lit===undefined? .55:o.lit,o.dash||0)},U,o.uniforms,o.ride&&o.ride.uniforms);
 const m=over(vertexOnly(extra(FX.shader(set,'net-silk',VSILK,FSILK,asked(o),own),o),o)),e=mesh(g,m,o.order===undefined?46:o.order);e.name='net-silk';
 return behind(e,g,depthOnly(set,m));
 }
 const VPEARL=`
attribute vec4 iPos, iCol, iAux; varying vec3 vC, vK, vBk; varying vec2 vQ; varying vec4 vS;
${HEAD}${SEAT}FX_HEAD
void main() {
vec3 P = iPos.xyz, col = iCol.rgb * iCol.rgb; float r = iPos.w, lit = iCol.a, see = mix(uNet.z, 1.0, max(iAux.y, 1.0 - uNet.w)), more = 1.0;
FX_MOVE
float u = clamp(uNet.x * 1.4 - iAux.x, 0.0, 0.4) / 0.4; r *= u * u * (3.0 - 2.0 * u);
mat4 W = uSI * modelMatrix; r *= length(W[0].xyz); P = (W * vec4(P, 1.0)).xyz;
vec3 E = fxEye() - P; float d = length(E); vec3 F = E / max(d, 1e-4), X = normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)), Y = cross(F, X);
vec4 c0 = fxClip(P); float px = fxWide(c0), big = max(r, 0.75 * px), grow = 1.0 + 0.6 * px / big, on = uA${share} * fxFog(d) * fxRoom(P) * mix(min(r / big, 1.0), 1.0, 0.4 * lit) * see * more;
vQ = position.xy * grow; vec3 Q = P + (X * vQ.x + Y * vQ.y) * big, D = P + F * r;
vec4 n1 = vec4(F, 1.0); vec3 all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0);
vC = col; vK = vec3(dot(X, uKey), dot(Y, uKey), dot(F, uKey)); vS = vec4(on, lit, big / px, fract(dot(iPos.xyz, vec3(0.0137, 0.0291, 0.0173)))); vBk = col * all * uGain.y;
FX_LAST
vec4 c1 = fxClip(Q), c2 = fxClip(D); c1.z = c2.z / c2.w * c1.w; NET_NIGH
gl_Position = on > 0.003 && r > 0.0 ? c1 : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
 const FPEARL=`
varying vec3 vC, vK, vBk; varying vec2 vQ; varying vec4 vS; uniform vec4 uPearl;
${HEAD}FX_HEAD
NET_CLUMP
void main() {
float q = dot(vQ, vQ); NET_EDGE float a = clamp((1.0 - sqrt(q)) * vS.z + 0.5, 0.0, 1.0) * vS.x; if (a < 0.02) discard;
float z = sqrt(max(1.0 - q, 0.0)), nk = dot(vec3(vQ, z), vK), sh = 1.0; NET_FACE float k = clamp((nk + 0.25) / 1.25, 0.0, 1.0), h = clamp(2.0 * nk * z - vK.z, 0.0, 1.0); h *= h; h *= h; h *= h; h *= h;
vec3 c = vBk * ((0.45 + 0.55 * z) * sh) + vC * uKeyC * (k * uPearl.x * uGain.x) + (vC * 0.4 + vec3(0.5)) * (h * uPearl.y) + vC * (vS.y * uPearl.z * (0.35 + 0.65 * z) * sh) + vC * ((1.0 - z) * (1.0 - z) * 0.6);
FX_BODY
c *= uGain.w * uNetB.w; gl_FragColor = vec4(fxFin(c) * a, a);
}
`;
 const CLUMP={NET_CLUMP:'float cl9(vec3 p, float s) { vec3 v = vec3(1.0, 2.3, 3.7) * (6.283 * s); return dot(sin(p * 5.1 + v + 1.5 * sin(p.yzx * 3.3 + v.zxy)), vec3(0.3333)); }',NET_EDGE:'float cs = smoothstep(4.0, 11.0, vS.z), c1 = cl9(vec3(vQ, sqrt(max(1.0 - q, 0.0))), vS.w); { float R9 = 1.0 - cs * 0.17 * (0.5 - 0.5 * c1); q /= R9 * R9; }',
 NET_FACE:'{ float c2 = cl9(vec3(vQ, z) + 0.16 * normalize(vK + 1e-4), vS.w); nk += cs * 1.15 * (c1 - c2); sh = mix(1.0, 0.62 + 0.55 * smoothstep(-0.7, 0.6, c1), cs); }'};
 const C30=Math.sqrt(3);
 function pearls(set,n,U,o={}){
 const g=flat(n);g.setAttribute('position',new THREE.Float32BufferAttribute([-C30,-1,0,C30,-1,0,0,2,0],3));g.setIndex([0,1,2]);
 put(g,'iPos',4,Float32Array,n);put(g,'iCol',4,Uint8Array,n);put(g,'iAux',4,Uint8Array,n,true);
 const own=Object.assign({uPearl:v4(o.key===undefined? .9:o.key,o.shine===undefined? .55:o.shine,o.lit===undefined?1.1:o.lit,0)},U,o.uniforms,o.ride&&o.ride.uniforms);
 const m=over(vertexOnly(extra(FX.shader(set,o.clump?'net-clumps':'net-pearls',VPEARL,FPEARL.replace(/NET_(CLUMP|EDGE|FACE)/g,k=>(o.clump?CLUMP[k]:'')),asked(o),own),o),o));m.depthWrite=true;
 const e=mesh(g,m,o.order===undefined?47:o.order);e.name='net-pearls';return e;
 }
 const VNAME=`
attribute vec4 iPos, iAux; attribute float iNo; varying vec2 vUv1; varying float vA1; uniform vec4 uName;
#ifdef NET_LINES
attribute vec4 iTo, iCol; varying vec4 vLn; varying vec3 vCl;
#endif
${HEAD}${SEAT}FX_HEAD
void main() {
vec3 P = iPos.xyz, col = vec3(1.0); float r = iPos.w, lit = 1.0, more = 1.0;
FX_MOVE
mat4 W = uSI * modelMatrix; r *= length(W[0].xyz); P = (W * vec4(P, 1.0)).xyz;
bool named = true;
#ifdef NET_LINES
vLn = vec4(0.0); vCl = iCol.rgb * iCol.rgb; named = iTo.w == 0.0;
if (!named) {

vec2 q1 = position.xy * 2.0 - 1.0; vec3 A = P, E1 = fxEye() - A; float px = fxWide(fxClip(A)), h1 = max(abs(iTo.w) * length(W[0].xyz), 0.55 * px) * 2.0 + 0.5 * px; vUv1 = q1;
if (iTo.w > 0.0) { vec3 B = (W * vec4(iTo.xyz, 1.0)).xyz, T = B - A; P = mix(A, B, position.x) + normalize(cross(E1, T) + vec3(1e-7, 0.0, 0.0)) * (h1 * q1.y); vLn = vec4(1.0, h1 / px, 0.0, 0.0); }
else { vec3 F1 = normalize(E1), X1 = normalize(cross(vec3(0.0, 1.0, 0.0), F1) + vec3(1e-5, 0.0, 0.0)); P = A + (X1 * q1.x + cross(F1, X1) * q1.y) * h1; vLn = vec4(2.0, h1 / px, iTo.x, 0.0); }
more = iCol.a; }
#endif

if (named) {
vec3 E = fxEye() - P; float d = length(E), m4 = floor(iAux.x * 3.0 + 0.5), side = m4 < 0.5 ? -1.0 : m4 < 1.5 ? 1.0 : 0.0, up = m4 > 2.5 ? -1.0 : m4 > 1.5 ? 1.0 : 0.0; vec3 F = E / max(d, 1e-4), X = normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)), Y = cross(F, X);
float h = uName.x * mix(0.72, 1.0, iAux.y) * clamp(d / 3.6, 0.35, 1.2), w = h * 18.2857 / uName.w; vec2 q = position.xy; vUv1 = vec2((mod(iNo, uName.w) + q.x) / uName.w, 1.0 - (floor(iNo / uName.w) + 1.0 - q.y) / uName.y);
P += X * (side * (r + h * 0.20) + (q.x - 0.5 + 0.5 * side) * w) + Y * ((q.y - 0.5) * h + up * (r + h * 0.42)); more *= iAux.y; }
vA1 = uA${share} * fxRoom(P) * more * smoothstep(0.55, 1.0, uNet.x) * uName.z; gl_Position = vA1 > 0.01 ? fxClip(P) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
 const FNAME=`
varying vec2 vUv1; varying float vA1; uniform sampler2D uSay;
#ifdef NET_LINES
varying vec4 vLn; varying vec3 vCl;
#endif
${HEAD}FX_HEAD
void main() { vec4 t = texture2D(uSay, vUv1); float a = t.a, k = t.r; vec3 c = vec3(1.0, 0.96, 0.89) * 1.25;
#ifdef NET_LINES
if (vLn.x > 0.5) {
float e = vLn.x < 1.5 ? abs(vUv1.y) : length(vUv1), n = vLn.y, core, rim = clamp((1.0 - e) * n, 0.0, 1.0);

if (vLn.z > 0.0) { float g = abs(e - 0.75); core = clamp((0.25 * vLn.z - g) * n + 0.5, 0.0, 1.0); rim = clamp((0.25 * vLn.z - g) * n + 2.0, 0.0, 1.0); } else core = clamp((0.5 - e) * n + 0.5, 0.0, 1.0);
a = core + (1.0 - core) * 0.62 * rim; k = core; c = vCl * 1.25; }
#endif
a *= vA1;
#ifdef NET_CORE
if (a < 0.35) discard;
#else
if (a < 0.01) discard;
#endif
FX_BODY
gl_FragColor = vec4(fxFin(c) * k * vA1, a); }
`;
 const degrees=d=>.0838*d;
 const pixels=p=>{const d=seat();return p*d/(.75*Math.max(.35,Math.min(1.2,d/3.6))*GL.camera.projectionMatrix.elements[5]*Math.max(200,innerHeight)/2);};
 function names(set,n,U,o={}){
 const COLS=o.cols||4,WIDE=o.two?1536:1024,CW=WIDE/COLS,CH=WIDE*7/128,rowsN=Math.ceil(n/COLS),cv=document.createElement('canvas'),g=flat(0),c=cv.getContext('2d'),NL=o.lines||0,all=NL+n;let told='';cv.width=WIDE;cv.height=CH*rowsN;const tx=new THREE.CanvasTexture(cv);tx.premultiplyAlpha=true;tx.generateMipmaps=true;tx.minFilter=THREE.LinearMipmapLinearFilter;tx.anisotropy=4;
 g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);put(g,'iPos',4,Float32Array,all,true);put(g,'iAux',4,Uint8Array,all,true);put(g,'iNo',1,Float32Array,all);if(NL){put(g,'iTo',4,Float32Array,all,true);put(g,'iCol',4,Uint8Array,all,true).fill(255);}
 const uName=v4(o.high||.05,rowsN,1,COLS),m=over(vertexOnly(extra(FX.shader(set,'net-names',VNAME,FNAME,asked(o),Object.assign({uName,uSay:{value:tx}},U,o.uniforms,o.ride&&o.ride.uniforms)),o),o));if(NL)m.defines.NET_LINES=1;m.depthTest=false;m.depthWrite=false;m.side=THREE.DoubleSide;
 const e=mesh(g,m,o.order===undefined?49:o.order);e.name='net-names';for(let i=0;i<n;i++)e.at.iNo[NL+i]=i;e.base=NL;e.uName=uName.value;behind(e,g,depthOnly(set,m,{side:THREE.DoubleSide,depthFunc:THREE.AlwaysDepth}));
 if(NL){
 const A=e.at,tint=(i,col,a)=>{const j=4*i;A.iCol[j]=b8(Math.sqrt(col[0]));A.iCol[j+1]=b8(Math.sqrt(col[1]));A.iCol[j+2]=b8(Math.sqrt(col[2]));A.iCol[j+3]=b8(a);};
 e.line=(i,a,b,h,col,s)=>{const j=4*i;A.iPos[j]=a[0];A.iPos[j+1]=a[1];A.iPos[j+2]=a[2];A.iTo[j]=b[0];A.iTo[j+1]=b[1];A.iTo[j+2]=b[2];A.iTo[j+3]=h;tint(i,col,s);};
 e.dot=(i,c,r,col,s,ring)=>{const j=4*i;A.iPos[j]=c[0];A.iPos[j+1]=c[1];A.iPos[j+2]=c[2];A.iTo[j]=ring?3*ring/r:0;A.iTo[j+1]=A.iTo[j+2]=0;A.iTo[j+3]=ring?-r/1.5:-r;tint(i,col,s);};
 e.none=i=>{for(;i<NL;i++){A.iTo[4*i+3]=1e-9;A.iCol[4*i+3]=0;}};e.none(0);
 }
 e.say=L=>{
 const now=L.map(q=>q[3]+q[0]).join('|'),same=now===told;told=now;if(same){for(let i=0;i<Math.min(n,L.length);i++){const[,p,r,side,light=1,a=0,b=0]=L[i],j=4*(NL+i);e.at.iPos.set([p[0],p[1],p[2],r],j);e.at.iAux.set([side===1?85:side===-1?0:side>0?170:255,b8(light),a,b],j);}e.visible=L.length>0;e.sent('iPos','iAux');return e;}
 c.clearRect(0,0,cv.width,cv.height);c.font='600 42px B612, sans-serif';c.textBaseline='middle';c.lineJoin='round';const m=Math.min(n,L.length);if(o.two)return plates(L,m);
 for(let i=0;i<m;i++){const[s,p,r,side,light=1,a=0,b=0]=L[i],in1=o.ground?13:8,x=CW*(i%COLS)+(side===1?in1:side===-1?CW-in1:CW/2),y=CH*Math.floor(i/COLS)+CH/2+1;c.textAlign=side===1?'left':side===-1?'right':'center';if(o.ground){const w=Math.min(CW-4,c.measureText(s).width+26),a=side===1?0:side===-1?CW-w:(CW-w)/2;c.fillStyle='rgba(6,12,22,.74)';c.beginPath();c.roundRect(CW*(i%COLS)+a,y-27,w,52,17);c.fill();}c.strokeStyle='rgba(0,0,0,.80)';c.lineWidth=11;c.strokeText(s,x,y,CW-18);c.fillStyle='#fff';c.fillText(s,x,y,CW-18);e.at.iPos.set([p[0],p[1],p[2],r],4*(NL+i));e.at.iAux.set([side===1?85:side===-1?0:side>0?170:255,b8(light),a,b],4*(NL+i));}
 g.instanceCount=NL+m;e.visible=m>0;tx.needsUpdate=true;e.sent('iPos','iAux');return e;
 };
 e.long=new Float32Array(n);const F1='700 34px B612, sans-serif',F2='400 33px B612, sans-serif';
 function plates(L,m){
 for(let i=0;i<m;i++){
 const[s,p,r,side,light=1]=L[i],[a,b]=s.split('\n'),x0=CW*(i%COLS),y0=CH*Math.floor(i/COLS);c.font=F1;let w=c.measureText(a).width;if(b){c.font=F2;w=Math.max(w,c.measureText(b).width);}w=Math.min(CW-4,Math.ceil(w)+30);e.long[i]=w/CW;const h=b?82:48,x=x0+(side===1?1:side===-1?CW-w-1:(CW-w)/2),y=y0+(CH-h)/2;
 c.fillStyle='rgba(5,10,19,.86)';c.beginPath();c.roundRect(x,y,w,h,13);c.fill();c.textAlign='left';c.font=F1;c.fillStyle='#fff';c.fillText(a,x+15,y+25,w-28);if(b){c.font=F2;c.fillStyle='#f1f1f1';c.fillText(b,x+15,y+59,w-28);}
 e.at.iPos.set([p[0],p[1],p[2],r],4*(NL+i));e.at.iAux.set([side===1?85:side===-1?0:side>0?170:255,b8(light),0,0],4*(NL+i));
 }
 g.instanceCount=NL+m;e.visible=m>0;tx.needsUpdate=true;e.sent('iPos','iAux');return e;
 }
 e.visible=false;return e;
 }
 const AM=new Float64Array(64),AN=new Int32Array(64);
 function apart(y,gap){let b=0;for(let k=0;k<y.length;k++){AM[b]=y[k]-k*gap;AN[b]=1;while(b&&AM[b-1]>AM[b]){AM[b-1]=(AM[b-1]*AN[b-1]+AM[b]*AN[b])/(AN[b-1]+AN[b]);AN[b-1]+=AN[b];b--;}b++;}for(let c=0,k=0;c<b;c++)for(let i=0;i<AN[c];i++,k++)y[k]=AM[c]+k*gap;return y;}
 const seat=()=>(TRIP.view.xr?2.8:Math.max(3.6,GL.camera.position.length()));
 const room=(high,far,air=1.12)=>air*high*Math.max(.35,Math.min(1.2,far/3.6));
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=a=>Math.hypot(a[0],a[1],a[2]),Z=[0,0,0];
 function lay(e,i,c){
 const P=c.pts,m=P.length,L=[0];for(let k=1;k<m;k++)L.push(L[k-1]+len(sub(P[k],P[k-1])));const all=L[m-1]||1,at=e.at,col=sq(c.col),wa=Array.isArray(c.w)?c.w[0]:c.w,wb=Array.isArray(c.w)?c.w[1]:c.w,wm=Array.isArray(c.w)&&c.w.length>2?c.w[2]:null;
 const O=k=>(c.off?c.off[k]:Z),Y=k=>(c.lift?c.lift[k]:0),W=s=>(wm===null?wa+(wb-wa)*s:s<.5?wa+(wm-wa)*Math.sin(Math.PI*s):wb+(wm-wb)*Math.sin(Math.PI*s));
 const T=k=>{const a=Math.max(0,k-1),b=Math.min(m-1,k+1),l=L[b]-L[a]||1,p=P[a],q=P[b],x=O(a),y=O(b);return[(q[0]+y[0]-p[0]-x[0])/l,(q[1]+y[1]-p[1]-x[1])/l,(q[2]+y[2]-p[2]-x[2])/l,(Y(b)-Y(a))/l];};
 let t=T(0);for(let k=0;k<m-1;k++,i++){
 const u=T(k+1),s0=L[k]/all,s1=L[k+1]/all,a=P[k],b=P[k+1],x=O(k),y=O(k+1),j=4*i;
 at.iA[j]=a[0];at.iA[j+1]=a[1];at.iA[j+2]=a[2];at.iA[j+3]=W(s0);at.iB[j]=b[0];at.iB[j+1]=b[1];at.iB[j+2]=b[2];at.iB[j+3]=W(s1);at.iTa.set(t,j);at.iTb.set(u,j);
 at.iOa[j]=x[0];at.iOa[j+1]=x[1];at.iOa[j+2]=x[2];at.iOa[j+3]=Y(k);at.iOb[j]=y[0];at.iOb[j+1]=y[1];at.iOb[j+2]=y[2];at.iOb[j+3]=Y(k+1);
 at.iCol[j]=b8(col[0]);at.iCol[j+1]=b8(col[1]);at.iCol[j+2]=b8(col[2]);at.iCol[j+3]=b8(c.light===undefined? .5:c.light);at.iAux[j]=b8(s0);at.iAux[j+1]=b8(s1);at.iAux[j+2]=b8(c.when||0);at.iAux[j+3]=b8(c.seed||0);at.iSee[i]=255;if(at.iMid&&c.mid)at.iMid.set(c.mid,j);t=u;
 }
 return i;
 }
 const pearl=(e,i,p,r,col,light,when,a=0,b=0)=>{const j=4*i,c=sq(col),at=e.at;at.iPos[j]=p[0];at.iPos[j+1]=p[1];at.iPos[j+2]=p[2];at.iPos[j+3]=r;at.iCol[j]=b8(c[0]);at.iCol[j+1]=b8(c[1]);at.iCol[j+2]=b8(c[2]);at.iCol[j+3]=b8(light);at.iAux[j]=b8(when);at.iAux[j+1]=255;at.iAux[j+2]=a;at.iAux[j+3]=b;};
 function through(P,n){
 const m=P.length-1,at=u=>{const i=Math.min(m-1,Math.floor(u)),t=u-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(m,i+2)];return[0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t));};
 const F=[],L=[0];for(let i=0;i<=8*m;i++){F.push(at(i/8));if(i)L.push(L[i-1]+len(sub(F[i],F[i-1])));}const out=[];let j=0;for(let i=0;i<=n;i++){const s=L[8*m]*i/n;while(j<8*m-1&&L[j+1]<s)j++;const u=(s-L[j])/(L[j+1]-L[j]||1),a=F[j],b=F[j+1];out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]);}return out;
 }
 function choose(U,pe,th,nodes,links){U.uNet.value.w=nodes?1:0;if(pe){const a=pe.at.iAux;for(let i=0;i<a.length/4;i++)a[4*i+1]=!nodes||nodes(i)?255:0;pe.sent('iAux');}if(th){const a=th.at.iSee;for(let i=0;i<a.length;i++)a[i]=!links||links(i)?255:0;th.sent('iSee');}}
 const dice=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
 return{uni,silk,pearls,names,degrees,pixels,apart,room,seat,lay,pearl,through,choose,dice,sq,b8,say:NETSAY};
})();
const NETPROT=(()=>{
 const Z={n:0,links:0};let step=0,names=null,index=null,a=null,b=null;
 Z.ready=()=>step>1;
 function*making(){
 const A=k=>MODELS.arr('net_map',k),M=MODELS.meta('net_map'),L=A('links'),kinds=A('kinds'),m=kinds.length;
 names=new TextDecoder().decode(A('names')).split('|');yield;index=new Map();for(let i=0;i<names.length;i++){index.set(names[i],i);if(i%1200===1199)yield;}
 Z.n=M.n;Z.links=M.links;Z.held=A('held');Z.home=A('home');Z.own=A('own');Z.all=A('all');Z.places=M.places;Z.meta=M;Z.kinds=kinds;Z.sure=i=>{let c=0;for(let k=kinds[i];k;k&=k-1)c++;return c;};
 a=new Uint16Array(m);b=new Uint16Array(m);let k=0,p=0;for(let i=0;i<Z.n;i++){let last=i;for(;;){let d=0,s=0,c;do{c=L[p++];d|=(c&127)<<s;s+=7;}while(c>127);if(!d)break;last+=d;a[k]=i;b[k++]=last;}if(i%450===449)yield;}Z.a=a;Z.b=b;
 Z.G=yield*NETMAP.graph.bits(Z.n,a,b);
 }
 let it=null;
 Z.load=ms=>{
 if(step>1)return true;if(!step){if(!MODELS.prep('net_map',ms))return false;step=1;it=making();return false;}
 const end=performance.now()+Math.min(ms||1.5,1.5);do if(it.next().done){step=2;it=null;return true;}while(performance.now()<end);return false;
 };
 Z.name=i=>names[i];Z.find=s=>(index&&index.has(s)?index.get(s):-1);
 Z.facts=()=>({placed:Z.n,links:Z.links,held:Z.meta.held});
 Z.partners=(i,most)=>NETMAP.partners(Z.G,i,{most,by:(j,l)=>1e5*Z.sure(l)+Z.G.deg[j]});
 Z.card=i=>{const p=Z.partners(i,12);return{name:names[i],address:Z.places[Z.home[i]],also:Z.places.filter((_,k)=>k!==Z.home[i]&&Z.all[i]>>k&1),links:p.all,self:!!Z.own[i],held:!!Z.held[i],partners:p.some.map(([j])=>names[j])};};
 return Z;
})();
const NET_ROOM=['#a3bcc8','#b7abf6','#f0a2d8','#79d2bd','#ecd193','#ff9a68','#93d884','#9bd6c4','#cde07a','#86c4ef','#9a8af6','#ead09a','#74d0de'];
const netMapSet=(K,o)=>{const g=netMapSet.bits(K,o);let r;do r=g.next();while(!r.done);return r.value;};
netMapSet.bits=function*(K,o){
 const{THREE}=K,set=K.newSet(o.name||'net_map'),L=(o.TRIP||TRIP).level(set,o.world),U=NETKIT.uni(),U2=NETKIT.uni(),D=NETPROT,SUB=5,WAY=NETMAP.WAY.who.map(q=>D.find(q[0])),PICK=48,half=16.2,BIT=6,q=v=>Math.max(0,Math.min(255,Math.round(255*(v/(2*half)+.5))));
 FX.of(set).fog(3.2,.10);U2.uNetB=U.uNetB;
 const info=D.meta[o.cell],scale=D.meta.scale,P=MODELS.arr('net_map',o.cell),M=info.mid===false||!o.ride?null:MODELS.arr('net_map',o.cell+'Mid'),GA=MODELS.arr('net_map',o.cell+'Gates'),n=D.n,mid=i=>(M?[q(M[2*i]*scale),q(M[2*i+1]*scale)]:[0,0]),ball=o.core?info.ball.map((v,c)=>v+(o.core[c]||0)):info.ball,tall=info.tall,UP=info.up;
 const pos=new Float32Array(3*n),V=i=>[pos[3*i],pos[3*i+1],pos[3*i+2]];
 for(let i=0;i<3*n;i++)pos[i]=P[i]*scale;if(o.put)for(let i=0,q=[0,0,0];i<n;i++){for(let c=0;c<3;c++)q[c]=pos[3*i+c];o.put(q,D.home[i]===1||D.home[i]===2,ball,tall);pos.set(q,3*i);}yield true;
 const taken=new Set(WAY),SIDE=[],ARC=[[-.96,-.34],[-.93,.12],[-.70,.50],[-.27,.72],[.24,.74],[.67,.53],[.87,.13],[.54,-.17],[.02,.10]],N=[0,0],IN9=[];for(let i=0;i<n&&IN9.length<48;i+=23)if(D.home[i]===1||D.home[i]===2)IN9.push(i);
 WAY.forEach((i,k)=>{const p=ARC[k],a=ARC[Math.max(0,k-1)],b=ARC[Math.min(8,k+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/l,ty=(b[1]-a[1])/l;let c=0;for(const[j]of D.partners(i,40).some){if(c>1)break;if(taken.has(j))continue;taken.add(j);const u=c? .55:-.35,v=(c? .13:.17)*(k===8?-1:1);SIDE.push([i,j,k,[p[0]-ty*v+tx*u*.2,p[1]+tx*v+ty*u*.2,0]]);c++;}});yield true;
 const uBall={value:new THREE.Vector4(...ball)},uTint={value:new THREE.Vector4(1,.32,.26,0)},uMain={value:new THREE.Vector4(0,0,0,0)},uBig={value:1},uAhead={value:0},uFew={value:0},uWave={value:new THREE.Vector2(-9,0)},HEAD=(o.ride?o.ride.head:'')+`
uniform vec4 uBall, uTint, uMain; uniform vec2 uWave; uniform float uBig, uAhead, uFew; vec2 nmMid(vec2 b) { return (b - 0.5) * ${(2*half).toFixed(3)}; }
vec3 nmIn(vec3 P, vec3 F, mat4 W) { const vec3 S = vec3(1.0, ${tall.toFixed(4)}, 1.0); mat3 R = mat3(W); float s2 = dot(R[0], R[0]); vec3 o = ((P - (W * vec4(uBall.xyz, 1.0)).xyz) * R) / s2 / S, d = (F * R) / s2 / S; float r = uBall.w * 1.012, a = dot(d, d), b = dot(o, d), k = b * b - a * (dot(o, o) - r * r); return dot(o, o) < r * r ? P + F * ((sqrt(max(k, 0.0)) - b) / a) : P; }
`,ride=(p,mc)=>(o.ride?o.ride.call(p,mc):''),uniforms=Object.assign({uBall,uBig,uAhead,uFew,uTint,uMain,uWave},o.ride&&o.ride.uniforms),RIDE={head:HEAD,uniforms,depth:o.ride&&o.ride.depth},two=`{ vec2 ma = nmMid(iMid.xy), mb = nmMid(iMid.zw); ${ride('A','ma')} ${ride('B','mb')} }`;
 const far=Math.hypot(half,half),mag=i=>Math.min(1,Math.log10(1+D.G.deg[i])/2.7),size=i=>.024+.070*Math.pow(mag(i),2.8),key=c=>(typeof c==='string'?FX.lin(c):c);
 const pe=NETKIT.pearls(set,n,U,{ride:RIDE,key:.9,shine:.45,lit:.95,move:`r *= uBig * (1.0 - 0.62 * uFew * (1.0 - iAux.y * uNet.w) * (1.0 - smoothstep(0.065, 0.17, lit))); { float ch = iAux.y * uNet.w, main = uMain.w * step(distance(iPos.xyz, uMain.xyz), 1e-3); r *= 1.0 + 0.45 * ch + 1.3 * main; lit = max(lit, 0.8 * ch); col = mix(col, uTint.rgb, uTint.w * ch); lit = max(lit, main); vec2 mc = nmMid(iAux.zw); ${ride('P','mc')} }`,last:'vec3 in1 = nmIn(P, F, W); float deep = dot(in1 - P, F); if (deep > 0.0) { D = in1; vS.x *= 1.0 - 0.62 * smoothstep(0.0, 1.5, deep / (uBall.w * length(W[0].xyz))); } D += F * (uAhead * length(W[0].xyz));'});
 function*dots(){const c=info.up[1]?[0,0]:[0,7];for(let i=0;i<n;i++){const m=mid(i),p=V(i),R=Math.hypot(p[0]-c[0],(info.up[1]?p[2]:p[1])+c[1])/far,g=mag(i);NETKIT.pearl(pe,i,p,size(i),NET_ROOM[D.home[i]],.06+.7*g*g*g,.02+.55*Math.min(1,R)+.04*(i%7)/7,m[0],m[1]);if(i%700===699)yield true;}}
 yield*dots();
 const gates=[];for(let i=0;i<GA.length;i+=3)gates.push([0,1,2].map(c=>GA[i+c]*scale+(o.core?o.core[c]:0)));
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=a=>Math.hypot(a[0],a[1],a[2]),dist=(a,b)=>len(sub(a,b)),unit=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l];},on=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],within=i=>D.home[i]===1||D.home[i]===2,C=ball,out=p=>[p[0]-C[0],(p[1]-C[1])/tall,p[2]-C[2]],IV=FX.lin('#ffdf9e');
 const EM=FX.lin('#ffbe7d'),hue=i=>key(NET_ROOM[D.home[i]]).map((v,k)=>(within(i)? .78*(.36*v+.64*EM[k]):.8*(.74*v+.26*IV[k]))),mean=(a,b)=>a.map((v,k)=>(v+b[k])/2);
 function lay(e,k,i,j,w,light,when,m,t){
 const a=V(i),b=V(j),A=mid(i),B=mid(j),ca=hue(i),cb=hue(j),cm=mean(ca,cb),s0=dist(a,m),s1=dist(m,b),S=s0/(s0+s1),mm=!M?[0,0]:within(i)!==within(j)?[q(ball[0]),q(ball[2])]:[Math.round((A[0]+B[0])/2),Math.round((A[1]+B[1])/2)];
 const put=(P0,P1,T0,T1,u0,u1,ma,mb,c0,c1,w0,w1)=>{const x=4*k,E=e.at;E.iA.set([...P0,w0],x);E.iB.set([...P1,w1],x);E.iTa.set([...T0,0],x);E.iTb.set([...T1,0],x);E.iOa.set([...c0,0],x);E.iOb.set([...c1,0],x);E.iCol.set([255,255,255,NETKIT.b8(light)],x);E.iAux.set([u0*255,u1*255,when*255,0],x);E.iSee[k]=255;E.iMid.set([...ma,...mb],x);k++;};
 put(a,m,on(on([0,0,0],unit(sub(m,a)),1.25),t,-.35),t,0,S,A,mm,ca,cm,.55*w,w);put(m,b,t,on(on([0,0,0],unit(sub(b,m)),1.25),t,-.35),S,1,mm,B,cm,cb,w,.55*w);return k;
 }
 function round(a,b,m,t){if(dist(a,b)<.5)return[m,t];const p=out(a),q=out(b),u=unit(on(on(p,q,1),UP,.30*C[3])),r=Math.min(.96*C[3],Math.max(len(p),len(q),.80*C[3])),g=[C[0]+u[0]*r,C[1]+u[1]*r*tall,C[2]+u[2]*r],d=sub(b,a),x=d[0]*u[0]+d[1]*u[1]+d[2]*u[2];return[on(m,sub(g,m),.62),unit(on(d,u,-.9*x))];}
 function free(i,j){
 const a=V(i),b=V(j),l=dist(a,b),d=unit(sub(b,a));if(within(i)!==within(j)){let g=gates[0],s=1e9;for(const x of gates){const q=dist(a,x)+dist(x,b);if(q<s){s=q;g=x;}}return[g,unit(out(g)).map(v=>(within(i)?v:-v))];}
 const m=mean(a,b),r=out(m),u=unit(r);if(within(i))return round(a,b,m,d);const top=m[0]*UP[0]+m[1]*UP[1]+m[2]*UP[2],h=on(m,UP,Math.max(.05,Math.min(.2*l,info.lid-top))),o=out(h),q=len(o),need=C[3]+.3;return[q<need?on(h,[unit(o)[0],unit(o)[1]*tall,unit(o)[2]],need-q):h,d];
 }
 const silk=(n,U,o1)=>NETKIT.silk(set,n,U,Object.assign({ride:RIDE,sub:SUB,sheen:.4,base:.36,lit:.7,move:`A = iA.xyz; B = iB.xyz; col = mix(iOa.xyz, iOb.xyz, k); { float st = iAux.w * 16.0, wq = st - 1.0 + mix(s0, s1, k) - uWave.x, wv = st > 0.5 ? uWave.y * exp(-9.0 * wq * wq) : 0.0; light += 1.6 * wv; col = mix(col, vec3(1.0), 0.75 * wv); wa *= 1.0 + 0.5 * wv; wb *= 1.0 + 0.5 * wv; } ${two}`,last:'{ float mid = sin(3.14159 * s); on *= 1.0 - 0.55 * mid * mid * smoothstep(0.5, 2.5, l); } vec3 in1 = nmIn(P, V, W); float deep = dot(in1 - P, V); if (deep > 0.0) { D = in1; on *= 1.0 - 0.6 * smoothstep(0.0, 1.5, deep / (uBall.w * sc)); } D += V * (uAhead * sc);'},o1));
 const PALE=key('#8fe9ff'),DIM=key('#6fb9d2'),UA=NETKIT.uni(),arc=new THREE.Group(),THICK=.0165,BALL=.036,AHEAD='D += V * (0.9 * sc);',wv='{ float wq = st - uWave.x, wv = uWave.y * exp(-9.0 * wq * wq); light += 1.6 * wv; col = mix(col, vec3(1.0), 0.75 * wv); wa *= 1.0 + 0.5 * wv; wb *= 1.0 + 0.5 * wv; }';arc.matrixAutoUpdate=false;
 const th=NETKIT.silk(set,(WAY.length-1)*BIT+SIDE.length,UA,{sub:2,sheen:.4,base:.5,lit:.7,uniforms:{uWave},head:'uniform vec2 uWave;',move:`if (iAux.w > 0.0) { float st = (iAux.w * 255.0 - 1.0 + k) / ${BIT.toFixed(1)}; ${wv} }`,last:AHEAD});{const A3=ARC.map(p=>[p[0],p[1],0]),Q=[];for(let k=0;k<8;k++){const a=A3[Math.max(0,k-1)],b=A3[k],c=A3[k+1],d=A3[Math.min(8,k+2)];for(let j=0;j<BIT;j++){const t=j/BIT;Q.push([0,1,2].map(e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t)));}}Q.push(A3[8]);
 let k=0;for(const[,,r,p]of SIDE)k=NETKIT.lay(th,k,{pts:[A3[r],p],w:.0034,col:DIM,light:.4,when:.3+.04*r,seed:0});const k0=k;k=NETKIT.lay(th,k,{pts:Q,w:THICK,col:PALE,light:1,when:0,seed:0});for(let j=k0;j<k;j++)th.at.iAux[4*j+3]=j-k0+1;}
 const pw=NETKIT.pearls(set,WAY.length+SIDE.length,UA,{key:.9,shine:.5,lit:.9,uniforms:{uWave},head:'uniform vec2 uWave;',move:'if (iAux.z > 0.0) { float wq = iAux.z * 255.0 - 1.0 - uWave.x, wv = uWave.y * exp(-9.0 * wq * wq); r *= 1.0 + 0.4 * wv; lit = max(lit, wv); }',last:'D += F * (0.9 * length(W[0].xyz));'});WAY.forEach((i,k)=>NETKIT.pearl(pw,k,[ARC[k][0],ARC[k][1],.01],BALL,'#c4f4ff',.45,.05+.06*k,k+1));SIDE.forEach(([,j,,p],k)=>NETKIT.pearl(pw,WAY.length+k,p,.0145,NET_ROOM[D.home[j]],.35,.4+.01*k,0));arc.add(th,pw);th.material.depthTest=pw.material.depthTest=false;
 yield true;
 const pi=silk(PICK*2,U2,{lit:1,order:46.5});pi.name='net-chosen';pi.visible=false;pi.geometry.instanceCount=0;
 yield true;
 const inn=new THREE.Group(),mat=new THREE.Matrix4(),WORD=NETMAP.WAY.who,rank=new Map(WAY.map((i,r)=>[i,r])),back=v=>(v/255-.5)*2*half,_q=[0,0,0];inn.add(pi,pe,arc);L.g.add(inn);let was=null,grow=0,tint=0,kept=0,wave=0,NOW=WAY,one=-1,m1=null,k9=0;
 const lit=new Float32Array(12).fill(1),plates={key:'',n:0,a:0,dt:0,mode:'near',path:0,rise:o.rise||.95,name:k=>{const i=NOW[k],r=rank.has(i)?rank.get(i):-1;return one<0?`${k+1}  ${WORD[r][3]}`:r>=0&&WORD[r][3]!==D.name(i)?`${D.name(i)}, ${WORD[r][3]}`:D.name(i);},what:k=>{const r=rank.has(NOW[k])?rank.get(NOW[k]):-1;return one<0||(!k&&r>=0)?WORD[r][1]:'';},col:k=>(one<0?PALE:FX.lin(NET_ROOM[D.home[NOW[k]]])),lit:k=>lit[k],
 at(k,to){if(one<0){to[0]=N[0]+ARC[k][0]*k9;to[1]=N[1]+ARC[k][1]*k9;to[2]=.01;to[3]=BALL*k9;return;}seen9(NOW[k],to);to[3]=size(NOW[k])*uBig.value*m1.size*(k?1:2);}};
 function seen9(i,to){const a=mid(i);_q[0]=pos[3*i];_q[1]=pos[3*i+1];_q[2]=pos[3*i+2];if(o.ride&&o.ride.place)o.ride.place(_q,back(a[0]),back(a[1]));const e=m1.elements,[x,y,z]=_q;to[0]=e[0]*x+e[4]*y+e[8]*z+e[12];to[1]=e[1]*x+e[5]*y+e[9]*z+e[13];to[2]=e[2]*x+e[6]*y+e[10]*z+e[14];}
 function choose(sel){
 if(!/^(map:|flu$)/.test(sel))sel='';
 if(sel===was)return;was=sel;const i=/^map:/.test(sel)?D.find(sel.slice(4)):-1,flu=sel==='flu';tint=flu? .7:0;kept=1;uMain.value.w=0;pi.visible=false;pi.geometry.instanceCount=0;one=i;lit.fill(1);NOW=i>=0?[i,...D.partners(i,11).some.map(q=>q[0])]:flu?[]:WAY;plates.key='map|'+sel;plates.n=NOW.length;plates.path=i>=0?0:NOW.length;
 if(i>=0){const some=D.partners(i,PICK).some.map(p=>p[0]),mine=new Set([i,...some]);NETKIT.choose(U,pe,null,k=>mine.has(k));let k=0;some.forEach((j,r)=>{const f=Math.pow(1-r/some.length,2.2);k=lay(pi,k,i,j,.012+.024*f,.15+.5*f,0,...free(i,j));});pi.geometry.instanceCount=k;pi.sent();pi.visible=k>0;grow=0;uMain.value.set(...V(i),1);}
 else if(flu)NETKIT.choose(U,pe,null,k=>D.held[k]);
 else{NETKIT.choose(U,pe,null);kept=0;}
 }
 yield true;const balls=yield*NETMAP.balls(pos,n,2.5);let path9=0;
 const _a=new THREE.Matrix4(),_r=typeof THREE==='undefined'?null:new THREE.Vector3(),_d=new THREE.Vector3(),O=[0,0,0,0],FLAT=new Float32Array([...WAY.map((_,k)=>ARC[k]),...SIDE.map(q=>q[3])].flatMap(p=>[p[0],p[1],0]));
 return Object.assign(set,{
 balls,most:PICK,lines:WAY.length-1+SIDE.length,way:WAY,params:{net_map:0,net_node:0,net_link:0,net_sel:'',net_xr:0},U,pos,pe,th,pi,trip:o.TRIP,world0:o.world,plateOf:k=>'map:'+D.name(NOW[k]),
 hit(ray){
 const by=(g,P,m,k,B)=>{g.updateWorldMatrix(true,false);_a.copy(g.matrixWorld).invert();_r.copy(ray.origin).applyMatrix4(_a);_d.copy(ray.direction).transformDirection(_a);return NETMAP.pick([_r.x,_r.y,_r.z],[_d.x,_d.y,_d.z],P,m,k,undefined,B);},i=path9>.3?by(arc,FLAT,FLAT.length/3,.02):-1;
 if(i>=0)return{sel:'map:'+D.name(i<WAY.length?WAY[i]:SIDE[i-WAY.length][1]),at:new THREE.Vector3(FLAT[3*i],FLAT[3*i+1],0).applyMatrix4(arc.matrixWorld)};const j=by(inn,pos,n,.014,balls);return j<0?null:{sel:'map:'+D.name(j),at:new THREE.Vector3(pos[3*j],pos[3*j+1],pos[3*j+2]).applyMatrix4(inn.matrixWorld)};
 },
 update(S,t,dt){
 const a=S.net_map||0;if(!L.put(S)||a<=0){L.g.visible=false;return;}FX.of(set).uMelt.value=a;const W=Math.pow(10,L.lw+.30)/(o.world.unit||1);
 const big=Math.max(1,W*(o.fill?o.fill.grow:0)),We=W/big;inn.scale.setScalar(big);if(o.fill)inn.position.set(...o.fill.at.map(v=>v*(1-big)));
 choose(S.net_sel||'');const u=U.uNet.value,h=Math.min(.1,dt||.016),mine=uMain.value.w>0&&pi.geometry.instanceCount>0,way=was==='';u.x=S.net_node;u.y=S.net_link;u.z=.42;u.w+=Math.max(-h/.3,Math.min(h/.3,kept-u.w));uTint.value.w=tint;grow=Math.min(1,grow+h/.7);U2.uNet.value.y=grow;U2.uNet.value.x=way?S.net_link:u.w*grow;pi.visible=mine;
 if(way){wave=S.net_link<1?-1:(wave+h/.7)%(WAY.length+2.5);uWave.value.set(wave,1);for(let i=0;i<WAY.length;i++)lit[i]=.55+.45*Math.exp(-3*(wave-i)**2);}else uWave.value.y=0;
 uBig.value=Math.pow(We/14,We>14? .75:.55);{const x=Math.max(0,Math.min(1,(We-8)/12));uFew.value=x*x*(3-2*x);}
 {const x=Math.max(0,Math.min(1,(L.lw+5.32)/.22));uAhead.value=(o.ahead||6)*x*x*(3-2*x);}
 U.uNetB.value.x=Math.pow(We/11,.7);if(o.each)o.each(S,U);
 if(o.ride&&o.ride.now)o.ride.now();m1=NETSAY.from(inn,mat);
 {const z=NETKIT.seat();let x=0,y=0;for(const i of IN9){seen9(i,O);const f=z/Math.max(.3,z-O[2]);x+=O[0]*f;y+=O[1]*f;}N[0]=x/IN9.length;N[1]=y/IN9.length;const v=UA.uNet.value;path9+=Math.max(-h/.3,Math.min(h/.3,+way-path9));v.x=S.net_node;v.y=S.net_link;v.z=0;v.w=1-path9;{const Q=NETSAY.room(),k=TRIP.view.xr?1:Math.max(.6,Math.min(1,(Q[2]-Q[0]-(GL.wide? .42:.22))/1.83));k9=k9?k9+(k-k9)*Math.min(1,h/.25):k;}arc.visible=path9>.01;arc.matrix.copy(m1).invert().multiply(_a.makeTranslation(N[0],N[1],0).scale(_d.setScalar(k9)));arc.matrixWorldNeedsUpdate=true;}
 plates.a=a*(way?Math.min(1,1.4*S.net_link):mine?u.w:0);plates.dt=h;if(plates.a>.004&&NOW.length)NETSAY.show(plates);
 },
 });
};
const netCellsSet=(()=>{
 let F=null,pic=null,ready=false;
 function prep(){
 if(ready)return true;if(F)return false;F={};
 PORTER.fetch(HOST.pkgUrl('topo3d','data/slice.bin')).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();}).then(b=>{const n=new DataView(b).getUint32(4,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,n))),a=H.arrays.pic;return PORTER.bitmap(new Blob([new Uint8Array(b,8+n+a.o,a.n)]),{resizeWidth:1024,resizeHeight:1024,resizeQuality:'high',colorSpaceConversion:'none'});})
 .then(im=>{pic=new THREE.Texture(im);pic.colorSpace=THREE.SRGBColorSpace;pic.generateMipmaps=true;pic.minFilter=THREE.LinearMipmapLinearFilter;pic.anisotropy=8;pic.flipY=false;pic.needsUpdate=true;
 pic.addEventListener('dispose',()=>{pic=F=null;ready=false;});})
 .catch(e=>console.warn('inside: the slice of the liver could not be read',e.message)).finally(()=>{ready=true;});
 return false;
 }
 const VERT=`
attribute vec4 aK; varying vec4 vK; varying vec3 vO, vN1, vV; uniform vec4 uLie; uniform float uOn;
FX_HEAD
void main() {
vec3 p = position; float lay = 1.0 - uLie.x;
if (aK.x < 2.5) { p.y += lay * (uLie.y + p.z * 0.16 + p.x * 0.05); } else { p.xz *= 1.0 + 0.10 * lay; p.xz += vec2(16.0, 20.0) * lay; }
mat4 W = uSI * modelMatrix; vec3 P = (W * vec4(p, 1.0)).xyz; vO = position; vK = aK; vV = fxEye() - P; vN1 = normalize(mat3(W) * normal);
vec4 c1 = fxClip(P); NET_NIGH gl_Position = c1;
}
`;
 const FRAG=`
varying vec4 vK; varying vec3 vO, vN1, vV; uniform sampler2D uPic; uniform vec4 uLie, uPatch; uniform float uOn;
FX_HEAD
float hs(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + 1.0), f.x), f.y); }
void main() {
vec3 V = normalize(vV), N = normalize(vN1), c = vec3(0.0); float a = 0.0, side = uPatch.w; vec2 q = vO.xz;
if (vK.x < 0.5) {
vec3 t = texture2D(uPic, q / side + 0.5).rgb; vec2 e2 = side * 0.5 - abs(q); float e = min(e2.x, e2.y) - 26.0 * ns(q * 0.031) - 9.0 * ns(q * 0.13), rim = smoothstep(0.0, 3.0, e), hole = smoothstep(0.60, 0.78, min(t.r, t.g));
float r = max(abs(q.x), abs(q.y)) / (uPatch.x * 0.5), in1 = 1.0 - smoothstep(0.94, 1.12, r), far = 1.0 - smoothstep(1.0, 2.9, r);
c = pow(t, vec3(1.7)) * vec3(1.02, 0.92, 1.0) * (0.09 + 0.10 * far + 0.20 * in1); c = mix(c, c * vec3(0.80, 0.78, 1.05), 1.0 - in1);
float w = max(fwidth(q.x), fwidth(q.y)), ln = abs(max(abs(q.x), abs(q.y)) - uPatch.x * 0.5 - 7.0), cor = smoothstep(uPatch.x * 0.5 - 22.0, uPatch.x * 0.5 - 21.0, min(abs(q.x), abs(q.y)));
c += vec3(0.95, 0.80, 0.55) * (0.34 * uOn * cor * (1.0 - smoothstep(0.35 + 0.5 * w, 0.35 + 1.5 * w, ln)));
a = rim * (1.0 - 0.93 * hole) * 0.96;
} else if (vK.x < 1.5) {
float f = 1.0 - clamp(dot(N, V), 0.0, 1.0), ed = min(uPatch.z - abs(q.x), uPatch.z - abs(q.y)); f *= f; vec3 R = reflect(-V, N); float s = max(dot(R, uKey), 0.0), band = smoothstep(0.55, 1.0, s); band *= band;
a = 0.035 + 0.25 * f * f; c = vec3(0.55, 0.72, 0.70) * a * 0.6 + uKeyC * (0.05 * band + 0.6 * pow(s, 90.0)); float w = fwidth(ed); c += vec3(0.60, 0.78, 0.74) * 0.30 * (1.0 - smoothstep(1.2, 1.8 + 1.5 * w, ed)); a = min(1.0, a + 0.3 * (1.0 - smoothstep(1.2, 1.8 + 1.5 * w, ed)));
} else if (vK.x < 2.5) {
float y = vK.y; c = mix(vec3(0.05, 0.11, 0.10), vec3(0.42, 0.62, 0.56), 0.35 * y + 0.65 * smoothstep(0.80, 1.0, y)) * (0.35 + 0.65 * clamp(dot(N, uKey) * 0.6 + 0.5, 0.0, 1.0)); a = 0.86;
} else {
vec2 e = uPatch.z + 26.0 - abs(q); float s = 10.0 + 34.0 * (1.0 - uLie.x), d = smoothstep(0.0, s, e.x) * smoothstep(0.0, s, e.y); c = vec3(0.0); a = 0.62 * d * (0.55 + 0.45 * uLie.x);
}
FX_BODY
a *= uA * uMelt * uPart * uLie.z; c *= uGain.w; if (a < 0.004) discard; gl_FragColor = vec4(fxFin(c) * a, a);
}
`;
 function make(K,o){const g=make.bits(K,o);let r;do r=g.next();while(!r.done);return r.value;}
 const STAND={z:.55,back:14*Math.PI/180,wide:1.06};
 make.bits=function*(K,o){
 const{THREE}=K,set=K.newSet(o.name||'net_cells'),L=(o.TRIP||TRIP).level(set,o.world),D0=NETDATA.cells,D=D0,n=D.pts.length/2,m=D.links.length/3,U=NETKIT.uni(),half=D.side/2,G=NETMAP.graph(n,Array.from({length:m},(_,i)=>D.links[3*i]),Array.from({length:m},(_,i)=>D.links[3*i+1])),TOP=16,most=Math.max(...G.deg),sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 FX.of(set).fog(6,.02);const ride=o.ride&&{head:o.ride.head||'',uniforms:o.ride.uniforms,depth:o.ride.depth};
 const S=D.tile/2,B=S+30,uLie={value:new THREE.Vector4(1,90,1,0)},uOn={value:0},g=new THREE.BufferGeometry(),P=[],N=[],Q=[],I=[],quad=(a,b,c,d,nn,k)=>{const i=P.length/3;for(const[p,v]of[[a,0],[b,0],[c,1],[d,1]]){P.push(...p);N.push(...nn);Q.push(k,v,0,0);}I.push(i,i+1,i+2,i,i+2,i+3);};
 const E=B+26;quad([-E,1,E],[E,1,E],[E,1,-E],[-E,1,-E],[0,1,0],3);
 for(const[x,z]of[[0,-1],[-1,0],[1,0],[0,1]]){const c=[x*B+z*B,z*B-x*B],d=[x*B-z*B,z*B+x*B];quad([d[0],2,d[1]],[c[0],2,c[1]],[c[0],TOP,c[1]],[d[0],TOP,d[1]],[x,0,z],2);}
 quad([-B,TOP,B],[B,TOP,B],[B,TOP,-B],[-B,TOP,-B],[0,1,0],1);quad([-S,TOP+.6,S],[S,TOP+.6,S],[S,TOP+.6,-S],[-S,TOP+.6,-S],[0,1,0],0);
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(Q,4));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);
 const mat=FX.over(FX.shader(set,'net-slide',VERT.replace('NET_NIGH',ride?ride.depth:'').replace('uniform float uOn;','uniform float uOn; '+(ride?ride.head:'')),FRAG,{},Object.assign({uPic:{value:pic},uLie,uOn,uPatch:{value:new THREE.Vector4(D.side,0,B,D.tile)}},ride&&ride.uniforms)));mat.side=THREE.DoubleSide;const slide=new THREE.Mesh(g,mat);slide.name='net-slide';slide.frustumCulled=false;slide.renderOrder=45;
 yield true;
 const pos=new Float32Array(3*n),V=i=>[pos[3*i],pos[3*i+1],pos[3*i+2]],far=half*1.25,when=p=>.02+.6*Math.min(1,Math.hypot(p[0],p[2])/far);for(let i=0;i<n;i++){pos[3*i]=D.pts[2*i]-half;pos[3*i+1]=TOP+1.9;pos[3*i+2]=half-D.pts[2*i+1];}
 const small={ride:ride&&Object.assign({call:null},ride)},WARM='#ffb85c',PALE='#ffe2ad',COOL='#ffd89a',pe=NETKIT.pearls(set,n,U,Object.assign({key:.95,shine:.6,lit:.9,move:'r *= 1.0 + (0.45 + 0.75 * iAux.z) * iAux.y * uNet.w; col = mix(col, vec3(1.0, 0.98, 0.92), 0.8 * iAux.z * uNet.w);'},small));
 for(let i=0;i<n;i++){const p=V(i),k=G.deg[i]/most;NETKIT.pearl(pe,i,p,1.15+1.75*Math.sqrt(k),G.deg[i]?FX.lin(COOL).map((v,c)=>v+(FX.lin(WARM)[c]-v)*k):FX.lin('#8f9aa0'),.12+.6*k,when(p));}
 yield true;const HAIR=1,SUB=7,th=NETKIT.silk(set,m*HAIR,U,Object.assign({sub:SUB,base:.4,sheen:.7,lit:.8,move:'{ float ch = uNet.w * iSee; wa *= 1.0 + 1.1 * ch; wb *= 1.0 + 1.1 * ch; light = min(1.0, light + 0.4 * ch); }'},small)),rnd=NETKIT.dice(7),idOf=new Uint16Array(m*HAIR);
 {let k=0;for(let l=0;l<m;l++){if(l%50===49)yield true;const a=V(D.links[3*l]),b=V(D.links[3*l+1]),r=D.links[3*l+2],d=[b[0]-a[0],0,b[2]-a[2]],s=Math.hypot(d[0],d[2]),t=d.map(v=>v/s),x=[-t[2],0,t[0]],near=1-Math.min(1,(r-2)/11),mid=[(a[0]+b[0])/2,0,(a[2]+b[2])/2],w0=when(mid)*.8;for(let h=0;h<HAIR;h++){const up=.75+.4*rnd()+.25*near,y=.55*(rnd()-.5);idOf[k]=l;k=NETKIT.lay(th,k,{pts:[a,b],w:.75+.85*near,col:FX.lin(PALE).map((v,c)=>v+(FX.lin(WARM)[c]-v)*(.25+.5*near)),light:.7+.3*near,when:w0,seed:rnd()});const j=4*(k-1);th.at.iTa.set([t[0]+x[0]*y,up,t[2]+x[2]*y,0],j);th.at.iTb.set([t[0]-x[0]*y,-up,t[2]-x[2]*y,0],j);}}}
 yield true;const inn=new THREE.Group(),hold=new THREE.Matrix4(),lean=new THREE.Matrix4().makeRotationX(Math.PI/2-STAND.back),size=new THREE.Matrix4(),own=new THREE.Matrix4();inn.matrixAutoUpdate=false;inn.add(slide,th,pe);L.g.add(inn);let was='',kept=0,one=-1,m1=null,wide=300;const mt=new THREE.Matrix4(),hub=G.deg.indexOf(most),lead=FX.lin(PALE),plates={key:'cells',n:1,all:1+n,lone:true,a:0,dt:0,name:()=>'one liver cell',what:()=>{const c=G.deg[one>=0?one:hub];return c===1?'one near neighbour':c?`${c} near neighbours`:'no near neighbour';},col:()=>lead,at(i,to){const k=3*(i?i-1:one>=0?one:hub),e=m1.elements,x=pos[k],y=pos[k+1],z=pos[k+2];to[0]=e[0]*x+e[4]*y+e[8]*z+e[12];to[1]=e[1]*x+e[5]*y+e[9]*z+e[13];to[2]=e[2]*x+e[6]*y+e[10]*z+e[14];to[3]=4*m1.size;}};
 function choose(sel){if(sel===was)return;was=sel;const i=/^cell:/.test(sel)?+sel.slice(5):-1;kept=i>=0&&i<n?1:0;one=kept?i:-1;plates.key='cells|'+one;if(!kept)return;for(let k=0;k<n;k++)pe.at.iAux[4*k+2]=k===i?255:0;const mine=new Set([i]);for(let k=G.off[i];k<G.off[i+1];k++)mine.add(G.to[k]);NETKIT.choose(U,pe,th,k=>mine.has(k),k=>D.links[3*idOf[k]]===i||D.links[3*idOf[k]+1]===i);U.uNet.value.w=0;}
 return Object.assign(set,{
 params:{net_cells:0,net_node:0,net_link:0,net_sel:''},U,pos,n,pe,th,slide,G,trip:o.TRIP,world0:o.world,
 update(S,t,dt){
 const a=S.net_cells||0;if(!L.put(S)||a<=0){L.g.visible=false;return;}FX.of(set).uMelt.value=a;choose(S.net_sel||'');
 {const Q=NETSAY.room(),D=NETKIT.seat(),f=(D-STAND.z)/D,k=STAND.wide*Math.min(Q[2]-Q[0],Q[3]-Q[1])*f/(D0.side*1.12),up=sm(S.net_node/.55);hold.makeTranslation((Q[0]+Q[2])/2*f,(Q[1]+Q[3])/2*f-.35*(1-up),STAND.z).multiply(lean).multiply(size.makeScale(k,k,k));inn.matrix.copy(own.copy(NETSAY.from(L.g,mt)).invert()).multiply(hold);inn.matrixWorldNeedsUpdate=true;wide=2*D/(k*f)/3;}
 const u=U.uNet.value,h=Math.min(.1,dt||.016),W=wide;u.x=sm((S.net_node-.25)/.75);u.y=S.net_link;u.w+=Math.max(-h/.3,Math.min(h/.3,kept-u.w));u.z=.16;
 const c=sm(S.net_node/.55);uLie.value.set(1,90,c,0);uOn.value=S.net_link;U.uNetB.value.x=Math.pow(W/300,.45);slide.visible=!!pic;m1=NETSAY.from(inn,mt);plates.a=a*S.net_link;plates.dt=h;NETSAY.show(plates);
 },
 });
 };
 make.prep=prep;return make;
})();
const netSmallSet=(K,o)=>{const g=netSmallSet.bits(K,o);let r;do r=g.next();while(!r.done);return r.value;};
netSmallSet.bits=function*(K,o){
 const{THREE}=K,set=K.newSet(o.name||'net_small'),L=(o.TRIP||TRIP).level(set,o.world),D=NETDATA.small[o.net],n=D.nodes.length,G=NETMAP.graph(n,D.links.map(l=>l[0]),D.links.map(l=>l[1])),U=NETKIT.uni(),rnd=NETKIT.dice(11),pos=new Float32Array(3*n),V=i=>[pos[3*i],pos[3*i+1],pos[3*i+2]],half=o.net==='heart'||o.net==='arm',round=o.net==='gate',gene=o.net==='gene',BALL=gene? .030:.024,E=o.eye||D.eye||[[1,0,0],[0,1,0]];
 D.nodes.forEach((q,i)=>{const p=o.bend?o.bend(q[3],q[4],q[5]):[q[3],q[4],q[5]];pos.set(o.draw?o.draw(p):p,3*i);});
 const dot=(p,e)=>p[0]*e[0]+p[1]*e[1]+p[2]*e[2],ends=[0,1].map(c=>{const v=D.nodes.map((_,i)=>dot(V(i),E[c]));return[Math.min(...v),Math.max(...v)];}),mid3=o.mid||[0,1,2].map(c=>{let a=1e9,b=-1e9;for(let i=0;i<n;i++){a=Math.min(a,pos[3*i+c]);b=Math.max(b,pos[3*i+c]);}return(a+b)/2;}),HW=(ends[0][1]-ends[0][0])/2,HH=(ends[1][1]-ends[1][0])/2,far=Math.max(HW,HH),one=far/24;
 const uPull={value:0},uFront={value:o.front||0},uWave={value:new THREE.Vector2(-9,0)},tint=i=>FX.lin(NETMAP.ROOMS[o.net][D.nodes[i][7]]),PLAIN=NETMAP.PLAIN[o.net],PATH=NETMAP.PATH[o.net],find=c=>D.nodes.findIndex(q=>q[0]===c),TOLD=(PATH?[...PATH.who,...Object.keys(PLAIN).filter(c=>!PATH.who.includes(c))]:Object.keys(PLAIN)).map(find),told=new Set(TOLD),near=new Set([...TOLD,...(NETMAP.KIN[o.net]||[]).map(find)]),WAY=PATH?PATH.who.map(find):[],stepOf=(a,b)=>{for(let k=1;k<WAY.length;k++)if((WAY[k-1]===a&&WAY[k]===b)||(WAY[k-1]===b&&WAY[k]===a))return k;return 0;},BAND=o.bands||[],when=p=>.02+.5*Math.min(1,Math.hypot(p[0]-mid3[0],p[1]-mid3[1])/far),size=i=>one*(o.fat||1)*(told.has(i)?1.55:near.has(i)?1.05:.60),uMain={value:new THREE.Vector4(0,0,0,0)},uRest={value:1},uSize={value:1},more={uPull,uFront,uMain,uWave,uRest,uSize},HEAD='uniform float uPull, uFront, uRest, uSize; uniform vec4 uMain; uniform vec2 uWave;',ride=o.ride&&{head:o.ride.head||'',uniforms:o.ride.uniforms,depth:o.ride.depth||''};
 FX.of(set).fog(4.5,.03);
 if(!D.hand){const gap=o.fill? .38*far:.135*Math.pow(10,NETMAP.bestOf(o.net,'',0)-.30)*1e9,s0=half? .25:1,q=TOLD.map(i=>[dot(V(i),E[0]),dot(V(i),E[1])]),q0=q.map(p=>p.slice());
 for(let go=0;go<80;go++){let any=false;for(let a=0;a<q.length;a++)for(let b=0;b<a;b++){let x=q[a][0]-q[b][0],y=q[a][1]-q[b][1],r=Math.hypot(x,y);if(r>=gap)continue;any=true;if(r<1e-3*gap){x=((a%2)-.5)*gap;y=.3*gap;r=Math.hypot(x,y);}const f=.5*(gap-Math.min(r,gap*.999))/r*.6;q[a][0]+=x*f*s0;q[b][0]-=x*f*s0;q[a][1]+=y*f;q[b][1]-=y*f;}if(!any)break;}
 TOLD.forEach((i,k)=>{for(let c=0;c<3;c++)pos[3*i+c]+=(q[k][0]-q0[k][0])*E[0][c]+(q[k][1]-q0[k][1])*E[1][c];});}
 const pe=NETKIT.pearls(set,n,U,{ride,uniforms:more,head:HEAD,clump:1,key:1,shine:.45,lit:.55,move:'P.x += iAux.z * uPull; { float ch = iAux.y * uNet.w, main = uMain.w * step(distance(iPos.xyz, uMain.xyz), 1e-2); more = mix(uRest, 1.0, max(iAux.w, ch)); r *= uSize * mix(1.0, 1.75, ch * (1.0 - iAux.w)) * (1.0 + 0.30 * main); col = mix(col, vec3(1.0, 0.97, 0.88), 0.55 * main); lit = max(lit, main); }',last:'D += F * (uFront * length(W[0].xyz));'});for(let i=0;i<n;i++)NETKIT.pearl(pe,i,V(i),size(i),tint(i),near.has(i)? .60:.15,when(V(i)),255*D.nodes[i][6],near.has(i)?255:0);
 yield true;
 const LINK=D.links.map((l,i)=>{const st=stepOf(l[0],l[1]);return st&&WAY[st-1]!==l[0]?[l[1],l[0],st,i]:[l[0],l[1],st,i];});for(let k=1;k<WAY.length;k++)if(!LINK.some(l=>l[2]===k))LINK.push([WAY[k-1],WAY[k],k,-1]);
 LINK.forEach(l=>{l[4]=l[2]||((!PATH||o.whole)&&near.has(l[0])&&near.has(l[1]))?1:0;});LINK.sort((a,b)=>a[4]-b[4]);
 const th=NETKIT.silk(set,LINK.length,U,{sub:14,mid:true,dash:9,ride,base:.50,sheen:.7,lit:.9,uniforms:more,head:HEAD,move:'A = iA.xyz; B = iB.xyz; A.x += iMid.x * uPull; B.x += iMid.y * uPull; col = mix(iOa.xyz, iOb.xyz, k); { float ch = uNet.w * iSee; more = mix(uRest * (iMid.w > 0.002 && iMid.w < 0.02 ? 0.0 : 1.0), 1.0, max(iMid.w, ch)); float w9 = mix(1.0, 1.9, ch * (1.0 - iMid.w)); wa *= w9; wb *= w9; light = min(1.0, light + 0.45 * ch); float st = iMid.z * 16.0, wq = st - 1.0 + k - uWave.x, wv = st > 0.5 ? uWave.y * exp(-9.0 * wq * wq) : 0.0; light += 1.4 * wv; col = mix(col, vec3(1.0), 0.75 * wv); wa *= 1.0 + 0.5 * wv; wb *= 1.0 + 0.5 * wv; }',last:'D = P + V * (uFront * sc);'});
 const LEAN=LINK.map(l=>(rnd()-.5)*(l[4]? .3:.7)),string=k=>{
 const[a,b,,,bold]=LINK[k],p=V(a),q=V(b),d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],s=Math.hypot(...d)||1,t=d.map(v=>v/s);let up=gene?[0,1,.3]:[0,0,1];if(round){const x=p[0]+q[0],z=p[2]+q[2]+30,r=Math.hypot(x,z)||1;up=[x/r,0,z/r];}
 const e=up[0]*t[0]+up[1]*t[1]+up[2]*t[2];up=up.map((v,i)=>v-t[i]*e);const ul=Math.hypot(...up)||1;up=up.map(v=>v/ul);const x=[t[1]*up[2]-t[2]*up[1],t[2]*up[0]-t[0]*up[2],t[0]*up[1]-t[1]*up[0]],y=LEAN[k],z=(bold? .5:1.05)/(1+.8*s/far),T=f=>[0,1,2].map(i=>t[i]+f*(up[i]*z+x[i]*y)),j=4*k,E=th.at;E.iA.set(p,j);E.iB.set(q,j);E.iTa.set(T(1),j);E.iTb.set(T(-1),j);
 };
 yield true;LINK.forEach(([a,b,st,by,bold],k)=>{
 const p=V(a),q=V(b),ca=tint(a).map(v=>v*.9),cb=tint(b).map(v=>v*.9),j=4*k,E=th.at,w=one*(bold?(st? .62:.36):o.fine||.11);string(k);E.iA[j+3]=E.iB[j+3]=w;E.iOa.set([...ca,0],j);E.iOb.set([...cb,0],j);E.iCol.set([255,255,255,NETKIT.b8(bold?(st? .62:.85):o.fine? .55:.30)],j);E.iAux.set([0,255,255*Math.min(.6,when([(p[0]+q[0])/2,(p[1]+q[1])/2])),by<0?255:0],j);E.iSee[k]=255;E.iMid.set([255*D.nodes[a][6],255*D.nodes[b][6],Math.round(255*st/16),bold?255:told.has(a)||told.has(b)||o.all?0:2],j);
 });
 const glow=BAND.length?netBands(THREE,BAND):null,inn=new THREE.Group(),dna=gene?netDna(set,{ride,uniforms:more,head:HEAD,last:'D = P + V * (uFront * sc);'}):null;if(glow)inn.add(glow);if(dna)inn.add(dna);inn.add(th,pe);L.g.add(inn);yield true;
 const MOST=12,sm=v=>(v<=0?0:v>=1?1:v*v*(3-2*v));let was=null,kept=0,wave=0,first=-1,NOW=TOLD,m=null,mine=null;const mat=new THREE.Matrix4(),FREE=[0,0];
 const lit=new Float32Array(MOST).fill(1),plates={key:o.net,mode:'near',get fall(){return TRIP.view.xr?o.fall:undefined;},get big(){return TRIP.view.xr?o.big||1:1;},n:0,all:n,a:0,dt:0,
 name:i=>{const c=D.nodes[NOW[i]][0],w=PLAIN[c];return first>=0?NETMAP.named(o.net,c):WAY.length&&i<WAY.length?`${i+1}  ${w[0]}`:w[0];},what:i=>{const w=PLAIN[D.nodes[NOW[i]][0]];const own=D.nodes[NOW[i]][8];return first<0?w[1]:i?'':own?`holds on to ${NETMAP.nf(own)} of ours`:w?w[1]:'';},
 col:i=>tint(NOW[i]),lit:i=>lit[i],at(i,to){const k=i<NOW.length?NOW[i]:i-NOW.length,e=m.elements,x=pos[3*k]+D.nodes[k][6]*uPull.value,y=pos[3*k+1],z=pos[3*k+2];to[0]=e[0]*x+e[4]*y+e[8]*z+e[12];to[1]=e[1]*x+e[5]*y+e[9]*z+e[13];to[2]=e[2]*x+e[6]*y+e[10]*z+e[14];to[3]=size(k)*uSize.value*m.size;}};
 let few=false;const FULL=NETMAP.NETS[o.net].best-.30;
 const NEAR=D.close,P0=NEAR&&pos.slice(),P1=NEAR&&Float32Array.from(NEAR.at.flat());let slid=0;
 function glide(lw){
 if(!NEAR)return;const k=sm((NEAR.lw[0]-lw)/(NEAR.lw[0]-NEAR.lw[1]));if(k===slid||(k>0&&k<1&&Math.abs(k-slid)<.002))return;slid=k;
 for(let i=0;i<3*n;i++)pos[i]=P0[i]+(P1[i]-P0[i])*k;for(let i=0;i<n;i++)for(let c=0;c<3;c++)pe.at.iPos[4*i+c]=pos[3*i+c];for(let i=0;i<LINK.length;i++)string(i);pe.sent('iPos');th.sent('iA','iB','iTa','iTb');if(first>=0)uMain.value.set(...V(first),1);
 }
 function fitted(m1,F){
 const e=m1.elements,D1=NETKIT.seat();let k=1;
 for(let go=0;go<4;go++){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<n;i++){const x=mid3[0]+(pos[3*i]-mid3[0])*k,y=mid3[1]+(pos[3*i+1]-mid3[1])*k,z=mid3[2]+(pos[3*i+2]-mid3[2])*k,f=D1/Math.max(.4,D1-(e[2]*x+e[6]*y+e[10]*z+e[14])),a=f*(e[0]*x+e[4]*y+e[8]*z+e[12]),b=f*(e[1]*x+e[5]*y+e[9]*z+e[13]);x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);}k=Math.max(o.fill[0],Math.min(o.fill[1],k*Math.min(2*F[0]/(x1-x0),2*F[1]/(y1-y0))));}
 return k;
 }
 const hold={k:1,x:0,y:0,on:false},home=new THREE.Vector3();
 function held(h){
 inn.scale.setScalar(1);inn.position.copy(o.home?home.copy(o.home()):home.set(0,0,0));const m1=NETSAY.from(inn,mat);
 const B=NETSAY.room(),e=m1.elements,D1=NETKIT.seat(),c=[0,0,0];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const i of NOW){const p=V(i),f=D1/Math.max(.4,D1-(e[2]*p[0]+e[6]*p[1]+e[10]*p[2]+e[14])),a=f*(e[0]*p[0]+e[4]*p[1]+e[8]*p[2]+e[12]),b=f*(e[1]*p[0]+e[5]*p[1]+e[9]*p[2]+e[13]);x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);for(let j=0;j<3;j++)c[j]+=p[j]/NOW.length;}
 const[px,py,least=.8]=o.hold,by9=NETSAY.lean,gx=Math.max(-1.1,Math.min(1.1,by9[0]+(B[0]+B[2]-x0-x1)/2))-by9[0],gy=Math.max(-.6,Math.min(.95,by9[1]+(B[1]+B[3]-y0-y1)/2))-by9[1];x0+=gx;x1+=gx;y0+=gy;y1+=gy;const k=Math.max(least,Math.min(1,(B[2]-B[0]-2*px)/Math.max(1e-3,x1-x0),(B[3]-B[1]-2*py)/Math.max(1e-3,y1-y0))),at=(lo,hi,q0,q1)=>{const m0=(q0+q1)/2,w=k*(q1-q0)/2;return Math.max(Math.min(m0,hi-w),Math.min((lo+hi)/2,lo+w))-m0;},x=at(B[0]+px,B[2]-px,x0,x1),y=at(B[1]+py,B[3]-py,y0,y1),q=hold.on?1-Math.exp(-h/.12):1,s2=m1.size*m1.size;hold.on=true;hold.k+=(k-hold.k)*q;hold.x+=(x-hold.x)*q;hold.y+=(y-hold.y)*q;
 inn.scale.setScalar(hold.k);inn.position.set(...[0,1,2].map(j=>c[j]*(1-hold.k)+(e[4*j]*hold.x+e[4*j+1]*hold.y)/s2)).applyQuaternion(inn.quaternion).add(home);return hold.k;
 }
 function choose(sel){
 if(sel===was)return;was=sel;const i=sel.startsWith(o.net+':')?find(sel.slice(o.net.length+1)):-1,w=U.uNet.value.w;first=i;uMain.value.w=0;uWave.value.y=0;kept=i>=0?1:0;mine=null;NOW=TOLD;
 if(i>=0){mine=new Set([i]);uMain.value.set(...V(i),1);for(let k=G.off[i];k<G.off[i+1];k++)mine.add(G.to[k]);const by=k=>(told.has(k)?1000:0)+G.deg[k];NOW=[i,...[...mine].filter(k=>k!==i).sort((a,b)=>by(b)-by(a))].slice(0,MOST);NETKIT.choose(U,pe,th,k=>mine.has(k),k=>LINK[k][3]>=0&&(LINK[k][0]===i||LINK[k][1]===i));U.uNet.value.w=w;}
 plates.key=o.net+'|'+(i>=0?sel:'');plates.n=NOW.length;plates.all=NOW.length+n;lit.fill(1);
 }
 return Object.assign(set,{
 params:{['net_'+o.net]:0,net_node:0,net_link:0,net_sel:'',net_xr:0},U,pos,n,pe,th,G,told:TOLD,trip:o.TRIP,world0:o.world,nameOf:i=>o.net+':'+D.nodes[i][0],plateOf:i=>(NOW[i]===undefined?'':o.net+':'+D.nodes[NOW[i]][0]),
 seen(){if(!half)return pos;const p=this.now||(this.now=new Float32Array(3*n));p.set(pos);for(let i=0;i<n;i++)p[3*i]+=D.nodes[i][6]*uPull.value;return p;},
 update(S,t,dt){
 const a=S['net_'+o.net]||0;if(!L.put(S)||a<=0){L.g.visible=false;hold.on=false;return;}FX.of(set).uMelt.value=sm(a/.12);choose(S.net_sel||'');glide(L.lw);if(o.pull)uPull.value=o.pull(t,L.lw);
 const u=U.uNet.value,h=Math.min(.1,dt||.016),way=WAY.length>0&&first<0;const node=S.net_node*sm(a/.5),link=S.net_link*sm((a-.2)/.6),said=sm((a-.3)/.35);u.x=node;u.y=link;u.z=.10;if(dna)dna.uNet.value.set(1,Math.min(1,1.3*node),1,0);uRest.value=first<0?o.rest||.30:.10;u.w+=Math.max(-h/.3,Math.min(h/.3,kept-u.w));if(glow)glow.show(a*Math.min(1,2*node)*.9,uPull.value);
 if(WAY.length){wave=link<.98||!way?-1:(wave+h/.8)%(WAY.length+2.5);uWave.value.set(wave,way?1:0);if(way){const r=Math.round(wave),f=r>=0&&r<WAY.length?Math.exp(-9*(wave-r)**2):0;if(f>.02)uMain.value.set(...V(WAY[r]),.7*f);else uMain.value.w=0;for(let i=0;i<WAY.length;i++)lit[i]=.55+.45*Math.exp(-3*(wave-i)**2);}}
 const W=Math.pow(10,L.lw)/(o.world.unit||1e-9),F=o.fill&&NETSAY.free(FREE),still=o.hold&&!TRIP.view.xr,k=F?fitted(NETSAY.from(L.g,mat),F):still?held(h):1;if(!still&&(hold.on||inn.scale.x!==k)){hold.on=false;inn.scale.setScalar(k);inn.position.set(mid3[0]*(1-k),mid3[1]*(1-k),mid3[2]*(1-k));}
 U.uNetB.value.x=uSize.value=BALL*W/(k*one);
 const far9=TRIP.view.xr&&way&&NOW.length>WAY.length&&L.lw>FULL+(few? .26:.28);if(far9!==few||plates.n!==(far9?WAY.length:NOW.length)){few=far9;plates.n=few?WAY.length:NOW.length;plates.key=o.net+'|'+(first>=0?was:few?'-':'');}
 m=NETSAY.from(inn,mat);plates.a=said*Math.min(1,link*1.4);plates.dt=h;if(plates.a>.004)NETSAY.show(plates);
 },
 });
};
function netDna(set,o){
 const X=[[-61,-51.2],[-47.8,31]],TURN=3.4,S=TURN/9,L=[],at=(x,w)=>{const a=6.2832*x/TURN+w;return[x,.92*Math.cos(a),.92*Math.sin(a)];},U=NETKIT.uni();
 for(const[a,b]of X){for(const w of[0,2.5])for(let x=a;x<b-S/2;x+=S){const p=at(x,w),q=at(x+S,w),z=(p[2]+q[2])/2;L.push({z,pts:[p,q],w:[.36,.36],col:z<0?'#a97b4c':'#ffe0ae',light:z<0? .10:.60,when:0,seed:0});}for(let x=a+.2;x<b;x+=TURN/5){const p=at(x,0),q=at(x,2.5);L.push({z:0,pts:[p,q],w:[.17,.17],col:'#d8c4ff',light:.35,when:0,seed:0});}}
 for(let k=0;k<3;k++)L.push({z:0,pts:[[-50.5+k*.95,0,0],[-50.1+k*.95,0,0]],w:[.30,.30],col:'#ffe0ae',light:.5,when:0,seed:0});
 L.sort((a,b)=>a.z-b.z);const e=NETKIT.silk(set,L.length,U,Object.assign({sheen:.5,base:.45,lit:.8,order:45.5},o));let k=0;for(const q of L)k=NETKIT.lay(e,k,q);e.uNet=U.uNet;e.name='net-dna';return e;
}
function netBands(THREE,L){
 const P=[],C=[],M=[],I=[],E=[0,.28,.72,1],F=[0,1,1,0],g=new THREE.BufferGeometry();
 for(const b of L){const c=FX.lin(b.col),o=P.length/3;for(let y=0;y<4;y++)for(let x=0;x<4;x++){P.push(b.x[0]+(b.x[1]-b.x[0])*E[x],b.y[0]+(b.y[1]-b.y[0])*E[y],b.z||0);C.push(...c,b.a*F[x]*F[y]);M.push(b.m||0);}for(let y=0;y<3;y++)for(let x=0;x<3;x++){const k=o+4*y+x;I.push(k,k+1,k+5,k,k+5,k+4);}}
 const p0=Float32Array.from(P);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,4));g.setIndex(I);
 const m=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide}),e=new THREE.Mesh(g,m);e.name='net-bands';e.renderOrder=45;e.frustumCulled=false;let was=0;
 e.show=(a,pull)=>{e.visible=a>.01;m.opacity=a;if(Math.abs(pull-was)<.5)return;was=pull;const q=g.attributes.position;for(let i=0;i<M.length;i++)if(M[i])q.array[3*i]=p0[3*i]+pull;q.needsUpdate=true;};
 return e;
}
const NETCARD=(()=>{
 const nf=NETMAP.nf,many=(n,a,b)=>`${nf(n)} ${n===1?a:b}`,upper=s=>s.charAt(0).toUpperCase()+s.slice(1),HANG={map:'net_map',cells:'net_cells',unit:'net_unit',touch:'net_touch',ending:'net_end',regions:'net_regions',beat:'net_beat',seam:'net_seam',skin:'net_skin',flu:'net_flu'};
 const READY=new Set(),net=()=>{let best='',most=.5;for(const k in NETMAP.NETS){const a=NETSHOW.now['net_'+k];if(a>=most){most=a;best=k;}}if(best&&!READY.has(best)){if(FACTS[best]&&!FACTS[best]())return'';READY.add(best);}return best;};
 const setOf=k=>{if(k==='body')return GL.sets.net_body;if(k==='limb')return GL.sets.net_limb;const w=WINGS.on.get(WINGS.PLACE[NETSHOW.at.at]);return w&&w.up[HANG[k]||'net_small'];};
 const B=NETDATA.body,who=o=>B.names[B.organs.indexOf(o)]||o,low=s=>s.charAt(0).toLowerCase()+s.slice(1),of=o=>B.links.filter(l=>B.organs[l[0]]===o||B.organs[l[1]]===o).map(l=>[B.organs[l[0]]===o?B.organs[l[1]]:B.organs[l[0]],l[2]]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
 const list=L=>(L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1]);
 const globe=()=>{const w=WINGS.on.get('globe');return w&&w.W;};
 const town=()=>{const w=WINGS.on.get('vienna');return w&&w.W&&w.W.lines.net?w.W.lines:null;};
 const FACTS={
 city:()=>{const w=town();return w&&Object.assign({tints:w.tints},w.net.facts());},
 body:()=>{const L=[...B.links].sort((a,b)=>b[2]-a[2]),of2=l=>[low(B.names[l[0]]),low(B.names[l[1]])];return{scans:B.scans,people:B.people,healthy:B.healthy,cancer:B.cancer,male:B.male,p:B.p,organs:B.organs.length,links:B.links.length,less:B.links.filter(l=>l[2]<0).length,bold:B.links.filter(l=>Math.abs(l[2])>=NETMAP.STRONG).length,most:of2(L[0]),least:of2(L[L.length-1])};},
 organ:()=>({name:o=>upper(who(o)),low:o=>low(who(o)),of,links:B.links.length,say:o=>{const L=of(o),a=L.filter(l=>l[1]>0).map(l=>low(who(l[0]))),b=L.filter(l=>l[1]<0).map(l=>low(who(l[0])));return[...(a.length?[[true,`more here, more there: ${list(a)}`]]:[]),...(b.length?[[false,`more here, less there: ${list(b)}`]]:[])];}}),
 cells:()=>{const C=NETDATA.cells;let r=0;for(let i=0;i<C.links.length;i+=3)r=Math.max(r,Math.hypot(C.pts[2*C.links[i]]-C.pts[2*C.links[i+1]],C.pts[2*C.links[i]+1]-C.pts[2*C.links[i+1]+1]));return{cells:C.pts.length/2,links:C.links.length/3,side:C.tile,reach:Math.ceil(r)};},
 routes:()=>{const w=globe();return w&&w.net.facts();},vienna:()=>{const w=globe();return w&&w.net.facts();},
 map:()=>{const s=setOf('map')||{};return Object.assign(NETPROT.facts(),{way:NETMAP.WAY.who.length,others:Math.max(0,(s.lines||0)-NETMAP.WAY.who.length+1)});},
 limb:()=>{const N=NETDATA.limb.nodes,nerves=N.filter(q=>q[3]==='nerve').length;return{nerves,muscles:N.length-nerves};},
 unit:()=>(setOf('unit')||{}).facts,touch:()=>(setOf('touch')||{}).facts,beat:()=>(setOf('beat')||{}).facts,regions:()=>(setOf('regions')||{}).facts,
 };
 for(const k of['gate','gene','synapse','ending','arm','heart','seam','skin','flu'])FACTS[k]=()=>({[k]:{nodes:NETDATA.small[k].nodes.length,links:NETDATA.small[k].links.length,ours:NETDATA.small[k].ours}});
 function node(sel){
 const[k,v]=sel.split(':');if(!v)return null;
 if(k==='map'){const i=NETPROT.find(v);if(i<0)return null;const c=NETPROT.card(i),w=NETMAP.WAY.who.find(q=>q[0]===v);return{name:w&&w[3]!==v?`${upper(w[3])} (${v})`:c.name,tag:upper(c.address),lines:[...(w?[w[2]]:[]),`Its main address: ${low(c.address)}.${c.also.length?` Also seen: ${list(c.also.slice(0,3).map(low))}.`:''}`,`Known to meet ${nf(c.links)} other protein${c.links===1?'':'s'}${c.self?', and its own kind':''}.${(setOf('map')||{}).most<c.links?` ${nf(setOf('map').most)} of them are drawn.`:''}`,...(c.held?['It has been caught with the flu\'s own proteins.']:[])],more:c.partners.map(p=>['map:'+p,p]),all:c.links,source:'Links: Menche and others, Science 2015. Addresses: Human Protein Atlas.'};}
 if(k==='cell'){const s=setOf('cells'),i=+v;if(!s||!(i<s.n))return null;const d=s.G.deg[i];return{name:'One liver cell',tag:'',lines:[d?`${nf(d)} other cell${d===1?' lies':'s lie'} near enough to be joined to it.`:'No other cell lies near enough to be joined to it.'],more:[],all:d,source:'HistoPLUS, CC BY 4.0.'};}
 if(k==='air'&&v.includes('-')){const w=globe(),P=w&&w.net.between(sel);if(!w)return null;const[a,b]=v.split('-').map(c=>w.net.name(w.net.find(c)));if(!a[0]||!b[0])return null;const by=P?P.slice(1,-1).map(i=>w.net.name(i)[1]):[];
 return{name:`${a[1]} to ${b[1]}`,tag:'',lines:[!P?'There is no way between them on this map.':by.length?`${by.length===1?'One change':nf(by.length)+' changes'}, in ${list(by)}.`:'There is a direct flight.'],more:(P||[]).map(i=>{const n=w.net.name(i);return['air:'+n[0],n[1]];}),all:0,source:'OpenFlights, 2014, ODbL.'};}
 if(k==='air'){const w=globe(),i=w?w.net.find(v):-1;if(i<0)return null;const[code,city,land,d]=w.net.name(i);return{name:`${city} (${code})`,tag:'',lines:[`${land}. Direct flights to ${nf(d)} other airport${d===1?'':'s'}.`],more:w.net.mates(i).slice(0,12).map(j=>{const n=w.net.name(j);return['air:'+n[0],n[1]];}),all:d,source:'OpenFlights, 2014, ODbL.'};}
 if(k==='city'){const w=town(),N=w&&w.net,s=N?N.names.indexOf(v):-1;if(s<0)return null;const Y=w.wayOf(s),of=N.of[s].map(l=>N.lines[l]),U=of.filter(l=>l.under).map(l=>l.name),M=of.filter(l=>!l.under).map(l=>l.name),say=l=>(N.lines[l.line].under?`the ${N.lines[l.line].name}`:`tram ${N.lines[l.line].name}`);
 return{name:v,tag:'',lines:[Y.stops?`${upper(list(Y.legs.map((l,i)=>(i?`then ${say(l)} from ${N.names[l.from]}`:say(l)))))}: ${nf(Y.stops)} stop${Y.stops===1?'':'s'}, ${Y.changes?`${nf(Y.changes)} change${Y.changes===1?'':'s'}`:'no change'}. Then a walk through the park to our hall.`:'Our own station. From here it is a walk through the park to our hall.'],fact:[U.length?U.join(', '):'',M.length?`tram${M.length===1?'':'s'} ${M.join(', ')}`:''].filter(Boolean).join('; '),more:[],all:0,source:'The way with the fewest changes, and of those the one with the fewest stops: worked out here, on the network.\nWiener Linien, CC BY 4.0. Data source: City of Vienna, data.wien.gv.at.'};}
 if(k==='touch'){const s=setOf('touch'),i=+v;if(!s||!(i<s.n))return null;return{name:'One touch point',tag:'',lines:[`Another cell touches this one here. Which cell it comes from is not known.`,`Along the branches it is ${nf(s.far[i])} thousandths of a millimetre to the cell's body.`],more:[],all:0,source:'H01, Shapson-Coe and others, Science 2024, CC BY 4.0.'};}
 if(k==='regions'){const s=setOf('regions'),i=+v;if(!s||!(i<s.n))return null;const R=NETMAP.REGIONS,name=j=>R.say(s.names[j],s.side[j])[0],L=s.mates(i);return{name:name(i),tag:'',lines:[R.say(s.names[i],s.side[i])[1]],fact:[many(L.length,'bundle','bundles'),R.half(s.side[i])].filter(Boolean).join(', '),more:L.map(j=>['regions:'+j,s.told(j,i)]),all:L.length,source:R.source};}
 if(k==='body'){const L=of(v);if(!L.length)return null;return{name:upper(who(v)),tag:'',lines:NETMAP.card('organ',FACTS.organ(),{organ:v}).lines,keys:NETMAP.card('organ',FACTS.organ(),{organ:v}).keys,more:L.map(l=>['body:'+l[0],upper(who(l[0]))]),all:L.length,source:'Geist and others, Med 2025, CC BY 4.0.'};}
 if(k==='limb'){
 const D=NETDATA.limb,name=c=>D.nodes.find(q=>q[0]===c),n=name(v);if(!n)return null;const mine=s=>D.links.filter(l=>l[2]===s&&(l[0]===v||l[1]===v)).map(l=>name(l[0]===v?l[1]:l[0])),up=mine(1),against=mine(-1),nerve=n[3]==='nerve';
 return{name:upper(n[1]),tag:'',lines:[n[2],nerve?`It drives the ${list(up.map(q=>q[1]))}.`:`The ${list(up.map(q=>q[1]))} drives it.`,...(against.length?[`It pulls against the ${list(against.map(q=>q[1]))}.`]:[])],more:[...up,...against].map(q=>['limb:'+q[0],q[3]==='nerve'?'its nerve':q[1]]),all:up.length+against.length,source:[...new Set([n[4],...D.links.filter(l=>l[0]===v||l[1]===v).flatMap(l=>l[3].split(', ').map(s=>(/^PubMed/.test(s)?s:'PubMed '+s)))])].join(', ')+' (StatPearls).'};
 }
 if(k==='beat'){const s=setOf('beat'),i=+v;if(!s||!(i<s.n))return null;const d=s.deg[i];return{name:'The beat starts here',tag:'',lines:[`${i?'This cell':'Our own cell'} is joined to ${nf(d)} other${d===1?'':'s'} here. The beat begins in it, and runs on through their joints.`],more:[],all:d,source:'The cells and their joints are drawn by us.'};}
 if(k==='unit'){const f=FACTS.unit();if(!f)return null;return{name:'One muscle fibre',tag:'',lines:['It pulls when its nerve cell fires, together with a couple of hundred others.'],more:[],all:0,source:'Gath and Stålberg, 1981.'};}
 const D=NETDATA.small&&NETDATA.small[k];if(!D)return null;const i=D.nodes.findIndex(n=>n[0]===v);if(i<0)return null;const Q=D.links.filter(l=>l[0]===i||l[1]===i),P=Q.map(l=>D.nodes[l[0]===i?l[1]:l[0]][0]),by=Q.some(l=>l[3])?[...new Set(Q.map(l=>l[3]||'Menche and others 2015'))]:[];
 const called=p=>NETMAP.named(k,p),cap=s=>(/^[a-z][a-z]/.test(s)?upper(s):s);
 return{name:cap(called(v)),tag:'',lines:[NETMAP.told(k,v,D.nodes[i][1]),P.length===1?'Joined to one of the others here.':P.length?`Joined to ${nf(P.length)} of the others here.`:'Joined to none of the others here.',...(D.nodes[i][8]?[`In the lab it was caught on ${nf(D.nodes[i][8])} of our own proteins.`]:[])],more:P.slice(0,12).map(p=>[k+':'+p,called(p)]),all:P.length,source:`${k==='flu'?'In short':'Its gene'}: ${v.replace(/^(alpha|beta)-/,'')}. Links: ${by.length?by.join(', '):'Menche and others, Science 2015'}. Place: ${D.nodes[i][2]}.${D.nodes[i][8]?' Ours: IntAct (CC BY 4.0).':''}`};
 }
 const fits=(sel,k)=>sel.split(':')[0]===(k==='cells'?'cell':k==='routes'||k==='vienna'?'air':k);
 const chosen=(sel,k)=>(sel&&fits(sel,k)&&node(sel))||null;
 function words(sel){
 const k=net();if(!k)return null;const n=chosen(sel,k);if(n)return{title:n.name,text:n.lines.join(' '),keys:n.keys,fact:n.fact||'',is:'',src:n.source};
 const f=FACTS[k]&&FACTS[k]();if(!f)return null;const c=NETMAP.card(k,f,{flu:sel==='flu',near:TRIP.view.lw<-3.2,deep:k==='flu'&&TRIP.view.lw<-7.2});return{title:c.title,text:c.lines.join(' '),keys:c.dots&&c.keys&&c.keys.length<2?[]:c.keys,dots:c.dots,fact:c.count,is:c.is,src:c.source};
 }
 function more(sel,go){
 const k=net();if(!k)return[];const n=chosen(sel,k),R=[];
 if(n){const xr=TRIP.view.xr,all=NETDATA.small[k]&&n.all<=12,L=n.more.slice(0,all&&!xr?12:9),six=xr&&L.length>6;
 if(L.length>1&&k!=='body'){if(n.all>L.length&&!(xr&&all))R.push({words:`${L.length} of the ${nf(n.all)}:`});R.push({n:L.some(q=>q[1].length>12)&&!six?2:3,h:six?84:74,items:L.map(([s,l])=>({id:'mate:'+s,label:l,act:()=>go(s)}))});}R.push({items:[{id:'mate:all',label:'The whole network',act:()=>go('')}]});return R;}
 const f=FACTS[k]&&FACTS[k]();if(!f)return R;
 if(k==='routes')R.push({items:[{id:'towers',label:'Airports as towers',on:sel==='air:^',act:()=>go(sel==='air:^'?'':'air:^')}]});
 if(k==='map'&&NETSHOW.at.at==='nose')R.push({items:[{id:'flu',label:'What the flu holds on to',on:sel==='flu',act:()=>go(sel==='flu'?'':'flu')}]});
 return R;
 }
 const _i=typeof THREE==='undefined'?null:new THREE.Matrix4(),_o=_i&&new THREE.Vector3(),_d=_i&&new THREE.Vector3();
 function hit(ray){
 const k=net();if(k==='routes'){const w=globe(),i=w?w.net.pick(ray):-1;return i>=0?{sel:w.net.next(X.sel,i),at:ray.at(3,new THREE.Vector3())}:null;}if(k==='vienna'){const w=globe(),i=w?w.via.pick(ray):-1;return i>=0?{sel:'air:'+w.net.name(i)[0],at:ray.at(3,new THREE.Vector3())}:null;}
 if(k==='city'){const w=town(),i=w?w.pick(ray):-1;return i>=0?{sel:'city:'+w.net.names[i],at:ray.at(3,new THREE.Vector3())}:null;}
 const s=k&&setOf(k);if(!s)return null;if(s.plateOf){const i=NETSAY.hit(ray),sel=i>=0?s.plateOf(i):'';if(sel)return{sel,at:ray.at(3,new THREE.Vector3())};}if(s.hit)return s.hit(ray);if(!s.pos)return null;const g=s.th.parent;g.updateWorldMatrix(true,false);_i.copy(g.matrixWorld).invert();_o.copy(ray.origin).applyMatrix4(_i);_d.copy(ray.direction).transformDirection(_i);
 const P=s.seen?s.seen():s.pos,i=NETMAP.pick([_o.x,_o.y,_o.z],[_d.x,_d.y,_d.z],P,P.length/3,s.near||.014,s.shown,s.balls);if(i<0)return null;
 return{sel:k==='map'?'map:'+NETPROT.name(i):k==='cells'?'cell:'+i:s.nameOf(i),at:new THREE.Vector3(P[3*i],P[3*i+1],P[3*i+2]).applyMatrix4(g.matrixWorld)};
 }
 const name=sel=>{const n=sel&&node(sel);return n?[n.name,n.all?`: joined to ${nf(n.all)}`:'']:null;};
 return{net,words,more,hit,name,node,facts:k=>FACTS[k]&&FACTS[k]()};
})();
SETS.net_body=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('net_body');if(late())yield;const L=TRIP.level(set,SETS.net_body.world);if(late())yield;const D=NETDATA.body;if(late())yield;const U=NETKIT.uni();if(late())yield;const N=8;if(late())yield;const fig={};if(late())yield;const no=D.organs.length;if(late())yield;const uOn={value:new Float32Array(D.links.length)};if(late())yield;const uLit={value:new Float32Array(no)};if(late())yield;const uGlow={value:new Float32Array(no)};if(late())yield;
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];if(late())yield;const len=a=>Math.hypot(a[0],a[1],a[2]);if(late())yield;const mm=p=>p.map(v=>v/1000);if(late())yield;
 const order=D.links.map((l,i)=>i).sort((a,b)=>Math.abs(D.links[b][2])-Math.abs(D.links[a][2]));if(late())yield;const rank=[];if(late())yield;yield*inTurn(order,function*(l,i){rank[l]=i/(order.length-1);});
 const uLook={value:new THREE.Vector2(0,0)};if(late())yield;const LK=SETS.net_body.look;if(late())yield;const bold=l=>Math.abs(D.links[l][2])>=NETMAP.STRONG;if(late())yield;
 const WIDE={thyroid:.03,lungs:.075,heart:.065,liver:.085,spleen:.045,pancreas:.035,kidneys:.045,adrenal:.02,intestine:.10,marrow:.045,muscle:.07};if(late())yield;const OWN={lungs:['lungs'],heart:['heart'],liver:['liver'],spleen:['spleen'],pancreas:['pancreas'],kidneys:['kidneys'],intestine:['gut','colon']};if(late())yield;const R=.0078;if(late())yield;
 for(const w of['w','m']){if(late())yield;
 const F=D[w],g=fig[w]=new THREE.Group(),at=D.organs.map(o=>mm(F.at[o])),th=NETKIT.silk(set,D.links.length*N,U,{...LK.silk,uniforms:{uOn,uLook}});
 let i=0;for(const k of order.slice().reverse()){if(late8())yield;
 const r=D.links[k][2],P=F.links[k].map(mm);P[0]=at[D.links[k][0]];P[P.length-1]=at[D.links[k][1]];const Q=NETKIT.through(P,N),long=Q.reduce((s,p,j)=>(j?s+len(sub(p,Q[j-1])):0),0),h=.0010+.0052*Math.abs(r);
 i=NETKIT.lay(th,i,{pts:Q,w:[h,h,h],col:FX.lin(r>0?NETMAP.WITH:NETMAP.AGAINST),light:.85,when:.60*rank[k],seed:r<0? .5+Math.min(31,Math.max(2,Math.round(long/.019)))/64:.2,mid:[k,0,0,0]});
 }
 const spots=D.organs.flatMap((o,k)=>(OWN[o]?[]:F.light[o].flatMap(p=>(o==='marrow'?[-2,-1,0,1,2].map(i=>({k,p:mm([p[0],p[1]+34*i,p[2]]),r:.024,l:135})):[{k,p:mm(p),r:WIDE[o],l:52}])))),gl=FX.glow(set,spots.length,{fall:2.2,light:1,order:28,uniforms:{uGlow,uNet:U.uNet},head:'uniform float uGlow['+no+']; uniform vec4 uNet;',move:'light *= uGlow[int(iPos.w)] * smoothstep(0.0, 1.0, uNet.x); r = fract(iPos.w) * 0.2;'});
 yield*inTurn(spots,function*(q,j){gl.at.iPos.set([...q.p,q.k+q.r/.2],4*j);gl.at.iCol.set([255,170,110,q.l],4*j);});gl.material.depthTest=false;
 const pe=NETKIT.pearls(set,no,U,{...LK.pearls,uniforms:{uLit,uLook}});yield*inTurn(D.organs,function*(o,k){NETKIT.pearl(pe,k,at[k],R,FX.lin('#fff0d8'),.7,.02+.2*k/no,k,0)});
 g.add(gl,th,pe);L.g.add(g);set[w]={th,gl,pe,at};
 {const c=[0,1,2].map(k=>(Math.min(...at.map(p=>p[k]))+Math.max(...at.map(p=>p[k])))/2),rr=Math.max(...at.map(p=>len(sub(p,c))))+.12,S1=new THREE.Sphere(new THREE.Vector3(...c),rr);g.traverse(e=>{if(e.isMesh){e.geometry.boundingSphere=S1;e.frustumCulled=true;}});}
 }if(late())yield;
 const id=o=>D.organs.indexOf(o);if(late())yield;const touch=(o,l)=>D.links[l][0]===o||D.links[l][1]===o;if(late())yield;const MATE=new Uint8Array(no*no);if(late())yield;for(const[a,b]of D.links){if(late())yield;MATE[a*no+b]=MATE[b*no+a]=1;}if(late())yield;let own=null;if(late())yield;
 const seenAt=(r,p,o)=>{const a=r.turn*Math.PI/180,s=Math.sin(a),c=Math.cos(a);o[0]=r.x+p[0]*c+p[2]*s;o[1]=r.y+p[1];o[2]=r.z-p[0]*s+p[2]*c;return NAMES.seen(o,o);};if(late())yield;const LINKOF=(a,b)=>D.links.find(l=>(l[0]===a&&l[1]===b)||(l[0]===b&&l[1]===a));if(late())yield;const ALL=D.organs.map((_,k)=>k);if(late())yield;const WITH=FX.lin(NETMAP.WITH);if(late())yield;const AGAINST=FX.lin(NETMAP.AGAINST);if(late())yield;const BALL=FX.lin('#fff0d8');if(late())yield;
 const _f=[0,0,0];if(late())yield;let solo=0;if(late())yield;let side='';if(late())yield;let NOW=ALL;if(late())yield;let one1=-1;if(late())yield;let hov1=false;if(late())yield;let who1='w';if(late())yield;let tallAt=0;if(late())yield;let tallIs=1;if(late())yield;const plates={key:'',n:0,all:0,a:0,dt:0,mode:'cols',name:i=>D.names[NOW[i]],what:i=>{if(one1<0||plates.side||plates.flank)return'';if(NOW[i]===one1)return hov1?'joined to '+(NOW.length-1):'more sugar here';const l=LINKOF(one1,NOW[i]);return l&&l[2]<0?'less there':'more there too';},col:i=>{const l=one1>=0&&NOW[i]!==one1&&LINKOF(one1,NOW[i]);return!l?BALL:l[2]<0?AGAINST:WITH;},
 at(i,to){const k=i<NOW.length?NOW[i]:i-NOW.length,w=who1;seenAt(ROOT[w],set[w].at[k],to);to[3]=R*U.uNetB.value.y/Math.pow(10,TRIP.own.lw);}};if(late())yield;
 const _h=[0,0,0];if(late())yield;function tall(w){const n=performance.now();if(n-tallAt<250)return tallIs;tallAt=n;const r=ROOT[w],E=GL.camera.projectionMatrix.elements[5]/NETKIT.seat();_h[0]=r.x;_h[1]=r.y+1.7;_h[2]=r.z;NAMES.seen(_h,_h);const y=_h[1];_h[0]=r.x;_h[1]=r.y;_h[2]=r.z;NAMES.seen(_h,_h);return(tallIs=(y-_h[1])*E/2);}
 const _g=[0,0,0];if(late())yield;const edgeOf=(w,x,y=1.1,j=0)=>{const r=ROOT[w],f=NETKIT.seat();_g[0]=r.x;_g[1]=r.y+y;_g[2]=r.z;NAMES.seen(_g,_g);return _g[j]*f/(f-_g[2])+x/Math.pow(10,TRIP.own.lw)*f/(f-_g[2]);};if(late())yield;
 function tell(i,W,a,dt){
 const V=TRIP.view,hall=!V.organ||V.lw>-.3,w=V.organ&&!hall?V.who||'w':BODY.near||(V.xr&&side)||X.who||'w',few=!V.xr&&hall&&tall(w)<.56;if(ROOT[w].on<=.01||a<=0||(i<0&&(V.xr?W>1:few)))return;const hov=i>=0&&X.sel!=='body:'+D.organs[i],key='body|'+w+i+hov+few+(V.xr&&!hall&&BODY.card!=='body'?'n':'');
 if(key!==plates.key){plates.key=key;plates.big=i<0?(hall? .84:!V.xr&&innerHeight<700?1.1:1.28):1.1;one1=i;hov1=hov;who1=w;NOW=i<0?ALL:[i,...ALL.filter(k=>MATE[i*no+k])];if(few)NOW=[i,...NOW.slice(1).sort((p,q)=>Math.abs(LINKOF(i,q)[2])-Math.abs(LINKOF(i,p)[2])).slice(0,3)];plates.n=NOW.length;plates.all=NOW.length+no;}plates.a=a;plates.dt=dt;plates.lone=hall||!!V.organ&&BODY.card!=='body';plates.mode=V.xr&&plates.lone&&!hall&&one1>=0?'near':'cols';
 plates.side=hall&&!V.xr?(w==='w'?1:-1):0;plates.edge=plates.side?edgeOf(w,w==='w'? .29:-.33):undefined;plates.flank=hall&&V.xr?(w==='w'?[edgeOf(w,-.19),edgeOf(w,.15),edgeOf('m',0,1.53,1)]:[edgeOf(w,-.15),edgeOf(w,.19),0]):null;plates.tight=one1<0||hall? .60:0;
 NETSAY.show(plates);
 }
 return Object.assign(set,{
 params:{net_body:0,net_node:0,net_link:0,net_sel:''},U,uOn,
 hit(ray){
 let best=null,least=1.15;for(const w of['w','m']){const g=fig[w];if(!g.visible)continue;g.updateWorldMatrix(true,false);const sc=g.matrixWorld.getMaxScaleOnAxis();D.organs.forEach((o,k)=>{[set[w].at[k],...D[w].light[o].map(mm)].forEach((p,i)=>{const v=new THREE.Vector3(...p).applyMatrix4(g.matrixWorld),d=Math.sqrt(ray.distanceSqToPoint(v))/(sc*(i?WIDE[o]:.024))+(i? .25:0);if(d<least){least=d;best={sel:'body:'+o,at:new THREE.Vector3(...set[w].at[k]).applyMatrix4(g.matrixWorld)};side=w;if(TRIP.view.lw>-.3)BODY.near=w;}});});}
 const q=NETSAY.hit(ray);if(q>=0&&NOW[q]!==undefined&&plates.a>.3)best={sel:'body:'+D.organs[NOW[q]],at:new THREE.Vector3(...set[who1].at[NOW[q]]).applyMatrix4(fig[who1].matrixWorld)};
 return best;
 },
 update(S,t,dt){
 const a=S.net_body||0;if(!L.put(S)||a<=0){L.g.visible=false;return;}
 const V=TRIP.view,sel=/^body:/.test(S.net_sel||'')?id(S.net_sel.slice(5)):-1,u=U.uNet.value,b=U.uNetB.value,W=Math.pow(10,V.lw+.30),soft=Math.min(1,(dt||.016)*9),one=sel;
 solo+=((typeof ownLinks==='function'&&sel>=0&&ownLinks()===S.net_sel?1:0)-solo)*soft;
 for(let l=0;l<D.links.length;l++)uOn.value[l]+=(a*(sel>=0||bold(l)?1:TRIP.view.xr? .46:.30)*(sel<0||touch(sel,l)?1:.07*(1-solo))-uOn.value[l])*soft;
 if(!own)own=D.organs.map(o=>OWN[o]&&OWN[o].map(q=>SETS.organs.keys().indexOf(q)).filter(q=>q>=0));
 for(let k=0;k<no;k++){const mate=one>=0&&MATE[one*no+k],lit=one<0||k===one||mate?a:.12*a*(1-solo);uLit.value[k]+=(lit-uLit.value[k])*soft;uGlow.value[k]+=((one<0?(OWN[D.organs[k]]?0:.42):k===one?1:mate? .5:0)*a-uGlow.value[k])*soft;if(own[k]&&SETS.organs.keep.value)for(let i=0;i<own[k].length;i++)SETS.organs.keep.value[own[k][i]]=uGlow.value[k];}
 u.x=S.net_node;u.y=S.net_link;b.x=Math.max(.45,Math.min(2.6,Math.pow(W/.8,.80)));b.y=Math.max(.5,Math.min(1.7,Math.pow(W/.8,.55)));
 {let d=9;for(const w of['w','m'])if(ROOT[w].on>.01)d=Math.min(d,1-seenAt(ROOT[w],set[w].at[1],_f)[2]/NETKIT.seat());const f=d>8?1:Math.max(1,d);b.x*=Math.min(3,Math.pow(f,1.6));b.y*=Math.min(2,f);plates.pale=f>1.3? .38:.65;}b.z=V.xr?1.35:1;b.w=1.15+.35*Math.min(1,W/1.6);
 tell(sel,W,a*Math.min(1,1.5*S.net_node),Math.min(.1,dt||.016));
 for(const w of['w','m']){const g=fig[w],r=ROOT[w];g.visible=r.on>.01;if(g.visible)figureAt(w,g);}
 },
 });
});
SETS.net_body.world={unit:1,at:[0,0,0],lw:[2.2,1.6,-2.4,-2.6]};
SETS.net_body.look={
 silk:{mid:true,sub:5,dash:4,sheen:.30,base:.5,lit:1.0,head:'uniform vec2 uLook; uniform float uOn['+NETDATA.body.links.length+'];',move:'more = uOn[int(iMid.x * 255.0 + 0.5)]; { float fz = mix(A.z, B.z, k); more *= mix(0.40, 1.0, smoothstep(-0.10, 0.06, fz)); col *= mix(0.62, 1.12, smoothstep(-0.05, 0.13, fz)); }',last:'D = P + V * ((0.16 * uLook.x + 0.05 * uLook.y) * sc);'},
 pearls:{key:.95,shine:.5,lit:.8,head:'uniform vec2 uLook; uniform float uLit['+NETDATA.body.organs.length+'];',move:'more = min(1.0, uLit[int(iAux.z * 255.0 + 0.5)]) * (1.0 - 0.2 * uLook.y); r *= uNetB.y;',last:'D += F * ((0.165 * uLook.x + 0.055 * uLook.y) * length(W[0].xyz) + 0.6 * r);'},
};
SETS.net_limb=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('net_limb');if(late())yield;const L=TRIP.level(set,SETS.net_limb.world);if(late())yield;const D=NETDATA.limb;if(late())yield;const U=NETKIT.uni();if(late())yield;const n=D.nodes.length;if(late())yield;const id=k=>D.nodes.findIndex(q=>q[0]===k);if(late())yield;const LK=SETS.net_body.look;if(late())yield;const uOn={value:new Float32Array(NETDATA.body.links.length)};if(late())yield;const uLit={value:new Float32Array(NETDATA.body.organs.length)};if(late())yield;const uLook={value:new THREE.Vector2(.62,0)};if(late())yield;const fig={};if(late())yield;const N=12;if(late())yield;const{BENDS,STRETCHES,NERVE,AGAINST}=NETMAP;if(late())yield;
 const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k);if(late())yield;const TINT={nerve:NERVE,bends:BENDS,stretches:STRETCHES};if(late())yield;const R=.0088;if(late())yield;
 const SPOT={mc:[.13,-.020,.020],ra:[.24,-.016,-.026],bi:[.52,.004,.036],br:[.80,.012,.022],bd:[1.0,.034,.016],tr:[.55,.026,-.034]};if(late())yield;
 for(const w of['w','m']){if(late())yield;
 const F=FITS[w].arm,thick=w==='w'?1:1.18,on=(s,x,z)=>{const a=F.shoulder,b=F.elbow;return[a[0]+(b[0]-a[0])*s-x*thick,a[1]+(b[1]-a[1])*s,a[2]+(b[2]-a[2])*s+z*thick];},at=D.nodes.map(q=>on(...SPOT[q[0]])),g=fig[w]=new THREE.Group();
 const to={bi:[on(.32,-.010,.028)],br:[on(.40,-.008,.016),on(.62,.002,.020)],tr:[on(.38,.004,-.034)],bd:[on(.44,.002,-.004),on(.66,.010,.010),on(.86,.022,.018)]},ends=[];
 const rows=D.links.map(([a,b,k])=>{const A=at[id(a)],B=at[id(b)];if(k>0)return{P:[A,...to[b],B],col:TINT[D.nodes[id(b)][3]],w:.0026,seed:.2,from:.10};const c=add(A,B).map(v=>v/2),o=on(.72,.066,.004);return{P:[A,c.map((v,i)=>v+(o[i]-v)*.45),B],col:AGAINST,w:.0020,seed:.5+11/64,from:.50};});
 const th=NETKIT.silk(set,2*rows.length*N,U,{...LK.silk,move:'{ float u = uOn[int(iMid.x * 255.0 + 0.5)]; more = smoothstep(0.0, 0.5, u); col *= mix(0.60, 1.0, smoothstep(0.5, 1.0, u)); }',sheen:.06,base:.8,lit:.12,uniforms:{uOn,uLook}});let i=0;
 yield*inTurn(rows,function*(r,l){const Q=NETKIT.through(r.P,N);for(const e of[1.5,1]){if(late8())yield;i=NETKIT.lay(th,i,{pts:Q,w:[r.w*e,r.w*e,r.w*e],col:FX.lin(e>1?'#ffffff':r.col),light:1,when:r.from+.02*l,seed:r.seed,mid:[l,0,0,0]});}if(D.links[l][2]>0)ends.push([Q[N],Q[N-2],r.col,l]);});
 const pe=NETKIT.pearls(set,n,U,{...LK.pearls,uniforms:{uLit,uLook}});yield*inTurn(D.nodes,function*(q,j){NETKIT.pearl(pe,j,at[j],R,FX.lin(TINT[q[3]]),.55,.05+.08*j,j,0)});
 g.add(th,pe);L.g.add(g);set[w]={th,pe,at,ends:ends.map(e=>[e[0],e[1],FX.lin(e[2]),e[3]])};
 }if(late())yield;
 const say=NETKIT.names(set,1,U,{cols:2,lines:2*D.links.length});if(late())yield;const _a=[0,0,0];if(late())yield;const _b=[0,0,0];if(late())yield;const lit=new Float32Array(n);if(late())yield;set.group.add(say);if(late())yield;say.say([['',[0,0,0],0,1,0]]);if(late())yield;
 const seenAt=(r,p,o)=>{const a=r.turn*Math.PI/180,s=Math.sin(a),c=Math.cos(a);o[0]=r.x+p[0]*c+p[2]*s;o[1]=r.y+p[1];o[2]=r.z-p[0]*s+p[2]*c;return NAMES.seen(o,o);};if(late())yield;
 let who='w';if(late())yield;const DOES=D.nodes.map(q=>(q[3]==='bends'?'bends the elbow':q[3]==='stretches'?'stretches it':D.links.some(l=>l[0]===q[0]&&l[2]>0&&D.nodes[id(l[1])][3]==='stretches')?'serves both sides':'serves two that bend'));if(late())yield;const plates={key:'limb',n,all:n,a:0,dt:0,name:i=>D.nodes[i][1],what:i=>DOES[i],col:i=>FX.lin(TINT[D.nodes[i][3]]),lit:i=>lit[i],at(i,to){seenAt(ROOT[who],set[who].at[i],to);to[3]=R*U.uNetB.value.y/Math.pow(10,TRIP.own.lw);}};if(late())yield;
 function tell(w,a,dt){
 const r=ROOT[w],k9=Math.pow(10,-TRIP.own.lw);who=w;set[w].ends.forEach(([p,q,col,l],i)=>{seenAt(r,p,_a);seenAt(r,q,_b);let x=_b[0]-_a[0],y=_b[1]-_a[1];const d=Math.hypot(x,y)||1,R1=1.15*R*U.uNetB.value.y*k9,h=1.35*R*U.uNetB.value.x*k9;x/=d;y/=d;const c=[_a[0]+x*R1,_a[1]+y*R1,_a[2]+R*k9];for(const s of[-1,1])say.line(2*i+(s>0),c,[c[0]+h*(.90*x-s*.43*y),c[1]+h*(.90*y+s*.43*x),c[2]],.0015*U.uNetB.value.x*k9,col,Math.min(1,uOn.value[l]));});say.none(2*set[w].ends.length);say.visible=true;say.sent('iPos','iTo','iCol');
 plates.key='limb'+w;plates.mode=TRIP.view.xr?'near':undefined;plates.a=a;plates.dt=dt;NETSAY.show(plates);
 }
 const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};if(late())yield;const turn=t=>{const p=t%6.4/6.4;return sm(p/.10)*(1-sm((p-.44)/.10));};if(late())yield;
 return Object.assign(set,{
 params:{net_limb:0,net_node:0,net_link:0,net_sel:''},U,facts:{nodes:D.nodes,links:D.links},
 hit(ray){let best=null,least=1;const w=TRIP.view.who||'w',g=fig[w];if(!g.visible)return null;g.updateWorldMatrix(true,false);const sc=g.matrixWorld.getMaxScaleOnAxis();set[w].at.forEach((p,i)=>{const v=new THREE.Vector3(...p).applyMatrix4(g.matrixWorld),d=Math.sqrt(ray.distanceSqToPoint(v))/(sc*.022);if(d<least){least=d;best={sel:'limb:'+D.nodes[i][0],at:v};}});return best;},
 plateOf:i=>'limb:'+D.nodes[i][0],
 update(S,t,dt){
 const a=S.net_limb||0;if(!L.put(S)||a<=0){L.g.visible=say.visible=false;return;}
 const V=TRIP.view,at1=V.who||'w',sel=/^limb:/.test(S.net_sel||'')?id(S.net_sel.slice(5)):-1,u=U.uNet.value,b=U.uNetB.value,W=Math.pow(10,V.lw+.30),f=turn(t),has=(l,k)=>id(D.links[l][0])===k||id(D.links[l][1])===k,side=k=>(D.nodes[k][3]==='stretches'?1-f:D.nodes[k][3]==='bends'?f:1);
 for(let k=0;k<n;k++){lit[k]=sel<0? .60+.40*side(k):k===sel||D.links.some((q,l)=>has(l,k)&&has(l,sel))?1:.15;uLit.value[k]=a*(.4+.6*lit[k]);}
 D.links.forEach((q,l)=>{uOn.value[l]=a*(sel<0?(q[2]>0? .62+.38*side(id(q[1])):.75):has(l,sel)?1:.10);});
 u.x=S.net_node;u.y=S.net_link;b.x=Math.max(.5,Math.min(1.6,Math.pow(W/.4,.6)));b.y=Math.max(.6,Math.min(1.5,Math.pow(W/.4,.4)));b.z=V.xr?1.35:1;b.w=1.25;
 say.uName.z=a;tell(at1,a*Math.min(1,1.5*S.net_node),Math.min(.1,dt||.016));for(const w of['w','m']){fig[w].visible=w===at1&&ROOT[w].on>.01;if(fig[w].visible)figureAt(w,fig[w]);}
 },
 });
});
SETS.net_limb.world={unit:1,at:[0,0,0],lw:[-.2,-.3,-1.35,-1.5]};
const TIMELINE={"v":1,"chapters":[{"key":"hall","name":"The hall","a":0,"b":7}],"start":{},"ev":[{"t":0,"on":"camera","what":"cam","set":"trip","view":"default"},{"t":0.3,"on":"panel","what":"line","line":"hall.title"},{"t":0.3,"on":"panel","what":"line","line":"hall.lede"},{"t":0.8,"on":"panel","what":"line","line":"hall.two"},{"t":1.8,"on":"panel","what":"line","line":"hall.go"},{"t":2,"on":"panel","what":"line","line":"hall.credits"}],"fp":"6128b9b3","narration":{"sync":[[0,0],[7.7,7]],"ends":{}}};
const TEXT={"langs":["en"],"strings":{"ch.hall":{"en":"The hall"},"hall.title":{"en":"Inside us"},"hall.lede":{"en":"A woman and a man, and everything inside them at its true size"},"hall.two":{"en":"Choose an organ and go in: five of them lead down to a single molecule. Or go out, to the whole Earth."},"hall.go":{"en":"Start"},"hall.credits":{"en":"Made from open data. The Sources button on every card says whose."},"ch.explore":{"en":"Explore"},"scene.trip":{"en":"Inside us"},"scene.trip.about":{"en":"From the living Earth to a molecule in a cell, in one picture."},"tab.body":{"en":"The way"},"x.who":{"en":"Whose body"},"x.who.w":{"en":"Hers"},"x.who.m":{"en":"His"},"x.of.w":{"en":"of the woman"},"x.of.m":{"en":"of the man"},"x.look":{"en":"Show them"},"x.look.closed":{"en":"Closed"},"x.look.open":{"en":"Opened"},"x.look.glass":{"en":"Glass"},"x.pace":{"en":"Speed"},"x.pace.calm":{"en":"Calm"},"x.pace.normal":{"en":"Normal"},"x.pace.quick":{"en":"Quick"},"organ.liver":{"en":"Liver"},"organ.nose":{"en":"Nose"},"organ.heart":{"en":"Heart"},"organ.muscle":{"en":"Arm muscle"},"organ.brain":{"en":"Brain"},"x.the.w":{"en":"Her {0}"},"x.the.m":{"en":"His {0}"},"x.net":{"en":"Network"},"x.net.is.routes":{"en":"Airline routes"},"x.net.is.vienna":{"en":"Airline routes"},"x.net.is.city":{"en":"Lines and stops"},"x.net.is.body":{"en":"Organ network"},"x.net.is.limb":{"en":"Nerves and muscles"},"x.net.is.cells":{"en":"Cell network"},"x.net.is.unit":{"en":"One nerve’s fibres"},"x.net.is.touch":{"en":"Touch points"},"x.net.is.regions":{"en":"Regions and bundles"},"x.net.is.map":{"en":"Protein network"},"x.net.is.gate":{"en":"Protein network"},"x.net.is.gene":{"en":"Protein network"},"x.net.is.synapse":{"en":"Protein network"},"x.net.is.ending":{"en":"Protein network"},"x.net.is.arm":{"en":"Protein network"},"x.net.is.heart":{"en":"Protein network"},"x.net.is.seam":{"en":"Protein network"},"x.net.is.skin":{"en":"Protein network"},"x.net.is.flu":{"en":"Protein network"},"x.net.is.beat":{"en":"Cell network"},"x.body.w":{"en":"Her body"},"x.body.m":{"en":"His body"},"x.choose.net":{"en":"Point at an organ for its links, or go in:"},"x.choose.tap":{"en":"Tap an organ for its links, or go in:"},"x.net.closer":{"en":"See it closer"},"x.net.all":{"en":"See all of it"},"x.net.whole":{"en":"The whole network"},"x.net.on":{"en":"On"},"x.net.off":{"en":"Off"},"x.net.not":{"en":"No network at this size. Try the hall, or any stop on the way in where this switch works."},"x.net.near":{"en":"Go to {0}"},"x.step":{"en":"Zoom"},"x.out":{"en":"Out"},"x.in":{"en":"In"},"x.again":{"en":"Start again"},"load.first":{"en":"The first time on this headset: about ten seconds"},"x.ready":{"en":"Getting ready"},"x.coming":{"en":"Coming: {0}"},"x.failed":{"en":"{0} could not be fetched"},"x.retry":{"en":"Try again"},"x.of":{"en":"{0}: {1} of {2}"},"x.wayin":{"en":"The way in"},"x.going":{"en":"On the way to"},"x.skip":{"en":"Jump there"},"x.stop":{"en":"Stop"},"x.back":{"en":"Back"},"x.choose":{"en":"Choose an organ, on a body or below"},"x.choose.w":{"en":"Her body: choose an organ"},"x.choose.m":{"en":"His body: choose an organ"},"x.more":{"en":"More organs"},"x.others":{"en":"Other organs"},"x.options":{"en":"Options"},"x.sources":{"en":"Sources"},"x.shut":{"en":"Close"},"x.read":{"en":"Read on"},"x.less":{"en":"Less"},"x.aim":{"en":"Aim at a button and pull the trigger."},"x.stick":{"en":"To go in and out by hand: the stick."},"x.wheel":{"en":"To go in and out by hand: the mouse wheel or two fingers."},"x.fingers":{"en":"To go in and out by hand: two fingers."},"organ.lungs":{"en":"Lungs"},"organ.stomach":{"en":"Stomach"},"organ.spleen":{"en":"Spleen"},"organ.pancreas":{"en":"Pancreas"},"organ.kidneys":{"en":"Kidneys"},"organ.gut":{"en":"Small bowel"},"organ.colon":{"en":"Large bowel"},"organ.bladder":{"en":"Bladder"},"organ.uterus":{"en":"Womb"},"organ.prostate":{"en":"Prostate"},"stop.earth":{"en":"The Earth"},"stop.austria":{"en":"Austria"},"stop.vienna":{"en":"Vienna"},"stop.park":{"en":"The park"},"stop.hall":{"en":"The hall"},"stop.figurines":{"en":"As figurines"},"stop.liver.lobule":{"en":"Tiny blocks"},"stop.liver.cell":{"en":"One cell"},"stop.liver.nucleus":{"en":"Nucleus"},"stop.liver.helix":{"en":"DNA"},"stop.liver.spools":{"en":"DNA spools"},"stop.nose.palate":{"en":"The airway"},"stop.nose.lining":{"en":"The lining"},"stop.nose.carpet":{"en":"Moving lawn"},"stop.nose.virus":{"en":"Flu virus"},"stop.nose.parts":{"en":"Its inside"},"stop.nose.nucleus":{"en":"Nucleus"},"stop.nose.gate":{"en":"A gate"},"stop.heart.net":{"en":"Net of cells"},"stop.heart.cell":{"en":"One cell"},"stop.heart.rod":{"en":"Muscle rod"},"stop.heart.motors":{"en":"Motors"},"stop.heart.motor":{"en":"One motor"},"stop.heart.seam":{"en":"The seam"},"stop.heart.doors":{"en":"Its doors"},"stop.heart.wall":{"en":"The wall"},"card.earth.title":{"en":"The living Earth"},"card.earth.text":{"en":"Everybody we know lives on this ball. Somewhere on it, in a hall in Vienna, a woman and a man are standing. We go to them."},"card.earth.is":{"en":"Photographs, in this moment’s light; ships and peaks far too big."},"card.earth.fact":{"en":"The Earth: 12,742 km across"},"card.earth.src":{"en":"Land, clouds, city lights: NASA. Sea ice: JAXA and NASA. Heights: NOAA, Terrain Tiles. Coasts: Natural Earth."},"card.austria.title":{"en":"Down to Austria"},"card.austria.text":{"en":"The Alps come in from the west and end here, at the Danube. Where the last hills meet the river lies Vienna."},"card.austria.is":{"en":"Photographed by satellites in 2016."},"card.austria.src":{"en":"Sentinel-2 cloudless, s2maps.eu, by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016 & 2017), CC BY 4.0, changed by us. Clouds: NASA’s satellite Aqua."},"card.vienna.title":{"en":"Vienna"},"card.vienna.text":{"en":"Two million people live here, on both sides of the Danube. The green wedge between its arms is the Prater. That is where we are going."},"card.vienna.is":{"en":"Houses, streets and trees are measured. The evening light is ours."},"card.vienna.src":{"en":"Data source: basemap.at. Data source: City of Vienna, data.wien.gv.at. Both CC BY 4.0, changed by us. Clouds: NASA’s satellite Aqua. Evening sky: photographs, Poly Haven, CC0."},"card.park.title":{"en":"The park"},"card.park.text":{"en":"An evening in the Prater, with the big Ferris wheel over the trees. The flat roof below us, with red plants on it, is our hall."},"card.park.is":{"en":"We made the hall up: no such building stands in the park."},"card.park.src":{"en":"Ground: basemap.at. Trees and city: City of Vienna, data.wien.gv.at. Both CC BY 4.0, changed by us. Sky: photographs, Poly Haven, CC0."},"card.hall.title":{"en":"Two of us"},"card.hall.text":{"en":"A woman and a man, as large as life. Everything inside them has its true size."},"card.figurines.text":{"en":"The same two, small enough to look at from all sides. In the hall they are as large as life."},"card.above.title":{"en":"A few steps back"},"card.above.text":{"en":"From here the two are small. Go in to meet them as large as life, or go on out: over the park and Vienna, to the whole Earth."},"card.above.is":{"en":"We made up the hall. There is no such building in the park."},"card.above.src":{"en":"Bodies: MakeHuman (CC0). Sky: photographs, Poly Haven, CC0. The hall and its furniture are our own."},"card.hall.is":{"en":"Two model bodies; most organs are shaped after real ones."},"card.hall.src":{"en":"Bodies: MakeHuman (CC0).\nOrgans: Human Reference Atlas, HuBMAP. Bones, stomach, arm: BodyParts3D, © The Database Center for Life Science. Heart: Rodero et al. 2021. These CC BY 4.0. Brain: fsaverage (FreeSurfer), MNI ICBM152. All changed by us."},"card.close.text":{"en":"Here you see its shape, and where it sits among the others."},"card.close.is":{"en":"Its shape follows a real one. We go no deeper here yet."},"card.close.own.is":{"en":"Drawn after anatomy. We go no deeper here yet."},"card.close.stomach.src":{"en":"Organ: BodyParts3D, © The Database Center for Life Science (CC BY 4.0), fitted into our two bodies."},"card.close.stomach.text":{"en":"A bag of muscle, with acid in it. It kneads a meal for a few hours before it lets it go on."},"card.close.gut.is":{"en":"Its loops are drawn by us. We go no deeper here yet."},"card.close.gut.src":{"en":"Drawing: our own."},"card.close.gut.text":{"en":"Several metres of tube, folded into one belly. Here most of a meal passes into the blood."},"card.close.src":{"en":"Organ: Human Reference Atlas, HuBMAP (CC BY 4.0), fitted into our two bodies."},"card.close.own.src":{"en":"Our own shape, after textbook sizes. Its place: Human Reference Atlas, HuBMAP (CC BY 4.0)."},"card.close.lungs.text":{"en":"Every breath runs down into some 480 million tiny bubbles. There the blood picks up its oxygen."},"card.close.spleen.text":{"en":"It sieves the blood, and takes out the red cells that have grown old."},"card.close.pancreas.text":{"en":"It sends juices into the bowel that take our food apart, and insulin into the blood."},"card.close.kidneys.text":{"en":"They filter some 180 litres a day out of the blood. All but a litre or two goes straight back."},"card.close.colon.text":{"en":"The last stretch: it draws the water back. About as many bacteria live in here as we have cells of our own."},"card.close.bladder.text":{"en":"A bag of muscle that stretches as it fills. It holds about half a litre."},"card.close.uterus.text":{"en":"A muscle the size of a pear. In a pregnancy it grows until a whole child fits in."},"card.close.prostate.text":{"en":"A gland the size of a walnut, just under the bladder."},"card.liver.title":{"en":"The liver"},"card.liver.text":{"en":"The largest organ inside us, tucked up under the ribs on the right. While we rest, a quarter of all the blood the heart pumps runs through it."},"card.liver.is":{"en":"Its shape follows a real one. We chose the colours."},"card.liver.lobule.title":{"en":"Tiny six-sided blocks"},"card.liver.lobule.text":{"en":"The liver is built from about a million of these, all alike. Blood seeps in at the corners and leaves through the vein in the middle."},"card.liver.lobule.is":{"en":"True size. In a person the borders between them are much fainter."},"card.liver.lobule.src":{"en":"Drawn by us at textbook sizes, after sections of liver under the microscope. No scan of a person is in it."},"card.liver.lobule.fact":{"en":"One of them: about 1 mm across"},"card.liver.cell.title":{"en":"One liver cell"},"card.liver.cell.text":{"en":"A tiny chemical works, with more than a thousand power stations: the orange beans. The violet ball is the nucleus: it keeps the plans."},"card.liver.cell.is":{"en":"Drawn after electron microscope pictures, with fewer parts."},"card.liver.cell.src":{"en":"Drawn by us, after electron micrographs. How many power stations a cell has: Weibel et al., The Journal of Cell Biology 1969, and Blouin et al., the same, 1977, counted in rats."},"card.liver.cell.fact":{"en":"One cell: about 25 µm (0.025 mm) across"},"card.liver.nucleus.title":{"en":"Inside the nucleus"},"card.liver.nucleus.text":{"en":"Each of these clouds is one long thread of DNA, a chromosome. There are 46 of them, and each keeps to a place of its own."},"card.liver.nucleus.fact":{"en":"In all: about two metres of DNA"},"card.liver.nucleus.is":{"en":"Their places are a model, drawn at true size."},"card.liver.nucleus.src":{"en":"A model of ours, grown by rules. How the threads lie: after Ou et al., Science 2017. Nobody’s own DNA is in it."},"card.liver.helix.title":{"en":"Copying a gene"},"card.liver.helix.text":{"en":"Here a gene is copied: the recipe for albumin, a protein of the blood. An enzyme, a tiny machine, opens the DNA and copies one strand into RNA (orange). Behind it the DNA closes."},"card.liver.helix.is":{"en":"The shapes are measured. We chose the colours."},"card.liver.helix.fact":{"en":"The double strand: 2 nm thick"},"card.liver.helix.src":{"en":"Enzyme, DNA and RNA: PDB 5OIK (Bernecky, Plitzko, Cramer 2017). The loop of the free strand: PDB 5C4J (yeast; Barnes et al. 2015). The letters’ shape: PDB 355D.\nThe order of the letters: the start of the human albumin gene (GRCh38). In life some 20 to 60 letters a second are copied; here one in about two seconds."},"card.liver.fact":{"en":"The liver: about 1.5 kg"},"card.liver.src":{"en":"Organ: Human Reference Atlas, HuBMAP (CC BY 4.0), changed by us."},"card.liver.spools.title":{"en":"DNA on its spools"},"card.liver.spools.text":{"en":"To fit into the nucleus, the DNA is wound round millions of spools. It goes almost twice round each, then on to the next."},"card.liver.spools.fact":{"en":"One spool: 11 nm (11 millionths of a mm) across"},"card.liver.spools.is":{"en":"A spool’s shape is measured; how they lie here is ours."},"card.liver.spools.src":{"en":"Spool: Protein Data Bank. How they lie: a model of ours after electron micrographs."},"card.nose.title":{"en":"The nose"},"card.nose.text":{"en":"About ten thousand litres of air pass through here every day. The folds inside warm it, wet it and catch the dust."},"card.nose.is":{"en":"Shaped after a real head; its lining is drawn."},"card.nose.inside.title":{"en":"Behind the nostrils"},"card.nose.inside.text":{"en":"Folds hang in the airway like curtains. All the air has to brush past a warm, wet wall."},"card.nose.inside.is":{"en":"Drawn after anatomy, at true size."},"card.nose.inside.src":{"en":"Head cut down the middle: BodyParts3D, © The Database Center for Life Science (CC BY 4.0), changed by us. The folds and the passage are ours, drawn after Gray’s Anatomy (1918) and pictures of healthy noses; what the folds are made of: after Berger et al., The Laryngoscope 2003."},"card.nose.lining.title":{"en":"Under the lining"},"card.nose.lining.text":{"en":"Cut across, a fold is a curl of thin bone with lining all round it. The dark red pools are blood: they warm the air. When they fill, the fold swells: we call it a blocked nose."},"card.nose.lining.is":{"en":"Drawn after microscope sections, at true size."},"card.nose.lining.src":{"en":"Drawn by us, after Berger et al., The Laryngoscope 2003, and AlSharhan et al., Brazilian Journal of Otorhinolaryngology 2024."},"card.nose.lining.fact":{"en":"The lining: 2 to 3 mm thick"},"card.nose.carpet.title":{"en":"The moving lawn"},"card.nose.carpet.text":{"en":"Most cells of the lining carry some two hundred hairs, far too small to see. Ten times a second they beat, and sweep the slime and all that sticks in it down the throat."},"card.nose.carpet.is":{"en":"Drawn after pictures of healthy human airways."},"card.nose.carpet.src":{"en":"Drawn by us. Which cells stand here, and their hairs: after Beule, GMS Current Topics in Otorhinolaryngology 2010."},"card.nose.carpet.fact":{"en":"One hair: 7 µm (0.007 mm) long"},"card.nose.virus.title":{"en":"A flu virus arrives"},"card.nose.virus.text":{"en":"It cannot fly, swim or walk: somebody breathed it out, and here it lands. Its hooks feel for the sugars on the cell."},"card.nose.virus.is":{"en":"Its hooks are measured shapes; the scene is drawn."},"card.nose.virus.fact":{"en":"The virus: about 0.12 µm across"},"card.nose.virus.src":{"en":"Hook and scissors: PDB 3LZG and 4B7R. Their numbers: Harris et al. 2006.\nWhat the virus does next: see the story “The stowaway”."},"card.nose.parts.title":{"en":"Inside the virus"},"card.nose.parts.text":{"en":"Under skin and coat lies its whole plan, in eight twisted strands: one in the middle, seven round it. Each has a copier of its own. To build anything, it needs one of our cells."},"card.nose.parts.is":{"en":"Measured shapes; the strands stand as microscopes show them."},"card.nose.parts.fact":{"en":"Its whole plan: 13,500 letters. Ours: 3 billion"},"card.nose.parts.src":{"en":"Hooks and scissors: PDB 3LZG and 4B7R. Strands: 4BBL. Copiers: 4WSB. All CC0. One strand in the middle and seven round it: Noda et al. 2006. Skin, coat and channels are drawn by us."},"card.nose.nucleus.title":{"en":"The cell’s nucleus"},"card.nose.nucleus.text":{"en":"Under the hairs lies the body of the cell, and deep in it the nucleus with its plans. It is here that a flu virus wants to go."},"card.nose.nucleus.is":{"en":"Drawn after pictures from an electron microscope."},"card.nose.nucleus.src":{"en":"Drawn by us, after electron micrographs. How the threads lie: after Ou et al., Science 2017. Nobody’s own DNA is in it."},"card.nose.nucleus.fact":{"en":"The nucleus: about 7 µm across"},"card.nose.gate.title":{"en":"A gate of the nucleus"},"card.nose.gate.text":{"en":"The nucleus has a double wall, and only gates like this one lead through it. Small things slip in; anything big needs the right pass."},"card.nose.gate.fact":{"en":"One gate: about 0.12 µm across"},"card.nose.gate.is":{"en":"The gate is a measured shape; what lies around it is drawn."},"card.nose.gate.src":{"en":"Gate: PDB 7R5J (Mosalaganti et al., Science 2022)."},"card.nose.fact":{"en":"Air: about 10,000 litres a day"},"card.nose.src":{"en":"Head cut down the middle: BodyParts3D, © The Database Center for Life Science (CC BY 4.0), changed by us."},"card.heart.title":{"en":"The heart"},"card.heart.text":{"en":"A muscle the size of a fist. It beats about a hundred thousand times a day and never takes a day off."},"card.heart.is":{"en":"Its shape was measured in a living person. We chose the colours."},"card.heart.wall.title":{"en":"The wall of the heart"},"card.heart.wall.text":{"en":"Under a thin skin and a little fat lies nothing but muscle, layer on layer, each running another way. When it tightens, it wrings the blood out into the body."},"card.heart.wall.is":{"en":"Drawn after anatomy, at true size."},"card.heart.wall.src":{"en":"Drawn by us. How the layers turn on the way in: after Streeter et al., Circulation Research 1969, who measured it in dogs."},"card.heart.net.title":{"en":"A net of cells"},"card.heart.net.text":{"en":"Heart cells are short and forked. Each holds on to the next at a dark, stepped seam. A signal in one runs on into all of them, so they pull as one."},"card.heart.net.is":{"en":"Drawn after pictures from microscopes. This net is made up."},"card.heart.net.src":{"en":"Drawn by us, after what light and electron microscopes show of heart muscle. No scan of a person is in it."},"card.heart.cell.title":{"en":"One heart cell"},"card.heart.cell.text":{"en":"Its stripes are thousands of short pulling pieces, side by side in step. Between them stand the power stations in rows."},"card.heart.cell.is":{"en":"Drawn after pictures from an electron microscope, at true size."},"card.heart.cell.src":{"en":"Drawn by us. How much room the power stations take: Sulkin et al., Journal of Structural Biology 2014, who measured one cell of a human heart."},"card.heart.cell.fact":{"en":"One cell: about 0.1 mm long"},"card.heart.rod.title":{"en":"A rod of muscle"},"card.heart.rod.text":{"en":"From one dark disc to the next is one pulling piece. Its thick and thin threads never get shorter: when it pulls, they slide into each other."},"card.heart.rod.is":{"en":"The threads stand in their measured order and spacing."},"card.heart.rod.src":{"en":"Thick thread: PDB 8G4L (Dutta et al., Nature 2023). Thin thread: PDB 8EFI (Doran et al., Journal of General Physiology 2023). The disc is drawn by us."},"card.heart.rod.fact":{"en":"One pulling piece: about 2 µm (0.002 mm) long"},"card.heart.motors.title":{"en":"Rows of motors"},"card.heart.motors.text":{"en":"Out of every thick thread stick nearly six hundred small heads, in pairs. Each is a motor that can take hold of the thin thread beside it."},"card.heart.motors.is":{"en":"Measured shapes, in their measured order."},"card.heart.motors.src":{"en":"Thick thread: PDB 8G4L (Dutta et al., Nature 2023). Thin thread: 8EFI (Doran et al., Journal of General Physiology 2023); its cover and switches: 6KN8 (Yamada et al., Nature Communications 2020). The motors: 37PY, 8EFE, 8EFH, 9YKN, 8ACT."},"card.heart.motor.title":{"en":"One motor"},"card.heart.motor.text":{"en":"It takes hold of the thin thread, swings and lets go: the two marks show how far. Every heartbeat is made of a great many such swings."},"card.heart.motor.is":{"en":"Its shape is measured. We chose the pace."},"card.heart.motor.fact":{"en":"One step: 5 to 10 nm (millionths of a mm)"},"card.heart.motor.src":{"en":"The motor before its swing: PDB 37PY (Gautam 2026); gripping: 8EFI and 8EFH (Doran et al., Journal of General Physiology 2023); its lever: 9YKN (Risi et al., Science Advances 2026) and 8ACT (Grinzato et al., Nature Communications 2023)."},"card.heart.seam.title":{"en":"Where two heart cells meet"},"card.heart.seam.text":{"en":"The seam between them goes in steps, and it is folded, so there is more of it to hold on to. The threads of one cell end here, and the threads of the next begin."},"card.heart.seam.is":{"en":"Drawn after electron microscope pictures. The heart is held still."},"card.heart.seam.src":{"en":"Drawn by us. Its steps and folds: Bennett, Biophysical Reviews 2018."},"card.heart.seam.fact":{"en":"One step: as long as one pulling piece"},"card.heart.doors.title":{"en":"Rivets, ropes and doors"},"card.heart.doors.text":{"en":"Rivets and ropes hold the two skins together while the heart pulls. Where the seam runs flat lie the doors: fine pores, through which the beat slips into the next cell."},"card.heart.doors.is":{"en":"After microscope pictures. The golden specks are far too large."},"card.heart.doors.src":{"en":"Drawn by us, at true size but for the golden specks: they stand for small charged particles, which carry the beat. What is found where: Bennett, Biophysical Reviews 2018."},"card.heart.fact":{"en":"In a lifetime: about 3 billion beats"},"card.heart.src":{"en":"Heart: Rodero et al., PLOS Computational Biology 2021. Its arteries: BodyParts3D, © The Database Center for Life Science. Both CC BY 4.0, changed by us."},"card.brain.title":{"en":"The brain"},"card.brain.text":{"en":"Well over a kilo of soft, folded tissue. The grey rim, a few millimetres thick, does most of what we call thinking."},"card.brain.is":{"en":"The folds are an average of 40 real brains. We chose the colours."},"card.brain.cut.title":{"en":"Cut open"},"card.brain.cut.text":{"en":"We cut across one fold. The grey rim is only a few millimetres thick, and it follows the fold down into every furrow. In it live the nerve cells; the pale core is their cables."},"card.brain.cut.is":{"en":"The cut is drawn by us, in the folds of an average brain."},"card.brain.cut.fact":{"en":"The rim here: about 3 mm thick"},"card.brain.cut.src":{"en":"Drawn by us after photographs of cut brains and atlases. The rim’s thickness: Fischl and Dale, PNAS 2000. The folds are an average of 40 brains (fsaverage)."},"card.brain.layers.title":{"en":"The grey rim, close up"},"card.brain.layers.text":{"en":"Nerve cells lie in layers, like the floors of a house, and send long branches up to the brain’s surface. The pale part below is cables to its other parts, too fine to see yet."},"card.brain.layers.is":{"en":"Drawn after atlases; only a few cells are lit."},"card.brain.layers.fact":{"en":"The rim here: about 3 mm thick"},"card.brain.layers.src":{"en":"Drawn by us after atlases and micrographs. Only a few cells are lit, as in the old silver stain. The folds are an average of 40 brains (fsaverage)."},"card.brain.cell.title":{"en":"One nerve cell"},"card.brain.cell.text":{"en":"The gold one is real: it was measured, branch by branch, in a thin slice of a person’s brain. Its branches listen to thousands of others at once."},"card.brain.cell.is":{"en":"The gold cell is measured; all round it is drawn."},"card.brain.cell.fact":{"en":"Touch points found on it: 10,893"},"card.brain.cell.src":{"en":"Gold cell: H01, Shapson-Coe et al., Science 2024 (CC BY 4.0), changed by us. It comes from near the temple of another person’s brain, taken out in an operation, unnamed; here it stands in for a cell of the hand area. It ends where the slice ended."},"card.brain.thorn.title":{"en":"A crowded place"},"card.brain.thorn.text":{"en":"Come close, and it is crowded: thin branches of many cells, like roots in a pot. The small knobs on the gold branch are thorns. At each one another cell has something to say."},"card.brain.thorn.is":{"en":"The gold branch is measured; its neighbours and this head are drawn."},"card.brain.thorn.fact":{"en":"Between two cells: about 20 millionths of a mm"},"card.brain.thorn.src":{"en":"Gold branch: H01, Shapson-Coe et al., Science 2024 (CC BY 4.0), changed by us. Its neighbours are drawn, fewer than there really are."},"card.brain.synapse.title":{"en":"A synapse"},"card.brain.synapse.text":{"en":"Here two cells meet. The blue one keeps its messenger in hundreds of small bags; the gold thorn waits below. The striped beans are power stations."},"card.brain.synapse.is":{"en":"A real slice of a mouse’s grey rim; the gold and blue are drawn."},"card.brain.synapse.fact":{"en":"One bag: 40 nm across"},"card.brain.synapse.src":{"en":"Slice: mouse cortex, Kasthuri et al., Cell 2015 (open data, ODC-By), coloured by us. The thorn and the blue ending are drawn after electron micrographs, at true size. What a bag wears: Takamori et al., Cell 2006. What the swelling holds: Wilhelm et al., Science 2014. The round head of the thorn is ours."},"card.brain.gap.title":{"en":"Across the gap"},"card.brain.gap.text":{"en":"A bag opens, and thousands of small molecules drift across. Receptors, the catchers on the other cell, take hold of them. A thought is made of a great many such moments."},"card.brain.gap.is":{"en":"The shapes are measured. How they move is our guess."},"card.brain.gap.fact":{"en":"The crossing: less than a thousandth of a second"},"card.brain.gap.src":{"en":"Receptors: PDB 3KG2 and 7EU8. Their places are ours."},"card.brain.fact":{"en":"Nerve cells: about 86 billion"},"card.brain.src":{"en":"Folds: fsaverage, FreeSurfer. Small brain and stem: MNI ICBM152. Changed by us; the vessels are ours."},"stop.brain.layers":{"en":"Grey rim"},"stop.brain.cell":{"en":"Nerve cell"},"stop.brain.thorn":{"en":"A thorn"},"stop.brain.synapse":{"en":"Synapse"},"stop.brain.gap":{"en":"The gap"},"card.muscle.title":{"en":"The arm’s muscle"},"card.muscle.text":{"en":"The biceps bends the elbow. It can only pull, never push: the muscle behind the arm brings it back."},"card.muscle.is":{"en":"Drawn after anatomy, at true size."},"card.muscle.src":{"en":"Muscles, bones and vessels of the arm: BodyParts3D, © The Database Center for Life Science (CC BY 4.0), changed by us to fit our two bodies."},"mark.heart":{"en":"The heart"},"mark.heartcell":{"en":"A heart cell"},"mark.sarcomere":{"en":"One stripe of muscle"},"mark.motor":{"en":"A motor protein"},"mark.biceps":{"en":"The biceps"},"mark.bundle":{"en":"A bundle of fibres"},"mark.fibre":{"en":"A muscle fibre"},"stop.muscle.cut":{"en":"The cut"},"stop.muscle.bundle":{"en":"One bundle"},"stop.muscle.fibre":{"en":"One fibre"},"stop.muscle.inside":{"en":"Inside it"},"stop.muscle.rod":{"en":"One piece"},"stop.muscle.motors":{"en":"Motors"},"stop.muscle.motor":{"en":"One motor"},"card.muscle.whole.title":{"en":"The muscle that bends your arm"},"card.muscle.whole.text":{"en":"This is the biceps. Here it draws itself together a little every few seconds; in an arm, only when a nerve tells it to."},"card.muscle.whole.is":{"en":"Drawn at the size of an average arm."},"card.muscle.whole.src":{"en":"Muscles, bones and vessels of the arm: BodyParts3D, © The Database Center for Life Science (CC BY 4.0), changed by us to fit our two bodies."},"card.muscle.cut.title":{"en":"A cut across it"},"card.muscle.cut.text":{"en":"Cut across, a muscle is bundles inside bundles, each in its own pale wrapping. Blood vessels, nerves and a little fat run in the seams."},"card.muscle.cut.is":{"en":"A model of ours: true sizes, the order is made up."},"card.muscle.cut.src":{"en":"The cut: our own drawing, grown from published sizes. No scan of a person is in it. The arm round it: BodyParts3D, © The Database Center for Life Science (CC BY 4.0), changed by us to fit our two bodies."},"card.muscle.bundle.title":{"en":"One bundle"},"card.muscle.bundle.text":{"en":"Its wrapping has slipped down, and now you see what it held together: some nine hundred fibres. Each fibre is a single cell."},"card.muscle.bundle.is":{"en":"True size: a grown-up’s fibre is a twentieth of a millimetre thick."},"card.muscle.bundle.src":{"en":"Our own drawing, grown from published sizes. No scan of a person is in it."},"card.muscle.fibre.title":{"en":"One fibre"},"card.muscle.fibre.text":{"en":"A single cell, as thin as a hair and many centimetres long. The heart’s cells are short and forked; this one never branches, and has thousands of nuclei, flat under its surface."},"card.muscle.fibre.is":{"en":"Sizes and stripes are true. Where vessels and nuclei lie is drawn."},"card.muscle.fibre.src":{"en":"Drawn by us. How long the fibres of this muscle are: Nelson et al., Journal of Biomechanics 2016."},"card.muscle.fibre.fact":{"en":"One fibre: about 0.05 mm thick"},"card.muscle.inside.title":{"en":"Inside the fibre"},"card.muscle.inside.text":{"en":"The fibre is packed with rods, and all their stripes stand in step. That is why the whole fibre looks striped."},"card.muscle.inside.is":{"en":"Built from published measurements, not a scan of one cell."},"card.muscle.inside.src":{"en":"Drawn by us. How far apart the stripes lie at rest: Walker and Schrodt, The Anatomical Record 1974."},"card.muscle.inside.fact":{"en":"One rod: about 0.001 mm thick"},"card.muscle.rod.title":{"en":"One pulling piece"},"card.muscle.rod.text":{"en":"Between two discs, thin threads slide in among thick ones. The discs come nearer, but no thread gets shorter. A fine lace round each rod holds the calcium that starts the pull."},"card.muscle.rod.is":{"en":"Thickness, length and distance of the threads are true to size."},"card.muscle.rod.src":{"en":"Thick thread: PDB 8G4L (Dutta et al., Nature 2023), from human heart. Thin thread: PDB 8EFI (Doran et al., Journal of General Physiology 2023). The arm’s own are very much alike. The disc is drawn by us."},"card.muscle.rod.fact":{"en":"One pulling piece: about 2.6 µm (0.0026 mm) long"},"card.muscle.motors.title":{"en":"Rows of motors"},"card.muscle.motors.text":{"en":"All along the thick threads stand small heads, in rows. Each is a motor of its own that takes hold of the thin thread beside it and pulls."},"card.muscle.motors.is":{"en":"Measured shapes, in their measured order."},"card.muscle.motors.src":{"en":"Thick thread: PDB 8G4L (Dutta et al., Nature 2023). Thin thread: 8EFI (Doran et al., Journal of General Physiology 2023); its cover and switches: 6KN8 (Yamada et al., Nature Communications 2020). The motors: 37PY, 8EFE, 8EFH, 9YKN, 8ACT."},"card.muscle.motor.title":{"en":"One motor"},"card.muscle.motor.text":{"en":"Lift a cup, and countless motors like this one take hold, swing and let go: the two marks show how far. The heart uses almost the same one."},"card.muscle.motor.is":{"en":"Measured in heart muscle; the arm’s own is very much alike."},"card.muscle.motor.fact":{"en":"One step: 5 to 10 nm (millionths of a mm)"},"card.muscle.motor.src":{"en":"The motor before its swing: PDB 37PY (Gautam 2026); gripping: 8EFI and 8EFH (Doran et al., Journal of General Physiology 2023); its lever: 9YKN (Risi et al., Science Advances 2026) and 8ACT (Grinzato et al., Nature Communications 2023)."},"stop.muscle.nerve":{"en":"Nerve’s end"},"stop.muscle.skin":{"en":"Its skin"},"stop.muscle.chain":{"en":"Its holders"},"stop.muscle.post":{"en":"One post"},"stop.muscle.channel":{"en":"One channel"},"card.muscle.nerve.title":{"en":"Where the nerve ends"},"card.muscle.nerve.text":{"en":"The order to pull comes down one long nerve from the neck and ends here. Small bags in its swellings burst and pour a messenger into the narrow gap."},"card.muscle.nerve.is":{"en":"Drawn after pictures from an electron microscope, at true size."},"card.muscle.nerve.src":{"en":"Drawn by us, after what confocal and electron microscopes show. No scan of a person is in it."},"card.muscle.skin.title":{"en":"The skin of the fibre"},"card.muscle.skin.text":{"en":"Inside are the rods, outside is a soft felt. Between them lies the cell’s skin, far too thin to stand a pull by itself. When the rods shorten, it has to go with them."},"card.muscle.skin.is":{"en":"Drawn after electron microscope pictures. The fibre is held still."},"card.muscle.skin.fact":{"en":"Over 100,000 such skins make one millimetre"},"card.muscle.skin.src":{"en":"Drawn by us. The cables that lead to it: Rezniczek and others, The Journal of Cell Biology 2007."},"card.muscle.chain.title":{"en":"What holds the skin on"},"card.muscle.chain.text":{"en":"Small posts stand in the skin. Outside, each holds on to the felt; inside, to a long springy molecule, and that to a thread. So the skin goes along when the muscle pulls."},"card.muscle.chain.is":{"en":"The posts were measured in rabbit muscle. Where they stand is ours."},"card.muscle.chain.fact":{"en":"About 30,000 posts end to end make one millimetre"},"card.muscle.chain.src":{"en":"The posts: from rabbit muscle, Liu and others, Nature 2025, PDB 9C3C, CC0. The rest is drawn by us, at true size."},"card.muscle.post.title":{"en":"One post, as measured"},"card.muscle.post.text":{"en":"Nine pieces hold on to one another. Most of them stand outside, thin stalks go through the skin, and two lie inside. One of those is the end of the springy molecule."},"card.muscle.post.is":{"en":"Measured in rabbit muscle, atom by atom. The skin is our drawing."},"card.muscle.post.src":{"en":"From rabbit muscle: Liu and others, Nature 2025, PDB 9C3C, CC0. Ours is built alike. The colours are ours."},"card.muscle.channel.title":{"en":"One channel"},"card.muscle.channel.text":{"en":"The messenger lands on it and the channel opens: sodium, one half of common salt, rushes into the fibre. A hundredth of a second later the whole fibre knows: pull."},"card.muscle.channel.is":{"en":"The channel is a measured one, from the Protein Data Bank."},"card.muscle.channel.src":{"en":"Channel: PDB 10VW, open, and 10VS, at rest (Dalton et al., Nature Structural & Molecular Biology 2026)."},"tag.one":{"en":"one cell"},"tag.vein":{"en":"the middle vein"},"tag.portal":{"en":"vein from the gut"},"tag.artery":{"en":"artery"},"tag.bile":{"en":"bile duct"},"tag.nucleus":{"en":"nucleus"},"tag.power":{"en":"power station"},"tag.powers":{"en":"power stations"},"tag.gate":{"en":"a gate"},"tag.chr4":{"en":"chromosome 4"},"tag.skin":{"en":"wall of the nucleus"},"tag.spool":{"en":"a spool"},"tag.enzyme":{"en":"the copying enzyme"},"tag.rna":{"en":"the copy, RNA"},"tag.dna":{"en":"the gene, DNA"},"tag.fat":{"en":"fat"},"tag.windpipe":{"en":"windpipe"},"tag.gullet":{"en":"gullet"},"tag.firstbowel":{"en":"the first bend of the bowel"},"tag.ureter":{"en":"the pipe to the bladder"},"tag.ovary":{"en":"ovary"},"tag.bladder":{"en":"bladder"},"tag.vessel":{"en":"a blood vessel"},"tag.pool":{"en":"a pool of blood"},"tag.goblet":{"en":"a cell full of slime"},"tag.slime":{"en":"slime"},"tag.muscle":{"en":"muscle"},"tag.threads":{"en":"thick and thin threads"},"tag.thick":{"en":"thick thread"},"tag.disc":{"en":"a disc"},"tag.middle":{"en":"the middle line"},"tag.swing":{"en":"one pull: 5 to 10 nm"},"tag.thin":{"en":"thin thread"},"tag.bundle":{"en":"one bundle"},"tag.sleeve":{"en":"its wrapping"},"tag.fibre":{"en":"one fibre: one cell"},"tag.fibres":{"en":"its fibres"},"tag.rods":{"en":"rods, side by side"},"tag.nerve":{"en":"the nerve"},"tag.seam":{"en":"the seam"},"tag.step":{"en":"one step"},"tag.coat":{"en":"the skin"},"tag.felt":{"en":"the felt"},"tag.springy":{"en":"the springy molecule"},"tag.thread":{"en":"a thread"},"tag.post":{"en":"a post"},"tag.cross":{"en":"a cross of the felt"},"tag.grip":{"en":"grips the felt"},"tag.three":{"en":"three, wound together"},"tag.rodend":{"en":"the rod’s end"},"tag.rivet":{"en":"a rivet"},"tag.rope":{"en":"ropes"},"tag.doors":{"en":"the doors"},"tag.twig":{"en":"a nerve"},"tag.channel":{"en":"one channel"},"tag.ending":{"en":"its endings"},"tag.motor":{"en":"a motor"},"tag.grey":{"en":"grey rim"},"tag.white":{"en":"white cables"},"tag.gold":{"en":"the measured cell"},"tag.beside":{"en":"its neighbour, drawn"},"tag.thorn":{"en":"a thorn"},"tag.smallvessel":{"en":"small blood vessel"},"tag.support":{"en":"a support cell"},"tag.axon":{"en":"another cell's axon"},"tag.branch":{"en":"the measured branch"},"tag.bags":{"en":"bags of messenger"},"tag.bag":{"en":"a bag of messenger"},"tag.sugar":{"en":"sugars on the cell"},"tag.receptor":{"en":"receptors"},"tag.fold":{"en":"the folds"},"tag.palate":{"en":"soft palate"},"tag.glands":{"en":"glands"},"tag.hairs":{"en":"the hairs"},"tag.virus":{"en":"a flu virus"},"tag.fluskin":{"en":"its skin"},"tag.flucoat":{"en":"the coat"},"tag.flurod":{"en":"a piece of its plan"},"tag.copier":{"en":"a copier"},"tag.hook":{"en":"its hooks"},"go.on":{"en":"Go on: {0}"},"go.closer":{"en":"Closer"},"go.vienna":{"en":"Down to Vienna"},"go.park":{"en":"Down to the park"},"go.hall":{"en":"Into the hall"},"go.back.hall":{"en":"Back to the hall"},"go.straight":{"en":"Straight to the hall"},"go.earth":{"en":"To the Earth"},"to.liver.lobule":{"en":"its tiny blocks"},"to.liver.cell":{"en":"one liver cell"},"to.liver.nucleus":{"en":"inside the nucleus"},"to.liver.spools":{"en":"DNA on its spools"},"to.liver.helix":{"en":"a gene being copied"},"to.nose.palate":{"en":"the airway"},"to.nose.lining":{"en":"its wet lining"},"to.nose.carpet":{"en":"the moving lawn"},"to.nose.virus":{"en":"a flu virus"},"to.nose.parts":{"en":"the inside of the virus"},"to.nose.nucleus":{"en":"the cell’s nucleus"},"to.nose.gate":{"en":"a gate in its wall"},"to.heart.wall":{"en":"the wall"},"to.heart.net":{"en":"the net of cells"},"to.heart.cell":{"en":"one heart cell"},"to.heart.rod":{"en":"a rod of muscle"},"to.heart.motors":{"en":"rows of motors"},"to.heart.motor":{"en":"one motor"},"to.heart.seam":{"en":"where two cells meet"},"go.heart.seam":{"en":"Or: where two cells meet"},"to.heart.doors":{"en":"the doors in the seam"},"to.brain.layers":{"en":"the grey rim"},"to.brain.cell":{"en":"one nerve cell"},"to.brain.thorn":{"en":"a thorn on its branch"},"to.brain.synapse":{"en":"a synapse"},"to.brain.gap":{"en":"across the gap"},"to.muscle.cut":{"en":"a cut across it"},"to.muscle.bundle":{"en":"one bundle"},"to.muscle.fibre":{"en":"one fibre"},"to.muscle.inside":{"en":"inside the fibre"},"to.muscle.rod":{"en":"one pulling piece"},"to.muscle.motors":{"en":"rows of motors"},"to.muscle.motor":{"en":"one motor"},"to.muscle.nerve":{"en":"where the nerve ends"},"to.muscle.skin":{"en":"the skin of the fibre"},"go.muscle.skin":{"en":"Or: what holds its skin on"},"to.muscle.chain":{"en":"what holds the skin on"},"to.muscle.post":{"en":"one post, close up"},"to.muscle.channel":{"en":"one channel"}}};
const SET_ORDER=['trip','hall','shell','organs','organs_brain','net_body','net_limb'];
const SETS_END=true;
//#from e2_scene
//#use head GL
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
//#use LOOK
//#from e3_story
//#use head
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE~2 C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT~2 narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
//#use storyHTML
const panelSays=()=>({amber:[],values:{}});
function buildStory(){
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
const SCENES=[['trip',T('scene.trip'),T('scene.trip.about')]];
const TABS=[['body',T('tab.body')]];
const LOOKS=['closed','open','glass'],PACES=['calm','normal','quick'],ORGANS=Object.keys(WAYS),REST=[0,0,3.6,0,0,0];
const XDEF={
 who:{first:'w',kind:'str',in:['w','m']},look:{first:'closed',kind:'str',in:LOOKS},net:{first:false,kind:'bool'},sel:{first:'',kind:'str'},
 at:{first:'hall',kind:'str'},lw:{first:.02,kind:'str'},
};
const COLLAB_V=2;
const restOf=o=>WAYS[o].rest||(WAYS[o].hand+.22),endOf=id=>id.split('.');
const OUTSTOPS=[['earth',99],['austria',5.7],['vienna',3.9],['park',2.3]],hasT=k=>Object.prototype.hasOwnProperty.call(TEXT.strings,k),upper=s=>s.charAt(0).toUpperCase()+s.slice(1),bodyOf=(w,o)=>T('x.the.'+w,T('organ.'+o).toLowerCase());
const NAMED=new Map(),past=(W,f,lw)=>!!f&&lw<W.forks[f].from-.15,beside=(W,f)=>Object.keys(W.stops||{}).some(k=>!k.includes('/')&&past(W,f,W.stops[k]));
const ROOMY={motor:.3};
function stopsOf(end){
 const id=end+(BODY.xr?'*':'')+(X.net?pageIs()+X.who:'');let L=NAMED.get(id);if(L)return L;const[w,o,f]=endOf(end),W=o&&WAYS[o];L=OUTSTOPS.map(([k,lw])=>({key:k,end:'hall',lw:Math.min(lw,TREE.TOP),name:()=>T('stop.'+k)}));
 if(BODY.xr)L.push({key:'figurines',end:'hall',lw:TREE.figurines,name:()=>T('stop.figurines')});L.push({key:'hall',end:'hall',lw:TREE.home,name:()=>T('stop.hall')});
 if(X.net){const b=o?w:X.who,l=NETMAP.bestOf('body','hall',pageIs())-.30;if(l<TREE.home-.08&&!(o&&restOf(o)>l))L.push({key:'body',end:b+'.heart',lw:l,name:()=>T('x.body.'+b)});}
 if(W){L.push({key:o,end:w+'.'+o,lw:restOf(o),name:()=>bodyOf(w,o),short:()=>T('organ.'+o)});if(!W.building&&!W.short)for(const k in W.stops){const p=k.split('/'),n=p.pop();if(p.length?p[0]!==f:past(W,f,W.stops[k]))continue;L.push({key:o+'.'+n,end:p.length||!f?end:w+'.'+o,lw:W.stops[k]+(BODY.xr?0:ROOMY[n]||0),name:()=>T('stop.'+o+'.'+n)});}}
 L.sort((a,b)=>b.lw-a.lw);NAMED.set(id,L);return L;
}
const comes=to=>{const L=stopsOf(to[0]),lw=HAND.lw,down=to[1]<lw;let s=null;for(const x of L)if(down?x.lw<lw-.05:x.lw>lw+.05){s=x;if(down)break;}return(s||L[BODY.stop]).name();};
const stopOf=(L,card,o,lw)=>{const k=card==='close'?o:card,i=k==='hall'?-1:L.findIndex(s=>s.key===k);return i<0?stopAt(L,lw):i;};
const hereEnd=()=>{const r=HAND.rail,[w,o]=endOf(HAND.end);return r.organ&&(r.organ!==o||r.who!==w)?r.id:HAND.end;};
const stopAt=(L,lw)=>{let i=0;while(i+1<L.length&&lw<(L[i].lw+L[i+1].lw)/2)i++;return i;};
function lwOf(s){
 if(!X.net||s.end==='hall'||s.key==='body')return s.lw;const e=HAND.end.startsWith(s.end)?HAND.end:s.end,[,o,f]=endOf(e),R=NETMAP.at({at:o,fork:f||'',organ:''},s.lw+.30),p=R.on.find(q=>q[1]>=.5),n=R.off&&R.off.near,k=p?p[0]:n&&n.at===o&&(n.fork||'')===(f||'')?n.net:'';if(!k||k==='body')return s.lw;if(k==='unit'&&s.lw<-3.3)return s.lw+(pageIs()? .17:0);
 const b=NETMAP.bestOf(k,o,pageIs(),f)-.30,d=Math.abs(b-s.lw);return d<.45&&!stopsOf(e).some(q=>q!==s&&Math.abs(q.lw-b)<d)?b:s.lw;
}
function stopGo(s){bodyGo(s.end==='hall'?'hall':HAND.end.startsWith(s.end)?HAND.end:s.end,lwOf(s));}
function bodyStep1(d){
 const L=stopsOf(HAND.riding?HAND.end:hereEnd()),at=HAND.riding?HAND.goal:HAND.lw;let to=null;if(d<0){for(const s of L)if(lwOf(s)>at+.04)to=s;}else to=L.find(s=>lwOf(s)<at-.04)||null;
 if(!to&&d>0&&HAND.end==='hall')return goPress(X.sel&&WAYS[X.sel]?X.sel:DEEP5[0]);if(to)stopGo(to);
}
const DEEP5=Object.keys(WAYS).filter(o=>!WAYS[o].short),DOWN=DEEP5.filter(o=>!WAYS[o].building),CLOSE=Object.keys(WAYS).filter(o=>WAYS[o].building||WAYS[o].short);
const nearTo=n=>[n.at==='hall'?'hall':X.who+'.'+n.at+(n.fork?'.'+n.fork:''),(NETMAP.NETS[n.net]?NETMAP.bestOf(n.net,n.at,pageIs(),n.fork):n.w)-.30];
function bodyNear(n){try{bodyGo(...nearTo(n));}catch(e){bodyGo('hall',TREE.home);}}
const ABOVE=.28,CARDS=[[99,'earth'],[6.2,'austria'],[4.7,'vienna'],[3.05,'park'],[1,'above'],[ABOVE,'hall']],big=s=>({...s,big:true});
function cardOf(id,lw){
 const[,o,f]=endOf(id);let k='hall';for(const[l,c]of CARDS)if(lw<l)k=c;if(o&&lw<-.3)k=WAYS[o].short?'close':o;if(o)for(const[l,c,g]of WAYS[o].cards||[])if(lw<l&&(!g||g===f))k=c;
 return k;
}
const goingTo=()=>BODY.next||(HAND.riding&&!BODY.quiet&&(HAND.left>.03||Math.abs(HAND.goal-HAND.lw)>.03)?[HAND.end,HAND.goal]:null),sheet=k=>()=>{BODY.sheet=BODY.sheet===k?'':k;BODY.knows=true;sfxAct('step','trip',null);paneled();};
const cardAt=(id,lw)=>{const c=cardOf(id,lw),o=endOf(id)[1];if(!X.net||lw>TREE.home-.04||!(c==='hall'||c==='close'||(o&&c===o)))return c;const L=stopsOf(id);return L[stopAt(L,lw)].key==='body'?'body':c;};
const chosen=()=>{if(!X.net||!X.sel.startsWith('body:')||NETCARD.net()!=='body')return'';const o={intestine:'gut'}[X.sel.slice(5)]||X.sel.slice(5);return WAYS[o]&&(!WAYS[o].figs||WAYS[o].figs.includes(X.who))?o:null;};
function fullNet(){
 const[e,lw]=placed(),[,o,f]=endOf(e),p=NETMAP.at({at:o||'hall',fork:f||'',organ:''},lw+.30).on.find(q=>q[1]>=.5),k=p&&p[0];if(!k||k==='routes'||k==='vienna'||(o&&k==='body'&&BODY.card!=='body'))return null;
 const to=k==='body'?stopsOf(e).find(s=>s.key==='body'):null,at=to?to.lw:NETMAP.bestOf(k,o||'hall',pageIs(),f)-.30;return Math.abs(at-lw)<.13||(k==='body'&&!to)?null:{closer:at<lw,act:()=>bodyGo(to?to.end:e,at)};
}
const goName=s=>(hasT('go.'+s.key)?T('go.'+s.key):T('go.on',hasT('to.'+s.key)?T('to.'+s.key):s.name().charAt(0).toLowerCase()+s.name().slice(1)));
const ownStops=L=>L.filter(s=>s.end!=='hall'&&s.key!=='body');
const AWAY=.2;
function nextNow(){
 const id=hereEnd(),[w,o,f]=endOf(id),go=goingTo(),at=HAND.lw,L=stopsOf(id),here=L[BODY.stop],F0=s=>s.key!=='austria'&&s.key!=='figurines';
 if(go)return{kind:'ride',main:{id:'skip',label:T('x.skip'),act:()=>{const t=goingTo();if(t&&performance.now()-(BODY.went||0)>400){bodySkip(t[0],t[1]);paneled();}}},side:{id:'stop',label:T('x.stop'),act:bodyStop}};
 const to=s=>({id:'next:'+s.key,to:s,label:s===here?T('go.closer'):goName(s),act:()=>stopGo(s)}),hall={id:'hall',label:T('go.back.hall'),act:()=>bodyGo('hall',TREE.home)},earth={id:'earth',label:T('go.earth'),act:()=>bodyGo('hall',TREE.TOP)};
 const N=X.net?fullNet():null,more=N&&!(N.closer&&here&&here.lw<at-.35&&here.end===id)?[{id:'fill',label:T(N.closer?'x.net.closer':'x.net.all'),act:N.act}]:[],so=chosen(),bodies=BODY.card==='body'||(BODY.card==='hall'&&at<ABOVE);
 if(so&&so!==o||(so&&bodies))return{kind:'way',main:{id:'into:'+so,label:T('go.on',bodyOf(X.who,so).toLowerCase()),act:()=>goPress(so)},side:{id:'mate:all',label:T('x.net.whole'),act:()=>netPress('')}};
 if(BODY.card==='body')return{kind:'hall',net:true,side:hall,more};
 const close=here&&here.lw<at-.35&&F0(here),down=L.find(s=>lwOf(s)<at-.06&&F0(s)&&(s!==here||close)),up=L.filter(s=>lwOf(s)>at+AWAY-.001&&F0(s)&&s.key!=='body'&&s!==here).pop();
 const back=!up?null:up.key==='hall'&&o?hall:{id:'back',label:T('x.back'),act:()=>stopGo(up)};
 if(at>=ABOVE&&at<CARDS[4][0])return{kind:'out',main:{id:'next:hall',label:T('go.hall'),act:()=>bodyGo('hall',TREE.home)},side:earth,more};
 if(at<ABOVE&&(!o||BODY.card==='hall'))return{kind:'hall',net:X.net&&NETCARD.net()==='body',main:!o&&down&&down.key!=='body'?to(down):null,side:at<TREE.home-.1?hall:earth,more};
 if(!o&&down)return{kind:'out',main:to(down),side:back||{id:'straight',label:T('go.straight'),act:()=>bodySkip('hall',TREE.home)},more};
 if(down){const W=o&&WAYS[o],own=!f&&here&&here.end!=='hall'&&!close?Object.keys((W&&W.forks)||{}).find(k=>beside(W,k)&&here.lw<W.forks[k].from+.01&&!L.some(s=>s!==here&&s.end===here.end&&s.lw<W.forks[k].from+.01&&s.lw>here.lw)):'',e=own&&`${w}.${o}.${own}`,s=own&&stopsOf(e).find(s=>s.end===e);return{kind:'way',main:to(down),alt:s?{id:'next:'+s.key,label:goName(s),act:()=>bodyGo(e,s.lw)}:undefined,side:back,more};}
 const F=o&&!f&&!WAYS[o].building?Object.keys(WAYS[o].forks||{}).filter(k=>!beside(WAYS[o],k)):[];if(F.length){const B=F.map(k=>{const e=w+'.'+o+'.'+k,s=stopsOf(e).find(s=>s.end===e&&s.lw<at-.06);return s&&{id:'next:'+s.key,label:goName(s),act:()=>bodyGo(e,s.lw)};}).filter(Boolean);if(B.length)return{kind:'way',main:B[0],alt:B[1],side:back,more};}
 return{kind:'end',main:hall,side:back===hall?null:back,more};
}
const cardTitle=(k,w)=>(hasT('card.'+k+'.title')?T('card.'+k+'.title'):hasT('stop.'+k)?T('stop.'+k):WAYS[k]?bodyOf(w,k):'');
function wordsNow(){
 const go=goingTo(),id=go?go[0]:hereEnd(),[w,o]=endOf(id);
 if(go){const k=BODY.card;return{kick:T('x.going'),title:k==='body'?T('x.body.'+w):k==='close'?bodyOf(w,o):cardTitle(k,w),text:'',fact:'',is:'',src:''};}
 const S=ownStops(stopsOf(id)),i=S.findIndex(s=>s===stopsOf(id)[BODY.stop]),out=OUTSTOPS.filter(s=>s[0]!=='austria'),j=out.findIndex(s=>BODY.card===s[0]),so=X.net&&X.sel.startsWith('body:');
 const more=o&&!endOf(id)[2]?Math.max(0,...Object.keys(WAYS[o].forks||{}).filter(k=>!beside(WAYS[o],k)).map(k=>ownStops(stopsOf(`${w}.${o}.${k}`)).length-S.length)):0,kick=BODY.card==='body'||(so&&chosen()!==''&&chosen()!==o)?T('x.body.'+(o?w:X.who)):o&&i>=0?(S.length>1?T('x.of',bodyOf(w,o),i+1,S.length+more):T('x.body.'+w)):j>=0?T('x.of',T('x.wayin'),j+1,out.length+1):T(BODY.card==='austria'?'x.wayin':'stop.hall');
 const N=X.net&&!NETSHOW.off&&!(o&&NETCARD.net()==='body'&&BODY.card==='close'&&!inBody(o))&&NETCARD.words(X.sel);if(N)return{kick,...N};
 const k=BODY.card||'hall',c='card.'+k,t=(...K)=>{for(const x of K)if(hasT(x))return T(x);return'';};
 if(k==='close'){const x='card.close.'+o;const own=SHAPED.includes(o)?'':'card.close.own';return{kick,title:bodyOf(X.who,o),text:t(x+'.text','card.close.text'),fact:t(x+'.fact'),is:t(x+'.is',own+'.is','card.close.is'),src:t(x+'.src',own+'.src','card.close.src')};}
 if(k==='hall'&&(stopsOf(id)[BODY.stop]||{}).key==='figurines')return{kick:T('stop.figurines'),title:T(c+'.title'),text:T('card.figurines.text'),fact:'',is:T(c+'.is'),src:T(c+'.src')};
 return{kick,title:cardTitle(k,X.who),text:t(c+'.text'),fact:t(c+'.fact'),is:t(c+'.is'),src:t(c+'.src')};
}
const FIRST=[/$^/,/^(?:[\s\S]*?[.!?](?=\s|$)\s*){1,2}/,/^[\s\S]*?[.!?](?=\s|$)/],firstOf=t=>{const m=LAID.cut&&FIRST[LAID.cut].exec(t||'');return m?m[0].trim():t||'';},factOut=()=>LAID.cut>1||(LAID.cut&&X.net),cutNow=c=>!!LAID.cut&&(firstOf(c.text)!==c.text||(LAID.cut>1&&!!c.fact));
const SHAPED=['stomach','gut','colon'];
const LIGHT='#c9d4e3',fits=(ctx,t,W,px,least,weight)=>{while(px>least&&(setFont(ctx,vfont(px,weight)),textW(ctx,t)>W))px-=2;return px;};
const oneLine=(ctx,t,x,y,W,px,least,col,weight)=>{px=fits(ctx,t,W,px,least,weight);return textBlock(ctx,t,x,y,W,px,Math.round(px*1.32),col,weight,2);};
const LAID={z:1,bare:false,cut:0,gap:0};
const wordsRow={
 html(){
 const c=wordsNow(),line=(col,dash)=>`<svg width="34" height="8" style="flex:none"><line x1="2" y1="4" x2="32" y2="4" stroke="${col}" stroke-width="3" stroke-linecap="round"${dash?' stroke-dasharray="6 6"':''}/></svg>`;
 const rest=!!(c.text||c.is||c.dots);
 return`<div class="said${BODY.long?' all':''}"><p class="kick">${esc(c.kick)}</p><h3>${esc(c.title)}</h3>${c.text?`<p class="text">${esc(c.text)}</p>`:''}${rest?`<button type="button" class="btn read" data-act="long" aria-expanded="${!!BODY.long}">${esc(T(BODY.long?'x.less':'x.read'))}</button>`:''}${(c.keys||[]).map(([col,dash,t])=>`<p class="key">${line(col,dash)}${esc(t)}</p>`).join('')}${c.dots?`<p class="rest dots">${c.dots.map(([col,t])=>`<span style="white-space:nowrap"><span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${col};box-shadow:0 0 0 1px rgba(0,0,0,.35);margin-right:7px;vertical-align:-1px"></span>${esc(t)}</span>`).join('')}</p>`:''}${c.fact?`<p class="fact">${esc(c.fact)}</p>`:''}${c.is?`<p class="rest is">${esc(c.is)}</p>`:''}</div>`;
 },
 get acts(){return{'data-act="long"':()=>{BODY.long=!BODY.long;sfxAct('step','trip',null);renderAll();}};},
 draw(ctx,P,x,y,W){
 const c=wordsNow(),y0=y,z=LAID.z,cut=cutNow(c);if(XR.main&&P===XR.main)P.tick=[40,Math.round(y)-8,944,140];
 let wr=0;if(cut){setFont(ctx,vfont(TYPE.kick,700));wr=Math.round(textW(ctx,T('x.read')))+44;tileB(ctx,P,{id:'words',label:T('x.read'),act:sheet('words')},x+W-wr,y-14,wr,62,TYPE.kick);}
 setFont(ctx,vfont(fits(ctx,c.kick,W-wr-20,Math.round(TYPE.kick*z),40,700),700));ctx.fillStyle=VC.cyan;ctx.fillText(fitText(ctx,c.kick,W-wr-20),x,y);y+=64*z;oneLine(ctx,c.title,x,y,W,Math.round(TYPE.title*z),46,VC.ink,700);y+=86*z;
 if(c.text){const h=textBlock(ctx,firstOf(c.text),x,y,W,Math.round(TYPE.text*z),Math.round(TYPE.text*1.32*z),VC.ink,400,7);if(cut)P.regions.push({id:'words',x:x-6,y:y-4,w:W+12,h:h+4,fn:sheet('words')});y+=h+18*z;}
 for(const[col,dash,t]of c.keys||[]){ctx.strokeStyle=col;ctx.lineWidth=8;ctx.lineCap='round';ctx.setLineDash(dash?[14,15]:[]);ctx.beginPath();ctx.moveTo(x+4,y+28);ctx.lineTo(x+92,y+28);ctx.stroke();ctx.setLineDash([]);y+=oneLine(ctx,t,x+116,y,W-116,Math.round(TYPE.text*z),46,VC.ink,400)+8*z;}
 if(c.dots){let u=x;const h=64*z;setFont(ctx,vfont(Math.round(TYPE.text*z),400));for(const[col,t]of c.dots){const w=48+textW(ctx,t);if(u>x&&u+w>x+W){u=x;y+=h;}ctx.fillStyle=col;ctx.beginPath();ctx.arc(u+15,y+26,14,0,2*Math.PI);ctx.fill();ctx.fillStyle=VC.ink;ctx.fillText(t,u+44,y);u+=w+34;}y+=h+8*z;}
 if(c.fact&&!factOut()){ctx.fillStyle=VC.cyan;ctx.fillRect(x,y+2,7,60*z);y+=Math.max(64*z,oneLine(ctx,c.fact,x+26,y+4,W-26,Math.round(TYPE.text*z),46,VC.ink,700))+14*z;}
 if(c.is&&!LAID.bare)y+=oneLine(ctx,c.is,x,y,W,Math.round(TYPE.text*z),48,LIGHT,400)+6;
 return y-y0;
 },gap:22,
};
const TYPE={kick:50,title:64,text:50,btn:50};
function tileB(ctx,P,b,x,y,w,h,px=TYPE.btn){
 const pad=b.pad||0,w1=w-pad;let L=[b.label],p=fits(ctx,b.label,w1-30,px,Math.min(px,48),700);if(textW(ctx,b.label)>w1-30&&b.label.includes(' ')){const Q=b.label.split(' ');let best=1e9;for(let i=1;i<Q.length;i++){const s=[Q.slice(0,i).join(' '),Q.slice(i).join(' ')],m=Math.max(textW(ctx,s[0]),textW(ctx,s[1]));if(m<best){best=m;L=s;}}p=fits(ctx,textW(ctx,L[0])>textW(ctx,L[1])?L[0]:L[1],w1-24,Math.min(px,Math.floor((h-8)/2.14)),30,700);}else if(textW(ctx,b.label)>w1-30)p=fits(ctx,b.label,w1-24,px,30,700);
 rr(ctx,x,y,w,h,18);ctx.fillStyle=b.big?VC.cyan:b.on?'rgba(70,217,255,0.26)':'rgba(149,166,189,0.10)';ctx.fill();if(!b.big){ctx.lineWidth=b.flash?7:b.on?4:2.5;ctx.strokeStyle=b.flash?'#ffffff':b.on?VC.cyan:'rgba(201,212,227,0.50)';ctx.stroke();}
 setFont(ctx,vfont(p,700));ctx.fillStyle=b.big?'#04131c':VC.ink;ctx.textBaseline='middle';ctx.textAlign='center';L.forEach((t,i)=>ctx.fillText(fitText(ctx,t,w1-12),x+pad+w1/2,y+h/2+2+(i-(L.length-1)/2)*p*1.08));ctx.textAlign='left';ctx.textBaseline='top';
 P.regions.push({id:b.id,x,y,w,h,fn:b.act});
}
const buttons=(items,o={})=>({
 gap:o.gap===undefined?16:o.gap,only:o.only,items,
 html(){const L=items();return L.length?`<div class="row" style="grid-template-columns:${o.n?`repeat(${o.n},minmax(0,1fr))`:L.map(b=>`minmax(0,${b.part||1}fr)`).join(' ')}">${L.map((b,i)=>`<button type="button"${o.from&&!i?` style="grid-column:${o.from}"`:''} class="btn${b.big?' primary big':b.tall?' big':''}${b.small?' small':''}" data-act="${esc(b.id)}"${b.on===undefined?'':` aria-pressed="${!!b.on}"`}>${esc(b.label)}</button>`).join('')}</div>`:'';},
 get acts(){const A={};for(const b of items())A[`data-act="${esc(b.id)}"`]=b.act;return A;},
 draw(ctx,P,x,y,W){
 const L=items(),h=o.h||104,g=14,n=o.n||L.length,all=L.reduce((s,b)=>s+(b.part||1),0);let bx=x,by=y;if(!L.length)return-(this.gap);
 L.forEach((b,i)=>{if(o.n&&i&&i%n===0){bx=x;by+=h+g;}const w=o.n?(W-g*(n-1))/n:(W-g*(L.length-1))*(b.part||1)/all;tileB(ctx,P,b,bx,by,w,h,o.px);bx+=w+g;});
 return by-y+h;
 },
});
const says=(text,o={})=>({gap:14,only:o.only,when:o.when,html:()=>(o.head?`<h3>${esc(text())}</h3>`:`<p class="${o.cls||(o.weight?'ask':o.col?'is':'')}">${esc(text())}</p>`),draw:(ctx,P,x,y,W)=>(o.skip&&o.skip())?-14:textBlock(ctx,text(),x,y,W,Math.round((o.px||TYPE.text)*LAID.z),Math.round((o.px||TYPE.text)*1.32*LAID.z),o.col||VC.ink,o.weight||400,o.lines||3)});
const choice=(label,items)=>({gap:22,html:()=>segHtml({seg:T(label),items},new Map()),get acts(){const A={};for(const b of items())A[itemAttrs(b)]=b.act;return A;},
 draw(ctx,P,x,y,W){const h=96,L=items(),a=284,w=(W-a-12*(L.length-1))/L.length;setFont(ctx,vfont(fits(ctx,T(label),a-14,TYPE.text,40,400)));ctx.fillStyle=VC.ink;ctx.fillText(T(label),x,y+22);L.forEach((b,i)=>tileB(ctx,P,b,x+a+i*(w+12),y,w,h));return h;}});
const press=(id,label,act,o)=>({id,label,act:()=>{BODY.knows=true;act();},...o});
const goes=(L,at)=>L.map(o=>press('go:'+o,T('organ.'+o),()=>{BODY.sheet='';goPress(o);},at===undefined?{}:{on:at===o})),CLOSED=()=>CLOSE.filter(o=>!DEEP5.includes(o)&&(!WAYS[o].figs||WAYS[o].figs.includes(X.who)));
const zooms=()=>[press('out',T('x.out'),()=>bodyStep1(-1)),press('in',T('x.in'),()=>bodyStep1(1))],shut=()=>buttons(()=>[big(press('shut',T('x.shut'),sheet(BODY.sheet)))],{gap:0});
const pageIs=()=>(BODY.xr?0:LEAF.side()?1:2),placed=()=>goingTo()||[HAND.rail.id,HAND.lw],netHere=()=>{const[e,lw]=placed(),[,o,f]=endOf(e);return NETMAP.at({at:o||'hall',fork:f||'',organ:''},lw+.30).on.some(p=>p[1]>=.5);},atBodies=()=>{const[e,lw]=placed(),o=endOf(e)[1];return lw<ABOVE&&lw>(o?WAYS[o].hand||-1.1:-1.1)-.02;};
const netItems=()=>[['on',true],['off',false]].map(([k,v])=>press('net:'+k,T('x.net.'+k),()=>bodyNet(v),{on:X.net===v}));
const inOrgan=()=>!!endOf(goingTo()?goingTo()[0]:hereEnd())[1]&&BODY.card!=='body'&&BODY.card!=='hall';
const SHEETS={
 more:()=>[says(()=>T(inOrgan()?'x.others':'x.more'),{head:true,px:60,weight:700,lines:1}),buttons(()=>goes(inOrgan()?[...DEEP5,...CLOSED()]:CLOSED(),endOf(hereEnd())[1]||''),{n:3,h:100,gap:26}),shut()],
 options:()=>[says(()=>T('x.options'),{head:true,px:60,weight:700,lines:1}),
 choice('x.who',()=>['w','m'].map(w=>press('who:'+w,T('x.who.'+w),()=>bodyWho(w),{on:X.who===w}))),
 choice('x.pace',()=>PACES.map(k=>press('pace:'+k,T('x.pace.'+k),()=>{HAND.speed=k;sfxAct('step','trip',null);paneled();},{on:HAND.speed===k}))),
 choice('x.step',zooms),...(X.net&&!netHere()?[choice('x.net',netItems)]:[]),...(HAND.lw<ABOVE&&!netHere()&&!X.net?[says(()=>T('x.net.not'),{col:LIGHT})]:[]),says(()=>T(BODY.xr?'x.stick':LEAF.touch()?'x.fingers':'x.wheel'),{col:LIGHT}),shut()],
 words:()=>{const c=wordsNow();return[says(()=>c.title,{head:true,px:60,weight:700,lines:2}),says(()=>c.text,{lines:12}),...[c.fact,c.is].filter(Boolean).map((t,i)=>says(()=>t,{lines:3,col:i?LIGHT:''})),shut()];},
 sources:()=>{const c=wordsNow();return[says(()=>T('x.sources'),{head:true,px:60,weight:700,lines:1}),...[...(X.net?[c.fact]:[]),c.is,...String(c.src||'').split('\n')].filter(Boolean).map((t,i)=>says(()=>t,{px:46,lines:14,col:i?LIGHT:''})),shut()];},
};
function troubles(){
 const o=endOf(HAND.end)[1],lost=WINGS.failed(o),off=X.net&&!goingTo()&&NETSHOW.off,R={lost:[],off:[]};
 if(lost)R.lost.push(says(()=>T('x.failed',o?bodyOf(X.who,o):T('stop.'+(lost==='globe'?'earth':'vienna')))),buttons(()=>[press('again',T('x.retry'),()=>{WINGS.again(lost);paneled();})],{h:90}));
 const m=off&&off.near&&off.near.at&&nextNow().main,there=m&&m.to&&(([e,l])=>m.to.end===e&&Math.abs(lwOf(m.to)-l)<.4)(nearTo(off.near));
 if(off)R.off.push(...(off.why?[says(()=>off.why,{cls:'off',skip:()=>LAID.cut&&!!(off.near&&off.near.at)})]:[]),...(off.near&&off.near.at&&!there?[buttons(()=>[press('near',T('x.net.near',off.near.label||''),()=>bodyNear(off.near))],{h:96,gap:24})]:[]));
 return R;
}
const goneRow={gap:16,html:()=>'<div class="gone" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>',draw(ctx,P,x,y,W){P.gone=[x,y,W];return 14;}};
const aimRow={only:'xr',gap:26,when:()=>!BODY.knows&&!goingTo(),draw(ctx,P,x,y,W){
 const h=84,m=y+h/2;rr(ctx,x-4,y,W+8,h,18);ctx.fillStyle='rgba(70,217,255,0.15)';ctx.fill();ctx.lineWidth=5;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=VC.cyan;
 ctx.beginPath();ctx.ellipse(x+48,m-9,23,13,-.25,0,7);ctx.moveTo(x+38,m+4);ctx.lineTo(x+29,m+28);ctx.moveTo(x+56,m+2);ctx.lineTo(x+46,m+27);ctx.stroke();ctx.setLineDash([1,12]);ctx.beginPath();ctx.moveTo(x+84,m-17);ctx.lineTo(x+122,m-26);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle=VC.cyan;ctx.beginPath();ctx.moveTo(x+57,m+6);ctx.lineTo(x+74,m+10);ctx.lineTo(x+62,m+21);ctx.fill();
 const px=fits(ctx,T('x.aim'),W-164,50,40,700);setFont(ctx,vfont(px,700));ctx.fillStyle=VC.ink;ctx.textBaseline='middle';ctx.fillText(T('x.aim'),x+146,m+2);ctx.textBaseline='top';return h;}};
const card=(of,mid,foot)=>{const H=L=>L.filter(r=>r&&r.html&&!(r.when&&!r.when())).map(r=>r.html()).join('');return{only:'page',html:()=>`<div class="in-mid" data-of="${esc(of)}">${H(mid)}</div><div class="in-foot">${H(foot)}</div>`,get acts(){const A={};for(const r of[...mid,...foot])if(r&&r.acts)Object.assign(A,r.acts);return A;}};};
const netOffered=()=>netHere();
const netSwitch={only:'page',html:()=>`<button type="button" class="btn netsw" data-act="net" aria-pressed="${X.net}"><i></i><span>${esc(netWord())}</span></button>`,get acts(){return{'data-act="net"':()=>bodyNet(!X.net)};}};
const PANES={
 body:()=>{
 const xr=L=>L.map(r=>({...r,only:'xr'})),S=SHEETS[BODY.sheet];if(S){const L=S();return[card(BODY.sheet,L.slice(0,-1),L.slice(-1)),...xr(L)];}
 const N=nextNow(),go=goingTo(),o=endOf(go?go[0]:hereEnd())[1],b2=(b,x)=>press(b.id,b.label,b.act,x),T1=troubles(),more=N.more||[],small=b=>({...b,small:true});
 const mates=X.net&&!NETSHOW.off&&!go?NETCARD.more(X.sel,netGo).filter(r=>!(N.side&&N.side.id==='mate:all'&&r.items&&r.items[0].id==='mate:all')).map(r=>(r.words?says(()=>r.words,{col:LIGHT}):buttons(()=>r.items.map(b=>b2(b,{on:b.on})),{n:r.n,h:r.h||84}))):[];
 const ask=says(()=>T(N.net?(LEAF.touch()&&!BODY.xr?'x.choose.tap':'x.choose.net'):BODY.figure?'x.choose.'+X.who:'x.choose'),{weight:700,lines:2}),five=[...goes(DEEP5),press('more',T('x.more'),sheet('more'))];
 const main=[N.main,N.alt].filter(Boolean).map((b,i)=>({...b2(b),big:N.kind!=='ride'&&!i,tall:true,part:2})),side=N.side&&b2(N.side,{part:1,tall:true});
 const five5=N.kind==='end'&&LEAF.tall(),line=(L,x)=>buttons(()=>L.map(b=>({...b,tall:false,small:true})),x),out=N.kind==='hall'?[...more.map(b=>b2(b)),...(N.main?[b2(N.main)]:[]),...(side?[side]:[])]:[],last=[...(out.length===1?out:[]),...lastItems(five5)];
 const foot=N.kind==='hall'?[ask,buttons(()=>five.map(b=>({...b,big:false,tall:true})),{n:3}),...(out.length>1?[line(out)]:[])]
 :[...(go||five5?[buttons(()=>goes(DEEP5,o),{n:3})]:[]),...(more.length?[line(more.map(b=>b2(b)))]:[]),buttons(()=>[...main,...(side?[side]:[])])];
 const page=card(go?'go':BODY.card+BODY.stop+X.net+X.sel,[...T1.lost,wordsRow,...mates,...T1.off],[...(go?[goneRow]:[]),...foot,line(last,go?{n:3,from:3}:{})]);
 const R=[aimRow,wordsRow,...mates];
 R.push(...T1.lost,...T1.off);if(go)R.push(goneRow,buttons(()=>[...main,side],{h:124,gap:0}));
 else if(N.kind==='hall')R.push(...(N.net||!BODY.knows?[]:[ask]),buttons(()=>five,{n:3,h:98}),switches,...(out.length>1?[buttons(()=>out,{h:92,gap:0})]:[]));
 else{
 if(N.kind==='end'&&!(X.net&&X.sel))R.push(buttons(()=>goes(DEEP5.filter(k=>k!==o)),{n:4,h:92}));R.push(switches);
 const fork=main.length>1,over=[...(fork&&side?[side]:[]),...more.map(b=>b2(b))];if(over.length)R.push(buttons(()=>over,{h:88}));
 R.push(buttons(()=>(fork?main:side?[main[0],N.kind==='out'?{...side,part:2}:side]:main.slice(0,1)),{h:124,gap:0}));
 }
 return[page,...xr(R)];
 },
 bar:()=>[
 {seg:T('x.look'),items:looks,only:'page',cls:flashed()?'look flash':'look',when:atBodies},{...netSwitch,when:netOffered},{seg:T('x.step'),items:zooms,only:'page',cls:'zoom'},
 {only:'xr',items:footItems,draw(ctx,P,x,y,W){
 const L=footItems(),h=96,g=14;let px=TYPE.btn+2,w;do{px-=2;setFont(ctx,vfont(px,700));w=L.map(b=>textW(ctx,b.label)+40);}while(px>28&&w.reduce((s,v)=>s+v+g,-g)>W);const more=(W-w.reduce((s,v)=>s+v+g,-g))/L.length;let a=x;
 L.forEach((q,i)=>{tileB(ctx,P,q,a,y,w[i]+more,h,px);a+=w[i]+more+g;});return h;}},
 ],
};
const lastItems=all=>{const go=goingTo(),o=endOf(go?go[0]:hereEnd())[1];return[...(go||!o||nextNow().kind==='hall'?[]:[press('more',T(all?'x.more':'x.others'),sheet('more'),{on:BODY.xr&&BODY.sheet==='more'?true:undefined})]),...(go?[]:[press('sources',T('x.sources'),sheet('sources'),{on:BODY.xr&&BODY.sheet==='sources'?true:undefined})]),press('options',T('x.options'),sheet('options'),{on:BODY.xr&&BODY.sheet==='options'?true:undefined})];};
const switches={only:'xr',gap:16,when:()=>atBodies()||netOffered(),draw(ctx,P,x,y,W){
 const A=atBodies()?looks():[],N=netOffered(),h=104,wn=N?(A.length?384:W):0,wa=A.length?(W-(N?wn+14:0)-8*(A.length-1))/A.length:0;A.forEach((b,i)=>tileB(ctx,P,{...b,flash:b.on&&flashed()},x+i*(wa+8),y,wa,h,48));
 if(N){const a=x+W-wn,m=y+h/2;tileB(ctx,P,{id:'net',label:netWord(),act:press('net','',()=>bodyNet(!X.net)).act,on:X.net,pad:84},a,y,wn,h,48);rr(ctx,a+16,m-21,70,42,21);ctx.fillStyle=X.net?VC.cyan:'#6c7d94';ctx.fill();ctx.beginPath();ctx.arc(a+(X.net?65:37),m,16,0,7);ctx.fillStyle='#fff';ctx.fill();}return h;}};
const flashed=()=>BODY.flash>0;
const netWord=()=>{const[e,lw]=placed(),[,o,f]=endOf(e),N=NETMAP.at({at:o||'hall',fork:f||'',organ:''},lw+.30),on=N.on.reduce((a,b)=>(a&&a[1]>=b[1]?a:b),null),k='x.net.is.'+(on?on[0]:'');return T(hasT(k)?k:'x.net');};
function looks(){return LOOKS.map(k=>press('look:'+k,T('x.look.'+k),()=>bodyLook(k),{on:lookSeen()===k}));}
function footItems(){if(xrPanels()!=='shown')return[...(atBodies()?looks():[]),...(netOffered()?[press('net',netWord(),()=>bodyNet(!X.net),{on:X.net})]:[])];const N=nextNow(),one=N.kind==='hall'?[...(N.more||[]),N.main,N.side].filter(Boolean):[];return[...(one.length===1?[press(one[0].id,one[0].label,one[0].act)]:[]),...lastItems(N.kind==='end'&&!!endOf(hereEnd())[1])];}
//#use segHtml itemAttrs
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst XS STEP orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl
//#use xOk~2 xApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
//#use _rc pickAt
const X={tw:0,tm:0,tab:TABS[0][0],scene:SCENES[0][0],ctl:{},t0:0,turn:'off',...xFirst()};
const handOn=t=>handOf(t,{gate:WINGS.gate,wide:WINGS.wide,clock:()=>performance.now()<HANDS.till}),HANDS={till:0};let TREE=TREES.page,HAND=handOn(TREE);
const BODY={xr:false,eye:0,open:0,glass:0,net:0,kind:{},dark:0,next:null,veil:null,told:'',sent:0,hands:{page:HAND},first:true,waited:0,say:{},mode:'',lift:0,up:'',snap:false,netAt:''};
BODY.stop=0;BODY.card='hall';BODY.head='';BODY.sheet='';BODY.knows=false;BODY.looked=0;BODY.going=false;BODY.opened=false;BODY.lwas=0;BODY.near='';BODY.names={w:0,m:0};BODY.goes=0;BODY.lit=0;BODY.ring=0;BODY.figure='';BODY.auto='';BODY.flash=0;BODY.rest=0;BODY.keyed=0;BODY.long=false;const KINDS=['open','head','skull','arm'];for(const w of['w','m'])for(const k of KINDS)BODY.kind[w+k]=0;
const sm01=x=>(x<=0?0:x>=1?1:x*x*(3-2*x)),toward=(a,b,d)=>(a<b?Math.min(b,a+d):Math.max(b,a-d));
function bodyHand(){
 const xr=!!(XR.on||GL.seat),up=XR.on?GL.rig.position.y:BODY.xr&&BODY.eye||1.6,eye=!xr?0:up>.9&&up<2.1?Math.round(up*20)/20:1.6;
 if(xr===BODY.xr&&eye===BODY.eye)return;
 const end=HAND.end,home=end==='hall'&&Math.abs(HAND.goal-TREE.home)<.02,lw=HAND.goal,pace=HAND.speed,ride=HAND.riding&&!home,now=HAND.lw;BODY.xr=xr;BODY.eye=eye;TREE=TREES.of(xr,eye);HAND=handOn(TREE);HAND.speed=pace;HAND.jump(end,home?TREE.home:ride?now:lw);if(ride)HAND.go(end,lw);told(true);
}
const saidNow=go=>[go?go.join():hereEnd()+(N=>[N.kind,N.main?.id,N.side?.id,N.more&&N.more.length].join())(nextNow()),BODY.stop,BODY.card,X.who,X.look,X.net?X.sel+(go?'':NETSHOW.off?NETSHOW.off.why+(NETSHOW.off.near?NETSHOW.off.near.net:''):NETCARD.net()):'',atBodies(),netHere(),lookSeen(),WINGS.failed(endOf(HAND.end)[1])].join('|');
function told(quiet){const n=BODY.next;X.at=n?n[0]:HAND.end;X.lw=Math.round(1000*(n?n[1]:HAND.goal))/1000;if(X.at!=='hall')X.who=X.at[0];arrives();leaves();if(!quiet)paneled();}
function leaves(){if(!BODY.auto)return;const o=endOf(X.at)[1];if(X.sel!==BODY.auto)BODY.auto='';else if(inBody(o)!==BODY.auto.slice(5)||X.lw>restOf(o)+.16||cardAt(X.at,X.lw)==='body'){X.sel=BODY.auto='';BODY.over='';$('#tip').style.opacity=0;}}
function standing(go,at){const L=stopsOf(at),lw=go?go[1]:HAND.lw;BODY.card=cardAt(at,lw);BODY.stop=stopOf(L,BODY.card,endOf(at)[1],lw);return L;}
function paneled(){{const go=goingTo();standing(go,go?go[0]:hereEnd());}WINGS.view.turned=performance.now()+1500;if(XR.on){BODY.unsaid=true;updateExtraLabels();return;}const t0=performance.now();BODY.unsaid=false;LEAF.kept(renderAll);STALLS.did('the panel told',t0);}
function bodyGo(end,lw,sound='whoosh',quiet=false){const t0=performance.now();BODY.quiet=quiet;BODY.went=t0;BODY.long=false;BODY.rest=0;HAND.go(end,lw);STALLS.did('the way to '+end,t0);told();if(sound)sfxAct(sound,'trip',null,{dur:.8});}
function bodyStop(){BODY.next=null;HAND.touch();told();BODY.rest=-performance.now();}
function bodySkip(end,lw){BODY.next=[end,lw];BODY.long=false;BODY.rest=0;}
function bodyRest(n){
 if(!BODY.rest||BODY.xr||APP.mode!=='explore'||goingTo()||Math.abs(HAND.v)>.02||n-Math.abs(BODY.rest)<(BODY.rest<0?350:850))return;const cut=BODY.rest<0,lw=HAND.lw,h=TREE.home,end=hereEnd(),o=endOf(end)[1];BODY.rest=0;
 if(lw>h+.18||lw<h+.02&&lw>h-.02&&!o||!(BODY.card==='hall'||lw>h-.3)||BODY.test)return;if(o&&restOf(o)>lw-.04)return;const s=o&&lw<h-.14&&!cut&&BODY.wheels>0&&stopsOf(end).find(s=>s.lw<lw-.04);if(s)stopGo(s);else bodyGo('hall',h,'',true);
}
function bodyJump(end,lw){const t0=performance.now();HAND.jump(end,lw);BODY.unmet=BODY.snap=true;STALLS.did('there at once, '+end,t0);for(const k in BODY.kind)BODY.kind[k]=0;const[w,o]=endOf(end);if(o)BODY.kind[w+(WAYS[o].opens||'open')]=1;told();}
function bodyStand(end,lw,twist){bodyHand();HAND.twist=twist||0;BODY.next=null;if(X.net)BODY.netAt=endOf(end)[1]||'';bodyJump(end,lw);BODY.dark=0;}
const samePlace=(end,lw,to=.06)=>{const g=goingTo(),e=g?g[0]:hereEnd(),l=g?g[1]:HAND.lw;return e===end&&Math.abs(l-lw)<to;};
const inBody=o=>{const n={gut:'intestine',colon:'intestine',muscle:''}[o];return n===undefined?(NETDATA.body.organs.includes(o)?o:''):n;},noNet=()=>{X.net=false;X.sel=BODY.auto=BODY.over=BODY.netAt='';$('#tip').style.opacity=0;};
const tight=o=>!!inBody(o)&&restOf(o)<-.95;
function arrives(){
 const o=endOf(X.at)[1];if(!X.net||!o)return;const c=cardAt(X.at,X.lw);if(c==='body'||c==='hall'||X.lw>=-.3)return;if(BODY.netAt!==o||(tight(o)&&(c===o||c==='close')))return noNet();if((c===o||c==='close')&&inBody(o)&&(!X.sel.startsWith('body:')||X.sel===BODY.auto))X.sel=BODY.auto='body:'+inBody(o);
}
function ownLinks(){const[e,lw]=placed(),o=endOf(e)[1],c=cardAt(e,lw);return X.net&&o&&BODY.netAt===o&&(c===o||c==='close')&&inBody(o)?'body:'+inBody(o):'';}
function goPress(o,w=X.who){
 if(X.net&&BODY.netAt!==o)noNet();if(X.who!==w)X.who=w;const end=w+'.'+o,s=stopsOf(end).find(q=>q.key===o),lw=s?lwOf(s):restOf(o);
 if(samePlace(end,lw)){sfxAct('step','trip',null);paneled();return;}bodyGo(end,lw);
}
function bodyNet(v){
 if(X.net===v)return;const was=lookSeen();X.net=v;X.sel=BODY.auto='';BODY.netAt='';sfxAct(v?'rise':'whoosh','trip',null,{dur:1.2});if(v){const[e,lw]=placed(),[,o,f]=endOf(e),on=NETMAP.at({at:o||'hall',fork:f||'',organ:''},lw+.30).on.find(p=>p[1]>=.5);if(o&&lw<-.3&&cardAt(e,lw)!=='body')BODY.netAt=o;if(on&&on[0]==='body')X.sel=BODY.auto=ownLinks();
 const s=BODY.netAt===o&&tight(o)&&stopsOf(e).find(q=>q.key==='body');if(s){BODY.netAt=BODY.auto='';X.sel='body:'+inBody(o);bodyGo(s.end,s.lw);}}
 if(atBodies()&&lookSeen()!==was)BODY.flash=performance.now()+1600;paneled();
}
function bodyWho(w){
 BODY.figure=BODY.near=w;if(X.who===w){paneled();return;}X.who=w;const[,o,f]=endOf(HAND.riding?HAND.end:hereEnd());sfxAct('step','trip',null);if(o&&!FITS[w].site[o])bodyGo('hall',TREE.home);else if(o){X.sel='';bodySkip([w,o,f].filter(Boolean).join('.'),HAND.riding?HAND.goal:HAND.lw);}paneled();
}
const openedNow=()=>{const go=BODY.next||[HAND.end,HAND.riding?HAND.goal:HAND.lw];return!!endOf(go[0])[1]&&go[1]<-.3;};
const bareNow=(goal,o)=>X.net&&o==='brain'&&goal<-.2;
const stillNow=(goal,o)=>X.net&&X.look!=='open'&&!!o&&(WAYS[o].short?!!inBody(o):goal>-1.02&&(o==='muscle'||!!inBody(o))),lookSeen=()=>{const[e,lw]=placed();return bareNow(lw,endOf(e)[1])?'glass':X.look!=='closed'?X.look:openedNow()&&!stillNow(lw,endOf(e)[1])?'open':X.net?'glass':'closed';};
function bodyLook(k){if(k==='open'&&bareNow(placed()[1],endOf(placed()[0])[1])){X.look=k;return bodyNet(false);}if(k==='closed'&&X.look===k&&X.net&&!openedNow())return bodyNet(false);if(k==='closed'&&openedNow()){X.look=k;bodyGo('hall',TREE.home);return;}if(X.look===k)return;X.look=k;sfxAct(k==='glass'?'rise':'whoosh','trip',null,{dur:1.6});paneled();}
function bodyNudge(d,at){if(BODY.next||BODY.dark>.3)return;if(d>0)bodyAim(at);HAND.nudge(d,at);told(true);}
const _ac=[0,0,0],_am={at:[0,0,0],q:[0,0,0,1],k:1};
function bodyAim(at){
 const lw=HAND.lw,o0=endOf(HAND.end)[1];if(at&&BODY.locked&&performance.now()-BODY.wheel<700)return;BODY.locked=false;if(lw>.55||lw<-.28||(o0&&lw<TREE.home-.12))return;let best='',least=1e9;
 if(!at){if(!o0)best=X.who+'.'+(X.sel&&WAYS[X.sel]?X.sel:BODY.was||'heart');}
 else for(const w of['w','m'])for(const o of DEEP5){mountOf(w,o,_am);seen(_am.at,_ac);const e=w+'.'+o,d=Math.hypot(_ac[0]-at[0],_ac[1]-at[1])*(e===HAND.end? .7:1);if(d<least){least=d;best=e;}}
 if(best&&at)BODY.locked=lw<TREE.home;if(best&&!HAND.end.startsWith(best)){HAND.aim(best);X.who=best[0];}
}
const SEAT={at:0,w:0,h:0,to:[0,0,1,0,0],now:null,P:new Float64Array(11),z:1};
function pageSeat(dt){
 LEAF.step(HAND.lw);const c=GL.camera,v=c.view,Q=SEAT;if(GL.bare||!v||!v.enabled){Q.now=null;Q.z=1;return;}
 const n=performance.now(),w=v.fullWidth,h=v.fullHeight,to=Q.to,fresh=!Q.now||w!==Q.w||h!==Q.h;if(fresh||n-Q.at>250){
 Q.at=n;Q.w=w;Q.h=h;const wide=LEAF.side(),B=LEAF.free(),x0=B[0]+.015*w,x1=B[2]-.012*w,y1=wide?Math.min(.92*h,B[3]+.02*h):B[3],y0=wide?Math.max(.08*h,B[1]):56+.035*(y1-56),y2=wide?y1:y1-.035*(y1-56);
 const P=Q.P;TREES.page.rail('hall').at(TREES.page.home,P);const u=Math.pow(10,P[3]),sa=Math.sin(P[4]*D2R),ca=Math.cos(P[4]*D2R),D=c.position.length()||orbit.cur[2],t=Math.tan(c.fov*D2R/2);let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
 const see=(x,y,z)=>{x=(x-P[0])/u;y=(y-P[1])/u;z=(z-P[2])/u;const Y=y*ca-z*sa,d=(D-y*sa-z*ca)*t,X=w/2*(1+x/(d*c.aspect)),Y1=h/2*(1-Y/d);a0=Math.min(a0,X);a1=Math.max(a1,X);b0=Math.min(b0,Y1);b1=Math.max(b1,Y1);};
 for(const k of['w','m']){const F=FITS[k];see(F.x,FITS.plinth+F.tall,0);see(F.x-.45,0,0);see(F.x+.45,0,0);see(F.x,0,.45);}
 const Z=clamp(Math.max((a1-a0)/Math.max(80,x1-x0),(b1-b0)/Math.max(80,y2-y0)),.8,2);to[0]=(a0+a1)/2-Z*(x0+x1)/2;to[1]=(b0+b1)/2-Z*(y0+y2)/2;to[2]=Z;to[3]=wide?0:APP.mode==='explore'?clamp(.5-(52+y1)/(2*h),0,.3)*h:.21*h;to[4]=wide?w/2-(B[0]+B[2])/2:0;
 }
 if(fresh||BODY.test)Q.now=to.slice();else{const e=1-Math.exp(-Math.min(dt,.1)/.22);for(let i=0;i<5;i++)Q.now[i]+=(to[i]-Q.now[i])*e;}
 const k=sm01((HAND.lw+.55)/.38)*(1-sm01((HAND.lw-.12)/.4)),N=Q.now,xn=N[4],x=xn+(N[0]-xn)*k,y=N[3]+(N[1]-N[3])*k,Z=Q.z=1+(N[2]-1)*k;
 if(Math.abs(v.offsetX-x)>.3||Math.abs(v.offsetY-y)>.3||Math.abs(v.width-Z*w)>.3){c.setViewOffset(w,h,x,y,Z*w,Z*h);c.updateProjectionMatrix();}
}
function bodyMove(dt){
 if(!XR.on)pageSeat(dt);
 BODY.age=(BODY.age||0)+dt;STALLS.frame(BODY.xr,HAND.lw,WINGS.plan&&WINGS.plan.w?WINGS.plan.w.name:'');
 BODY.opened=openedNow();
 bodyHand();if(BODY.unsaid&&!XR.on)paneled();const c=orbit.cur;orbit.to=null;
 if(Math.abs(c[2]-3.6)>1e-5&&dt>0){const v=clamp(-Math.log(c[2]/3.6)/(1.5*dt),-1,1);if(v>0)bodyAim(null);HAND.push(v);BODY.pushed=true;c[2]=3.6;}else if(BODY.pushed){BODY.pushed=false;BODY.knows=true;HAND.let();told();}
 if(c[0]||c[1]){WINGS.view.turned=performance.now();HAND.turn(-c[0],c[1]);c[0]=c[1]=0;}c[3]=c[4]=c[5]=0;if(HAND.lw<.4)X.tw=X.tm=Math.round(HAND.user.azT);
 if(!BODY.veil){BODY.veil=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshBasicMaterial({color:0x05070b,side:THREE.BackSide,transparent:true,depthTest:false,depthWrite:false,fog:false}));BODY.veil.renderOrder=2000;BODY.veil.frustumCulled=false;BODY.veil.visible=false;GL.scene.add(BODY.veil);}
 const ar=LOOK.o.ar,to=BODY.next||[HAND.end,HAND.riding?HAND.goal:HAND.lw],[,o1,f1]=endOf(to[0]),Q=WINGS.view;BODY.waits=BODY.next?WINGS.busy(to[0],to[1]):HAND.held!==null?Math.max(.01,WINGS.making(HAND.end,HAND.goal),WINGS.busy(HAND.end,HAND.held-.02),WINGS.busy('hall',HAND.held+.02)):0;
 if(BODY.unmet&&!BODY.next&&!BODY.test){const b=WINGS.busy(HAND.end,HAND.lw);if(b){BODY.waits=b;BODY.dark=1;}else BODY.unmet=false;}
 Q.organ=o1||'';Q.fork=f1||'';Q.from=HAND.rail.organ||'';Q.fromFork=HAND.rail.fork||'';Q.lw=HAND.lw;Q.skip=!!BODY.next;Q.net=X.net;Q.moves=Math.abs(HAND.v)>1e-3;Q.goes=BODY.next?to[1]:HAND.goal;Q.goal=BODY.next?to[1]:HAND.held!==null?HAND.held+((Math.abs(HAND.held-HAND.lw)<.01?HAND.goal<HAND.lw:HAND.held<HAND.lw)?-.4:.4):HAND.riding?HAND.goal:Math.abs(HAND.lw-BODY.lwas)>1e-4?HAND.lw+1.5*Math.sign(HAND.lw-BODY.lwas):HAND.lw;BODY.lwas=HAND.lw;
 STALLS.part('the shell and the story, before the view');if(!HAND.riding){const t0=performance.now(),t1=t0+(BODY.xr? .7:3);while(TREE.warm(1)&&performance.now()<t1);STALLS.did('ways worked out ahead',t0);}
 WINGS.step(dt,BODY.xr,BODY.waits>0||(!HAND.riding&&BODY.late()),BODY.dark>=1);
 if(BODY.next&&(BODY.dark>=1||ar)&&!BODY.waits){const[e,lw]=BODY.next;BODY.next=null;bodyJump(e,lw);}
 BODY.dark=clamp(BODY.dark+(BODY.next&&!BODY.waits?dt/.22:-dt/.5),0,1);BODY.veil.visible=BODY.dark>.002&&!ar;BODY.veil.material.opacity=sm01(BODY.dark);if(BODY.veil.visible){BODY.veil.position.setFromMatrixPosition(GL.camera.matrixWorld);BODY.veil.scale.setScalar(Math.max(1,3*GL.camera.near));}
 {const t0=performance.now();HANDS.till=t0+(BODY.xr?1.5:5);HAND.step(Math.min(dt,.05));STALLS.did('the hand',t0);}
 const n=performance.now();if(BODY.wheel&&!BODY.rests&&n-BODY.wheel>200){BODY.rests=true;BODY.rest=n;told();}bodyRest(n);if(BODY.flash&&n>BODY.flash){BODY.flash=0;paneled();}
 const go=goingTo(),moves=!go&&!BODY.going&&Math.abs(HAND.v)>=.02,at=go?go[0]:hereEnd(),L=standing(go,at);
 if(n-BODY.looked>(moves?500:90)||!!go!==BODY.going){
 BODY.looked=n;BODY.going=!!go;const said=moves&&BODY.told?BODY.told:saidNow(go),head=X.net&&!go&&!NETSHOW.off?'net '+NETCARD.net():BODY.card+BODY.stop,fresh=said!==BODY.told;
 if(fresh||head!==BODY.head){BODY.told=said;BODY.head=head;if(fresh&&X.at!==HAND.end&&!HAND.riding){if(HAND.end==='hall')BODY.was=endOf(X.at)[1]||'';told(true);}if(fresh||!XR.on)paneled();}
 }
 const fail=WINGS.failed(endOf(to[0])[1]),wait=BODY.waits>0&&(BODY.waited+=dt)>.35;if(!(BODY.waits>0))BODY.waited=0;const o=BODY.say;o.stops=L;o.now=BODY.stop;o.end=at==='hall'?TREE.home:TREE.rail(at).bottom;o.lw=HAND.lw;o.on=APP.mode==='explore'?1:0;o.say=(fail&&(BODY.next||HAND.held!==null))||(wait&&(XR.on||!go))?T(fail?'x.failed':'x.coming',upper(comes(to))):'';o.share=fail?0:BODY.waits;o.ready=go&&!fail&&BODY.waited>.15?Math.max(.02,BODY.waits):0;o.gone=go?Math.max(.01,HAND.gone):0;LADDER.step(o);
 if(APP.mode!==BODY.mode){if(APP.mode==='story'&&BODY.mode){anew();if(HAND.end!=='hall'||Math.abs(HAND.lw-TREE.home)>.02)bodySkip('hall',TREE.home);}BODY.mode=APP.mode;if(APP.mode==='explore'){$('#btnMode').textContent=T('x.again');if(!XR.on&&n-BODY.keyed<2500)BODY.focus=3;}
 const F=HOST.focus;if(!XR.on&&F&&F.on&&F.on()){if(APP.mode==='story')F.text(true);else F.drawer(true);}}
 else if(BODY.focus&&APP.mode==='explore'&&!--BODY.focus){const b=document.querySelector('#explore .in-foot .btn');if(b)b.focus({preventScroll:true});}
 else if(APP.mode==='story'&&!(HOST.room&&HOST.room.inRoom&&HOST.room.inRoom())){if(XR.on)APP.enterExplore();else if(APP.playing&&APP.t>2.4)APP.playing=false;}
}
function anew(){X.look='closed';X.net=false;X.sel='';X.who='w';HAND.speed='normal';Object.assign(BODY,{sheet:'',long:false,figure:'',near:'',auto:'',over:'',flash:0,rest:0,was:''});}
const ASIDES={
 all:[[-.2,.16,0],[-.9,.12,.04],[-1.3,.16,.08],[-9,.16,.08]],nose:[[-1.5,0,0],[-2.2,.46,.62],[-2.8,.46,.62],[-3.2,.25,.30],[-3.9,0,0]],heart:[[-.95,0,0],[-1.3,.32,.12],[-2,.1,.05],[-3.6,0,0],[-5.8,0,0],[-6.12,.12,.10],[-6.7,.05,.05],[-7.7,.2,.15],[-8.3,.28,.2]],'heart.seam':[[-5.3,.05,.1],[-5.9,.05,.1],[-6.6,.12,.12]],
 'muscle.nerve':[[-4.9,.05,.05],[-5.4,.25,.2],[-5.8,.25,.2],[-6.6,0,0]],'muscle.skin':[[-5.6,0,0],[-6.8,.2,.05],[-7.2,.2,.05],[-7.9,0,0]],liver:[[-4.4,0,0],[-4.95,.15,.1],[-6.4,.1,.05],[-7.2,.18,.25],[-8.1,.22,.2]],'nose.virus':[[-6.8,0,0],[-7.2,.1,.06]],'nose.nucleus':[[-6.3,0,0],[-6.9,.15,.15]],brain:[[-6.5,0,0],[-7.1,.05,.1]],
};
const _as=[0,0,''],asideAt=(L,lw,i)=>{let k=0;while(k<L.length&&L[k][0]>lw)k++;if(!k)return L[0][i];if(k===L.length)return L[k-1][i];const a=L[k-1],b=L[k];return a[i]+(b[i]-a[i])*sm01((a[0]-lw)/(a[0]-b[0]));};
function aside(r,lw,dt){
 let x=0,y=0;if(BODY.xr&&APP.mode==='explore'&&lw<.3){const k=sm01((.3-lw)/.5),o=r.organ,f=r.fork,S=f&&ASIDES[o+'.'+f],T=o&&ASIDES[o];x=asideAt(ASIDES.all,lw,1);y=asideAt(ASIDES.all,lw,2);const L=S&&lw<S[0][0]+.3?S:T;if(L){x+=asideAt(L,lw,1);y+=asideAt(L,lw,2);}x*=k;y*=k;}
 const e=BODY.snap||BODY.test||!dt?1:1-Math.exp(-dt/.3);_as[0]+=(x-_as[0])*e;_as[1]+=(y-_as[1])*e;if(Math.abs(_as[0])<1e-4&&!x)_as[0]=0;if(Math.abs(_as[1])<1e-4&&!y)_as[1]=0;return _as;
}
const _ln=[0,0,0],_lq=[0,0,0,1],MELT=[-1.35,-1.6],BARE=[-1.12,-1.23],LEAVE=[-1.15,-1.35],LIDS=.95,ASIDE=1.1,OPENS={open:[-.45,-.74],head:[-.62,-.84],skull:[-.45,-.70],arm:[-.45,-.70]};
function bodyStep(S,dt){
 const P=HAND.pose,lw=P[3],O=TRIP.own,V=TRIP.view,r=HAND.rail,a=P[4]*D2R/2,b=P[5]*D2R/2,sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b);
 O.u=1;O.n++;O.f[0]=P[0];O.f[1]=P[1];O.f[2]=P[2];O.lw=lw;O.q[0]=sa*cb;O.q[1]=ca*sb;O.q[2]=sa*sb;O.q[3]=ca*cb;
 {const L=NETSAY.step(dt,X.net?1:0),A=aside(r,lw,dt);if(L[0]||L[1]||A[0]||A[1]){const w=Math.pow(10,lw);_ln[0]=(L[0]+A[0])*w;_ln[1]=(L[1]+A[1])*w;_ln[2]=0;_lq[0]=-O.q[0];_lq[1]=-O.q[1];_lq[2]=-O.q[2];_lq[3]=O.q[3];TRIP.turn(_lq,_ln,_ln);for(let i=0;i<3;i++)O.f[i]-=_ln[i];}}
 V.P=P;V.end=HAND.end;V.who=r.who;V.organ=r.organ;V.fork=r.fork;V.lw=lw;V.xr=BODY.xr;V.ar=!!LOOK.o.ar;V.tip=r.tip(lw);V.look=X.look;V.net=X.net;
 const goal=BODY.next?BODY.next[1]:HAND.riding?HAND.goal:lw,bare=bareNow(goal,r.organ),clear=X.look==='glass'||bare||(X.net&&X.look==='closed');if(bare&&lw<-.66)BODY.open=0;BODY.open=toward(BODY.open,X.look==='open'&&!bare&&BODY.glass<.02?1:0,dt/LIDS);BODY.glass=clear&&BODY.open>.02?BODY.glass:toward(BODY.glass,clear?1:0,BODY.glass<.02||X.look==='open'||(X.look==='closed'&&!X.net)||WINGS.sent('organs_glass')?dt/1.4:0);
 BODY.net=toward(BODY.net,X.net?1:0,dt/2.2);V.netOn=sm01(BODY.net);
 BODY.bare=toward(BODY.bare||0,X.net&&r.organ==='brain'?1:0,dt/1.2);V.bare=sm01(BODY.bare);
 {const m=r.organ&&r.W.melt||MELT,b=V.bare;for(const k of['shell','organs']){const l=SETS[k].world.lw;l[2]=m[0]+(BARE[0]-m[0])*b;l[3]=m[1]+(BARE[1]-m[1])*b;}const h=r.organ&&r.W.leave||LEAVE,l=SETS.hall.world.lw;l[2]=h[0];l[3]=h[1];}
 const still=stillNow(goal,r.organ),kind=r.organ?r.who+(r.W.opens||'open'):'',by=r.organ?OPENS[r.W.opens]||OPENS.open:OPENS.open,near=!still&&lw<(HAND.riding&&HAND.goal>=-.3?by[1]:BODY.kind[kind]>0?by[0]+.08:by[0]),leave=sm01((-.24-lw)/.34),glass=sm01(BODY.glass);
 const faced=r.W&&r.W.opens==='head'?Math.abs((((P[r.who==='m'?7:6]-HAND.twist-r.W.turn)%360)+540)%360-180)<(BODY.kind[kind]>0?40:14):true;
 ['w','m'].forEach((w,i)=>{
 const R=ROOT[w],on=P[8+i],other=P[9-i];R.turn=P[6+i];R.y=FITS.plinth+P[10];R.q[1]=Math.sin(R.turn*D2R/2);R.q[3]=Math.cos(R.turn*D2R/2);{const g=leave*sm01(other*1.2);R.x=FITS[w].x+Math.sign(FITS[w].x-FITS[w==='w'?'m':'w'].x)*ASIDE*g;R.on=lw>1.21||(g>.999&&lw<-.62)?0:1;}
 let shut=0;for(const k of KINDS){const n=w+k;if(!(bare&&n===kind&&BODY.glass<.999))BODY.kind[n]=toward(BODY.kind[n],n===kind&&near&&faced?1:0,dt/LIDS);
 const by=S[w+'_'+k]=BODY.kind[n];if(k!=='open')shut=Math.max(shut,by);}
 S[w+'_open']=Math.max(BODY.open*(1-shut),S[w+'_open']);
 S[w+'_glass']=glass;S['plinth_'+w]=R.turn;
 });
 NETSHOW.glass=glass;V.nets=NETSHOW.step(V,X.net,X.net?X.sel||(BODY.over&&(!BODY.xr||performance.now()-BODY.overAt<250)?BODY.over:''):'',dt);Object.assign(S,V.nets);
 {const go=goingTo(),s=stopsOf(HAND.end)[BODY.stop],only=r.organ&&r.W.short?r.organ:'',here=X.net||APP.mode!=='explore'?'':only?(lw<-.12&&BODY.lift>.5&&r.organ===BODY.up?only:''):!go&&s&&s.end!=='hall'&&Math.abs(lw-s.lw)<.16?s.key:'';if(here!==BODY.tagged||BODY.waits>0){BODY.tagged=here;BODY.tagsFor=0;}else BODY.tagsFor+=Math.min(dt,.1);if(here){TAGS.want=here;TAGS.lw=only?restOf(only):s.lw;}{S.tags_on=here&&BODY.tagsFor>.35?1:0;}}
 {const away=lw<SETS.hall.world.lw[3]||lw>3.34;if(away&&!BODY.away)FX.hide(false);BODY.away=away;}
 WINGS.drive(S,V,dt);S.hall_glass=glass;S.hall_roof=sm01((lw-.1)/.25)*(1-sm01((lw-.8)/.4));bodyPick(S,r,lw,dt);
 const h=Math.min(TREE.home,.02),shown=APP.mode==='explore'?sm01((lw-h+.16)/.10)*(1-sm01((lw-.12)/.13))*(1-(V.nets.net_body||0)):0;
 if(r.organ&&lw<h-.05)BODY.near='';for(const w of['w','m']){BODY.names[w]=toward(BODY.names[w],(BODY.near||X.who)===w?1:0,dt/.3);S['names_'+w]=sm01(BODY.names[w])*shown*(1-sm01(BODY.lift*2));}
 const to=BODY.next&&BODY.next[0]!=='hall'?BODY.next[0]:HAND.end,[w1,o1]=endOf(to),i1=o1?NAMES.list.indexOf(o1):-1,going=i1>=0&&APP.mode==='explore'&&lw>-.5&&(HAND.held!==null||!!BODY.next||(HAND.riding&&HAND.goal<lw-.02));if(going)BODY.goes=(i1+1)*(w1==='m'?-1:1);else if(BODY.lit<=0)BODY.goes=0;
 BODY.lit=toward(BODY.lit,going?1:0,dt/(going? .12:.4));BODY.ring=toward(BODY.ring,going&&BODY.waits>0?1:0,dt/.25);S.names_go=BODY.goes;S.names_lit=sm01(BODY.lit)*sm01((lw+.6)/.15)*(1-(V.nets.net_body||0));S.names_ring=sm01(BODY.ring);
}
function bodyPick(S,r,lw,dt){
 const K=BODY.keys||(BODY.keys=MODELS.meta('organs').keys),o=r.organ&&r.W.short?r.organ:'',to=o&&GL.sets.organs&&GL.sets.organs.ready(r.who,o)&&!(X.net&&inBody(o))?sm01((-.08-lw)/.2):0,met=!BODY.up||BODY.up===o;if(BODY.snap){BODY.snap=false;BODY.up=o;BODY.lift=to;}if(met&&to>0)BODY.up=o;
 BODY.lift=toward(BODY.lift,met?to:0,dt/.7);if(BODY.lift<=0&&!met)BODY.up='';S.org_lift=sm01(BODY.lift);S.org_pick=BODY.up&&BODY.lift>0?K.indexOf(BODY.up)+1:0;
}
BODY.late=()=>{const[who,o]=endOf(HAND.end),O=GL.sets.organs;return!!(o&&WAYS[o]&&WAYS[o].short&&HAND.lw<-.2&&O&&O.ready&&!O.ready(who,o))||!!(o&&BODY.glass>.01&&!WINGS.sent('organs_glass'));};
BODY.wait=()=>!!BODY.next||BODY.waits>0||BODY.late()||(!WINGS.failed(endOf(HAND.end)[1])&&WINGS.busy(HAND.end,HAND.lw)>0);
function bodyPut(at,lw){BODY.open=+(X.look==='open');BODY.glass=+(X.look==='glass');BODY.next=null;bodyJump(at,lw);if(WINGS.busy(at,lw)){bodyJump('hall',TREE.home);BODY.next=[at,lw];told(true);}}
function bodyFirst(){
 orbit.cur=[0,0,3.6,0,0,0];
 const h=new URLSearchParams(location.hash.slice(1)),num1=(k,d)=>{const v=parseFloat(h.get(k));return Number.isFinite(v)?v:d;};
 let at=h.get('at')||'hall';if(WAYS[at.split('.')[0]])at='w.'+at;try{TREES.page.rail(at);}catch(e){at='hall';}
 const o=endOf(at)[1];if(LOOKS.includes(h.get('look'))){X.look=h.get('look');BODY.open=+(X.look==='open');BODY.glass=+(X.look==='glass');}
 if(PACES.includes(h.get('pace')))HAND.speed=h.get('pace');if(h.get('at')||h.get('lw')){const l=num1('lw',o?restOf(o):TREE.home);bodyPut(at,l);}
 if(h.get('turn')||h.get('tilt')){HAND.turn(num1('turn',0),num1('tilt',0));for(let i=0;i<60;i++)HAND.step(1/60);}
}
function collabState(){const o={v:COLLAB_V,who:X.who,at:X.at,lw:X.lw,look:X.look,net:X.net,sel:X.sel,tw:X.tw||0,tm:X.tm||0};if(X.ts)o.ts=X.ts;if(X.h)o.h=1;return o;}
function collabApply(v){
 if(!v||typeof v!=='object'||v.v!==COLLAB_V)return;const at=typeof v.at==='string'&&(v.at==='hall'||TREE.ends().includes(v.at))?v.at:X.at,lw=Number.isFinite(v.lw)&&v.lw>=-12&&v.lw<=TREE.TOP+.001?v.lw:X.lw;
 if(v.who==='w'||v.who==='m')X.who=v.who;if(LOOKS.includes(v.look))X.look=v.look;if(typeof v.net==='boolean'){X.net=v.net;BODY.netAt=v.net?endOf(at)[1]||'':'';}if(typeof v.sel==='string')X.sel=v.sel;X.ts=Number.isFinite(v.ts)&&v.ts>0?Math.round(v.ts):0;X.h=v.h===1?1:0;
 if(at!==X.at||Math.abs(lw-X.lw)>5e-4){
 if(!BODY.put&&!(BODY.age>5))bodyPut(at,lw);else if(BODY.next)BODY.next=[at,lw];else HAND.go(at,lw);X.at=at;X.lw=lw;}const t=at[0]==='m'?v.tm:v.tw;if(Number.isFinite(t)&&Math.abs(t)<=360&&Math.abs(t-HAND.user.azT)>=1){HAND.user.azT=t;X.tw=X.tm=Math.round(t);}BODY.put=true;paneled();
}
const collabView=()=>null;function collabSetView(){}
const _ray=new THREE.Ray(),_pm=new THREE.Matrix4(),_po=new THREE.Vector3(),_pd=new THREE.Vector3(),_pq=[0,0,0],_pt={at:[0,0,0],q:[0,0,0,1],k:1},SPOT={liver:.085,heart:.06,nose:.08,brain:.085,muscle:.07};
function seen(p,o){const Q=TRIP.own,w=Math.pow(10,Q.lw);_pq[0]=(p[0]-Q.f[0])/w;_pq[1]=(p[1]-Q.f[1])/w;_pq[2]=(p[2]-Q.f[2])/w;return TRIP.turn(Q.q,_pq,o);}
function pickWith(rc){
 if(BODY.dark>.2)return null;const g=GL.sets.trip.group;g.updateWorldMatrix(true,false);_pm.copy(g.matrixWorld).invert();if(X.net){const h=NETCARD.hit(rc.ray);if(h){if(h.sel.startsWith('body:')){BODY.over=h.sel;BODY.overAt=performance.now();}h.at.applyMatrix4(_pm);return{net:h.sel,at:[h.at.x,h.at.y,h.at.z]};}}
 if(!BODY.xr)BODY.over='';
 if(TRIP.own.lw>ABOVE||TRIP.own.lw<-1)return null;_po.copy(rc.ray.origin).applyMatrix4(_pm);_pd.copy(rc.ray.direction).transformDirection(_pm);
 const c=[0,0,0],w0=Math.pow(10,TRIP.own.lw);let best=null,least=1,by=1e9;const off=(c,r)=>{const x=c[0]-_po.x,y=c[1]-_po.y,z=c[2]-_po.z,t=x*_pd.x+y*_pd.y+z*_pd.z;return t>0?Math.sqrt(Math.max(0,x*x+y*y+z*z-t*t))/r:9;};
 for(const w of['w','m'])if(ROOT[w].on>.5){
 const r=ROOT[w];_pt.at[0]=r.x;_pt.at[1]=r.y+1;_pt.at[2]=r.z;seen(_pt.at,c);const t=(c[2]-_po.z)/(_pd.z||-1),dx=Math.abs(_po.x+t*_pd.x-c[0])*w0;if(dx<by&&dx<.5&&Math.abs(_po.y+t*_pd.y-c[1])*w0<1.1){by=dx;if(dx<.3)BODY.near=w;}
 for(const o of DEEP5){mountOf(w,o,_pt);seen(_pt.at,c);let e=off(c,Math.max(SPOT[o]/w0,.05));if(NAMES.on[w]>.5){const p=NAMES.at[w+o],x0=p[0]+(w==='m'? .30:0),x1=NAMES.to[w+o],t=(p[2]-_po.z)/(_pd.z||-1),x=_po.x+t*_pd.x;if(t>0&&x>Math.min(x0,x1)-.05&&x<Math.max(x0,x1)+.05)e=Math.min(e,Math.abs(_po.y+t*_pd.y-p[1])/NAMES.half);}if(e<least){least=e;seen(_pt.at,c);best={who:w,organ:o,at:c.slice()};}}
 }
 if(!best&&by<.24&&BODY.near){const r=ROOT[BODY.near];_pt.at[0]=r.x;_pt.at[1]=r.y+1;_pt.at[2]=r.z;seen(_pt.at,c);best={who:BODY.near,organ:'',at:c.slice()};}
 return best;
}
const pickPos=p=>p.at,pickText=p=>p.net?NETCARD.name(p.net)||['','']:!p.organ?[T('x.body.'+p.who),'']:(WINGS.fore(p.organ),[T('organ.'+p.organ),' '+T('x.of.'+p.who)]);
function netPress(sel){if(!sel)sel=BODY.auto=ownLinks();if(X.sel===sel)return;X.sel=sel;sfxAct('step','trip',null);paneled();}
function netWhole(){const s=ownLinks()&&stopsOf(placed()[0]).find(q=>q.key==='body');if(!s)return netPress('');BODY.netAt='';X.sel=BODY.auto='';bodyGo(s.end,s.lw);}
const netGo=sel=>(sel?netPress(sel):netWhole());
function choosePick(p){
 BODY.knows=true;if(!p){if(X.net&&X.sel)netPress('');return;}$('#tip').style.opacity=0;if(!p.net&&!p.organ)return X.net&&X.sel?netPress(''):bodyFace(p.who);if(p.net){const o=p.net.slice(5);if(p.net===X.sel&&p.net.startsWith('body:')&&WAYS[o])goPress(o);else netPress(p.net);return;}if(X.who!==p.who)X.who=p.who;goPress(p.organ,p.who);}
function bodyFace(w){BODY.figure=BODY.near=w;X.who=w;const U=HAND.user;U.azT=360*Math.round(U.azT/360);U.elT=0;X.tw=X.tm=0;sfxAct('step','trip',null);paneled();}
function bodyPoint(mx,my){_m2.set(mx/window.innerWidth*2-1,-(my/window.innerHeight)*2+1);_rc.setFromCamera(_m2,GL.camera);const r=_rc.ray,t=-r.origin.z/(r.direction.z||-1);return[clamp(r.origin.x+t*r.direction.x,-2.5,2.5),clamp(r.origin.y+t*r.direction.y,-1.5,1.5)];}
function bindCanvas(){
 const cv=GL.canvas,tip=$('#tip'),pts=new Map();let down=null,pinch=0;
 document.addEventListener('keydown',ev=>{
 if(ev.key==='Enter'||ev.key===' ')BODY.keyed=performance.now();const D=document.getElementById('shared'),k=ev.key,left=k==='ArrowLeft',right=k==='ArrowRight';if(!(k==='Escape'||left||right)||APP.mode!=='explore'||XR.on||HOST.picking||(D&&!D.hidden)||ev.altKey||ev.ctrlKey||ev.metaKey)return;
 if(left||right){if(ev.target.closest&&ev.target.closest('input, textarea, select, [role=slider], #top'))return;const N=goingTo()||BODY.sheet?null:nextNow(),b=N&&(right?(N.kind==='way'||N.kind==='out')&&N.main:N.side&&/^(back|hall)/.test(N.side.id)?N.side:null);if(b){b.act();ev.preventDefault();}return;}
 if(BODY.sheet)sheet(BODY.sheet)();else if(BODY.long){BODY.long=false;renderAll();}else if(goingTo())bodyStop();else if(X.net&&X.sel&&X.sel!==BODY.auto)netPress('');else{const s=nextNow().side;if(!s||!/^(back|hall)/.test(s.id))return;s.act();}ev.stopPropagation();
 },true);
 cv.addEventListener('pointerdown',ev=>{
 pts.set(ev.pointerId,[ev.clientX,ev.clientY]);cv.setPointerCapture(ev.pointerId);down={x:ev.clientX,y:ev.clientY,moved:false,went:HAND.riding||Math.abs(HAND.v)>.03};HAND.touch();told(true);
 if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);down.moved=true;}
 });
 cv.addEventListener('pointermove',ev=>{
 if(pts.has(ev.pointerId)){
 const p=pts.get(ev.pointerId),dx=ev.clientX-p[0],dy=ev.clientY-p[1];pts.set(ev.pointerId,[ev.clientX,ev.clientY]);tip.style.opacity=0;
 if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch>0&&d>0){BODY.wheels=Math.sign(d-pinch)||BODY.wheels;BODY.rest=0;}if(pinch>0&&d>0)bodyNudge(Math.log10(d/pinch),bodyPoint((a[0]+b[0])/2,(a[1]+b[1])/2));pinch=d;return;}
 if(down&&Math.hypot(ev.clientX-down.x,ev.clientY-down.y)>4)down.moved=true;if(down&&down.moved)HAND.turn(dx*.25,dy*.2);return;
 }
 if(ev.pointerType==='touch')return;const p=pickAt(ev.clientX,ev.clientY);cv.style.cursor=p?'pointer':'grab';
 if(p&&!(p.net&&NETSAY.says(pickText(p)[0]))){const[b,r]=pickText(p);tip.innerHTML=`<b>${esc(b)}</b>${esc(r)}`;tip.style.transform=`translate(${ev.clientX+14}px, ${ev.clientY+12}px)`;tip.style.opacity=1;}else tip.style.opacity=0;
 });
 const end=ev=>{pts.delete(ev.pointerId);if(pts.size<2&&pinch){pinch=0;told();BODY.rest=performance.now();}if(down&&!down.moved&&!down.went&&ev.type==='pointerup')choosePick(pickAt(ev.clientX,ev.clientY));else if(down)told();if(!pts.size)down=null;};
 cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);cv.addEventListener('pointerleave',()=>{tip.style.opacity=0;BODY.over='';});
 cv.addEventListener('wheel',ev=>{ev.preventDefault();const u=ev.deltaMode===1?33:ev.deltaMode===2?100:1;BODY.wheels=-Math.sign(ev.deltaY)||BODY.wheels;tip.style.opacity=0;bodyNudge(-clamp(ev.deltaY*u,-150,150)/1100,bodyPoint(ev.clientX,ev.clientY));BODY.wheel=performance.now();BODY.rests=false;BODY.rest=0;},{passive:false});
 const glc=GL.renderer.domElement,back=()=>WINGS.anew();glc.addEventListener('webglcontextrestored',back);BODY.deaf=()=>glc.removeEventListener('webglcontextrestored',back);
 document.addEventListener('keydown',ev=>{if(ev.target.closest('input, textarea'))return;const v=ev.key==='+'||ev.key==='='?1:ev.key==='-'||ev.key==='_'?-1:0;if(v){bodyNudge(.1*v,null);BODY.wheels=v;BODY.wheel=performance.now();BODY.rests=false;BODY.rest=0;}});
}
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrCap xrRecenterAsk xrRecenter xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
function xrZoom(f){bodyNudge(-Math.log10(f)*2,null);}
function xrPlaceLife(v){
 const cx=0,cy=0,dc=1.26,gx=cx+XR.globeOff.x,gy=cy+XR.globeOff.y,gz=-dc+XR.globeOff.z;_xq.setFromAxisAngle(_xX,0);XR.hitR=1.15;XR.target.set(0,0,0);XR.globeBase.set(cx,cy,-dc);
 xrFace(_xq2,gx,0,gz);GL.world.quaternion.copy(_xq2).multiply(_xq);XR.far=OUTSIDE.stands(HAND.lw);XR.R=xrCap(1.25*XR.baseR*XR.size,gx,gy,gz,0)*XR.far;GL.world.scale.setScalar(XR.R);GL.world.position.set(gx,gy,gz).multiplyScalar(XR.far);return true;
}
function xrLabelH(){return .021*(XR.far||1)/XR.R;}
const LEAN=14*D2R;
function xrLifeHome(){const a=28*D2R,d=1.02,c=Math.cos(LEAN);XR.panelHome.p.set(-Math.sin(a)*c*d,-Math.sin(LEAN)*d,-Math.cos(a)*c*d);XR.panelHome.yaw=a;XR.panelGroup.scale.setScalar(.78);}
const xrSize=d=>1.25*XR.baseR*clamp(Math.pow(3.6/d,0.85),0.12,10);
const XR_NEAREST=1.2;
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
//#use sigMainS
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint
//#use drawMainFoot
//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawTabPane drawPane flow head~2 vSlider
//#use sigFoot drawFoot
//#use stats~3
//#use drawSeg
const FOOT9=124;function drawFootX(ctx,P){if(!P.low)footCut(P);ctx.clearRect(0,0,P.w,P.h);const alone=xrPanels()!=='shown';rr(ctx,0,alone?0:-40,P.w,FOOT9+(alone?0:40),26);ctx.fillStyle=XR.clear?VC.bg:'rgba(8,15,28,0.97)';ctx.fill();drawPane('bar',ctx,P,46,alone?14:8,P.w-92,P.h);}
function footCut(P){P.low=true;const g=P.mesh.geometry,s=1-FOOT9/P.h,h=g.parameters.height,a=g.attributes.position,u=g.attributes.uv;for(const i of[2,3]){a.setY(i,-h/2+h*s);u.setY(i,s);}a.needsUpdate=u.needsUpdate=true;if(P.back){P.back.mesh.scale.y=1-s;P.back.mesh.position.y=h*s/2;}if(P.first)P.first();}
const sigMainX=()=>['x',audioLabel(),xrSig(),BODY.told,HAND.speed,BODY.sheet,BODY.knows,BODY.figure,!!BODY.flash,'\u0001'+BODY.head].join('|'),sigFootX=()=>BODY.told+'|'+BODY.sheet+'|'+xrPanels();
const xrModeBtn=story=>(story?null:[T('x.again'),170]);
function drawMain(ctx,P){
 const story=APP.mode==='story',top=story||XR.stories?0:Math.max(0,P.h-LOW9-HEAD9-exploreFit(P)[1]);panelCut(P,top);if(!story){ctx.clearRect(0,0,P.w,P.h);rr(ctx,0,top,P.w,P.h-top+40,26);ctx.fillStyle=XR.clear?VC.bg:'rgba(8,15,28,0.97)';ctx.fill();}
 let x=P.w-36;const HB=[],hb=(id,label,fn,o={})=>{HB.push({id,label,act:()=>{BODY.knows=true;fn();},on:o.on});};
 if(AUD&&AUD.state!=='none')hb('sound',audioLabel(),()=>audioToggle(),{on:AUD.on()});
 if(!HOST.anchor.on)hb('recenter','Recenter',xrRecenterAsk);
 if(!(HOST.room&&HOST.room.placing())&&!xrRoomOnly()){if(xrHomeOK())hb('stories','Stories',()=>{XR.stories=true;XR.kbd.open=false;APP.playing=false;});}
 else if(xrAllHere()&&!XR.stories&&xrHomeOK())hb('stories','Stories',()=>HOST.room.allBack(),130);
 if(!XR.stories&&!story)hb('mode',xrModeBtn(story)[0],()=>APP.enterStory(0));
 {let px=44,w;const wide=()=>w.reduce((s,v)=>s+v+12,-12);do{px-=2;setFont(ctx,vfont(px,700));w=HB.map(b=>Math.round(textW(ctx,b.label))+36);}while(px>28&&wide()>P.w-72);HB.forEach((b,i)=>{x-=w[i];tileB(ctx,P,b,x,top+18,w[i],78,px);x-=12;});}
 if(x>250)fitTitle(ctx,XR_TITLE,40,top+34,x-40,40,46,VC.ink,700,30);
 ctx.fillStyle=VC.line;ctx.fillRect(36,top+110,P.w-72,2);if(XR.stories)drawStoriesPane(ctx,P,44,136,P.w-88);else if(story)drawStoryPane(ctx,P,44,136,P.w-88);else drawExplorePane(ctx,P,40,top+HEAD9-6,P.w-80);
}
function panelCut(P,top){
 if(P.cut===top)return;P.cut=top;const g=P.mesh.geometry,s=top/P.h,h=g.parameters.height,a=g.attributes.position,u=g.attributes.uv;for(const i of[0,1]){a.setY(i,h/2-h*s);u.setY(i,1-s);}a.needsUpdate=u.needsUpdate=true;P.mesh.userData.cut=s;if(P.back){P.back.mesh.scale.y=Math.max(.01,1-s);P.back.mesh.position.y=-h*s/2;}if(P.first)P.first();
}
function panelFirst(P,r=26/1024){
 const a=new THREE.BufferAttribute(new Float32Array(24),3),g=new THREE.BufferGeometry(),m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,depthFunc:THREE.AlwaysDepth,blending:THREE.NoBlending,fog:false}));g.setAttribute('position',a);g.setIndex([0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7]);
 P.first=()=>{const p=P.mesh.geometry.attributes.position;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<p.count;i++){x0=Math.min(x0,p.getX(i));x1=Math.max(x1,p.getX(i));y0=Math.min(y0,p.getY(i));y1=Math.max(y1,p.getY(i));}const w=x1-x0,e=w*.003,c=w*r;x0+=e;x1-=e;y0+=e;y1-=e;const on=y1-y0>2*c;m.scale.setScalar(on?1:0);
 [[x0+c,y0],[x1-c,y0],[x1,y0+c],[x1,y1-c],[x1-c,y1],[x0+c,y1],[x0,y1-c],[x0,y0+c]].forEach((v,i)=>a.setXY(i,v[0],v[1]));a.needsUpdate=true;};
 m.name='what a board hides';m.renderOrder=-1e4;m.frustumCulled=false;m.raycast=()=>{};m.onBeforeRender=R=>R.getContext().depthRange(0,0);m.onAfterRender=R=>R.getContext().depthRange(0,1);P.first();P.mesh.add(m);
}
const LOW9=14,HEAD9=128,TALL=1130,FITS_AT=[[1,false,0],[1,true,0],[1,true,1],[1,true,2],[.94,true,2],[.88,true,2],[.82,true,2],[.76,true,2],[.70,true,2]],FITTED=new Map();let BLANK=null;drawExplorePane.over=0;drawExplorePane.at=0;
function exploreFit(P){
 const most=(BODY.sheet?P.h:Math.min(P.h,TALL))-LOW9-HEAD9,W=P.w-92,is=sigMainX().split('\u0001')[0];let f=FITTED.get(is);
 if(!f){
 let k,b;if(!BLANK){const c=document.createElement('canvas');c.width=c.height=4;BLANK=c.getContext('2d');BLANK.textBaseline='top';}const D={w:P.w,h:P.h,regions:[],hover:null},R=paneRows(X.tab).filter(r=>r.draw&&r.only!=='page'&&!(r.when&&!r.when()));
 for(k=X.net&&!NETSHOW.off&&!BODY.sheet?2:0;k<FITS_AT.length;k++){[LAID.z,LAID.bare,LAID.cut]=FITS_AT[k];b=0;LAID.gap=0;for(const r of R){D.regions.length=0;b+=r.draw(BLANK,D,46,b,W)+(LAID.gap=r.gap||0);}b-=LAID.gap;if(b<=most)break;}LAID.z=1;LAID.bare=false;LAID.cut=0;f=[Math.min(k,FITS_AT.length-1),Math.min(b,most),Math.max(0,b-most)];if(FITTED.size>60)FITTED.clear();FITTED.set(is,f);
 }
 drawExplorePane.at=f[0];drawExplorePane.over=f[2];return f;
}
function drawExplorePane(ctx,P,x,y,W){[LAID.z,LAID.bare,LAID.cut]=FITS_AT[exploreFit(P)[0]];drawTabPane(ctx,P,x+6,y+6,W-12,P.h-LOW9);LAID.z=1;LAID.bare=false;LAID.cut=0;}
function panelsOver(){XR.main.tick=[40,118,944,140];{const f=XR.foot.mesh.position,y=-(XR.main.mesh.geometry.parameters.height+XR.foot.mesh.geometry.parameters.height)/2;f.set(0,y*Math.cos(LEAN),-y*Math.sin(LEAN));XR.main.mesh.rotation.x=XR.foot.mesh.rotation.x=-LEAN;}for(const P of[XR.main,XR.foot]){P.lit=null;P.hover=null;Object.defineProperty(P,'hover',{configurable:true,get:()=>null,set(v){P.lit=v;}});panelDepth(P,false);Object.defineProperty(P,'inScene',{get:()=>XR.cm==='fixed',set(){}});panelFirst(P);}}
//#from e7_app
//#use AUD
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
//#use audioSync audioFollow audioLabel audioToggle SLIDE slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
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
//#use frameLife pageIdle frame applyTheme LOAD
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
//#use frameDraw labelEnd benchHide
//#use loadTurns loadSend loadFilm
function slidesOn(){return false;}
function slideDOM(){const row=$('#slides');if(!row||row.dataset.s===KEY)return;row.dataset.s=KEY;row.hidden=true;const bar=$('#btnNextBar');if(bar)bar.hidden=true;}
function frameView(v,dt,xr){bodyMove(dt);return REST;}
function frameSets(at,S,t,dt,xr){
 if(at==='before'){bodyStep(S,dt);TRIP.drive(S);STALLS.part('the view');}
 else{STALLS.part('the levels laid');GL.scene.onBeforeRender=STALLS.drawn;NETSHOW.lay(GL.sets);if(HOST.bench&&HOST.bench.ab)benchHide(HOST.bench.ab(KEY+'.hide',''));}
}
function loadMore(at,label){return at==='scenes'&&(HOST.session||/Quest|OculusBrowser/.test(navigator.userAgent))&&linksStep([label,null,true,24]);}
function linksStep(s){s[1]=()=>LINKS.early(['own',...new Set(DOWN.map(o=>WINGS.PLACE[o]).filter(Boolean)),...WINGS.OUT],()=>{s[0]=T('load.first');PACE.said=0;});return[s];}
function loadAlso(at){if(at==='explore'){for(const it of ST.items)for(const e of it.els)if(e.at<4)e.at=-1;bodyFirst();}else if(at==='gone'){if(BODY.deaf)BODY.deaf();STALLS.gone();WINGS.dispose();LADDER.gone();LEAF.gone();spares();}}
function spares(){GL.scene.traverse(m=>{for(const L of[m.userData.lists,m.userData.skins])if(Array.isArray(L))for(const x of L)if(x&&x.dispose)x.dispose();});}
})),void(function(){
});
