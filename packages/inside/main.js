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
const FITS={"plinth":0.06,"w":{"x":-0.55,"tall":1.692,"site":{"liver":[-0.0727,1.1192,0.0863],"heart":[0.0431,1.2269,0.0871],"muscle":[-0.1731,1.1738,0.0157],"brain":[0.0186,1.6562,-0.0122],"nose":[-0.0095,1.5215,0.0421]},"arm":{"shoulder":[-0.1557,1.3041,-0.0058],"elbow":[-0.1874,1.0672,-0.0213],"wrist":[-0.2093,0.848,0.0028]}},"m":{"x":0.55,"tall":1.849,"site":{"liver":[-0.054,1.271,0.1128],"heart":[0.0583,1.3634,0.1008],"muscle":[-0.1912,1.3203,0.0285],"brain":[0.0584,1.8096,0.0228],"nose":[0.0101,1.6707,0.0671]},"arm":{"shoulder":[-0.1736,1.4632,0.008],"elbow":[-0.2056,1.2034,-0.0092],"wrist":[-0.2319,0.9402,0.0408]}}};
const OUTSIDE=(()=>{
 const D=Math.PI/180,R=6371000,LAT=48.2155,LON=16.39464,HEAD=47;
 const AT={
 top:7.2,topXR:7.05,
 land:[7.3,6.32],
 level0:[7.05,6.3],
 relief:[6.72,6.36],
 like:[6.70,6.34],
 life:[6.40,6.33],
 swap:[6.30,6.21],swapc:[6.23,6.15],
 roof:3.4,lid:[1.5,1.1],
 park:.68,
 stop:.32,stopXR:.30,
 };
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
 else f[1]+=.93*on([1.6,.32],Z,step);
 if(o.held&&o.turned<1)q=slerp(o.held,q,o.turned||0);if(o.az)q=mul(q,about(0,1,0,o.az));
 return{Z,D:xr?Z-GIVER:Z,lw:l,w,f,q,k,xr,pitch,yaw,az:xr?HEAD:az(Z)+(o.az||0),relief:1-on(AT.relief,Z,step),life:1-on(AT.life,Z,step),like:on(AT.like,Z,step),swap:on(AT.swap,Z,step),swapc:on(AT.swapc,Z,step)};
 }
 const _s={Z:0,D:0,lw:0,w:1,f:null,q:null,k:0,xr:false,az:0,relief:0,life:0,like:0,swap:0,swapc:0};
 function seen(V){const Z=z(V.lw),P=_s;P.Z=Z;P.xr=!!V.xr;P.D=P.xr?Z-GIVER:Z;P.lw=V.lw;P.w=Math.pow(10,V.lw);P.f=V.f;P.q=V.q;P.k=on(AT.land,Z);P.az=HEAD+2*Math.atan2(V.q[1],V.q[3])/D;P.relief=1-on(AT.relief,Z,step);P.life=1-on(AT.life,Z,step);P.like=on(AT.like,Z,step);P.swap=on(AT.swap,Z,step);P.swapc=on(AT.swapc,Z,step);return P;}
 const eyeOf=P=>{const v=rot([-P.q[0],-P.q[1],-P.q[2],P.q[3]],[0,0,P.xr?BACK.xr:BACK.page]);return P.f.map((x,i)=>x+P.w*v[i]);};
 const keys=(o={})=>{const L=[],a=lw(o.xr?AT.topXR:AT.top),z0=o.xr?0:.02,n=Math.round((a-z0)/.05);for(let i=0;i<=n;i++){const P=pose(z(a+(z0-a)*i/n),o);L.push([P.lw,P.f,P.pitch,P.yaw]);}return L;};
 const apart=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3])))/D;
 const SUN=[270,22];
 const bearing=(brg,up)=>{const b=brg*D,e=up*D,s=Math.cos(e)*Math.sin(b),c=Math.cos(e)*Math.cos(b),u=Math.sin(e);return V.E.map((x,i)=>x*s+V.N[i]*c+V.U[i]*u);},sun=bearing(...SUN);
 const HOUSE=[-16.4,16.4,-16.4,18.4],CLEAR=20,clear=(e,s)=>{const x=e*ch+s*sh,z=-e*sh+s*ch,u=Math.max(HOUSE[0]-x,x-HOUSE[1]),v=Math.max(HOUSE[2]-z,z-HOUSE[3]);return u>0&&v>0?Math.hypot(u,v):Math.max(u,v);};
 return{HOUSE,CLEAR,clear,BACK,eyeOf,seen,keys,R,LAT,LON,HEAD,AT,D,dir,frame,face,toHall,toEarth,X,Y,W,lw,z,pose,SUN,sun,bearing,apart,tilt,az,on,step,ease,mul,about,rot,slerp};
})();
if(typeof module!=='undefined')module.exports={OUTSIDE};
const WAYS={};
const TREE_POSE=11;
function treeOf({fit,ways,xr=false,eye=1.6,trunk=null}){
 const D=Math.PI/180,{min,max,abs,log10,hypot,pow,exp,cos,sin}=Math,cl=(v,a,b)=>(v<a?a:v>b?b:v),sm=x=>{x=cl(x,0,1);return x*x*x*(x*(6*x-15)+10);};
 const N=TREE_POSE,pose=()=>new Float64Array(N),R=6371000;
 const yaw=lw=>(xr?0:cl(8*(lw-1.1),0,47)),HALL=xr?[[0,eye/.45,0],0,0]:[[0,.93,0],.02,3.5],HOME=xr?[[0,eye,.74],-.35,0]:null;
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
 const keys=TRUNK.map(k=>({lw:k[0],f:k[1],p:k[2],y:k.length>3?k[3]:yaw(k[0]),a:0}));if(HOME)keys.push({lw:HOME[1],f:HOME[0],p:HOME[2],y:0,a:0});
 const home=keys[keys.length-1].lw,hand=W?W.hand:0,t0=min(home,.02)-.02,turn=W?W.turn||0:0,t1=max(hand+.04,min(t0-.3,hand+.25,t0-abs(turn)/160)),T0=t0;
 if(one){
 const F=fig(who),at=(q,a)=>({lw:q[0],l:intoFig(who,W,organ,q[1],[0,0,0]),p:q[2],y:q[3]||0,a});
 if(!W)keys.push({lw:xr?-.36:-.12,l:xr?[0,eye-fit.plinth,.74]:[0,.56*F.tall,0],p:xr?0:3,y:0,a:1});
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
 const M=9,SOFT=.1,ks=Array.from({length:2*M+1},(_,i)=>{const x=(i-M)/M*2.4;return[x*SOFT,exp(-x*x/2)];});
 r={id,who:one?who:'',organ:W?organ:'',fork:fork||'',end:id,bottom,home,turn,W,theta,
 at(lw,o){
 lw=cl(lw,bottom,TOP);let s=0,sw=0,p=0,y=0,a=0;wt[0]=wt[1]=wt[2]=0;
 const near=cl(min(lw-bottom,TOP-lw)/(2.4*SOFT),0,1);
 for(const[dx,k]of ks){const q=rawAt(lw+dx*near),v=k*pow(10,-(dx*near));s+=k;sw+=v;for(let c=0;c<3;c++)wt[c]+=v*q[c];p+=k*q[4];y+=k*q[5];a+=k*q[8];}
 for(let c=0;c<3;c++)o[c]=wt[c]/sw;o[3]=lw;o[4]=p/s;o[5]=y/s;const th=theta(lw);o[6]=who==='w'?th:0;o[7]=who==='m'?th:0;o[8]=who==='w'?a/s:0;o[9]=who==='m'?a/s:0;o[10]=rise(lw);
 if(xr&&W&&W.sink){const k=sm((W.sink[0]-lw)/(W.sink[0]-W.sink[1]))*pow(10,lw),e=(o[5])*D;o[1]+=k*W.sink[2];o[0]+=k*W.sink[3]*sin(e);o[2]-=k*W.sink[3]*cos(e);}return o;
 }};
 {const T=W&&W.tip&&W.tip[xr?'xr':'page'];r.tip=T?lw=>T[2]*sm((T[0]-lw)/(T[0]-T[1])):()=>0;}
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
 function finish(L,goalAt,halfAt,ra,rb){
 const n=L.length,P=new Float64Array(n*N),s=new Float64Array(n);L.forEach((p,i)=>{P.set(p,i*N);s[i]=i?s[i-1]+max(1e-7,apart(L[i-1],p)):0;});
 const K=new Float64Array(n),U=[2.3,2.3,2.3,1,60,60,90,90],dirAt=(i,k,o)=>{const w=pow(10,(P[i*N+3]+P[k*N+3])/2),d=s[k]-s[i]||1;for(let c=0;c<8;c++)o[c]=(P[k*N+c]-P[i*N+c])/(c<3?w:1)/U[c]/d;return o;},d0=new Float64Array(8),d1=new Float64Array(8);
 for(let i=1;i<n-1;i++){let a=i-1,b=i+1;while(a>0&&s[i]-s[a]<.03)a--;while(b<n-1&&s[b]-s[i]<.03)b++;dirAt(a,i,d0);dirAt(i,b,d1);let q=0;for(let c=0;c<8;c++)q+=(d1[c]-d0[c])**2;K[i]=Math.sqrt(q)/((s[b]-s[a])/2);}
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
 function line(r){let L=whole.get(r.id);if(L)return L;const P=[],n=Math.ceil((TOP-r.bottom)/STEP);for(let i=0;i<=n;i++)P.push(r.at(TOP+(r.bottom-TOP)*i/n,pose()));L=finish(P,0,0,r,r);L.whole=true;whole.set(r.id,L);return L;}
 const on=(p,r,most=1e-3)=>{if(p[3]<r.bottom-1e-6||p[3]>TOP+1e-6)return false;const q=r.at(p[3],pose());return apart(p,q)<most;};
 function clear(ra,rb){
 if(ra.organ&&ra.who===rb.who&&ra.organ===rb.organ){const a=pose(),b=pose();for(let lw=max(ra.bottom,rb.bottom);lw<CLEAR;lw+=.05){ra.at(lw,a);rb.at(lw,b);if(apart(a,b)<.35)return lw;}}
 return CLEAR;
 }
 function path(P0,r0,r1,lw){
 lw=cl(lw,r1.bottom,TOP);if(r0!==r1&&on(P0,r0)&&!on(P0,r1)&&lw>=r0.bottom&&on(r1.at(lw,pose()),r0))r1=r0;
 if(on(P0,r1,.1)){const L=line(r1);return Object.assign(Object.create(L),{goal:L.where(lw),start:L.where(P0[3])});}
 const L=[Float64Array.from(P0)],c=clear(r0,r1),up=on(P0,r0)&&P0[3]<c?c:P0[3];
 if(up>P0[3])for(let i=1,n=Math.ceil((up-P0[3])/STEP);i<=n;i++)L.push(r0.at(P0[3]+(up-P0[3])*i/n,pose()));
 const j0=L.length-1,A=L[j0],lb=max(lw,min(c,A[3]+9)),B=r1.at(lb,pose()),t0=[A[6],A[7]],t1=[B[6],B[7]],a=pose(),b=pose(),w=[0,0];
 const go=over(H*pow(10,A[3]),H*pow(10,B[3]),hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2])),m=160,C=[];
 for(let i=0;i<=m;i++){const t=i/m,e=sm(t),tw=t0[0]+(t1[0]-t0[0])*e,tm=t0[1]+(t1[1]-t0[1])*e,q=pose();go(t,w);turned(A,tw,tm,a);turned(B,tw,tm,b);for(let k=0;k<N;k++)q[k]=a[k]+(b[k]-a[k])*(k<3?w[0]:k>7?w[0]:e);q[3]=log10(w[1]/H);q[6]=tw;q[7]=tm;C.push(q);}
 for(let i=1;i<=m;i++)L.push(C[i]);
 const j1=L.length-1,more=Math.ceil((lb-r1.bottom)/STEP);for(let i=1;i<=more;i++)L.push(r1.at(lb+(r1.bottom-lb)*i/more,pose()));
 const raw=finish(L,j1,(j0+j1)>>1,r0,r1),out=round(raw,[raw.s[j0],raw.s[j1]]);out.goal=lw<lb?out.where(lw):out.goal;out.start=0;return out;
 }
 function round(W,at){
 let src=W;const G=10,D=.02;for(const j of at){
 const w=min(.45,j/2,(W.len-j)/2);if(w<.02)continue;const L=[],q=pose();let half=0,goal=0;const n=Math.ceil(src.len/D);
 for(let i=0;i<=n;i++){
 const x=src.len*i/n,u=(x-j)/(2*w),h=abs(u)<1?w*(1-u*u)*(1-u*u):0,p=src.at(x,pose());if(x<=src.half)half=i;if(x<=src.goal)goal=i;
 if(h>0){const lw=p[3];let g=0,sw=0;p.fill(0);for(let k=-G;k<=G;k++){const y=k/(G+1),e=(1-y*y)*(1-y*y),z=src.at(x+h*y,q),v=e*pow(10,lw-z[3]);g+=e;sw+=v;for(let c=0;c<N;c++)p[c]+=(c<3?v:e)*z[c];}for(let c=0;c<N;c++)p[c]/=c<3?sw:g;}
 L.push(p);
 }
 src=finish(L,goal,half,W.from,W.to);
 }
 return src;
 }
 const ends=()=>{const o=[];for(const w of['w','m'])for(const k in ways){if(ways[k].figs&&!ways[k].figs.includes(w))continue;o.push(`${w}.${k}`);for(const f in ways[k].forks||{})o.push(`${w}.${k}.${f}`);}return o;};
 return{N,TOP,CLEAR,SLOW,HALL,HOME,home:xr?HOME[1]:HALL[1],figurines:xr?HALL[1]:null,rise,rail,line,path,turned,apart,over,ends,pose,intoFig,intoWorld,xr,eye};
}
{
 const B=(x,y,z=.3)=>{const a=40*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[x*1e-6,(y*c-z*s)*1e-6,(y*s+z*c)*1e-6];},T=[110.1,-774.6];
 WAYS.brain={
 hand:-1.0,opens:'skull',turn:-93,face:93,size:{w:.92,m:.95},
 keys:[[-.7,[0,-.012,-.02],8],[-1.0,[0,-.004,-.006],9],[-1.5,B(0,-400),-4],[-2.2,B(20,-1050),-24],[-2.6,B(40,-1000),-28],[-3.2,B(60,-700),-28],[-3.7,B(40,-745),-28],[-4.2,B(88,-768),-28],[-4.7,B(...T),-28],[-7.7,B(...T),-28]],
 marks:[['brain',.16]],stops:{},
 };
}
{
 const UM=1e-6,NM=1e-9;
 WAYS.nose={
 hand:-.6,opens:'head',turn:-90,face:90,clear:-.6,
 keys:[[-.62,[-.045,-.012,0],3],[-1.02,[-.035,-.012,0],3],[-1.36,[-.024,.002,0],5],[-1.9,[-.004,.002,0],8],[-2.5,[0,.0004,0],12],[-3.9,[0,0,0],25],[-4.4,[0,5*UM,0],25],[-4.68,[0,6*UM,0],23]],
 forks:{
 virus:{from:-4.45,keys:[[-4.7,[0,5*UM,0],23],[-5.6,[0,.4*UM,0],16],[-6.6,[6*NM,80*NM,0],12],[-7.1,[12*NM,72*NM,0],10]]},
 nucleus:{from:-4.6,keys:[[-4.95,[0,-6*UM,-1*UM],17],[-5.4,[1.1*UM,-13.6*UM,-3.1*UM],11],[-5.8,[1.35*UM,-14.9*UM,-3.4*UM],9],[-6.15,[1.45*UM,-14.1*UM,-2.95*UM],2],[-6.5,[1.5*UM,-13.35*UM,-2.65*UM],-10],[-6.85,[1.5*UM,-13.2*UM,-2.6*UM],-20]]},
 },
 marks:[['head',.23],['nose',.05],['aircell',1.8e-5],['hair',7*UM],['virus',1.2e-7],['hook',1.35e-8]],
 stops:{palate:-1.3,carpet:-4.5,'virus/virus':-7.1,'nucleus/nucleus':-5.8,'nucleus/gate':-6.85},
 };
}
{
 const roll=17.797*Math.PI/180,c=Math.cos(roll),s=Math.sin(roll),at=(x,y,z)=>[(x*c-y*s)*1e-6,(x*s+y*c)*1e-6,z*1e-6-2.6e-3];
 const end=(x,y,z)=>at(-20.45+x,-2.9+y,5.6+z);
 WAYS.heart={
 hand:-1.2,turn:0,
 keys:[[-.7,[0,0,0],2,0],[-1.1,[0,0,0],2,0],[-2,[0,0,-.5e-3],0,0],[-3,at(0,0,0),0,0],[-4,at(-19,-2.4,6),4,8],[-5,end(0,0,.1),8,20],[-6,end(.05,0,.06),10,32],[-6.7,end(.02,-.01,0),10,32],[-7.25,end(0,-5e-3,0),8,26],
 [-7.62,end(0,-6.7e-3,0),5,16],[-7.9,end(-1e-3,-5e-3,2e-3),4,12]],
 marks:[['heart',.12],['heartcell',1.1e-4],['sarcomere',2.2e-6],['motor',1.9e-8]],
 stops:{net:-3.35,cell:-4.45,rod:-5.95,motors:-6.85,motor:-7.8},
 cards:[[-1.2,'heart.wall'],[-3,'heart.net'],[-4.1,'heart.cell'],[-5.5,'heart.rod'],[-6.4,'heart.motors'],[-7.4,'heart.motor']],
 };
}
WAYS.liver={
 hand:-1.5,turn:0,
 keys:[[-.75,[0,0,0],2],[-1.15,[0,0,0],0],[-1.6,[0,0,-.004],0],[-2.5,[0,0,-.006],0],[-8.7,[0,0,-.006],0]],
 marks:[['liver',.16],['lobule',1.1e-3],['cell',2.5e-5],['nucleus',7e-6],['nucleosome',1.1e-8],['helix',2e-9]],
 tip:{page:[-1.45,-2.7,35],xr:[-1.45,-3.35,90]},sink:[-1.45,-3.1,1.556,.133],
 stops:{lobule:-3.05,cell:-4.95,nucleus:-5.6,helix:-8.7},
};
WAYS.muscle={
 hand:-1.0,opens:'arm',turn:28,building:true,
 keys:[[-.55,[0,0,0],2],[-.95,[0,0,0],2]],
 marks:[['biceps',.2]],stops:{},
};
const SEEN={"lungs":{"w":[-0.007,1.268,0.088,0.244],"m":[0.074,1.281,0.025,0.117]},"stomach":{"w":[0.041,1.131,0.089,0.175],"m":[-0.005,1.205,0.044,0.21]},"spleen":{"w":[0.07,1.13,0.005,0.106],"m":[-0.039,1.117,0.116,0.318]},"pancreas":{"w":[0.019,1.059,0.067,0.161],"m":[0.002,1.094,0.13,0.433]},"kidneys":{"w":[-0.01,1.03,0.036,0.217],"m":[-0.027,0.944,0.074,0.068]},"gut":{"w":[-0.015,0.96,0.105,0.256]},"colon":{"w":[-0.022,0.919,0.13,0.261]},"bladder":{"w":[-0.036,0.808,0.06,0.055],"m":[-0.023,0.933,0.021,0.059]},"uterus":{"w":[-0.032,0.838,0.071,0.121],"m":[-0.006,1.304,0.089,0.408]},"prostate":{"m":[-0.002,1.484,0.076,0.175]}};
for(const k in SEEN){
 const f=SEEN[k],figs=['w','m'].filter(w=>f[w]),size=Math.max(...figs.map(w=>f[w][3])),lw=Math.max(-1.2,Math.log10(size/1.35));
 for(const w of figs)FITS[w].site[k]=[f[w][0],f[w][1],f[w][2]];
 WAYS[k]={short:true,figs,hand:lw,rest:lw,turn:0,keys:[[lw+.12,[0,0,-.02],4],[lw,[0,0,-.02],4]],marks:[],stops:{}};
}
const SPEEDS={calm:.15,normal:.3,quick:.6};
function handOf(TREE,o={}){
 const{min,max,abs,hypot,pow,exp,sqrt,sign,sin,cos}=Math,D=Math.PI/180,cl=(v,a,b)=>(v<a?a:v>b?b:v),sm=(x,a,b)=>{const u=cl((x-a)/(b-a),0,1);return u*u*(3-2*u);};
 const N=TREE.N,base=TREE.pose(),P=TREE.pose(),last=TREE.pose(),rate=new Float64Array(4),vel=new Float64Array(8),drift=new Float64Array(8),dv=new Float64Array(8);
 const user={az:0,el:0,x:0,y:0,azT:0,elT:0,xT:0,yT:0};
 const LIVE=5,BACK=3.2,PANMAX=.6;
 let W=null,s=0,v=0,goal=0,live=false,stop=false,m=null,pushed=0,first=true;
 const _g=TREE.pose(),_a=TREE.pose(),_q=TREE.pose(),S=()=>SPEEDS[H.speed]||SPEEDS.normal;
 const H={base,pose:P,user,speed:'normal',riding:false,held:null,v:0,moved:0,twist:0,
 get rail(){return W.rail(s);},get end(){return W.to.id;},get goal(){return W.at(goal,_q)[3];},get lw(){return base[3];},get way(){return W;},get s(){return s;},get left(){return abs(goal-s);},get live(){return live;}};
 const UNIT=[2.3,2.3,2.3,1,60,60,90,90];
 function take(way,to){
 const s0=way.start,g=sign(to-s0)||1,d=new Float64Array(8);way.at(cl(s0+.02,0,way.len),_g);way.at(cl(s0-.02,0,way.len),_a);const w=pow(10,_a[3]),l=cl(s0+.02,0,way.len)-cl(s0-.02,0,way.len)||1;
 let dot=0,dd=0;for(let i=0;i<8;i++){d[i]=g*(_g[i]-_a[i])/(i<3?w:1)/l;dot+=vel[i]*d[i]/UNIT[i]/UNIT[i];dd+=d[i]*d[i]/UNIT[i]/UNIT[i];}
 const v1=cl(dot/(dd||1),0,S());for(let i=0;i<8;i++)dv[i]=vel[i]-d[i]*v1;way.at(s0,_a);for(let i=0;i<8;i++)drift[i]=(base[i]-_a[i])/(i<3?pow(10,_a[3]):1);v=g*v1;W=way;s=s0;goal=to;
 }
 const inRoom=(lw,r)=>cl(lw,r.bottom,TREE.TOP);
 H.go=(end,lw)=>{const r=TREE.rail(end);lw=inRoom(lw,r);live=stop=false;m=null;H.riding=true;if(W.whole&&W.to===r){goal=W.where(lw);return;}const way=TREE.path(base,W.rail(s),r,lw);take(way,way.goal);};
 H.jump=(end,lw)=>{const r=TREE.rail(end);W=TREE.line(r);s=goal=W.where(inRoom(lw,r));v=0;vel.fill(0);drift.fill(0);dv.fill(0);for(const k in user)user[k]=0;H.riding=live=stop=false;m=null;first=true;W.at(s,base);H.step(0);};
 const down=x=>{W.rate(x,rate);return rate[0]<=0?1:-1;};
 const ahead=out=>1.5*S()*(out?min(2,.6/S()):1);
 H.nudge=(d,at)=>{
 if(!d)return;if(!live){goal=s;live=true;stop=false;H.riding=false;}
 const g=d*down(s);if(sign(goal-s)!==sign(g))goal=s;const a=max(ahead(d<0),.12);goal=cl(cl(goal+g,s-a,s+a),0,W.len);m=d>0&&at?at:null;
 };
 H.push=x=>{if(!x)return;const g=sign(x)*down(s);live=true;stop=false;H.riding=false;m=null;pushed=abs(x);goal=cl(s+g*ahead(x<0),0,W.len);};
 let hard=1;const brake=()=>{hard=5*max(S(),abs(v));return sign(v)*(v*v/(2*hard)+hard/800);},slowing=left=>(left<hard/400?20*left:sqrt(2*hard*(left-hard/800)));
 H.let=()=>{if(live)goal=cl(s+1.5*brake(),0,W.len);};
 H.touch=()=>{if(stop||(abs(v)<1e-4&&!H.riding&&!live))return;H.riding=live=false;m=null;stop=true;goal=cl(s+brake(),0,W.len);};
 H.aim=end=>{const r=TREE.rail(end);if(W.to===r)return false;const g=max(W.at(goal,_g)[3],r.bottom),way=TREE.path(base,W.rail(s),r,g),l=live;if(way.to===W.to&&way.whole&&W.whole)return false;take(way,way.goal);live=l;return true;};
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
 W.rate(x,rate);W.at(x,_q);let c=S1;if(rate[2]>1e-6)c=min(c,(_q[3]>6?28:13)/rate[2]);if(rate[3]>1e-6)c=min(c,36/rate[3]);if(rate[1]>1e-6)c=min(c,1.6/rate[1]);const k=W.bend(x);if(k>.5)c=min(c,sqrt(3.2*S1/k));
 {const r=W.rail(x),t=r.tip?abs(r.tip(_q[3]+.02)-r.tip(_q[3]-.02))/.04*abs(rate[0]):0;if(t>1e-6)c=min(c,14/t);}
 for(const[a,b,k]of TREE.SLOW)c*=1-(1-k)*sm(-_q[3],-a-.2,-a)*sm(_q[3],b-.2,b);return c;
 }
 H.step=dt=>{
 last.set(base);let to=goal;H.held=null;
 if(o.gate&&to>s){const r=W.to,g=W.at(to,_q)[3],gl=o.gate(r,g,base[3]);if(g<gl){const x=max(s,W.where(gl));if(x<to){to=x;H.held=gl;}}}
 if(o.wide&&to!==s){const c=o.wide(base[3]);if(W.at(to,_q)[3]>c&&base[3]<=c){let a=s,b=to;for(let i=0;i<18;i++){const x=(a+b)/2;if(W.at(x,_q)[3]>c)b=x;else a=x;}to=a;H.held=c;}}
 const d=to-s,dir=sign(d),left=abs(d);let ds=0;
 if(dt>0){
 W.rate(s,rate);const S0=S(),out=rate[0]*(dir||1)>.3,S1=(out?min(2*S0,max(.6,S0)):S0)*(pushed? .2+.8*pushed:1);let want=0;
 if(left>1e-7){
 want=stop?slowing(left):live?min(S1,LIVE*left):min(S1*min(1,.2+2*left),4*left);
 for(let k=0;k<=6;k++){const q=k*.07;if(q>left)break;want=min(want,sqrt(cap(s+dir*q,S1)**2+2.4*S1*q));}
 }
 want*=dir;const gain=abs(want)>abs(v)&&want*v>=0,A=(gain?2:5)*S1*dt;if(stop)v=abs(want)<abs(v)?want:v;else v+=cl((want-v)*(1-exp(-dt*(gain?9:25))),-A,A);
 ds=v*dt;if(dir&&ds*dir>left)ds=d;s=cl(s+ds,0,W.len);
 if(abs(to-s)<1e-4&&abs(v)<4e-3){s=to;v=0;if(to===goal){H.riding=false;stop=false;if(!pushed)live=false;}}
 if(s<=0||s>=W.len)v=0;pushed=0;
 }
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
const TRIP=wayPath([[0,[0,.93,0],Math.pow(10,.02),wayPath.ground(3.5)],[10,[0,.93,0],Math.pow(10,.02),wayPath.ground(3.5)]],{far:40});
TRIP.view={P:null,end:'hall',who:'',organ:'',fork:'',lw:.02,netOn:0,xr:false,root:ROOT};
const figureAt=(w,g)=>{const r=ROOT[w];g.position.set(r.x,r.y,r.z);g.quaternion.set(r.q[0],r.q[1],r.q[2],r.q[3]);};
const mountOf=(()=>{
 const v=[0,0,0],D=Math.PI/180;
 return(w,organ,o)=>{const W=WAYS[organ],r=ROOT[w],a=(r.turn+(W.face||0))*D/2;TREES.page.intoFig(w,W,organ,[0,0,0],v);TREES.page.intoWorld(w,v,r.turn,o.at,r.y-FITS.plinth);o.q[0]=o.q[2]=0;o.q[1]=Math.sin(a);o.q[3]=Math.cos(a);o.k=(W.size&&W.size[w])||1;return o;};
})();
const TREES={page:treeOf({fit:FITS,ways:WAYS,trunk:OUTSIDE.keys}),xr:null,of(xr,eye){if(!xr)return TREES.page;if(!TREES.xr||Math.abs(TREES.xr.eye-eye)>.02)TREES.xr=treeOf({fit:FITS,ways:WAYS,trunk:OUTSIDE.keys,xr:true,eye});return TREES.xr;}};
const FX=fxLight({cuts:FXMELT,tone(W,sets){hallLight(sets.hall);const g=sets['globe:world'];if(g&&g.group.visible)for(let i=0;i<9;i++)W[i]*=.1;}});
function lookMore(o,xr){if(!xr)o.back*=GL.fit;}
const hallLight=(()=>{
 const HL={key:[-.87,.36,.33],keyC:[1.46,1.13,.80],r:[-.175,.10,.09,.325],g:[-.150,.14,.09,.325],b:[-.12,.185,.09,.335]};
 const u=FX.u,base={key:u.uKey.value.clone(),keyC:u.uKeyC.value.clone(),r:u.uShR.value.clone(),g:u.uShG.value.clone(),b:u.uShB.value.clone()},v=[0,0,0],mix=(a,b,k)=>a+(b-a)*k;let was=0;
 const round=(to,from,l,q,k)=>{wayPath.turn(q,l,v);to.set(mix(from.x,v[0],k),mix(from.y,v[1],k),mix(from.z,v[2],k),mix(from.w,l[3],k));};
 return Object.assign(hall=>{
 const k=hall&&hall.group.visible?hall.lit||0:0;if(!k&&!was)return;was=k;const q=TRIP.last.q;
 wayPath.turn(q,HL.key,v);u.uKey.value.set(mix(base.key.x,v[0],k),mix(base.key.y,v[1],k),mix(base.key.z,v[2],k)).normalize();u.uKeyC.value.set(mix(base.keyC.x,HL.keyC[0],k),mix(base.keyC.y,HL.keyC[1],k),mix(base.keyC.z,HL.keyC[2],k));
 round(u.uShR.value,base.r,HL.r,q,k);round(u.uShG.value,base.g,HL.g,q,k);round(u.uShB.value,base.b,HL.b,q,k);
 },{of:HL});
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
 function next(wings,V){
 R.w=null;R.rank=1e9;let held=0;for(const w of wings)if(w.W)held+=w.mb;
 for(const w of wings){if(w.fail)continue;for(const k in w.D.sets){if(w.up[k])continue;const r=rank(w,k,V);if(r>=R.rank||r>=90||(r>=10&&r<25&&w.D.place&&held+(w.W?30:w.size||80)>V.big)||(r>=40&&(!V.still||held+(w.W?30:w.size||80)>V.big)))continue;R.w=w;R.set=k;R.rank=r;}}
 return R.w?R:null;
 }
 function drop(wings,V,made){
 let held=0,old=null;for(const w of wings)if(w.W)held+=w.mb;if(held<=V.big)return null;
 for(const w of wings){if(!w.W||w===made||V.now-w.used<6000||(w.D.organ&&(w.D.organ===V.organ||w.D.organ===V.from)))continue;let need=false;for(const k in w.D.sets)if(w.up[k]&&rank(w,k,V)<10)need=true;if(!need&&(!old||w.used<old.used))old=w;}
 return old;
 }
 return{next,drop,rank,along};
})();
const LADDER=(()=>{
 const W=330,H=1040,X0=236,TOP=7.25,LOW=-8.6,yOf=w=>34+(TOP-w)/(TOP-LOW)*(H-68);
 let o=null,page=null,xr=null,sayEl=null,sig='',size='';
 const DEC=[[6,'1,000 km'],[3,'1 km'],[0,'1 m'],[-3,'1 mm'],[-6,'1 µm'],[-9,'1 nm']];
 const long=m=>{const u=[[1e3,'km'],[1,'m'],[1e-2,'cm'],[1e-3,'mm'],[1e-6,'µm'],[1e-9,'nm']].find(x=>m>=x[0]*.995)||[1e-9,'nm'],v=m/u[0],r=v>=10?Math.round(+v.toPrecision(2)):Math.round(v*10)/10;return num(r)===String(r)||r>=1000?num(r)+' '+u[1]:r+' '+u[1];};
 function draw(ctx,P){
 if(!o)return;const L=o.stops,ends=o.end+.3,yE=yOf(ends),S=VC.line;
 ctx.lineCap='round';ctx.lineWidth=3;ctx.strokeStyle='rgba(149,166,189,0.75)';ctx.beginPath();ctx.moveTo(X0,yOf(TOP-.1));ctx.lineTo(X0,yE);ctx.stroke();
 ctx.strokeStyle='rgba(149,166,189,0.22)';ctx.setLineDash([2,9]);ctx.beginPath();ctx.moveTo(X0,yE+8);ctx.lineTo(X0,yOf(LOW));ctx.stroke();ctx.setLineDash([]);
 ctx.lineWidth=2;for(let d=7;d>=-8;d--){const y=yOf(d);ctx.strokeStyle=y<=yE?'rgba(149,166,189,0.7)':'rgba(149,166,189,0.22)';ctx.beginPath();ctx.moveTo(X0,y);ctx.lineTo(X0+(d%3?7:13),y);ctx.stroke();}
 setFont(ctx,vfont(17));ctx.textBaseline='middle';for(const[d,t]of DEC)if(d>LOW){ctx.fillStyle=yOf(d)<=yE?VC.muted:'rgba(149,166,189,0.35)';ctx.fillText(t,X0+20,yOf(d)+1);}
 const gap=40,y=L.map(s=>yOf(s.lw+.3));for(let k=0;k<40;k++)for(let i=1;i<y.length;i++){const d=gap-(y[i]-y[i-1]);if(d>0){y[i]+=d/2;y[i-1]-=d/2;}}const lo=24-Math.min(24,...y),hi=Math.max(H-24,...y)-(H-24);for(let i=0;i<y.length;i++)y[i]+=lo-hi;
 ctx.textAlign='right';L.forEach((s,i)=>{const on=i===o.now,t=yOf(s.lw+.3),id='stop:'+i,hov=P.hover===id;ctx.strokeStyle=on?VC.cyan:'rgba(149,166,189,0.6)';ctx.lineWidth=on?3:2;ctx.beginPath();ctx.moveTo(X0,t);ctx.lineTo(X0-8,t);ctx.lineTo(X0-18,y[i]);ctx.stroke();
 setFont(ctx,vfont(23,on?700:400));const w=fitText(ctx,s.name(),X0-40),wide=textW(ctx,w);ctx.lineWidth=5;ctx.strokeStyle='rgba(3,8,16,0.72)';ctx.lineJoin='round';ctx.strokeText(w,X0-26,y[i]+1);ctx.fillStyle=on?VC.cyan:hov?'#ffffff':VC.ink;ctx.fillText(w,X0-26,y[i]+1);
 P.regions.push({id,x:X0-40-wide,y:y[i]-20,w:wide+60,h:40,fn:()=>stopGo(s)});});
 ctx.textAlign='left';ctx.textBaseline='top';
 }
 const signed=()=>(o?o.end.toFixed(2)+'|'+o.now+'|'+o.stops.map(s=>s.name()+s.lw.toFixed(2)).join('|'):'');
 function onPage(){
 const el=document.createElement('div');el.id='ladder';el.setAttribute('aria-hidden','true');
 el.innerHTML='<style>#ladder{position:fixed;right:10px;top:50%;height:min(66vh,560px);aspect-ratio:'+W+'/'+H+';transform:translateY(-52%);z-index:4;opacity:0;transition:opacity .3s;pointer-events:none}#ladder.on{pointer-events:auto}#ladder canvas{width:100%;height:100%;display:block}#ladder i{position:absolute;left:'+(100*X0/W)+'%;top:0;width:13px;height:13px;margin:-6.5px;border-radius:50%;background:#46d9ff;box-shadow:0 0 0 3px rgba(3,8,16,.55),0 0 14px rgba(70,217,255,.7)}#ladder b{position:absolute;left:calc('+(100*X0/W)+'% + 13px);top:0;transform:translateY(-50%);font:600 12px B612,system-ui,sans-serif;color:#eaf6ff;background:rgba(3,8,16,.8);border-radius:5px;padding:2px 6px;white-space:nowrap}#insidesay{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:5;font:14px B612,system-ui,sans-serif;color:#eaf6ff;background:rgba(6,12,22,.82);border-radius:18px;padding:8px 16px 8px 12px;display:flex;gap:10px;align-items:center;opacity:0;transition:opacity .25s;pointer-events:none}#insidesay svg{width:18px;height:18px}@media (max-width:760px),(max-height:460px){#ladder{display:none}}body:not(.exploring) #ladder,body:not(.exploring) #insidesay{display:none}</style><canvas width="'+W+'" height="'+H+'"></canvas><i></i><b></b>';
 const cv=el.querySelector('canvas'),P={w:W,h:H,regions:[],hover:null,ctx:null,el,bead:el.querySelector('i'),tag:el.querySelector('b')},at=ev=>{const r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*W,y=(ev.clientY-r.top)/r.height*H;return P.regions.find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h);};
 cv.addEventListener('pointermove',ev=>{const q=at(ev),h=q?q.id:null;if(h!==P.hover){P.hover=h;cv.style.cursor=q?'pointer':'default';paint(P);}});cv.addEventListener('pointerleave',()=>{if(P.hover){P.hover=null;paint(P);}});cv.addEventListener('click',ev=>{const q=at(ev);if(q)q.fn();});
 P.cv=cv;GL.canvas.parentNode.appendChild(el);sayEl=document.createElement('div');sayEl.id='insidesay';sayEl.setAttribute('role','status');sayEl.innerHTML='<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="none" stroke="rgba(149,166,189,.35)" stroke-width="3"/><circle cx="10" cy="10" r="8" fill="none" stroke="#46d9ff" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 60" transform="rotate(-90 10 10)"/></svg><span></span>';GL.canvas.parentNode.appendChild(sayEl);return P;
 }
 function paint(P){if(!P.ctx){P.ctx=P.cv.getContext('2d');fontTag(P.ctx);}P.ctx.clearRect(0,0,W,H);P.regions.length=0;draw(P.ctx,P);}
 let shown=0,saying='',shareIs=-1;
 const API={
 draw,sig:signed,long,W,H,
 step(n){
 o=n;const inXR=XR.on,y=yOf(clamp(o.lw+.3,LOW,TOP));if(!page)page=onPage();const s=inXR?'':signed();if(s&&s!==sig){sig=s;paint(page);}
 const a=Math.round((inXR?0:o.on)*20)/20;if(a!==shown){shown=a;page.el.style.opacity=a;page.el.classList.toggle('on',a>.5);}
 const t=long(Math.pow(10,o.lw+.3));if(!inXR){const k=page.cv.clientHeight/H;page.bead.style.transform=`translateY(${(y*k).toFixed(1)}px)`;page.tag.style.top=(y*k).toFixed(1)+'px';if(t!==size)page.tag.textContent=t;}if(inXR&&!xr&&XR.panelGroup)API.xr();if(xr)xr.step(y,t,t!==size,inXR&&XR.main&&XR.main.mesh.visible?o.on:0);size=t;
 const say=o.say||'';if(say!==saying){saying=say;if(say)sayEl.querySelector('span').textContent=say;sayEl.style.opacity=say&&!inXR?1:0;}if(say&&Math.abs(o.share-shareIs)>.01){shareIs=o.share;sayEl.querySelectorAll('circle')[1].setAttribute('stroke-dasharray',(50.3*o.share).toFixed(1)+' 60');}
 if(xr)xr.say(say,o.share);
 },
 xr(){
 const mw=.20,mh=mw*H/W,P=makePanel(W,H,mw,draw,()=>signed()),g=new THREE.Group(),px=.53,pz=-.93;g.position.set(px,-.10,pz);g.rotation.y=Math.atan2(-px,-pz);P.mesh.material.depthTest=false;g.add(P.mesh);GL.rig.add(g);XR.panels.push(P);XR.panelMeshes.push(P.mesh);
 const flat=(w,h,mw,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const tex=new THREE.CanvasTexture(cv),m=new THREE.Mesh(new THREE.PlaneGeometry(mw,mw*h/w),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false}));m.renderOrder=52;let c=null;return{m,draw(...a){if(!c){c=cv.getContext('2d');fontTag(c);}c.clearRect(0,0,w,h);fn(c,...a);tex.needsUpdate=true;}};};
 const k=mw/W,bead=flat(150,44,150*k,(c,t)=>{c.beginPath();c.arc(14,22,9,0,7);c.fillStyle='#46d9ff';c.fill();setFont(c,vfont(19,700));const w=textW(c,t)+16;rr(c,30,6,w,32,6);c.fillStyle='rgba(3,8,16,0.85)';c.fill();c.fillStyle=VC.ink;c.textBaseline='middle';c.fillText(t,38,23);});g.add(bead.m);bead.m.position.set((X0-W/2+61)*k,0,.002);
 const line=flat(640,72,.42,(c,t,s)=>{setFont(c,vfont(26));const w=Math.min(560,textW(c,t)),x=(640-w-60)/2;rr(c,x,6,w+76,60,30);c.fillStyle='rgba(6,12,22,0.86)';c.fill();c.lineWidth=6;c.strokeStyle='rgba(149,166,189,0.35)';c.beginPath();c.arc(x+32,36,14,0,7);c.stroke();c.strokeStyle=VC.cyan;c.beginPath();c.arc(x+32,36,14,-1.571,-1.571+6.283*s);c.stroke();c.fillStyle=VC.ink;c.textBaseline='middle';c.fillText(fitText(c,t,560),x+58,38);});GL.rig.add(line.m);line.m.position.set(0,-.52,-1.05);line.m.rotation.x=-.42;line.m.visible=false;line.m.renderOrder=60;
 let was='';const T0=new Set([g]);
 xr={step(y,t,fresh,on){const v=on>.5;P.want=P.mesh.visible=bead.m.visible=v;if(!v)return;if(fresh||!was){was=t;bead.draw(t);}bead.m.position.y=(H/2-y)*k;},say(t,s){const v=!!t&&XR.on;line.m.visible=v;if(!v){this.told='';return;}const n=t+Math.round(s*24);if(n!==this.told){this.told=n;line.draw(t,s);}},told:'',all:T0};
 },
 };
 return API;
})();
const WING_LIST={"brain":{"organ":"brain","place":"","giver":"inside","files":["br_cell"],"sets":{"br_block":{"lw":[-1.9,-2.3,-99,-100]},"br_cell":{"lw":[-2.55,-2.95,-5,-5.3]},"net_touch":{"lw":[-2.4,-2.7,-4.8,-5.05],"net":true}}},"globe":{"organ":"","place":"globe","giver":"airports3d","files":["ports","relief"],"sets":{"flights":{"lw":[6.15,6.05,4.65,4.3],"net":true},"world":{"lw":[9,8.9,5.9,5.84]}},"whole":true},"heart":{"organ":"heart","place":"","giver":"muscle","files":["heart","sarco","head"],"sets":{"ht_wall":{"lw":[-1.02,-1.2,-5.2,-5.35]},"ht_cell":{"lw":[-3.2,-3.35,-6.58,-6.78]},"ht_rods":{"lw":[-5.3,-5.5,-99,-100]},"ht_motor":{"lw":[-7,-7.18,-99,-100]},"net_small":{"lw":[-5,-5.2,-6.7,-6.95],"net":true}}},"liver":{"organ":"liver","place":"","giver":"dive3","files":["places","organs","tissue","cells","cell","nucleus","dna","around"],"sets":{"liver":{"lw":[-1.25,-1.35,-2.6,-2.8]},"lobule":{"lw":[-1.7,-1.8,-5.3,-5.6]},"cell":{"lw":[-3.6,-3.8,-6.3,-6.6]},"nucleus":{"lw":[-4.3,-4.5,-7.6,-7.9]},"chromatin":{"lw":[-6.2,-6.5,-12,-12]},"helix":{"lw":[-7.1,-7.4,-12,-12]},"around":{"lw":[-5.6,-5.8,-12,-12]},"net_cells":{"lw":[-2,-2.2,-4.3,-4.55],"net":true},"net_map":{"lw":[-4.1,-4.3,-6,-6.25],"net":true},"net_small":{"lw":[-5.9,-6.15,-7.75,-7.95],"net":true}},"whole":true},"nose":{"organ":"nose","place":"","giver":"infection","files":["head","carpet","virus","cell","core"],"sets":{"head":{"lw":[-0.45,-0.7,-3.2,-3.7]},"carpet":{"lw":[-2.2,-2.6,-12,-12]},"cell":{"lw":[-4.6,-4.7,-12,-12]},"virus":{"lw":[-5.72,-5.95,-12,-12],"fork":"virus"},"core":{"lw":[-5.02,-5.22,-12,-12],"fork":"nucleus"},"net_map":{"lw":[-4.3,-4.55,-6,-6.25],"net":true},"net_small":{"lw":[-5.7,-5.95,-12,-12],"fork":"nucleus","net":true}}},"vienna":{"organ":"","place":"vienna","giver":"dive3","files":["places","earth","city","park"],"sets":{"globe":{"lw":[6,5.95,2.4,2.3]},"region":{"lw":[6,5.95,1.6,1.5]},"city":{"lw":[4.85,4.8,0.5,0.4]},"park":{"lw":[4.85,4.8,0.35,0.3]}},"whole":true}};
const WINGS=(()=>{
 const on=new Map(),PLACE={},S0={},BIG={page:420,xr:260},list=[];
 for(const n in WING_LIST)if(WING_LIST[n].organ)PLACE[WING_LIST[n].organ]=n;
 const OUT=Object.keys(WING_LIST).filter(n=>WING_LIST[n].place);
 const jobs=new Map();let give=null,rest=0,heard=false,plan=null,stuck=0,stood='',ago=0;
 const shell={pkgUrl:(k,f)=>HOST.pkgUrl(k,f),get session(){return HOST.session;},get bench(){return HOST.bench;}};
 const gives=()=>give||(give={K,FX,FXK,THREE,HOST:shell,GL,XR,APP,KEY,T,TEXT,FITS,ROOT,VIEW:TRIP.view,TURN,late,late8,inSlices,bitsOf,inTurn,LENS,LOOK,D2R,clamp,smooth,makeKit,tagsOf,NETMAP,NETKIT,NETPROT,NETSHOW,NETDATA,netMapSet,netCellsSet,netSmallSet});
 const wing=n=>{let w=on.get(n);if(!w){on.set(n,w={name:n,D:WING_LIST[n],make:null,W:null,up:{},used:0,mb:0,t:0,asked:0,fail:'',parts:Object.keys(WING_LIST[n].sets)});list.push(w);}return w;};
 function fetchIt(w){
 if(w.asked)return;w.asked=1;if(!heard){heard=true;document.addEventListener('inside-wing',e=>{const w=on.get(e.detail.name);if(w)w.make=e.detail.make;});}
 const s=document.createElement('script');s.src=HOST.pkgUrl(KEY,`wings/${w.name}.js`);s.onload=()=>{s.remove();if(!w.make)w.fail='it said nothing';};s.onerror=()=>{s.remove();w.asked=0;w.fail='it could not be fetched';};document.head.appendChild(s);
 }
 const wants=(w,fork)=>w.parts.filter(k=>!w.D.sets[k].net&&(!w.D.sets[k].fork||w.D.sets[k].fork===fork));
 function*setUp(w,k){
 const W=w.W,id=w.name+':'+k,d=W.SETS[k],ms=()=>Math.max(1,TURN.end-performance.now());API.at=id+' files';
 while(d.prep&&!d.prep(ms()))yield LOAD_WAIT;
 API.at=id+' made';const g=d.bits?d.bits(K):null;let s;if(g){let r;while(!(r=g.next()).done)yield true;s=r.value;}else s=d(K);
 s.group.visible=false;if(s.params)for(const p in s.params)if(W.S[k][p]===undefined)W.S[k][p]=s.params[p];if(W.made)W.made(k,s);
 const up=s.update,X=W.S[k];s.update=(S,t,dt)=>up.call(s,X,t,dt);s.setAlpha(0);s.wing=w.name;if(!W.root)GL.world.add(s.group);else if(!W.root.parent)GL.world.add(W.root);yield LOAD_REST;
 API.at=id+' sent';sendFind(s.group);yield*sendAll();yield LOAD_REST;
 GL.sets[id]=s;SET_ORDER.push(id);wingLabels(id,s,X);w.up[k]=s;w.mb+=weigh(s.group);
 }
 function*sendAll(){
 while(SEND.ask.length){yield*sendSome();yield LOAD_REST;}while(SEND.q.length)yield LOAD_REST;const seen=new Set(),t0=performance.now();API.at=API.at.replace('sent','drawn');
 while(SEND.draw.length){
 let i=SEND.draw.findIndex(p=>sendReady(p.m));if(i<0){if(performance.now()-t0<12000){yield LOAD_WAIT;continue;}i=0;}
 const{o,m}=SEND.draw.splice(i,1)[0],g=o.geometry,q=CARD.prog(GL.renderer,m);if(q&&seen.has(q))continue;if(q)seen.add(q);if(q&&q.getUniforms){sendPlaces(q);yield LOAD_REST;}if(BODY.test)continue;
 const st=o.isPoints?new THREE.Points(g,m):o.isLineSegments?new THREE.LineSegments(g,m):o.isLine?new THREE.Line(g,m):new THREE.Mesh(g,m),a=g.drawRange.start,b=g.drawRange.count,c=g.instanceCount;st.frustumCulled=false;if(o.onBeforeRender)st.onBeforeRender=o.onBeforeRender;if(g.isInstancedBufferGeometry)g.instanceCount=1;g.setDrawRange(0,96);
 try{sendDraw(st);}catch(e){console.warn(KEY+': not drawn ahead',e);}finally{g.setDrawRange(a,b);if(g.isInstancedBufferGeometry)g.instanceCount=c;}yield LOAD_REST;
 }
 }
 function weigh(root){let b=0;const seen=new Set(),one=t=>{if(t&&t.isTexture&&!seen.has(t)){seen.add(t);const im=Array.isArray(t.image)?t.image[0]:t.image;if(im)b+=(im.width||1)*(im.height||1)*(im.depth||1)*(t.format===THREE.RedFormat?1:4)*1.33;}};root.traverse(o=>{const g=o.geometry;if(g&&!seen.has(g)){seen.add(g);for(const k in g.attributes){const a=g.attributes[k].data||g.attributes[k];if(!seen.has(a)){seen.add(a);b+=a.array.byteLength;}}if(g.index)b+=g.index.array.byteLength;}for(const m of[].concat(o.material||[])){one(m.map);for(const k in m.uniforms||{})one(m.uniforms[k].value);}});return b/1e6;}
 function*bring(w){
 API.at=w.name+' fetched';while(!w.make){fetchIt(w);if(w.fail)return;yield LOAD_WAIT;}
 if(!w.W){yield LOAD_REST;API.at=w.name+' program';w.W=w.make(gives());if(w.W.models){w.W.models.sender=sendNow;w.W.models.asker=askNow;w.W.models.lazyFX(true);w.W.models.open(w.D.files);}yield LOAD_REST;}
 for(;;){const n=ORDER.next([w],view);if(!n)return;w.now=n.set;yield*setUp(w,n.set);w.now='';}
 }
 const view={lw:0,goal:0,organ:'',fork:'',from:'',fromFork:'',skip:false,net:false,hint:'',still:false,big:0,now:0};
 const miss=lw=>{let n=0,up=0;for(const o of OUT){const w=wing(o);for(const k of w.parts){const s=w.D.sets[k];if(s.net||lw>=s.lw[0]||lw<=s.lw[3])continue;n++;if(w.up[k])up++;}}return up===n?0:Math.max(.01,Math.min(.99,(up+.5*PACE.part)/n));};
 function drop(w){
 jobs.delete(w.name);w.now='';if(!w.W){w.fail='';return;}
 const keep=new Set(),all=new Set(),eat=(root,into)=>root.traverse(o=>{if(o.geometry)into.add(o.geometry);for(const m of[].concat(o.material||[])){into.add(m);if(m.map)into.add(m.map);for(const k in m.uniforms||{}){const v=m.uniforms[k].value;if(v&&v.isTexture)into.add(v);}}}),ids=w.parts.map(k=>w.name+':'+k);
 for(const k of w.parts)if(w.up[k])eat(w.up[k].group,all);for(const id of ids){const s=GL.sets[id],i=SET_ORDER.indexOf(id);if(i>=0)SET_ORDER.splice(i,1);if(s&&!w.W.root)GL.world.remove(s.group);delete GL.sets[id];}if(w.W.root)GL.world.remove(w.W.root);wingLabels(w.name);eat(GL.scene,keep);
 for(const x of all)if(!keep.has(x)){x.dispose();SEND.seen.delete(x);}if(w.W.models)w.W.models.dispose();if(w.W.dispose)w.W.dispose();w.W=null;w.up={};w.size=Math.max(w.size||0,w.mb);w.mb=0;w.fail='';jobs.delete(w.name);
 }
 const API={
 on,PLACE,view,BIG,get plan(){return plan;},get work(){return!!plan&&plan.rank<10;},
 fore(organ){if(PLACE[organ])view.hint=organ;},
 step(dt,xr,waits,dark){
 const t0=performance.now(),V=view,ms=xr?(dark?8:waits?4.5:2):dark?30:waits?14:6;for(const n in WING_LIST)wing(n);for(const w of list)if(w.W)w.t+=dt;
 rest=Math.abs(V.goal-V.lw)<1e-3&&!V.skip?rest+dt:0;V.now=t0;V.big=BIG[xr?'xr':'page'];V.still=rest>1.2&&!BODY.test&&!(navigator.connection&&navigator.connection.saveData);if(V.organ)V.hint='';if(V.lw>-.6)for(const o of OUT)for(const k of wing(o).parts)if(ORDER.rank(wing(o),k,V)<1.5){wing(o).used=t0;break;}
 plan=ORDER.next(list,V);const w=plan&&plan.w,old=ORDER.drop(list,V,w);if(old)drop(old);if(!w){stuck=0;return;}
 let job=jobs.get(w.name),r=null;if(!job)jobs.set(w.name,job=bring(w));
 const was=PACE.ms;PACE.ms=ms;TURN.end=t0+ms;try{
 if(SEND.q.length)sendTurn(xr&&!dark?5e5:waits?2e6:1e6);do{r=job.next();}while(!r.done&&r.value===true&&performance.now()<TURN.end);if(r.done)jobs.delete(w.name);
 const at=API.at+'|'+SEND.q.length+'|'+SEND.ask.length+'|'+SEND.draw.length;stuck=r.value===LOAD_WAIT&&at===stood?stuck+Math.min((t0-ago)/1000,.1):0;stood=at;ago=t0;if(stuck>(/files|fetched/.test(API.at)?30:10)){stuck=0;throw new Error('it waits for ever at '+API.at);}
 }catch(e){console.error(e);const m=String(e.message||e),n=(w.tries||0)+1;drop(w);w.tries=n;w.fail=m;if(n<2)setTimeout(()=>{if(w.fail===m)API.again(w.name);},2500);}finally{TURN.end=Infinity;PACE.ms=was;}
 const d=performance.now()-t0;if(d>API.worst)API.worst=d;if(API.log)API.log.push([d,API.at,r&&(r.done?'done':String(r.value))]);
 },
 worst:0,log:null,at:'',
 ready(organ,fork){const n=PLACE[organ];if(!n)return true;const w=on.get(n);return!!(w&&w.W&&wants(w,fork).every(k=>w.up[k]));},
 gate(r,lw,now){if(now>.25)for(const o of OUT){const w=wing(o);for(const k of w.parts){const s=w.D.sets[k];if(!s.net&&!w.up[k]&&now>=s.lw[0])lw=Math.max(lw,s.lw[0]);}}const n=PLACE[r.organ];if(!n)return lw;const w=wing(n);let g=lw;for(const k of wants(w,r.fork))if(!w.up[k])g=Math.max(g,w.D.sets[k].lw[0]);return g;},
 wide(now){let c=99;for(const o of OUT){const w=wing(o);for(const k of w.parts){const s=w.D.sets[k];if(!s.net&&!w.up[k]&&now<=s.lw[3]+.001)c=Math.min(c,s.lw[3]);}}return c;},
 busy(end,lw){const[,o,f]=end.split('.'),n=PLACE[o];if(!n||lw>.3)return miss(lw);const w=wing(n),L=wants(w,f||'').filter(k=>lw<w.D.sets[k].lw[0]&&lw>w.D.sets[k].lw[3]),up=L.filter(k=>w.up[k]).length;return up===L.length?0:Math.max(.01,Math.min(.99,(up+.5*PACE.part)/L.length));},
 failed(organ){if(organ){const w=on.get(PLACE[organ]);return w&&w.fail?w.name:'';}for(const o of OUT){const w=on.get(o);if(w&&w.fail)return w.name;}return'';},again(n){const w=on.get(n);if(w){w.fail='';w.asked=w.make?1:0;}},
 drive(S,V,dt){
 for(const w of on.values()){
 if(!w.W)continue;const d=w.D;let any=false;if(d.place){outdoors(w,S,V,dt);continue;}if(V.organ===d.organ)w.who=V.who;for(const k in w.up){S[w.name+':'+k+'_a']=0;const l=d.sets[k].lw;if(V.lw<l[0]&&V.lw>l[3])any=true;}
 if(!any||!w.who)continue;const M=mountOf(w.who,d.organ,w.M||(w.M={at:[0,0,0],q:[0,0,0,1],k:1})),O=TRIP.own,q=w.V||(w.V={f:[0,0,0],q:[0,0,0,1],lw:0,t:0,dt:0,netOn:0});
 for(let c=0;c<3;c++)_d[c]=(O.f[c]-M.at[c])/M.k;if(V.organ!==d.organ&&(!BODY.kind[w.who+(WAYS[d.organ].opens||'open')]||Math.hypot(_d[0],_d[1],_d[2])>5*Math.pow(10,O.lw)))continue;w.used=performance.now();wayPath.back(M.q,_d,q.f);const[ax,ay,az,aw]=O.q,[bx,by,bz,bw]=M.q;q.q[0]=aw*bx+ax*bw+ay*bz-az*by;q.q[1]=aw*by-ax*bz+ay*bw+az*bx;q.q[2]=aw*bz+ax*by-ay*bx+az*bw;q.q[3]=aw*bw-ax*bx-ay*by-az*bz;
 q.lw=O.lw-Math.log10(M.k);q.who=w.who;q.organ=d.organ;q.fork=V.organ===d.organ?V.fork:'';q.look=V.look;q.net=V.net;q.nets=V.nets;q.tip=V.tip||0;q.ar=!!V.ar;q.netOn=V.netOn;q.xr=V.xr;q.end=V.end;q.t=w.t;q.dt=dt;w.W.drive(q);for(const k in w.up)S[w.name+':'+k+'_a']=w.W.on[k];
 }
 },
 dispose(){for(const w of on.values())if(w.W){if(w.W.models)w.W.models.dispose();if(w.W.dispose)w.W.dispose();}on.clear();list.length=0;jobs.clear();},
 },_d=[0,0,0];
 function outdoors(w,S,V,dt){
 const O=TRIP.own,q=w.V||(w.V={f:O.f,q:O.q,lw:0,t:0,dt:0,netOn:0});let any=false;for(const k in w.up){S[w.name+':'+k+'_a']=0;const l=w.D.sets[k].lw;if(O.lw<l[0]&&O.lw>l[3])any=true;}
 if(w.W.root)w.W.root.visible=any;if(!any)return;w.used=performance.now();q.f=O.f;q.q=O.q;q.lw=O.lw;q.look=V.look;q.net=V.net;q.nets=V.nets;q.netOn=V.netOn;q.xr=V.xr;q.ar=!!LOOK.o.ar;q.end=V.end;q.t=w.t;q.dt=dt;w.W.drive(q);for(const k in w.up)S[w.name+':'+k+'_a']=w.W.on[k];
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
SETS.trip=inSlices(function*(K){const set=K.newSet('trip');if(late())yield;return Object.assign(set,{params:{trip_at:0},anchors:{origin:[0,0,0]},labels:[],controls:[],explore:()=>({}),cam:{default:[0,0,3.6,0,0,0]},update(){}});});
const HALL={
 feet:{w:[[-.086,.003,.040,.108,-3],[.155,.086,.043,.112,24]],m:[[-.189,.097,.048,.136,-28],[.101,.007,.046,.136,6]]},
 aside:[.60,1.64,-24],
 board:.9,
 title:'Arrivals',groups:['All the way down','Part of the way','Seen close'],
 rows:[[0,'Liver','25 cm'],[0,'Nose','5 cm',''],[0,'Brain','17 cm',''],[0,'Heart','12 cm',''],[0,'Muscle and nerve','30 cm',''],[1,'Ovary','3 cm',''],[1,'Bowel','1.5 m',''],[1,'Lung','25 cm',''],[1,'Blood','5 l',''],[1,'Skin','2 m²',''],[2,'Kidneys','11 cm'],[2,'Stomach','25 cm'],[2,'Pancreas','15 cm'],[2,'Spleen','11 cm'],[2,'Bladder','10 cm'],[2,'Eyes','24 mm']],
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
 const sign=(g,x,y,h)=>{leaf(x,y,h*.78,h);x+=h*.39;y+=h/2;c.strokeStyle=c.fillStyle=gold;c.lineWidth=h*.10;c.beginPath();if(g===2){c.arc(x,y,h*.19,0,7);c.stroke();}else{const a=h*(g? .20:.31);c.moveTo(x,y-a);c.lineTo(x,y+a*.5);c.stroke();c.beginPath();c.moveTo(x-h*.17,y+a-h*.21);c.lineTo(x+h*.17,y+a-h*.21);c.lineTo(x,y+a);c.fill();if(!g)c.fillRect(x-h*.21,y+a+h*.035,h*.42,h*.07);}hinge(x-h*.39,y-h/2,h*.78,h);};
 const put=(r,x,y,w,h,px,few)=>{
 const m=/^([\d.,]+)\s*(.*)$/.exec(r[2])||[0,'',r[2]],n=few,cw=px*.74,uw=px*1.55,g=5,x1=x+h*.78+g,x2=x+w-uw-n*(cw+g);sign(r[0],x,y,h);cell(r[1],x1,y,x2-x1-g,h,px,'left');if(r[3])say(r[3],x2-g-px*.3,y+h/2+px*.22,px*.55,0,dim,'right');
 const d=m[1].match(/\d[.,]?/g)||[];while(d.length<n)d.unshift('');for(let i=0;i<n;i++)cell(d[i],x2+i*(cw+g),y,cw,h,px);cell(m[2],x+w-uw,y,uw,h,px*.92);};
 const by=g=>rows.filter(r=>r[0]===g),head=(g,x,y)=>{say(HALL.groups[g],x,y,36,1,gold);};
 say(HALL.title,32,100,78,1,ink);for(const[i,d]of[[0,'1'],[1,'8'],[2,''],[3,'']])cell(d,CLOCK.x[i],CLOCK.y,CLOCK.w,CLOCK.h,56,'center',ink,1);box(CLOCK.x[2]-14,60,8,8,ink);box(CLOCK.x[2]-14,82,8,8,ink);box(32,126,960,2,'#4a4538');
 const n0=max(1,by(0).length),n1=max(1,by(1).length,by(2).length),free=BH-188-74-26,u=min(96,free/(n0*1.06+n1)),a0=188;head(0,32,a0-14);by(0).forEach((r,i)=>put(r,32,a0+u*1.06*i,960,u*1.06-13,min(62,u*.64),3));const a1=a0+u*1.06*n0+74;for(const g of[1,2]){const x=g===1?32:522;head(g,x,a1-14);by(g).forEach((r,i)=>put(r,x,a1+u*i,470,u-13,min(48,u*.52),3));}
 for(let i=0;i<10;i++)cell(String(i),8+56*i,BH+2,CLOCK.w,CLOCK.h-2,56,'center',ink,1);
 bt.needsUpdate=true;
 };if(late())yield;
 const own=v=>({value:v});if(late())yield;const U={uOut:pic('out',{repeat:false}),uBits:pic('bits',{repeat:false}),uAbove:pic('above',{repeat:false}),uMirror:pic('mirror',{repeat:false}),uLeaves:pic('leaves',{repeat:true}),uTrees:pic('trees',{repeat:false}),uTree:own([4,1,2,3,0].flatMap(i=>{const t=M.trees[i];return[new THREE.Vector4(...t.slice(0,4)),new THREE.Vector4(...t.slice(4))];})),uLight:own(light),uBoard:own(bt),uDim:own(new THREE.Vector4(1,1,1,0)),uDark:own(0),uSpin:own(0),uOpenR:own(0),uUp:own(.06),uTurn:own(new THREE.Vector2()),uFoot:own(['w','m'].flatMap(w=>HALL.feet[w].flatMap(f=>{const a=f[4]*PI/180;return[new THREE.Vector4(f[0],f[1],1/f[2],1/f[3]),new THREE.Vector4(cos(a),sin(a),0,0)];}))),uSils:pic('figures',{repeat:false}),uSunS:own(new THREE.Vector4(...[-.71515,.66457].map(v=>v/Math.hypot(.71515,.66457)),0,0)),uFigs:own(1),uBack:own(new THREE.Vector3(1,1,1)),uStep:own(0),uSheet:own(1),uSeen:own(0),uMove:own(new THREE.Vector4(0,0,1,0))};if(late())yield;
 const O=M.out;if(late())yield;const BT=M.bits;if(late())yield;
 const HEAD=`flat varying vec3 vEye; varying vec3 vMet, vNo; uniform sampler2D uOut, uBits, uAbove, uMirror, uLeaves, uLight, uBoard; uniform vec4 uDim, uFoot[8], uSunS, uMove; uniform sampler2D uSils; uniform sampler2D uTrees; uniform vec4 uTree[10]; uniform float uDark, uSpin, uOpenR, uUp, uFigs, uStep; uniform vec3 uBack; uniform vec2 uTurn; uniform float uHs;
const vec3 HE = vec3(0.0, 1.45, 2.0), H_SUN = vec3(-0.71515, 0.21644, 0.66457), H_SUNO = vec3(-0.63234, 0.37461, 0.67810);
const float H_S = ${M.scale.toFixed(3)};

vec3 hBoardAt(vec3 p, float k) { vec2 c = vec2(${fx(BD[0])}, ${fx(BD[2])}) * k, q = p.xz - c; float s = 1.0 - ${(1-HALL.board).toFixed(3)} * k; return vec3(c.x + uMove.x * k + (uMove.z * q.x + uMove.w * q.y) * s, p.y * s, c.y + uMove.y * k + (uMove.z * q.y - uMove.w * q.x) * s); }
vec3 hBoardOf(vec3 p, float k) { vec2 c = vec2(${fx(BD[0])}, ${fx(BD[2])}) * k, q = (p.xz - c - uMove.xy * k) * ${(1/HALL.board).toFixed(5)}; return vec3(c.x + uMove.z * q.x - uMove.w * q.y, p.y * ${(1/HALL.board).toFixed(5)}, c.y + uMove.w * q.x + uMove.z * q.y); }
vec3 hSq(vec3 c) { return c * c * H_S; }
`;if(late())yield;const PIC0=`
float hNo(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec4 k = i.xyxy + vec4(0.0, 0.0, 1.0, 1.0); vec4 q = fract(vec4(k.x * 0.1031 + k.y * 0.11369, k.z * 0.1031 + k.y * 0.11369, k.x * 0.1031 + k.w * 0.11369, k.z * 0.1031 + k.w * 0.11369)); q = fract(q * (q + 33.33) * 17.17); return mix(mix(q.x, q.y, f.x), mix(q.z, q.w, f.x), f.y); }

float hLeaf(vec2 zy, float lod) { vec4 r = ${rect(BT.wall)}; vec2 u = clamp(vec2((zy.x + 14.0) / 32.0, 1.0 - zy.y / 7.0), 0.004, 0.996); vec2 w = vec2(sin(uT * 0.83 + zy.x * 1.7), sin(uT * 1.13 + zy.y * 2.3 + zy.x)) * vec2(0.0030, 0.011) + vec2(sin(uT * 0.31), 0.0) * 0.0025; float a = textureLod(uBits, r.xy + clamp(u + w, 0.004, 0.996) * r.zw, lod).g, b = textureLod(uBits, r.xy + clamp(u - w.yx * vec2(0.25, 3.0), 0.004, 0.996) * r.zw, lod).g; return a * b; }
float hSlot(float z) { return mod(z + 14.0, 4.0); }
float hClr(float z) { return z > 14.0 ? 2.2 : 1.2; }

float hFleck(vec2 zy, float w) { float k = floor((zy.x + 14.0) / 4.0), on = k > 6.5 ? 0.45 : 0.55 + 0.35 * sin(k * 2.4), l = log2(max(w, 0.01) * 80.0); vec2 u = vec2((zy.x + 1.7 * k) / 9.6 + 0.004 * sin(uT * 0.7 + k), clamp((6.9 - zy.y) / 6.9 + 0.002 * sin(uT * 1.1 + zy.x), 0.02, 0.98)); return 1.0 - on * (1.0 - textureLod(uLeaves, vec2(u.x, u.y * 0.5), l).g * textureLod(uLeaves, vec2(u.x + 0.003 * sin(uT * 0.9), u.y * 0.5 + 0.5), l).g); }

float hSunny(vec3 p, float far) {
float t = (-16.12 - p.x) / H_SUN.x, s = 0.0; vec3 q = p + H_SUN * t; float w = 0.006 + 0.0062 * t + far;
if (t > 0.0 && q.y < 7.2 && q.z > -14.5 && q.z < 17.1) { float z = hSlot(q.z), c = hClr(q.z); s = smoothstep(-w, w, z < 2.0 + 0.5 * c ? min(z, c - z) : z - 4.0) * smoothstep(6.9 + w, 6.9 - w, q.y); if (s > 0.0) s *= hLeaf(q.zy, 0.0) * hFleck(q.zy, w); }
t = (7.2 - p.y) / H_SUN.y; q = p + H_SUN * t; w = 0.0062 * t + far; vec2 e = 4.0 - abs(q.xz - vec2(0.0, 10.0)); if (min(e.x, e.y) > -0.5) { vec4 r = ${rect(BT.roof)}; vec2 u = clamp((q.xz - vec2(-4.0, 6.0)) / 8.0 + 0.008 * vec2(sin(uT * 0.9), sin(uT * 0.7)), 0.01, 0.99); float g = textureLod(uBits, r.xy + u * r.zw, 0.0).g; vec2 l = abs(vec2(mod(q.x + 1.0, 2.0) - 1.0, mod(q.z + 1.0, 2.0) - 1.0)), b = clamp(0.09 / w, 0.0, 1.0) * smoothstep(0.045 + w, 0.045 - w, l) * (1.0 - uOpenR); s += smoothstep(-w, w, e.x) * smoothstep(-w, w, e.y) * g * g * 1.15 * (1.0 - 0.8 * b.x) * (1.0 - 0.8 * b.y); }
return s; }
const vec3 H_WARM = vec3(1.0, 0.63, 0.33), H_COOL = vec3(0.955, 0.995, 1.05), H_NIGHT = vec3(0.45, 0.63, 0.96), H_LEFT = vec3(0.007, 0.011, 0.018);
vec3 hLit(vec4 e) { return e.x * vec3(1.02, 0.77, 0.53) * uDim.x + e.y * vec3(0.76, 0.93, 1.16) * uDim.y + e.z * H_COOL * uDim.z + e.w * H_NIGHT * uDim.w; }
vec4 hLm(vec2 u) { vec4 c = texture2D(uLight, u); return c * c * H_S; }

float hU(float a) { float s = abs(a), q = s < 40.0 ? s * 19.0 : 760.0 + (s - 40.0) * 11.0; if (a < 0.0 && s > 80.0) q = 1200.0 + (s - 80.0) * 7.9; return clamp((1810.0 + sign(a) * q) / 3072.0, 0.001, 0.999); }
vec3 hHaze(vec3 c, float k) { return mix(c, vec3(0.70, 0.70, 0.67), k); }
vec2 hCyl(vec3 o, vec3 d, float R) { vec2 q = o.xz - HE.xz; float a = max(dot(d.xz, d.xz), 1e-6), b = dot(q, d.xz), c = dot(q, q) - R * R, t = (-b + sqrt(max(b * b - a * c, 0.0))) / a; vec3 p = o + d * t - HE; return vec2(hU(degrees(atan(p.x, -p.z))), p.y / R); }
vec4 hBand(vec2 b, float u, float f, float lod) { float e = min(0.5 * exp2(lod) / 1024.0, b.y * 0.45); return textureLod(uOut, vec2(u, clamp(b.x + b.y * f, b.x + e, b.x + b.y - e)), lod); }
vec4 hBit(vec4 r, vec2 u, float lod) { if (max(abs(u.x - 0.5), abs(u.y - 0.5)) > 0.5) return vec4(0.0); return textureLod(uBits, r.xy + clamp(u, 0.006, 0.994) * r.zw, lod); }
vec3 hOut(vec3 o, vec3 d, float px, float soft, bool fine) {
float lod = max(log2(px * 960.0) + soft, soft); vec2 c = hCyl(o, d, 190.0); vec3 col = textureLod(uOut, vec2(c.x, clamp(${fx(O.far[0])} + ${fx(O.far[1])} * (0.40 - c.y) / 0.422, 0.004 + 0.5 * exp2(lod) / 1024.0, ${fx(O.far[0]+O.far[1])} - 0.5 * exp2(lod) / 1024.0)), lod).rgb; col = hSq(col);
if (fine) {
vec3 w = vec3(-30.57, 34.12, -146.1), n = vec3(-0.2048, 0.0, -0.9788), q = o + d * (dot(w - o, n) / dot(d, n)) - w; vec2 m = vec2(dot(q, vec3(0.9788, 0.0, -0.2048)), q.y); float r = length(m), l2 = max(log2(px * 149.0 / 0.148) + soft + 0.35, 0.0); vec3 lit = mix(vec3(1.0), vec3(2.0, 1.45, 0.92), smoothstep(12.0, -30.0, m.x));
if (abs(m.x) < 34.0 && m.y > -34.3 && m.y < 34.0) {
vec4 t = hBit(${rect(BT.tower)}, vec2((m.x + 34.0) / 68.0, (5.0 - m.y) / 39.27), l2); col = mix(col, hHaze(hSq(t.rgb) * lit, 0.32), t.a);
float cs = cos(uSpin), sn = sin(uSpin); vec2 k = vec2(cs * m.x + sn * m.y, cs * m.y - sn * m.x); vec4 g = hBit(${rect(BT.ring)}, vec2(k.x, -k.y) / 61.6 + 0.5, l2); col = mix(col, hHaze(hSq(g.rgb) * lit, 0.40), g.a);
if (r > 25.5) { float a = atan(k.y, k.x) / 0.4188790, i = floor(a + 0.5); for (int j = -1; j < 2; j++) { float h = (i + float(j)) * 0.4188790 + uSpin; vec2 e = m - 30.48 * vec2(cos(h), sin(h)); vec4 b = hBit(${rect(BT.cabin)}, vec2((e.x + 1.75) / 3.5, (0.25 - e.y) / 4.3), max(l2 - 1.0, 0.0)); col = mix(col, hHaze(hSq(b.rgb) * mix(vec3(1.0), lit, 0.5), 0.30), b.a); } }
} }
if (d.y < -0.001) { vec3 p = o + d * ((-0.15 - o.y) / d.y) - HE; float s = 1.6 / max(length(p.xz), 0.1); if (s > 0.0128) { float g = (sqrt(s) - 0.113137) / 0.274161; col = mix(col, hSq(hBand(vec2(${O.ground.map(fx).join(', ')}), hU(degrees(atan(p.x, -p.z))), g, lod).rgb), smoothstep(0.0128, 0.0140, s)); } }
float near = smoothstep(0.448, 0.396, c.x); c = hCyl(o, d, mix(102.0, 48.0, near)); { float g = (0.245 - c.y) / 0.267; if (g > 0.0 && g < 1.0) { vec4 t = hBand(vec2(${O.wood.map(fx).join(', ')}), c.x, g, lod); col = mix(col, hSq(t.rgb), t.a); } }
if (fine) for (int i = 0; i < 5; i++) { vec4 a = uTree[2 * i], r = uTree[2 * i + 1]; vec2 n = normalize(a.xy - HE.xz), g = vec2(-n.y, n.x); float t = dot(a.xy - o.xz, n) / dot(d.xz, n), y = (o.y + d.y * t + 0.15) / a.w, x = dot(o.xz + d.xz * t - a.xy, g) / (2.0 * a.z) + 0.5; x += 0.0035 * y * sin(uT * 0.8 + float(i) * 2.0 + y * 2.0); if (t > 0.0 && min(x, y) > 0.003 && max(x, y) < 0.997) { vec4 k = textureLod(uTrees, r.xy + vec2(x, 1.0 - y) * r.zw, max(log2(px * t * 48.0) + soft, 0.0)); col = mix(col, hSq(k.rgb), k.a); } }
c = hCyl(o, d, 31.0); { float g = (0.36 - c.y) / 0.426667; if (g > 0.0 && g < 1.0) { vec4 t = hBand(vec2(${O.garden.map(fx).join(', ')}), c.x + 0.0006 * sin(uT * 0.9 + c.y * 9.0) * smoothstep(0.0, 0.3, c.y), g, lod); col = mix(col, hSq(t.rgb), t.a); } }
return col; }

vec3 hTint(vec3 c, float away) { float k = smoothstep(0.0, 1.0, clamp(uDark * 1.9 - 0.9 * away, 0.0, 1.0)); float y = dot(c, vec3(0.25, 0.6, 0.15)); return mix(c * vec3(0.405, 0.408, 0.400), vec3(0.013, 0.019, 0.030) + y * vec3(0.013, 0.020, 0.034), k) * mix(vec3(1.0), vec3(0.72, 0.50, 0.32), uStep); }

float hBox(vec3 p, vec3 a, vec3 b) { vec3 u = (a - p) / H_SUNO, v = (b - p) / H_SUNO, n = min(u, v), f = max(u, v); float t0 = max(max(n.x, n.y), max(n.z, 0.0)), t1 = min(min(f.x, f.y), f.z); return smoothstep(0.05, -0.05 - 0.02 * t0, t1 - t0); }
float hRoofSun(vec3 p, vec3 n) { p += n * 0.015; float s = 1.0, o = 4.1 * uOpenR; s *= hBox(p, vec3(-16.5, 7.4, -17.0), vec3(-16.06, 7.72, 19.0)) * hBox(p, vec3(-17.0, 7.4, 18.06), vec3(17.0, 7.72, 18.5)); s *= hBox(p, vec3(-14.6, 7.4, 15.0), vec3(-13.2, 8.12, 17.0)) * hBox(p, vec3(-11.4, 7.4, 15.0), vec3(-10.0, 8.12, 17.0)); if (p.y < 7.76) s *= hBox(p, vec3(-4.2, 7.4, 5.8), vec3(4.2, 7.78, 14.2)); s *= hBox(p, vec3(-4.12 - o, 7.81, 5.9), vec3(-o, 7.86, 14.1)) * hBox(p, vec3(o, 7.81, 5.9), vec3(4.12 + o, 7.86, 14.1)); return s; }
vec3 hCeil(vec2 q, float w) { float d = abs(mod(q.x, 4.0) - 2.0), z1 = abs(q.x) < 4.0 ? 5.0 : 15.6, l = smoothstep(0.46 + w, 0.46 - w, d) * smoothstep(11.0 + w, 11.0 - w, abs(q.x)) * smoothstep(-12.4 - w, -12.4 + w, q.y) * smoothstep(z1 + w, z1 - w, q.y) * min(1.0, 0.75 + 0.6 / (0.6 + w) * 0.25); vec2 r = abs(q - vec2(0.0, 10.0)) - 4.0; return mix(mix(vec3(0.235, 0.165, 0.105), vec3(1.0, 0.985, 0.955) * 1.9, l), vec3(0.50, 0.56, 0.64), smoothstep(w, -w, max(r.x, r.y))); }
float hChip(vec2 q, float s, float px) { float see = smoothstep(0.55, 0.20, px / s); if (see <= 0.0) return 0.0; q /= s; vec2 i = floor(q), f = fract(q) - 0.5; float h = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453), g = fract(h * 57.31), a = h * 40.0, c = cos(a), n = sin(a), r = 0.16 + 0.20 * g; f = mat2(c, n, -n, c) * (f - 0.12 * vec2(c, n)); return see * (fract(h * 91.7) > 0.5 ? 0.085 : -0.11) * smoothstep(r + px / s, r - px / s, length(f * vec2(1.0, 1.3 + 0.8 * g)) + 0.05 * sin(a + 5.0 * f.x / 0.3)); }
float hLine(float x, float w, float px) { return clamp((w * 0.5 - abs(x)) / px + 0.5, 0.0, 1.0) * min(1.0, w / px); }
`;if(late())yield;
 const PIC=PIC0+`
float hBough(vec2 zy) { vec2 dx = dFdx(zy) / vec2(9.6, 13.8), dy = dFdy(zy) / vec2(9.6, 13.8); float k = floor((zy.x + 14.0) / 4.0), on = k < 0.5 ? 0.5 : k < 1.5 ? 1.0 : k < 2.5 ? 0.0 : k < 3.5 ? 0.75 : k < 4.5 ? 1.0 : k < 5.5 ? 0.2 : 0.9; if (on < 0.05) return 1.0; float z = zy.x + 2.3 * k; vec2 u = vec2(z / 9.6, (6.9 - zy.y) / 6.9); u.x = mod(k, 2.0) < 0.5 ? u.x : -u.x;
float w = 0.6 + 0.4 * sin(uT * 0.37 + k); vec2 a = vec2(0.0042, 0.0016) * w * vec2(sin(uT * 1.27 + zy.y * 1.9 + k * 2.0), sin(uT * 1.9 + z * 2.3)), b = vec2(0.0062, 0.0020) * w * vec2(sin(uT * 0.93 + zy.y * 1.3 + k), sin(uT * 1.4 + z * 1.7 + 1.0)); u.y = clamp(u.y, 0.01, 0.99);
float f = textureGrad(uLeaves, vec2(u.x + a.x, (u.y + a.y) * 0.5), dx, dy).g, g = textureGrad(uLeaves, vec2(u.x + b.x, clamp(u.y + b.y, 0.005, 0.995) * 0.5 + 0.5), dx, dy).g; return 1.0 - on * (1.0 - f * g); }
`;if(late())yield;
 const moved=m=>(m?new THREE.Vector4(m[0],m[1],cos(m[2]*PI/180),sin(m[2]*PI/180)):new THREE.Vector4(0,0,1,0));if(late())yield;
 const FLAPS=`

vec3 hDigit(float n, vec2 u) { return textureGrad(uBoard, vec2((8.0 + 56.0 * n + u.x) / 1024.0, 1.0 - (${fx(BH)} + 1.0 + u.y) / ${fx(BT0)}), dFdx(vUv) * vec2(0.7, 0.66), dFdy(vUv) * vec2(0.7, 0.66)).rgb; }
vec3 hBoard(vec2 q) { vec3 t = textureGrad(uBoard, vec2(q.x / 1024.0, 1.0 - q.y / ${fx(BT0)}), dFdx(vUv) * vec2(0.7, 0.66), dFdy(vUv) * vec2(0.7, 0.66)).rgb; float y = q.y - 38.0; if (y < 0.0 || y > 68.0 || q.x < 886.0 || q.x > 990.0) return t; bool last = q.x > 939.0; float x = q.x - 886.0 - (last ? 54.0 : 0.0); if (x > 50.0) return t;
float m = 40.0 + mod(floor(uT / 60.0), 20.0), p = m < 40.5 ? 59.0 : m - 1.0, a = last ? mod(m, 10.0) : floor(m / 10.0), b = last ? mod(p, 10.0) : floor(p / 10.0), f = clamp(fract(uT / 60.0) * 60.0 / 0.5, 0.0, 1.0), h = 35.0, k = y - h; if (uT < 1.0 || a == b) f = 1.0;
if (k < 0.0) { float c = cos(f * 3.1416); return c > 0.02 && -k < h * c ? hDigit(b, vec2(x, h + k / c)) * (1.0 - 0.5 * f) : hDigit(a, vec2(x, y)); }
float c = -cos(f * 3.1416); return c > 0.02 && k < h * c ? hDigit(a, vec2(x, h + k / c)) : hDigit(b, vec2(x, y)); }
`;if(late())yield;
 const TOEYE='vEye = (eye - W[3].xyz) * mat3(W) / dot(W[0].xyz, W[0].xyz);';if(late())yield;const NOLIGHT='m.col = vec3(0.0); m.open = 0.0; m.sun = 0.0; m.rough = 1.0;';if(late())yield;const add=(g,m,o)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;if(o)e.renderOrder=o;G.add(e);return e;};if(late())yield;
 const form=n=>{const g=new THREE.BufferGeometry();for(const[k,w,q]of[['position',3,true],['aN',2,true],['aCol',4,true],['aBake',4,true],['aUv',2,true]])g.setAttribute(k,new THREE.BufferAttribute(MODELS.arr('hall',n+'.'+k),w,q));g.setIndex(new THREE.BufferAttribute(MODELS.arr('hall',n+'.index'),1));g.userData={box:M[n].box};return g;};if(late())yield;const hg=form('hall');if(late())yield;
 const ceilOf=inSlices(function*(){
 const p=[];if(late())yield;const n=[];if(late())yield;const k=[];if(late())yield;const ix=[];if(late())yield;const quad=(P,N,K)=>{const b=p.length/3;P.forEach((v,i)=>{p.push(...v);n.push(...N);k.push(...(K[i]||K[0]));});ix.push(b,b+1,b+2,b,b+2,b+3);};if(late())yield;const T=6.9;if(late())yield;const down=[0,-1,0];if(late())yield;const cut=(a,b,step)=>{const m=max(1,Math.round((b-a)/step));return Array.from({length:m+1},(_,i)=>a+(b-a)*i/m);};if(late())yield;
 const sheet=(xs,zs,y,K)=>{for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++)quad([[xs[i],y,zs[j]],[xs[i+1],y,zs[j]],[xs[i+1],y,zs[j+1]],[xs[i],y,zs[j+1]]],down,typeof K==='function'?[K(xs[i]),K(xs[i+1]),K(xs[i+1]),K(xs[i])]:[K]);};if(late())yield;
 const Z0=-14;if(late())yield;const Z1=16.6;if(late())yield;const XW=14;if(late())yield;const W=.46;if(late())yield;const A=-12.4;if(late())yield;const FR=.045;if(late())yield;const strips=[-10,-6,-2,2,6,10];if(late())yield;const end=x=>(abs(x)<3?5:15.6);if(late())yield;const UP=T+.07;if(late())yield;
 for(const x of strips){if(late())yield;const z0=A,z1=end(x),o=W+FR,y=T-.012;sheet([x-o,x-W],cut(z0-FR,z1+FR,3),y,[3,1]);sheet([x+W,x+o],cut(z0-FR,z1+FR,3),y,[3,1]);sheet([x-W,x+W],[z0-FR,z0],y,[3,1]);sheet([x-W,x+W],[z1,z1+FR],y,[3,1]);
 const zs=cut(z0,z1,2.5);for(let i=0;i+1<zs.length;i++){if(late8())yield;const a=zs[i],b=zs[i+1];for(const d of[-1,1]){if(late8())yield;const e=x+d*W;quad([[e,y,a],[e,y,b],[e,UP,b],[e,UP,a]],[-d,0,0],[[3,.8],[3,.8],[3,1.6],[3,1.6]]);}sheet([x-W,x-.30,x,x+.30,x+W],[a+(i? .006:0),(a+b)/2,b-.006],UP,v=>[2,1-.24*Math.pow(abs(v-x)/W,2)]);if(i)sheet([x-W,x+W],[a-.006,a+.006],UP,[2,.45]);}
 for(const[z,d]of[[z0,1],[z1,-1]]){if(late8())yield;quad([[x-W,y,z],[x+W,y,z],[x+W,UP,z],[x-W,UP,z]],[0,0,d],[[3,.8],[3,.8],[3,1.6],[3,1.6]]);}}if(late())yield;
 const H=4.24;if(late())yield;const HA=5.76;if(late())yield;const HB=14.24;if(late())yield;const xs=[-XW,...strips.flatMap(x=>[x-W,x+W]),XW];if(late())yield;for(let i=0;i+1<xs.length;i++){if(late())yield;const a=xs[i],b=xs[i+1],light=i%2;const bands=light?[[Z0,A],[end((a+b)/2),Z1]]:[[Z0,Z1]];for(const[z0,z1]of bands){if(late8())yield;const cx=[a,...[-H,H].filter(v=>v>a&&v<b),b];for(let c=0;c+1<cx.length;c++){if(late8())yield;const m=(cx[c]+cx[c+1])/2,zz=abs(m)<H?[[z0,min(z1,HA)],[max(z0,HB),z1]]:[[z0,z1]];for(const[u,v]of zz){if(late8())yield;if(v>u+.01)sheet(cut(cx[c],cx[c+1],1.5),cut(u,v,1.6),T,[1,0]);}}}}if(late())yield;
 for(const[x0,x1,z0,z1]of[[-H,-4,HA,HB],[4,H,HA,HB],[-4,4,HA,6],[-4,4,14,HB]]){if(late())yield;sheet([x0,x1],cut(z0,z1,3),T-.012,[3,1]);}if(late())yield;
 for(const[x0,x1,z0,z1]of[[-16,-XW-.03,Z0,18],[XW+.03,16,Z0,18],[-XW-.03,XW+.03,Z1+.03,18]]){if(late())yield;sheet(cut(x0,x1,2),cut(z0,z1,2),T,[0,0]);}if(late())yield;for(const[x0,x1,z0,z1]of[[-XW-.03,-XW,Z0,Z1+.03],[XW,XW+.03,Z0,Z1+.03],[-XW,XW,Z1,Z1+.03]]){if(late())yield;sheet([x0,x1],[z0,z1],T+.02,[4,0]);}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));if(late())yield;g.setAttribute('aUv',new THREE.Float32BufferAttribute(k,2));if(late())yield;g.setIndex(ix);if(late())yield;return g;});if(late())yield;const cg=(yield*ceilOf.bits());if(late())yield;
 const target=(w,h,o)=>new THREE.WebGLRenderTarget(w,h,Object.assign({minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,depthBuffer:false,anisotropy:4},o));if(late())yield;const rtW=target(512,1024,{wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,anisotropy:8});if(late())yield;
 const ceiling=add(cg,FX.solid(set,{geo:cg,col:'#ffffff',uv:true,side:THREE.DoubleSide,uniforms:Object.assign({},U,{uWood:own(rtW.texture)}),head:HEAD+`varying vec3 vLit, vShe; varying float vWood;\n#ifdef attribute\n${PIC0}\n#endif\n`,fhead:'uniform sampler2D uWood;',move:'vMet = p; vNo = n; vUv = vec2(p.x, p.z * 0.25);',last:`${TOEYE} { vec2 q = vMet.xz; vec4 l = hLm((vec2(160.5, 0.5) + clamp((q + vec2(16.0, 14.0)) / 32.0, 0.0, 1.0) * 95.0) / 256.0); vec3 e = hLit(l), D = normalize(vMet - vEye); float k = aUv.x, F = 1.0 - abs(D.y); F *= F; F *= F * (1.0 - abs(D.y)); vWood = k > 0.5 && k < 1.5 ? 1.0 : 0.0; vShe = vec3(0.0);
vLit = k < 0.5 ? 0.80 * e : k < 1.5 ? e * 1.05 + 0.05 * H_COOL * uDim.z : k < 2.5 ? vec3(1.0, 0.985, 0.955) * (2.0 * aUv.y * uDim.z) + e * 0.12 : k < 3.5 ? e * 0.80 + H_COOL * (0.16 * aUv.y * uDim.z) : e * 0.05; if (vWood > 0.5) vShe = vec3(0.44, 0.385, 0.32) * (0.42 * F * smoothstep(0.1, -0.6, D.z) * (uDim.x * 0.8 + 0.05)); }`,
 body:'vec3 w = texture2D(uWood, vUv).rgb, k = fxFin((vLit * mix(vec3(1.0), w * w, vWood) + vShe) * uBack) + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0 * uFin; gl_FragColor = vec4(k, 1.0) * (uMelt * uPart); return;'}),4);if(late())yield;
 const pick=(g,ks)=>{const k=g.attributes.aCol.array,I=g.index.array,o=[];for(let i=0;i<I.length;i+=3)if(ks.includes(Math.round(k[4*I[i]+3]/20)))o.push(I[i],I[i+1],I[i+2]);const q=new THREE.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(o);q.userData=g.userData;return q;};if(late())yield;const NOT6=[0,1,2,3,4,5,7,8,9,11];if(late())yield;
 const house=add(pick(hg,NOT6),FX.solid(set,{geo:hg,col:'#ffffff',uv:true,near:1,uniforms:U,head:HEAD+'varying vec4 vLamp; flat varying float vKind;',fhead:PIC+FLAPS,move:'vKind = floor(aCol.a * 12.75 + 0.5); if (vKind > 8.5 && vKind < 9.5 || vKind > 10.5) p.x += (aUv.x < 0.5 ? -4.1 : 4.1) * uOpenR; if (vKind > 0.5 && vKind < 1.5 || vKind > 2.5 && vKind < 3.5) { p = hBoardAt(p, 1.0); n = hBoardAt(n, 0.0); } vMet = p; vNo = n; vLamp = aBake * aBake * '+M.scale.toFixed(3)+';',last:TOEYE,body:`{
vec3 D = normalize(vMet - vEye), N = normalize(vNo), c; float px = max(length(fwidth(vMet)), 1e-4); ${NOLIGHT}
if (vKind < 4.5) {
vec3 e = hLit(vLamp); float s = uDim.x > 0.001 ? max(dot(N, H_SUN), 0.0) : 0.0; if (s > 0.0) s *= hSunny(vMet + N * 0.02, 0.0); e += H_WARM * (1.25 * s * uDim.x); c = vCol.rgb * e;
if (vKind > 0.5 && vKind < 1.5) { vec3 t = hBoard(vec2(vUv.x * 1024.0, (1.0 - vUv.y) * ${fx(BH)})); t *= t; c = t * (0.30 + 0.55 * e) * (1.0 - 0.45 * uDark); }
else if (vKind > 1.5 && vKind < 2.5) { c = c * 0.45 + mix(vec3(0.40, 0.37, 0.32), vec3(0.62, 0.60, 0.55), smoothstep(0.0, 0.9, vUv.y)) * (0.95 * uDim.z) * (0.80 + 0.20 * sin(3.1416 * vUv.x)) + H_NIGHT * 0.035 * uDim.w; }
float F = pow(1.0 - max(dot(N, -D), 0.0), 5.0); if (vKind > 3.5) { float rib = abs(fract(vUv.x * 1.4 / 0.028) - 0.5) * 2.0; c *= 1.0 - (0.30 * smoothstep(0.55, 1.0, rib) - 0.10 * smoothstep(0.45, 0.0, rib)) * smoothstep(0.012, 0.003, px); c *= 1.0 - 0.7 * hLine((vUv.y - 0.5) * 0.6, 0.006, px); c += e * 0.10 * pow(max(N.y, 0.0), 3.0); } c += e * (0.03 + 0.22 * F) * (vKind > 0.5 && vKind < 1.5 ? 0.12 : vKind > 1.5 ? 1.0 : 0.6);
} else if (vKind < 5.5) {
float a = abs(N.x) > 0.5 ? vMet.z : vMet.x; float j = max(hLine(mod(a + 1.0, 2.0) - 1.0, 0.014, px), hLine(vMet.y - 2.72, 0.014, px)), k = floor((a + 32.0) * 0.5) + 17.0 * step(2.72, vMet.y); c = vCol.rgb * hLit(hLm(vUv)); c *= 0.985 + 0.03 * fract(sin(k * 12.9898) * 43758.5453); float s = max(dot(N, H_SUN), 0.0); if (s > 0.0 && uDim.x > 0.001) c += vCol.rgb * H_WARM * (1.25 * s * uDim.x * hSunny(vMet, 0.0));
c *= 1.0 - 0.62 * j; float g = smoothstep(px, -px, vMet.y - 0.045); c = mix(c, c * 0.16 + H_NIGHT * 1.1 * uDim.w, g); c *= 1.0 - 0.10 * exp(-vMet.y * 14.0) * (1.0 - uDim.w);
} else if (vKind < 9.5) {
float s = max(dot(N, H_SUNO), 0.0); if (s > 0.0 && vMet.y > 7.2 && vKind < 9.0) s *= hRoofSun(vMet, N); vec3 sky = vec3(0.22, 0.28, 0.40) * (0.62 + 0.38 * N.y); if (vKind > 7.5 && vKind < 8.5) { vec2 g = abs(mod(vMet.xz + 2.0, 4.0) - 2.0), e = vec2(16.06, 17.0) - abs(vMet.xz - vec2(0.0, 1.0)); vec2 r = max(abs(vMet.xz - vec2(0.0, 10.0)) - 4.2, 0.0); sky *= 1.0 - 0.45 * exp(-max(min(e.x, e.y), 0.0) / 0.20) - 0.40 * exp(-length(r) / 0.16); s *= 1.0 - 0.25 * hLine(g.x, 0.06, px); sky *= 1.0 - 0.18 * hLine(g.x, 0.06, px); float n = hNo(vMet.xz * vec2(0.5, 0.22)) * 0.6 + hNo(vMet.xz * vec2(3.0, 1.2)) * 0.4; s *= 0.90 + 0.16 * n; sky *= 0.93 + 0.12 * n; }
c = vCol.rgb * (H_WARM * vec3(1.0, 1.08, 1.25) * 1.55 * s + sky); if (vKind > 8.5) { vec3 e = vCol.rgb * hLit(vLamp); c = N.y < -0.5 ? e : vEye.y < 7.0 ? mix(e, c, 0.5) : c; }
} else if (vKind < 10.5) { vec2 u = (vMet.xz + 70.0) / 140.0; c = hSq(texture2D(uAbove, u).rgb); float gy = dot(c, vec3(0.3, 0.6, 0.1)); c = mix(vec3(gy) * vec3(0.95, 1.0, 0.86), c, 0.62) * 0.52; float n1 = hNo(vMet.xz * 3.1), n2 = hNo(vMet.xz * 11.0) * smoothstep(0.12, 0.03, px), n3 = hNo(vMet.xz * 0.45); c *= 0.72 + 0.26 * n1 + 0.24 * n2 + 0.10 * n3; fxCov = 0.0; }
else { vec3 R = reflect(D, N); float up = clamp(R.y, 0.0, 1.0), k = 0.10 + 0.75 * pow(1.0 - up, 3.0); c = mix(vec3(0.30, 0.34, 0.42), vec3(0.10, 0.16, 0.27), up) * k * 1.6; c += vec3(0.16, 0.165, 0.165) * uDim.z * up * up + vec3(0.010, 0.014, 0.016); c += H_WARM * 0.10 * smoothstep(0.55, 0.8, hNo(R.xz * 5.0 + vMet.xz * 0.05)) * k; }
m.emi = c * uBack; }`}));if(late())yield;const house0=add(pick(form('hall0'),NOT6),house.material);if(late())yield;
 const flat=(x0,x1,z0,z1,y)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x0,y,z1,x1,y,z1,x1,y,z0,x0,y,z0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);return g;};if(late())yield;
 const FIGS=`

float hSil(int w, vec2 q, float a, float lod) {
if (abs(q.x) > 0.48 || q.y < 0.0 || q.y > 1.96) return 0.0; float i = floor(a), v = (float(w) + 1.0 - 0.5 * q.y) * 0.5; return mix(textureLod(uSils, vec2(fract((i + 0.5 + q.x) / 32.0), v), lod).r, textureLod(uSils, vec2(fract((i + 1.5 + q.x) / 32.0), v), lod).r, a - i); }
vec3 hIn(vec3 p, int i) { p.x -= i == 0 ? -0.55 : 0.55; p.y -= uUp; float a = radians(i == 0 ? uTurn.x : uTurn.y), c = cos(a), s = sin(a); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }
float hSide32(vec2 s, int i) { return mod((atan(s.x, s.y) - radians(i == 0 ? uTurn.x : uTurn.y)) * 5.0929582, 32.0); }

vec3 hSide(vec3 p, vec3 R, float t, bool ends, float bl) {
vec3 h = p + R * t, b;
if (ends && R.z < 0.0) { vec2 m = hCyl(p, R, 90.0); float far = p.z + 14.0; b = hTint(hSq(textureLod(uMirror, vec2(m.x, clamp((0.48 - m.y) / 0.50, 0.004, 0.996)), 0.4 + 2.0 * smoothstep(0.5, 16.0, far)).rgb), abs(h.x) / 16.0); b = mix(b, vec3(0.24, 0.23, 0.22) * (0.1 + 0.9 * uDim.y), smoothstep(-0.25, 0.25, h.y + R.y * 2.4 / max(-R.z, 0.02) - 6.9));
b = mix(b, vec3(0.20) * uDim.z + H_LEFT, smoothstep(0.05 + 0.03 * far, 0.02, h.y) * smoothstep(3.0, 0.0, far)); float tc = (-13.5 - p.z) / R.z; if (tc > 0.0) { float x = p.x + R.x * tc, e = abs(mod(x, 4.0) - 2.0), w = 0.004 + 0.030 * tc; b = mix(b, vec3(0.46) * uDim.z + H_LEFT, 0.94 * clamp(0.16 / (0.16 + w), 0.0, 1.0) * smoothstep(0.08 + w, 0.08 - w, e)); } }
else if (!ends && R.x < 0.0) { float cl = 0.5 * hClr(h.z), z = abs(mod(h.z + 16.0 - cl, 4.0) - 2.0), g = smoothstep(cl - bl, cl + bl, z); vec2 m = hCyl(p, R, 70.0); b = hTint(mix(hSq(textureLod(uMirror, vec2(m.x, clamp((0.48 - m.y) / 0.50, 0.004, 0.996)), 1.5).rgb), vec3(0.0), g), 0.5); b += g * uDim.x * (H_WARM * (0.44 * hLeaf(h.zy, 3.0)) + vec3(0.13, 0.15, 0.18)); }
else { vec2 u = ends ? vec2((h.x + 16.0) * 4.0, 160.0 + h.y * 4.058) : vec2(128.0 + (h.z + 14.0) * 4.0, 160.0 + h.y * 4.058); b = 0.82 * hLit(hLm(clamp(u, vec2(ends ? 0.5 : 128.5, 160.5), vec2(ends ? 127.5 : 255.5, 187.5)) / 256.0)); if (!ends) b += H_WARM * 0.45 * uDim.x * hSunny(vec3(15.98, h.yz), bl * 0.5); }
return b; }
vec2 hFigure(vec3 p, vec3 R, float blur) {
vec2 best = vec2(0.0, 1e3), s = normalize(R.xz); float hz = max(length(R.xz), 1e-4); for (int i = 0; i < 2; i++) { vec3 o = p - vec3(i == 0 ? -0.55 : 0.55, uUp, 0.0); float u = o.x * s.y - o.z * s.x, t = -dot(o.xz, s) / hz, e = abs(u); if (e > 0.75 || t < -0.5) continue; float b = blur * max(t, 0.0) + 0.004, a = t < 0.0 ? 0.0 : uFigs * hSil(i, vec2(u, o.y + R.y * t), hSide32(s, i), max(log2(b * 120.0), 0.0));
float half_ = sqrt(max(0.2025 - u * u, 0.0)) / hz, y0 = o.y + R.y * (t - half_), pl = smoothstep(-b, b, 0.45 - e) * smoothstep(b, -b, y0) * smoothstep(-0.01, 0.01, t - half_); a = max(a, pl); if (a > best.x) best = vec2(a, max(t - 0.1, 0.02)); } return best; }
float hPosts(vec3 p) { p = hBoardOf(p, 1.0); float s = 1.0; for (int i = 0; i < 2; i++) { vec2 g = abs(p.xz - vec2(${fx(BD[0])} + (i == 0 ? -1.0 : 1.0) * ${fx(BD[3]/2+.03)}, ${fx(BD[2])})) - vec2(0.08, 0.26); s *= 1.0 - 0.45 * exp(-length(max(g, 0.0)) / 0.05); } return s; }
float hShade(vec3 p) {
float s = 1.0; for (int i = 0; i < 2; i++) { vec3 o = hIn(p, i); float r = length(o.xz), h = uUp; s *= 1.0 - 0.80 * exp(-max(r - 0.42, 0.0) / (0.016 + 0.05 * h)) * step(0.40, r) - (0.20 + 0.10 * min(h, 1.0)) * exp(-max(r - 0.45, 0.0) / (0.10 + 0.35 * h)) - 0.10 * uFigs * exp(-r * r / 1.6); s *= 1.0 - 0.95 * step(r, 0.41); } return s; }
`;if(late())yield;
 const FL=`{
vec3 D = normalize(vMet - vEye), p = vMet; vec2 q = p.xz; float px = max(length(fwidth(vMet)), 1e-4); ${NOLIGHT}
float shade = hShade(p);
if (uAR > 0.5) { float r = min(length(q - vec2(-0.55, 0.0)), length(q - vec2(0.55, 0.0))); float a = (1.0 - shade) * 0.8 * smoothstep(2.2, 1.0, r); if (a < 0.004) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, a); return; }
if (p.z < -14.0) discard;
vec3 irr = hLit(hLm(vec2(0.5 + clamp((q.x + 16.0) * 5.0, 0.5, 159.5) - 0.5, clamp((q.y + 14.0) * 5.0, 0.5, 159.5)) / 256.0)) * shade; float sun = uDim.x > 0.001 ? hSunny(p, 0.0) : 0.0; { vec2 u = (q - vec2(${fx(M.patch[0])}, ${fx(M.patch[2])})) / vec2(${fx(M.patch[1]-M.patch[0])}, ${fx(M.patch[3]-M.patch[2])}); if (max(abs(u.x - 0.5), abs(u.y - 0.5)) < 0.495) { vec4 r = ${rect(BT.patch)}; vec3 k = textureLod(uBits, r.xy + u * r.zw, 0.0).rgb; vec2 e = smoothstep(0.5, 0.46, abs(u - 0.5)); float on = e.x * e.y; sun *= mix(1.0, k.r, on); irr *= mix(1.0, k.g, on); } } if (sun > 0.002) sun *= 1.0 - hFigure(p + vec3(0.0, 0.002, 0.0), H_SUN, 0.014).x; irr += H_WARM * (0.98 * sun * uDim.x) * mix(1.0, shade, 0.5);
vec3 alb = vec3(0.495, 0.492, 0.485) * (0.965 + 0.05 * hNo(q * 1.7) + 0.02 * hNo(q * 9.0)); { float g = max(hChip(q, 0.026, px), hChip(q + 3.7, 0.015, px)) + min(hChip(q + 9.1, 0.026, px), hChip(q + 5.3, 0.012, px)); alb *= 1.0 + g; vec2 j = mod(q, 4.0) - 2.0; alb *= 1.0 - 0.34 * max(hLine(j.x, 0.007, px), hLine(j.y, 0.007, px)); }
irr *= hPosts(p);
vec3 c = alb * irr;

float nv = clamp(-D.y, 0.0, 1.0), F = 0.045 + 0.72 * pow(1.0 - nv, 3.6); vec3 R = normalize(vec3(D.x, max(-D.y, 0.002), D.z)), b; vec3 iv = 1.0 / (abs(R) + 1e-5); float ty = (6.9 - p.y) * iv.y, tz = (R.z < 0.0 ? p.z + 14.0 : 18.0 - p.z) * iv.z, tx = (R.x < 0.0 ? p.x + 16.0 : 16.0 - p.x) * iv.x, t = min(tx, tz), bl = 0.02 + 0.05 * min(t, ty), hy = p.y + R.y * t, up = smoothstep(-bl, bl, hy - 6.9);
if (up < 1.0) { b = hSide(p, R, tz < tx ? tz : tx, tz < tx, bl); float e = (tz < tx ? tx - tz : tz - tx) * (tz < tx ? abs(R.x) : abs(R.z)); if (e < bl * 2.0) b = mix(hSide(p, R, tz < tx ? tx : tz, tz >= tx, bl), b, 0.5 + 0.5 * smoothstep(0.0, bl * 2.0, e)); } else b = vec3(0.0);
t = min(t, ty); if (up > 0.0) b = mix(b, hCeil(p.xz + R.xz * ty, 0.02 + 0.05 * ty) * uDim.z + H_LEFT, up);
{ vec3 pb = hBoardOf(p, 1.0), Rb = hBoardOf(R, 0.0); float tb = (${fx(BD[2])} - pb.z) / Rb.z; if (tb > 0.0 && tb < t) { vec2 k = pb.xy + Rb.xy * tb - vec2(${fx(BD[0])}, ${fx(BD[1])}), g = abs(k) - vec2(${fx(BD[3]/2)}, ${fx(BD[4]/2)}); float w = 0.025 * tb + 0.004; vec3 f = textureLod(uBoard, vec2(k.x / ${fx(BD[3])} + 0.5, (k.y / ${fx(BD[4])} + 0.5) * 0.946 + 0.054), 2.5 + 0.35 * tb).rgb; float e = abs(abs(k.x) - ${fx(BD[3]/2+.028)}) - 0.024; b = mix(b, (vec3(0.03) + f * f * 0.7) * uDim.z, smoothstep(w, -w, g.x) * smoothstep(w, -w, g.y)); b = mix(b, vec3(0.42) * uDim.z, smoothstep(w, -w, e) * smoothstep(w, -w, g.y - 0.06) * 0.9); b = mix(b, vec3(0.42) * uDim.z, smoothstep(w, -w, e) * smoothstep(${fx(-BD[1]+BD[4]/2)}, ${fx(-BD[4]/2)}, k.y) * 0.9 * clamp(0.05 / (0.05 + w), 0.0, 1.0)); } }
{ float ts = (-8.85 - p.z) / R.z; if (ts > 0.0 && ts < t) { vec2 h2 = p.xy + R.xy * ts; float w = 0.06 * ts + 0.01, x = abs(mod(h2.x + 6.1 + 0.28, 0.56) - 0.28), a = smoothstep(0.235 + w, 0.235 - w, x) * smoothstep(-6.4 - w, -6.4 + w, h2.x) * smoothstep(-3.6 + w, -3.6 - w, h2.x) * smoothstep(0.38 - w, 0.38 + w, h2.y) * smoothstep(0.84 + w, 0.84 - w, h2.y); b = mix(b, vec3(0.50) * uDim.z + H_LEFT, a); vec2 k = abs(h2 - vec2(-3.12, 0.38)) - vec2(0.24, 0.30); b = mix(b, vec3(0.52) * uDim.z + H_LEFT, smoothstep(w, -w, k.x) * smoothstep(w, -w, k.y)); } }
{ vec2 g = hFigure(p, R, 0.05); b = mix(b, (vec3(0.60, 0.585, 0.56) * uDim.z + H_LEFT) * (0.55 + 0.45 * smoothstep(0.0, 0.5, g.y)), g.x); }
c = c * (1.0 - 0.9 * F) + b * F; m.emi = c * uBack; }`;if(late())yield;
 const FM=FX.solid(set,{geo:flat(-16,16,-14,18,0),col:'#ffffff',uniforms:U,head:HEAD,fhead:PIC+FIGS,move:'vMet = p; vNo = n;',last:TOEYE,body:FL});if(late())yield;const floor=add(flat(-16,16,-14,18,0),FM,1);if(late())yield;floor.name='hall-floor';if(late())yield;
 for(const[k,v]of[['transparent',true],['blending',THREE.CustomBlending],['blendSrc',THREE.OneFactor],['blendDst',THREE.OneMinusSrcAlphaFactor],['blendSrcAlpha',THREE.OneFactor],['blendDstAlpha',THREE.OneMinusSrcAlphaFactor],['depthWrite',false]]){if(late())yield;const d=Object.getOwnPropertyDescriptor(FM,k),own=d&&d.get?d.get:()=>d.value,set0=d&&d.set?d.set:x=>{d.value=x;};Object.defineProperty(FM,k,{configurable:true,enumerable:true,get:()=>(FX.u.uAR.value>.5?v:own.call(FM)),set:set0});}if(late())yield;
 const gg=(yield*(function*(){const p=[];if(late())yield;const ix=[];if(late())yield;const quad=(...q)=>{const n=p.length/3;p.push(...q.flat());ix.push(n,n+1,n+2,n,n+2,n+3);};if(late())yield;quad([-16.3,-.1,-14],[16.3,-.1,-14],[16.3,6.95,-14],[-16.3,6.95,-14]);if(late())yield;for(let k=0;k<8;k++){if(late())yield;const z=-14+4*k,e=z+(k===7?2.2:1.2);quad([-16.24,0,e],[-16.24,0,z],[-16.24,6.9,z],[-16.24,6.9,e]);quad([-16,0,z+4],[-16,0,e],[-16,6.9,e],[-16,6.9,z+4]);}if(late())yield;quad([-4.2,7.77,5.8],[4.2,7.77,5.8],[4.2,7.77,14.2],[-4.2,7.77,14.2]);if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(late())yield;g.setIndex(ix);if(late())yield;g.computeVertexNormals();if(late())yield;return g;})());if(late())yield;
 const glass=add(gg,FX.solid(set,{geo:gg,col:'#ffffff',near:1,uniforms:U,head:HEAD,fhead:PIC,move:'vMet = p; vNo = n;',last:TOEYE,body:`{
vec3 D = normalize(vMet - vEye), c; float px = max(length(fwidth(vMet)), 1e-4), an = max(length(fwidth(D)), 1e-5); ${NOLIGHT}
if (vMet.y > 7.5) { c = mix(vec3(0.44, 0.50, 0.58), vec3(0.15, 0.24, 0.42), smoothstep(0.2, 1.0, D.y)); float f1 = hNo(vMet.xz * 0.35 + D.xz * 6.0) * 0.6 + hNo(vMet.xz * 0.9 + D.xz * 14.0) * 0.4; c = mix(c, vec3(0.92, 0.76, 0.64), 0.35 * smoothstep(0.5, 0.85, f1)); c = mix(c, vec3(0.014, 0.022, 0.038), smoothstep(0.0, 1.0, uDark)); }
else if (vMet.z < -13.9) {
vec3 o = vEye, d = D; float tr = (-16.4 - o.z) / min(d.z, -1e-4), yo = o.y + d.y * tr, away = abs(floor(vMet.x * 0.5) + 0.5) / 8.0; c = hOut(o, d, an, uHs > 0.5 ? 0.15 : 0.7, true);
if (yo > 6.9) { vec3 q = o + d * ((6.9 - o.y) / d.y); float g = max(hLine(mod(q.x + 2.0, 4.0) - 2.0, 0.03, px * 1.3), hLine(q.z + 16.3, 0.04, px * 1.3)); c = vec3(0.33, 0.247, 0.165) * (0.70 + 0.10 * (q.z + 16.4)) * (1.0 - 0.3 * g); }
else if (yo < 0.0) { vec3 q = o + d * (-o.y / d.y); float g = max(hLine(mod(q.x, 2.0) - 1.0, 0.012, px * 2.0), hLine(q.z + 15.2, 0.012, px * 2.0)); c = vec3(0.30, 0.32, 0.36) * (1.0 - 0.35 * g) * (0.94 + 0.08 * hNo(q.xz * 2.0)); }
c = hTint(c, away) * (1.0 - 0.72 * uStep * smoothstep(0.0, 0.30, D.y));
float F = 0.075 + 0.60 * pow(1.0 - abs(D.z), 4.0); vec3 R = vec3(D.x, D.y, -D.z), h = vMet + R * ((6.9 - vMet.y) / max(R.y, 1e-3)); float zb = vMet.y + R.y / max(R.z, 0.02) * 32.0; vec3 back = R.y > 0.0 && zb > 6.9 ? mix(vec3(0.20, 0.15, 0.10), hCeil(h.xz, 0.30), 0.35) : zb > 0.0 ? vec3(0.36, 0.36, 0.37) : vec3(0.27, 0.27, 0.28); c = c * (1.0 - F) + back * (F * uDim.z);
float jx = mod(vMet.x + 1.0, 2.0) - 1.0; c = mix(c, vec3(0.13, 0.20, 0.165) * (0.08 + uDim.z), 0.75 * hLine(jx, 0.026, px)); c = mix(c, vec3(0.012, 0.016, 0.015), 0.92 * hLine(jx, 0.009, px));
float e = min(vMet.y - 0.03, 6.86 - vMet.y); c = mix(vec3(0.26, 0.27, 0.27) * (0.06 + uDim.z) * (0.75 + 0.5 * smoothstep(0.0, 0.03, vMet.y)), c, smoothstep(-px, px, e));
c = mix(c, H_NIGHT * uDim.w, smoothstep(px, -px, vMet.y - 0.018) * uDim.w);
} else if (vMet.x < -16.1) { c = hTint(hOut(vEye, D, an, uHs > 0.5 ? 0.15 : 0.7, false), 0.3); if (vMet.y < 0.03) c = vec3(0.05); float F = 0.075 + 0.55 * pow(1.0 - abs(D.x), 4.0); c = c * (1.0 - F) + vec3(0.40) * uDim.z * F; }
else {
float cl = hClr(vMet.z), z = hSlot(vMet.z) - cl, l = hLeaf(vMet.zy, 0.0) * hBough(vMet.zy), e = min(z, 4.0 - cl - z) - 0.025, y = vMet.y / 6.9; vec3 lamp = hLit(hLm(vec2((vMet.z + 14.0) * 4.0, 190.0 + vMet.y * 4.0) / 256.0));
float to = max(dot(D, H_SUN), 0.0); c = H_WARM * (0.40 * l * (0.82 + 0.30 * y) * (0.84 + 0.50 * to * to * to)) + vec3(0.125, 0.155, 0.170) * (0.72 + 0.60 * y); c *= 0.80 + 0.20 * smoothstep(0.0, 0.35, e); c = mix(c, vec3(0.010, 0.015, 0.024), smoothstep(0.0, 1.0, clamp(uDark * 1.9 - 0.5, 0.0, 1.0))) + lamp * 0.10;
c *= 1.0 - 0.45 * exp(-max(e, 0.0) * 60.0) - 0.40 * exp(-max(6.85 - vMet.y, 0.0) * 30.0); }
m.emi = c * uBack; }`}),2);if(late())yield;
 const drum=(S,fl)=>{const p=[],n=[],k=[],ix=[];[-.55,.55].forEach((x0,w)=>{const prof=[[.415,0,1,0,0],[.415,.012,1,0,0],[.437,.012,0,-1,1],[.437,.02,1,0,1],[.437,1,1,0,1],[.415,1,1,0,2],[.415,1.008,1,0,2],[.4465,1.008,0,-1,3],[.45,1.0115,1,0,3],[.45,1.0545,1,0,3],[.4488,1.0588,.7,.7,3],[.4445,1.06,0,1,3],[0,1.06,0,1,3]];const b=p.length/3;prof.forEach(([r,y,nr,ny,kind])=>{for(let i=0;i<=S;i++){const a=i/S*2*PI;p.push(x0+r*sin(a),y,r*cos(a));n.push(nr*sin(a),ny,nr*cos(a));k.push(w,kind);}});const R=S+1;for(const j of fl?[0,2,5,7,8,9,10,11]:[0,2,3,5,7,8,9,10,11])for(let i=0;i<S;i++){const q=b+j*R+i;if(j!==11)ix.push(q,q+1,q+R+1);if(j===11)ix.push(q,q+1,q+R);else ix.push(q,q+R+1,q+R);}if(fl){const c=p.length/3,C=48,W=[0,.28,.72,1],D=[0,.7,.7,0];for(let i=0;i<C;i++)for(let m=0;m<3;m++)for(const[t,y]of[[m,.02],[m+1,.02],[m+1,1],[m,1]]){const a=(i+W[t])/C*2*PI,r=.437-.010*D[t],l=a+(W[t]<.5?1:-1)*.5*(D[t]? .35:1);p.push(x0+r*sin(a),y,r*cos(a));n.push(sin(l),0,cos(l));k.push(w,10+D[t]);}for(let q=c;q<p.length/3;q+=4)ix.push(q,q+1,q+2,q,q+2,q+3);}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aUv',new THREE.Float32BufferAttribute(k,2));g.setIndex(ix);return g;};if(late())yield;const pg=drum(72);if(late())yield;
 const PR=M.probe[0][0];if(late())yield;const amb=`(${[0,1,2,3,4,5].map(i=>`hLit(vec4(${PR[i].map(fx).join(', ')})) * max(${['N.x','-N.x','N.y','-N.y','N.z','-N.z'][i]}, 0.0) * abs(${['N.x','N.x','N.y','N.y','N.z','N.z'][i]})`).join(' + ')})`;if(late())yield;
 const PLMOVE='vPl = aUv; { float y = p.y, up = uUp; p.y = y >= 0.999 ? up + y - 1.06 : y > 0.5 ? max(up - 0.06, 0.012) : min(y, max(up - 0.06, 0.012)); } vMet = p; vNo = n;';if(late())yield;const OWNS='float hOwn(vec3 q) { vec2 f = hFigure(q, H_SUN, 0.010); return f.x * smoothstep(0.0, 0.16, f.y); }\n';if(late())yield;
 const plinths=add(pg,FX.solid(set,{geo:pg,col:'#ffffff',near:1,uv:true,uniforms:U,head:'flat varying vec2 vPl;'+HEAD,fhead:PIC+FIGS+OWNS,move:PLMOVE,last:TOEYE,body:`{
vec3 N = normalize(vNo), D = normalize(vMet - vEye); float px = max(length(fwidth(vMet)), 1e-4), kd = vPl.y; vec2 o = vMet.xz - vec2(vPl.x < 0.5 ? -0.55 : 0.55, 0.0); float r = length(o), an = radians(vPl.x < 0.5 ? uTurn.x : uTurn.y), a = atan(o.x, o.y) - an; ${NOLIGHT}
vec3 e = ${amb}, c = vec3(0.62, 0.62, 0.615) * e; float side = smoothstep(0.75, 0.2, abs(N.y)); c *= 1.0 - side * (0.10 + 0.22 * smoothstep(0.045, 0.0, vMet.y - uUp + 0.06)); c += e * 0.30 * smoothstep(0.35, 0.62, N.y) * smoothstep(0.98, 0.80, N.y); float top = step(0.5, N.y) * step(2.5, kd), sn = max(dot(N, H_SUN), 0.0); if (sn > 0.0 && uDim.x > 0.001 && uAR < 0.5) { vec3 q = vMet + N * 0.004; sn *= hSunny(q, 0.0); if (sn > 0.001) c += vec3(0.62, 0.62, 0.615) * H_WARM * (1.0 * sn * mix(1.0, 2.2, top) * uDim.x * (1.0 - hOwn(q))); }
if (kd > 0.5 && kd < 1.5 && N.y > -0.5) { float t = a * 48.0 / 6.2831853, w = abs(fract(t) - 0.5) * 2.0, fw = length(vec2(dFdx(o).x * o.y - dFdx(o).y * o.x, dFdy(o).x * o.y - dFdy(o).y * o.x)) / (r * r) * 7.64, near = smoothstep(0.75, 0.20, fw); c *= mix(0.93, 0.66 + 0.40 * smoothstep(0.0, 0.55 + fw, w) - 0.05 * smoothstep(0.6, 1.0, w) * sign(fract(t) - 0.5), near); c *= 0.80 + 0.20 * smoothstep(0.0, 0.25, vMet.y) * smoothstep(0.0, 0.10, uUp - 0.06 - vMet.y); }
if (kd < 0.5 || kd > 1.5 && kd < 2.5) c = vec3(0.045) * e + H_NIGHT * uDim.w * 1.2;
if (kd > 2.5 && N.y < 0.6 && N.y > -0.5) { float t = degrees(a) / 10.0, s = abs(fract(t + 0.5) - 0.5) * 0.17453 * 0.45, h = vMet.y - uUp + 0.06, lng = abs(mod(floor(t + 0.5), 9.0)) < 0.5 ? 0.020 : 0.010; c *= 1.0 - 0.45 * hLine(s, 0.0014, px) * smoothstep(px, -px, abs(h - 0.036) - lng * 0.5); }
if (top > 0.5) { vec2 q = vec2(cos(an) * o.x - sin(an) * o.y, sin(an) * o.x + cos(an) * o.y); float s = 0.0; int w = vPl.x < 0.5 ? 0 : 4; for (int i = 0; i < 2; i++) { vec4 f = uFoot[w + 2 * i], g = uFoot[w + 2 * i + 1]; vec2 h = q - f.xy; h = vec2(g.x * h.x - g.y * h.y, g.y * h.x + g.x * h.y); float l = length(h * f.zw), n = min(1.0 / f.z, 1.0 / f.w); s = max(s, 0.55 * exp(-max(l - 0.92, 0.0) * n / 0.012) + 0.45 * exp(-max(l - 0.9, 0.0) * n / 0.045)); } c *= 1.0 - (0.62 * s + 0.16 * exp(-dot(q, q) / 0.05)) * uFigs; c *= 1.0 - 0.10 * smoothstep(px, -px, abs(r - 0.425) - 0.0008); }
c += H_NIGHT * uDim.w * 0.10 * smoothstep(0.40, 0.45, r) * (1.0 - top * 0.4); m.emi = c * mix(vec3(1.0), uBack, 0.7); }`}));if(late())yield;const plinths0=add(drum(60),plinths.material);if(late())yield;
 const nearOf=inSlices(function*(){
 const quads=()=>{const p=[],n=[],u=[],c=[],ix=[];return{p,n,u,c,ix,
 quad(P,N,UV,C=[[1,1,1,0]]){const b=p.length/3;P.forEach((v,i)=>{p.push(...v);n.push(...N);const q=UV?UV[i]:[0,0];u.push(...q);c.push(...(C[i]||C[0]));});ix.push(b,b+1,b+2,b,b+2,b+3);},
 sheet(R,S,at){const b=p.length/3;for(let j=0;j<=R;j++)for(let i=0;i<=S;i++){const q=at(i/S,j/R,i,j);p.push(...q.p);n.push(...(q.n||[0,1,0]));u.push(...q.u);c.push(...(q.c||[1,1,1,0]));if(i<S&&j<R){const a=b+j*(S+1)+i;ix.push(a,a+1,a+S+2,a,a+S+2,a+S+1);}}},
 done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aUv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('aX',new THREE.Float32BufferAttribute(c,4));g.setIndex(ix);return g;}};};if(late())yield;
 const END='{ vec3 k = fxFin(c * uBack) + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0 * uFin; gl_FragColor = vec4(k, 1.0) * (uMelt * uPart); return; }';if(late())yield;const VS='\n#ifdef attribute\n';if(late())yield;const VE='\n#endif\n';if(late())yield;const COL='attribute vec4 aX;';if(late())yield;
 const mat=(g,o)=>FX.solid(set,Object.assign({geo:g,col:'#ffffff',uv:true},o,{uniforms:Object.assign({},U,o.uniforms),body:'{ '+o.body+' }'}));if(late())yield;const put=(g,m,order,name)=>{const e=add(g,m,order);e.name='hall-'+name;return e;};if(late())yield;
 const laid=m=>{for(const[k,v]of[['transparent',true],['blending',THREE.CustomBlending],['blendSrc',THREE.OneFactor],['blendDst',THREE.OneMinusSrcAlphaFactor],['blendSrcAlpha',THREE.OneFactor],['blendDstAlpha',THREE.OneMinusSrcAlphaFactor],['depthWrite',false]])Object.defineProperty(m,k,{configurable:true,enumerable:true,get:()=>v,set(){}});return m;};if(late())yield;
 const BAKE=HEAD.replace(/(flat )?varying [^;]*;/g,'')+PIC0+FIGS+`
varying vec2 vQ; uniform float uWhat;
float chipT(vec2 q, float s, float n) { q /= s; vec2 i = mod(floor(q), n), f = fract(q) - 0.5; float h = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453), g = fract(h * 57.31), a = h * 40.0, c = cos(a), k = sin(a), r = 0.16 + 0.20 * g; f = mat2(c, k, -k, c) * (f - 0.12 * vec2(c, k)); return (fract(h * 91.7) > 0.5 ? 0.085 : -0.11) * smoothstep(r + 0.08, r - 0.08, length(f * vec2(1.0, 1.3 + 0.8 * g)) + 0.05 * sin(a + 5.0 * f.x / 0.3)); }
float along(vec2 p, float n) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec2 a = i, b = i + 1.0; a.y = mod(a.y, n); b.y = mod(b.y, n); vec4 h = fract(sin(vec4(dot(a, vec2(12.9898, 78.233)), dot(vec2(b.x, a.y), vec2(12.9898, 78.233)), dot(vec2(a.x, b.y), vec2(12.9898, 78.233)), dot(b, vec2(12.9898, 78.233)))) * 43758.5453); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
vec3 oak(vec2 u) { u.x *= 8.0; float b = floor(u.x), f = u.x - b, r = fract(sin(b * 91.17 + 4.1) * 43758.5453), t = fract(r * 47.3), y = fract(u.y + r), piece = step(0.55 + 0.2 * t, y); t = fract(t + 0.37 * piece); float bend = along(vec2(f * 1.7 + b * 7.0, u.y * 3.0), 3.0) * 2.0, wide = along(vec2(f * 5.0 + bend + b * 13.0, u.y * 4.0), 4.0), line = along(vec2(f * 26.0 + bend * 6.0 + b * 41.0, u.y * 12.0), 12.0), pore = along(vec2(f * 60.0 + b * 77.0, u.y * 48.0), 48.0);
vec3 c = mix(vec3(0.53, 0.385, 0.245), vec3(0.40, 0.265, 0.155), 0.30 * wide + 0.42 * line * line + 0.10 * pore) * (0.88 + 0.26 * t); float e = min(f, 1.0 - f), j = min(min(y, 1.0 - y), abs(y - 0.55 - 0.2 * fract(r * 47.3))); return c * mix(0.10, 1.0, smoothstep(0.030, 0.052, e)) * mix(0.35, 1.0, smoothstep(0.0004, 0.0014, j)); }
void main() {
if (uWhat > 1.5) { gl_FragColor = vec4(sqrt(oak(vQ)), 1.0); return; }
if (uWhat > 0.5) { vec2 q = vQ * 1.56; float g = max(chipT(q, 0.026, 60.0), chipT(q + 3.744, 0.015, 104.0)) + min(chipT(q + 9.1, 0.026, 60.0), chipT(q + 5.304, 0.012, 130.0)); gl_FragColor = vec4(vec3(0.5 + 2.0 * g), 1.0); return; }
vec2 q = vQ * vec2(1024.0, 1280.0); if (q.y > 1026.0) { gl_FragColor = vec4(sqrt(hSunny(vec3(15.98, (q.y - 1028.0) / 32.0, q.x / 32.0 - 14.0), 0.02) / 1.25), 1.0, 0.0, 1.0); return; }
vec3 p = vec3(q.x / 32.0 - 16.0, 0.0, min(q.y, 1024.0) / 32.0 - 14.0); float sun = hSunny(p, 0.0), o = 1.0;
{ vec2 u = (p.xz - vec2(${fx(M.patch[0])}, ${fx(M.patch[2])})) / vec2(${fx(M.patch[1]-M.patch[0])}, ${fx(M.patch[3]-M.patch[2])}); if (max(abs(u.x - 0.5), abs(u.y - 0.5)) < 0.495) { vec4 r = ${rect(BT.patch)}; vec3 k = textureLod(uBits, r.xy + u * r.zw, 0.0).rgb; vec2 e = smoothstep(0.5, 0.46, abs(u - 0.5)); sun *= mix(1.0, k.r, e.x * e.y); o *= mix(1.0, k.g, e.x * e.y); } }
o *= hPosts(p) * (0.965 + 0.05 * hNo(p.xz * 1.7) + 0.02 * hNo(p.xz * 9.0)); gl_FragColor = vec4(sqrt(sun / 1.25), o / 1.05, 0.0, 1.0); }`;if(late())yield;
 const rtF=target(1024,1280);if(late())yield;const rtG=target(512,512,{wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping});if(late())yield;
 const room=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true});if(late())yield;const eye6=new THREE.CubeCamera(.1,400,room);if(late())yield;const HC=[0,1.1,1];if(late())yield;
 const once=(yield*(function*(){
 const m=new THREE.ShaderMaterial({name:'hall-once',uniforms:Object.assign({uT:own(0),uHs:own(1),uWhat:own(0)},U,{uMove:own(moved(HALL.aside))}),depthTest:false,depthWrite:false,blending:THREE.NoBlending,toneMapped:false,vertexShader:'varying vec2 vQ; void main() { vQ = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',fragmentShader:'uniform highp float uT;\n'+BAKE});if(late())yield;
 const sc=new THREE.Scene();if(late())yield;const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),(late()?(yield):0,m));if(late())yield;q.frustumCulled=false;if(late())yield;sc.add(q);if(late())yield;const jobs=[];if(late())yield;yield*inTurn([[rtW,2,4],[rtG,1,2],[rtF,0,16]],function*([rt,k,n]){for(let i=0;i<n;i++){if(late8())yield;jobs.push([rt,k,i,n]);}});return{m,sc,q,cam:new THREE.Camera(),jobs,at:0,page:4};
 })());if(late())yield;const painted=hs=>once.at>=(hs?once.jobs.length:once.page);if(late())yield;
 function paint(r){
 if(!MODELS.ask(once.q,once.m))return false;const[rt,k,i,n]=once.jobs[once.at++],h=rt.height/n,was=r.getRenderTarget(),xr=r.xr.enabled,ac=r.autoClear;r.xr.enabled=false;r.autoClear=false;once.m.uniforms.uWhat.value=k;rt.scissorTest=true;rt.scissor.set(0,i*h,rt.width,h);rt.texture.generateMipmaps=i===n-1;
 try{r.setRenderTarget(rt);r.render(once.sc,once.cam);}finally{r.setRenderTarget(was);r.xr.enabled=xr;r.autoClear=ac;}return true;
 }
 const LIT=`varying vec3 vLit; flat varying float vKind;${VS}${PIC0}${VE}`;if(late())yield;const UL='vec3 hTo() { return normalize(vMet - vEye); }\n';if(late())yield;
 const matt=put(pick(hg,[0,2,3]),mat(hg,{head:HEAD+LIT,move:'vKind = floor(aCol.a * 12.75 + 0.5); if (vKind > 2.5) { p = hBoardAt(p, 1.0); n = hBoardAt(n, 0.0); } vMet = p; vNo = n;',
 last:`TOEYE { vec3 D = normalize(vMet - vEye), N = vNo; vec4 lamp = aBake * aBake * ${M.scale.toFixed(3)}; vec3 e = hLit(lamp); float s = uDim.x > 0.001 ? max(dot(N, H_SUN), 0.0) : 0.0; if (s > 0.0) s *= hSunny(vMet + N * 0.02, 0.0); e += H_WARM * (1.25 * s * uDim.x); vLit = aCol.rgb * e;
if (vKind > 1.5 && vKind < 2.5) vLit = vLit * 0.45 + mix(vec3(0.40, 0.37, 0.32), vec3(0.62, 0.60, 0.55), smoothstep(0.0, 0.9, aUv.y)) * (0.95 * uDim.z) * (0.80 + 0.20 * sin(3.1416 * aUv.x)) + H_NIGHT * 0.035 * uDim.w; float F = pow(1.0 - max(dot(N, -D), 0.0), 5.0); vLit += e * (0.03 + 0.22 * F) * (vKind > 1.5 ? 1.0 : 0.6); }`.replace('TOEYE',TOEYE),body:'vec3 c = vLit; '+END}),2,'matt');if(late())yield;
 const rich=put(pick(hg,[1,4,9,11]),house.material,2,'small');if(late())yield;const above=put(pick(hg,[7,8]),house.material,5,'above');if(late())yield;
 const wg=pick(hg,[5]);if(late())yield;const walls=put(wg,mat(wg,{uniforms:{uOnce:own(rtF.texture)},head:HEAD,fhead:'uniform sampler2D uOnce;'+PIC0,move:'vMet = p; vNo = n;',body:`float a = abs(vNo.x) > 0.5 ? vMet.z : vMet.x, px = max(fwidth(a) + fwidth(vMet.y), 1e-4), j = max(hLine(mod(a + 1.0, 2.0) - 1.0, 0.014, px), hLine(vMet.y - 2.72, 0.014, px)); vec4 lamp = texture2D(uLight, vUv); vec3 c = hLit(lamp * lamp * H_S);
if (vNo.x < -0.5) { float s = texture2D(uOnce, vec2((vMet.z + 14.0) / 32.0, (1028.0 + vMet.y * 32.0) / 1280.0)).r; c += H_WARM * (1.25 * 1.25 * 0.71515 * uDim.x) * (s * s); } c *= vCol.rgb * (1.0 - 0.62 * j); float g = smoothstep(px, -px, vMet.y - 0.045); c = mix(c * (1.0 - 0.10 * exp(-vMet.y * 14.0) * (1.0 - uDim.w)), c * 0.16 + H_NIGHT * 1.1 * uDim.w, g); ${END}`}),4,'walls');if(late())yield;
 const ng=drum(72,1);if(late())yield;const plinthsN=put(ng,mat(ng,{uniforms:{uOnce:own(rtF.texture)},head:'flat varying vec2 vPl; varying vec3 vLit; varying float vSun;'+HEAD+VS+PIC0+VE,fhead:'uniform sampler2D uOnce;'+PIC0+FIGS+OWNS,move:PLMOVE,last:`${TOEYE} { vec3 N = vNo; float kd = vPl.y, side = smoothstep(0.75, 0.2, abs(N.y)); vec3 e = ${amb}; vLit = vec3(0.62, 0.62, 0.615) * e * (1.0 - side * (0.10 + 0.22 * smoothstep(0.045, 0.0, vMet.y - uUp + 0.06))) + e * 0.30 * smoothstep(0.35, 0.62, N.y) * smoothstep(0.98, 0.80, N.y);
if (aUv.y > 9.5) { float w = aUv.y - 10.0; vPl.y = 1.0; vLit *= 0.66 + 0.40 * smoothstep(0.0, 0.7, w); } vSun = max(dot(N, H_SUN), 0.0) * (N.y > 0.5 && kd > 2.5 ? 2.2 : 1.0) * uDim.x; if (kd < 0.5 || kd > 1.5 && kd < 2.5) { vLit = vec3(0.045) * e + H_NIGHT * uDim.w * 1.2; vSun = 0.0; } }`,
 body:`vec2 o = vMet.xz - vec2(vPl.x < 0.5 ? -0.55 : 0.55, 0.0); vec3 c = vLit; float px = max(length(fwidth(vMet)), 1e-4), kd = vPl.y, up = step(0.75, vNo.y);
if (vSun > 0.001 && uAR < 0.5) { float s = texture2D(uOnce, (vMet.xz - H_SUN.xz * (vMet.y / H_SUN.y) + vec2(16.0, 14.0)) / vec2(32.0, 40.0)).r; s *= s * 1.25; if (s > 0.004) c += vec3(0.62, 0.62, 0.615) * H_WARM * (s * vSun * (1.0 - hOwn(vMet + vec3(0.0, 0.004, 0.0)))); }
if (kd > 0.5 && kd < 1.5) c *= 0.80 + 0.20 * smoothstep(0.0, 0.25, vMet.y) * smoothstep(0.0, 0.10, uUp - 0.06 - vMet.y);
if (kd > 2.5 && up < 0.5) { float t = degrees(atan(o.x, o.y) - radians(vPl.x < 0.5 ? uTurn.x : uTurn.y)) / 10.0, s = abs(fract(t + 0.5) - 0.5) * 0.0785, h = vMet.y - uUp + 0.06, lng = abs(mod(floor(t + 0.5), 9.0)) < 0.5 ? 0.020 : 0.010; c *= 1.0 - 0.45 * hLine(s, 0.0014, px) * smoothstep(px, -px, abs(h - 0.036) - lng * 0.5); }
if (kd > 2.5 && up > 0.5) { float an = radians(vPl.x < 0.5 ? uTurn.x : uTurn.y), s = 0.0, r = length(o); vec2 q = vec2(cos(an) * o.x - sin(an) * o.y, sin(an) * o.x + cos(an) * o.y); int w = vPl.x < 0.5 ? 0 : 4; for (int i = 0; i < 2; i++) { vec4 f = uFoot[w + 2 * i], g = uFoot[w + 2 * i + 1]; vec2 h = q - f.xy; h = vec2(g.x * h.x - g.y * h.y, g.y * h.x + g.x * h.y); float l = max(length(h * f.zw) - 0.91, 0.0) * min(1.0 / f.z, 1.0 / f.w); s = max(s, 0.55 * exp(-l / 0.012) + 0.45 * exp(-l / 0.045)); } c *= 1.0 - (0.62 * s + 0.16 * exp(-dot(q, q) / 0.05)) * uFigs; c *= 1.0 - 0.10 * smoothstep(px, -px, abs(r - 0.425) - 0.0008); c += H_NIGHT * uDim.w * 0.06 * smoothstep(0.40, 0.45, r); }
c *= mix(vec3(1.0), uBack, 0.7); ${END.replace('c * uBack','c')}`}),1,'plinths');if(late())yield;
 const lq=quads();if(late())yield;for(let k=0;k<8;k++){if(late())yield;const z0=-14+4*k+(k===7?2.2:1.2),z1=-14+4*k+4;lq.sheet(14,3,(u,v)=>({p:[-16,6.9*v,z1+(z0-z1)*u],n:[1,0,0],u:[u,v],c:[k,(z1-z0),0,0]}));}if(late())yield;const lg=lq.done();if(late())yield;
 const panes=put(lg,mat(lg,{head:HEAD+'flat varying float vOn2; varying vec4 vB, vW; varying vec3 vLamp3; '+VS+COL+PIC0+VE,fhead:PIC0,side:THREE.DoubleSide,
 move:`vMet = p; vNo = n; { float k = aX.x, on = k < 0.5 ? 0.5 : k < 1.5 ? 1.0 : k < 2.5 ? 0.0 : k < 3.5 ? 0.75 : k < 4.5 ? 1.0 : k < 5.5 ? 0.2 : 0.9, z = p.z + 2.3 * k, y = p.y, w = 0.6 + 0.4 * sin(uT * 0.37 + k), s = mod(k, 2.0) < 0.5 ? 1.0 : -1.0; vOn2 = on; vec2 u = vec2(s * z / 9.6, (6.9 - y) / 6.9);
vec2 a = vec2(0.0042, 0.0016) * w * vec2(sin(uT * 1.27 + y * 1.9 + k * 2.0), sin(uT * 1.9 + z * 2.3)), b = vec2(0.0062, 0.0020) * w * vec2(sin(uT * 0.93 + y * 1.3 + k), sin(uT * 1.4 + z * 1.7 + 1.0)); vB = vec4(u + a, u + b);
vec4 r = ${rect(BT.wall)}; vec2 q = clamp(vec2((p.z + 14.0) / 32.0, 1.0 - y / 7.0), 0.004, 0.996), m = vec2(sin(uT * 0.83 + p.z * 1.7), sin(uT * 1.13 + y * 2.3 + p.z)) * vec2(0.0030, 0.011) + vec2(sin(uT * 0.31), 0.0) * 0.0025; vW = vec4(r.xy + clamp(q + m, 0.004, 0.996) * r.zw, r.xy + clamp(q - m.yx * vec2(0.25, 3.0), 0.004, 0.996) * r.zw); vLamp3 = hLit(hLm(vec2((p.z + 14.0) * 4.0, 190.0 + y * 4.0) / 256.0)); vLamp3 = vec3(vLamp3 * 0.10); vNo = vec3(aX.y, 0.0, 0.0); }`,last:TOEYE,
 body:`float l = texture2D(uBits, vW.xy).g * texture2D(uBits, vW.zw).g * (1.0 - vOn2 * (1.0 - texture2D(uLeaves, vec2(vB.x, clamp(vB.y, 0.01, 0.99) * 0.5)).g * texture2D(uLeaves, vec2(vB.z, clamp(vB.w, 0.01, 0.99) * 0.5 + 0.5)).g)), y = vUv.y, e = min(vUv.x, 1.0 - vUv.x) * vNo.x - 0.025, to = max(dot(normalize(vMet - vEye), H_SUN), 0.0);
vec3 c = H_WARM * (0.40 * l * (0.82 + 0.30 * y) * (0.84 + 0.50 * to * to * to)) + vec3(0.125, 0.155, 0.170) * (0.72 + 0.60 * y); c *= 0.80 + 0.20 * smoothstep(0.0, 0.35, e); c = mix(c, vec3(0.010, 0.015, 0.024), smoothstep(0.0, 1.0, clamp(uDark * 1.9 - 0.5, 0.0, 1.0))) + vLamp3; c *= 1.0 - 0.45 * smoothstep(0.05, 0.0, e) - 0.40 * smoothstep(0.10, 0.0, 6.85 - vMet.y); ${END}`}),4,'panes');if(late())yield;
 const fg=flat(-16,16,-14,18,0);if(late())yield;const FH='varying vec4 vF, vS;';if(late())yield;const floorN=put(fg,mat(fg,{uv:false,uniforms:{uOnce:own(rtF.texture),uGrit:own(rtG.texture),uRoom:own(room.texture),uSideE:own(new THREE.Vector4())},head:HEAD+FH,fhead:'uniform sampler2D uOnce, uGrit; uniform samplerCube uRoom; uniform float uSeen; uniform vec4 uSideE;'+PIC0+FIGS,
 move:'vMet = p; vNo = n; vF = vec4((clamp((p.xz + vec2(16.0, 14.0)) * 5.0, 0.5, 159.5)) / 256.0, (p.x + 16.0) / 32.0, (p.z + 14.0) / 40.0); { vec2 s = uSunS.xy, a = p.xz + vec2(0.55, 0.0), b = p.xz - vec2(0.55, 0.0); float k = H_SUN.y / length(H_SUN.xz); vS = vec4(a.x * s.y - a.y * s.x, -dot(a, s) * k - uUp, b.x * s.y - b.y * s.x, -dot(b, s) * k - uUp); }',last:TOEYE,
 body:`if (uAR > 0.5) discard; vec2 q = vMet.xz; vec4 lm = texture2D(uLight, vF.xy); vec2 k0 = texture2D(uOnce, vF.zw).rg; vec3 irr = hLit(lm * lm * H_S) * (k0.g * 1.05); float sun = k0.r * k0.r * (1.25 * uDim.x), px = max(length(fwidth(q)), 1e-4), shade = 1.0;
vec2 d1 = q + vec2(0.55, 0.0), d2 = q - vec2(0.55, 0.0); if (min(dot(d1, d1), dot(d2, d2)) < 4.0) shade = hShade(vMet);
if (sun > 0.002) { float s = 0.0, b; for (int i = 0; i < 2; i++) { vec2 u = i == 0 ? vS.xy : vS.zw; if (abs(u.x) > 0.47 || u.y < -uUp || u.y > 2.0) continue; b = 0.066 * (u.y + uUp) + 0.004; float h = sqrt(max(0.2025 - u.x * u.x, 0.0)) * 0.2217; s = max(s, max(smoothstep(-b, b, 0.45 - abs(u.x)) * smoothstep(b, -b, u.y - h) * smoothstep(-0.004, 0.004, u.y + uUp - h), uFigs * hSil(i, u, i == 0 ? uSunS.z : uSunS.w, log2(max(b * 120.0, 1.0))))); } sun *= 1.0 - s; }
irr = irr * shade + H_WARM * (0.98 * sun) * mix(1.0, shade, 0.5); vec2 j = mod(q, 4.0) - 2.0; vec3 c = irr * vec3(0.495, 0.492, 0.485) * (0.75 + 0.5 * texture2D(uGrit, q / 1.56).g) * (1.0 - 0.34 * max(hLine(j.x, 0.007, px), hLine(j.y, 0.007, px)));
vec3 D = normalize(vMet - vEye), R = vec3(D.x, max(-D.y, 0.002), D.z), iv = 1.0 / (abs(R) + 1e-5), to = vec3((R.x < 0.0 ? q.x + 16.0 : 16.0 - q.x) * iv.x, 6.9 * iv.y, (R.z < 0.0 ? q.y + 14.0 : 18.0 - q.y) * iv.z); float t = min(min(to.x, to.y), to.z), f = 1.0 + min(D.y, 0.0), F = 0.045 + 0.72 * f * f * f * sqrt(f);
vec3 b = textureLod(uRoom, vec3(q.x, 0.0, q.y) + R * t - vec3(${HC.map(fx).join(', ')}), 0.6 + 2.9 * smoothstep(0.0, 14.0, t)).rgb; b = mix(vec3(0.30, 0.285, 0.265) * uDim.z, b, uSeen);
{ vec2 s = normalize(R.xz); float hz = length(R.xz); for (int i = 0; i < 2; i++) { vec2 o = i == 0 ? d1 : d2; float u = o.x * s.y - o.y * s.x, tt = -dot(o, s) / hz; if (abs(u) > 0.47 || tt < 0.0) continue; float w = 0.05 * tt + 0.004, y = R.y * tt - uUp, h = sqrt(max(0.2025 - u * u, 0.0)) / hz, a = max(uFigs * hSil(i, vec2(u, y), i == 0 ? uSideE.x : uSideE.y, log2(max(w * 120.0, 1.0))), smoothstep(-w, w, 0.45 - abs(u)) * smoothstep(w, -w, y - R.y * h) * step(h, tt)); b = mix(b, (vec3(0.60, 0.585, 0.56) * uDim.z + H_LEFT) * (0.55 + 0.45 * smoothstep(0.0, 0.5, tt)), a); } }
c = c * (1.0 - 0.9 * F) + b * F; ${END}`}),3,'floor-near');if(late())yield;
 const mq=quads();if(late())yield;const slab=(x0,x1,y0,y1,z,c,k=0)=>{const w0=.02+.16*y0,w1=.02+.16*y1,h=(x1-x0)/2,top=Math.min(1,h/w1),xs=w=>[x0-w,Math.min(x0+w,x0+h),Math.max(x1-w,x1-h),x1+w],ys=[[Math.max(0,y0-w0),y0>.02?0:1,w0],[y0+(y0>.02?w0:.001),1,w0],[Math.max(y0+w0+.002,y1-w1),top,w1],[y1+w1,0,w1]];mq.sheet(3,3,(u,v,i,j)=>({p:[xs(ys[j][2])[i],ys[j][0],z],u:[c,k],c:[i===0||i===3?0:ys[j][1],0,0,0]}));};if(late())yield;
 {const[bx,by,bz,bw,bh]=BD;if(late())yield;for(const s of[-1,1]){if(late())yield;slab(bx+s*(bw/2+.028)-.024,bx+s*(bw/2+.028)+.024,0,by+bh/2,bz,.42,1);}if(late())yield;slab(bx-bw/2,bx+bw/2,by-bh/2,by+bh/2,bz,.05,1);if(late())yield;for(let i=0;i<5;i++){if(late())yield;const x=-6.1+.56*i;slab(x-.235,x+.235,.38,.84,-8.85,.5);}if(late())yield;slab(-3.36,-2.88,.02,.68,-8.62,.52);if(late())yield;slab(-6.02,-5.98,0,.4,-8.85,.4);if(late())yield;slab(-3.90,-3.86,0,.4,-8.85,.4);}if(late())yield;
 const mg=mq.done();if(late())yield;const thrown=put(mg,laid(mat(mg,{head:HEAD+'varying vec4 vC;'+VS+COL+PIC0+VE,move:'vMet = p; vNo = n;',last:`${TOEYE} { vec3 m = aUv.y > 0.5 ? hBoardAt(vMet, 1.0) : vMet, q = vEye + (vec3(m.x, -m.y, m.z) - vEye) * (vEye.y / (vEye.y + m.y)); float f = 1.0 - vEye.y / max(distance(q, vEye), 1e-3), F = 0.045 + 0.72 * f * f * f * sqrt(f); q.y += 0.002; vC = vec4(fxFin((vec3(1.0, 0.99, 0.97) * aUv.x * uDim.z + H_LEFT) * uBack), aX.x * F); vP = (W * vec4(q, 1.0)).xyz; }`,body:'gl_FragColor = vec4(vC.rgb, 1.0) * (vC.a * uMelt * uPart); return;',side:THREE.DoubleSide})),6,'thrown');if(late())yield;thrown.material.polygonOffset=true;if(late())yield;thrown.material.polygonOffsetFactor=-1;if(late())yield;thrown.material.polygonOffsetUnits=-8;if(late())yield;
 const D2=PI/180;if(late())yield;const uOf=a=>{const s=abs(a);let q=s<40?s*19:760+(s-40)*11;if(a<0&&s>80)q=1200+(s-80)*7.9;return max(.001,min(.999,(1810+(a<0?-q:q))/3072));};if(late())yield;const HX=[0,1.45,2];if(late())yield;
 const bear=(a,r,y)=>[HX[0]+r*sin(a*D2),y,HX[2]-r*cos(a*D2)];if(late())yield;const BR=[-128,-110,-95,-80,-70,-60,-50,-40,-32,-24,-16,-8,0,8,16,24,32,40,48,56,64,72,80];if(late())yield;const ring=(q,rows,k,from=0,to=22)=>{const A=BR.slice(from,to+1).flatMap((a,i,B)=>(i?[(a+B[i-1])/2,a]:[a]));q.sheet(rows.length-1,A.length-1,(x,y,i,j)=>{const a=A[i],[h,v,R]=rows[j],r=typeof R==='function'?R(uOf(a)):R;return{p:bear(a,r,HX[1]+h*r),u:[uOf(a),v],c:[k,0,0,0]};});};if(late())yield;
 const TINT=`vec3 hSee(vec3 c) { c = c * 0.925 + vec3(0.075 * 0.42) * uDim.z / 0.405; return hTint(c, vAway.x) * vAway.y; }\n`;if(late())yield;const AWAY='vAway = vec2(clamp(abs(vEye.x + (vMet.x - vEye.x) * (vEye.z + 14.0) / max(vEye.z - vMet.z, 0.1)) / 16.0, 0.0, 1.0), 1.0 - 0.72 * uStep * smoothstep(0.0, 0.30, normalize(vMet - vEye).y));';if(late())yield;
 const oq=quads();if(late())yield;const v2=(b,g)=>b[0]+b[1]*g;if(late())yield;ring(oq,[[-.03,v2(O.far,1),190],[0,v2(O.far,.4/.422),190],[.10,v2(O.far,.3/.422),190],[.40,v2(O.far,0)+.001,190],[1.3,v2(O.far,0)+.001,190]],0);if(late())yield;
 {const G=26;if(late())yield;oq.sheet(G,44,(x,y,i,j)=>{const g=j/G,s=Math.pow(g*.274161+.113137,2),a=i%2?(BR[(i-1)/2]+BR[(i+1)/2])/2:BR[i/2];return{p:bear(a,1.6/s,-.15),u:[uOf(a),O.ground[0]+O.ground[1]*max(.004,min(.996,g))],c:[0,0,0,0]};});}if(late())yield;
 oq.quad([[-20,0,-14],[20,0,-14],[20,0,-16.4],[-20,0,-16.4]],[0,1,0],[[0,.02],[1,.02],[1,1],[0,1]],[[1,.30,.32,.36]]);if(late())yield;oq.quad([[-20,-.16,-16.4],[20,-.16,-16.4],[20,0,-16.4],[-20,0,-16.4]],[0,0,1],null,[[1,.16,.17,.19]]);if(late())yield;oq.quad([[20,6.9,-14],[-20,6.9,-14],[-20,6.9,-16.4],[20,6.9,-16.4]],[0,-1,0],null,[[1,.30,.225,.150],[1,.30,.225,.150],[1,.24,.180,.120],[1,.24,.180,.120]]);if(late())yield;oq.quad([[-20,6.9,-16.42],[20,6.9,-16.42],[20,7.3,-16.42],[-20,7.3,-16.42]],[0,0,-1],null,[[1,.3,.3,.3]]);if(late())yield;
 oq.quad([[-4.2,7.77,14.2],[4.2,7.77,14.2],[4.2,7.77,5.8],[-4.2,7.77,5.8]],[0,1,0],null,[[2,0,0,0]]);if(late())yield;
 const og=oq.done();if(late())yield;const out=put(og,mat(og,{part:U.uSheet,side:THREE.DoubleSide,head:HEAD+'varying vec2 vAway; varying vec4 vX;'+VS+COL+VE,fhead:PIC0+TINT,move:'vMet = p; vNo = n; vX = aX;',last:TOEYE+' '+AWAY,body:`vec3 c = vX.yzw; if (vX.x < 0.5) c = hSq(texture2D(uOut, vUv, 3.5 * uStep).rgb); if (vX.x > 1.5) { vec3 D = normalize(vMet - vEye); c = mix(vec3(0.44, 0.50, 0.58), vec3(0.15, 0.24, 0.42), smoothstep(0.2, 1.0, D.y)); float f = hNo(vMet.xz * 0.35 + D.xz * 6.0) * 0.6 + hNo(vMet.xz * 0.9 + D.xz * 14.0) * 0.4; c = mix(mix(c, vec3(0.92, 0.76, 0.64), 0.35 * smoothstep(0.5, 0.85, f)), vec3(0.014, 0.022, 0.038), smoothstep(0.0, 1.0, uDark)); } else c = hSee(c); ${END}`}),7,'evening');if(late())yield;
 const bq=quads();if(late())yield;const rot=(r,i)=>[r[0]+(i===1||i===2?r[2]:0),r[1]+(i>1?0:r[3])];if(late())yield;const WX=[.9788,0,-.2048];if(late())yield;const WC=[-30.57,34.12,-146.1];if(late())yield;const wh=(x,y)=>[WC[0]+WX[0]*x,WC[1]+y,WC[2]+WX[2]*x];if(late())yield;const four=(r,a,b,c,d,X)=>bq.quad([a,b,c,d],[0,0,1],[0,1,2,3].map(i=>rot(r,i)),X);if(late())yield;
 for(let i=0;i<4;i++){if(late())yield;const r=BT.tower,x=-34+17*i,q=[r[0]+r[2]*i/4,r[1],r[2]/4,r[3]];four(q,wh(x,-34.27),wh(x+17,-34.27),wh(x+17,5),wh(x,5),[[1,x,.32,0],[1,x+17,.32,0],[1,x+17,.32,0],[1,x,.32,0]]);}if(late())yield;
 for(let i=0;i<4;i++){if(late())yield;for(let j=0;j<4;j++){if(late8())yield;const r=BT.ring,x=-30.8+15.4*i,y=-30.8+15.4*j;four([r[0]+r[2]*i/4,r[1]+r[3]*(3-j)/4,r[2]/4,r[3]/4],wh(x,y),wh(x+15.4,y),wh(x+15.4,y+15.4),wh(x,y+15.4),[[2,x,.40,0],[2,x+15.4,.40,0],[2,x+15.4,.40,0],[2,x,.40,0]]);}}if(late())yield;
 for(let i=0;i<15;i++){if(late())yield;four(BT.cabin,wh(-1.75,-4.05),wh(1.75,-4.05),wh(1.75,.25),wh(-1.75,.25),[[3,i,.30,0]]);}if(late())yield;
 const TR=[4,1,2,3,0].map(i=>M.trees[i]);if(late())yield;const SH=[.71515/.21644,-.66457/.21644];if(late())yield;const card=(t,shade)=>{const[x,z,hw,hh]=t,d=Math.hypot(x,z-HX[2]),nx=x/d,nz=(z-HX[2])/d,r=t.slice(4),at=(s,y)=>(shade?[x-nz*s*hw+SH[0]*y*hh,-.14,z+nx*s*hw+SH[1]*y*hh]:[x-nz*s*hw,-.15+y*hh,z+nx*s*hw]);for(let j=0;j<4;j++){const a=j/4,b=(j+1)/4,q=[r[0],r[1]+r[3]*(1-b),r[2],r[3]/4];four(q,at(-1,a),at(1,a),at(1,b),at(-1,b),[[shade?5:4,a,x,0],[shade?5:4,a,x,0],[shade?5:4,b,x,0],[shade?5:4,b,x,0]]);}};if(late())yield;
 yield*inTurn(TR,function*(t){card(t,1)});const RW=u=>{let x=(u-.448)/(.396-.448);x=x<0?0:x>1?1:x;x=x*x*(3-2*x);return 102+(48-102)*x;};if(late())yield;
 ring(bq,[[-.022,v2(O.wood,.997),RW],[.05,v2(O.wood,.195/.267),RW],[.245,v2(O.wood,.003),RW]],6);if(late())yield;yield*inTurn(TR,function*(t){card(t,0)});ring(bq,[[-.0667,v2(O.garden,.997),24],[.05,v2(O.garden,.31/.426667),24],[.36,v2(O.garden,.003),24]],7);if(late())yield;
 const bg=bq.done();if(late())yield;const wood=put(bg,laid(mat(bg,{part:U.uSheet,side:THREE.DoubleSide,head:HEAD+'varying vec2 vAway; flat varying float vK; varying vec4 vG;'+VS+COL+VE,fhead:PIC0+TINT,
 move:`vK = aX.x; vG = vec4(1.0, 1.0, 1.0, 0.0); { vec3 w = vec3(-30.57, 34.12, -146.1), ax = vec3(0.9788, 0.0, -0.2048); float x = aX.y;
if (vK > 1.5 && vK < 2.5) { vec3 d = p - w; vec2 q = vec2(dot(d, ax), d.y); float c = cos(uSpin), s = sin(uSpin); q = vec2(c * q.x - s * q.y, s * q.x + c * q.y); p = w + ax * q.x + vec3(0.0, q.y, 0.0); x = q.x; }
else if (vK > 2.5 && vK < 3.5) { float h = aX.y * 0.4188790 + uSpin; vec2 q = 30.48 * vec2(cos(h), sin(h)); p += ax * q.x + vec3(0.0, q.y, 0.0); x = q.x; }
if (vK < 3.5) { vec3 lit = mix(vec3(1.0), vec3(2.0, 1.45, 0.92), smoothstep(12.0, -30.0, x)); vG = vec4(vK > 2.5 ? mix(vec3(1.0), lit, 0.5) : lit, aX.z); }
else if (vK < 5.5) { vUv.x += 0.0035 * aX.y * sin(uT * 0.8 + aX.z + aX.y * 2.0) * 0.21; vG.w = aX.y; } else if (vK > 6.5) vUv.x += 0.0006 * sin(uT * 0.9 + p.y * 0.3) * smoothstep(0.0, 9.0, p.y); } vMet = p; vNo = n;`,last:TOEYE+' '+AWAY,
 body:`vec4 t = vK < 3.5 ? texture2D(uBits, vUv, 2.0 * uStep) : vK < 5.5 ? texture2D(uTrees, vUv, (vK > 4.5 ? 1.5 : 0.0) + 3.0 * uStep) : texture2D(uOut, vUv, 3.5 * uStep); vec3 c; float a = t.a * uMelt * uPart; if (a < 0.004) discard; if (vK > 4.5 && vK < 5.5) { a *= 0.42 * (1.0 - 0.7 * vG.w); c = vec3(0.030, 0.040, 0.030); } else { c = hSq(t.rgb) * vG.rgb; if (vK < 3.5) c = hHaze(c, vG.w); } c = hSee(c); gl_FragColor = vec4(fxFin(c * uBack), 1.0) * a; return;`})),8,'wood');if(late())yield;
 const jq=quads();if(late())yield;for(let x=-15;x<16;x+=2){if(late())yield;jq.quad([[x-.06,.03,-14],[x+.06,.03,-14],[x+.06,6.86,-14],[x-.06,6.86,-14]],[0,0,1],[[-.06,1],[.06,1],[.06,1],[-.06,1]]);}if(late())yield;jq.quad([[-16,0,-14],[16,0,-14],[16,.06,-14],[-16,.06,-14]],[0,0,1],[[9,0],[9,0],[9,0],[9,0]]);if(late())yield;jq.quad([[-16,6.84,-14],[16,6.84,-14],[16,6.92,-14],[-16,6.92,-14]],[0,0,1],[[9,0],[9,0],[9,0],[9,0]]);if(late())yield;
 const jg=jq.done();if(late())yield;const joints=put(jg,laid(mat(jg,{head:HEAD,fhead:PIC0,move:'vMet = p; vNo = n;',last:TOEYE,body:`float px = max(length(fwidth(vMet)), 1e-4), a; vec3 c; if (vUv.y > 0.5) { float g = 0.75 * hLine(vUv.x, 0.026, px), k = 0.92 * hLine(vUv.x, 0.009, px); c = mix(vec3(0.13, 0.20, 0.165) * (0.08 + uDim.z), vec3(0.012, 0.016, 0.015), k); a = 1.0 - (1.0 - g) * (1.0 - k); }
else { a = vMet.y > 1.0 ? smoothstep(-px, px, vMet.y - 6.86) : smoothstep(px, -px, vMet.y - 0.03); c = vec3(0.26, 0.27, 0.27) * (0.06 + uDim.z) * 1.1; float l = smoothstep(px, -px, vMet.y - 0.018) * uDim.w; c = mix(c, H_NIGHT * uDim.w, l); } gl_FragColor = vec4(fxFin(c * uBack), 1.0) * (a * uMelt * uPart); return;`})),9,'joints');if(late())yield;
 const all=[matt,rich,above,walls,panes,floorN,thrown,out,wood,joints,plinthsN];if(late())yield;let seen=[-9,-9,-9];if(late())yield;let last=seen;if(late())yield;const _q=new THREE.Quaternion();if(late())yield;const _s=new THREE.Vector3();if(late())yield;
 const FACES=[0,1,4,5,2];if(late())yield;let face=5;if(late())yield;let rise=0;if(late())yield;
 function look6(r){
 const d=U.uDim.value,now=[d.x,d.z,U.uDark.value];if(face>4){const off=max(...now.map((v,i)=>abs(v-seen[i]))),run=max(...now.map((v,i)=>abs(v-last[i])));last=now;if(off<.02||run>.0005&&off<.3){rise=min(1,rise+.04);U.uSeen.value=max(U.uSeen.value,rise*rise*(3-2*rise));return;}face=0;seen=now;}
 const hide=G.children.filter(e=>e.visible&&(e===floorN||e===thrown||e===above||e===rich||e===plinthsN||e===plinths||e===plinths0)),fin=FX.u.uFin.value,melt=set.fx.uMelt.value,ar=FX.u.uAR.value,bk=U.uBack.value.clone(),st=U.uStep.value,sh=U.uSheet.value;for(const e of hide)e.visible=false;FX.u.uFin.value=0;set.fx.uMelt.value=1;FX.u.uAR.value=0;U.uBack.value.set(1,1,1);U.uSheet.value=1;
 G.updateWorldMatrix(true,false);set.group.updateMatrixWorld(true);G.matrixWorld.decompose(eye6.position,eye6.quaternion,_s);eye6.position.set(...HC).applyMatrix4(G.matrixWorld);if(eye6.coordinateSystem!==r.coordinateSystem){eye6.coordinateSystem=r.coordinateSystem;eye6.updateCoordinateSystem();}const k=FACES[face++],c=eye6.children[k];c.near=.1*_s.x;c.far=400*_s.x;c.updateProjectionMatrix();eye6.updateMatrixWorld(true);room.texture.generateMipmaps=face===5;
 const was=r.getRenderTarget(),wf=r.getActiveCubeFace(),wm=r.getActiveMipmapLevel(),xr=r.xr.enabled,ac=r.autoClear;r.xr.enabled=false;r.autoClear=true;
 try{r.setRenderTarget(room,k);r.render(G,c);}finally{r.setRenderTarget(was,wf,wm);r.xr.enabled=xr;r.autoClear=ac;for(const e of hide)e.visible=true;FX.u.uFin.value=fin;set.fx.uMelt.value=melt;FX.u.uAR.value=ar;U.uBack.value.copy(bk);U.uStep.value=st;U.uSheet.value=sh;}
 }
 return{all,within:[out,wood,joints,thrown],plinths:plinthsN,floor:floorN,above,small:rich,look6,paint,painted,once,sides:floorN.material.uniforms.uSideE.value,free(){rtF.dispose();rtG.dispose();rtW.dispose();room.dispose();}};
 });if(late())yield;
 const near=(yield*nearOf.bits());if(late())yield;
 const card=GL.renderer;if(late())yield;const todo=!card?0:HOST.session||HALL.hs?near.once.jobs.length:near.once.page;if(late())yield;
 if(card)for(const t of['uBits','uLeaves','uLight','uSils']){if(late())yield;while(!MODELS.send(U[t].value,card)){if(late8())yield;continue;}}if(late())yield;
 while(near.once.at<todo){if(late())yield;near.paint(card);}if(late())yield;
 const EYE=[0,0,0];if(late())yield;const _e=new THREE.Vector3();if(late())yield;const _i=new THREE.Matrix4();if(late())yield;
 cg.addEventListener('dispose',()=>near.free());if(late())yield;
 near.floor.onBeforeRender=(r,sc,cam)=>{_e.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_i.copy(G.matrixWorld).invert());const u=near.sides,t=U.uTurn.value,a=(x,d)=>((Math.atan2(x-_e.x,-_e.z)/(2*PI)*32-d*32/360)%32+32)%32;u.x=a(-.55,t.x);u.y=a(.55,t.y);};if(late())yield;
 return Object.assign(set,{params:{hall_glass:0,hall_roof:0,plinth_w:0,plinth_m:0,plinth_up:.06},mood:{top:'#8f9499',low:'#a9a8a4',pool:'#c9c6bf',size:1.2},scene:'world',
 update(S,t){
 if(!L.put(S)){set.lit=0;return;}const rows=SETS.hall.board||HALL.rows;if(rows!==shown)paint(rows);const g=S.hall_glass;
 U.uDark.value=sm(0,.62,g);U.uDim.value.set(1-sm(0,.40,g),.85*(1-.97*sm(.05,.60,g)),(1-.965*sm(.22,.80,g))*.74,sm(.62,1,g));U.uSpin.value=-t*2*PI/255;U.uOpenR.value=S.hall_roof;U.uTurn.value.set(S.plinth_w,S.plinth_m);U.uUp.value=max(.06,S.plinth_up,ROOT.w?ROOT.w.y:0);
 {const k=sm(-.42,-.85,L.lw),d=U.uDim.value;U.uStep.value=k;U.uBack.value.set(1-.58*k,1-.67*k,1-.74*k);d.z*=1-.80*k;d.y*=1-.45*k;d.x*=1-.25*k;}
 set.stop=.1+.9*sm(-.15,-.7,L.lw);
 set.lit=sm(-1,-.35,L.lw)*L.share*(1-sm(0,.7,g));
 const hs=!!(XR.on||HALL.hs),ar=FX.u.uAR.value>.5,few=L.lw<-.5,far=L.lw>1.7,up=L.eye(EYE)[1]>6.4;
 glass.visible=!ar&&!far&&!hs;house.visible=!ar&&!few&&!hs;house0.visible=!ar&&few&&!hs;plinths.visible=!few&&!far&&(ar||!hs);plinths0.visible=few&&(ar||!hs);ceiling.visible=!ar&&!far;floor.visible=!far&&(ar||!hs);
 for(const e of near.all)e.visible=hs&&!ar&&!far;near.above.visible=hs&&!ar&&up;near.small.visible=hs&&!ar;if(up)for(const e of near.within)e.visible=false;U.uSheet.value=1-sm(4.9,6.3,EYE[1]);
 U.uMove.value.copy(moved(hs?HALL.aside:null));
 {const s=U.uSunS.value,a=Math.atan2(s.x,s.y)/(2*PI)*32;s.z=((a-S.plinth_w*32/360)%32+32)%32;s.w=((a-S.plinth_m*32/360)%32+32)%32;}
 if(!ar&&!far&&GL.renderer){if(!near.painted(hs))near.paint(GL.renderer);else if(hs&&!up)near.look6(GL.renderer);}
 },anchors:{origin:[0,0,0]},labels:[],cam:{default:[0,0,3.6,0,0,0]}});
});
SETS.hall.prep=()=>MODELS.prep('hall')&&FX.prep();
SETS.hall.world={unit:1,at:[0,0,0],lw:[3.35,3.1,-1.15,-1.35]};
SETS.shell=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('shell');if(late())yield;const L=TRIP.level(set,SETS.shell.world);if(late())yield;const fig={};if(late())yield;const v4=()=>({value:new THREE.Vector4()});if(late())yield;
 FX.of(set).gain(.92,.84,.6);if(late())yield;
 const OPS=['open','skull','head','arm'];if(late())yield;const NU=192;if(late())yield;const NO=17;if(late())yield;
 const HEAD=`uniform vec4 uTurn, uOpen;
#ifdef attribute
attribute vec4 aKind, aStage;
#endif
varying vec4 vCut;
`;if(late())yield;const SWAY=`uniform vec3 uEl, uHinge, uFore, uHeadC, uHeadV; uniform vec2 uHeadY, uMove;
vec3 fxRot(vec3 v, vec3 w) { float a = length(w); if (a < 1e-5) return v; vec3 k = w / a; return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
void sway(inout vec3 p, inout vec3 n, float arm) {
if (uMove.y > 0.0 && arm > 0.0) { vec3 r = uHinge * (arm * uMove.y * smoothstep(-0.04, 0.04, dot(p - uEl, uFore))); p = uEl + fxRot(p - uEl, r); n = fxRot(n, r); }
if (uMove.x > 0.0) { vec3 r = uHeadV * (uMove.x * smoothstep(uHeadY.x, uHeadY.y, p.y)); p = uHeadC + fxRot(p - uHeadC, r); n = fxRot(n, r); } }
`;if(late())yield;const CUTAT='vCut = uOpen - aStage * 2.0 - 0.006; ';if(late())yield;const CUT='fxCov *= fxEdge(-max(max(vCut.x, vCut.y), max(vCut.z, vCut.w)));';if(late())yield;
 const KEYED=`{ float a = uTurn.x * 8.0, i = floor(a), f = a - i; vec4 k0 = aCol, k1 = aKind / 255.0; int q = int(i); float s0 = q < 4 ? k0[q] : k1[q - 4]; int r = q == 7 ? 0 : q + 1; float s1 = r < 4 ? k0[r] : k1[r - 4]; vBake.y = mix(s0, s1, f); vCol = vec4(uCol, uRM.x); }
sway(p, n, aBake.y);
`;if(late())yield;
 const BODY=`
{ vec4 t = texture2D(uSheet, vUv); vec3 e = t.rgb * 2.0 - 1.0; e *= abs(e); m.n = normalize(m.n + uTurnM * e * uTurn.y); float ao = t.a; m.open = min(1.0, ao * 1.04);
float k = 1.0 - ao, cl = smoothstep(0.44, 0.56, texture2D(uCloth, vUv).r); m.col = mix(m.col, uClothC, cl); m.rough = mix(m.rough, 0.86, cl); m.col *= mix(vec3(1.0), vec3(0.93, 0.83, 0.74), k * 0.5); m.wrap = 0.10 + 0.5 * vBake.z; m.thin = vBake.z * uMore.y * (1.0 - 0.6 * cl); }
${CUT}
`;if(late())yield;
 const LINED=`vCut = uOpen - aStage * 2.0; float mask = aBake.y; p -= n * 0.007; sway(p, n, mask); vCol = vec4(uCol, 0.35); vBake.y = 0.0; n = -n;  `;if(late())yield;const LINING=`m.open *= 0.5; ${CUT}`;if(late())yield;
 const WALL=`
attribute vec4 aW; attribute vec3 aS; uniform highp sampler2D uRing; uniform vec4 uAt, uTurn; uniform vec3 uMid; varying vec4 vS; varying vec3 vF, vT; varying float vL0;
vec4 rg(float i, float j, int q) { return texelFetch(uRing, ivec2(3 * int(mod(i, ${NU}.0)) + q, int(j)), 0); }
vec4 rat(float i, int q) { float a = uAt.x * ${NO-1}.0, j = min(floor(a), ${NO-2}.0); return mix(rg(i, j + uAt.y, q), rg(i, j + 1.0 + uAt.y, q), a - j); }
`;if(late())yield;const WALLED=`
{ float iu = p.x; vec4 c = rat(iu, 0), e = rat(iu, 1); vec3 tn = normalize(rat(iu + 1.0, 0).xyz - rat(iu - 1.0, 0).xyz), E = vec3(c.w, e.xy); float L = length(E); vec3 h = E / L, f = normalize(cross(tn, h)) * uAt.z, sk = -e.z * h + sqrt(max(0.0, 1.0 - e.z * e.z)) * f, tg = normalize(h - sk * dot(h, sk));
float in0 = min(1.0, L / 0.012), rest = max(L - 0.0046 * in0, 0.0), fat = rest * e.w, mus = rest - fat, s = aW.x * in0 + aW.y * fat + aW.z * mus, big = min(1.0, L / 0.02);
p = aW.x < 0.0 && aW.y + aW.z == 0.0 ? c.xyz + tg * aW.x + sk * aW.w : c.xyz + h * s + f * aW.w * big;
n = aS.x < -1.5 ? sk : aS.x < -0.5 ? normalize(sk + f * 0.8) : normalize(f + h * aS.y); vF = p; vT = tn; vS = vec4(s / in0, s - 0.0046 * in0, fat, mus); vL0 = aS.z; vec4 k4 = rat(iu, 2); float tk = clamp((uTurn.x > 0.5 ? uTurn.x - 1.0 : uTurn.x) * 8.0 - uAt.w, 0.0, 3.0), lit = tk < 1.0 ? mix(k4.x, k4.y, tk) : tk < 2.0 ? mix(k4.y, k4.z, tk - 1.0) : mix(k4.z, k4.w, tk - 2.0); vBake = vec4(aS.z, aW.x < 0.0 ? 1.0 : lit, 0.0, 0.0); p += uMid; sway(p, n, KIND == 3 ? 1.0 : 0.0); vCol = vec4(uCol, 0.5); }
`;if(late())yield;
 const CUTFACE=`
{ float s = vS.x, t = vS.y; vec3 at = vF + uMidF; float up = smoothstep(0.35, 0.65, abs(vT.y)); vec2 w1 = vec2(at.y, t + at.z * 0.3) * 20.0, w2 = vec2(at.x, t + at.z * 0.3) * 20.0; vec4 g = mix(texture2D(uMeat, w2), texture2D(uMeat, w1), up); float fat = vS.z, mus = vS.w, u = (t - fat) / max(mus, 1e-4), k;

vec3 yl = mix(vec3(0.80, 0.53, 0.20), vec3(0.90, 0.64, 0.27), g.g); yl = mix(vec3(0.90, 0.74, 0.50), yl, smoothstep(0.04, 0.40, g.r)); yl = mix(yl, vec3(0.60, 0.20, 0.10), 0.35 * smoothstep(0.93, 0.99, g.g)); float hh = sqrt(g.r) * 0.0012;

vec3 rd = mix(vec3(0.33, 0.055, 0.040), vec3(0.47, 0.10, 0.070), g.a); rd = mix(vec3(0.62, 0.34, 0.27), rd, smoothstep(0.02, 0.30, g.b)); float wv = u + 0.10 * sin(at.y * 61.0 + at.x * 47.0) * sin(at.y * 23.0 - at.x * 31.0) + 0.05 * (g.b - 0.5), sh = abs(fract(wv * 2.6 + 0.35) - 0.5) / 2.6 * mus;
vec4 rb = texture2D(uRibs, (at.xy - uBox.xy) / uBox.zw); float rd0 = (rb.r * 255.0 - 128.0) / 127.0 * 0.008, deep = rb.g * 0.04, chest = rb.a; vec3 white = vec3(0.80, 0.70, 0.62);
rd = mix(rd, white, (0.75 - 0.75 * smoothstep(0.0001, 0.0007, sh)) * (1.0 - chest) * step(0.05, u) * step(u, 0.98));
vec3 c = mix(yl, rd, smoothstep(-0.0004, 0.0004, t - fat + 0.0024 * (g.r - 0.5))); float hm = sqrt(g.b) * 0.0006; hh = t < fat ? hh : hm; float ro = t < fat ? 0.52 : 0.46; vec3 low = vec3(0.0);
c = mix(c, white * vec3(0.95, 0.75, 0.70), smoothstep(mus - 0.0014, mus - 0.0008, t - fat));

{ float mid = vS.z + 0.55 * mus, half_ = min(0.42 * mus, 0.0045), dy = abs(t - mid), e = min(rd0, 0.0085), r2 = half_ * sqrt(clamp(1.0 - pow(1.0 - clamp(e / 0.0055, 0.0, 1.0), 2.0), 0.0, 1.0)), q = r2 - dy, fw = max(fwidth(q), 1e-5);
float isB = clamp(q / fw + 0.5, 0.0, 1.0) * step(0.0001, rd0); vec4 g2 = mix(texture2D(uMeat, w2 * 2.7 + 0.3), texture2D(uMeat, w1 * 2.7 + 0.3), up); vec3 sp = mix(vec3(0.42, 0.10, 0.060), vec3(0.88, 0.68, 0.50), smoothstep(0.42, 0.06, g2.r)), bn = mix(vec3(0.90, 0.83, 0.70), sp, smoothstep(0.0007, 0.0011, q + 0.0003 * (g2.g - 0.5))); bn = mix(bn, mix(vec3(0.80, 0.74, 0.64), vec3(0.70, 0.66, 0.58), smoothstep(0.0, 0.0025, q)), rb.b);
c = mix(c, bn, isB); hh = mix(hh, 0.0005 * smoothstep(0.0, 0.001, q) - 0.0007 * smoothstep(0.06, 0.42, g2.r) * smoothstep(0.0007, 0.0011, q) * (1.0 - rb.b), isB); ro = mix(ro, mix(0.55, 0.38, rb.b), isB); }
#if KIND == 1
{ float b = t - fat, rim = min(b, mus - 0.0006 - b); vec3 bn = mix(vec3(0.84, 0.75, 0.60), mix(vec3(0.46, 0.17, 0.11), vec3(0.78, 0.58, 0.42), smoothstep(0.40, 0.05, g.b)), smoothstep(0.0011, 0.0017, rim)); vec3 sc = mix(vec3(0.70, 0.36, 0.26), vec3(0.84, 0.60, 0.38), smoothstep(0.1, 0.5, g.r)); c = mix(sc, bn, smoothstep(-0.0003, 0.0003, b)); c = mix(c, vec3(0.70, 0.56, 0.52), smoothstep(mus - 0.0009, mus - 0.0005, b)); hh = b > 0.0 ? 0.0006 * g.b * smoothstep(0.0011, 0.0017, rim) : hh * 0.5; ro = 0.5; }
#elif KIND == 3
c = mix(yl, vec3(0.80, 0.66, 0.60), smoothstep(-0.0002, 0.0003, t - fat));
#endif
vec3 skn = mix(vec3(0.82, 0.55, 0.44), vec3(0.90, 0.70, 0.60), smoothstep(0.0027, 0.0036, s)); k = 1.0 - smoothstep(0.0042, 0.0048, s + 0.0010 * (g.r - 0.5)); c = mix(c, skn, k); hh = mix(hh, 0.0, k); ro = mix(ro, 0.5, k);
k = 1.0 - smoothstep(0.0025, 0.0027, s);
#if KIND == 0
c = mix(c, uCol0, 1.0 - smoothstep(0.0033, 0.0035, s)); c = mix(c, uClothC * (0.80 + 0.20 * smoothstep(0.0, 0.5, abs(sin(dot(at.xy, vT.xy) * 2600.0)))), k); c *= 1.0 - 0.75 * exp(-pow((s - 0.00265) / 0.00022, 2.0)); ro = mix(ro, 0.8, k);
#else
c = mix(c, uCol0, k); ro = mix(ro, 0.62, k);
#endif
hh *= 1.0 - k;
{ vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, m.n), r2 = cross(m.n, dx); float dt = dot(dx, r1); vec3 gd = sign(dt) * (dFdx(hh) * uScale * r1 + dFdy(hh) * uScale * r2); float px = length(fwidth(vP)); m.n = normalize(abs(dt) * m.n - gd * 0.45 * (1.0 - smoothstep(0.0004, 0.0016, px / uScale))); }
m.col = c; m.rough = ro; m.metal = 0.0; m.wrap = 0.35; m.coat = 0.0 * (1.0 - k); m.thin = 0.25 * (1.0 - k); m.open = vBake.x; m.sun = vBake.y; }
`;if(late())yield;
 const FIBRES=`
{ vec4 a = texture2D(uMeat, vec2(vUv.x * 5.0, vUv.y * 0.9)), b = texture2D(uMeat, vec2(vUv.x * 13.0 + 0.3, vUv.y * 2.1)); float red = smoothstep(0.42, 0.75, 1.0 - m.col.g / max(m.col.r, 1e-3)), f = 0.6 * a.b + 0.4 * b.b;
m.col *= mix(1.0, 0.72 + 0.5 * f, red); m.col = mix(m.col, vec3(0.58, 0.36, 0.30), 0.28 * red * (1.0 - smoothstep(0.02, 0.22, a.b))); m.rough += 0.12 * (0.5 - f); }
`;if(late())yield;
 const PROF=[[-.0038,0,0,-.0016,-2,1],[-.0012,0,0,.0002,-2,1],[-.0004,0,0,.0005,-2,1],[.0002,0,0,.0002,-1,1],[.0007,0,0,0,0,1],[.0026,0,0,0,0,.95],[.0027,0,0,-.0005,0,.8],[.0046,0,0,-.0004,0,.85],[.0046,.04,0,.0004,0,.9],[.0046,.25,0,.0018,0,1],[.0046,.55,0,.0021,0,1],[.0046,.85,0,.0014,0,.9],[.0046,1,0,0,0,.7],[.0046,1,.1,-.0004,0,.7],[.0046,1,.35,.0004,0,.8],[.0046,1,.7,.0005,0,.75],[.0046,1,.95,0,0,.6],[.0046,1,1,-.0012,0,.5],[.0046,1,.99,-.005,0,.3],[.0046,1,.96,-.011,0,.1]];if(late())yield;
 const band=(yield*(function*(){
 const R=PROF.length;if(late())yield;const n=(NU+1)*R;if(late())yield;const P=new Float32Array(3*n);if(late())yield;const N=new Float32Array(3*n);if(late())yield;const W=new Float32Array(4*n);if(late())yield;const A=new Float32Array(3*n);if(late())yield;const I=[];if(late())yield;const at=q=>q[0]+q[1]*.014+q[2]*.012;if(late())yield;
 for(let i=0;i<=NU;i++){if(late())yield;for(let r=0;r<R;r++){if(late8())yield;const q=PROF[r],a=PROF[Math.max(0,r-1)],b=PROF[Math.min(R-1,r+1)],k=i*R+r,d=Math.max(at(b)-at(a),2e-4);P[3*k]=i;N[3*k+2]=1;W.set(q.slice(0,4),4*k);A.set([q[4],r>R-4?(r-R+4)*1.2:Math.max(-1.6,Math.min(1.6,-(b[3]-a[3])/d)),q[5]],3*k);if(i<NU&&r<R-1)I.push(k,k+1,k+R,k+1,k+R+1,k+R);}}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.BufferAttribute(N,3));if(late())yield;g.setAttribute('aW',new THREE.BufferAttribute(W,4));if(late())yield;g.setAttribute('aS',new THREE.BufferAttribute(A,3));if(late())yield;g.setIndex(I);if(late())yield;return g;
 })());if(late())yield;
 const trunkOnly=(geo,top,mid)=>{
 const P=geo.attributes.position,[lo,size]=geo.userData.box,full=P.array instanceof Uint16Array?65535:32767,I=geo.index,out=[],q=new THREE.BufferGeometry(),is=i=>{const at=c=>lo[c]+P.array[i*P.itemSize+c]/full*size[c];return at(1)<top&&at(1)>.70&&Math.abs(at(0)-mid)<.26;};
 for(let i=0;i<I.count;i+=3){const t=[I.getX(i),I.getX(i+1),I.getX(i+2)];if(t.every(is))out.push(...t);}
 for(const n in geo.attributes)q.setAttribute(n,geo.attributes[n]);
 q.setIndex(out);q.boundingSphere=geo.boundingSphere;q.boundingBox=geo.boundingBox;q.userData=geo.userData;return q;
 };if(late())yield;
 const X=MODELS.meta('shell');if(late())yield;const CLOTH={value:new THREE.Color('#c9cbcd').convertSRGBToLinear()};if(late())yield;
 for(const w of['w','m']){if(late())yield;
 const g=fig[w]=new THREE.Group(),share={value:1},turn=v4(),turnM={value:new THREE.Matrix3()},open=v4(),x=X[w],col=w==='w'?'#ece6dc':'#e6e4df';turn.value.y=1;
 for(const i of[0,1]){if(late8())yield;MODELS.geo('shell',w,i).setAttribute('aStage',new THREE.BufferAttribute(MODELS.arr('shell',w+'_stage'+i),4,true));}
 const near=MODELS.geo('shell',w),far=MODELS.geo('shell',w,1),V=a=>({value:new THREE.Vector3(...a)}),hm=x.move.head,am=x.move.arm,move={value:new THREE.Vector2()},M={uEl:V(am.slice(0,3)),uHinge:V(am.slice(3,6)),uFore:V(am.slice(6,9)),uHeadC:V(hm.slice(0,3)),uHeadV:V(hm.slice(3,6)),uHeadY:{value:new THREE.Vector2(hm[6],hm[7])},uMove:move},U={uTurn:turn,uTurnM:turnM,uOpen:open,...M},VS='#ifdef attribute\n'+SWAY+'#endif\n';
 const skin=FX.solid(set,{geo:near,col,rough:.62,thin:.35,wrap:.25,uv:true,near:1,soft:true,part:share,uniforms:Object.assign({uSheet:{value:MODELS.tex('shell',w)},uCloth:{value:MODELS.tex('shell',w+'_cloth')},uClothC:CLOTH},U),head:HEAD+VS,fhead:'uniform sampler2D uSheet, uCloth; uniform mat3 uTurnM; uniform vec3 uClothC; ',move:KEYED+CUTAT,body:BODY});
 const lined=FX.solid(set,{geo:far,col:'#a8564c',rough:.6,wrap:.3,near:1,soft:true,part:share,side:THREE.BackSide,uniforms:U,head:HEAD+VS,move:LINED,body:LINING});
 const mesh=[near,far].map(q=>{const a=new THREE.Mesh(q,skin);g.add(a);return a;}),inner=new THREE.Mesh(trunkOnly(far,hm[6],x.mid[0][0]),(late()?(yield):0,lined));inner.visible=false;g.add(inner);
 const r16=MODELS.arr('shell',w+'_ring'),f=new Float32Array(r16.length);for(let i=0;i<f.length;i++){if(late8())yield;const c=i%12;f[i]=r16[i]/32767*(c<3? .5:c<6? .1:1);}
 const ring=new THREE.DataTexture(f,NU*3,NO*4,THREE.RGBAFormat,THREE.FloatType);ring.needsUpdate=true;
 const walls=OPS.map((o,i)=>{
 const at=v4();at.value.set(0,i*NO,(x.sign||[1,-1,-1,1])[i],[-1,-2,-3,-1][i]);const mat=FX.solid(set,{rough:.5,coat:.25,thin:.2,wrap:.35,near:1,part:share,uniforms:{uRing:{value:ring},uAt:at,uTurn:turn,uMid:{value:new THREE.Vector3(...x.mid[i])},uMidF:{value:new THREE.Vector3(...x.mid[i])},uMeat:{value:MODELS.tex('shell','meat',{repeat:true})},uRibs:{value:MODELS.tex('shell',w+'_ribs')},uBox:{value:new THREE.Vector4(...x.ribs)},uCol0:{value:new THREE.Color(col).convertSRGBToLinear()},uScale:{value:1},uClothC:CLOTH,...M},
 defines:{KIND:i},head:'varying vec4 vS; varying vec3 vF, vT; varying float vL0;\n#ifdef attribute\n'+WALL.replace(/varying [^;]*; /g,'').replace(/varying float vL0;/,'')+SWAY+'#endif\n',fhead:'uniform sampler2D uMeat, uRibs; uniform vec4 uBox; uniform vec3 uMidF, uCol0, uClothC; uniform float uScale; ',move:WALLED,body:CUTFACE});
 const a=new THREE.Mesh(band,mat);a.frustumCulled=false;a.visible=false;a.userData.at=at;g.add(a);return a;
 });
 const plate=new THREE.Mesh(MODELS.geo('shell',w+'_head'),(late()?(yield):0,FX.solid(set,{geo:MODELS.geo('shell',w+'_head'),rough:.45,coat:.25,wrap:.35,near:1,part:share,side:THREE.DoubleSide,uniforms:{...M},head:VS,move:'sway(p, n, 0.0);'})));
 const flesh=new THREE.Mesh(MODELS.geo('shell',w+'_arm'),(late()?(yield):0,FX.solid(set,{geo:MODELS.geo('shell',w+'_arm'),rough:.4,coat:.2,wrap:.35,uv:true,near:1,part:share,uniforms:{...M,uMeat:{value:MODELS.tex('shell','meat',{repeat:true})}},head:VS,fhead:'uniform sampler2D uMeat; ',move:'sway(p, n, 1.0);',body:FIBRES})));
 const vault=!x.sign?new THREE.Group():new THREE.Mesh(MODELS.geo('shell',w+'_vault'),(late()?(yield):0,FX.solid(set,{geo:MODELS.geo('shell',w+'_vault'),coat:.2,wrap:.3,near:1,soft:true,part:share,uniforms:{...M,uOpen:open},head:VS+'varying float vGo;\n',fhead:'uniform vec4 uOpen; ',move:'vGo = aBake.y * 2.0; vBake.y = 0.15; sway(p, n, 0.0);',body:'fxCov *= fxEdge(vGo - uOpen.y);'})));
 for(const a of[plate,flesh,vault]){if(late8())yield;a.visible=a.frustumCulled=false;g.add(a);}
 L.g.add(g);Object.assign(g.userData,{share,turn,turnM,mesh,open,walls,inner,plate,flesh,vault,move});
 }if(late())yield;
 return Object.assign(set,{
 mood:{top:'#2a2d33',low:'#1c1e22',pool:'#5b6068',size:1.4},params:Object.fromEntries(['w','m'].flatMap(w=>['open','glass','head','skull','arm'].map(k=>[w+'_'+k,0])).concat([['shell_a',1]])),
 update(S){
 if(!L.put(S))return;
 for(const w of['w','m']){
 const g=fig[w],u=g.userData,r=ROOT[w],on=r.on;g.visible=on>0;if(!g.visible)continue;
 figureAt(w,g);u.share.value=on;u.turn.value.x=(((r.turn/360)%1)+1)%1;g.updateMatrixWorld();u.turnM.value.setFromMatrix4(g.matrix);u.mesh[1].visible=!(u.mesh[0].visible=true);
 let any=0;OPS.forEach((o,i)=>{const v=Math.max(0,Math.min(1,S[w+'_'+o]||0)),W=u.walls[i],is=v>.004;u.open.value.setComponent(i,is?v:-1);W.visible=is;W.userData.at.value.x=v;any=Math.max(any,is?v:0);});u.inner.visible=u.walls[0].visible;const hv=Math.max(0,Math.min(1,S[w+'_head']||0)),av=Math.max(0,Math.min(1,S[w+'_arm']||0)),e=x=>x*x*(3-2*x);u.plate.visible=hv>.004;u.flesh.visible=av>.004;u.vault.visible=u.walls[1].visible;u.move.value.set(e(Math.min(1,hv*2)),e(av));
 }
 },
 cam:SETS.shell.cams,
 });
});
SETS.shell.prep=ms=>MODELS.prep('shell',ms);
SETS.shell.world={unit:1,at:[0,0,0],lw:[2.2,1.6,-1.35,-1.6]};
SETS.shell.cams=(()=>{
 const k=1.0471,c=(az,el,d,x,y,z=0)=>[az,el,d/k,x/k,(y-.93)/k,z/k],o={default:c(0,3,3.6,0,.93)};
 for(const[n,x,top]of[['w',-.55,1.55],['m',.55,1.70]])for(const[a,az]of[['',0],['q',35],['r',-40],['s',90],['b',180]])Object.assign(o,{[n+a]:c(az,3,3.1,x,.92),[n+'f'+a]:c(az,1,3.1,x,top,.03),[n+'t'+a]:c(az,3,3.1,x,top-.47)});
 Object.assign(o,{we:c(-14,0,3.1,-.55,1.57,.08),me:c(-14,0,3.1,.55,1.725,.08),wo:c(-20,0,3.1,-.68,1.12,.05),wo2:c(20,0,3.1,-.43,1.12,.05),wo3:c(0,8,3.1,-.55,.84,.08),wh:c(-60,0,3.1,-.76,.82,.05),mh:c(60,0,3.1,.80,.9,.05),wk:c(20,10,3.1,-.55,.15,.05),mk:c(-20,10,3.1,.55,.15,.05)});
 return o;
})();
SETS.organs=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('organs');if(late())yield;const L=TRIP.level(set,SETS.organs.world);if(late())yield;const D=MODELS.meta('organs');if(late())yield;const f=FX.of(set).gain(1,1,.32,1).fog(9,.05);if(late())yield;const NK=D.keys.length;if(late())yield;const HEART=D.keys.indexOf('heart');if(late())yield;
 const flat=a=>a.map(p=>new THREE.Vector4(p.tile[0],p.tile[1],0,0));if(late())yield;const v3=k=>D.paint.map(p=>new THREE.Vector3(...p[k]));if(late())yield;
 const RELIEF=[.22,.20,.28,.50,.42,.24,.30,.50];if(late())yield;const WET=[.80,1.0,1.4,1.0,1.1,1.3,.4,1.2];if(late())yield;const RED=[[.30,.03,.02],[.45,.10,.11],[.42,.035,.03],[.50,.06,.03],[.35,.04,.03],[.42,.04,.035],[.5,.3,.2],[.45,.07,.05]];if(late())yield;const VEIN=[0,.35,.72,.55,0,.62,0,0];if(late())yield;
 const SK={uSkin:{value:skins()},uTile:{value:flat(D.paint)},uPale:{value:v3('pale')},uDark:{value:v3('dark')},uRelief:{value:RELIEF.map((r,i)=>new THREE.Vector4(r,WET[i],VEIN[i],0))},uRed:{value:RED.map(c=>new THREE.Vector3(...c))}};if(late())yield;
 function skins(){
 const im=MODELS.tex('organs','tiles').image,n=im.width/2,k=im.height/n,c=document.createElement('canvas');c.width=2*n;c.height=n;const x=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(4*n*n*k);
 for(let t=0;t<k;t++){x.drawImage(im,0,t*n,2*n,n,0,0,2*n,n);const q=x.getImageData(0,0,2*n,n).data;for(let i=0,o=4*n*n*t;i<n;i++)for(let j=0;j<n;j++,o+=4){const a=4*(i*2*n+j);d[o]=q[a];d[o+1]=q[a+1];d[o+2]=q[a+2];d[o+3]=q[a+4*n];}}
 const t=new THREE.DataArrayTexture(d,n,n,k);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;t.name='organ skins';set.own?set.own(t):0;return t;
 }
 const GLSL={
 head:`
#ifdef attribute
attribute vec4 aKind;
#endif
flat varying vec4 vK; varying vec3 vQ, vM; flat varying vec3 vA0, vA1, vA2; varying float vLone;
uniform vec4 uLift[${NK}]; uniform vec4 uState; uniform float uMany;
`,
 fhead:`
uniform highp sampler2DArray uSkin; uniform vec4 uTile[${D.paint.length}], uRelief[8]; uniform vec3 uPale[${D.paint.length}], uDark[${D.paint.length}], uRed[8];
`,
 move:`{ int o = int(aKind.x + 0.5); vQ = p; vM = n; vK = vec4(aKind.xyz, uLift[o].w); vLone = aKind.w * (1.0 / 255.0); p += uLift[o].xyz; }`,
 last:'vA0 = normalize(A[0]); vA1 = normalize(A[1]); vA2 = normalize(A[2]);',
 body:`
{ vec3 WETN; float wet; int k = int(vK.y + 0.5); vec4 tl = uTile[k]; int ti = int(tl.x + 0.5); vec4 s; vec3 g;
if (ti == 2) { s = texture(uSkin, vec3(vUv.x * uMany, vUv.y * 2.0, 2.0)); vec3 q1 = dFdx(vQ), q2 = dFdy(vQ); vec2 u1 = dFdx(vUv) * vec2(uMany, 2.0), u2 = dFdy(vUv) * vec2(uMany, 2.0); vec3 N = normalize(vM), a = cross(q2, N), b = cross(N, q1), tu = a * u1.x + b * u2.x, tv = a * u1.y + b * u2.y; float iv = inversesqrt(max(max(dot(tu, tu), dot(tv, tv)), 1e-12)); vec2 h = s.gb * 2.0 - 1.0; g = (tu * h.x + tv * h.y) * iv; }
else {
vec3 an = abs(normalize(vM)), w = an * an * an * an; w /= w.x + w.y + w.z; float r = tl.y * 0.001; vec4 a = texture(uSkin, vec3(vQ.zy * r, tl.x)), b = texture(uSkin, vec3(vQ.xz * r + 0.37, tl.x)), c = texture(uSkin, vec3(vQ.xy * r + 0.71, tl.x));
s = a * w.x + b * w.y + c * w.z; g = vec3(0.0, a.b * 2.0 - 1.0, a.g * 2.0 - 1.0) * w.x + vec3(b.g * 2.0 - 1.0, 0.0, b.b * 2.0 - 1.0) * w.y + vec3(c.g * 2.0 - 1.0, c.b * 2.0 - 1.0, 0.0) * w.z; }
vec4 rl = uRelief[ti]; vec3 nn = m.n; float d = s.r * 2.0 - 1.0; m.col *= d > 0.0 ? mix(vec3(1.0), uPale[k], min(d * 1.25, 1.0)) : mix(vec3(1.0), uDark[k], min(-d * 1.25, 1.0)); m.col = mix(m.col, uRed[ti] * (0.55 + 0.45 * m.col / max(max(m.col.r, m.col.g), 0.02)), s.a * rl.z);
vec3 q = vA0 * g.x + vA1 * g.y + vA2 * g.z; m.n = normalize(m.n - (q - dot(q, m.n) * m.n) * rl.x); m.rough = clamp(m.rough + 0.24 - 0.10 * d, 0.10, 1.0); WETN = normalize(mix(nn, m.n, 0.40)); wet = rl.y;
LIT
}`,
 };if(late())yield;
 const ROOM=`{ vec3 wr = 2.0 * dot(WETN, V) * WETN - V, w3 = textureLod(uEnv, wr, 1.7).rgb; w3 *= w3 / (w3 + 3.0); float e = 1.0 - max(dot(WETN, V), 0.0); m.emi += w3 * vec3(1.0, 0.93, 0.84) * ((0.050 + 0.19 * e * e * e * e) * wet * smoothstep(0.10, 0.60, m.open) * smoothstep(0.02, 0.35, fc)); }`;if(late())yield;const LAMPS=`{ vec3 wr = 2.0 * dot(WETN, V) * WETN - V; float e = 1.0 - max(dot(WETN, V), 0.0), a1 = dot(wr, vec3(-0.300, 0.620, 0.725)) - 1.0, a2 = dot(wr, vec3(0.560, 0.300, 0.772)) - 1.0; m.emi += vec3(1.0, 0.95, 0.88) * ((1.10 * exp2(420.0 * a1) + 0.030 * exp2(38.0 * a1) + 0.30 * exp2(300.0 * a2)) * (0.75 + 2.2 * e * e * e) * wet * smoothstep(0.10, 0.60, m.open) * smoothstep(0.02, 0.35, fc)); }`;if(late())yield;
 const near=1;if(late())yield;const soft=true;if(late())yield;const LIT=`float out1 = max(vK.w > 0.0 ? vK.w : 0.0, uState.y); m.open = mix(m.open, vLone, out1); m.sun = mix(m.sun, 0.85 * vLone, out1); float fc = max(dot(m.n, V), 0.0); m.open = max(m.open, 0.20 + 0.22 * fc); m.sun = max(m.sun, 0.16 * fc * fc); m.emi += m.col * vec3(0.060, 0.040, 0.036); WETS m.rough = mix(0.95, m.rough, smoothstep(0.25, 0.75, fc));`;if(late())yield;
 const figs=['w','m'].filter(k=>D[k]).map(k=>{
 const g=new THREE.Group(),M=D[k],share={value:1},U={uLift:{value:D.keys.map(()=>new THREE.Vector4(0,0,0,0))},uState:{value:new THREE.Vector4(1,0,1,0)},uMany:{value:M.many}};const inn=new THREE.Group();inn.scale.setScalar(.001);g.add(inn);L.g.add(g);
 const two=(name,coarse,u32)=>{const a=MODELS.geo('organs',name),b=new THREE.BufferGeometry();for(const q in a.attributes)b.setAttribute(q,a.attributes[q]);b.userData=Object.assign({},a.userData);b.setIndex(new THREE.BufferAttribute(MODELS.arr('organs',coarse),1));b.boundingSphere=a.boundingSphere;return[a,b];};
 const G=two(k,k+'_1'),body=new THREE.Mesh(G[0],FX.solid(set,{geo:G[0],uv:true,near,soft,part:share,wrap:.28,thin:.75,uniforms:Object.assign({},SK,U),head:GLSL.head,fhead:GLSL.fhead,move:GLSL.move,last:GLSL.last,body:GLSL.body.replace('LIT',LIT).replace('WETS',LAMPS)}));body.frustumCulled=false;body.name='organs '+k;inn.add(body);
 const H=two('heart_'+k,`heart_${k}_1`);for(const q of H){q.setAttribute('aSq',new THREE.BufferAttribute(MODELS.arr('organs',`heart_${k}_sq`),3));q.setAttribute('aAt',new THREE.BufferAttribute(MODELS.arr('organs',`heart_${k}_at`),3));}
 const beat={value:new THREE.Vector4(0,0,0,0)},ht=MODELS.tex('organs','heartCol'),hh=MODELS.tex('organs','heartHgt');
 const heart=new THREE.Mesh(H[0],FX.solid(set,{geo:H[0],uv:true,near,soft,part:share,wrap:.28,thin:.7,rough:.40,uniforms:{uLift:U.uLift,uState:U.uState,uBeat:beat,uCol1:{value:ht},uHgt:{value:hh}},head:`
#ifdef attribute
attribute vec3 aSq, aAt;
#endif
varying vec3 vQ; varying float vLone; flat varying vec4 vK; uniform vec4 uLift[${NK}]; uniform vec4 uState, uBeat;
`,fhead:'uniform sampler2D uCol1, uHgt;',move:`vLone = vBake.x; vK = vec4(0.0, 0.0, 0.0, uLift[${HEART}].w); p += (aSq * uBeat.x + aAt * uBeat.y) * 0.001 + uLift[${HEART}].xyz; vQ = p;`,body:`
{ vec3 WETN; float wet; vec3 c = texture2D(uCol1, vUv).rgb; m.col = pow(c, vec3(1.55, 1.75, 1.75)) * 1.15; float h = texture2D(uHgt, vUv).r; vec3 q1 = dFdx(vP), q2 = dFdy(vP); float hx = dFdx(h), hy = dFdy(h); vec3 r1 = cross(q2, m.n), r2 = cross(m.n, q1); float dt = dot(q1, r1); vec3 sg = sign(dt) * (hx * r1 + hy * r2); m.n = normalize(abs(dt) * m.n - sg * 0.0032 * length(q1) / max(length(dFdx(vQ)), 1e-4) * 1000.0 * 0.30); m.rough = 0.62; WETN = m.n; wet = 1.3;
LIT }`.replace('LIT',LIT).replace('WETS',ROOM)}));heart.frustumCulled=false;heart.name='heart '+k;inn.add(heart);
 return{k,g,M,U,G,H,body,heart,beat,share};
 });if(late())yield;
 const pulse=t=>{const q=(t*70/60)%1,up=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};return[up(.16,.40,q)*(1-up(.46,.72,q)),up(.0,.12,q)*(1-up(.16,.34,q))];};if(late())yield;
 return Object.assign(set,{
 mood:{top:'#3a3230',low:'#141011',pool:'#6a5348',size:1.4},
 params:{w_open:1,m_open:0,w_glass:0,m_glass:0,org_pick:0,org_lift:0,organs_a:1},
 update(S,t){
 if(!L.put(S))return;const lens=TRIP.view.xr,pick=Math.round(S.org_pick||0)-1,lift=S.org_lift||0,[sq,at]=pulse(t);
 for(const F of figs){
 const open=S[F.k+'_open']||0,glass=S[F.k+'_glass']||0,r=ROOT[F.k];F.g.visible=r.on>0&&(open>.001||glass>.001);if(!F.g.visible)continue;
 figureAt(F.k,F.g);F.share.value=r.on;F.U.uState.value.set(open,glass,1,0);F.beat.value.set(sq,at,0,0);
 const W=F.M.where,P=pick>=0&&W[D.keys[pick]];
 D.keys.forEach((k,i)=>{const u=F.U.uLift.value[i],q=W[k];u.set(0,0,0,0);if(!P||!q||!lift)return;if(i===pick)u.set(0,0,40+.5*P.size[2]+40,lift).multiplyScalar(lift).w=lift;else if(k!=='fat'&&k!=='diaphragm'&&k!=='vessels'&&k!=='veins'){const dx=q.mid[0]-P.mid[0],dy=q.mid[1]-P.mid[1],l=Math.hypot(dx,dy)||1,a=lift*16*Math.exp(-l/160);u.set(dx/l*a,dy/l*a,0,0);}});
 const e=lens?1:0,some=open>.5&&glass<.01&&pick<0;F.body.geometry=F.G[e];F.heart.geometry=F.H[e];F.G[e].setDrawRange(0,some?F.M.front[e]:Infinity);F.H[e].setDrawRange(0,some?F.M.heart[e]:Infinity);
 }
 },
 anchors:{origin:[0,0,0]},labels:[],
 });
});
SETS.organs.world={unit:1,at:[0,0,0],lw:[2.2,1.6,-1.35,-1.6]};
SETS.organs.keys=()=>MODELS.meta('organs').keys;
SETS.organs.prep=ms=>MODELS.prep('organs',ms);
const NETMAP=(()=>{
 const SOFT=.25,SIZES=[['globe',99,6],['country',6,5],['land',5,.8],['body',.8,-.7],['organ',-.7,-2],['tissue',-2,-4],['cell',-4,-5.5],['machine',-5.5,-7],['molecule',-7,-99]];
 const WHY={
 land:'Our data joins airports, not streets or people.',
 'organ.nose':'The nose was not measured in the scans.',
 'organ.brain':'The brain is not in the network of the scans.',
 'organ.muscle':'The scans measured the muscle of the buttock, not of the arm.',
 'tissue.nose':'We drew these cells. A network of them would be made up.',
 'tissue.heart':'Heart cells are joined and beat as one. We have no map of the joints.',
 rooms:'The map of proteins needs every room of a cell. Only our liver cell and our airway cell have them all.',
 virus:'Here one virus meets one cell. The nearest machine we know the parts of is the gate of the nucleus.',
 molecule:'Here you see the meeting itself: shapes that touch.',
 other:'No network of our own here yet.',
 };
 const NETS={
 routes:{label:'the airline routes',best:7.1},vienna:{label:'Vienna\'s own routes',best:5.6},
 body:{label:'the body',best:.45},organ:{label:'this organ\'s links',best:-.98},
 cells:{label:'the liver\'s cells',best:-3.15},unit:{label:'one nerve cell and its fibres',best:-2.6},touch:{label:'the nerve cell\'s touch points',best:-2.95},
 map:{label:'the proteins of a cell',best:-4.6},
 gate:{label:'the gate of the nucleus',best:-6.55},gene:{label:'the start of the albumin gene',best:-6.95},synapse:{label:'the synapse',best:-6.1},
 ending:{label:'the nerve\'s ending',best:-5.95},arm:{label:'the muscle\'s engine',best:-5.55},heart:{label:'the heart\'s engine',best:-5.55},
 };
 const RULE={
 liver:{organ:'organ',tissue:'cells',cell:'map',machine:'gene'},
 heart:{organ:'organ',tissue:'!tissue.heart',cell:'!rooms',machine:'heart'},
 nose:{organ:'!organ.nose',tissue:'!tissue.nose',cell:'map',machine:'gate','machine.virus':'!virus'},
 brain:{organ:'!organ.brain',tissue:'touch',cell:'!rooms',machine:'synapse'},
 muscle:{organ:'!organ.muscle',tissue:'unit',cell:'!rooms',machine:'arm','machine.nerve':'ending','machine.engine':'arm'},
 other:{organ:'organ',tissue:'!other',cell:'!other',machine:'!other'},
 };
 const EDGE={brain:{cell:-4.55},muscle:{machine:-5.2},heart:{machine:-5.2},nose:{machine:-5.85},liver:{machine:-5.9,molecule:-7.3}};
 const sm=x=>(x<=0?0:x>=1?1:x*x*(3-2*x));
 const has=(at,organ)=>at!=='other'||!!organ;
 const kept=new Map();
 function sizes(place){
 const at=RULE[place.at]?place.at:place.organ?'other':'',key=at+'.'+(place.fork||'');let L=kept.get(key);if(L)return L;
 const E=EDGE[at]||{},R=RULE[at]||{};L=SIZES.map(([n,a,b])=>({n,a,b}));
 L.forEach((s,i)=>{if(E[s.n]!==undefined){s.a=E[s.n];L[i-1].b=E[s.n];}});
 for(const s of L)s.what=s.n==='globe'?'routes':s.n==='country'?'vienna':s.n==='land'?'!land':s.n==='body'?'body':s.n==='molecule'?'!molecule':(place.fork&&R[s.n+'.'+place.fork])||R[s.n]||'body';
 if(!at)for(const s of L)if(s.b<-.7)s.what='body';
 L=L.reduce((o,s)=>{const p=o[o.length-1];if(p&&p.what===s.what)p.b=s.b;else o.push({what:s.what,a:s.a,b:s.b});return o;},[]);
 kept.set(key,L);return L;
 }
 function nearest(place,w){
 let best=null,d=1e9;
 for(const s of sizes(place)){if(s.what[0]==='!')continue;const x=Math.max(s.b-w,w-s.a,0);if(x<d-1e-9){d=x;best=s.what;}}
 if(!best)return null;const N=NETS[best];return{net:best,label:N.label,at:place.at,fork:place.fork||'',w:N.best};
 }
 function at(place,w){
 const L=sizes(place),on=[];let why=null,most=0;
 for(const s of L){
 const up=s.a>90?1:sm((s.a+SOFT/2-w)/SOFT),down=s.b<-90?1:sm((w-s.b+SOFT/2)/SOFT),a=up*down;if(a<=0)continue;
 if(s.what[0]==='!'){if(a>most)why=s.what.slice(1);}else on.push([s.what,a]);most=Math.max(most,a);
 }
 const off=why&&!on.some(p=>p[1]>=.5)?{why:WHY[why],near:nearest(place,w)}:null;
 return{on,off};
 }
 const IN=1.4,OUT=.5,come=t=>({dim:sm(t/.55),node:sm((t-.12)/.68),link:sm((t-.38)/(IN-.38))}),go=t=>1-sm(t/OUT);
 const nf=x=>String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g,','),many=(n,one,more)=>`${nf(n)} ${n===1?one:more}`;
 const PROT='Links: Menche and others, Science 2015.',HPA='Addresses: Human Protein Atlas, seen in cells grown in the lab.';
 const CARD={
 routes:f=>({title:'The airline routes',lines:[`${nf(f.airports)} airports, ${nf(f.routes)} routes. This is how a flu travels.`],count:f.shown<f.routes?`The ${nf(f.shown)} busiest are drawn.`:'',source:'OpenFlights, ODbL.'}),
 vienna:f=>({title:'Vienna\'s own routes',lines:[`${nf(f.direct)} airports are one flight away from Vienna.`],count:'',source:'OpenFlights, ODbL.'}),
 body:f=>({title:'The body\'s network',
 lines:[`Across ${nf(f.scans)} scans, ${nf(f.cancer)} of them of people with cancer: where one organ takes up more sugar, a linked one tends to take up more (blue) or less (red, dashed), the other organs allowed for. Not wires, not signals.`,
 `One network for both figures: the scans of women and men went into it together (${nf(f.male)} in 100 were men's).`],
 count:`${nf(f.organs)} organs, ${nf(f.links)} links, ${nf(f.less)} of them opposite.`,source:'Geist and others, Med 2025, CC BY 4.0. The arcs are drawn by us.'}),
 organ:(f,o)=>({title:`${f.name(o.organ)}: ${many(f.of(o.organ).length,'link','links')}`,lines:f.say(o.organ),count:`${nf(f.of(o.organ).length)} of the body's ${nf(f.links)} links.`,source:'Geist and others, Med 2025, CC BY 4.0.'}),
 cells:f=>({title:'Neighbours in the liver',lines:[`${nf(f.cells)} real cells from a healthy liver, another person's. A line joins near neighbours.`,`They lie on a slice ${nf(f.side)} thousandths of a millimetre wide, laid on our drawn liver like a glass slide.`],
 count:`${nf(f.links)} lines, none longer than ${nf(f.reach)} thousandths of a millimetre.`,source:'HistoPLUS, CC BY 4.0.'}),
 unit:f=>({title:'One nerve cell, many fibres',lines:['One nerve cell and its muscle fibres. They pull together.','The nerve cell sits in the spinal cord; here its one long branch arrives and divides.'],count:`${nf(f.fibres)} fibres are drawn; a real one has some hundreds.`,source:'Drawn by us after textbook numbers.'}),
 touch:f=>({title:'Where others touch it',lines:[`Other cells touch this one at ${nf(f.all)} places. We show ${nf(f.shown)}. We don't know whose they are.`,'The threads follow its own branches to its body.','A real cell of another person\'s temporal lobe, from tissue removed in an operation. The cells round it are grown by us.'],
 count:`${nf(f.shown)} of ${nf(f.all)}.`,source:'H01, Shapson-Coe and others, Science 2024, CC BY 4.0.'}),
 map:(f,o)=>({title:'The proteins of a cell',
 lines:[`${nf(f.placed)} proteins, each at its main address. ${nf(f.drawn)} of their links are drawn. The map is the same for every cell.`,
 ...(o.flu?[`Bright: ${nf(f.held)} proteins that the flu's own proteins are known to hold on to.`]:[])],
 count:`${nf(f.drawn)} of ${nf(f.links)} links.`,source:`${PROT} ${HPA}${o.flu?' Flu: IntAct.':''}`}),
 };
 const SMALL={gate:['The gate of the nucleus','Cargo carriers, and the gate they pass through.'],gene:['Where the albumin gene starts','What holds the start of the gene, and what reads it.'],synapse:['The synapse','Above the gap what sends, under it what listens.'],
 ending:['The nerve\'s ending','The nerve above, the gap with its felt, the muscle below.'],arm:['The arm\'s engine','From the disc the threads hang on to the middle line.'],heart:['The heart\'s engine','Built like the arm\'s, of partly different proteins.']};
 for(const k in SMALL)CARD[k]=f=>({title:SMALL[k][0],lines:['Proteins of this machine, joined where they are known to meet.',SMALL[k][1]],count:`${nf(f[k].nodes)} proteins, ${nf(f[k].links)} links.`,source:`${PROT} Each place from the literature, set on our model by us.`});
 const card=(net,facts,o={})=>CARD[net](facts,o);
 function graph(n,a,b){
 const deg=new Uint32Array(n),off=new Uint32Array(n+1),m=a.length;for(let i=0;i<m;i++){deg[a[i]]++;if(a[i]!==b[i])deg[b[i]]++;}
 for(let i=0;i<n;i++)off[i+1]=off[i]+deg[i];const at=off.slice(),to=new Uint32Array(off[n]),link=new Uint32Array(off[n]);
 for(let i=0;i<m;i++){const x=a[i],y=b[i];to[at[x]]=y;link[at[x]++]=i;if(x!==y){to[at[y]]=x;link[at[y]++]=i;}}
 return{n,deg,off,to,link};
 }
 function partners(G,i,o={}){
 const L=[];for(let k=G.off[i];k<G.off[i+1];k++)if(G.to[k]!==i)L.push([G.to[k],G.link[k]]);
 const by=o.by||(j=>G.deg[j]);L.sort((x,y)=>by(y[0],y[1])-by(x[0],x[1])||x[0]-y[0]);return{all:L.length,some:L.slice(0,o.most||12)};
 }
 function pick(o,d,P,n,k=.02,ok){
 const l=Math.hypot(d[0],d[1],d[2])||1,x=d[0]/l,y=d[1]/l,z=d[2]/l;let best=-1,s=k;
 for(let i=0;i<n;i++){
 const a=P[i*3]-o[0],b=P[i*3+1]-o[1],c=P[i*3+2]-o[2],t=a*x+b*y+c*z;if(t<=0)continue;
 const q=Math.sqrt(Math.max(0,a*a+b*b+c*c-t*t))/t;if(q<s&&(!ok||ok(i))){s=q;best=i;}
 }
 return best;
 }
 return{SIZES,SOFT,NETS,WHY,IN,OUT,sizes,at,nearest,come,go,card,graph,partners,pick,nf,has};
})();
const NETDATA={"body":{"scans":658,"cancer":417,"male":63,"organs":["adrenal","marrow","heart","intestine","kidneys","liver","lungs","muscle","pancreas","spleen","thyroid"],"names":["Adrenal glands","Bone marrow","Heart","Intestine","Kidneys","Liver","Lungs","Muscle","Pancreas","Spleen","Thyroid"],"links":[[0,2,-0.19],[0,6,0.3],[1,2,-0.19],[1,3,0.37],[1,6,0.15],[2,3,0.27],[2,4,0.23],[2,5,0.31],[2,6,0.73],[2,7,0.17],[2,8,0.22],[2,9,-0.16],[3,4,-0.19],[3,6,-0.31],[3,7,0.23],[4,6,-0.21],[4,8,0.15],[4,9,0.2],[5,6,-0.42],[5,7,0.17],[5,9,0.42],[6,8,-0.16],[6,9,0.2],[6,10,0.25],[7,9,0.18]],"w":{"at":{"adrenal":[[-45,1092,-34],[42,1095,-31]],"marrow":[[-6,1116,-21]],"heart":[[42,1233,60]],"intestine":[[-15,981,58]],"kidneys":[[-63,921,14],[18,912,12]],"liver":[[-54,1128,60]],"lungs":[[-69,1287,54],[54,1284,60]],"muscle":[[-120,853,-117],[98,852,-103]],"pancreas":[[27,1062,34]],"spleen":[[87,1131,-32]],"thyroid":[[-9,1359,29]]},"out":{"adrenal":[[0,0,1],[0,0,1]],"marrow":[[0.06,0.04,1]],"heart":[[0.26,0.13,0.96]],"intestine":[[-0.09,0.19,0.98]],"kidneys":[[-0.5,-0.2,0.84],[0.27,-0.23,0.93]],"liver":[[-0.19,0.32,0.93]],"lungs":[[-0.26,0.18,0.95],[0.12,0.2,0.97]],"muscle":[[-0.27,0.2,-0.94],[0.6,0.25,-0.76]],"pancreas":[[0.47,0.19,0.86]],"spleen":[[-0.36,0.36,0.86]],"thyroid":[[-0.03,-0.04,1]]},"links":[{"p":[[42,1095,-31],[49,1095,-16],[57,1095,-2],[63,1096,14],[68,1098,29],[71,1104,44],[72,1113,57],[71,1126,67],[69,1141,73],[66,1157,76],[61,1173,77],[57,1189,75],[52,1204,72],[47,1219,67],[42,1233,60]],"a":[[30,1095,-33],[39,1098,-31],[36,1089,-32],[45,1101,-32],[36,1101,-32],[45,1083,-35],[48,1104,-33],[45,1095,-31],[54,1092,-33],[33,1092,-32],[30,1101,-34]],"b":[[99,1203,33],[84,1206,46],[42,1200,55],[63,1218,57],[39,1242,60],[42,1224,61],[12,1194,45],[69,1206,55],[57,1197,53],[12,1230,57],[18,1218,59]]},{"p":[[42,1095,-31],[49,1093,-7],[56,1092,18],[61,1093,43],[66,1098,67],[68,1109,90],[68,1126,109],[67,1146,124],[66,1170,133],[64,1195,136],[63,1220,133],[61,1243,122],[59,1261,105],[56,1274,83],[54,1284,60]],"a":[[45,1092,-31],[45,1104,-33],[54,1092,-33],[39,1092,-31],[42,1098,-43],[45,1101,-32],[48,1098,-32],[51,1101,-33],[42,1095,-31],[30,1098,-35],[54,1095,-33],[30,1089,-34],[33,1098,-32],[48,1095,-31],[51,1089,-33],[45,1098,-31],[54,1098,-33],[42,1101,-31]],"b":[[51,1215,-26],[57,1344,35],[48,1296,58],[102,1287,30],[15,1332,-46],[90,1194,-60],[39,1251,-33],[48,1263,63],[81,1278,0],[30,1260,-53],[45,1308,55],[75,1272,56],[96,1224,-16],[66,1296,55],[96,1317,26],[90,1260,47],[39,1191,-46],[99,1269,38]]},{"p":[[-6,1116,-21],[9,1112,-12],[23,1108,-3],[36,1105,8],[49,1103,20],[59,1103,34],[66,1108,49],[69,1120,61],[69,1135,70],[66,1152,74],[62,1169,76],[57,1185,75],[52,1202,72],[47,1218,67],[42,1233,60]],"a":[[-18,1155,-30],[3,1104,-24],[-9,1134,-25],[-15,1125,-25],[9,1119,-28],[-12,1146,-26],[-3,1113,-22],[-12,1161,-28],[-30,1101,-54],[15,1116,-33],[3,1131,-27]],"b":[[87,1242,43],[42,1215,59],[69,1200,54],[27,1266,52],[9,1227,57],[51,1191,49],[18,1218,59],[9,1245,50],[-3,1230,44],[84,1206,46],[36,1239,61]]},{"p":[[-6,1116,-21],[-2,1106,-16],[1,1095,-12],[4,1084,-9],[6,1073,-7],[7,1061,-4],[6,1049,-2],[5,1038,2],[3,1028,8],[1,1019,15],[-2,1011,23],[-5,1003,32],[-8,996,41],[-12,989,50],[-15,981,58]],"a":[[15,1110,-40],[-9,1071,-19],[-12,1098,-20],[3,1092,-24],[6,1071,-23],[6,1125,-27],[-24,1122,-33],[-33,1083,-76],[6,1131,-29],[-21,1095,-24],[-15,1104,-24],[18,1095,-40],[-3,1089,-21],[6,1116,-26],[-15,1134,-29],[-3,1113,-22],[0,1098,-21],[-12,1086,-20],[-9,1080,-21],[-36,1104,-52],[-27,1131,-44],[-3,1107,-23]],"b":[[-45,945,58],[-54,1056,15],[-60,972,58],[-51,1017,35],[-39,909,63],[-51,1071,21],[51,990,49],[-33,996,47],[-60,957,59],[33,1014,24],[27,918,66],[-18,960,75],[0,957,87],[18,933,79],[-3,969,35],[-12,942,72],[-63,1029,13],[-33,1023,37],[12,1002,24],[42,1026,25],[30,951,77],[48,921,53]]},{"p":[[-6,1116,-21],[10,1107,-2],[26,1100,17],[41,1096,38],[54,1097,61],[63,1105,84],[66,1121,104],[67,1141,120],[66,1165,131],[65,1191,135],[63,1216,133],[61,1240,123],[59,1260,105],[57,1274,83],[54,1284,60]],"a":[[-6,1116,-21],[-21,1119,-28],[-6,1101,-20],[9,1158,-35],[-12,1128,-24],[15,1116,-33],[0,1083,-22],[-6,1137,-25],[6,1131,-29]],"b":[[75,1320,41],[36,1272,63],[36,1302,57],[39,1302,20],[27,1245,-57],[90,1311,34],[39,1338,40],[-9,1284,50],[57,1299,56]]},{"p":[[42,1233,60],[34,1227,80],[26,1217,99],[17,1202,113],[10,1183,123],[5,1162,129],[0,1140,131],[-5,1118,131],[-8,1096,127],[-11,1076,118],[-13,1056,107],[-14,1038,94],[-15,1019,82],[-15,1000,69],[-15,981,58]],"a":[[45,1212,58],[69,1212,56],[69,1221,56],[9,1215,58],[63,1200,45],[42,1257,54],[48,1272,18],[48,1233,59],[60,1236,55],[24,1257,55],[42,1224,61],[-6,1215,45],[60,1203,56],[-6,1263,47],[21,1197,52],[90,1239,42]],"b":[[18,957,34],[-9,951,73],[-15,1008,55],[36,945,73],[-27,1041,73],[-42,1080,42],[12,921,76],[27,996,26],[-27,945,64],[-78,1002,52],[-57,921,48],[9,987,48],[-15,978,58],[3,1050,33],[-81,969,43],[-66,1047,17]]},{"p":[[42,1233,60],[25,1218,84],[7,1200,105],[-11,1178,120],[-28,1151,130],[-43,1123,135],[-56,1093,138],[-67,1062,139],[-76,1030,138],[-82,999,134],[-84,967,124],[-83,941,106],[-78,925,78],[-71,920,46],[-63,921,14]],"a":[[42,1197,53],[45,1230,60],[33,1221,62],[3,1230,54],[78,1266,15],[-15,1215,44],[30,1263,53],[21,1257,54],[36,1209,59],[15,1215,58],[66,1272,11],[36,1239,61],[78,1215,53],[0,1206,51]],"b":[[-63,915,12],[-57,945,14],[-69,891,-7],[-66,909,7],[-60,936,15],[-69,903,3],[-57,954,13],[-57,966,12],[-60,927,16],[-69,897,0],[-60,921,16],[-57,972,11],[-57,951,14],[-69,900,1]]},{"p":[[42,1233,60],[38,1232,75],[32,1229,90],[25,1224,102],[15,1217,112],[4,1208,119],[-7,1198,123],[-18,1187,125],[-28,1175,125],[-38,1163,122],[-46,1152,115],[-51,1142,104],[-53,1135,91],[-54,1131,76],[-54,1128,60]],"a":[[18,1218,59],[33,1188,35],[21,1263,53],[24,1242,60],[-6,1257,50],[30,1215,56],[-6,1194,24],[12,1242,54],[60,1236,55],[48,1260,50],[-15,1233,48],[3,1245,34],[72,1266,22],[39,1260,53],[30,1254,57],[54,1227,58],[60,1269,24],[66,1188,47],[51,1200,55]],"b":[[-3,1077,78],[-75,1158,49],[-81,1092,63],[-24,1179,47],[-36,1146,59],[-9,1158,59],[-123,1110,25],[12,1158,60],[-105,1128,42],[-24,1128,66],[-75,1110,60],[-21,1089,75],[-114,1182,21],[-54,1107,68],[-33,1110,69],[-12,1137,66],[-90,1098,56],[0,1170,54],[9,1137,68]]},{"p":[[42,1233,60],[43,1236,64],[45,1239,67],[46,1242,71],[47,1246,73],[48,1250,76],[49,1254,77],[49,1259,78],[50,1264,78],[50,1269,77],[50,1273,75],[51,1277,72],[52,1280,68],[53,1282,64],[54,1284,60]],"a":[[33,1269,51],[78,1218,50],[30,1221,61],[24,1281,48],[78,1251,40],[24,1200,54],[21,1266,52],[24,1215,59],[87,1221,49],[0,1209,52],[75,1260,32],[18,1260,52],[-12,1254,48],[72,1236,48],[48,1260,50],[60,1248,47],[39,1194,51],[66,1206,56],[30,1263,53],[33,1239,62],[12,1248,51],[51,1242,55],[30,1248,59],[54,1215,58],[78,1263,23],[69,1218,49],[63,1194,52],[39,1245,60],[48,1254,53],[33,1278,43],[60,1266,29],[66,1272,11],[66,1221,56],[102,1227,35],[36,1206,58],[63,1233,55],[66,1254,41],[72,1212,55],[81,1230,48],[21,1242,59],[54,1227,58],[60,1200,54],[48,1206,57],[6,1215,57]],"b":[[48,1290,59],[30,1266,-50],[60,1224,-31],[84,1254,52],[39,1272,63],[39,1254,-34],[69,1290,55],[33,1284,61],[51,1266,63],[60,1236,-31],[18,1329,42],[33,1248,-52],[57,1308,54],[42,1218,-26],[75,1275,56],[75,1221,-27],[63,1209,-25],[33,1230,-54],[48,1278,61],[99,1221,-14],[66,1269,60],[87,1290,45],[96,1281,38],[114,1239,6],[111,1281,15],[69,1236,-29],[51,1245,-31],[54,1257,63],[72,1323,41],[48,1302,56],[87,1314,36],[36,1293,59],[93,1251,44],[21,1275,-62],[60,1200,-46],[24,1245,-60],[21,1314,53],[105,1281,27],[93,1269,44],[48,1236,-32],[90,1344,14],[63,1248,61],[48,1182,-65],[102,1305,24]]},{"p":[[42,1233,60],[43,1204,93],[44,1169,118],[46,1128,133],[47,1085,141],[48,1042,143],[49,999,141],[49,956,133],[49,915,118],[49,879,94],[51,853,59],[55,840,18],[65,837,-24],[80,843,-64],[98,852,-103]],"a":[[54,1233,57],[36,1248,59],[39,1227,61],[36,1197,53],[-3,1215,50],[12,1248,51],[90,1203,43],[15,1230,59],[60,1197,53],[24,1242,60]],"b":[[80,879,-105],[95,819,-114],[101,861,-97],[116,894,-66],[47,873,-120],[35,885,-116],[38,852,-128],[59,834,-127],[119,861,-81],[17,891,-112]]},{"p":[[42,1233,60],[42,1230,80],[42,1225,99],[42,1215,117],[43,1199,129],[44,1180,135],[45,1160,136],[47,1140,133],[49,1121,127],[51,1104,117],[52,1089,104],[49,1078,87],[44,1071,70],[36,1066,52],[27,1062,34]],"a":[[15,1218,59],[15,1233,58],[45,1212,58],[48,1272,18],[-9,1230,46],[54,1200,55],[45,1236,59],[72,1218,55],[48,1224,60],[78,1203,51],[90,1209,46],[84,1260,20],[72,1254,40]],"b":[[21,1068,34],[15,1068,37],[18,1062,38],[18,1083,21],[24,1080,23],[33,1056,30],[24,1062,36],[39,1062,24],[24,1071,30],[33,1077,22],[39,1044,22],[12,1074,32],[30,1068,29]]},{"p":[[42,1233,60],[47,1219,67],[52,1204,72],[57,1189,75],[61,1173,76],[65,1157,76],[69,1142,73],[71,1127,67],[72,1114,56],[73,1107,42],[74,1106,26],[75,1110,10],[78,1117,-5],[82,1124,-19],[87,1131,-32]],"a":[[81,1212,49],[45,1239,55],[-9,1203,36],[42,1185,37],[6,1233,54],[42,1197,53],[51,1215,58],[90,1242,40],[63,1227,57],[90,1251,31]],"b":[[96,1158,-43],[60,1164,-50],[93,1128,-29],[75,1131,-38],[84,1152,-44],[81,1182,-56],[63,1119,-41],[66,1176,-51],[51,1134,-38],[87,1101,-28]]},{"p":[[-15,981,58],[-21,978,58],[-26,974,57],[-31,970,53],[-33,965,49],[-35,961,44],[-37,957,39],[-39,953,34],[-41,949,29],[-44,945,24],[-47,941,20],[-51,937,16],[-56,932,14],[-60,927,13],[-63,921,14]],"a":[[-24,960,72],[27,936,69],[-27,987,45],[-12,984,56],[-21,939,65],[48,939,60],[24,984,49],[21,999,27],[-75,969,47],[-9,906,75],[-63,927,35]],"b":[[-63,915,12],[-60,954,13],[-57,966,12],[-57,939,14],[-60,930,16],[-66,909,7],[-69,900,1],[-69,894,-3],[-72,888,-8],[-66,912,8],[-60,939,15]]},{"p":[[-15,981,58],[-15,1004,72],[-15,1027,86],[-15,1049,101],[-14,1073,115],[-14,1097,125],[-13,1123,133],[-12,1150,137],[-10,1177,138],[-5,1203,136],[3,1228,131],[15,1250,120],[28,1266,103],[42,1277,83],[54,1284,60]],"a":[[3,1020,53],[-6,912,76],[-3,987,52],[48,918,52],[-33,942,63],[-18,1071,46],[-57,1017,34],[42,966,73],[57,936,56],[-72,990,50],[-3,1035,52],[30,996,26],[48,951,66],[18,981,49],[-9,924,18],[12,1029,26],[-12,954,77],[-60,1035,17],[-27,1056,67]],"b":[[18,1314,53],[48,1233,-32],[42,1200,-25],[60,1281,59],[111,1212,-7],[42,1275,63],[105,1320,11],[63,1323,45],[33,1320,51],[81,1341,25],[39,1215,-24],[105,1239,29],[63,1296,55],[99,1260,39],[75,1269,56],[51,1221,-29],[24,1284,-52],[60,1182,-71],[84,1326,-56]]},{"p":[[-15,981,58],[-9,965,52],[-3,949,44],[1,934,35],[4,921,23],[7,909,10],[11,897,-3],[16,886,-17],[22,876,-31],[31,868,-44],[42,862,-58],[54,858,-71],[68,856,-82],[82,854,-93],[98,852,-103]],"a":[[3,951,87],[60,939,52],[-27,927,67],[-54,972,61],[51,990,49],[-27,966,68],[48,918,52],[9,1038,46],[42,975,52],[15,912,67],[21,1002,27],[45,966,71],[-21,1008,54],[21,987,48]],"b":[[74,867,-114],[59,885,-112],[50,843,-128],[32,879,-118],[101,813,-111],[68,843,-123],[86,900,-91],[116,900,-65],[119,846,-85],[101,891,-84],[95,873,-98],[119,828,-92],[35,816,-132],[119,870,-75]]},{"p":[[-63,921,14],[-71,922,48],[-77,929,81],[-81,948,110],[-82,977,128],[-81,1010,138],[-79,1045,143],[-78,1079,146],[-77,1114,146],[-77,1149,144],[-76,1183,138],[-75,1216,127],[-73,1245,109],[-71,1269,83],[-69,1287,54]],"a":[[-69,891,-7],[-60,924,16],[-57,948,14],[-57,963,13],[-60,933,16],[-69,903,3],[-63,912,11],[-72,897,-2],[-57,972,11],[-69,903,3],[-66,909,7],[-57,972,11],[-66,906,6]],"b":[[-93,1242,54],[-12,1275,62],[-39,1272,60],[-66,1278,55],[-48,1215,60],[-54,1245,58],[-54,1296,55],[-87,1209,57],[-72,1302,48],[-66,1212,61],[-90,1296,41],[-9,1287,49],[-60,1317,46]]},{"p":[[-63,921,14],[-57,932,13],[-51,943,12],[-44,953,12],[-36,963,13],[-28,972,15],[-20,981,18],[-12,990,22],[-4,999,27],[4,1007,32],[11,1016,36],[18,1027,39],[23,1038,40],[26,1050,38],[27,1062,34]],"a":[[-57,957,13],[-60,918,15],[-66,909,7],[-60,933,16],[-57,945,14],[-72,894,-4],[-57,966,12],[-69,903,3],[-72,897,-2]],"b":[[33,1065,28],[24,1056,36],[39,1053,27],[18,1062,38],[24,1065,34],[48,1056,16],[3,1059,38],[42,1062,21],[42,1071,17]]},{"p":[[18,912,12],[22,928,5],[25,944,0],[27,961,-5],[28,978,-8],[28,996,-10],[29,1013,-11],[30,1031,-12],[32,1048,-12],[36,1065,-13],[42,1082,-14],[51,1096,-16],[63,1109,-19],[75,1121,-25],[87,1131,-32]],"a":[[15,924,15],[21,894,6],[18,942,13],[18,906,11],[18,954,10],[15,915,14],[18,963,9],[24,879,-1],[15,933,15],[24,888,1],[18,954,10],[15,906,11]],"b":[[78,1131,-37],[63,1131,-42],[78,1116,-37],[42,1128,-38],[90,1116,-25],[84,1137,-36],[75,1140,-41],[99,1113,-20],[84,1107,-29],[93,1149,-39],[102,1080,-26],[105,1089,-15]]},{"p":[[-54,1128,60],[-55,1132,78],[-55,1138,94],[-55,1147,110],[-56,1160,122],[-56,1176,131],[-56,1193,135],[-57,1211,136],[-59,1228,133],[-61,1245,127],[-63,1260,118],[-65,1271,104],[-67,1279,88],[-68,1284,71],[-69,1287,54]],"a":[[-27,1161,55],[-45,1125,63],[-12,1098,75],[-30,1143,61],[-33,1176,49],[-102,1185,35],[-111,1125,38],[-63,1110,65],[-54,1164,50],[-78,1077,65],[-111,1089,40],[-72,1143,52],[-21,1110,72],[-54,1212,30],[-96,1164,41],[-60,1149,52],[-99,1101,50],[-33,1092,71],[-84,1131,51],[-36,1119,67],[-21,1152,59],[-12,1170,53],[-54,1104,68],[-15,1131,68],[0,1128,71]],"b":[[-69,1230,61],[-60,1284,56],[-36,1227,57],[-36,1260,61],[-105,1290,33],[-33,1311,51],[-102,1335,4],[-87,1275,50],[-114,1224,38],[-30,1323,42],[-60,1254,60],[-42,1293,57],[-75,1335,29],[-84,1263,55],[-54,1338,28],[-99,1299,34],[-60,1326,39],[-102,1251,43],[-42,1317,48],[-60,1215,62],[-72,1284,53],[-21,1233,-10],[-87,1314,35],[-60,1317,46],[-93,1221,55]]},{"p":[[-54,1128,60],[-42,1110,92],[-27,1086,119],[-10,1056,137],[5,1021,145],[17,984,146],[27,947,141],[33,911,128],[39,880,106],[44,855,76],[49,840,41],[55,834,3],[66,836,-34],[80,843,-69],[98,852,-103]],"a":[[3,1185,44],[-108,1059,25],[-21,1146,61],[-66,1065,62],[-48,1086,67],[-3,1146,64],[-114,1116,37],[-12,1065,75],[-24,1182,46],[-90,1143,46]],"b":[[92,870,-100],[104,897,-77],[86,858,-109],[53,885,-113],[80,822,-121],[59,864,-121],[50,819,-130],[53,843,-127],[26,891,-112],[38,876,-119]]},{"p":[[-54,1128,60],[-49,1127,82],[-40,1125,102],[-25,1122,118],[-5,1118,126],[16,1111,127],[36,1103,122],[52,1095,109],[62,1090,90],[68,1090,68],[71,1094,47],[74,1101,26],[77,1111,6],[82,1121,-13],[87,1131,-32]],"a":[[-87,1152,46],[3,1089,77],[-27,1128,66],[-87,1131,51],[9,1140,67],[-6,1128,70],[-51,1158,52],[-6,1140,69],[-21,1146,61],[-12,1113,73],[21,1110,74],[-63,1059,52],[-15,1098,75],[0,1107,75],[-45,1116,66],[-75,1119,58],[-75,1098,64],[-60,1089,69],[9,1116,74],[-57,1110,66],[-30,1116,69],[-6,1167,55],[-30,1173,50],[-96,1071,51],[-60,1140,55]],"b":[[36,1146,-47],[96,1104,-22],[72,1116,-42],[69,1110,-42],[78,1125,-35],[105,1125,-23],[69,1152,-48],[60,1131,-40],[84,1122,-30],[93,1146,-38],[114,1125,-22],[87,1128,-31],[63,1098,-48],[78,1143,-41],[87,1137,-36],[69,1089,-48],[105,1116,-19],[81,1092,-32],[114,1143,-33],[51,1158,-48],[72,1176,-51],[69,1140,-43],[111,1152,-39],[78,1110,-36],[54,1140,-40]]},{"p":[[54,1284,60],[55,1276,81],[56,1264,100],[56,1248,116],[56,1228,128],[56,1207,135],[56,1184,138],[56,1161,137],[56,1139,132],[56,1118,123],[54,1100,110],[51,1085,93],[45,1074,74],[37,1067,54],[27,1062,34]],"a":[[30,1236,-55],[39,1347,30],[69,1257,60],[117,1203,-19],[66,1275,59],[36,1323,50],[57,1290,58],[96,1254,43],[111,1278,16],[87,1269,49]],"b":[[33,1080,18],[30,1065,31],[21,1080,24],[48,1047,19],[42,1077,8],[18,1065,37],[27,1053,34],[39,1068,22],[36,1050,29],[39,1080,2]]},{"p":[[54,1284,60],[55,1272,82],[56,1258,103],[58,1238,119],[60,1215,129],[62,1191,133],[65,1166,131],[68,1142,122],[69,1123,106],[71,1108,86],[72,1102,62],[74,1103,36],[77,1110,12],[82,1120,-10],[87,1131,-32]],"a":[[60,1299,56],[54,1284,60],[18,1305,55],[99,1311,23],[90,1260,47],[48,1233,-32],[99,1281,35],[33,1278,62],[33,1194,-53],[81,1347,18],[84,1218,-24],[36,1293,59]],"b":[[96,1104,-22],[81,1143,-40],[93,1158,-44],[81,1128,-34],[54,1143,-42],[105,1125,-23],[102,1107,-17],[114,1146,-36],[57,1110,-44],[60,1161,-49],[42,1161,-54],[120,1116,-20]]},{"p":[[54,1284,60],[54,1290,68],[54,1296,77],[52,1304,84],[48,1313,88],[43,1322,88],[36,1330,87],[29,1337,83],[23,1344,78],[16,1350,72],[10,1355,65],[5,1358,57],[0,1360,48],[-5,1360,38],[-9,1359,29]],"a":[[45,1377,1],[60,1335,41],[48,1287,59],[78,1311,44],[90,1248,48],[27,1305,56],[84,1287,48],[15,1317,50],[39,1329,47],[102,1335,3],[93,1320,27],[99,1284,34],[90,1359,-5],[63,1302,54],[69,1323,44]],"b":[[-18,1344,21],[3,1356,28],[-6,1344,23],[-15,1353,27],[3,1365,27],[6,1371,24],[0,1359,28],[-12,1347,26],[-18,1347,25],[12,1362,25],[-18,1371,26],[-9,1359,29],[0,1350,27],[9,1353,25],[-3,1368,28]]},{"p":[[98,852,-103],[88,873,-102],[79,895,-100],[71,916,-94],[64,937,-86],[56,956,-74],[49,974,-61],[42,992,-48],[37,1012,-36],[35,1033,-26],[38,1055,-20],[45,1077,-18],[57,1097,-20],[71,1115,-25],[87,1131,-32]],"a":[[44,840,-129],[44,819,-131],[86,876,-102],[56,867,-120],[134,807,-82],[122,864,-75],[86,855,-112],[128,873,-63],[62,819,-127],[59,843,-126],[71,873,-113]],"b":[[90,1110,-25],[75,1104,-38],[84,1134,-35],[66,1116,-42],[96,1095,-23],[72,1086,-47],[87,1089,-28],[102,1122,-22],[78,1083,-40],[93,1134,-32],[114,1128,-24]]}]},"m":{"at":{"adrenal":[[-46,1257,-29],[39,1273,-50]],"marrow":[[-9,1272,-28]],"heart":[[18,1386,75]],"intestine":[[18,1146,111]],"kidneys":[[-36,1089,23],[15,1083,20]],"liver":[[-78,1266,19]],"lungs":[[-72,1422,65],[60,1431,71]],"muscle":[[-121,938,-140],[98,937,-134]],"pancreas":[[12,1257,28]],"spleen":[[84,1284,-39]],"thyroid":[[-6,1536,47]]},"out":{"adrenal":[[0,0,1],[0,0,1]],"marrow":[[-0.06,0.23,0.97]],"heart":[[0.1,0.53,0.84]],"intestine":[[-0.29,-0.11,0.95]],"kidneys":[[0.03,0.06,1],[-0.13,-0.06,0.99]],"liver":[[-0.21,-0.96,0.19]],"lungs":[[-0.28,0.3,0.91],[0.05,0.37,0.93]],"muscle":[[-0.41,0.06,-0.91],[0.59,0.14,-0.79]],"pancreas":[[0.71,-0.36,0.61]],"spleen":[[-0.64,-0.12,0.76]],"thyroid":[[0,-0.05,1]]},"links":[{"p":[[39,1273,-50],[39,1283,-38],[40,1292,-25],[42,1300,-13],[44,1306,1],[47,1311,15],[49,1314,30],[51,1317,45],[52,1322,60],[51,1329,73],[48,1339,84],[43,1352,90],[35,1365,89],[26,1376,83],[18,1386,75]],"a":[[27,1275,-52],[42,1269,-50],[33,1269,-50],[36,1272,-50],[36,1281,-51],[48,1275,-51],[51,1278,-52],[30,1272,-51],[42,1281,-51],[42,1275,-50],[27,1281,-53]],"b":[[63,1377,74],[39,1356,83],[18,1338,60],[15,1383,78],[33,1347,81],[45,1371,77],[18,1362,84],[-12,1374,75],[30,1377,77],[30,1407,55],[3,1389,73]]},{"p":[[39,1273,-50],[41,1285,-33],[43,1295,-16],[45,1304,2],[49,1310,21],[53,1315,41],[56,1320,60],[59,1328,78],[61,1339,95],[62,1354,109],[62,1372,116],[62,1392,115],[61,1409,104],[61,1421,88],[60,1431,71]],"a":[[42,1278,-50],[51,1278,-52],[45,1266,-51],[36,1275,-50],[39,1281,-51],[48,1278,-51],[39,1278,-50],[51,1281,-53],[27,1269,-53],[27,1278,-53],[30,1278,-51],[45,1263,-53],[48,1263,-54],[45,1284,-52],[39,1272,-50],[51,1269,-52],[45,1281,-51],[27,1272,-52]],"b":[[48,1362,3],[39,1392,82],[75,1446,59],[108,1380,61],[9,1380,-56],[36,1458,51],[69,1407,76],[27,1416,72],[84,1380,82],[78,1392,81],[105,1467,6],[36,1425,70],[114,1425,17],[63,1443,63],[90,1335,90],[87,1440,53],[60,1398,80],[90,1401,70]]},{"p":[[-9,1272,-28],[0,1279,-18],[10,1286,-8],[19,1291,3],[27,1296,14],[35,1300,27],[41,1304,40],[46,1309,53],[49,1317,66],[50,1327,77],[47,1339,86],[42,1352,90],[34,1365,89],[26,1376,83],[18,1386,75]],"a":[[0,1266,-28],[-18,1239,-23],[-18,1293,-35],[-12,1299,-35],[6,1278,-33],[-6,1284,-29],[-15,1311,-37],[-36,1299,-82],[-12,1272,-28],[12,1272,-38],[0,1296,-34]],"b":[[18,1377,79],[45,1389,67],[72,1356,74],[42,1377,74],[-15,1389,66],[39,1368,80],[27,1365,84],[3,1431,46],[-24,1365,68],[27,1341,73],[-6,1353,74]]},{"p":[[-9,1272,-28],[3,1278,-9],[15,1283,9],[25,1286,30],[32,1287,51],[37,1286,73],[39,1281,96],[40,1273,117],[41,1260,135],[40,1241,148],[37,1219,153],[33,1197,151],[28,1177,143],[23,1160,128],[18,1146,111]],"a":[[-12,1284,-29],[3,1284,-32],[15,1233,-31],[6,1260,-27],[6,1254,-24],[-15,1260,-25],[-24,1245,-28],[-36,1293,-82],[15,1287,-45],[-3,1254,-21],[-24,1290,-39],[6,1245,-24],[18,1260,-42],[-6,1263,-24],[-3,1275,-29],[3,1224,-18],[-12,1293,-32],[-12,1221,-17],[12,1275,-38],[-33,1260,-73],[-15,1296,-36],[-15,1227,-18]],"b":[[-18,1167,77],[78,1200,82],[-12,1161,104],[-27,1095,90],[39,1158,109],[-39,1197,28],[-39,1140,100],[54,1140,99],[15,1191,65],[-24,1113,92],[21,1161,106],[54,1089,88],[33,1233,22],[99,1155,59],[90,1194,76],[42,1119,94],[-3,1176,67],[-12,1188,35],[12,1107,103],[9,1254,56],[-24,1263,56],[-30,1122,65]]},{"p":[[-9,1272,-28],[3,1280,-14],[14,1288,1],[25,1294,17],[34,1300,34],[41,1306,52],[47,1314,69],[51,1325,86],[53,1338,101],[55,1355,112],[57,1374,118],[58,1393,116],[59,1410,105],[60,1422,89],[60,1431,71]],"a":[[-9,1293,-31],[-9,1278,-28],[-24,1275,-35],[-3,1257,-22],[-12,1266,-25],[-18,1296,-37],[12,1278,-37],[9,1242,-26],[-3,1248,-21]],"b":[[63,1455,58],[108,1410,46],[27,1467,36],[27,1434,63],[81,1392,79],[15,1416,69],[75,1374,86],[24,1479,14],[45,1458,56]]},{"p":[[18,1386,75],[19,1379,95],[19,1368,112],[20,1353,126],[20,1334,136],[20,1315,143],[20,1295,149],[20,1274,153],[20,1254,156],[20,1233,158],[19,1212,156],[19,1192,152],[18,1174,142],[18,1159,127],[18,1146,111]],"a":[[21,1383,75],[27,1344,79],[39,1374,76],[48,1347,81],[15,1341,72],[-15,1401,49],[12,1356,83],[48,1338,75],[3,1341,58],[24,1395,68],[-24,1347,45],[36,1365,82],[36,1398,58],[-27,1377,61],[33,1389,69],[12,1377,81]],"b":[[36,1164,109],[78,1137,75],[66,1230,50],[12,1164,111],[-9,1098,86],[36,1143,98],[6,1119,115],[-6,1179,64],[9,1224,60],[27,1233,15],[48,1086,88],[-33,1095,95],[18,1245,60],[27,1200,32],[-21,1191,35],[51,1215,56]]},{"p":[[18,1386,75],[17,1368,100],[14,1346,120],[10,1320,136],[5,1292,146],[1,1262,152],[-3,1233,156],[-5,1202,157],[-7,1172,154],[-7,1143,146],[-7,1117,131],[-5,1098,107],[0,1088,79],[7,1084,50],[15,1083,20]],"a":[[18,1401,65],[9,1380,79],[63,1347,78],[-18,1371,73],[0,1362,81],[-36,1392,57],[-3,1350,74],[48,1338,75],[-21,1386,63],[21,1431,42],[12,1413,58],[42,1383,71],[9,1344,74],[9,1434,44]],"b":[[12,1065,19],[21,1122,19],[12,1110,19],[15,1086,21],[15,1101,20],[9,1074,18],[15,1077,20],[12,1053,15],[21,1134,20],[15,1116,20],[15,1080,20],[9,1053,15],[12,1098,21],[21,1128,20]]},{"p":[[18,1386,75],[16,1380,93],[13,1371,110],[9,1357,123],[4,1340,130],[-1,1322,133],[-6,1303,131],[-10,1286,124],[-15,1272,112],[-20,1265,95],[-28,1263,77],[-38,1264,61],[-50,1265,46],[-63,1266,32],[-78,1266,19]],"a":[[-6,1344,60],[9,1368,83],[-27,1395,58],[-3,1407,60],[0,1401,65],[-12,1383,71],[6,1395,70],[36,1389,68],[-30,1416,44],[51,1398,57],[24,1413,54],[42,1365,79],[-36,1377,60],[-3,1362,80],[39,1344,81],[18,1347,80],[3,1344,70],[15,1359,84],[30,1380,75]],"b":[[-84,1287,84],[-93,1257,19],[-138,1254,25],[-126,1269,54],[-120,1314,47],[-81,1245,0],[-9,1323,75],[-66,1272,92],[-57,1311,79],[-84,1233,-15],[-105,1332,54],[-12,1314,84],[-105,1257,67],[-6,1305,93],[-90,1314,73],[-108,1281,72],[-24,1266,101],[-102,1305,69],[-18,1293,95]]},{"p":[[18,1386,75],[21,1389,78],[24,1393,81],[26,1396,84],[29,1400,86],[33,1403,89],[36,1407,90],[40,1411,91],[43,1415,91],[47,1418,89],[50,1421,86],[53,1424,83],[55,1426,79],[58,1429,75],[60,1431,71]],"a":[[15,1380,79],[60,1401,41],[3,1380,79],[6,1371,82],[18,1401,65],[3,1395,69],[9,1425,48],[63,1377,74],[-21,1383,65],[42,1386,69],[45,1410,35],[-3,1395,67],[-30,1389,59],[54,1392,65],[33,1386,71],[60,1368,80],[15,1389,73],[12,1371,83],[3,1341,58],[42,1392,64],[-6,1404,59],[21,1395,69],[15,1416,55],[27,1395,67],[18,1407,55],[48,1401,54],[63,1389,64],[69,1389,52],[-9,1380,74],[9,1398,67],[30,1353,83],[9,1392,71],[42,1353,82],[51,1362,81],[54,1368,81],[42,1371,76],[36,1380,73],[33,1359,83],[33,1398,61],[6,1410,59],[48,1383,73],[30,1431,17],[30,1374,79],[9,1416,56]],"b":[[36,1356,1],[18,1407,73],[69,1446,62],[9,1392,-45],[99,1431,46],[45,1401,79],[21,1440,59],[33,1434,64],[57,1377,87],[60,1404,78],[33,1413,74],[45,1497,20],[84,1368,87],[81,1419,68],[21,1383,-19],[30,1413,59],[60,1479,37],[72,1455,54],[60,1455,58],[48,1488,26],[27,1479,22],[45,1476,37],[90,1407,68],[78,1392,81],[27,1347,-12],[75,1488,21],[78,1410,74],[87,1443,51],[33,1473,33],[42,1425,71],[24,1458,48],[72,1479,32],[84,1458,44],[18,1452,52],[6,1419,65],[36,1368,-7],[27,1338,-23],[69,1419,72],[66,1467,48],[111,1431,20],[9,1437,57],[45,1410,76],[54,1359,10],[9,1410,71]]},{"p":[[18,1386,75],[29,1345,104],[38,1301,126],[45,1253,140],[50,1202,148],[53,1152,150],[54,1101,149],[55,1051,142],[56,1002,128],[58,959,101],[61,929,61],[66,915,12],[74,914,-38],[85,923,-86],[98,937,-134]],"a":[[12,1353,82],[27,1404,60],[-12,1356,73],[9,1398,67],[33,1365,83],[-27,1377,61],[9,1386,75],[69,1359,77],[-12,1398,59],[12,1422,51]],"b":[[92,952,-134],[116,928,-119],[98,985,-116],[80,901,-144],[56,967,-147],[71,985,-135],[95,934,-136],[110,952,-117],[35,913,-154],[35,982,-147]]},{"p":[[18,1386,75],[20,1383,91],[22,1377,107],[25,1367,120],[28,1353,129],[30,1336,132],[32,1320,130],[33,1304,124],[34,1291,115],[33,1279,103],[32,1269,89],[30,1262,74],[26,1257,58],[20,1256,43],[12,1257,28]],"a":[[-12,1401,54],[24,1374,81],[-6,1362,79],[27,1392,70],[-12,1416,49],[36,1371,79],[48,1374,78],[-30,1347,48],[9,1407,61],[21,1350,82],[18,1422,49],[66,1353,79],[54,1389,69]],"b":[[3,1275,35],[3,1278,28],[3,1254,38],[-3,1272,38],[0,1266,42],[9,1263,35],[18,1278,23],[24,1281,15],[0,1257,42],[27,1266,20],[21,1269,25],[9,1257,31],[30,1278,16]]},{"p":[[18,1386,75],[26,1377,83],[34,1366,90],[41,1354,91],[47,1341,86],[51,1331,77],[53,1323,64],[55,1318,51],[56,1315,36],[57,1311,22],[60,1308,8],[64,1303,-5],[70,1297,-17],[77,1290,-28],[84,1284,-39]],"a":[[21,1365,84],[60,1350,80],[-33,1389,59],[15,1416,55],[-18,1392,59],[72,1380,58],[42,1395,61],[75,1359,67],[48,1347,81],[3,1359,82]],"b":[[99,1281,-26],[60,1308,-58],[69,1284,-52],[120,1284,-1],[84,1323,-53],[87,1290,-36],[72,1305,-53],[96,1257,-34],[54,1272,-56],[120,1269,2]]},{"p":[[18,1146,111],[16,1136,116],[13,1126,120],[10,1115,121],[6,1104,118],[2,1095,112],[-2,1088,104],[-5,1083,95],[-6,1080,84],[-6,1078,72],[-5,1078,61],[-2,1079,50],[2,1080,39],[8,1082,30],[15,1083,20]],"a":[[0,1206,36],[12,1119,110],[39,1194,35],[39,1104,93],[3,1155,106],[-9,1110,109],[9,1176,73],[54,1056,65],[0,1038,77],[48,1083,88],[84,1164,79]],"b":[[15,1083,20],[12,1065,19],[12,1110,19],[15,1095,21],[15,1050,12],[21,1122,19],[12,1056,16],[9,1074,18],[18,1134,20],[9,1056,16],[9,1077,19]]},{"p":[[18,1146,111],[26,1161,128],[35,1179,141],[45,1200,149],[52,1222,153],[57,1246,154],[60,1270,153],[61,1294,151],[62,1318,149],[62,1342,145],[62,1365,138],[62,1386,127],[61,1405,111],[61,1419,92],[60,1431,71]],"a":[[108,1215,69],[27,1251,40],[21,1224,55],[57,1101,84],[63,1128,85],[0,1125,117],[24,1179,93],[57,1143,88],[87,1227,38],[-30,1158,74],[21,1107,104],[45,1143,103],[6,1239,61],[75,1215,30],[81,1149,81],[42,1188,29],[6,1215,36],[-48,1215,26],[42,1212,56]],"b":[[114,1341,68],[36,1419,72],[9,1443,54],[30,1383,83],[96,1350,86],[39,1437,64],[48,1407,77],[69,1473,40],[72,1431,67],[90,1434,53],[30,1449,57],[57,1380,86],[54,1344,-46],[48,1497,19],[93,1419,59],[18,1422,66],[63,1449,60],[72,1458,52],[84,1476,29]]},{"p":[[18,1146,111],[25,1116,125],[31,1084,134],[37,1050,137],[42,1016,134],[48,984,126],[52,953,111],[56,928,89],[60,912,59],[62,903,26],[65,901,-8],[70,904,-41],[77,912,-74],[86,923,-105],[98,937,-134]],"a":[[24,1080,97],[66,1116,42],[60,1134,82],[-30,1122,65],[-3,1209,34],[51,1176,94],[0,1053,96],[51,1080,88],[54,1221,53],[-3,1110,112],[54,1131,100],[69,1182,84],[-15,1134,117],[72,1158,91]],"b":[[74,913,-148],[59,943,-151],[98,964,-125],[32,940,-155],[143,928,-80],[50,904,-152],[116,961,-107],[86,961,-135],[101,943,-129],[44,922,-155],[65,985,-140],[62,961,-147],[80,928,-145],[95,928,-136]]},{"p":[[15,1083,20],[5,1084,53],[-6,1088,85],[-19,1100,115],[-34,1121,136],[-49,1149,148],[-61,1181,153],[-69,1214,154],[-74,1248,154],[-76,1282,151],[-77,1316,145],[-77,1349,134],[-76,1378,117],[-74,1402,92],[-72,1422,65]],"a":[[9,1062,17],[9,1053,15],[12,1083,21],[15,1107,20],[12,1092,21],[9,1074,18],[15,1116,20],[18,1125,20],[15,1068,19],[21,1134,20],[15,1050,12],[15,1089,21],[15,1113,20]],"b":[[-93,1341,83],[-18,1476,-16],[-51,1419,70],[-42,1455,50],[-12,1410,68],[-69,1440,58],[-75,1386,77],[-66,1407,70],[-60,1374,82],[-48,1440,59],[-90,1470,21],[-90,1377,75],[-105,1428,39]]},{"p":[[15,1083,20],[9,1095,21],[4,1107,22],[2,1120,22],[1,1133,23],[2,1146,23],[4,1159,24],[7,1171,26],[12,1183,28],[16,1195,31],[20,1207,34],[22,1220,35],[21,1233,34],[17,1245,32],[12,1257,28]],"a":[[18,1107,19],[15,1074,20],[15,1083,20],[12,1092,21],[18,1128,20],[12,1053,15],[18,1116,20],[15,1062,17],[12,1101,20]],"b":[[18,1257,21],[3,1269,40],[24,1263,20],[30,1257,9],[36,1263,3],[-6,1266,40],[-9,1257,39],[12,1260,30],[30,1269,19]]},{"p":[[15,1083,20],[9,1099,20],[4,1115,19],[2,1132,17],[3,1149,15],[6,1165,13],[12,1181,9],[20,1195,5],[29,1209,0],[39,1222,-4],[49,1234,-9],[59,1247,-15],[68,1259,-22],[76,1272,-31],[84,1284,-39]],"a":[[15,1098,20],[9,1068,18],[15,1107,20],[15,1080,20],[15,1059,16],[15,1047,10],[15,1119,20],[12,1089,21],[9,1053,15],[21,1128,20],[21,1128,20],[21,1122,19]],"b":[[87,1248,-49],[66,1296,-55],[84,1311,-50],[60,1287,-53],[39,1287,-47],[78,1275,-43],[93,1269,-36],[111,1251,-18],[90,1257,-36],[78,1257,-53],[114,1269,-2],[99,1260,-31]]},{"p":[[-78,1266,19],[-63,1266,35],[-50,1266,52],[-39,1266,71],[-33,1268,91],[-31,1275,111],[-34,1291,125],[-38,1310,133],[-42,1331,136],[-47,1352,134],[-52,1372,128],[-58,1390,118],[-64,1404,103],[-69,1414,85],[-72,1422,65]],"a":[[-36,1305,83],[-6,1323,76],[-111,1302,62],[-84,1248,5],[-123,1290,52],[-63,1269,94],[-15,1293,96],[-123,1326,31],[-48,1323,71],[-12,1311,87],[-48,1275,95],[-75,1278,89],[-81,1260,17],[-69,1296,84],[-117,1266,65],[-99,1293,76],[-108,1221,1],[-90,1329,66],[-39,1347,37],[-141,1284,7],[-90,1230,-12],[-63,1314,78],[-6,1266,102],[-84,1308,77],[-21,1263,102]],"b":[[-72,1398,72],[-63,1449,54],[-102,1413,47],[-117,1410,24],[-39,1362,85],[-39,1398,74],[-33,1425,67],[-93,1395,67],[-78,1365,82],[-105,1377,64],[-72,1383,79],[-63,1422,68],[-45,1428,67],[-108,1392,53],[-45,1449,55],[-63,1341,90],[-66,1359,85],[-96,1446,33],[-33,1350,-16],[-75,1320,-72],[-126,1329,-42],[-57,1491,14],[-66,1371,82],[-54,1374,83],[-54,1479,24]]},{"p":[[-78,1266,19],[-68,1243,10],[-60,1218,0],[-56,1194,-11],[-59,1170,-24],[-65,1148,-39],[-73,1127,-55],[-80,1107,-72],[-85,1086,-88],[-89,1063,-104],[-92,1039,-117],[-95,1014,-127],[-101,988,-133],[-110,963,-138],[-121,938,-140]],"a":[[-123,1302,47],[-69,1242,-12],[-126,1248,53],[-57,1284,90],[-39,1293,89],[-57,1257,-3],[-42,1266,97],[-87,1293,81],[-102,1326,61],[-81,1254,10]],"b":[[-103,953,-145],[-142,956,-124],[-109,935,-145],[-118,986,-131],[-88,905,-146],[-118,965,-137],[-148,983,-106],[-169,941,-101],[-136,926,-132],[-160,953,-108]]},{"p":[[-78,1266,19],[-67,1261,14],[-56,1257,9],[-44,1254,4],[-31,1252,0],[-19,1252,-3],[-6,1252,-6],[7,1252,-8],[20,1253,-10],[33,1255,-13],[45,1259,-16],[56,1264,-20],[66,1270,-26],[75,1277,-33],[84,1284,-39]],"a":[[-105,1344,45],[-75,1284,88],[-105,1323,60],[-21,1305,87],[-84,1317,74],[-90,1230,-12],[-69,1242,-12],[-90,1287,81],[-48,1287,91],[-114,1215,4],[-9,1284,100],[-27,1272,99],[-63,1275,93],[-57,1338,60],[-90,1308,75],[-105,1296,70],[-114,1242,64],[-60,1311,78],[-78,1251,4],[-69,1299,84],[-108,1263,70],[-120,1275,61],[-87,1260,20],[12,1290,100],[-63,1254,-3]],"b":[[30,1299,-53],[102,1317,-34],[72,1281,-49],[75,1311,-54],[63,1287,-54],[78,1293,-44],[84,1278,-42],[60,1293,-57],[87,1260,-38],[51,1278,-47],[114,1290,-3],[90,1299,-35],[87,1287,-35],[84,1296,-40],[102,1266,-25],[78,1299,-47],[72,1323,-58],[93,1284,-30],[102,1305,-25],[66,1293,-54],[69,1332,-57],[114,1281,-4],[93,1311,-41],[51,1296,-61],[54,1284,-48]]},{"p":[[60,1431,71],[57,1423,88],[54,1413,105],[50,1399,118],[45,1382,127],[41,1364,132],[38,1345,133],[36,1325,130],[35,1307,123],[34,1291,112],[33,1278,98],[31,1267,82],[27,1260,64],[20,1257,46],[12,1257,28]],"a":[[18,1425,65],[99,1395,66],[27,1485,16],[57,1437,68],[51,1362,4],[54,1461,54],[75,1413,73],[81,1467,39],[27,1440,60],[69,1479,35]],"b":[[24,1254,11],[6,1269,39],[24,1263,20],[12,1260,30],[39,1275,10],[18,1257,21],[18,1272,28],[36,1269,13],[30,1269,19],[-9,1254,43]]},{"p":[[60,1431,71],[61,1422,88],[61,1411,104],[62,1395,115],[62,1376,118],[62,1358,112],[62,1344,99],[61,1333,82],[61,1326,64],[60,1321,46],[61,1315,27],[64,1309,9],[69,1301,-8],[76,1293,-24],[84,1284,-39]],"a":[[51,1362,4],[87,1419,65],[111,1395,48],[9,1443,54],[42,1503,17],[78,1374,85],[102,1431,39],[66,1410,75],[36,1434,65],[93,1455,36],[87,1386,78],[87,1401,73]],"b":[[99,1263,-29],[57,1290,-54],[78,1278,-45],[84,1287,-39],[84,1314,-51],[54,1311,-59],[42,1302,-58],[111,1290,-6],[96,1326,-45],[105,1254,-22],[84,1329,-52],[120,1278,-1]]},{"p":[[60,1431,71],[60,1439,78],[59,1448,84],[57,1457,88],[52,1466,91],[46,1475,91],[39,1483,91],[32,1491,89],[25,1498,86],[18,1506,83],[12,1512,78],[6,1519,72],[1,1525,64],[-3,1531,56],[-6,1536,47]],"a":[[36,1386,83],[36,1470,39],[66,1476,39],[75,1512,-12],[48,1518,-1],[78,1455,51],[72,1425,70],[102,1407,57],[99,1461,21],[78,1491,15],[48,1422,73],[18,1398,77],[84,1479,26],[87,1506,-17],[81,1404,76]],"b":[[-18,1548,44],[-3,1524,45],[6,1545,44],[12,1533,44],[-12,1521,43],[-15,1539,47],[-12,1518,38],[6,1554,37],[3,1524,44],[-9,1527,46],[-6,1539,47],[3,1536,47],[3,1548,45],[0,1527,45],[-15,1533,47]]},{"p":[[98,937,-134],[87,963,-133],[79,989,-131],[74,1016,-126],[71,1043,-119],[69,1068,-108],[66,1092,-94],[63,1114,-78],[59,1136,-61],[54,1159,-46],[51,1183,-33],[53,1210,-25],[60,1236,-25],[71,1261,-31],[84,1284,-39]],"a":[[41,955,-153],[41,979,-146],[131,904,-103],[32,937,-155],[59,946,-151],[86,907,-142],[83,985,-129],[56,904,-151],[83,937,-141],[119,964,-101],[95,970,-125]],"b":[[81,1287,-41],[99,1257,-30],[93,1269,-36],[69,1308,-55],[105,1245,-22],[72,1272,-46],[84,1257,-39],[117,1269,1],[90,1278,-39],[102,1284,-20],[75,1323,-57]]}]}},"cells":{"side":214.087,"tile":640,"patch":[212.956,212.956,214.087],"reach":13,"pts":[6.34,209.72,60.61,197.9,4.32,197.13,63.67,188.6,33.54,188.82,2.61,183.94,22.88,183.8,61.88,182.17,8.42,175.94,39.47,173.89,66.61,170.49,62,170.54,56.31,168.61,20.36,159.31,2.88,159.04,60.47,159.23,51.49,157.28,8.81,155.58,22.9,149.65,12.82,148.85,33.94,147.13,11.32,144.25,68.64,142.17,22.32,141.69,56.64,139.78,47.03,136.98,29.04,135.22,21.56,131.96,40.84,131.26,35.03,130.49,7.97,129.56,65.18,126.36,39.03,125.33,55.4,123.48,61.69,123.49,41.97,120.5,13.14,115.06,54.14,115.81,19.74,112.29,46.52,110.09,0.26,100.14,21.05,93.87,26.62,92.6,24.5,85.71,4.66,69.67,25.03,66.96,29.07,60.83,26.32,39.36,24.52,30.93,34.87,28.28,20.8,24.86,51.41,20.21,34.19,20.07,35.4,11.72,45.37,9.74,13.87,7.25,71.11,5.28,135.01,213.26,150.35,213.23,116.07,204.21,114.72,191.26,84.34,186.82,91.59,184.06,109.5,182.86,149.22,181.14,131.31,176.69,158.68,171.2,120.49,168.71,133.14,165.83,85.1,158.99,165.29,153.88,141.38,153.85,138.98,148.68,152.27,147.09,179.28,146.78,145.35,145.58,155.74,139.92,134.86,133.43,149.03,114.66,175.94,91.31,144.3,90.97,128.74,75.82,177.62,66.83,160.59,64.28,138.97,57.61,171.61,54.04,121.1,38.77,96.69,34.34,97.25,22.84,163.31,21.69,123.52,20.76,173.98,17.63,85.08,16.62,118.05,16.57,91.75,15.32,155.66,12.59,80.99,6.4,87.54,1.72,174.65,0.73,201.24,190.65,202.33,157.8,190.52,141.29,213.48,140.57,208.83,131.63,192.1,121.08,208.89,98.27,196.45,77.57,202.48,67.56,212.65,63.1,210.51,53.53],"links":[31,34,2.257,10,11,2.307,19,21,2.421,32,35,2.827,71,72,2.852,41,42,2.854,28,29,2.932,11,12,3.004,28,32,3.098,33,34,3.15,29,32,3.265,3,7,3.339,92,94,3.397,14,17,3.429,90,93,3.447,73,75,3.542,72,75,3.545,48,50,3.558,36,38,3.579,42,43,3.604,45,46,3.672,26,29,3.816,61,62,3.881,33,37,3.885,17,19,3.916,73,76,3.981,18,23,3.992,96,97,4.024,26,27,4.081,49,52,4.121,25,28,4.217,52,53,4.22,47,48,4.31,41,43,4.429,71,75,4.591,15,16,4.594,88,94,4.661,23,26,4.664,37,39,4.762,23,27,4.882,1,3,4.896,108,109,4.904,60,63,4.943,5,8,4.948,56,96,4.972,13,18,4.993,24,25,4.999,102,103,5.036,18,19,5.057,53,54,5.083,12,15,5.133,48,49,5.343,34,37,5.46,92,96,5.503,65,68,5.505,107,108,5.552,21,23,5.645,18,20,5.663,35,39,5.681,11,15,5.709,89,91,5.712,87,88,5.758,7,11,5.813,106,107,5.84,4,6,5.893,89,95,5.942,19,23,5.949,51,54,6.043,13,17,6.069,75,76,6.083,22,24,6.12,12,16,6.159,74,101,6.256,7,10,6.304,0,2,6.374,20,23,6.417,20,26,6.437,13,19,6.445,10,15,6.461,67,68,6.487,59,60,6.511,35,37,6.525,71,73,6.591,2,5,6.65,65,67,6.721,64,66,6.858,33,35,6.876,27,30,6.9,47,49,7.002,82,85,7.063,50,52,7.111,94,96,7.113,94,97,7.118,28,35,7.235,68,71,7.268,70,73,7.341,48,52,7.371,83,85,7.521,21,30,7.534,88,92,7.55,57,58,7.671,27,29,7.682,30,36,7.698,17,21,7.708,7,12,7.709,70,74,7.842,72,77,7.898,25,33,7.943,24,31,7.956,75,77,8.026,4,9,8.03,31,33,8.055,52,54,8.072,22,31,8.09,21,27,8.092,24,33,8.175,6,8,8.227,107,109,8.241,28,33,8.251,20,25,8.281,70,76,8.46,91,98,8.46,51,52,8.609,82,83,8.61,20,28,8.653,20,29,8.665,9,12,8.826,8,14,8.893,63,67,8.956,62,63,8.974,86,90,9.087,16,24,9.119,49,51,9.2,64,65,9.228,38,41,9.23,66,70,9.273,43,45,9.38,27,36,9.439,15,22,9.459,50,55,9.462,6,9,9.661,36,40,9.856,27,38,9.876,103,104,9.886,15,24,9.911,91,95,10.06,101,104,10.136,16,20,10.137,100,101,10.147,56,92,10.22,5,6,10.222,8,13,10.234,9,16,10.255,100,102,10.26,44,45,10.277,13,20,10.297,101,103,10.348,3,61,10.372,16,25,10.388,8,17,10.414,81,84,10.446,57,59,10.496,68,72,10.522,46,47,10.823,82,106,10.839,80,81,10.859,88,93,10.859,40,41,10.86,10,69,10.887,38,42,10.898,53,55,10.995,60,65,11.041,50,53,11.116,64,68,11.133,76,77,11.188,95,98,11.194,83,84,11.316,63,65,11.336,2,6,11.427,101,102,11.483,14,21,11.599,87,92,11.619,32,38,11.642,7,61,11.671,77,78,11.759,22,69,11.768,35,38,11.849,29,38,11.887,7,9,11.989,9,13,12.02,10,61,12.053,38,40,12.075,105,106,12.076,78,80,12.079,66,71,12.25,79,82,12.272,6,13,12.311,15,69,12.318,79,106,12.346,51,56,12.36,74,76,12.362,86,87,12.406,82,107,12.44,56,97,12.548,66,73,12.56,43,44,12.758,86,93,12.915,62,69,12.951,74,100,12.958,84,86,12.98]},"small":{"heart":{"nodes":[["ACTN2","Alpha-actinin, ties the thin threads together. On the disc the thin threads hang from.","PubMed 19932097",-1070,75.2,214.5,1,"disc"],["MYOZ2","Calsarcin. On the disc the thin threads hang from.","PubMed 11114196",-1130,-115.3,209.4,1,"disc"],["LDB3","Also called ZASP. On the disc the thin threads hang from.","PubMed 10427098",-1130,158,225.3,1,"disc"],["TCAP","Telethonin, the clasp on titin's end. On the disc the thin threads hang from.","PubMed 9817758",-1070,-31,242.9,1,"disc"],["MYPN","Myopalladin. On the disc the thin threads hang from.","PubMed 11309420",-1070,250.9,223.9,1,"disc"],["FLNC","Filamin C. On the disc the thin threads hang from.","PubMed 11038172",-1070,-209.8,192.4,1,"disc"],["VCL","Vinculin, ties the threads to the cell's skin. At the disc's rim, where rod is tied to rod.","PubMed 9415431",-1070,430,103.2,1,"rim"],["DES","Desmin, holds rod to rod. At the disc's rim, where rod is tied to rod.","PubMed 24200904",-1070,529.9,6.6,1,"rim"],["TTN","Titin, the spring: it runs from the disc to the middle line. Between the disc and the thick threads.","PubMed 9817758",-880,-17.5,250.8,1,"spring"],["ANKRD1","Sits on titin's spring. Between the disc and the thick threads.","PubMed 19525294",-923.6,330,267.9,1,"spring"],["ACTC1","Actin, what the thin threads are made of. On the thin threads.","PubMed 16288873",-590,198.1,60.9,1,"thin"],["TPM1","Tropomyosin, covers the thin thread at rest. On the thin threads.","PubMed 8205619",-731.1,-106.4,78.5,1,"thin"],["TNNT2","Troponin T, holds the switch on the thread. On the thin threads.","PubMed 12186860",-590,17.2,67.2,1,"thin"],["TNNI3","Troponin I, keeps it off. On the thin threads.","PubMed 25771144",-590,-95.3,141.6,1,"thin"],["TNNC1","Troponin C, feels the calcium. On the thin threads.","PubMed 10850966",-716.1,62.5,103.8,1,"thin"],["MYH7","Myosin, the motor itself. On the thick threads.","PubMed 19336582",-245.8,-327.7,173.8,0,"thick"],["MYL2","A light chain on the motor's neck. On the thick threads.","PubMed 25771144",-230,54.3,131.4,0,"thick"],["MYBPC3","Holds the motors in check. On the thick threads.","PubMed 10024460",-420,-96.8,145.9,0,"thick"],["MYOM1","Myomesin, ties the thick threads. On the middle line, where the thick threads are held.","PubMed 6537951",-40,89.3,165.9,0,"mid"],["MYOM2","Myomesin 2, ties the thick threads. On the middle line, where the thick threads are held.","UniProt P54296",-40,-202.8,117.4,0,"mid"],["OBSCN","Obscurin, round the rod. On the middle line, where the thick threads are held.","PubMed 12527750",-40,215.7,159.1,0,"mid"],["TRIM63","Marks worn parts to be taken away. On the middle line, where the thick threads are held.","PubMed 22821932",-40,-34.3,196.3,0,"mid"]],"links":[[0,1,3],[0,8,3],[3,8,3],[8,20,3],[8,21,3],[1,5,2],[3,21,2],[5,21,2],[7,21,2],[10,21,2],[13,21,2],[16,21,2],[17,21,2],[0,2,1],[0,4,1],[0,6,1],[1,2,1],[1,3,1],[4,8,1],[4,9,1],[6,10,1],[8,9,1],[8,17,1],[8,18,1],[8,19,1],[11,12,1],[12,13,1],[12,14,1],[13,14,1]]},"arm":{"nodes":[["ACTN2","Alpha-actinin, ties the thin threads together. On the disc the thin threads hang from.","PubMed 19932097",-1270,6.3,104.1,1,"disc"],["ACTN3","Alpha-actinin of the fast fibres. On the disc the thin threads hang from.","PubMed 19932097",-1330,-44.5,56.9,1,"disc"],["MYOZ1","Calsarcin 2. On the disc the thin threads hang from.","PubMed 11114196",-1270,-93.8,104.1,1,"disc"],["MYOZ2","Calsarcin 1. On the disc the thin threads hang from.","PubMed 11114196",-1270,119,71,1,"disc"],["MYOT","Myotilin. On the disc the thin threads hang from.","PubMed 10958653",-1318.3,-363.7,51.6,1,"disc"],["LDB3","Also called ZASP. On the disc the thin threads hang from.","PubMed 10427098",-1330,65.2,96.9,1,"disc"],["TCAP","Telethonin, the clasp on titin's end. On the disc the thin threads hang from.","PubMed 9817758",-1270,-182.3,68.5,1,"disc"],["MYPN","Myopalladin. On the disc the thin threads hang from.","PubMed 11309420",-1330,-136.3,54.9,1,"disc"],["FLNC","Filamin C. On the disc the thin threads hang from.","PubMed 11038172",-1270,-263.7,58.8,1,"disc"],["CAPZA2","Caps the thin threads' ends. On the disc the thin threads hang from.","UniProt P47755",-1270,253.8,61.2,1,"disc"],["CAPZB","Caps the thin threads' ends. On the disc the thin threads hang from.","UniProt P47756",-1330,322.3,73.7,1,"disc"],["DES","Desmin, holds rod to rod. At the disc's rim, where rod is tied to rod.","PubMed 24200904",-1270,440,12.3,1,"rim"],["TTN","Titin, the spring: it runs from the disc to the middle line. Between the disc and the thick threads.","PubMed 9817758",-1000,-196.3,67,1,"spring"],["CAPN3","A cutter that rests on titin. Between the disc and the thick threads.","PubMed 18310072",-1178.9,0.6,168.6,1,"spring"],["NEB","Nebulin, as long as the thin thread. On the thin threads.","PubMed 9501083",-884.2,-36.8,145.2,1,"thin"],["ACTA1","Actin, what the thin threads are made of. On the thin threads.","PubMed 15198992",-640,-184.6,106.5,1,"thin"],["TPM1","Tropomyosin. On the thin threads.","PubMed 8205619",-753.1,-333.4,132.5,1,"thin"],["TPM2","Tropomyosin. On the thin threads.","PubMed 7606936",-874.8,-317.5,165.7,1,"thin"],["TPM3","Tropomyosin of the slow fibres. On the thin threads.","PubMed 3018581",-640,-360,88.2,1,"thin"],["TNNT1","Troponin T of the slow fibres. On the thin threads.","PubMed 18032382",-640,-269.7,115.8,1,"thin"],["TNNT3","Troponin T of the fast fibres. On the thin threads.","PubMed 17194691",-749,14,50.7,1,"thin"],["TNNI1","Troponin I of the slow fibres. On the thin threads.","UniProt P19237",-764.2,-212.5,120.4,1,"thin"],["TNNI2","Troponin I of the fast fibres. On the thin threads.","PubMed 17194691",-640,-53.5,149.4,1,"thin"],["TNNC1","Troponin C of the slow fibres. On the thin threads.","PubMed 10850966",-755.1,-121.3,142.5,1,"thin"],["TNNC2","Troponin C of the fast fibres. On the thin threads.","PubMed 17194691",-640,79.5,133.5,1,"thin"],["MYH2","Myosin, the motor of a fast fibre. On the thick threads.","PubMed 19336582",-240,-340,72.2,0,"thick"],["MYH7","Myosin, the motor of a slow fibre. On the thick threads.","PubMed 19336582",-371.1,-228.3,173.5,0,"thick"],["MYL1","A light chain on the motor's neck. On the thick threads.","PubMed 8145163",-521.5,-279.1,82.6,0,"thick"],["MYL2","A light chain on the motor's neck. On the thick threads.","PubMed 25771144",-240,-134.5,167.3,0,"thick"],["MYBPC1","Holds the motors in check. On the thick threads.","PubMed 1429890",-560,-126.4,130.6,0,"thick"],["MYOM1","Myomesin, ties the thick threads. On the middle line, where the thick threads are held.","PubMed 6537951",-40,94.3,115.3,0,"mid"],["MYOM2","Myomesin 2, ties the thick threads. On the middle line, where the thick threads are held.","UniProt P54296",-40,-37.6,56.5,0,"mid"],["OBSCN","Obscurin, round the rod. On the middle line, where the thick threads are held.","PubMed 12527750",-40,-340,147.3,0,"mid"],["TRIM63","Marks worn parts to be taken away. On the middle line, where the thick threads are held.","PubMed 22821932",-40,-165.3,129.5,0,"mid"]],"links":[[0,2,3],[0,3,3],[0,12,3],[2,6,3],[2,8,3],[4,8,3],[6,12,3],[12,32,3],[12,33,3],[16,19,3],[0,1,2],[2,33,2],[3,8,2],[6,33,2],[8,13,2],[8,33,2],[11,33,2],[12,13,2],[12,14,2],[12,15,2],[12,29,2],[14,33,2],[15,18,2],[15,21,2],[15,33,2],[19,21,2],[19,22,2],[19,33,2],[20,22,2],[22,33,2],[25,32,2],[28,33,2],[0,5,1],[0,7,1],[1,7,1],[2,5,1],[3,5,1],[3,6,1],[7,12,1],[7,14,1],[9,10,1],[11,14,1],[12,30,1],[12,31,1],[15,16,1],[15,27,1],[16,17,1],[18,19,1],[19,23,1],[21,23,1],[22,23,1],[22,24,1]]},"gate":{"nodes":[["KPNB1","Importin beta, the carrier inwards. On its way: it carries cargo to the gate and through it.","PubMed 27999437",-16.5,74,46.3,0,"cargo"],["KPNA1","Importin alpha, holds the cargo. On its way: it carries cargo to the gate and through it.","PubMed 27999437",40.7,93.4,49.6,0,"cargo"],["KPNA2","Importin alpha, holds the cargo. On its way: it carries cargo to the gate and through it.","PubMed 27999437",27.4,74,27,0,"cargo"],["KPNA3","Importin alpha, holds the cargo. On its way: it carries cargo to the gate and through it.","PubMed 27999437",52.1,74,25,0,"cargo"],["KPNA4","Importin alpha, holds the cargo. On its way: it carries cargo to the gate and through it.","PubMed 27999437",-33.8,96.3,28.4,0,"cargo"],["KPNA5","Importin alpha, holds the cargo. On its way: it carries cargo to the gate and through it.","PubMed 27999437",17.5,94.2,26,0,"cargo"],["KPNA6","Importin alpha, holds the cargo. On its way: it carries cargo to the gate and through it.","PubMed 27999437",-5.5,94.8,70.2,0,"cargo"],["TNPO1","Another carrier inwards. On its way: it carries cargo to the gate and through it.","PubMed 27999437",-38.8,74,27.7,0,"cargo"],["RANBP1","Lets a carrier go, outside. On its way: it carries cargo to the gate and through it.","PubMed 27999437",7.5,74,27.5,0,"cargo"],["RANBP2","The longest thread outside. On the threads that hang out into the cell.","PubMed 7603572",2.2,45.2,30,0,"out"],["NUP214","A thread outside. On the threads that hang out into the cell.","PubMed 8108440",-51.2,40,9,0,"out"],["NUP88","Holds the threads outside. On the threads that hang out into the cell.","PubMed 30543681",-28.8,44.1,40.5,0,"out"],["NUP93","Holds the mesh to the ring. In the gate's inner ring.","PubMed 27999437",-45.3,-6,8,0,"ring"],["NUP98","One of the threads of the mesh. In the mesh that fills the channel.","PubMed 27999437",-23.6,-14,4.2,0,"mesh"],["NUP62","One of the threads of the mesh. In the mesh that fills the channel.","PubMed 27999437",-0.4,22,14.2,0,"mesh"],["NUP54","One of the threads of the mesh. In the mesh that fills the channel.","PubMed 27999437",23.6,22,4.2,0,"mesh"],["NUP58","One of the threads of the mesh. In the mesh that fills the channel.","PubMed 27999437",23.6,-12.5,4.2,0,"mesh"],["XPO1","Exportin, the carrier outwards. In the mesh that fills the channel.","PubMed 27999437",-12.4,3.8,13.2,0,"mesh"],["NXF1","Carries messages out. In the mesh that fills the channel.","PubMed 27999437",-23.6,22,4.2,0,"mesh"],["NUTF2","Brings Ran back in. In the mesh that fills the channel.","PubMed 27999437",0.5,-14,6,0,"mesh"],["RAN","Tells a carrier on which side it is. In the mesh that fills the channel.","PubMed 27999437",11,5.5,4.2,0,"mesh"],["NUP153","The foot of the basket. On the basket that hangs into the nucleus.","PubMed 11839768",-9.2,-36,33.2,0,"in"],["TPR","The basket itself. On the basket that hangs into the nucleus.","PubMed 11839768",-37.4,-43,6.6,0,"in"],["CSE1L","Takes importin alpha back out. On the basket that hangs into the nucleus.","PubMed 27999437",22.7,-36,6.7,0,"in"],["RCC1","Sits on the DNA and loads Ran. Inside the nucleus, on the DNA's beads.","UniProt P18754",6.6,-92,20.2,0,"home"]],"links":[[8,20,4],[0,2,3],[0,20,3],[7,18,3],[7,20,3],[10,18,3],[14,15,3],[14,16,3],[14,18,3],[14,19,3],[17,20,3],[18,21,3],[19,20,3],[0,3,2],[0,6,2],[0,8,2],[0,9,2],[0,13,2],[0,14,2],[0,23,2],[3,24,2],[6,23,2],[7,9,2],[7,10,2],[7,13,2],[8,24,2],[9,14,2],[9,17,2],[9,20,2],[10,11,2],[10,17,2],[11,13,2],[13,14,2],[13,18,2],[13,22,2],[13,24,2],[14,17,2],[14,21,2],[17,21,2],[17,24,2],[18,20,2],[20,21,2],[20,23,2],[20,24,2],[0,1,1],[0,4,1],[0,7,1],[0,15,1],[0,19,1],[0,21,1],[1,3,1],[1,9,1],[1,14,1],[1,15,1],[1,23,1],[2,14,1],[2,23,1],[3,5,1],[3,19,1],[3,20,1],[4,23,1],[5,19,1],[5,20,1],[7,21,1],[8,17,1],[9,10,1],[9,21,1],[10,14,1],[10,21,1],[12,22,1],[13,17,1],[15,16,1],[15,19,1],[19,21,1],[21,22,1]]},"gene":{"nodes":[["HNF1A","A switch of the liver. On the gene's start switch.","PubMed 3690666",-26.2,9,6.2,0,"near"],["CEBPA","A switch of the liver. On the gene's start switch.","PubMed 2711183",-28.4,-0.3,5.5,0,"near"],["CEBPB","A switch of the liver. On the gene's start switch.","PubMed 2711183",-37.1,9,6.1,0,"near"],["DBP","A switch that follows the clock of the day. On the gene's start switch.","PubMed 2331750",-17.2,6,9.7,0,"near"],["NFYA","One of three that bind as one. On the gene's start switch.","PubMed 2711183",-23.9,-13.5,6.3,0,"near"],["NFYB","One of three that bind as one. On the gene's start switch.","PubMed 2711183",-14.3,-5.3,9.5,0,"near"],["NFYC","One of three that bind as one. On the gene's start switch.","PubMed 2711183",-10,-15.7,6.9,0,"near"],["FOXA2","Opens the packed DNA. On its own piece of DNA before the gene.","PubMed 10635321",-56.7,1.5,9.8,0,"far"],["EP300","A bridge that loosens the DNA's beads. Over them: joins what is bound to what reads.","UniProt Q09472",-15.5,18,9.8,0,"bridge"],["CREBBP","A bridge that loosens the DNA's beads. Over them: joins what is bound to what reads.","UniProt Q92793",-24.9,18.3,5.4,0,"bridge"],["MED1","Part of the mediator. Over them: joins what is bound to what reads.","UniProt Q15648",-5.9,27.5,5.3,0,"bridge"],["TBP","Finds the start. Where the reading starts.","UniProt P20226",-0.6,-2.7,7.3,0,"start"],["GTF2B","Sets the reader on the start. Where the reading starts.","UniProt Q00403",-6,5,5.9,0,"start"],["POLR2A","The largest part of the reader. The machine that reads the gene.","UniProt P24928",-4.7,14.5,7.5,0,"read"],["POLR2B","The second part of the reader. The machine that reads the gene.","UniProt P30876",7.2,10,6.3,0,"read"]],"links":[[4,5,3],[5,6,3],[8,9,3],[9,12,3],[9,13,3],[11,12,3],[12,13,3],[0,1,2],[0,8,2],[0,9,2],[1,2,2],[1,3,2],[1,4,2],[1,8,2],[1,9,2],[2,8,2],[2,9,2],[3,8,2],[4,6,2],[5,8,2],[5,11,2],[8,13,2],[10,13,2],[11,13,2],[13,14,2],[6,11,1],[8,10,1],[8,11,1],[8,12,1],[11,14,1],[12,14,1]]},"ending":{"nodes":[["SNAP25","One of the three that open a bubble. In the nerve's end.","PubMed 26109340",33.1,130,-14,0,"nerve"],["STX1B","One of the three that open a bubble. In the nerve's end.","PubMed 26109340",-120,99.7,24.7,0,"nerve"],["VAMP1","On the bubble itself. In the nerve's end.","PubMed 26109340",-43.2,70,1.9,0,"nerve"],["STXBP1","Guides the three. In the nerve's end.","PubMed 26109340",-44.1,130,-19.1,0,"nerve"],["AGRN","Agrin, the nerve's word to the muscle: gather here. In the felt between nerve and muscle.","PubMed 26109340",47.7,46.6,25.8,0,"felt"],["LAMA5","Laminin, part of the felt. In the felt between nerve and muscle.","PubMed 26109340",90.9,14.4,-15.9,0,"felt"],["ACHE","Clears the messenger away. In the felt between nerve and muscle.","PubMed 26109340",132.4,48,9.3,0,"felt"],["COLQ","Holds ACHE in the felt. In the felt between nerve and muscle.","PubMed 26109340",170,14,15,0,"felt"],["NRG1","Neuregulin, from the nerve. In the felt between nerve and muscle.","PubMed 26109340",-89.7,44.3,37.1,0,"felt"],["CHRNA1","Part of the receptor. In the muscle's skin, across from the nerve.","PubMed 26109340",-132.3,6,-6.7,0,"skin"],["CHRND","Part of the receptor. In the muscle's skin, across from the nerve.","PubMed 26109340",-98.7,-8,9.2,0,"skin"],["CHRNE","Part of the receptor. In the muscle's skin, across from the nerve.","PubMed 26109340",3.2,6,33.6,0,"skin"],["CHRNB1","Part of the receptor. In the muscle's skin, across from the nerve.","PubMed 26109340",-28.6,-8,34.3,0,"skin"],["MUSK","Hears agrin. In the muscle's skin, across from the nerve.","PubMed 26109340",52.9,-8,20.2,0,"skin"],["DAG1","Ties the felt to the muscle. In the muscle's skin, across from the nerve.","PubMed 26109340",125.7,-8,17.3,0,"skin"],["ERBB3","Hears neuregulin. In the muscle's skin, across from the nerve.","PubMed 26109340",-63.8,6,23.6,0,"skin"],["RAPSN","Packs the receptors side by side. Under the muscle's skin.","PubMed 26109340",82.8,-24,24,0,"under"],["DOK7","Switches MUSK on from within. Under the muscle's skin.","PubMed 26109340",-0.6,-45.1,31.2,0,"under"],["UTRN","Utrophin, ties the skin to the threads within. Under the muscle's skin.","PubMed 26109340",118.6,-64.3,9.3,0,"under"],["DTNA","Goes with utrophin. Under the muscle's skin.","PubMed 26109340",66,-70,7,0,"under"],["SNTB1","Syntrophin. Under the muscle's skin.","PubMed 26109340",170,-67,38.1,0,"under"],["DMD","Dystrophin, ties the skin to the threads within. Down in the folds of the muscle's skin.","PubMed 26109340",165,-100,10.2,0,"deep"],["SNTA1","Syntrophin. Down in the folds of the muscle's skin.","PubMed 26109340",100.1,-100,-10,0,"deep"],["SNTB2","Syntrophin. Down in the folds of the muscle's skin.","PubMed 26109340",34.9,-109.2,-17.6,0,"deep"],["SCN4A","The channel that starts the muscle's own signal. Down in the folds of the muscle's skin.","PubMed 26109340",106.5,-180,4.3,0,"deep"]],"links":[[14,18,4],[6,7,3],[19,21,3],[0,3,2],[5,14,2],[7,13,2],[8,15,2],[9,10,2],[12,16,2],[13,16,2],[14,16,2],[14,21,2],[18,19,2],[18,20,2],[18,21,2],[18,22,2],[18,23,2],[19,20,2],[19,22,2],[19,23,2],[20,21,2],[20,24,2],[21,22,2],[21,23,2],[22,24,2],[23,24,2],[1,2,1],[1,3,1],[4,14,1],[9,11,1],[13,17,1],[14,22,1]]},"synapse":{"nodes":[["SYT1","Feels the calcium. On a bubble of the sending side.","UniProt P21579",70.6,67.2,24.7,0,"bubble"],["VAMP1","One of the three that open a bubble. On a bubble of the sending side.","UniProt P23763",126.9,130.4,13.5,0,"bubble"],["VAMP2","One of the three that open a bubble. On a bubble of the sending side.","UniProt P63027",118.3,66.7,38.7,0,"bubble"],["SYP","On every bubble. On a bubble of the sending side.","UniProt P08247",14.1,62,32.1,0,"bubble"],["RAB3A","Brings the bubble in. On a bubble of the sending side.","UniProt P20336",170,62,47.1,0,"bubble"],["SYN1","Keeps the bubbles in store. On a bubble of the sending side.","UniProt P17600",57.8,116.4,8.4,0,"bubble"],["SYN2","Keeps the bubbles in store. On a bubble of the sending side.","UniProt Q92777",16.5,167.5,36.6,0,"bubble"],["NSF","Takes the three apart again. Where the sending side opens its bubbles.","UniProt P46459",101.8,26.8,33.5,0,"zone"],["NAPA","Helps to take them apart. Where the sending side opens its bubbles.","UniProt P54920",141.2,52,33,0,"zone"],["SNAP25","One of the three that open a bubble. Where the sending side opens its bubbles.","UniProt P60880",98.6,52,11.2,0,"zone"],["STX1A","One of the three that open a bubble. Where the sending side opens its bubbles.","UniProt Q16623",117.8,41.5,45.4,0,"zone"],["STX1B","One of the three that open a bubble. Where the sending side opens its bubbles.","UniProt P61266",52.4,52,12,0,"zone"],["STXBP1","Guides the three. Where the sending side opens its bubbles.","UniProt P61764",122.3,18,21.1,0,"zone"],["CPLX1","Holds them till the calcium comes. Where the sending side opens its bubbles.","UniProt O14810",76,43.2,19,0,"zone"],["CPLX2","Holds them till the calcium comes. Where the sending side opens its bubbles.","UniProt Q6PUV4",57.9,23.8,11.7,0,"zone"],["RIMS1","Marks the place. Where the sending side opens its bubbles.","UniProt Q86UR5",78.4,18,44.2,0,"zone"],["UNC13A","Makes the bubble ready. Where the sending side opens its bubbles.","UniProt Q9UPW8",-12.8,39.3,10.8,0,"zone"],["BSN","Bassoon, the frame of the place. Where the sending side opens its bubbles.","UniProt Q9UPA5",33.7,33.6,8.1,0,"zone"],["CASK","Under the skin. Where the sending side opens its bubbles.","UniProt O14936",149.1,18,45.5,0,"zone"],["NRXN1","Neurexin, reaches over the gap. In the skin of the sending side.","UniProt Q9ULB1",8.1,12,20.1,0,"from"],["NRXN2","Neurexin, reaches over the gap. In the skin of the sending side.","UniProt P58401",200,8,16.1,0,"from"],["NLGN1","Neuroligin, meets neurexin. In the skin of the listening side.","UniProt Q8N2Q7",68.5,-9,49,0,"to"],["NLGN3","Neuroligin, meets neurexin. In the skin of the listening side.","UniProt Q9NZ94",172.8,-14,48.6,0,"to"],["GRIN1","Part of the NMDA receptor. In the skin of the listening side.","UniProt Q05586",46.1,-13.4,34.1,0,"to"],["GRIN2A","Part of the NMDA receptor. In the skin of the listening side.","UniProt Q12879",132.8,-14,15.1,0,"to"],["GRIN2B","Part of the NMDA receptor. In the skin of the listening side.","UniProt Q13224",107.8,-9,21.1,0,"to"],["GRIA1","Part of the AMPA receptor. In the skin of the listening side.","UniProt P42261",-23.6,-14,25.1,0,"to"],["GRIA2","Part of the AMPA receptor. In the skin of the listening side.","UniProt P42262",-61.9,-9,15.9,0,"to"],["CACNG2","Stargazin, goes with the AMPA receptor. In the skin of the listening side.","UniProt Q9Y698",6.8,-14,23.6,0,"to"],["DLG4","PSD-95, holds the receptors. In the mat under the listening skin.","UniProt P78352",80.9,-51.5,32.1,0,"mat"],["DLG3","SAP102, holds the receptors. In the mat under the listening skin.","UniProt Q92796",103.9,-50.5,25.4,0,"mat"],["DLG2","PSD-93, holds the receptors. In the mat under the listening skin.","UniProt Q15700",90.2,-31.5,36.6,0,"mat"],["DLGAP1","Joins the mat's layers. In the mat under the listening skin.","UniProt O14490",83.2,-77,22.4,0,"mat"],["SHANK1","The mat's frame. In the mat under the listening skin.","UniProt Q9Y566",36.2,-79,23.7,0,"mat"],["SHANK2","The mat's frame. In the mat under the listening skin.","UniProt Q9UPX8",110.3,-88,31.9,0,"mat"],["SHANK3","The mat's frame. In the mat under the listening skin.","UniProt Q9BYB0",67.6,-105,48.3,0,"mat"],["HOMER1","Ties the frame together. In the mat under the listening skin.","UniProt Q86YM7",-0.9,-53.6,46.9,0,"mat"],["SYNGAP1","A brake. In the mat under the listening skin.","UniProt Q96PV0",54.6,-54.6,44.2,0,"mat"],["CAMK2A","Remembers a strong signal. In the mat under the listening skin.","UniProt Q9UQM7",66.2,-30.3,12.1,0,"mat"],["CAMK2B","Remembers a strong signal. In the mat under the listening skin.","UniProt Q13554",36.4,-38.5,47.2,0,"mat"],["GRIP1","Holds the AMPA receptor. In the mat under the listening skin.","UniProt Q9Y3R0",-75,-38.4,32.5,0,"mat"],["PICK1","Takes the AMPA receptor in. In the mat under the listening skin.","UniProt Q9NRD5",-42.1,-42.9,25.9,0,"mat"],["CDK5","A switch. In the mat under the listening skin.","UniProt Q00535",116,-25.6,21.2,0,"mat"],["CDK5R1","P35, starts CDK5. In the mat under the listening skin.","UniProt Q15078",135.2,-44.1,44.2,0,"mat"]],"links":[[9,10,4],[42,43,4],[2,9,3],[2,10,3],[5,42,3],[18,19,3],[21,29,3],[23,29,3],[24,29,3],[24,42,3],[25,29,3],[25,38,3],[27,41,3],[0,9,2],[0,10,2],[0,15,2],[0,19,2],[2,3,2],[2,13,2],[4,15,2],[4,18,2],[5,6,2],[7,8,2],[7,10,2],[8,10,2],[9,12,2],[9,13,2],[9,15,2],[10,13,2],[10,14,2],[10,42,2],[12,42,2],[12,43,2],[18,20,2],[18,24,2],[18,29,2],[19,21,2],[19,22,2],[20,22,2],[22,29,2],[22,30,2],[22,31,2],[23,24,2],[23,25,2],[23,30,2],[23,31,2],[23,37,2],[23,38,2],[24,30,2],[24,31,2],[24,32,2],[24,38,2],[24,39,2],[25,30,2],[25,31,2],[25,37,2],[25,39,2],[26,28,2],[26,36,2],[26,41,2],[27,40,2],[28,29,2],[28,30,2],[28,31,2],[29,30,2],[29,31,2],[29,32,2],[29,33,2],[29,34,2],[29,37,2],[30,37,2],[31,32,2],[32,33,2],[32,34,2],[33,36,2],[37,38,2],[38,39,2],[38,43,2],[0,8,1],[0,13,1],[1,10,1],[1,11,1],[2,7,1],[2,8,1],[2,11,1],[2,14,1],[3,10,1],[4,17,1],[7,27,1],[8,9,1],[8,13,1],[9,14,1],[10,12,1],[10,15,1],[11,12,1],[15,17,1],[15,38,1],[16,17,1],[20,21,1],[21,30,1],[21,31,1],[23,28,1],[26,27,1],[26,38,1],[26,39,1],[26,40,1],[27,28,1],[27,29,1],[30,32,1],[30,38,1],[32,35,1],[38,42,1],[40,41,1]]}}};
const NETSHOW=(()=>{
 const IDS=Object.keys(NETMAP.NETS),now={net_node:0,net_link:0,net_dim:0,net_sel:''},own={};for(const k of IDS){now['net_'+k]=0;own[k]=-1;}
 const Z={now,off:null,ready:{},gone:1,LEFT:.45,at:{at:'hall',fork:'',organ:''}};let t=0,out=1,seenAt='',seenF='',seenW=99,R={on:[],off:null};
 const SET={map:'net_map',cells:'net_cells',unit:'net_unit',touch:'net_touch',ending:'net_end'},here=k=>{if(typeof WINGS==='undefined'||k==='body'||k==='organ'||k==='routes'||k==='vienna')return true;const w=WINGS.on.get(WINGS.PLACE[Z.at.at]);return!!(w&&w.up[SET[k]||'net_small']);};
 Z.step=(V,on,sel,dt)=>{
 Z.at.at=V.organ||'hall';Z.at.fork=V.fork||'';if(!on&&out>=1&&now.net_dim===0&&!t){Z.off=null;return now;}
 if(Z.at.at!==seenAt||Z.at.fork!==seenF||Math.abs(V.lw-seenW)>1e-4){R=NETMAP.at(Z.at,V.lw+.30);seenAt=Z.at.at;seenF=Z.at.fork;seenW=V.lw;}Z.off=on?R.off:null;
 out=on?Math.max(0,out-dt/NETMAP.OUT):Math.min(1,out+dt/NETMAP.OUT);if(!on&&out>=1)t=0;else if(on)t+=dt;
 const left=NETMAP.go(out*NETMAP.OUT);let dim=0,young=t;
 for(const k of IDS)now['net_'+k]=0;
 for(const[k,a]of R.on){const has=here(k)&&(!Z.ready[k]||Z.ready[k]());if(!has){own[k]=t;continue;}if(own[k]>=0&&t>own[k])young=Math.min(young,t-own[k]);now['net_'+k]=a*left;dim+=a*left;}
 if(!on&&out>=1)for(const k of IDS)own[k]=-1;
 const C=NETMAP.come(young);now.net_node=C.node;now.net_link=C.link;now.net_dim=dim*C.dim;now.net_sel=sel||'';return now;
 };
 let laid=1;Z.lay=sets=>{const k=1-(1-Z.LEFT)*now.net_dim;if(k===1&&laid===1)return;laid=k;for(const id in sets){const f=sets[id].fx;if(!f)continue;if(f.netOwn===undefined)f.netOwn=/(^|:)net_/.test(id);if(f.netOwn)continue;const g=f.uGain.value;if(g.w!==f.netW)f.net0=g.w;g.w=f.netW=f.net0*k;}};
 Z.light=(dim,gain)=>gain*(1-(1-Z.LEFT)*dim);
 return Z;
})();
const NETKIT=(()=>{
 const v4=(...a)=>({value:new THREE.Vector4(...a)}),sq=c=>(typeof c==='string'?FX.lin(c):c).map(Math.sqrt),b8=v=>Math.max(0,Math.min(255,Math.round(255*v))),cuts=typeof FXMELT==='undefined'?null:FXMELT,share=cuts?cuts.share:'';
 const HEAD='uniform vec4 uNet, uNetB;\n';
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
vec4 c1 = fxClip(P), c2 = fxClip(D); c1.z = c2.z / c2.w * c1.w;  gl_Position = on > 0.003 ? c1 : vec4(2.0, 2.0, 2.0, 1.0);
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
 const vertexOnly=(m,o)=>{if(o.ride)m.vertexShader=m.vertexShader.replace('/*RIDE*/',o.ride.head).replace('/*DEPTH*/',o.ride.depth||'');return m;};
 const asked=o=>({head:(o.ride?'/*RIDE*/':'')+(o.head||''),move:o.move,last:o.last,body:o.body,part:o.part});
 function mesh(g,m,order){const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=order;e.at={};for(const k in g.attributes)if(k!=='position')e.at[k]=g.attributes[k].array;e.sent=(...ks)=>{for(const k of ks.length?ks:Object.keys(e.at))g.attributes[k].needsUpdate=true;return e;};return e;}
 function silk(set,n,U,o={}){
 const sub=o.sub||1,strip={a:[],ix:[]};for(let j=0;j<=sub;j++){strip.a.push(j/sub,-1,0,j/sub,1,0);if(j){const q=2*j;strip.ix.push(q-2,q,q-1,q-1,q,q+1);}}
 const g=flat(n);g.setAttribute('position',new THREE.Float32BufferAttribute(strip.a,3));g.setIndex(strip.ix);
 for(const k of['iA','iB','iTa','iTb','iOa','iOb'])put(g,k,4,Float32Array,n);for(const k of['iCol','iAux'])put(g,k,4,Uint8Array,n);put(g,'iSee',1,Uint8Array,n,true);if(o.ride||o.mid)put(g,'iMid',4,Uint8Array,n);
 const own=Object.assign({uSilk:v4(o.base===undefined? .34:o.base,o.sheen===undefined? .9:o.sheen,o.lit===undefined? .55:o.lit,o.dash||0)},U,o.uniforms,o.ride&&o.ride.uniforms);
 const m=over(vertexOnly(extra(FX.shader(set,'net-silk',VSILK,FSILK,asked(o),own),o),o)),e=mesh(g,m,o.order===undefined?60:o.order);e.name='net-silk';
 const q=new THREE.ShaderMaterial({name:'net-silk-depth',defines:Object.assign({NET_CORE:1},m.defines),uniforms:m.uniforms,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,transparent:true,depthWrite:true,colorWrite:false,toneMapped:false});set.mats.push(q);
 const w=new THREE.Mesh(g,q);w.frustumCulled=false;w.renderOrder=900;Object.defineProperty(w,'visible',{configurable:true,get:()=>FX.u.uFin.value<.5,set(){}});e.add(w);return e;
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
vC = col; vK = vec3(dot(X, uKey), dot(Y, uKey), dot(F, uKey)); vS = vec4(on, lit, big / px, 0.0); vBk = col * all * uGain.y;
FX_LAST
vec4 c1 = fxClip(Q), c2 = fxClip(D); c1.z = c2.z / c2.w * c1.w;
gl_Position = on > 0.003 && r > 0.0 ? c1 : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
 const FPEARL=`
varying vec3 vC, vK, vBk; varying vec2 vQ; varying vec4 vS; uniform vec4 uPearl;
${HEAD}FX_HEAD
void main() {
float q = dot(vQ, vQ), a = clamp((1.0 - sqrt(q)) * vS.z + 0.5, 0.0, 1.0) * vS.x; if (a < 0.02) discard;
float z = sqrt(max(1.0 - q, 0.0)), nk = dot(vec3(vQ, z), vK), k = clamp((nk + 0.25) / 1.25, 0.0, 1.0), h = clamp(2.0 * nk * z - vK.z, 0.0, 1.0); h *= h; h *= h; h *= h; h *= h;
vec3 c = vBk * (0.45 + 0.55 * z) + vC * uKeyC * (k * uPearl.x * uGain.x) + (vC * 0.4 + vec3(0.5)) * (h * uPearl.y) + vC * (vS.y * uPearl.z * (0.35 + 0.65 * z)) + vC * ((1.0 - z) * (1.0 - z) * 0.6);
FX_BODY
c *= uGain.w * uNetB.w; gl_FragColor = vec4(fxFin(c) * a, a);
}
`;
 const C30=Math.sqrt(3);
 function pearls(set,n,U,o={}){
 const g=flat(n);g.setAttribute('position',new THREE.Float32BufferAttribute([-C30,-1,0,C30,-1,0,0,2,0],3));g.setIndex([0,1,2]);
 put(g,'iPos',4,Float32Array,n);put(g,'iCol',4,Uint8Array,n);put(g,'iAux',4,Uint8Array,n,true);
 const own=Object.assign({uPearl:v4(o.key===undefined? .9:o.key,o.shine===undefined? .55:o.shine,o.lit===undefined?1.1:o.lit,0)},U,o.uniforms,o.ride&&o.ride.uniforms);
 const m=over(vertexOnly(extra(FX.shader(set,'net-pearls',VPEARL,FPEARL,asked(o),own),o),o));m.depthWrite=true;
 const e=mesh(g,m,o.order===undefined?61:o.order);e.name='net-pearls';return e;
 }
 const VNAME=`
attribute vec4 iPos, iAux; attribute float iNo; varying vec2 vUv1; varying float vA1; uniform vec4 uName;
${HEAD}${SEAT}FX_HEAD
void main() {
vec3 P = iPos.xyz, col = vec3(1.0); float r = iPos.w, lit = 1.0, more = 1.0;
FX_MOVE
mat4 W = uSI * modelMatrix; r *= length(W[0].xyz); P = (W * vec4(P, 1.0)).xyz; vec3 E = fxEye() - P; float d = length(E), side = iAux.x * 2.0 - 1.0; vec3 F = E / max(d, 1e-4), X = normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)), Y = cross(F, X);
float h = uName.x * mix(0.72, 1.0, iAux.y) * clamp(d / 3.6, 0.35, 1.2), w = h * 4.0; vec2 q = position.xy; vUv1 = vec2((mod(iNo, 4.0) + (side > 0.0 ? q.x : q.x)) / 4.0, 1.0 - (floor(iNo / 4.0) + 1.0 - q.y) / uName.y);
P += X * (side * (r + h * 0.20) + (side > 0.0 ? q.x : q.x - 1.0) * w) + Y * ((q.y - 0.5) * h);
vA1 = uA${share} * fxRoom(P) * more * iAux.y * smoothstep(0.55, 1.0, uNet.x) * uName.z; gl_Position = vA1 > 0.01 ? fxClip(P) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
 const FNAME=`
varying vec2 vUv1; varying float vA1; uniform sampler2D uSay;
${HEAD}FX_HEAD
void main() { vec4 t = texture2D(uSay, vUv1); float a = t.a * vA1; if (a < 0.01) discard; vec3 c = vec3(1.0, 0.95, 0.86) * 0.92;
FX_BODY
gl_FragColor = vec4(fxFin(c) * t.r * vA1, a); }
`;
 function names(set,n,U,o={}){
 const rowsN=Math.ceil(n/4),cv=document.createElement('canvas'),g=flat(0),c=cv.getContext('2d');cv.width=1024;cv.height=64*rowsN;const tx=new THREE.CanvasTexture(cv);tx.premultiplyAlpha=true;tx.generateMipmaps=true;tx.minFilter=THREE.LinearMipmapLinearFilter;tx.anisotropy=4;
 g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);put(g,'iPos',4,Float32Array,n,true);put(g,'iAux',4,Uint8Array,n,true);put(g,'iNo',1,Float32Array,n);
 const uName=v4(o.high||.05,rowsN,1,0),m=over(vertexOnly(extra(FX.shader(set,'net-names',VNAME,FNAME,asked(o),Object.assign({uName,uSay:{value:tx}},U,o.uniforms,o.ride&&o.ride.uniforms)),o),o));m.depthTest=false;m.depthWrite=false;m.side=THREE.DoubleSide;
 const e=mesh(g,m,o.order===undefined?70:o.order);e.name='net-names';for(let i=0;i<n;i++)e.at.iNo[i]=i;e.uName=uName.value;
 e.say=L=>{
 c.clearRect(0,0,cv.width,cv.height);c.font='600 38px B612, sans-serif';c.textBaseline='middle';c.lineJoin='round';const m=Math.min(n,L.length);
 for(let i=0;i<m;i++){const[s,p,r,side,light=1,a=0,b=0]=L[i],x=256*(i%4)+(side>0?8:248),y=64*Math.floor(i/4)+33;c.textAlign=side>0?'left':'right';c.strokeStyle='rgba(0,0,0,.62)';c.lineWidth=9;c.strokeText(s,x,y,236);c.fillStyle='#fff';c.fillText(s,x,y,236);e.at.iPos.set([p[0],p[1],p[2],r],4*i);e.at.iAux.set([side>0?255:0,b8(light),a,b],4*i);}
 g.instanceCount=m;e.visible=m>0;tx.needsUpdate=true;e.sent('iPos','iAux');return e;
 };e.visible=false;return e;
 }
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=a=>Math.hypot(a[0],a[1],a[2]),Z=[0,0,0];
 function lay(e,i,c){
 const P=c.pts,m=P.length,L=[0];for(let k=1;k<m;k++)L.push(L[k-1]+len(sub(P[k],P[k-1])));const all=L[m-1]||1,at=e.at,col=sq(c.col),wa=Array.isArray(c.w)?c.w[0]:c.w,wb=Array.isArray(c.w)?c.w[1]:c.w,wm=Array.isArray(c.w)&&c.w.length>2?c.w[2]:null;
 const O=k=>(c.off?c.off[k]:Z),Y=k=>(c.lift?c.lift[k]:0),W=s=>(wm===null?wa+(wb-wa)*s:s<.5?wa+(wm-wa)*Math.sin(Math.PI*s):wb+(wm-wb)*Math.sin(Math.PI*s));
 const T=k=>{const a=Math.max(0,k-1),b=Math.min(m-1,k+1),l=L[b]-L[a]||1,p=P[a],q=P[b],x=O(a),y=O(b);return[(q[0]+y[0]-p[0]-x[0])/l,(q[1]+y[1]-p[1]-x[1])/l,(q[2]+y[2]-p[2]-x[2])/l,(Y(b)-Y(a))/l];};
 let t=T(0);for(let k=0;k<m-1;k++,i++){
 const u=T(k+1),s0=L[k]/all,s1=L[k+1]/all,a=P[k],b=P[k+1],x=O(k),y=O(k+1),j=4*i;
 at.iA[j]=a[0];at.iA[j+1]=a[1];at.iA[j+2]=a[2];at.iA[j+3]=W(s0);at.iB[j]=b[0];at.iB[j+1]=b[1];at.iB[j+2]=b[2];at.iB[j+3]=W(s1);at.iTa.set(t,j);at.iTb.set(u,j);
 at.iOa[j]=x[0];at.iOa[j+1]=x[1];at.iOa[j+2]=x[2];at.iOa[j+3]=Y(k);at.iOb[j]=y[0];at.iOb[j+1]=y[1];at.iOb[j+2]=y[2];at.iOb[j+3]=Y(k+1);
 at.iCol[j]=b8(col[0]);at.iCol[j+1]=b8(col[1]);at.iCol[j+2]=b8(col[2]);at.iCol[j+3]=b8(c.light===undefined? .5:c.light);at.iAux[j]=b8(s0);at.iAux[j+1]=b8(s1);at.iAux[j+2]=b8(c.when||0);at.iAux[j+3]=b8(c.seed||0);at.iSee[i]=255;if(at.iMid)at.iMid.set(c.mid,j);t=u;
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
 return{uni,silk,pearls,names,lay,pearl,through,choose,dice,sq,b8};
})();
const NETPROT=(()=>{
 const Z={n:0,links:0};let step=0,names=null,index=null,a=null,b=null;
 Z.ready=()=>step>3;
 Z.load=ms=>{
 if(step>3)return true;if(!step){if(!MODELS.prep('net_map',ms))return false;step=1;return false;}
 const A=k=>MODELS.arr('net_map',k),M=MODELS.meta('net_map');
 if(step===1){names=new TextDecoder().decode(A('names')).split('|');index=new Map(names.map((s,i)=>[s,i]));Z.n=M.n;Z.links=M.links;Z.held=A('held');Z.home=A('home');Z.own=A('own');Z.all=A('all');Z.places=M.places;Z.meta=M;step=2;return false;}
 if(step===2){const L=A('links'),m=A('kinds').length;a=new Uint16Array(m);b=new Uint16Array(m);let k=0,p=0;for(let i=0;i<Z.n;i++){let last=i;for(;;){let d=0,s=0,c;do{c=L[p++];d|=(c&127)<<s;s+=7;}while(c>127);if(!d)break;last+=d;a[k]=i;b[k++]=last;}}Z.a=a;Z.b=b;step=3;return false;}
 Z.G=NETMAP.graph(Z.n,a,b);Z.drawn=A('drawn');const kinds=A('kinds');Z.sure=i=>{let c=0;for(let k=kinds[i];k;k&=k-1)c++;return c;};Z.kinds=kinds;step=4;return true;
 };
 Z.name=i=>names[i];Z.find=s=>(index&&index.has(s)?index.get(s):-1);
 Z.facts=()=>({placed:Z.n,drawn:Z.drawn.length,links:Z.links,held:Z.meta.held});
 Z.partners=(i,most)=>NETMAP.partners(Z.G,i,{most,by:(j,l)=>1e5*Z.sure(l)+Z.G.deg[j]});
 Z.card=i=>{const p=Z.partners(i,12);return{name:names[i],address:Z.places[Z.home[i]],also:Z.places.filter((_,k)=>k!==Z.home[i]&&Z.all[i]>>k&1),links:p.all,self:!!Z.own[i],held:!!Z.held[i],partners:p.some.map(([j])=>names[j])};};
 return Z;
})();
const NET_ROOM=['#a3bcc8','#b7abf6','#f0a2d8','#79d2bd','#ecd193','#ff9a68','#93d884','#9bd6c4','#cde07a','#86c4ef','#9a8af6','#ead09a','#74d0de'];
const netMapSet=(K,o)=>{const g=netMapSet.bits(K,o);let r;do r=g.next();while(!r.done);return r.value;};
netMapSet.bits=function*(K,o){
 const{THREE}=K,set=K.newSet(o.name||'net_map'),L=(o.TRIP||TRIP).level(set,o.world),U=NETKIT.uni(),U2=NETKIT.uni(),D=NETPROT,SUB=5,MANY=D.drawn.length*2,PICK=300,half=16.2,q=v=>Math.max(0,Math.min(255,Math.round(255*(v/(2*half)+.5))));
 FX.of(set).fog(3.2,.10);U2.uNetB=U.uNetB;
 const info=D.meta[o.cell],scale=D.meta.scale,P=MODELS.arr('net_map',o.cell),M=info.mid===false||!o.ride?null:MODELS.arr('net_map',o.cell+'Mid'),GA=MODELS.arr('net_map',o.cell+'Gates'),n=D.n,mid=i=>(M?[q(M[2*i]*scale),q(M[2*i+1]*scale)]:[0,0]),ball=info.ball,tall=info.tall,UP=info.up;
 const pos=new Float32Array(3*n);for(let i=0;i<3*n;i++)pos[i]=P[i]*scale;const V=i=>[pos[3*i],pos[3*i+1],pos[3*i+2]];yield true;
 const uBall={value:new THREE.Vector4(...ball)},uTint={value:new THREE.Vector4(1,.32,.26,0)},uMain={value:new THREE.Vector4(0,0,0,0)},uBig={value:1},HEAD=(o.ride?o.ride.head:'')+`
uniform vec4 uBall, uTint, uMain; uniform float uBig; vec2 nmMid(vec2 b) { return (b - 0.5) * ${(2*half).toFixed(3)}; }
vec3 nmIn(vec3 P, vec3 F, mat4 W) { const vec3 S = vec3(1.0, ${tall.toFixed(4)}, 1.0); mat3 R = mat3(W); float s2 = dot(R[0], R[0]); vec3 o = ((P - (W * vec4(uBall.xyz, 1.0)).xyz) * R) / s2 / S, d = (F * R) / s2 / S; float r = uBall.w * 1.012, a = dot(d, d), b = dot(o, d), k = b * b - a * (dot(o, o) - r * r); return dot(o, o) < r * r ? P + F * ((sqrt(max(k, 0.0)) - b) / a) : P; }
`,ride=(p,mc)=>(o.ride?o.ride.call(p,mc):''),uniforms=Object.assign({uBall,uBig,uTint,uMain},o.ride&&o.ride.uniforms),RIDE={head:HEAD,uniforms,depth:o.ride&&o.ride.depth},two=`{ vec2 ma = nmMid(iMid.xy), mb = nmMid(iMid.zw); ${ride('A','ma')} ${ride('B','mb')} }`;
 const far=Math.hypot(half,half),mag=i=>Math.min(1,Math.log10(1+D.G.deg[i])/2.7),size=i=>.024+.095*Math.pow(mag(i),2.8),key=c=>(typeof c==='string'?FX.lin(c):c);
 const pe=NETKIT.pearls(set,n,U,{ride:RIDE,key:.9,shine:.45,lit:.95,move:`r *= uBig; { float ch = iAux.y * uNet.w, main = uMain.w * step(distance(iPos.xyz, uMain.xyz), 1e-3); r *= 1.0 + 0.45 * ch + 1.3 * main; lit = max(lit, 0.8 * ch); col = mix(col, uTint.rgb, uTint.w * ch); lit = max(lit, main); vec2 mc = nmMid(iAux.zw); ${ride('P','mc')} }`,last:'vec3 in1 = nmIn(P, F, W); float deep = dot(in1 - P, F); if (deep > 0.0) { D = in1; vS.x *= 1.0 - 0.62 * smoothstep(0.0, 1.5, deep / (uBall.w * length(W[0].xyz))); }'});
 {const c=info.up[1]?[0,0]:[0,7];for(let i=0;i<n;i++){const m=mid(i),p=V(i),R=Math.hypot(p[0]-c[0],(info.up[1]?p[2]:p[1])+c[1])/far,g=mag(i);NETKIT.pearl(pe,i,p,size(i),NET_ROOM[D.home[i]],.06+.7*g*g*g,.02+.55*Math.min(1,R)+.04*(i%7)/7,m[0],m[1]);if(i%1500===1499)yield true;}}
 const gates=[];for(let i=0;i<GA.length;i+=3)gates.push([GA[i]*scale,GA[i+1]*scale,GA[i+2]*scale]);
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=a=>Math.hypot(a[0],a[1],a[2]),dist=(a,b)=>len(sub(a,b)),unit=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l];},on=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],within=i=>D.home[i]===1||D.home[i]===2,C=ball,out=p=>[p[0]-C[0],(p[1]-C[1])/tall,p[2]-C[2]],IV=FX.lin('#ffdf9e'),VI=MODELS.arr('net_map',o.cell+'Via'),RU=MODELS.arr('net_map',o.cell+'Run');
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
 const silk=(n,U,o1)=>NETKIT.silk(set,n,U,Object.assign({ride:RIDE,sub:SUB,sheen:.4,base:.36,lit:.7,move:`A = iA.xyz; B = iB.xyz; col = mix(iOa.xyz, iOb.xyz, k); ${two}`,last:'{ float mid = sin(3.14159 * s); on *= 1.0 - 0.55 * mid * mid * smoothstep(0.5, 2.5, l); } vec3 in1 = nmIn(P, V, W); float deep = dot(in1 - P, V); if (deep > 0.0) { D = in1; on *= 1.0 - 0.6 * smoothstep(0.0, 1.5, deep / (uBall.w * sc)); }'},o1));
 const th=silk(MANY,U,{});{let k=0;const N=D.drawn.length;for(let i=0;i<N;i++){const l=D.drawn[i],f=i/N;let m=[VI[3*i]*scale,VI[3*i+1]*scale,VI[3*i+2]*scale],t=[RU[3*i]/127,RU[3*i+1]/127,RU[3*i+2]/127];if(within(D.a[l])&&within(D.b[l]))[m,t]=round(V(D.a[l]),V(D.b[l]),m,t);k=lay(th,k,D.a[l],D.b[l],.006+.012*Math.pow(1-f,2.5),.06+.5*Math.pow(1-f,2),.02+.5*f,m,t);if(i%150===149)yield true;}}
 const pi=silk(PICK*2,U2,{lit:1,order:60.5});pi.name='net-chosen';pi.visible=false;pi.geometry.instanceCount=0;
 const say=NETKIT.names(set,16,U2,{ride:RIDE,high:.054,move:`r *= uBig; { vec2 mc = nmMid(iAux.zw); ${ride('P','mc')} }`});
 L.g.add(th,pi,pe,say);let was='',grow=0,tint=0,kept=0;
 function choose(sel){
 if(sel===was)return;was=sel;const i=/^map:/.test(sel)?D.find(sel.slice(4)):-1,flu=sel==='flu';tint=flu? .7:0;kept=i>=0||flu?1:0;uMain.value.w=0;pi.visible=say.visible=false;
 if(i>=0){const some=D.partners(i,PICK).some.map(p=>p[0]),mine=new Set([i,...some]);NETKIT.choose(U,pe,th,k=>mine.has(k),()=>false);let k=0;for(const j of some)k=lay(pi,k,i,j,.013,.8,0,...free(i,j));pi.geometry.instanceCount=k;pi.sent();pi.visible=k>0;grow=0;uMain.value.set(...V(i),1);
 const c=V(i),put=[[...c]],L1=[[D.name(i),c,size(i)*2.6,1,1,...mid(i)]],up=UP[1]?2:1;for(const[j]of D.partners(i,12).some){const p=V(j);if(put.some(o=>Math.abs(o[up]-p[up])<.5&&Math.abs(o[0]-p[0])<1.9))continue;put.push(p);L1.push([D.name(j),p,size(j)*1.5,p[0]<c[0]?-1:1,.8,...mid(j)]);}say.say(L1);}
 else if(flu)NETKIT.choose(U,pe,th,k=>D.held[k],k=>{const l=D.drawn[k>>1];return D.held[D.a[l]]||D.held[D.b[l]];});
 }
 return Object.assign(set,{
 params:{net_map:0,net_node:0,net_link:0,net_sel:''},U,pos,pe,th,pi,trip:o.TRIP,world0:o.world,
 update(S,t,dt){
 const a=S.net_map||0;if(!L.put(S)||a<=0){L.g.visible=false;return;}FX.of(set).uMelt.value=Math.min(FX.of(set).uMelt.value,a);const W=Math.pow(10,L.lw+.30)/(o.world.unit||1);
 choose(S.net_sel||'');const u=U.uNet.value,h=Math.min(.1,dt||.016);u.x=S.net_node;u.y=S.net_link;u.w+=Math.max(-h/.3,Math.min(h/.3,kept-u.w));if(kept)uTint.value.w=tint;grow=Math.min(1,grow+h/.7);U2.uNet.value.y=grow;U2.uNet.value.x=u.w*grow;say.uName.z=uMain.value.w*u.w;pi.visible=pi.geometry.instanceCount>0&&u.w>0&&uMain.value.w>0;
 uBig.value=Math.pow(W/14,.55);U.uNetB.value.x=Math.pow(W/14,.7);if(o.each)o.each(S,U);
 },
 });
};
const netCellsSet=(()=>{
 let F=null,pic=null,ready=false;
 function prep(){
 if(ready)return true;if(F)return false;F={};
 fetch(HOST.pkgUrl('topo3d','data/slice.bin')).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();}).then(b=>{const n=new DataView(b).getUint32(4,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,n))),a=H.arrays.pic;return createImageBitmap(new Blob([new Uint8Array(b,8+n+a.o,a.n)]),{resizeWidth:1024,resizeHeight:1024,resizeQuality:'high',colorSpaceConversion:'none'});})
 .then(im=>{pic=new THREE.Texture(im);pic.colorSpace=THREE.SRGBColorSpace;pic.generateMipmaps=true;pic.minFilter=THREE.LinearMipmapLinearFilter;pic.anisotropy=8;pic.flipY=false;pic.needsUpdate=true;}).catch(e=>console.warn('inside: the slice of the liver could not be read',e.message)).finally(()=>{ready=true;});
 return false;
 }
 const VERT=`
attribute vec4 aK; varying vec4 vK; varying vec3 vO, vN1, vV; uniform vec4 uLie; uniform float uOn;
FX_HEAD
void main() {
vec3 p = position; float lay = 1.0 - uLie.x;
if (aK.x < 2.5) { p.y += lay * (uLie.y + p.z * 0.16 + p.x * 0.05); } else { p.xz *= 1.0 + 0.10 * lay; p.xz += vec2(16.0, 20.0) * lay; }
mat4 W = uSI * modelMatrix; vec3 P = (W * vec4(p, 1.0)).xyz; vO = position; vK = aK; vV = fxEye() - P; vN1 = normalize(mat3(W) * normal);
vec4 c1 = fxClip(P);  gl_Position = c1;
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
c = pow(t, vec3(1.7)) * vec3(1.02, 0.92, 1.0) * (0.13 + 0.17 * far + 0.36 * in1); c = mix(c, c * vec3(0.80, 0.78, 1.05), 1.0 - in1);
float w = max(fwidth(q.x), fwidth(q.y)), ln = abs(max(abs(q.x), abs(q.y)) - uPatch.x * 0.5 - 7.0), cor = smoothstep(uPatch.x * 0.5 - 22.0, uPatch.x * 0.5 - 21.0, min(abs(q.x), abs(q.y)));
c += vec3(0.95, 0.86, 0.68) * (0.55 * uOn * cor * (1.0 - smoothstep(0.35 + 0.5 * w, 0.35 + 1.5 * w, ln)));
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
 function make(K,o){
 const{THREE}=K,set=K.newSet(o.name||'net_cells'),L=(o.TRIP||TRIP).level(set,o.world),D=NETDATA.cells,n=D.pts.length/2,m=D.links.length/3,U=NETKIT.uni(),half=D.side/2,G=NETMAP.graph(n,Array.from({length:m},(_,i)=>D.links[3*i]),Array.from({length:m},(_,i)=>D.links[3*i+1])),TOP=16,most=Math.max(...G.deg),sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 FX.of(set).fog(6,.02);const ride=o.ride&&{head:'',uniforms:o.ride.uniforms,depth:o.ride.depth};
 const S=D.tile/2,B=S+30,uLie={value:new THREE.Vector4(1,90,1,0)},uOn={value:0},g=new THREE.BufferGeometry(),P=[],N=[],Q=[],I=[],quad=(a,b,c,d,nn,k)=>{const i=P.length/3;for(const[p,v]of[[a,0],[b,0],[c,1],[d,1]]){P.push(...p);N.push(...nn);Q.push(k,v,0,0);}I.push(i,i+1,i+2,i,i+2,i+3);};
 const E=B+26;quad([-E,1,E],[E,1,E],[E,1,-E],[-E,1,-E],[0,1,0],3);
 for(const[x,z]of[[0,-1],[-1,0],[1,0],[0,1]]){const c=[x*B+z*B,z*B-x*B],d=[x*B-z*B,z*B+x*B];quad([d[0],2,d[1]],[c[0],2,c[1]],[c[0],TOP,c[1]],[d[0],TOP,d[1]],[x,0,z],2);}
 quad([-B,TOP,B],[B,TOP,B],[B,TOP,-B],[-B,TOP,-B],[0,1,0],1);quad([-S,TOP+.6,S],[S,TOP+.6,S],[S,TOP+.6,-S],[-S,TOP+.6,-S],[0,1,0],0);
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(Q,4));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);
 const mat=FX.over(FX.shader(set,'net-slide',VERT.replace('/*DEPTH*/',ride?ride.depth:''),FRAG,{},Object.assign({uPic:{value:pic},uLie,uOn,uPatch:{value:new THREE.Vector4(D.side,0,B,D.tile)}},ride&&ride.uniforms)));mat.side=THREE.DoubleSide;const slide=new THREE.Mesh(g,mat);slide.name='net-slide';slide.frustumCulled=false;slide.renderOrder=57;
 const pos=new Float32Array(3*n),V=i=>[pos[3*i],pos[3*i+1],pos[3*i+2]],far=half*1.25,when=p=>.02+.6*Math.min(1,Math.hypot(p[0],p[2])/far);for(let i=0;i<n;i++){pos[3*i]=D.pts[2*i]-half;pos[3*i+1]=TOP+2.6;pos[3*i+2]=D.pts[2*i+1]-half;}
 const small={ride:ride&&Object.assign({call:null},ride)},WARM='#ffd9a0',PALE='#fff1d6',COOL='#bfe3dc',pe=NETKIT.pearls(set,n,U,Object.assign({key:.95,shine:.6,lit:.9,move:'r *= 1.0 + 0.35 * iAux.y * uNet.w;'+(ride?'':'')},small));
 for(let i=0;i<n;i++){const p=V(i),k=G.deg[i]/most;NETKIT.pearl(pe,i,p,1.35+1.5*Math.sqrt(k),G.deg[i]?FX.lin(COOL).map((v,c)=>v+(FX.lin(WARM)[c]-v)*k):FX.lin('#8f9aa0'),.12+.6*k,when(p));}
 const HAIR=3,SUB=5,th=NETKIT.silk(set,m*HAIR,U,Object.assign({sub:SUB,base:.4,sheen:.7,lit:.8},small)),rnd=NETKIT.dice(7),idOf=new Uint16Array(m*HAIR);
 {let k=0;for(let l=0;l<m;l++){const a=V(D.links[3*l]),b=V(D.links[3*l+1]),r=D.links[3*l+2],d=[b[0]-a[0],0,b[2]-a[2]],s=Math.hypot(d[0],d[2]),t=d.map(v=>v/s),x=[-t[2],0,t[0]],near=1-Math.min(1,(r-2)/11),mid=[(a[0]+b[0])/2,0,(a[2]+b[2])/2],w0=when(mid)*.8;for(let h=0;h<HAIR;h++){const f=(h-1)+.5*(rnd()-.5),up=1.05+.5*(rnd()-.5)+.25*near,y=.52*f;idOf[k]=l;k=NETKIT.lay(th,k,{pts:[a,b],w:.16+.30*near*(h===1?1:.6),col:FX.lin(PALE).map((v,c)=>v+(FX.lin(WARM)[c]-v)*(.25+.5*near)),light:.22+.4*near,when:w0,seed:rnd()});const j=4*(k-1);th.at.iTa.set([t[0]+x[0]*y,up,t[2]+x[2]*y,0],j);th.at.iTb.set([t[0]-x[0]*y,-up,t[2]-x[2]*y,0],j);}}}
 L.g.add(slide,th,pe);let was='',kept=0;
 function choose(sel){if(sel===was)return;was=sel;const i=/^cell:/.test(sel)?+sel.slice(5):-1;kept=i>=0&&i<n?1:0;if(!kept)return;const mine=new Set([i]);for(let k=G.off[i];k<G.off[i+1];k++)mine.add(G.to[k]);NETKIT.choose(U,pe,th,k=>mine.has(k),k=>D.links[3*idOf[k]]===i||D.links[3*idOf[k]+1]===i);U.uNet.value.w=0;}
 return Object.assign(set,{
 params:{net_cells:0,net_node:0,net_link:0,net_sel:''},U,pos,n,pe,th,slide,G,trip:o.TRIP,world0:o.world,
 update(S,t,dt){
 const a=S.net_cells||0;if(!L.put(S)||a<=0){L.g.visible=false;return;}FX.of(set).uMelt.value=Math.min(FX.of(set).uMelt.value,a);choose(S.net_sel||'');
 const u=U.uNet.value,h=Math.min(.1,dt||.016),W=Math.pow(10,L.lw+.30)/(o.world.unit||1e-6);u.x=sm((S.net_node-.25)/.75);u.y=S.net_link;u.w+=Math.max(-h/.3,Math.min(h/.3,kept-u.w));u.z=.16;
 const c=sm(S.net_node/.55);uLie.value.set(c,90,sm(S.net_node/.3),0);uOn.value=S.net_link;U.uNetB.value.x=Math.pow(W/300,.45);slide.visible=!!pic;
 },
 });
 }
 make.prep=prep;return make;
})();
const NET_ROOMS={
 heart:{disc:'#c9c2f2',rim:'#8fd0bf',spring:'#ffd08a',thin:'#a4c6f2',thick:'#f4997a',mid:'#ffe6bd'},gate:{cargo:'#ffcf8c',out:'#8fd3c0',ring:'#c3bcf5',mesh:'#a9c4f5',in:'#eba3cc',home:'#f7ab86'},
 gene:{far:'#8fd0bf',near:'#ffd08a',bridge:'#c9c2f2',start:'#f4a58a',read:'#a4c6f2'},ending:{nerve:'#ffd08a',felt:'#8fd0bf',skin:'#f4a58a',under:'#c9c2f2',deep:'#a4c6f2'},synapse:{bubble:'#ffd08a',zone:'#f4b48c',from:'#ffe6bd',to:'#bfe0dc',mat:'#a9b8f5'},
};NET_ROOMS.arm=NET_ROOMS.heart;
const netSmallSet=(K,o)=>{
 const{THREE}=K,set=K.newSet(o.name||'net_small'),L=(o.TRIP||TRIP).level(set,o.world),D=NETDATA.small[o.net],n=D.nodes.length,G=NETMAP.graph(n,D.links.map(l=>l[0]),D.links.map(l=>l[1])),U=NETKIT.uni(),rnd=NETKIT.dice(11),most=Math.max(...G.deg),pos=new Float32Array(3*n),V=i=>[pos[3*i],pos[3*i+1],pos[3*i+2]],half=o.net==='heart'||o.net==='arm',round=o.net==='gate';
 let lo=[1e9,1e9],hi=[-1e9,-1e9];D.nodes.forEach((q,i)=>{for(let c=0;c<3;c++)pos[3*i+c]=q[3+c];for(let c=0;c<2;c++){lo[c]=Math.min(lo[c],q[3+c]);hi[c]=Math.max(hi[c],q[3+c]);}});const mid=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2],far=Math.max(hi[0]-lo[0],hi[1]-lo[1])/2,one=far/24;
 FX.of(set).fog(4.5,.03);const uPull={value:0},uFront={value:o.front||0},tint=i=>FX.lin(NET_ROOMS[o.net][D.nodes[i][7]]),when=p=>.02+.5*Math.min(1,Math.hypot(p[0]-mid[0],p[1]-mid[1])/far),size=i=>one*(.62+.85*Math.sqrt(G.deg[i]/most)),more={uPull,uFront},HEAD='uniform float uPull, uFront;',ride=o.ride&&{head:'',uniforms:o.ride.uniforms,depth:o.ride.depth||''};
 const pe=NETKIT.pearls(set,n,U,{ride,uniforms:more,head:HEAD,key:1,shine:.7,lit:.8,move:'P.x += iAux.z * uPull; r *= 1.0 + 0.3 * iAux.y * uNet.w;',last:'D += F * (uFront * length(W[0].xyz));'});for(let i=0;i<n;i++)NETKIT.pearl(pe,i,V(i),size(i),tint(i),G.deg[i]? .25+.5*G.deg[i]/most:.02,when(V(i)),255*D.nodes[i][6],0);
 let m=0;for(const l of D.links)m+=Math.min(3,l[2]);const link=new Uint16Array(m),th=NETKIT.silk(set,m,U,{sub:8,mid:true,ride,base:.42,sheen:.8,lit:.75,uniforms:more,head:HEAD,move:'A = iA.xyz; B = iB.xyz; A.x += iMid.x * uPull; B.x += iMid.y * uPull; col = mix(iOa.xyz, iOb.xyz, k);',last:'D = P + V * (uFront * sc); { float mid1 = sin(3.14159 * s); on *= 1.0 - 0.35 * mid1 * mid1; }'});
 {let k=0;D.links.forEach(([a,b,c],l)=>{
 const p=V(a),q=V(b),d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],s=Math.hypot(...d)||1,t=d.map(v=>v/s),N=Math.min(3,c);let up=[0,0,1];if(round){const x=p[0]+q[0],z=p[2]+q[2]+30,r=Math.hypot(x,z)||1;up=[x/r,0,z/r];}
 const e=up[0]*t[0]+up[1]*t[1]+up[2]*t[2];up=up.map((v,i)=>v-t[i]*e);const ul=Math.hypot(...up)||1;up=up.map(v=>v/ul);const x=[t[1]*up[2]-t[2]*up[1],t[2]*up[0]-t[0]*up[2],t[0]*up[1]-t[1]*up[0]],turn=(rnd()-.5)*.9,ca=tint(a).map(v=>v*.85),cb=tint(b).map(v=>v*.85);
 for(let h=0;h<N;h++){const y=turn+(h-(N-1)/2)*.34,z=.85+.25*rnd(),T=f=>[0,1,2].map(i=>t[i]+f*(up[i]*z+x[i]*y)),j=4*k,E=th.at,w=one*(.045+.035*N)*(h? .7:1);E.iA.set([...p,w],j);E.iB.set([...q,w],j);E.iTa.set([...T(1),0],j);E.iTb.set([...T(-1),0],j);E.iOa.set([...ca,0],j);E.iOb.set([...cb,0],j);E.iCol.set([255,255,255,NETKIT.b8(.10+.16*N)],j);E.iAux.set([0,255,255*Math.min(.6,when([(p[0]+q[0])/2,(p[1]+q[1])/2])),255*rnd()],j);E.iSee[k]=255;E.iMid.set([255*D.nodes[a][6],255*D.nodes[b][6],0,0],j);link[k++]=l;}
 });}
 const say=NETKIT.names(set,n,U,{ride,uniforms:more,head:HEAD,high:.046,move:'P.x += iAux.z * uPull;'}),tell=f=>say.say(D.nodes.map((q,i)=>[q[0],V(i),size(i)*1.1,q[3]<mid[0]&&half?-1:1,f(i),255*q[6],0])),weight=i=>.62+.38*Math.sqrt(G.deg[i]/most);tell(weight);
 L.g.add(th,pe,say);let was='',kept=0;
 function choose(sel){if(sel===was)return;was=sel;const i=sel.startsWith(o.net+':')?D.nodes.findIndex(q=>q[0]===sel.slice(o.net.length+1)):-1;if(i<0){if(kept)tell(weight);kept=0;return;}kept=1;const mine=new Set([i]);for(let k=G.off[i];k<G.off[i+1];k++)mine.add(G.to[k]);const w=U.uNet.value.w;NETKIT.choose(U,pe,th,k=>mine.has(k),k=>D.links[link[k]][0]===i||D.links[link[k]][1]===i);U.uNet.value.w=w;tell(k=>(k===i?1:mine.has(k)? .85:.10));}
 return Object.assign(set,{
 params:{['net_'+o.net]:0,net_node:0,net_link:0,net_sel:''},U,pos,n,pe,th,say,G,trip:o.TRIP,world0:o.world,nameOf:i=>o.net+':'+D.nodes[i][0],
 seen(){if(!half)return pos;const p=this.now||(this.now=new Float32Array(3*n));p.set(pos);for(let i=0;i<n;i++)p[3*i]+=D.nodes[i][6]*uPull.value;return p;},
 update(S,t,dt){
 const a=S['net_'+o.net]||0;if(!L.put(S)||a<=0){L.g.visible=false;return;}FX.of(set).uMelt.value=Math.min(FX.of(set).uMelt.value,a);choose(S.net_sel||'');if(o.pull)uPull.value=o.pull(t,L.lw);
 const u=U.uNet.value,h=Math.min(.1,dt||.016);u.x=S.net_node;u.y=S.net_link;u.z=.14;u.w+=Math.max(-h/.3,Math.min(h/.3,kept-u.w));const W=Math.pow(10,L.lw+.30)/(o.world.unit||1e-9),big=Math.pow(W/(4.4*far),.4);U.uNetB.value.x=big;
 },
 });
};
const NETCARD=(()=>{
 const nf=NETMAP.nf,upper=s=>s.charAt(0).toUpperCase()+s.slice(1),HANG={map:'net_map',cells:'net_cells',unit:'net_unit',touch:'net_touch',ending:'net_end'};
 const net=()=>{let best='',most=.5;for(const k in NETMAP.NETS){const a=NETSHOW.now['net_'+k];if(a>=most){most=a;best=k;}}return best;};
 const setOf=k=>{if(k==='body'||k==='organ')return GL.sets.net_body;const w=WINGS.on.get(WINGS.PLACE[NETSHOW.at.at]);return w&&w.up[HANG[k]||'net_small'];};
 const B=NETDATA.body,who=o=>B.names[B.organs.indexOf(o)]||o,low=s=>s.charAt(0).toLowerCase()+s.slice(1),of=o=>B.links.filter(l=>B.organs[l[0]]===o||B.organs[l[1]]===o).map(l=>[B.organs[l[0]]===o?B.organs[l[1]]:B.organs[l[0]],l[2]]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
 const list=L=>(L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1]);
 const globe=()=>{const w=WINGS.on.get('globe');return w&&w.W;};
 const FACTS={
 body:()=>({scans:B.scans,cancer:B.cancer,male:B.male,organs:B.organs.length,links:B.links.length,less:B.links.filter(l=>l[2]<0).length}),
 organ:()=>({name:o=>upper(who(o)),of,links:B.links.length,say:o=>{const L=of(o),a=L.filter(l=>l[1]>0).map(l=>low(who(l[0]))),b=L.filter(l=>l[1]<0).map(l=>low(who(l[0])));return[...(a.length?[`Together with it (blue): ${list(a)}.`]:[]),...(b.length?[`The other way (rose, broken): ${list(b)}.`]:[])];}}),
 cells:()=>{const C=NETDATA.cells;let r=0;for(let i=0;i<C.links.length;i+=3)r=Math.max(r,Math.hypot(C.pts[2*C.links[i]]-C.pts[2*C.links[i+1]],C.pts[2*C.links[i]+1]-C.pts[2*C.links[i+1]+1]));return{cells:C.pts.length/2,links:C.links.length/3,side:C.tile,reach:Math.ceil(r)};},
 routes:()=>{const w=globe();return w&&w.net.facts();},vienna:()=>{const w=globe();return w&&w.net.facts();},
 map:()=>NETPROT.facts(),
 unit:()=>(setOf('unit')||{}).facts,touch:()=>(setOf('touch')||{}).facts,
 };
 for(const k of['gate','gene','synapse','ending','arm','heart'])FACTS[k]=()=>({[k]:{nodes:NETDATA.small[k].nodes.length,links:NETDATA.small[k].links.length}});
 function node(sel){
 const[k,v]=sel.split(':');if(!v)return null;
 if(k==='map'){const i=NETPROT.find(v);if(i<0)return null;const c=NETPROT.card(i);return{name:c.name,tag:upper(c.address),lines:[`Its main address: ${low(c.address)}.${c.also.length?` Also seen: ${list(c.also.slice(0,3).map(low))}.`:''}`,`Known to meet ${nf(c.links)} other protein${c.links===1?'':'s'}${c.self?', and its own kind':''}.`,...(c.held?['The flu\'s own proteins are known to hold on to it.']:[])],more:c.partners.map(p=>['map:'+p,p]),all:c.links,source:'Links: Menche and others, Science 2015. Addresses: Human Protein Atlas.'};}
 if(k==='cell'){const s=setOf('cells'),i=+v;if(!s||!(i<s.n))return null;const d=s.G.deg[i];return{name:'One liver cell',tag:'',lines:[d?`${nf(d)} other cell${d===1?' lies':'s lie'} near enough to be joined to it.`:'No other cell lies near enough to be joined to it.'],more:[],all:d,source:'HistoPLUS, CC BY 4.0.'};}
 if(k==='air'){const w=globe(),i=w?w.net.find(v):-1;if(i<0)return null;const[code,city,land,d]=w.net.name(i);return{name:`${city} (${code})`,tag:'',lines:[`${land}. Direct flights to ${nf(d)} other airport${d===1?'':'s'}.`],more:w.net.mates(i).slice(0,12).map(j=>{const n=w.net.name(j);return['air:'+n[0],n[1]];}),all:d,source:'OpenFlights, ODbL.'};}
 if(k==='touch'){const s=setOf('touch'),i=+v;if(!s||!(i<s.n))return null;return{name:'One touch point',tag:'',lines:[`Another cell touches this one here. We don't know whose it is.`,`Along the branches it is ${nf(s.far[i])} thousandths of a millimetre to the cell's body.`],more:[],all:0,source:'H01, Shapson-Coe and others, Science 2024, CC BY 4.0.'};}
 if(k==='body'){const L=of(v);if(!L.length)return null;return{name:upper(who(v)),tag:'',lines:FACTS.organ().say(v),more:L.map(l=>['body:'+l[0],upper(who(l[0]))]),all:L.length,source:'Geist and others, Med 2025, CC BY 4.0.'};}
 const D=NETDATA.small&&NETDATA.small[k];if(!D)return null;const i=D.nodes.findIndex(n=>n[0]===v);if(i<0)return null;const P=D.links.filter(l=>l[0]===i||l[1]===i).map(l=>D.nodes[l[0]===i?l[1]:l[0]][0]);
 return{name:v,tag:'',lines:[D.nodes[i][1],`Joined to ${nf(P.length)} of the others here.`],more:P.slice(0,12).map(p=>[k+':'+p,p]),all:P.length,source:`Links: Menche and others, Science 2015. Place: ${D.nodes[i][2]}.`};
 }
 const fits=(sel,k)=>sel.split(':')[0]===(k==='cells'?'cell':k==='organ'?'body':k==='routes'?'air':k);
 function rows(sel,go){
 const k=net();if(!k)return null;const n=sel&&fits(sel,k)&&node(sel);
 if(n){const R=[{title:n.name,px:40,lh:50,lines:1,gap:8},{sub:n.lines.join(' '),px:28,lh:39,lines:5,col:'ink',gap:12}];if(n.more.length)R.push({head:n.all>n.more.length?`${n.more.length} of the ${nf(n.all)}`:'All of them',chips:()=>n.more.map(([s,l])=>({id:'mate:'+s,label:l,act:()=>go(s)})),px:22,h:46,gap:10});R.push({note:n.source,px:21,lh:28,lines:2,gap:8},{chips:[{id:'mate:all',label:'The whole network',act:()=>go('')}],px:24,h:52,gap:18});return R;}
 const f=FACTS[k]&&FACTS[k]();if(!f)return null;const o=k==='organ'?{organ:NETSHOW.at.organ||NETSHOW.at.at}:{flu:sel==='flu'};const c=NETMAP.card(k,f,o);
 const R=[{title:c.title,px:40,lh:50,lines:1,gap:8},{sub:c.lines.join(' '),px:28,lh:39,lines:7,col:'ink',gap:10}];if(c.count)R.push({sub:c.count,px:24,lh:34,lines:2,gap:8});R.push({note:c.source,px:21,lh:28,lines:3,gap:18});
 if(k==='map'&&NETSHOW.at.at==='nose')R.push({chips:[{id:'flu',label:`The ${nf(f.held)} the flu holds on to`,on:sel==='flu',act:()=>go(sel==='flu'?'':'flu')}],px:24,h:52,gap:18});
 return R;
 }
 const _i=typeof THREE==='undefined'?null:new THREE.Matrix4(),_o=_i&&new THREE.Vector3(),_d=_i&&new THREE.Vector3();
 function hit(ray){
 const k=net();if(k==='routes'){const w=globe(),i=w?w.net.pick(ray):-1;return i>=0?{sel:'air:'+w.net.name(i)[0],at:ray.at(3,new THREE.Vector3())}:null;}const s=k&&setOf(k);if(!s)return null;if(s.hit)return s.hit(ray);if(!s.pos)return null;const g=s.th.parent;g.updateWorldMatrix(true,false);_i.copy(g.matrixWorld).invert();_o.copy(ray.origin).applyMatrix4(_i);_d.copy(ray.direction).transformDirection(_i);
 const P=s.seen?s.seen():s.pos,i=NETMAP.pick([_o.x,_o.y,_o.z],[_d.x,_d.y,_d.z],P,P.length/3,s.near||.014,s.shown);if(i<0)return null;
 return{sel:k==='map'?'map:'+NETPROT.name(i):k==='cells'?'cell:'+i:s.nameOf(i),at:new THREE.Vector3(P[3*i],P[3*i+1],P[3*i+2]).applyMatrix4(g.matrixWorld)};
 }
 const name=sel=>{const n=sel&&node(sel);return n?[n.name,n.all?`: joined to ${nf(n.all)}`:'']:null;};
 return{net,rows,hit,name,node,facts:k=>FACTS[k]&&FACTS[k]()};
})();
SETS.net_body=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('net_body');if(late())yield;const L=TRIP.level(set,SETS.net_body.world);if(late())yield;const D=NETDATA.body;if(late())yield;const U=NETKIT.uni();if(late())yield;const AT=[0,.10,.26,.5,.74,.90,1];if(late())yield;const N=AT.length-1;if(late())yield;const fig={};if(late())yield;const uOn={value:new Float32Array(D.links.length)};if(late())yield;const uLit={value:new Float32Array(D.organs.length)};if(late())yield;
 const RNG=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};if(late())yield;const add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];if(late())yield;const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];if(late())yield;const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];if(late())yield;const len=a=>Math.hypot(a[0],a[1],a[2]);if(late())yield;const unit=a=>{const l=len(a)||1;return a.map(v=>v/l);};if(late())yield;const mm=p=>p.map(v=>v/1000);if(late())yield;const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};if(late())yield;
 const BLUE=['#9dbbe6','#86a6d8','#bcd2f2','#a9c6ea'];if(late())yield;const ROSE=['#d8857c','#c86d68','#e8a598','#dc9488'];if(late())yield;
 const order=D.links.map((l,i)=>i).sort((a,b)=>Math.abs(D.links[b][2])-Math.abs(D.links[a][2]));if(late())yield;const rank=[];if(late())yield;yield*inTurn(order,function*(l,i){rank[l]=i/(order.length-1);});
 const G='uniform vec2 uLook; uniform float uMuch, uOn['+D.links.length+'];';if(late())yield;const uMuch={value:1};if(late())yield;const uLook={value:new THREE.Vector2(0,0)};if(late())yield;
 const WIDE={thyroid:.03,lungs:.075,heart:.065,liver:.085,spleen:.045,pancreas:.035,kidneys:.045,adrenal:.02,intestine:.10,marrow:.045,muscle:.07};if(late())yield;
 for(const w of['w','m']){if(late())yield;
 const F=D[w],g=fig[w]=new THREE.Group(),many=F.links.reduce((s,l)=>s+l.a.length,0);
 const th=NETKIT.silk(set,many*N,U,{mid:true,sub:4,dash:4,sheen:.8,base:.42,lit:.35,uniforms:{uOn,uMuch,uLook},head:G,move:'much = uMuch; more = uOn[int(iMid.x * 255.0 + 0.5)]; phase = iMid.y; { float fz = mix(A.z, B.z, k); more *= mix(0.22, 1.0, smoothstep(-0.13, 0.06, fz)); col *= mix(0.62, 1.30, smoothstep(-0.05, 0.17, fz)); more *= mix(1.0, 0.62 * mix(iMid.z, iMid.w, k), uLook.y); }',
 last:'D = P + V * (0.16 * sc * uLook.x);'});
 const S=[];yield*inTurn(F.links,function*(l,k){for(let j=0;j<l.a.length;j++){if(late8())yield;S.push([(j+.5)/l.a.length,k,j]);}});S.sort((a,b)=>a[0]-b[0]);let i=0;const made=F.links.map((l,k)=>{
 const P=NETKIT.through(l.p.map(mm),40),long=P.reduce((s,p,j)=>(j?s+len(sub(p,P[j-1])):0),0),T=P.map((p,j)=>unit(sub(P[Math.min(40,j+1)],P[Math.max(0,j-1)]))),X=[unit(cross(T[0],[0,0,1]))];
 for(let j=1;j<=40;j++){const a=X[j-1],d=a[0]*T[j][0]+a[1]*T[j][1]+a[2]*T[j][2];X.push(unit(add(a,T[j],-d)));}
 const from=(o,p)=>{const Q=F.at[D.organs[o]].map(mm),j=Q.length>1&&len(sub(Q[1],p))<len(sub(Q[0],p))?1:0;return[Q[j],F.out[D.organs[o]][j]];};
 return{l,P,T,X,long,r:D.links[k][2],arch:Math.min(.042,.008+.10*long),A:from(D.links[k][0],P[0]),B:from(D.links[k][1],P[40]),rnd:RNG(k*977+5)};
 });
 for(const[,k,j]of S){if(late8())yield;
 const M=made[k],{l,P,T,X,long,r,arch,rnd}=M,n=l.a.length,hue=r>0?BLUE:ROSE,a=mm(l.a[j]),b=mm(l.b[j]),turn=2*Math.PI*rnd(),R=.0011*Math.sqrt(n)*Math.sqrt(rnd())*(rnd()<.1?2.1:1),spin=(.8+.5*rnd())*long/.3,w1=2*Math.PI*rnd(),w2=2*Math.PI*rnd(),pts=[],off=[],lift=[];
 const out=(p,[c,nrm])=>unit(add(sub(p,c),nrm,.06)),na=out(a,M.A),nb=out(b,M.B),high=.003+.005*rnd(),hides=[];
 const lie=(p,[c],e)=>{const v=sub(p,c),r=len(sub(e,c))*1.04+high,q=len(v)||1;return q<r?add(c,v,r/q):p;};
 yield*inTurn(AT,function*(t,m){
 const q=Math.round(40*t),Y=cross(T[q],X[q]),wob=1+.5*Math.sin(w1+5*t),c=turn+spin*2*Math.PI*t+.7*Math.sin(w2+4*t),ease=.55+1.7*Math.pow(Math.abs(2*t-1),2.2);let p=P[q];
 const ka=m===0?1:m===1? .52:0,kb=m===N?1:m===N-1? .52:0;if(ka){p=add(p,sub(add(a,na,m?high:0),p),ka);if(m)p=lie(p,M.A,a);}if(kb){p=add(p,sub(add(b,nb,m<N?high:0),p),kb);if(m<N)p=lie(p,M.B,b);}
 {let f=1;yield*inTurn(D.organs,function*(o,c){if(c===D.links[k][0]||c===D.links[k][1])return;for(const e of F.at[o]){if(late8())yield;f=Math.min(f,sm((Math.hypot(p[0]-e[0]/1000,p[1]-e[1]/1000)/WIDE[o]-.55)/.75));}});hides.push(Math.round(255*(.22+.78*f)));}
 const f=(1-ka)*(1-kb)*R*ease*wob;pts.push(p);off.push(add([X[q][0]*f*Math.cos(c),X[q][1]*f*Math.cos(c),X[q][2]*f*Math.cos(c)],Y,f*Math.sin(c)));lift.push(arch*Math.pow(Math.sin(Math.PI*t),1.4));
 });
 const thick=.00030*(.7+.6*rnd()),pieces=Math.max(2,Math.round(long/.062));
 i=NETKIT.lay(th,i,{pts,off,lift,w:[thick*.28,thick*.28,thick],col:hue[Math.floor(rnd()*4)],light:.3+.5*rnd(),when:.60*rank[k]+.10*rnd(),seed:r<0? .5+pieces/64:.2,mid:[k,Math.round(255*(.18*rnd())),0,0]});for(let m=0;m<N;m++){if(late8())yield;const j=4*(i-N+m);th.at.iMid[j+2]=hides[m];th.at.iMid[j+3]=hides[m+1];}
 }
 const spots=[];yield*inTurn(D.organs,function*(o,k){F.at[o].forEach((p,j)=>spots.push([k,add(mm(p),F.out[o][j],-.02)]))});const gl=FX.glow(set,spots.length,{fall:2.2,light:1,order:57,uniforms:{uLit,uNet:U.uNet},head:'uniform float uLit['+D.organs.length+']; uniform vec4 uNet;',move:'light *= uLit[int(iPos.w)] * smoothstep(0.0, 1.0, uNet.x); r = '+'fract(iPos.w) * 0.2;'});
 yield*inTurn(spots,function*([k,p],j){gl.at.iPos.set([...p,k+WIDE[D.organs[k]]/.2],4*j);gl.at.iCol.set([255,178,132,17],4*j);});gl.material.depthTest=false;
 const say=NETKIT.names(set,D.organs.length,U,{high:.052});g.add(gl,th,say);L.g.add(g);set[w]={th,gl,say};
 }if(late())yield;
 const id=o=>D.organs.indexOf(o);if(late())yield;const touch=(o,l)=>D.links[l][0]===o||D.links[l][1]===o;if(late())yield;const whole=set.w.th.geometry.instanceCount;if(late())yield;
 let told=null;if(late())yield;const tell=i=>{if(told===i)return;told=i;for(const w of['w','m'])set[w].say.say(i<0?[]:D.organs.map((o,k)=>{const p=mm(D[w].at[o][0]);return[D.names[k],p,WIDE[o]*.55,p[0]<0?-1:1,k===i?1:.86];}).filter((_,k)=>k===i||D.links.some(l=>(l[0]===i&&l[1]===k)||(l[1]===i&&l[0]===k))));};if(late())yield;
 return Object.assign(set,{
 params:{net_body:0,net_organ:0,net_node:0,net_link:0,net_sel:''},U,uOn,
 hit(ray){
 let best=null,least=1.15;for(const w of['w','m']){const g=fig[w];if(!g.visible)continue;g.updateWorldMatrix(true,false);const sc=g.matrixWorld.getMaxScaleOnAxis();D.organs.forEach(o=>{for(const p of D[w].at[o]){const v=new THREE.Vector3(...mm(p)).applyMatrix4(g.matrixWorld),d=Math.sqrt(ray.distanceSqToPoint(v))/(sc*WIDE[o]);if(d<least){least=d;best={sel:'body:'+o,at:v};}}});}
 return best;
 },
 update(S){
 const a=S.net_body||0,o=S.net_organ||0;if(!L.put(S)||a+o<=0){L.g.visible=false;return;}
 const V=TRIP.view,near=id(V.organ),sel=/^body:/.test(S.net_sel||'')?id(S.net_sel.slice(5)):-1,u=U.uNet.value,b=U.uNetB.value,W=Math.pow(10,V.lw+.30);uLit.value.fill(0);tell(sel);for(const w of['w','m'])set[w].say.uName.z=U.uNet.value.x*a;
 for(let l=0;l<D.links.length;l++){const x=uOn.value[l]=(a+o*+touch(near,l))*(sel<0||touch(sel,l)?1:.2);for(let c=0;c<2;c++){const k=D.links[l][c];uLit.value[k]=Math.max(uLit.value[k],x);}}
 uLook.value.set(S.hall_glass||0,Math.max(S.w_open||0,S.m_open||0)*(1-(S.hall_glass||0)));u.x=S.net_node;u.y=S.net_link;b.x=Math.max(1,Math.min(1.7,W/.8));b.y=Math.min(1,W/.8);
 const both=V.xr&&ROOT.w.on>.01&&ROOT.m.on>.01;uMuch.value=Math.max(1,Math.min(3,W/.7))*(both?2:1);for(const w of['w','m']){const g=fig[w],r=ROOT[w];g.visible=r.on>.01;if(g.visible)figureAt(w,g);set[w].th.geometry.instanceCount=N*Math.round(set[w].th.at.iSee.length/N*(both? .3:1)*(1-.4*uLook.value.y));}
 },
 });
});
SETS.net_body.world={unit:1,at:[0,0,0],lw:[2.2,1.6,-2.4,-2.6]};
const TIMELINE={"v":1,"chapters":[{"key":"hall","name":"The hall","a":0,"b":7}],"start":{},"ev":[{"t":0,"on":"camera","what":"cam","set":"trip","view":"default"},{"t":0.3,"on":"panel","what":"line","line":"hall.title"},{"t":0.3,"on":"panel","what":"line","line":"hall.lede"},{"t":0.8,"on":"panel","what":"line","line":"hall.two"},{"t":1.4,"on":"panel","what":"line","line":"hall.out"},{"t":1.8,"on":"panel","what":"line","line":"hall.go"},{"t":2,"on":"panel","what":"line","line":"hall.credits"}],"fp":"38cbafe4","narration":{"sync":[[0,0],[7.7,7]],"ends":{}}};
const TEXT={"langs":["en"],"strings":{"ch.hall":{"en":"The hall"},"hall.title":{"en":"Inside us"},"hall.lede":{"en":"Two people, and everything inside them at its true size"},"hall.two":{"en":"A woman and a man, both closed. Choose an organ, and we go in."},"hall.out":{"en":"Or go the other way: out through the roof, over Vienna, to the whole Earth."},"hall.go":{"en":"Look for yourself"},"hall.credits":{"en":"Bodies: MakeHuman (CC0). Organs: Human Reference Atlas (CC BY 4.0). What each size shows, and what is drawn, stands on its card."},"ch.explore":{"en":"Explore"},"scene.trip":{"en":"Inside us"},"scene.trip.about":{"en":"From the living Earth to a molecule in a cell, in one picture."},"tab.body":{"en":"The way"},"x.who":{"en":"Whose body"},"x.who.w":{"en":"Hers"},"x.who.m":{"en":"His"},"x.of.w":{"en":"of the woman"},"x.of.m":{"en":"of the man"},"x.deep":{"en":"Go all the way down"},"x.look":{"en":"The two"},"x.look.closed":{"en":"Closed"},"x.look.open":{"en":"Opened"},"x.look.glass":{"en":"Glass"},"x.pace":{"en":"Speed"},"x.pace.calm":{"en":"Calm"},"x.pace.normal":{"en":"Normal"},"x.pace.quick":{"en":"Quick"},"x.down":{"en":"On, all the way down"},"organ.liver":{"en":"Liver"},"organ.nose":{"en":"Nose"},"organ.heart":{"en":"Heart"},"organ.muscle":{"en":"Arm muscle"},"organ.brain":{"en":"Brain"},"x.the.w":{"en":"Her {0}"},"x.the.m":{"en":"His {0}"},"x.close":{"en":"See it close"},"x.down.virus":{"en":"On, down to a flu virus"},"x.down.nucleus":{"en":"On, down to the nucleus"},"x.net":{"en":"Network"},"x.net.on":{"en":"On"},"x.net.off":{"en":"Off"},"x.net.none":{"en":"No network here."},"x.net.near":{"en":"Go to {0}"},"x.step":{"en":"Zoom"},"x.out":{"en":"Out"},"x.in":{"en":"In"},"x.again":{"en":"Start again"},"x.coming":{"en":"{0} is coming"},"x.failed":{"en":"{0} could not be fetched"},"x.retry":{"en":"Try again"},"x.across":{"en":"{0} across"},"organ.lungs":{"en":"Lungs"},"organ.stomach":{"en":"Stomach"},"organ.spleen":{"en":"Spleen"},"organ.pancreas":{"en":"Pancreas"},"organ.kidneys":{"en":"Kidneys"},"organ.gut":{"en":"Small bowel"},"organ.colon":{"en":"Large bowel"},"organ.bladder":{"en":"Bladder"},"organ.uterus":{"en":"Womb"},"organ.prostate":{"en":"Prostate"},"stop.earth":{"en":"The Earth"},"stop.austria":{"en":"Austria"},"stop.vienna":{"en":"Vienna"},"stop.park":{"en":"The park"},"stop.hall":{"en":"The hall"},"stop.figurines":{"en":"As figurines"},"stop.liver.lobule":{"en":"Its lobules"},"stop.liver.cell":{"en":"One liver cell"},"stop.liver.nucleus":{"en":"The nucleus"},"stop.liver.helix":{"en":"DNA"},"stop.nose.palate":{"en":"Inside the nose"},"stop.nose.carpet":{"en":"The moving lawn"},"stop.nose.virus":{"en":"A flu virus"},"stop.nose.nucleus":{"en":"The nucleus"},"stop.nose.gate":{"en":"A gate in its skin"},"stop.heart.net":{"en":"The net of cells"},"stop.heart.cell":{"en":"One heart cell"},"stop.heart.rod":{"en":"A rod of muscle"},"stop.heart.motors":{"en":"The motors"},"stop.heart.motor":{"en":"One motor"},"card.earth.title":{"en":"The living Earth"},"card.earth.text":{"en":"Everybody we know lives on this ball. Somewhere on it, in a hall in Vienna, a woman and a man are standing. We go to them."},"card.earth.n1":{"en":"Across | 12,742 km"},"card.earth.is":{"en":"Land, clouds and city lights: NASA satellite pictures."},"card.austria.title":{"en":"Down to Austria"},"card.austria.text":{"en":"The Alps come in from the west and end here, at the Danube. Where the last hills meet the river lies Vienna."},"card.austria.is":{"en":"Sentinel-2 cloudless 2016 by EOX (modified Copernicus data), CC BY 4.0."},"card.vienna.title":{"en":"Vienna"},"card.vienna.text":{"en":"Two million people live here, on both sides of the Danube. The green wedge between its arms is the Prater, and that is where we are going."},"card.vienna.is":{"en":"City: basemap.at and Stadt Wien, data.wien.gv.at (CC BY 4.0). The evening is ours."},"card.park.title":{"en":"The park"},"card.park.text":{"en":"An evening in the Prater, with the big Ferris wheel over the trees. The white roof below us is our hall."},"card.park.is":{"en":"The hall is drawn: it does not stand there."},"card.hall.title":{"en":"Two of us"},"card.hall.text":{"en":"A woman and a man, as large as life. Point at one of them, or choose an organ here, and we go in."},"card.hall.is":{"en":"Bodies: MakeHuman (CC0). Organs: Human Reference Atlas (CC BY 4.0)."},"card.close.text":{"en":"We have the shape of this organ and its place among the others, nothing deeper yet."},"card.close.is":{"en":"Organ: Human Reference Atlas (CC BY 4.0), fitted into our two bodies."},"card.liver.title":{"en":"The liver"},"card.liver.text":{"en":"The largest organ inside us, tucked up under the ribs on the right. While we rest, about a quarter of our blood is on its way through it."},"card.liver.n1":{"en":"Weight | about 1.5 kg"},"card.liver.is":{"en":"Organ: Human Reference Atlas (CC BY 4.0)."},"card.liver.lobule.title":{"en":"Small six-sided houses"},"card.liver.lobule.text":{"en":"The liver is built from about a million of these, all alike. Blood seeps in at the corners and leaves through the vein in the middle."},"card.liver.lobule.n1":{"en":"One of them | about 1 mm across"},"card.liver.lobule.is":{"en":"Drawn after textbook anatomy, at true size."},"card.liver.cell.title":{"en":"One liver cell"},"card.liver.cell.text":{"en":"A chemical works with more than a thousand power stations: the orange beans. The violet ball in the middle keeps the plans."},"card.liver.cell.n1":{"en":"Across | about 25 µm"},"card.liver.cell.is":{"en":"Drawn after electron micrographs; the numbers of its parts are thinned out."},"card.liver.nucleus.title":{"en":"Inside the nucleus"},"card.liver.nucleus.text":{"en":"Two metres of DNA lie in here, wound round millions of small spools. Some of it is packed tight, some lies open to be read."},"card.liver.nucleus.n1":{"en":"Across | about 7 µm"},"card.liver.nucleus.is":{"en":"The packing is a model, drawn at true size."},"card.liver.helix.title":{"en":"DNA"},"card.liver.helix.text":{"en":"Two strands wound round each other, and between them the letters. Three thousand million pairs of them write out one of us."},"card.liver.helix.n1":{"en":"Thick | 2 nm"},"card.liver.helix.is":{"en":"Shape from the Protein Data Bank; colours are ours. This is as far as our pictures of the liver go."},"card.nose.title":{"en":"The nose"},"card.nose.text":{"en":"About ten thousand litres of air pass through here every day. The folds inside warm it, wet it and catch the dust."},"card.nose.is":{"en":"Head cut down the middle: drawn after anatomy, at true size."},"card.nose.inside.title":{"en":"Behind the nostrils"},"card.nose.inside.text":{"en":"Three folds hang in the airway like curtains, so that all the air brushes past a warm, wet wall."},"card.nose.inside.is":{"en":"Drawn after anatomy, at true size."},"card.nose.carpet.title":{"en":"The moving lawn"},"card.nose.carpet.text":{"en":"Most cells of the lining carry some two hundred tiny hairs. Ten times a second they beat, and sweep the slime, with all that sticks in it, down the throat."},"card.nose.carpet.n1":{"en":"One hair | 7 µm long"},"card.nose.carpet.is":{"en":"Drawn after electron micrographs of human airways. This is a healthy nose."},"card.nose.virus.title":{"en":"A flu virus arrives"},"card.nose.virus.text":{"en":"It cannot fly, swim or walk; somebody breathed it out, and here it lands. Its hooks feel for the sugars on the cell."},"card.nose.virus.n1":{"en":"Across | about 0.12 µm"},"card.nose.virus.is":{"en":"Hook and scissors: PDB 3LZG and 4B7R. Numbers: Harris et al. 2006. This is as far as our pictures of the nose go; the rest is told in The stowaway."},"card.nose.nucleus.title":{"en":"The cell’s nucleus"},"card.nose.nucleus.text":{"en":"Under the hairs lies the cell itself, and deep in it the nucleus with its plans. It is here that a flu virus wants to go."},"card.nose.nucleus.n1":{"en":"Across | about 7 µm"},"card.nose.nucleus.is":{"en":"Drawn after electron micrographs. This is as far as our pictures go here."},"card.heart.title":{"en":"The heart"},"card.heart.text":{"en":"A muscle the size of a fist. It beats about a hundred thousand times a day and never takes a day off."},"card.heart.n1":{"en":"Beats in a lifetime | about 3 thousand million"},"card.heart.is":{"en":"Organ: Human Reference Atlas (CC BY 4.0)."},"card.heart.wall.title":{"en":"The wall of the heart"},"card.heart.wall.text":{"en":"Under a little fat, and the vessels that feed it, lies nothing but muscle. When it tightens, the blood is pressed out into the body."},"card.heart.wall.is":{"en":"Drawn after anatomy, at true size."},"card.heart.net.title":{"en":"A net of cells"},"card.heart.net.text":{"en":"The cells of the heart branch and hold on to each other. What excites one runs on into the next, and so they all pull as one."},"card.heart.net.is":{"en":"Drawn after micrographs; the net is ours."},"card.heart.cell.title":{"en":"One heart cell"},"card.heart.cell.text":{"en":"Its stripes are thousands of short pulling pieces, one behind the other. Between them lie the power stations, more than in any other muscle."},"card.heart.cell.n1":{"en":"Long | about 0.1 mm"},"card.heart.cell.is":{"en":"Drawn after electron micrographs, at true size."},"card.heart.rod.title":{"en":"A rod of muscle"},"card.heart.rod.text":{"en":"Thick threads lie between thin ones. When the muscle pulls, neither gets shorter: they slide past each other."},"card.heart.rod.n1":{"en":"One pulling piece | about 2 µm"},"card.heart.rod.is":{"en":"Threads in their true order and spacing; drawn from measured structures."},"card.heart.motors.title":{"en":"Rows of motors"},"card.heart.motors.text":{"en":"Out of every thick thread stick nearly six hundred small heads, in pairs. Each is a motor that can take hold of the thin thread beside it."},"card.heart.motors.is":{"en":"Shapes from the Protein Data Bank, in their measured order."},"card.heart.motor.title":{"en":"One motor"},"card.heart.motor.text":{"en":"It takes hold, pulls, and lets go: one step of a few millionths of a millimetre. Every heartbeat is made of nothing else."},"card.heart.motor.n1":{"en":"One step | 5 to 10 nm"},"card.heart.motor.is":{"en":"Shape from the Protein Data Bank; the pace is ours. This is as far as our pictures of the heart go."},"card.brain.title":{"en":"The brain"},"card.brain.text":{"en":"A kilo and a half of soft, folded tissue. The grey rim, a few millimetres thick, does most of what we call thinking."},"card.brain.n1":{"en":"Nerve cells | about 86 thousand million"},"card.brain.is":{"en":"Organ: Human Reference Atlas (CC BY 4.0)."},"card.muscle.title":{"en":"The arm’s muscle"},"card.muscle.text":{"en":"The biceps bends the elbow. It can only pull, never push: the muscle behind the arm brings it back."},"card.muscle.is":{"en":"Organ: drawn after anatomy, at true size."}}};
const SET_ORDER=['trip','hall','shell','organs','net_body'];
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
const panelSays=()=>({amber:['hall.two'],values:{}});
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
const COLLAB_V=1;
const restOf=o=>WAYS[o].rest||(WAYS[o].hand+.22),endOf=id=>id.split('.');
const OUTSTOPS=[['earth',99],['austria',5.7],['vienna',3.9],['park',2.3]],hasT=k=>Object.prototype.hasOwnProperty.call(TEXT.strings,k),upper=s=>s.charAt(0).toUpperCase()+s.slice(1),bodyOf=(w,o)=>T('x.the.'+w,T('organ.'+o).toLowerCase());
const NAMED=new Map();
function stopsOf(end){
 const id=end+(BODY.xr?'*':'');let L=NAMED.get(id);if(L)return L;const[w,o,f]=endOf(end),W=o&&WAYS[o];L=OUTSTOPS.map(([k,lw])=>({key:k,end:'hall',lw:Math.min(lw,TREE.TOP),name:()=>T('stop.'+k)}));
 if(BODY.xr)L.push({key:'figurines',end:'hall',lw:TREE.figurines,name:()=>T('stop.figurines')});L.push({key:'hall',end:'hall',lw:TREE.home,name:()=>T('stop.hall')});
 if(W){L.push({key:o,end:w+'.'+o,lw:restOf(o),name:()=>bodyOf(w,o)});if(!W.building&&!W.short)for(const k in W.stops){const p=k.split('/'),n=p.pop();if(p.length&&p[0]!==f)continue;L.push({key:o+'.'+n,end:p.length||!f?end:w+'.'+o,lw:W.stops[k],name:()=>T('stop.'+o+'.'+n)});}}
 L.sort((a,b)=>b.lw-a.lw);NAMED.set(id,L);return L;
}
const comes=to=>{const L=stopsOf(to[0]),lw=HAND.lw,down=to[1]<lw;let s=null;for(const x of L)if(down?x.lw<lw-.05:x.lw>lw+.05){s=x;if(down)break;}return(s||L[BODY.stop]).name();};
const stopAt=(L,lw)=>{let i=0;while(i+1<L.length&&lw<(L[i].lw+L[i+1].lw)/2)i++;return i;};
function stopGo(s){bodyGo(s.end==='hall'?'hall':HAND.end.startsWith(s.end)?HAND.end:s.end,s.lw);}
function bodyStep1(d){
 const L=stopsOf(HAND.end),at=HAND.riding?HAND.goal:HAND.lw;let to=null;if(d<0){for(const s of L)if(s.lw>at+.04)to=s;}else to=L.find(s=>s.lw<at-.04)||null;
 if(!to&&d>0&&HAND.end==='hall')return goPress(X.sel&&WAYS[X.sel]?X.sel:DEEP5[0]);if(to)stopGo(to);
}
const DEEP5=Object.keys(WAYS).filter(o=>!WAYS[o].short),CLOSE=Object.keys(WAYS).filter(o=>WAYS[o].short);
const CARDS=[[99,'earth'],[6.2,'austria'],[4.7,'vienna'],[3.05,'park'],[1,'hall']];
function cardNow(){
 const lw=TRIP.own.lw,[,o,f]=endOf(HAND.rail.id);let k='hall';for(const[l,c]of CARDS)if(lw<l)k=c;if(o&&lw<-.3)k=WAYS[o].short?'close':o;if(o)for(const[l,c,g]of WAYS[o].cards||[])if(lw<l&&(!g||g===f))k=c;
 return k;
}
function cardRows(){
 if(X.net&&!NETSHOW.off){const N=NETCARD.rows(X.sel,netPress);if(N)return N;}
 const k=BODY.card||'hall',o=endOf(X.at)[1],c=k==='close'?[bodyOf(X.who,o),T('card.close.text'),'close']:[hasT(`card.${k}.title`)?T(`card.${k}.title`):WAYS[k]?bodyOf(X.who,k):hasT('stop.'+k)?T('stop.'+k):'',hasT(`card.${k}.text`)?T(`card.${k}.text`):'',k],n=[1,2,3].filter(i=>hasT(`card.${k}.n${i}`)).map(i=>T(`card.${k}.n${i}`).split('|').map(s=>s.trim()));
 const R=[{title:c[0],px:40,lh:50,lines:1,gap:8}];if(c[1])R.push({sub:c[1],px:29,lh:41,lines:5,col:'ink',gap:n.length?14:10});if(n.length)R.push({stats:n,kw:330,gap:4});if(hasT(`card.${c[2]}.is`))R.push({note:T(`card.${c[2]}.is`),px:23,lh:32,lines:3,gap:24});
 const lost=WINGS.failed(o);if(lost)R.push({note:T('x.failed',o?bodyOf(X.who,o):T('stop.'+(lost==='globe'?'earth':'vienna'))),px:23,lh:32,lines:2,gap:6},{chips:[{id:'again',label:T('x.retry'),act:()=>{WINGS.again(lost);renderAll();}}],px:26,h:56});
 const off=X.net&&NETSHOW.off;if(off){R.push({note:T('x.net.none')+' '+(off.why||''),px:22,lh:30,lines:3,gap:8});if(off.near&&off.near.at)R.push({chips:[{id:'near',label:T('x.net.near',off.near.label||''),act:()=>bodyNear(off.near)}],px:22,h:46});}
 return R;
}
function bodyNear(n){const[,o]=endOf(HAND.end),at=n.at==='hall'?'hall':(X.who+'.'+n.at+(n.fork?'.'+n.fork:''));try{bodyGo(at,n.w-.30);}catch(e){bodyGo('hall',TREE.home);}}
const crumbs=()=>{const L=stopsOf(X.at),i=Math.min(BODY.stop,L.length-1);return L.slice(0,i+1).filter(s=>s.key!=='austria'&&s.key!=='park'&&s.key!=='figurines'||s===L[i]);};
const crumbRow={
 html:()=>`<div class="crumbs" style="display:flex;flex-wrap:wrap;gap:2px 5px;align-items:baseline;font-size:13px;margin:2px 0 10px">${crumbs().map((s,i,A)=>(i===A.length-1?`<b style="color:var(--cyan,#46d9ff)">${esc(s.name())}</b>`:`<button type="button" data-act="crumb" data-v="${i}" style="all:unset;cursor:pointer;color:var(--muted);padding:3px 0;text-decoration:underline;text-decoration-color:rgba(149,166,189,.35);text-underline-offset:3px">${esc(s.name())}</button><span style="opacity:.5">\u203a</span>`)).join('')}<span style="margin-left:auto;color:var(--muted);white-space:nowrap">${esc(T('x.across',BODY.wide))}</span></div>`,
 get acts(){const o={};crumbs().forEach((s,i)=>{o[`data-act="crumb" data-v="${i}"`]=()=>stopGo(s);});return o;},
 draw(ctx,P,x,y,W){
 const L=crumbs(),wide=T('x.across',BODY.wide);setFont(ctx,vfont(26));const room=textW(ctx,wide)+26;ctx.textAlign='right';ctx.fillStyle=VC.muted;ctx.fillText(wide,x+W,y+6);ctx.textAlign='left';let cx=x,cy=y;
 L.forEach((s,i)=>{const last=i===L.length-1;setFont(ctx,vfont(26,last?700:400));const t=s.name(),w=textW(ctx,t);if(cx+w>x+W-(cy===y?room:0)&&cx>x){cx=x;cy+=46;}const id='crumb:'+i;ctx.fillStyle=last?VC.cyan:P.hover===id?'#ffffff':VC.muted;ctx.fillText(t,cx,cy+6);if(!last){ctx.fillStyle='rgba(149,166,189,0.4)';ctx.fillRect(cx,cy+40,w,1);P.regions.push({id,x:cx-6,y:cy-6,w:w+12,h:52,fn:()=>stopGo(s)});cx+=w+12;ctx.fillStyle=VC.faint;ctx.fillText('\u203a',cx,cy+5);cx+=24;}});
 return cy-y+66;
 },
};
const PANES={
 body:()=>[
 crumbRow,...cardRows(),
 {seg:T('x.who'),items:()=>['w','m'].map(w=>({id:'who:'+w,label:T('x.who.'+w),on:X.who===w,act:()=>bodyWho(w)})),h:62,gap:20},
 {head:T('x.deep'),chips:()=>DEEP5.map(o=>({id:'go:'+o,label:T('organ.'+o),on:endOf(X.at)[1]===o,act:()=>goPress(o)})),px:28,h:62,gap:10},
 {when:()=>{const o=endOf(X.at)[1];return!!o&&!WAYS[o].short;},chips:()=>{const[w,o,f]=endOf(X.at),F=Object.keys(WAYS[o].forks||{});return F.length?F.map(k=>({id:'deep:'+k,label:T('x.down.'+k),on:f===k,act:()=>bodyDown(k)})):[{id:'deep',label:T('x.down'),act:()=>bodyDown()}];},px:26,h:58,gap:20},
 {when:()=>HAND.lw>-1.45,head:T('x.close'),chips:()=>CLOSE.filter(o=>WAYS[o].figs.includes(X.who)).map(o=>({id:'go:'+o,label:T('organ.'+o),on:endOf(X.at)[1]===o,act:()=>goPress(o)})),px:24,h:52,gap:20},
 {seg:T('x.pace'),items:()=>PACES.map(k=>({id:'pace:'+k,label:T('x.pace.'+k),on:HAND.speed===k,act:()=>{HAND.speed=k;sfxAct('step','trip',null);renderAll();}})),h:62},
 ],
 bar:()=>[
 {seg:T('x.look'),items:()=>LOOKS.map(k=>({id:'look:'+k,label:T('x.look.'+k),on:lookSeen()===k,act:()=>bodyLook(k)}))},
 {seg:T('x.net'),items:()=>[['on',true],['off',false]].map(([k,v])=>({id:'net:'+k,label:T('x.net.'+k),on:X.net===v,act:()=>bodyNet(v)}))},
 {seg:T('x.step'),same:true,items:()=>[{id:'out',label:T('x.out'),act:()=>bodyStep1(-1)},{id:'in',label:T('x.in'),act:()=>bodyStep1(1)}]},
 ],
};
//#use statsHtml~2 segHtml itemAttrs
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst XS STEP orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl
//#use xOk~2 xApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
//#use _rc pickAt
const X={tab:TABS[0][0],scene:SCENES[0][0],ctl:{},t0:0,turn:'off',...xFirst()};
const handOn=t=>handOf(t,{gate:WINGS.gate,wide:WINGS.wide});let TREE=TREES.page,HAND=handOn(TREE);
const BODY={xr:false,eye:0,open:0,glass:0,net:0,kind:{},dark:0,next:null,veil:null,told:'',sent:0,hands:{page:HAND},first:true,waited:0,say:{},mode:''};
BODY.stop=0;BODY.card='hall';BODY.opened=false;BODY.wide='';BODY.lwas=0;const KINDS=['open','head','skull','arm'];for(const w of['w','m'])for(const k of KINDS)BODY.kind[w+k]=0;
const sm01=x=>(x<=0?0:x>=1?1:x*x*(3-2*x)),toward=(a,b,d)=>(a<b?Math.min(b,a+d):Math.max(b,a-d));
function bodyHand(){
 const xr=!!(XR.on||GL.seat),up=XR.on?GL.rig.position.y:1.6,eye=!xr?0:up>.9&&up<2.1?Math.round(up*20)/20:1.6;
 if(xr===BODY.xr&&eye===BODY.eye)return;
 const end=HAND.end,home=end==='hall'&&Math.abs(HAND.goal-TREE.home)<.02,lw=HAND.goal,pace=HAND.speed;BODY.xr=xr;BODY.eye=eye;TREE=TREES.of(xr,eye);HAND=handOn(TREE);HAND.speed=pace;HAND.jump(end,home?TREE.home:lw);told(true);
}
function told(quiet){X.at=HAND.end;X.lw=Math.round(1000*HAND.goal)/1000;if(X.at!=='hall')X.who=X.at[0];if(!quiet)renderAll();}
function bodyGo(end,lw,sound='whoosh'){HAND.go(end,lw);told();if(sound)sfxAct(sound,'trip',null,{dur:.8});}
function bodySkip(end,lw){BODY.next=[end,lw];}
function bodyJump(end,lw){HAND.jump(end,lw);for(const k in BODY.kind)BODY.kind[k]=0;const[w,o]=endOf(end);if(o)BODY.kind[w+(WAYS[o].opens||'open')]=1;told();}
function bodyStand(end,lw,twist){bodyHand();HAND.twist=twist||0;bodyJump(end,lw);BODY.dark=0;BODY.next=null;}
function goPress(o,w=X.who){
 const end=w+'.'+o,lw=restOf(o),here=endOf(HAND.end)[0]===w&&endOf(HAND.end)[1]===o;
 if(here&&HAND.riding){bodySkip(HAND.end,HAND.goal);return;}
 if(here&&Math.abs(HAND.lw-lw)<.06){bodyDown();return;}bodyGo(end,lw);
}
function bodyDown(fork){const[w,o,f]=endOf(HAND.end);if(!o||WAYS[o].short)return;const F=Object.keys(WAYS[o].forks||{}),end=F.length?`${w}.${o}.${fork||f||F[0]}`:HAND.end;bodyGo(end,TREE.rail(end).bottom);}
function bodyNet(v){if(X.net===v)return;X.net=v;X.sel='';sfxAct(v?'rise':'whoosh','trip',null,{dur:1.2});renderAll();}
function bodyWho(w){if(X.who===w)return;X.who=w;const[a,o,f]=endOf(HAND.end);if(o)bodyGo([w,o,f].filter(Boolean).join('.'),HAND.goal);else{sfxAct('step','trip',null);renderAll();}}
const lookSeen=()=>(X.look!=='closed'?X.look:BODY.opened?'open':X.net?'glass':'closed');
function bodyLook(k){if(k==='closed'&&X.look===k&&X.net&&!BODY.opened)return bodyNet(false);if(k==='closed'&&BODY.opened){X.look=k;bodyGo('hall',TREE.home);return;}if(X.look===k)return;X.look=k;sfxAct(k==='glass'?'rise':'whoosh','trip',null,{dur:1.6});renderAll();}
function bodyNudge(d,at){if(BODY.next||BODY.dark>.3)return;if(d>0)bodyAim(at);HAND.nudge(d,at);told(true);}
const _ac=[0,0,0],_am={at:[0,0,0],q:[0,0,0,1],k:1};
function bodyAim(at){
 const lw=HAND.lw,o0=endOf(HAND.end)[1];if(lw>.55||lw<-.28||(o0&&lw<TREE.home-.12))return;let best='',least=1e9;
 if(!at){if(!o0)best=X.who+'.'+(X.sel&&WAYS[X.sel]?X.sel:'heart');}
 else for(const w of['w','m'])for(const o of DEEP5){mountOf(w,o,_am);seen(_am.at,_ac);const e=w+'.'+o,d=Math.hypot(_ac[0]-at[0],_ac[1]-at[1])*(e===HAND.end? .7:1);if(d<least){least=d;best=e;}}
 if(best&&!HAND.end.startsWith(best)){HAND.aim(best);X.who=best[0];}
}
function bodyMove(dt){
 {const r=HAND.rail;BODY.opened=!!r.organ&&HAND.lw<-.3;}
 bodyHand();const c=orbit.cur;orbit.to=null;
 if(Math.abs(c[2]-3.6)>1e-5&&dt>0){const v=clamp(-Math.log(c[2]/3.6)/(1.5*dt),-1,1);if(v>0)bodyAim(null);HAND.push(v);BODY.pushed=true;c[2]=3.6;}else if(BODY.pushed){BODY.pushed=false;HAND.let();told();}
 if(c[0]||c[1]){HAND.turn(-c[0],c[1]);c[0]=c[1]=0;}c[3]=c[4]=c[5]=0;
 if(!BODY.veil){BODY.veil=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshBasicMaterial({color:0x05070b,side:THREE.BackSide,transparent:true,depthTest:false,depthWrite:false,fog:false}));BODY.veil.renderOrder=2000;BODY.veil.frustumCulled=false;BODY.veil.visible=false;GL.scene.add(BODY.veil);}
 const ar=LOOK.o.ar,to=BODY.next||[HAND.end,HAND.riding?HAND.goal:HAND.lw],[,o1,f1]=endOf(to[0]),Q=WINGS.view;BODY.waits=BODY.next?WINGS.busy(to[0],to[1]):HAND.held!==null?Math.max(.01,WINGS.busy(HAND.end,HAND.held-.02),WINGS.busy('hall',HAND.held+.02)):0;
 Q.organ=o1||'';Q.fork=f1||'';Q.from=HAND.rail.organ||'';Q.fromFork=HAND.rail.fork||'';Q.lw=HAND.lw;Q.skip=!!BODY.next;Q.net=X.net;Q.goal=BODY.next?to[1]:HAND.held!==null?HAND.held+(HAND.held<HAND.lw+.01?-.4:.4):HAND.riding?HAND.goal:Math.abs(HAND.lw-BODY.lwas)>1e-4?HAND.lw+1.5*Math.sign(HAND.lw-BODY.lwas):HAND.lw;BODY.lwas=HAND.lw;
 WINGS.step(dt,BODY.xr,BODY.waits>0,BODY.dark>=1);
 if(BODY.next&&(BODY.dark>=1||ar)&&!BODY.waits){const[e,lw]=BODY.next;BODY.next=null;bodyJump(e,lw);}
 BODY.dark=clamp(BODY.dark+(BODY.next&&!BODY.waits?dt/.22:-dt/.5),0,1);BODY.veil.visible=BODY.dark>.002&&!ar;BODY.veil.material.opacity=sm01(BODY.dark);if(BODY.veil.visible){BODY.veil.position.setFromMatrixPosition(GL.camera.matrixWorld);BODY.veil.scale.setScalar(Math.max(1,3*GL.camera.near));}
 HAND.step(Math.min(dt,.05));
 const n=performance.now();if(BODY.wheel&&n-BODY.wheel>200){BODY.wheel=0;told();}
 const L=stopsOf(HAND.end);BODY.stop=stopAt(L,HAND.lw);BODY.card=cardNow();const said=HAND.end+'|'+HAND.rail.id+'|'+BODY.stop+'|'+BODY.card+'|'+(X.net?(NETSHOW.off?NETSHOW.off.why:NETCARD.net()+X.sel):'')+'|'+BODY.opened+WINGS.failed(HAND.rail.organ)+'|'+(Math.abs(HAND.v)<.02?(BODY.wide=LADDER.long(Math.pow(10,HAND.lw+.3))):'');if(BODY.told!==said&&n-BODY.sent>150){BODY.sent=n;BODY.told=said;renderAll();}
 const fail=WINGS.failed(endOf(to[0])[1]),wait=BODY.waits>0&&(BODY.waited+=dt)>.35;if(!(BODY.waits>0))BODY.waited=0;const o=BODY.say;o.stops=L;o.now=BODY.stop;o.end=HAND.end==='hall'?TREE.home:TREE.rail(HAND.end).bottom;o.lw=HAND.lw;o.on=APP.mode==='explore'?1:0;o.say=(fail&&(BODY.next||HAND.held!==null))||wait?T(fail?'x.failed':'x.coming',upper(comes(to))):'';o.share=fail?0:BODY.waits;LADDER.step(o);
 if(APP.mode!==BODY.mode){if(APP.mode==='story'&&BODY.mode){X.look='closed';X.net=false;X.sel='';if(HAND.end!=='hall'||Math.abs(HAND.lw-TREE.home)>.02)bodySkip('hall',TREE.home);}BODY.mode=APP.mode;if(APP.mode==='explore')$('#btnMode').textContent=T('x.again');}
}
function bodyStep(S,dt){
 const P=HAND.pose,lw=P[3],O=TRIP.own,V=TRIP.view,r=HAND.rail,a=P[4]*D2R/2,b=P[5]*D2R/2,sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b);
 O.u=1;O.n++;O.f[0]=P[0];O.f[1]=P[1];O.f[2]=P[2];O.lw=lw;O.q[0]=sa*cb;O.q[1]=ca*sb;O.q[2]=sa*sb;O.q[3]=ca*cb;
 V.P=P;V.end=HAND.end;V.who=r.who;V.organ=r.organ;V.fork=r.fork;V.lw=lw;V.xr=BODY.xr;V.ar=!!LOOK.o.ar;V.tip=r.tip(lw);V.look=X.look;V.net=X.net;
 BODY.open=toward(BODY.open,X.look==='open'?1:0,dt/(X.look==='open'?2.4:1.8));BODY.glass=toward(BODY.glass,X.look==='glass'||(X.net&&X.look==='closed')?1:0,dt/1.8);
 BODY.net=toward(BODY.net,X.net?1:0,dt/2.2);V.netOn=sm01(BODY.net);
 const kind=r.organ?r.who+(r.W.opens||'open'):'',deep=sm01((-.15-lw)/.4),leave=sm01((-.5-lw)/.15),glass=sm01(BODY.glass),open=sm01(BODY.open);
 ['w','m'].forEach((w,i)=>{
 const R=ROOT[w],on=P[8+i],other=P[9-i];R.turn=P[6+i];R.y=FITS.plinth+P[10];R.q[1]=Math.sin(R.turn*D2R/2);R.q[3]=Math.cos(R.turn*D2R/2);R.on=1-leave*sm01(other*1.2);
 for(const k of KINDS){const n=w+k;BODY.kind[n]=toward(BODY.kind[n],n===kind?1:0,dt/1.2);const by=sm01(BODY.kind[n])*deep*sm01(on*1.25);S[w+'_'+k]=k==='open'?Math.max(open,by):by;}
 S[w+'_glass']=glass;S['plinth_'+w]=R.turn;
 });
 V.nets=NETSHOW.step(V,X.net,X.net?X.sel:'',dt);Object.assign(S,V.nets);
 WINGS.drive(S,V,dt);S.hall_glass=glass;S.hall_roof=sm01((lw-.1)/.25)*(1-sm01((lw-.8)/.4));bodyPick(S,r,lw,dt);
}
function bodyPick(S,r,lw,dt){const K=BODY.keys||(BODY.keys=MODELS.meta('organs').keys),o=r.organ&&r.W.short?r.organ:'',up=o?sm01((-.35-lw)/.3):0;if(up>0)BODY.pick=K.indexOf(o)+1;S.org_lift=up;S.org_pick=up>0?BODY.pick:0;}
BODY.wait=()=>{const[,o,f]=endOf(HAND.end);return o?!WINGS.ready(o,f||'')&&!WINGS.failed(o):WINGS.busy('hall',HAND.lw)>0;};
function bodyFirst(){
 const h=new URLSearchParams(location.hash.slice(1)),num1=(k,d)=>{const v=parseFloat(h.get(k));return Number.isFinite(v)?v:d;};
 let at=h.get('at')||'hall';if(WAYS[at.split('.')[0]])at='w.'+at;try{TREES.page.rail(at);}catch(e){at='hall';}
 const o=endOf(at)[1];if(LOOKS.includes(h.get('look'))){X.look=h.get('look');BODY.open=+(X.look==='open');BODY.glass=+(X.look==='glass');}
 if(PACES.includes(h.get('pace')))HAND.speed=h.get('pace');if(h.get('at')||h.get('lw')){const l=num1('lw',o?restOf(o):TREE.home);bodyJump(at,l);if(WINGS.busy(at,l)){bodyJump('hall',TREE.home);BODY.next=[at,l];}}
 if(h.get('turn')||h.get('tilt')){HAND.turn(num1('turn',0),num1('tilt',0));for(let i=0;i<60;i++)HAND.step(1/60);}
 if(!h.get('t'))NEXT_OPEN=()=>APP.enterExplore();
}
let NEXT_OPEN=null;
function collabState(){const o={v:COLLAB_V,who:X.who,at:X.at,lw:X.lw,look:X.look,net:X.net,sel:X.sel};if(X.ts)o.ts=X.ts;if(X.h)o.h=1;return o;}
function collabApply(v){
 if(!v||typeof v!=='object'||v.v!==COLLAB_V)return;const at=typeof v.at==='string'&&(v.at==='hall'||TREE.ends().includes(v.at))?v.at:X.at,lw=Number.isFinite(v.lw)?v.lw:X.lw;
 if(v.who==='w'||v.who==='m')X.who=v.who;if(LOOKS.includes(v.look))X.look=v.look;if(typeof v.net==='boolean')X.net=v.net;if(typeof v.sel==='string')X.sel=v.sel;X.ts=Number.isFinite(v.ts)&&v.ts>0?Math.round(v.ts):0;X.h=v.h===1?1:0;
 if(at!==X.at||Math.abs(lw-X.lw)>5e-4){HAND.go(at,lw);X.at=at;X.lw=lw;}renderAll();
}
const collabView=()=>null;function collabSetView(){}
const _pm=new THREE.Matrix4(),_po=new THREE.Vector3(),_pd=new THREE.Vector3(),_pq=[0,0,0],_pt={at:[0,0,0],q:[0,0,0,1],k:1},SPOT={liver:.085,heart:.06,nose:.08,brain:.085,muscle:.07};
function seen(p,o){const Q=TRIP.own,w=Math.pow(10,Q.lw);_pq[0]=(p[0]-Q.f[0])/w;_pq[1]=(p[1]-Q.f[1])/w;_pq[2]=(p[2]-Q.f[2])/w;return TRIP.turn(Q.q,_pq,o);}
function pickWith(rc){
 if(BODY.dark>.2)return null;const g=GL.sets.trip.group;g.updateWorldMatrix(true,false);_pm.copy(g.matrixWorld).invert();if(X.net){const h=NETCARD.hit(rc.ray);if(h){h.at.applyMatrix4(_pm);return{net:h.sel,at:[h.at.x,h.at.y,h.at.z]};}}
 if(TRIP.own.lw>.9||TRIP.own.lw<-1)return null;_po.copy(rc.ray.origin).applyMatrix4(_pm);_pd.copy(rc.ray.direction).transformDirection(_pm);
 const c=[0,0,0],w0=Math.pow(10,TRIP.own.lw);let best=null,least=1;
 for(const w of['w','m'])if(ROOT[w].on>.5)for(const o of DEEP5){mountOf(w,o,_pt);seen(_pt.at,c);const x=c[0]-_po.x,y=c[1]-_po.y,z=c[2]-_po.z,t=x*_pd.x+y*_pd.y+z*_pd.z,e=Math.sqrt(Math.max(0,x*x+y*y+z*z-t*t))/Math.max(SPOT[o]/w0,.05);if(t>0&&e<least){least=e;best={who:w,organ:o,at:c.slice()};}}
 return best;
}
const pickPos=p=>p.at,pickText=p=>p.net?NETCARD.name(p.net)||['','']:(WINGS.fore(p.organ),[T('organ.'+p.organ),' '+T('x.of.'+p.who)]);
function netPress(sel){if(X.sel===sel)return;X.sel=sel;sfxAct('step','trip',null);renderAll();}
function choosePick(p){
 if(!p){if(X.net&&X.sel)netPress('');return;}$('#tip').style.opacity=0;if(p.net){const o=p.net.slice(5);if(p.net===X.sel&&p.net.startsWith('body:')&&WAYS[o])goPress(o);else netPress(p.net);return;}if(X.who!==p.who)X.who=p.who;goPress(p.organ,p.who);}
function bodyPoint(mx,my){_m2.set(mx/window.innerWidth*2-1,-(my/window.innerHeight)*2+1);_rc.setFromCamera(_m2,GL.camera);const r=_rc.ray,t=-r.origin.z/(r.direction.z||-1);return[clamp(r.origin.x+t*r.direction.x,-2.5,2.5),clamp(r.origin.y+t*r.direction.y,-1.5,1.5)];}
function bindCanvas(){
 const cv=GL.canvas,tip=$('#tip'),pts=new Map();let down=null,pinch=0;
 cv.addEventListener('pointerdown',ev=>{
 pts.set(ev.pointerId,[ev.clientX,ev.clientY]);cv.setPointerCapture(ev.pointerId);down={x:ev.clientX,y:ev.clientY,moved:false,went:HAND.riding||Math.abs(HAND.v)>.03};HAND.touch();told(true);
 if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);down.moved=true;}
 });
 cv.addEventListener('pointermove',ev=>{
 if(pts.has(ev.pointerId)){
 const p=pts.get(ev.pointerId),dx=ev.clientX-p[0],dy=ev.clientY-p[1];pts.set(ev.pointerId,[ev.clientX,ev.clientY]);tip.style.opacity=0;
 if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch>0&&d>0)bodyNudge(Math.log10(d/pinch),bodyPoint((a[0]+b[0])/2,(a[1]+b[1])/2));pinch=d;return;}
 if(down&&Math.hypot(ev.clientX-down.x,ev.clientY-down.y)>4)down.moved=true;if(down&&down.moved)HAND.turn(dx*.25,dy*.2);return;
 }
 if(ev.pointerType==='touch')return;const p=pickAt(ev.clientX,ev.clientY);cv.style.cursor=p?'pointer':'grab';
 if(p){const[b,r]=pickText(p);tip.innerHTML=`<b>${esc(b)}</b>${esc(r)}`;tip.style.transform=`translate(${ev.clientX+14}px, ${ev.clientY+12}px)`;tip.style.opacity=1;}else tip.style.opacity=0;
 });
 const end=ev=>{pts.delete(ev.pointerId);if(pts.size<2&&pinch){pinch=0;told();}if(down&&!down.moved&&!down.went&&ev.type==='pointerup')choosePick(pickAt(ev.clientX,ev.clientY));else if(down)told();if(!pts.size)down=null;};
 cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);cv.addEventListener('pointerleave',()=>{tip.style.opacity=0;});
 cv.addEventListener('wheel',ev=>{ev.preventDefault();const u=ev.deltaMode===1?33:ev.deltaMode===2?100:1;bodyNudge(-clamp(ev.deltaY*u,-150,150)/1100,bodyPoint(ev.clientX,ev.clientY));BODY.wheel=performance.now();},{passive:false});
 document.addEventListener('keydown',ev=>{if(ev.target.closest('input, textarea'))return;if(ev.key==='+'||ev.key==='=')bodyNudge(.1,null);else if(ev.key==='-'||ev.key==='_')bodyNudge(-.1,null);});
}
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrCap xrRecenterAsk xrRecenter xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
function xrZoom(f){bodyNudge(-Math.log10(f)*2,null);}
function xrPlaceLife(v){
 const cx=0,cy=0,dc=1.26,gx=cx+XR.globeOff.x,gy=cy+XR.globeOff.y,gz=-dc+XR.globeOff.z;_xq.setFromAxisAngle(_xX,0);XR.hitR=1.15;XR.target.set(0,0,0);XR.globeBase.set(cx,cy,-dc);
 xrFace(_xq2,gx,0,gz);GL.world.quaternion.copy(_xq2).multiply(_xq);XR.R=xrCap(1.25*XR.baseR*XR.size,gx,gy,gz,0);GL.world.scale.setScalar(XR.R);GL.world.position.set(gx,gy,gz);return true;
}
function xrLifeHome(){const a=38*D2R,d=1.02;XR.panelHome.p.set(-Math.sin(a)*d,-.30,-Math.cos(a)*d);XR.panelHome.yaw=a;XR.panelGroup.scale.setScalar(.82);}
const xrSize=d=>1.25*XR.baseR*clamp(Math.pow(3.6/d,0.85),0.12,10);
const XR_NEAREST=1.2;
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
//#use drawTabPane drawPane flow head~2 vSlider
//#use sigFoot drawFoot
//#use stats~3
//#use drawFootX~2 sigFootX
//#use drawSeg
const sigMainXS=()=>[BODY.told,HAND.speed];
const xrModeBtn=story=>(story?null:[T('x.again'),170]);
function drawExplorePane(ctx,P,x,y,W){drawTabPane(ctx,P,x+6,y+6,W-12,P.h-24);}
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
function frameView(v,dt,xr){bodyMove(dt);return REST;}
function frameSets(at,S,t,dt,xr){
 if(at==='before'){bodyStep(S,dt);TRIP.drive(S);}
 else{NETSHOW.lay(GL.sets);if(HOST.bench&&HOST.bench.ab)benchHide(HOST.bench.ab(KEY+'.hide',''));}
}
function loadAlso(at){if(at==='explore')bodyFirst();else if(at==='gone')WINGS.dispose();}
})),void(function(){
});
