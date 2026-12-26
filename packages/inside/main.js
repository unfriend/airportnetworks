//#from e1_head
HOST.register('inside',(function STORY(HOST){
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
const KEY='inside';
const pkgUrl=file=>(HOST.pkgUrl?HOST.pkgUrl(KEY,file):`packages/${KEY}/${file}`);
const pkgMeta=()=>(HOST.packages&&HOST.packages.get(KEY))||(HOST.meta&&HOST.meta(KEY))||null;
//#use CARD TURN MODELS LENS FXK fxMakers FXMELT wayPath fxLight
const SETS={};
const TEMPO=[[0,'']];
const MARK={"rest":5.8};
const FACTS=(()=>({tall:[167,182]}))();
const FITS={"plinth":0.06,"w":{"x":-0.55,"tall":1.658,"site":{"liver":[-0.0692,1.1194,0.0593],"heart":[0.0452,1.2264,0.0601],"muscle":[-0.1763,1.1675,0.0407],"brain":[0.0387,1.6575,0.0258],"nose":[-0.0063,1.5025,0.0608]},"arm":{"shoulder":[-0.1533,1.2944,0.0162],"elbow":[-0.1952,1.0636,0.0062],"wrist":[-0.2075,0.858,0.0596]}},"m":{"x":0.55,"tall":1.824,"site":{"liver":[-0.0694,1.2692,0.0916],"heart":[0.0478,1.3663,0.0791],"muscle":[-0.2163,1.2972,0.0507],"brain":[0.0373,1.8141,0.0486],"nose":[-0.0077,1.6591,0.0836]},"arm":{"shoulder":[-0.1903,1.438,0.0283],"elbow":[-0.2375,1.182,0.0145],"wrist":[-0.2526,0.9295,0.0801]}}};
const WAYS={};
const TREE_POSE=11;
function treeOf({fit,ways,xr=false,eye=1.4}){
 const D=Math.PI/180,{min,max,abs,log10,hypot,pow,exp,cos,sin}=Math,cl=(v,a,b)=>(v<a?a:v>b?b:v),sm=x=>{x=cl(x,0,1);return x*x*x*(x*(6*x-15)+10);};
 const N=TREE_POSE,pose=()=>new Float64Array(N),R=6371000;
 const yaw=lw=>(xr?0:cl(8*(lw-1.1),0,47)),HALL=xr?[[0,eye/.45,0],0,0]:[[0,.93,0],.02,3.5],HOME=xr?[[0,eye,.74],-.35,0]:null;
 const RISE=xr?eye/.45+.2/.45-1.6:0,rise=lw=>RISE*sm((lw+.33)/.33)*sm((.55-lw)/.5);
 const TRUNK=[[6.95,[0,-R,0],42],[6.7,[0,-R,0],90],[6.0,[0,0,0],90],[5.7,[0,0,0],90],[3.7,[0,0,0],55],[2.6,[0,0,0],52],[1.5,[0,.4,0],42],[.75,[0,xr?2:1,0],29],[.3,[0,xr?2.6:.97,0],xr?8:12],[HALL[1],HALL[0],HALL[2]]];
 const TOP=TRUNK[0][0],CLEAR=-.95;
 const SLOW=[[.75,.28,.6]];
 const rails=new Map(),fig=w=>fit[w],turnY=(v,d,o)=>{const c=cos(d*D),s=sin(d*D),x=v[0],z=v[2];o[0]=c*x+s*z;o[1]=v[1];o[2]=c*z-s*x;return o;};
 const intoFig=(w,W,organ,p,o)=>{const S=fig(w).site[organ],k=(W.size&&W.size[w])||1;turnY(p,W.face||0,o);for(let c=0;c<3;c++)o[c]=S[c]+k*o[c];return o;};
 const intoWorld=(w,p,d,o,up=0)=>{turnY(p,d,o);o[0]+=fig(w).x;o[1]+=fit.plinth+up;return o;};
 function rail(id){
 let r=rails.get(id);if(r)return r;
 const[who,organ,fork]=id.split('.'),W=organ&&ways[organ],one=who==='w'||who==='m';
 if(one&&organ&&!W)throw Error('no way to '+id);
 const keys=TRUNK.map(k=>({lw:k[0],f:k[1],p:k[2],y:yaw(k[0]),a:0}));if(HOME)keys.push({lw:HOME[1],f:HOME[0],p:HOME[2],y:0,a:0});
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
 for(let c=0;c<3;c++)o[c]=wt[c]/sw;o[3]=lw;o[4]=p/s;o[5]=y/s;const th=theta(lw);o[6]=who==='w'?th:0;o[7]=who==='m'?th:0;o[8]=who==='w'?a/s:0;o[9]=who==='m'?a/s:0;o[10]=rise(lw);return o;
 }};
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
 hand:-1.0,turn:-93,face:93,size:{w:.92,m:.95},
 keys:[[-.7,[0,-.012,-.02],8],[-1.0,[0,-.004,-.006],9],[-1.5,B(0,-400),-4],[-2.2,B(20,-1050),-24],[-2.6,B(40,-1000),-28],[-3.2,B(60,-700),-28],[-3.7,B(40,-745),-28],[-4.2,B(88,-768),-28],[-4.7,B(...T),-28],[-7.7,B(...T),-28]],
 marks:[['brain',.16]],stops:{},
 };
}
{
 const UM=1e-6,NM=1e-9;
 WAYS.nose={
 hand:-.6,turn:-90,face:90,clear:-.6,
 keys:[[-.62,[-.045,-.012,0],3],[-1.02,[-.035,-.012,0],3],[-1.36,[-.024,.002,0],5],[-1.9,[-.004,.002,0],8],[-2.5,[0,.0004,0],12],[-3.9,[0,0,0],25],[-4.4,[0,5*UM,0],25],[-4.68,[0,6*UM,0],23]],
 forks:{
 virus:{from:-4.45,keys:[[-4.7,[0,5*UM,0],23],[-5.6,[0,.4*UM,0],16],[-6.6,[6*NM,80*NM,0],12],[-7.1,[12*NM,72*NM,0],10]]},
 nucleus:{from:-4.6,keys:[[-4.95,[0,-6*UM,-1*UM],17],[-5.45,[1.2*UM,-16*UM,-3.6*UM],11],[-5.8,[1.3*UM,-17*UM,-4*UM],10]]},
 },
 marks:[['head',.23],['nose',.05],['aircell',1.8e-5],['hair',7*UM],['virus',1.2e-7],['hook',1.35e-8]],
 stops:{palate:-1.3,carpet:-4.5,'virus/virus':-7.1,'nucleus/nucleus':-5.8},
 };
}
WAYS.heart={
 hand:-1.2,turn:0,building:true,
 keys:[[-.7,[0,0,0],2],[-1.1,[0,0,0],2]],
 marks:[['heart',.12]],stops:{},
};
WAYS.liver={
 hand:-1.5,turn:0,
 keys:[[-.75,[0,0,0],2],[-1.15,[0,0,0],0],[-1.6,[0,0,-.004],0],[-2.5,[0,0,-.006],0],[-8.7,[0,0,-.006],0]],
 marks:[['liver',.16],['lobule',1.1e-3],['cell',2.5e-5],['nucleus',7e-6],['nucleosome',1.1e-8],['helix',2e-9]],
 stops:{lobule:-3.05,cell:-4.95,nucleus:-5.6,helix:-8.7},
};
WAYS.muscle={
 hand:-1.0,turn:28,building:true,
 keys:[[-.6,[0,0,0],2],[-.95,[0,0,0],2]],
 marks:[['biceps',.2]],stops:{},
};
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
 for(const[a,b,k]of TREE.SLOW)c*=1-(1-k)*sm(-_q[3],-a-.2,-a)*sm(_q[3],b-.2,b);return c;
 }
 H.step=dt=>{
 last.set(base);let to=goal;H.held=null;
 if(o.gate&&to>s){const r=W.to,g=W.at(to,_q)[3],gl=o.gate(r,g);if(g<gl){const x=max(s,W.where(gl));if(x<to){to=x;H.held=gl;}}}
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
TRIP.view={P:null,end:'hall',who:'',organ:'',fork:'',lw:.02,xr:false,root:ROOT};
const figureAt=(w,g)=>{const r=ROOT[w];g.position.set(r.x,r.y,r.z);g.quaternion.set(r.q[0],r.q[1],r.q[2],r.q[3]);};
const mountOf=(()=>{
 const v=[0,0,0],D=Math.PI/180;
 return(w,organ,o)=>{const W=WAYS[organ],r=ROOT[w],a=(r.turn+(W.face||0))*D/2;TREES.page.intoFig(w,W,organ,[0,0,0],v);TREES.page.intoWorld(w,v,r.turn,o.at,r.y-FITS.plinth);o.q[0]=o.q[2]=0;o.q[1]=Math.sin(a);o.q[3]=Math.cos(a);o.k=(W.size&&W.size[w])||1;return o;};
})();
const TREES={page:treeOf({fit:FITS,ways:WAYS}),xr:null,of(xr,eye){if(!xr)return TREES.page;if(!TREES.xr||Math.abs(TREES.xr.eye-eye)>.02)TREES.xr=treeOf({fit:FITS,ways:WAYS,xr:true,eye});return TREES.xr;}};
const FX=fxLight({cuts:FXMELT});
function lookMore(o,xr){if(!xr)o.back*=GL.fit;}
SETS.trip=inSlices(function*(K){const set=K.newSet('trip');if(late())yield;return Object.assign(set,{params:{trip_at:0},anchors:{origin:[0,0,0]},labels:[],controls:[],explore:()=>({}),cam:{default:[0,0,3.6,0,0,0]},update(){}});});
SETS.hall=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('hall');if(late())yield;const L=TRIP.level(set,SETS.hall.world);if(late())yield;const hue=(g,f)=>{const n=g.attributes.position.count,c=new Float32Array(3*n),p=g.attributes.position;for(let i=0;i<n;i++){const v=f(p.getX(i),p.getY(i),p.getZ(i));c.set([v,v,v*1.02],3*i);}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;};if(late())yield;
 FX.of(set).gain(.8,.8,.5).fog(14,.02);if(late())yield;
 const floor=new THREE.Mesh(hue(new THREE.CircleGeometry(15,64).rotateX(-Math.PI/2),(x,y,z)=>.52-.3*Math.min(1,Math.hypot(x,z)/15)),(late()?(yield):0,FX.solid(set,{rough:.5,near:1})));if(late())yield;
 const wall=new THREE.Mesh(hue(new THREE.CylinderGeometry(15,15,7.2,48,1,true).translate(0,3.6,0),(x,y,z)=>.16+.06*Math.sin(Math.atan2(x,z)*24)),(late()?(yield):0,FX.solid(set,{rough:.8,side:THREE.BackSide})));if(late())yield;
 const base=['w','m'].map(w=>{const m=new THREE.Mesh(hue(new THREE.CylinderGeometry(.45,.47,1,48).translate(0,-.5,0),(x,y,z)=>.7+.06*Math.sign(Math.sin(12*Math.atan2(x,z)))),FX.solid(set,{rough:.5}));L.g.add(m);return[w,m];});if(late())yield;
 floor.name='floor';if(late())yield;wall.name='wall';if(late())yield;L.g.add(floor,wall);if(late())yield;
 return Object.assign(set,{
 mood:{top:'#2a2d33',low:'#1c1e22',pool:'#5b6068',size:1.4},params:{hall_a:1,hall_glass:0,hall_roof:0,plinth_w:0,plinth_m:0},
 update(S){if(!L.put(S))return;for(const[w,m]of base){figureAt(w,m);m.scale.y=Math.max(.01,ROOT[w].y);}FX.of(set).gain(.8-.5*S.hall_glass,.8-.6*S.hall_glass,.5);},
 });
});
SETS.hall.world={unit:1,at:[0,0,0],lw:[2.2,1.6,-1.15,-1.35]};
SETS.shell=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('shell');if(late())yield;const L=TRIP.level(set,SETS.shell.world);if(late())yield;const fig={};if(late())yield;
 FX.of(set).gain(.9,.9,.6);if(late())yield;
 for(const w of['w','m']){if(late())yield;
 const g=fig[w]=new THREE.Group(),T=FITS[w].tall,k=T/1.74,share={value:1},face={value:1},ball={value:new THREE.Vector4()},whole=FX.solid(set,{col:w==='w'?'#e9e4dc':'#dcdfe2',rough:.6,wrap:.3,near:1,part:share}),front=FX.solid(set,{col:'#e9e4dc',rough:.6,wrap:.3,near:1,part:face});
 const part=(r,h,x,y,z,m=whole,rz=0)=>{const a=new THREE.Mesh(new THREE.CapsuleGeometry(r*k,h*k,8,24),m);a.position.set(x*k,y*k,z*k);a.rotation.z=rz;g.add(a);return a;};
 const trunk=part(.15,.36,0,1.18,0,front),head=part(.095,.07,0,1.6,.01,front);trunk.scale.z=.75;part(.055,.08,0,1.46,0);part(.145,.1,0,.93,0).scale.z=.8;
 for(const s of[-1,1]){if(late8())yield;part(.048,.5,.235*s,1.14,0,whole,.06*s);part(.075,.72,.09*s,.46,0);part(.045,.1,.09*s,.05,.05).rotation.x=Math.PI/2;}
 L.g.add(g);Object.assign(g.userData,{share,face});
 }if(late())yield;
 return Object.assign(set,{
 mood:{top:'#2a2d33',low:'#1c1e22',pool:'#5b6068',size:1.4},params:Object.fromEntries(['w','m'].flatMap(w=>['open','glass','head','skull','arm'].map(k=>[w+'_'+k,0])).concat([['shell_a',1]])),
 update(S){if(!L.put(S))return;for(const w of['w','m']){const g=fig[w],on=ROOT[w].on;g.visible=on>0;if(!g.visible)continue;figureAt(w,g);g.userData.share.value=on*(1-.75*S[w+'_glass'])*(1-.8*L.win(-.7,-1.1));g.userData.face.value=on*(1-.85*Math.max(S[w+'_open'],S[w+'_glass'],S[w+'_head'],S[w+'_skull']));}},
 });
});
SETS.shell.world={unit:1,at:[0,0,0],lw:[2.2,1.6,-1.35,-1.6]};
SETS.organs=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('organs');if(late())yield;const L=TRIP.level(set,SETS.organs.world);if(late())yield;const fig={};if(late())yield;const SHOW={liver:['#7a2a20',.075],heart:['#a03028',.05],nose:['#c98b86',.02],brain:['#c9a79a',.07],muscle:['#a8453c',.035]};if(late())yield;
 FX.of(set).gain(1,.9,.8);if(late())yield;
 for(const w of['w','m']){if(late())yield;const g=fig[w]=new THREE.Group();for(const k in SHOW){if(late8())yield;const[c,r]=SHOW[k],s=FITS[w].site[k],m=new THREE.Mesh(new THREE.SphereGeometry(r,40,24),(late()?(yield):0,FX.solid(set,{col:c,rough:.35,coat:.5,grain:{tile:3,scale:26,bump:.3,col:.25},near:1})));m.position.set(s[0],s[1],s[2]-r);g.add(m);}L.g.add(g);}if(late())yield;
 return Object.assign(set,{
 mood:{top:'#2a2d33',low:'#1c1e22',pool:'#5b6068',size:1.4},params:{organs_a:1,org_pick:0,org_lift:0},
 update(S){if(!L.put(S))return;for(const w of['w','m']){const g=fig[w];g.visible=ROOT[w].on>.5&&Math.max(S[w+'_open'],S[w+'_glass'],S[w+'_head'],S[w+'_skull'],S[w+'_arm'])>.02;if(g.visible)figureAt(w,g);}},
 });
});
SETS.organs.world={unit:1,at:[0,0,0],lw:[.9,.8,-1.5,-1.8]};
const BR=(()=>{
 const UM=1e-6,TILT=40,D=Math.PI/180,q=[Math.sin(TILT*D/2),0,0,Math.cos(TILT*D/2)];
 const of=(x,y,z)=>{const o=[0,0,0];wayPath.turn(q,[x*UM,y*UM,z*UM],o);return o;},T=[110.1,-774.6,.3];
 const hi=!/OculusBrowser|Quest|Pico|Wolvic|Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)&&!/[?#&]headset\b/.test(location.href)&&(navigator.deviceMemory||8)>=4;
 let B=TRIP,sync=()=>{};
 if(typeof mountOf==='function'){
 B=wayPath([[0,[0,0,0],1,[0,0,0,1]],[10,[0,0,0],1,[0,0,0,1]]],{far:40});const M={at:[0,0,0],q:[0,0,0,1],k:1},d=[0,0,0],f=[0,0,0],a=new THREE.Quaternion(),b=new THREE.Quaternion();
 sync=S=>{const V=TRIP.view,on=V.organ==='brain',P=TRIP.pose(S.trip_at||0),o=B.own;o.u=1;if(!on){o.lw=9;o.n++;return;}mountOf(V.who,'brain',M);for(let c=0;c<3;c++)d[c]=P.f[c]-M.at[c];wayPath.back(M.q,d,f);for(let c=0;c<3;c++)o.f[c]=f[c]/M.k;o.lw=P.lw-Math.log10(M.k);a.set(P.q[0],P.q[1],P.q[2],P.q[3]);b.set(M.q[0],M.q[1],M.q[2],M.q[3]);a.multiply(b);o.q[0]=a.x;o.q[1]=a.y;o.q[2]=a.z;o.q[3]=a.w;o.n++;};
 }
 const level=(set,w)=>{const L=B.level(set,w),put=L.put;L.put=S=>{sync(S);return put(S);};return L;};
 const files={},KIND={int16:Int16Array,uint8:Uint8Array,float32:Float32Array,uint16:Uint16Array,int32:Int32Array,uint32:Uint32Array,int8:Int8Array};
 function cel(giver,file){
 const k=giver+'/'+file;if(files[k])return files[k];const F=files[k]={ready:false,error:null},url=typeof HOST!=='undefined'&&HOST.pkgUrl?HOST.pkgUrl(giver,'data/'+file+'.bin'):pkgUrl('../'+giver+'/data/'+file+'.bin');
 fetch(url).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();}).then(b=>{const n=new DataView(b).getUint32(4,true);F.head=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,n)));F.at=8+n;F.b=b;F.ready=true;}).catch(e=>{F.error=new Error(`${giver}'s ${file} could not be read: ${e.message}`);});
 F.array=n=>{const a=F.head.arrays[n];return new KIND[a.t](F.b,F.at+a.o,a.n);};
 F.mesh=n=>{const m=F.head.meshes[n],A=(T,o)=>new T(F.b,F.at+o,m.n*4),ix=new Uint32Array(m.i),b=new Uint8Array(F.b,F.at+m.ix,m.ib);for(let i=0,p=0,h=0;i<m.i;i++){let v=b[p++],c=v&127,s=7;while(v>127){v=b[p++];c|=(v&127)<<s;s+=7;}const x=h-(c&1?-(c+1)/2:c/2);ix[i]=x;if(x>=h)h=x+1;}return{n:m.n,s:m.s,c:m.c,p:A(Int16Array,m.p),nr:A(Int8Array,m.nr),col:A(Uint8Array,m.co),lit:A(Uint8Array,m.l),ix};};
 return F;
 }
 return{UM,q,of,T,hi,level,cel,trip:()=>B};
})();
SETS.br_block=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const set=K.newSet('br_block');if(late())yield;const L=BR.level(set,SETS.br_block.world);if(late())yield;const F=BR.hi?'br_wall':'br_wall_s';if(late())yield;const M=MODELS.meta(F);if(late())yield;const P=M.plates;if(late())yield;const N=P.length;if(late())yield;const D=Math.PI/180;if(late())yield;const s=Math.sin(M.pitch*D);if(late())yield;const c=Math.cos(M.pitch*D);if(late())yield;
 FX.of(set).gain(1,1,.9);if(late())yield;
 const tex=(k,n)=>{const t=MODELS.tex(F,k+P[n].k);t.anisotropy=8;return t;};if(late())yield;const C=P.map((p,i)=>tex('c',i));if(late())yield;const H=P.map((p,i)=>tex('n',i));if(late())yield;
 const nx=BR.hi?144:128;if(late())yield;const ny=BR.hi?104:96;if(late())yield;const pos=new Float32Array((nx+1)*(ny+1)*3);if(late())yield;const nor=new Float32Array(pos.length);if(late())yield;const ix=new Uint32Array(nx*ny*6);if(late())yield;const bow=(u,w)=>w*(.42*u+.58*u*u*u);if(late())yield;
 for(let j=0,i=0;j<=ny;j++){if(late())yield;for(let k=0;k<=nx;k++,i+=3){if(late8())yield;pos[i]=bow(k/nx*2-1,6.2);pos[i+1]=bow(1-j/ny*2,4.6);nor[i+2]=1;}}if(late())yield;
 for(let j=0,i=0;j<ny;j++){if(late())yield;for(let k=0;k<nx;k++){if(late8())yield;const a=j*(nx+1)+k,b=a+1,d=a+nx+1,e=d+1;ix[i++]=a;ix[i++]=d;ix[i++]=b;ix[i++]=b;ix[i++]=d;ix[i++]=e;}}if(late())yield;
 const geo=new THREE.BufferGeometry();if(late())yield;geo.setAttribute('position',new THREE.BufferAttribute(pos,3));if(late())yield;geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(late())yield;geo.setIndex(new THREE.BufferAttribute(ix,1));if(late())yield;
 const U={uC0:{value:C[0]},uC1:{value:C[0]},uH0:{value:H[0]},uH1:{value:H[0]},uA0:{value:new THREE.Vector4()},uA1:{value:new THREE.Vector4()},uHt:{value:new THREE.Vector4()},uMix:{value:0},uLod:{value:new THREE.Vector2()},uBr:{value:new THREE.Matrix3()}};if(late())yield;
 const wall=new THREE.Mesh(geo,(late()?(yield):0,FX.solid(set,{col:'#000000',rough:.42,near:1,uniforms:U,
 head:'uniform highp sampler2D uC0, uC1, uH0, uH1; uniform highp vec4 uA0, uA1, uHt; uniform highp float uMix; uniform highp vec2 uLod; uniform highp mat3 uBr; varying highp vec2 vG; float brIn(vec2 u) { vec2 e = smoothstep(vec2(0.5), vec2(0.40), abs(u - 0.5)); return e.x * e.y * uMix; }',
 move:`vG = p.xy; vec2 u0 = uA0.xy + vec2(p.x, -p.y) * uA0.zw, u1 = uA1.xy + vec2(p.x, -p.y) * uA1.zw; float h = uHt.x + uHt.y * textureLod(uH0, u0, uLod.x).b, h1 = uHt.z + uHt.w * textureLod(uH1, u1, uLod.y).b; h = mix(h, h1, brIn(u1)); h = h < 0.0 ? -0.55 * (1.0 - exp(h / 0.55)) : min(h, 0.1); p += vec3(0.0, ${s.toFixed(5)}, ${c.toFixed(5)}) * h;`,
 body:`vec2 u0 = uA0.xy + vec2(vG.x, -vG.y) * uA0.zw, u1 = uA1.xy + vec2(vG.x, -vG.y) * uA1.zw; float w1 = brIn(u1); vec3 c0 = texture2D(uC0, u0).rgb, n0 = texture2D(uH0, u0).rgb; vec4 one = vec4(1.0);
if (w1 > 0.002) { vec3 c1 = texture2D(uC1, u1).rgb, n1 = texture2D(uH1, u1).rgb; c0 = mix(c0, c1, w1); n0 = mix(n0, n1, w1); }
if (n0.b < 0.03 || max(abs(u0.x - 0.5), abs(u0.y - 0.5)) > 0.5) discard;
m.emi = c0 * c0; vec2 t = n0.xy * 2.0 - 1.0; float tz = sqrt(max(1.0 - dot(t, t), 0.05)); m.n = normalize(vec3(t.x, t.y * ${c.toFixed(5)} + tz * ${s.toFixed(5)}, tz * ${c.toFixed(5)} - t.y * ${s.toFixed(5)})); m.n = normalize(uBr * m.n); m.sun = clamp(dot(c0, vec3(0.6)), 0.0, 1.0); m.open = m.sun;`})));if(late())yield;
 wall.frustumCulled=false;if(late())yield;wall.name='wall';if(late())yield;L.g.add(wall);if(late())yield;
 const f=[0,0,0];if(late())yield;const m4=new THREE.Matrix4();if(late())yield;const W=2.2*1.6;if(late())yield;let now=-1;if(late())yield;
 const lay=(p,x,y,k,a)=>a.set(.5+(x-p.x)/p.w,.5-(y-p.y)/p.h,1/(k*p.w),1/(k*p.h));if(late())yield;
 return Object.assign(set,{
 mood:{top:'#17181d',low:'#0f1013',pool:'#3a3c44',size:1.2},params:{},
 update(S){
 if(!L.put(S))return;L.focus(f);const k=L.k,y=f[1]+(M.zt-f[2])*(s/c),x=f[0];wall.scale.setScalar(1/k);wall.position.set(x,y,M.zt);
 const w=W/k;let i=0;while(i<N-2&&w<P[i+1].w*.62)i++;const a=P[i],b=P[Math.min(i+1,N-1)],u=Math.log(w/b.w)/Math.LN2;
 U.uMix.value=N<2?0:1-smooth(.9,1.9,u);if(i!==now){now=i;U.uC0.value=C[i];U.uH0.value=H[i];const j=Math.min(i+1,N-1);U.uC1.value=C[j];U.uH1.value=H[j];}
 lay(a,x,y,k,U.uA0.value);lay(b,x,y,k,U.uA1.value);{const l=p=>Math.max(1,Math.log2(.075*H[0].image.width/(k*p.w)));U.uLod.value.set(l(a),l(b));}U.uHt.value.set(a.lo*k,(a.hi-a.lo)*k,b.lo*k,(b.hi-b.lo)*k);U.uBr.value.setFromMatrix4(m4.makeRotationFromQuaternion(L.g.quaternion));
 },
 });
});
SETS.br_block.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-1.9,-2.3,-99,-99]};
SETS.br_block.prep=ms=>MODELS.prep(BR.hi?'br_wall':'br_wall_s',ms);
SETS.br_cell=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('br_cell');if(late())yield;const L=BR.level(set,SETS.br_cell.world);if(late())yield;const G=BR.cel('cdk5live','neuron');if(late())yield;const H=G.head;if(late())yield;const A=G.mesh('hero');if(late())yield;const M=MODELS.meta('br_cell');if(late())yield;const far=MODELS.arr('br_cell','far');if(late())yield;
 FX.of(set).gain(1.05,.62,.95);if(late())yield;
 const put=m=>{m.rotation.y=Math.PI;m.scale.setScalar(A.s/H.unit);m.position.set(M.soma[0]+H.at[0]/H.unit,M.soma[1]-H.at[1]/H.unit,M.soma[2]+H.at[2]/H.unit);return m;};if(late())yield;
 const at=(T,a,n,norm,w=4,o=0)=>new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a,w),n,o,norm);if(late())yield;const pos=at(THREE,A.p,3,true);if(late())yield;const nor=at(THREE,A.nr,3,true);if(late())yield;const mat=new Uint8Array(A.n*4);if(late())yield;
 for(let i=0;i<A.n;i++){if(late())yield;const o=A.lit[4*i];mat[4*i]=98;mat[4*i+1]=far[i];mat[4*i+2]=60+o*.76;mat[4*i+3]=40+o*.84;}if(late())yield;
 const aMat=new THREE.BufferAttribute(mat,4,true);if(late())yield;const uWave={value:-9};if(late())yield;
 const look=(o,geo)=>FX.solid(set,Object.assign({geo:geo||undefined,col:'#f3c98f',rough:.40,coat:.45,thin:.5,wrap:.35,grain:{tile:4,scale:geo? .42:.05,bump:.16,col:.10,rough:.2},near:1},o));if(late())yield;
 const lit=(far,geo)=>look({uniforms:{uWave,uFar:{value:far}},head:'uniform highp float uWave, uFar;',body:'float w = exp2(-abs((uFar < 0.0 ? m.metal : uFar) - uWave) * 26.0); m.metal = 0.0; m.emi += vec3(1.0, 0.56, 0.16) * (w * 0.55);'},geo);if(late())yield;const skin=lit(-1);if(late())yield;
 const lev=M.levels.map((n,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setAttribute('aMat',aMat);g.setIndex(new THREE.BufferAttribute(MODELS.arr('br_cell','l'+i),1));const m=put(new THREE.Mesh(g,skin));m.frustumCulled=false;m.name='cell'+i;L.g.add(m);return m;});if(late())yield;
 const own=(n,i,far)=>{const geo=MODELS.geo('br_cell',n,i);return new THREE.Mesh(geo,lit(far,geo));};if(late())yield;const body=own('body',0,.01);if(late())yield;const arm=[0,1].map(i=>own('arm',i,.12));if(late())yield;for(const m of[body,...arm]){if(late())yield;m.frustumCulled=false;L.g.add(m);}if(late())yield;
 return Object.assign(set,{
 mood:SETS.br_block.mood,params:{},
 update(S){
 if(!L.put(S))return;const lw=L.lw,i=lw>-3.15?0:lw>-3.75?1:2,t=FX.u.uT.value%9/9;
 lev.forEach((m,k)=>{m.visible=k===i&&lw>-5.0;});body.visible=i>0&&lw>-4.9;arm[0].visible=i===2&&lw<-4.35;arm[1].visible=i===2&&lw>=-4.35;uWave.value=1.1-2.2*t;
 },
 });
});
SETS.br_cell.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-2.55,-2.95,-5.0,-5.3]};
SETS.br_cell.prep=ms=>{const G=BR.cel('cdk5live','neuron');if(G.error)throw G.error;return MODELS.prep('br_cell',ms)&&G.ready;};
SETS.br_cell.touch=()=>{const G=BR.cel('cdk5live','neuron'),H=G.head,a=Float32Array.from(G.array('syn')),M=MODELS.meta('br_cell');for(let i=0;i<a.length;i+=3){a[i]=M.soma[0]-(a[i]-H.at[0])/H.unit;a[i+1]=M.soma[1]+(a[i+1]-H.at[1])/H.unit;a[i+2]=M.soma[2]-(a[i+2]-H.at[2])/H.unit;}return a;};
const TIMELINE={"v":1,"chapters":[{"key":"hall","name":"The hall","a":0,"b":7}],"start":{},"ev":[{"t":0,"on":"camera","what":"cam","set":"trip","view":"default"},{"t":0.3,"on":"panel","what":"line","line":"hall.title"},{"t":0.3,"on":"panel","what":"line","line":"hall.lede"},{"t":0.8,"on":"panel","what":"line","line":"hall.two"},{"t":1.4,"on":"panel","what":"line","line":"hall.out"},{"t":1.8,"on":"panel","what":"line","line":"hall.go"},{"t":2,"on":"panel","what":"line","line":"hall.credits"}],"fp":"38cbafe4","narration":{"sync":[[0,0],[7.7,7]],"ends":{}}};
const TEXT={"langs":["en"],"strings":{"ch.hall":{"en":"The hall"},"hall.title":{"en":"Inside us"},"hall.lede":{"en":"Two people, and everything inside them at its true size"},"hall.two":{"en":"A woman and a man, both closed. Choose an organ, and we go in."},"hall.out":{"en":"Or go the other way: out through the roof, over Vienna, to the whole Earth."},"hall.go":{"en":"Look for yourself"},"hall.credits":{"en":"Bodies: MakeHuman (CC0). Organs: Human Reference Atlas (CC BY 4.0). What each size shows, and what is drawn, stands on its card."},"ch.explore":{"en":"Explore"},"scene.trip":{"en":"Inside us"},"scene.trip.about":{"en":"From the living Earth to a molecule in a cell, in one picture."},"tab.body":{"en":"The way"},"x.page":{"en":"Zoom with the wheel, or press an organ. Drag to look around."},"x.xr":{"en":"Zoom with the right stick, or press an organ."},"x.who":{"en":"Whose body"},"x.who.w":{"en":"Hers"},"x.who.m":{"en":"His"},"x.of.w":{"en":"of the woman"},"x.of.m":{"en":"of the man"},"x.deep":{"en":"All the way down"},"x.look":{"en":"The two"},"x.look.closed":{"en":"Closed"},"x.look.open":{"en":"Opened"},"x.look.glass":{"en":"Glass"},"x.pace":{"en":"Speed"},"x.pace.calm":{"en":"Calm"},"x.pace.normal":{"en":"Normal"},"x.pace.quick":{"en":"Quick"},"x.hall":{"en":"The hall"},"x.earth":{"en":"The Earth"},"x.down":{"en":"All the way down"},"organ.liver":{"en":"Liver"},"organ.nose":{"en":"Nose"},"organ.heart":{"en":"Heart"},"organ.muscle":{"en":"Arm muscle"},"organ.brain":{"en":"Brain"}}};
const SET_ORDER=['trip','hall','shell','organs','br_block','br_cell'];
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
const PANES={
 body:()=>[
 {sub:{page:T('x.page'),xr:T('x.xr')},lines:2},
 {head:T('x.who'),chips:()=>['w','m'].map(w=>({id:'who:'+w,label:T('x.who.'+w),on:X.who===w,act:()=>bodyWho(w)})),px:24,h:54},
 {head:T('x.deep'),chips:()=>ORGANS.map(o=>({id:'go:'+o,label:T('organ.'+o),on:endOf(X.at)[1]===o,act:()=>goPress(o)})),px:23,h:54},
 {head:T('x.look'),chips:()=>LOOKS.map(k=>({id:'look:'+k,label:T('x.look.'+k),on:X.look===k,act:()=>bodyLook(k)})),px:23,h:54},
 {head:T('x.pace'),chips:()=>PACES.map(k=>({id:'pace:'+k,label:T('x.pace.'+k),on:HAND.speed===k,act:()=>{HAND.speed=k;sfxAct('step','trip',null);renderAll();}})),px:23,h:54},
 {chips:()=>[{id:'hall',label:T('x.hall'),act:()=>bodyGo('hall',TREE.home)},{id:'earth',label:T('x.earth'),act:()=>bodyGo('hall',TREE.TOP)},{id:'deep',label:T('x.down'),act:()=>bodyDown()}],px:23,h:54},
 ],
};
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst XS STEP orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl
//#use xOk~2 xApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
//#use _rc pickAt
const X={tab:TABS[0][0],scene:SCENES[0][0],ctl:{},t0:0,turn:'off',...xFirst()};
let TREE=TREES.page,HAND=handOf(TREE);
const BODY={xr:false,eye:0,open:0,glass:0,kind:{},dark:0,next:null,veil:null,told:'',sent:0,hands:{page:HAND},first:true};
const KINDS=['open','head','skull','arm'];for(const w of['w','m'])for(const k of KINDS)BODY.kind[w+k]=0;
const sm01=x=>(x<=0?0:x>=1?1:x*x*(3-2*x)),toward=(a,b,d)=>(a<b?Math.min(b,a+d):Math.max(b,a-d));
function bodyHand(){
 const xr=!!(XR.on||GL.seat),eye=xr?Math.round(1.4*50)/50:0;if(xr===BODY.xr&&eye===BODY.eye)return;
 const end=HAND.end,home=end==='hall'&&Math.abs(HAND.goal-TREE.home)<.02,lw=HAND.goal,pace=HAND.speed;BODY.xr=xr;BODY.eye=eye;TREE=TREES.of(xr,eye);HAND=handOf(TREE);HAND.speed=pace;HAND.jump(end,home?TREE.home:lw);told(true);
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
function bodyDown(){const r=HAND.rail;if(r.organ)bodyGo(HAND.end,TREE.rail(HAND.end).bottom);}
function bodyWho(w){if(X.who===w)return;X.who=w;const[a,o,f]=endOf(HAND.end);if(o)bodyGo([w,o,f].filter(Boolean).join('.'),HAND.goal);else{sfxAct('step','trip',null);renderAll();}}
function bodyLook(k){if(X.look===k)return;X.look=k;sfxAct(k==='glass'?'rise':'whoosh','trip',null,{dur:1.6});renderAll();}
function bodyNudge(d,at){if(BODY.next||BODY.dark>.3)return;HAND.nudge(d,at);told(true);}
function bodyMove(dt){
 bodyHand();const c=orbit.cur;orbit.to=null;
 if(Math.abs(c[2]-3.6)>1e-5&&dt>0){HAND.push(clamp(-Math.log(c[2]/3.6)/(1.5*dt),-1,1));BODY.pushed=true;c[2]=3.6;}else if(BODY.pushed){BODY.pushed=false;HAND.let();told();}
 if(c[0]||c[1]){HAND.turn(-c[0],c[1]);c[0]=c[1]=0;}c[3]=c[4]=c[5]=0;
 if(!BODY.veil){BODY.veil=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshBasicMaterial({color:0x05070b,side:THREE.BackSide,transparent:true,depthTest:false,depthWrite:false,fog:false}));BODY.veil.renderOrder=2000;BODY.veil.frustumCulled=false;BODY.veil.visible=false;GL.scene.add(BODY.veil);}
 const ar=LOOK.o.ar;if(BODY.next&&(BODY.dark>=1||ar)){const[e,lw]=BODY.next;BODY.next=null;bodyJump(e,lw);}
 BODY.dark=clamp(BODY.dark+(BODY.next?dt/.22:-dt/.5),0,1);BODY.veil.visible=BODY.dark>.002&&!ar;BODY.veil.material.opacity=sm01(BODY.dark);if(BODY.veil.visible){BODY.veil.position.setFromMatrixPosition(GL.camera.matrixWorld);BODY.veil.scale.setScalar(Math.max(1,3*GL.camera.near));}
 HAND.step(Math.min(dt,.05));
 const n=performance.now();if(BODY.told!==HAND.end+HAND.rail.id&&n-BODY.sent>150){BODY.sent=n;BODY.told=HAND.end+HAND.rail.id;renderAll();}
}
function bodyStep(S,dt){
 const P=HAND.pose,lw=P[3],O=TRIP.own,V=TRIP.view,r=HAND.rail,a=P[4]*D2R/2,b=P[5]*D2R/2,sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b);
 O.u=1;O.n++;O.f[0]=P[0];O.f[1]=P[1];O.f[2]=P[2];O.lw=lw;O.q[0]=sa*cb;O.q[1]=ca*sb;O.q[2]=sa*sb;O.q[3]=ca*cb;
 V.P=P;V.end=HAND.end;V.who=r.who;V.organ=r.organ;V.fork=r.fork;V.lw=lw;V.xr=BODY.xr;V.look=X.look;V.net=X.net;
 BODY.open=toward(BODY.open,X.look==='open'?1:0,dt/(X.look==='open'?2.4:1.8));BODY.glass=toward(BODY.glass,X.look==='glass'?1:0,dt/1.8);
 const kind=r.organ?r.who+(r.W.opens||'open'):'',deep=sm01((-.15-lw)/.4),leave=sm01((-.5-lw)/.15),glass=sm01(BODY.glass),open=sm01(BODY.open);
 ['w','m'].forEach((w,i)=>{
 const R=ROOT[w],on=P[8+i],other=P[9-i];R.turn=P[6+i];R.y=FITS.plinth+P[10];R.q[1]=Math.sin(R.turn*D2R/2);R.q[3]=Math.cos(R.turn*D2R/2);R.on=1-leave*sm01(other*1.2);
 for(const k of KINDS){const n=w+k;BODY.kind[n]=toward(BODY.kind[n],n===kind?1:0,dt/1.2);const by=sm01(BODY.kind[n])*deep*sm01(on*1.25);S[w+'_'+k]=k==='open'?Math.max(open,by):by;}
 S[w+'_glass']=glass;S['plinth_'+w]=R.turn;
 });
 S.hall_glass=glass;S.hall_roof=sm01((lw-.1)/.25);S.org_pick=X.sel?ORGANS.indexOf(X.sel)+1:0;S.org_lift=0;
}
function bodyFirst(){
 const h=new URLSearchParams(location.hash.slice(1)),num1=(k,d)=>{const v=parseFloat(h.get(k));return Number.isFinite(v)?v:d;};
 let at=h.get('at')||'hall';if(WAYS[at.split('.')[0]])at='w.'+at;try{TREES.page.rail(at);}catch(e){at='hall';}
 const o=endOf(at)[1];if(LOOKS.includes(h.get('look'))){X.look=h.get('look');BODY.open=+(X.look==='open');BODY.glass=+(X.look==='glass');}
 if(PACES.includes(h.get('pace')))HAND.speed=h.get('pace');if(h.get('at')||h.get('lw'))bodyJump(at,num1('lw',o?restOf(o):TREE.home));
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
 if(BODY.dark>.2||TRIP.own.lw>.9||TRIP.own.lw<-1)return null;const g=GL.sets.trip.group;g.updateWorldMatrix(true,false);_pm.copy(g.matrixWorld).invert();_po.copy(rc.ray.origin).applyMatrix4(_pm);_pd.copy(rc.ray.direction).transformDirection(_pm);
 const c=[0,0,0],w0=Math.pow(10,TRIP.own.lw);let best=null,least=1;
 for(const w of['w','m'])if(ROOT[w].on>.5)for(const o of ORGANS){mountOf(w,o,_pt);seen(_pt.at,c);const x=c[0]-_po.x,y=c[1]-_po.y,z=c[2]-_po.z,t=x*_pd.x+y*_pd.y+z*_pd.z,e=Math.sqrt(Math.max(0,x*x+y*y+z*z-t*t))/Math.max(SPOT[o]/w0,.05);if(t>0&&e<least){least=e;best={who:w,organ:o,at:c.slice()};}}
 return best;
}
const pickPos=p=>p.at,pickText=p=>[T('organ.'+p.organ),' '+T('x.of.'+p.who)];
function choosePick(p){if(!p)return;$('#tip').style.opacity=0;if(X.who!==p.who)X.who=p.who;goPress(p.organ,p.who);}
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
 cv.addEventListener('wheel',ev=>{ev.preventDefault();const u=ev.deltaMode===1?33:ev.deltaMode===2?100:1;bodyNudge(-clamp(ev.deltaY*u,-150,150)/1100,bodyPoint(ev.clientX,ev.clientY));clearTimeout(BODY.wheel);BODY.wheel=setTimeout(()=>told(),200);},{passive:false});
 document.addEventListener('keydown',ev=>{if(ev.target.closest('input, textarea'))return;if(ev.key==='+'||ev.key==='=')bodyNudge(.1,null);else if(ev.key==='-'||ev.key==='_')bodyNudge(-.1,null);});
}
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
function xrZoom(f){bodyNudge(-Math.log10(f)*2,null);}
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
//#use drawExplorePane
//#use drawTabPane drawPane flow head~2 vSlider
//#use sigFoot drawFoot drawFootX
//#use stats~3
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
 else if(HOST.bench&&HOST.bench.ab)benchHide(HOST.bench.ab(KEY+'.hide',''));
}
function loadAlso(at){if(at==='explore')bodyFirst();}
})),void(function(){
});
