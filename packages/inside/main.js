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
WAYS.brain={
 hand:-1.0,turn:-48,building:true,face:40,
 keys:[[-.6,[0,-.01,0],14],[-.95,[0,0,0],22]],
 marks:[['brain',.16]],stops:{},
};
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
 body:{label:'the body',best:.45},organ:{label:'this organ\'s links',best:-.55},
 cells:{label:'the liver\'s cells',best:-3.15},unit:{label:'one nerve cell and its fibres',best:-2.6},touch:{label:'the nerve cell\'s touch points',best:-2.95},
 map:{label:'the proteins of a cell',best:-4.6},
 gate:{label:'the gate of the nucleus',best:-6.55},gene:{label:'the start of the albumin gene',best:-6.75},synapse:{label:'the synapse',best:-6.1},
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
 const EDGE={brain:{cell:-4.55},muscle:{machine:-5.2},heart:{machine:-5.2}};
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
 `One network for both figures: the study compared ${nf(f.women)} women and ${nf(f.men)} men and found no clear difference.`],
 count:`${nf(f.organs)} organs, ${nf(f.links)} links, ${nf(f.less)} of them opposite.`,source:'Geist and others, Med 2025, CC BY 4.0. The arcs are drawn by us.'}),
 organ:(f,o)=>({title:`${f.name(o.organ)}: ${many(f.of(o.organ).length,'link','links')}`,lines:f.say(o.organ),count:`${nf(f.of(o.organ).length)} of the body's ${nf(f.links)} links.`,source:'Geist and others, Med 2025, CC BY 4.0.'}),
 cells:f=>({title:'Neighbours in the liver',lines:[`${nf(f.cells)} real cells from a healthy liver, another person's. A line joins near neighbours.`,`They lie on a slice ${nf(f.side)} thousandths of a millimetre wide, laid on our drawn liver like a glass slide.`],
 count:`${nf(f.links)} lines, none longer than ${nf(f.reach)} thousandths of a millimetre.`,source:'HistoPLUS, CC BY 4.0.'}),
 unit:f=>({title:'One nerve cell, many fibres',lines:['One nerve cell and its muscle fibres. They pull together.','The nerve cell sits in the spinal cord; here its one long branch arrives and divides.'],count:`${nf(f.fibres)} fibres are drawn; a real one has some hundreds.`,source:'Drawn by us after textbook numbers.'}),
 touch:f=>({title:'Where others touch it',lines:[`Other cells touch this one at ${nf(f.all)} places. We show ${nf(f.shown)}. We don't know whose they are.`,'A real cell of another person\'s temporal lobe, from tissue removed in an operation. The cells round it are grown by us.'],
 count:`${nf(f.shown)} of ${nf(f.all)}.`,source:'H01, Shapson-Coe and others, Science 2024, CC BY 4.0.'}),
 map:(f,o)=>({title:'The proteins of a cell',
 lines:[`${nf(f.placed)} proteins, each at its main address. ${nf(f.drawn)} of their links are drawn. The map is the same for every cell.`,
 ...(o.flu?[`Bright: ${nf(f.held)} proteins that the flu's own proteins are known to hold on to.`]:[])],
 count:`${nf(f.drawn)} of ${nf(f.links)} links.`,source:`${PROT} ${HPA}${o.flu?' Flu: IntAct.':''}`}),
 };
 const SMALL={gate:['The gate of the nucleus','Cargo carriers, and the gate they pass through.'],gene:['Where the albumin gene starts','What holds the start of the gene, and what reads it.'],synapse:['The synapse','Left of the gap what sends, right of it what listens.'],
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
const NETDATA={"body":{"scans":658,"cancer":417,"organs":["adrenal","marrow","heart","intestine","kidneys","liver","lungs","muscle","pancreas","spleen","thyroid"],"names":["Adrenal glands","Bone marrow","Heart","Intestine","Kidneys","Liver","Lungs","Muscle","Pancreas","Spleen","Thyroid"],"links":[[0,2,-0.19],[0,6,0.3],[1,2,-0.19],[1,3,0.37],[1,6,0.15],[2,3,0.27],[2,4,0.23],[2,5,0.31],[2,6,0.73],[2,7,0.17],[2,8,0.22],[2,9,-0.16],[3,4,-0.19],[3,6,-0.31],[3,7,0.23],[4,6,-0.21],[4,8,0.15],[4,9,0.2],[5,6,-0.42],[5,7,0.17],[5,9,0.42],[6,8,-0.16],[6,9,0.2],[6,10,0.25],[7,9,0.18]],"w":{"at":{"adrenal":[[-45,1092,-34],[42,1095,-31]],"marrow":[[-6,1116,-21]],"heart":[[42,1233,60]],"intestine":[[-15,981,58]],"kidneys":[[-63,921,14],[18,912,12]],"liver":[[-54,1128,60]],"lungs":[[-69,1287,54],[54,1284,60]],"muscle":[[-120,853,-117],[98,852,-103]],"pancreas":[[27,1062,34]],"spleen":[[87,1131,-32]],"thyroid":[[-9,1359,29]]},"out":{"adrenal":[[0,0,1],[0,0,1]],"marrow":[[0.06,0.04,1]],"heart":[[0.26,0.13,0.96]],"intestine":[[-0.09,0.19,0.98]],"kidneys":[[-0.5,-0.2,0.84],[0.27,-0.23,0.93]],"liver":[[-0.19,0.32,0.93]],"lungs":[[-0.26,0.18,0.95],[0.12,0.2,0.97]],"muscle":[[-0.27,0.2,-0.94],[0.6,0.25,-0.76]],"pancreas":[[0.47,0.19,0.86]],"spleen":[[-0.36,0.36,0.86]],"thyroid":[[-0.03,-0.04,1]]},"links":[{"p":[[44,1102,-33],[52,1097,-18],[64,1099,-3],[76,1101,12],[89,1105,26],[100,1111,40],[110,1121,54],[113,1136,65],[109,1154,72],[100,1170,75],[88,1185,76],[75,1200,74],[62,1213,70],[49,1226,64],[38,1216,58]],"a":[[45,1101,-32],[39,1104,-33],[42,1095,-31],[48,1107,-35]],"b":[[36,1221,62],[42,1200,55],[54,1230,58],[21,1212,59]]},{"p":[[44,1102,-33],[61,1101,-15],[80,1108,1],[98,1117,17],[115,1131,31],[127,1150,44],[133,1173,54],[135,1197,63],[132,1221,71],[123,1244,79],[108,1265,85],[88,1279,82],[66,1284,69],[57,1274,50],[54,1260,29]],"a":[[45,1104,-33],[39,1101,-32],[45,1098,-31],[42,1107,-34],[39,1095,-31],[51,1104,-34]],"b":[[51,1266,63],[39,1245,-33],[75,1260,56],[30,1272,60],[57,1227,-31],[69,1287,56]]},{"p":[[-3,1130,-27],[6,1114,-18],[27,1111,-12],[48,1110,-5],[68,1109,4],[87,1111,14],[104,1115,28],[115,1125,43],[116,1140,58],[108,1158,68],[96,1176,73],[82,1192,73],[67,1208,70],[52,1223,65],[39,1215,59]],"a":[[0,1134,-27],[-9,1119,-21],[12,1128,-33],[-15,1137,-28]],"b":[[39,1209,59],[39,1230,62],[21,1206,57],[57,1215,58]]},{"p":[[-6,1104,-23],[-3,1108,-17],[1,1096,-12],[4,1083,-9],[6,1069,-6],[7,1056,-3],[6,1042,1],[4,1030,7],[1,1019,15],[-3,1010,25],[-6,1001,35],[-10,992,45],[-14,984,55],[-14,996,50],[-14,1009,44]],"a":[[-3,1101,-22],[-6,1110,-22],[-15,1095,-20],[6,1104,-26],[-18,1113,-25],[-6,1089,-21],[3,1116,-24]],"b":[[-24,1014,49],[-6,1002,48],[-12,1038,20],[-33,987,43],[21,1017,28],[-42,1035,67],[-3,972,55]]},{"p":[[-4,1127,-25],[16,1114,-14],[43,1113,-5],[70,1115,6],[94,1122,20],[114,1136,34],[127,1158,47],[133,1184,58],[132,1211,68],[124,1237,76],[109,1261,82],[87,1278,80],[62,1283,66],[52,1269,44],[42,1254,21]],"a":[[3,1122,-25],[0,1140,-27],[-15,1119,-23]],"b":[[57,1248,62],[42,1284,61],[27,1230,-58]]},{"p":[[40,1217,58],[37,1229,74],[28,1220,95],[19,1205,111],[11,1185,122],[5,1162,129],[-1,1139,132],[-5,1115,131],[-9,1092,125],[-12,1070,116],[-14,1050,103],[-15,1030,89],[-15,1010,75],[-15,989,63],[-10,1009,53]],"a":[[36,1209,59],[51,1221,59],[21,1221,60],[48,1197,54],[42,1239,60]],"b":[[-6,1026,55],[-27,999,52],[21,1008,28],[-30,1038,73],[-9,972,57]]},{"p":[[34,1213,57],[29,1220,79],[10,1201,100],[-10,1178,114],[-30,1153,122],[-50,1126,125],[-69,1097,127],[-84,1067,127],[-95,1035,126],[-102,1002,122],[-103,970,114],[-98,941,99],[-87,923,73],[-74,919,42],[-60,929,15]],"a":[[30,1212,60],[51,1212,58],[27,1233,62],[30,1194,50]],"b":[[-60,927,16],[-57,942,14],[-63,921,14],[-60,927,16]]},{"p":[[30,1218,58],[39,1231,65],[36,1231,81],[28,1227,97],[18,1220,109],[6,1210,118],[-6,1198,123],[-19,1186,125],[-31,1172,124],[-41,1159,120],[-49,1146,110],[-53,1137,95],[-54,1132,78],[-50,1132,65],[-38,1144,59]],"a":[[33,1215,60],[33,1233,62],[18,1209,57],[48,1218,59],[15,1236,57],[30,1197,52]],"b":[[-36,1137,61],[-27,1161,55],[-57,1140,56],[-12,1137,66],[-48,1173,49],[-48,1116,66]]},{"p":[[46,1252,50],[44,1243,56],[43,1235,61],[45,1240,69],[48,1248,75],[49,1258,78],[50,1268,77],[51,1277,72],[53,1282,63],[53,1280,54],[52,1276,45],[51,1272,35],[49,1267,26],[48,1263,17],[47,1259,7]],"a":[[42,1254,55],[48,1242,56],[51,1260,48],[36,1248,59],[57,1245,51],[42,1266,48],[39,1236,61],[63,1257,40],[27,1257,55],[57,1233,56],[51,1272,20],[30,1239,61],[69,1248,44],[30,1269,51]],"b":[[42,1260,63],[51,1248,-30],[54,1272,62],[30,1251,-54],[66,1251,61],[36,1278,62],[42,1233,-32],[69,1272,58],[24,1263,-57],[66,1233,-30],[51,1290,59],[27,1236,-58],[81,1257,54],[21,1281,-58]]},{"p":[[47,1219,58],[46,1210,89],[53,1179,110],[65,1143,117],[80,1107,112],[96,1072,103],[110,1038,91],[122,1003,78],[131,968,64],[137,934,46],[139,904,21],[134,881,-10],[123,866,-44],[108,857,-79],[85,869,-104]],"a":[[36,1221,62],[51,1200,55],[54,1236,56]],"b":[[98,866,-98],[82,895,-95],[76,846,-118]]},{"p":[[38,1218,57],[42,1231,71],[42,1227,92],[42,1219,112],[43,1204,126],[43,1184,134],[45,1163,136],[47,1142,134],[49,1122,127],[51,1103,117],[51,1088,102],[49,1077,84],[42,1069,65],[33,1064,47],[28,1070,28]],"a":[[39,1224,62],[33,1203,49],[60,1221,58],[21,1224,60]],"b":[[27,1068,31],[33,1077,22],[18,1071,32],[36,1065,26]]},{"p":[[45,1215,57],[45,1230,62],[56,1220,68],[67,1209,71],[78,1198,69],[88,1187,64],[98,1177,56],[105,1167,46],[110,1157,35],[112,1148,23],[108,1141,9],[102,1136,-5],[95,1133,-18],[88,1135,-31],[83,1146,-41]],"a":[[51,1206,57],[57,1230,57],[27,1209,58]],"b":[[75,1146,-44],[87,1131,-32],[87,1161,-47]]},{"p":[[-42,958,52],[-35,965,54],[-28,971,55],[-21,977,57],[-21,978,58],[-29,972,55],[-33,966,50],[-35,960,43],[-38,954,36],[-41,948,29],[-46,943,22],[-51,938,16],[-57,931,14],[-62,923,14],[-59,932,15]],"a":[[-45,969,54],[-36,930,55],[-12,981,58],[-75,954,40]],"b":[[-60,930,16],[-60,939,15],[-60,918,15],[-57,942,14]]},{"p":[[-11,1009,40],[-15,991,64],[-15,1018,81],[-15,1045,98],[-14,1073,115],[-14,1102,127],[-13,1133,135],[-11,1165,138],[-6,1197,137],[3,1227,131],[17,1253,117],[33,1270,96],[48,1281,70],[50,1272,40],[50,1261,10]],"a":[[-12,999,50],[12,1017,21],[-33,1020,39],[9,984,51],[-3,1047,38],[-39,987,41]],"b":[[45,1266,63],[42,1242,-32],[69,1269,59],[24,1263,-57],[66,1233,-30],[54,1293,58]]},{"p":[[0,960,45],[-4,974,66],[17,960,80],[40,946,92],[64,932,99],[89,917,97],[112,902,86],[129,889,66],[140,878,42],[142,869,14],[137,863,-14],[128,859,-42],[116,855,-68],[102,853,-94],[79,863,-109]],"a":[[0,969,35],[0,933,31],[33,975,49],[-33,963,67]],"b":[[76,855,-115],[90,880,-97],[52,869,-119],[98,846,-105]]},{"p":[[-60,936,15],[-69,921,42],[-77,927,76],[-81,945,107],[-82,974,127],[-81,1008,138],[-79,1044,143],[-78,1079,146],[-77,1115,146],[-76,1151,144],[-76,1186,138],[-75,1220,126],[-73,1249,106],[-71,1272,78],[-64,1264,57]],"a":[[-60,939,15],[-60,930,16],[-60,927,16],[-60,948,14]],"b":[[-57,1263,60],[-87,1269,52],[-57,1233,61],[-57,1290,56]]},{"p":[[-59,935,15],[-59,927,13],[-53,939,12],[-46,950,12],[-38,960,13],[-30,970,15],[-21,980,18],[-13,989,22],[-5,998,27],[3,1007,32],[11,1016,36],[18,1027,39],[23,1039,40],[26,1052,37],[21,1056,35]],"a":[[-60,933,16],[-60,924,16],[-57,948,14]],"b":[[21,1053,34],[30,1053,33],[12,1062,39]]},{"p":[[16,922,14],[22,927,6],[25,944,0],[27,961,-5],[28,979,-8],[28,997,-10],[29,1015,-11],[30,1033,-12],[32,1051,-12],[37,1069,-13],[44,1085,-14],[54,1100,-16],[66,1113,-21],[79,1124,-28],[81,1115,-33]],"a":[[15,918,15],[15,930,15],[15,927,15],[18,912,12]],"b":[[78,1116,-37],[93,1113,-23],[75,1131,-38],[78,1101,-34]]},{"p":[[-58,1153,52],[-55,1136,63],[-55,1133,80],[-55,1141,100],[-55,1153,117],[-56,1170,129],[-56,1190,135],[-58,1211,136],[-59,1232,132],[-62,1251,124],[-64,1266,111],[-67,1278,93],[-68,1284,73],[-68,1278,59],[-66,1258,54]],"a":[[-51,1146,55],[-54,1167,50],[-72,1140,53],[-33,1152,57],[-75,1170,47],[-54,1125,61],[-36,1176,49],[-90,1149,46]],"b":[[-63,1269,57],[-81,1251,55],[-48,1257,41],[-81,1278,52],[-69,1233,61],[-45,1281,58],[-99,1260,48],[-42,1236,59]]},{"p":[[-59,1098,61],[-65,1121,69],[-88,1105,83],[-111,1084,87],[-130,1060,81],[-145,1036,67],[-156,1013,48],[-163,992,26],[-167,973,1],[-168,953,-24],[-164,933,-47],[-156,912,-70],[-145,890,-89],[-130,868,-106],[-112,877,-109]],"a":[[-48,1107,68],[-81,1113,58],[-48,1074,58]],"b":[[-122,867,-112],[-89,867,-118],[-124,897,-96]]},{"p":[[-27,1127,66],[-51,1128,70],[-42,1128,94],[-26,1128,114],[-2,1128,124],[24,1129,125],[49,1129,120],[72,1129,109],[93,1130,93],[109,1131,73],[118,1133,49],[116,1133,23],[107,1133,-1],[93,1132,-23],[74,1131,-39]],"a":[[-27,1137,63],[-39,1119,66],[-9,1128,72],[-45,1143,57],[-27,1104,72],[-12,1152,61],[-60,1122,61],[0,1110,74]],"b":[[69,1134,-42],[72,1122,-43],[81,1140,-39],[60,1128,-39],[84,1122,-30],[69,1146,-46],[63,1116,-42],[90,1137,-34]]},{"p":[[47,1253,23],[51,1267,45],[54,1281,67],[56,1271,91],[57,1254,111],[58,1233,126],[60,1208,135],[64,1182,137],[67,1156,132],[69,1132,121],[68,1111,105],[63,1093,87],[52,1079,67],[38,1068,48],[30,1072,25]],"a":[[63,1248,61],[45,1281,61],[33,1230,-54]],"b":[[27,1077,24],[24,1065,34],[39,1074,17]]},{"p":[[59,1264,35],[59,1277,53],[65,1286,70],[83,1285,84],[102,1275,88],[118,1260,82],[129,1244,71],[136,1228,58],[140,1212,43],[140,1196,27],[135,1180,12],[126,1165,-2],[112,1152,-14],[97,1139,-25],[83,1142,-39]],"a":[[66,1269,60],[39,1251,-33],[84,1245,53],[48,1290,59]],"b":[[78,1140,-40],[96,1143,-35],[75,1155,-47],[84,1128,-33]]},{"p":[[37,1301,55],[46,1294,59],[54,1286,63],[54,1294,73],[53,1302,82],[49,1312,87],[42,1323,88],[34,1332,86],[27,1340,81],[19,1347,75],[12,1354,67],[5,1358,57],[-1,1360,47],[-6,1360,36],[-5,1353,27]],"a":[[27,1308,55],[45,1287,59],[42,1329,47],[3,1284,60],[69,1299,53]],"b":[[0,1353,28],[-9,1356,28],[-3,1344,24],[3,1359,28],[-15,1353,27]]},{"p":[[90,869,-101],[105,864,-86],[115,879,-64],[124,895,-41],[131,912,-19],[136,931,2],[137,952,21],[136,976,37],[133,1003,47],[130,1031,50],[125,1059,44],[119,1084,30],[109,1103,12],[98,1119,-10],[90,1116,-28]],"a":[[103,875,-89],[73,888,-103],[92,844,-111]],"b":[[87,1125,-30],[78,1107,-35],[105,1116,-19]]}]},"m":{"at":{"adrenal":[[-46,1257,-29],[39,1273,-50]],"marrow":[[-9,1272,-28]],"heart":[[18,1386,75]],"intestine":[[18,1146,111]],"kidneys":[[-36,1089,23],[15,1083,20]],"liver":[[-78,1266,19]],"lungs":[[-72,1422,65],[60,1431,71]],"muscle":[[-121,938,-140],[98,937,-134]],"pancreas":[[12,1257,28]],"spleen":[[84,1284,-39]],"thyroid":[[-6,1536,47]]},"out":{"adrenal":[[0,0,1],[0,0,1]],"marrow":[[-0.06,0.23,0.97]],"heart":[[0.1,0.53,0.84]],"intestine":[[-0.29,-0.11,0.95]],"kidneys":[[0.03,0.06,1],[-0.13,-0.06,0.99]],"liver":[[-0.21,-0.96,0.19]],"lungs":[[-0.28,0.3,0.91],[0.05,0.37,0.93]],"muscle":[[-0.41,0.06,-0.91],[0.59,0.14,-0.79]],"pancreas":[[0.71,-0.36,0.61]],"spleen":[[-0.64,-0.12,0.76]],"thyroid":[[0,-0.05,1]]},"links":[{"p":[[40,1280,-51],[39,1283,-38],[40,1293,-25],[42,1301,-11],[45,1307,3],[47,1312,18],[50,1315,34],[51,1318,49],[52,1324,64],[50,1332,77],[46,1344,87],[39,1358,90],[30,1371,87],[22,1382,79],[17,1369,78]],"a":[[42,1278,-50],[36,1284,-52],[36,1272,-50],[45,1284,-52]],"b":[[15,1374,82],[21,1353,83],[33,1383,72],[0,1365,75]]},{"p":[[41,1279,-51],[41,1285,-32],[43,1296,-14],[46,1305,5],[50,1311,25],[54,1316,45],[57,1322,65],[60,1331,84],[61,1344,101],[62,1361,113],[62,1381,117],[62,1401,111],[61,1416,96],[60,1427,78],[59,1407,76]],"a":[[42,1281,-51],[36,1278,-50],[45,1275,-50],[39,1284,-52],[36,1275,-50],[48,1281,-52]],"b":[[57,1416,74],[45,1392,83],[81,1407,74],[33,1422,71],[63,1374,87],[75,1434,65]]},{"p":[[-8,1287,-32],[-4,1276,-23],[6,1283,-12],[16,1290,0],[26,1295,12],[34,1299,26],[41,1304,40],[46,1310,55],[49,1318,68],[49,1330,80],[46,1344,88],[39,1359,91],[30,1372,86],[21,1383,78],[18,1366,81]],"a":[[-6,1290,-32],[-12,1278,-28],[6,1287,-33],[-18,1293,-35]],"b":[[18,1362,84],[18,1383,76],[0,1356,80],[36,1365,82]]},{"p":[[-5,1260,-25],[2,1277,-12],[15,1283,10],[26,1286,33],[34,1287,57],[38,1284,83],[40,1278,107],[41,1265,130],[40,1245,146],[37,1220,153],[33,1195,151],[27,1173,140],[21,1155,122],[16,1160,101],[10,1173,79]],"a":[[-3,1257,-22],[-6,1266,-26],[-12,1251,-21],[6,1260,-27],[-18,1269,-30],[-3,1245,-21],[3,1272,-30]],"b":[[0,1176,68],[24,1164,108],[9,1203,35],[-9,1155,106],[45,1182,98],[-18,1197,36],[21,1137,106]]},{"p":[[-6,1283,-32],[2,1279,-15],[14,1288,1],[26,1295,18],[35,1301,37],[43,1308,56],[48,1317,75],[52,1330,93],[54,1347,107],[56,1366,116],[58,1388,117],[59,1407,107],[60,1421,90],[56,1422,77],[45,1403,77]],"a":[[0,1278,-30],[0,1296,-34],[-18,1275,-31]],"b":[[60,1398,80],[45,1431,69],[30,1380,83]]},{"p":[[20,1370,80],[19,1381,91],[19,1369,111],[20,1352,127],[20,1331,137],[20,1308,145],[20,1285,151],[20,1262,155],[20,1239,158],[19,1215,157],[19,1192,152],[18,1172,140],[18,1155,123],[17,1159,104],[16,1174,85]],"a":[[15,1362,84],[30,1374,79],[3,1374,80],[30,1350,82],[21,1389,73]],"b":[[21,1188,73],[0,1164,111],[48,1173,101],[-3,1206,36],[15,1137,106]]},{"p":[[16,1365,80],[17,1371,96],[15,1350,118],[11,1323,134],[6,1295,145],[1,1265,152],[-3,1234,156],[-5,1203,157],[-7,1172,154],[-7,1142,146],[-7,1115,130],[-4,1097,105],[0,1087,76],[8,1084,46],[15,1094,20]],"a":[[9,1365,83],[33,1362,83],[9,1386,75],[12,1347,79]],"b":[[15,1089,21],[18,1107,19],[12,1089,21],[15,1092,21]]},{"p":[[6,1370,78],[17,1383,86],[13,1373,107],[8,1357,123],[3,1336,131],[-3,1314,133],[-8,1292,128],[-14,1274,114],[-21,1265,94],[-30,1263,73],[-43,1265,54],[-59,1266,36],[-71,1268,30],[-67,1275,51],[-64,1283,73]],"a":[[12,1365,83],[9,1383,77],[-6,1362,79],[24,1371,82],[-9,1386,71],[6,1350,79]],"b":[[-60,1275,93],[-54,1302,83],[-84,1278,86],[-39,1275,95],[-72,1314,78],[-72,1254,3]]},{"p":[[30,1400,59],[26,1395,65],[22,1391,71],[20,1388,77],[24,1394,82],[29,1399,86],[34,1405,90],[40,1411,91],[46,1417,90],[51,1422,85],[55,1426,79],[59,1430,72],[53,1424,72],[47,1418,73],[41,1413,73]],"a":[[27,1401,63],[33,1392,66],[36,1407,48],[18,1395,69],[42,1392,64],[24,1413,54],[24,1383,77],[45,1407,46],[12,1404,62],[42,1383,71],[33,1419,12],[12,1386,75],[54,1398,57],[15,1416,55]],"b":[[36,1416,74],[45,1401,79],[48,1425,72],[24,1404,75],[60,1404,78],[30,1431,66],[36,1386,83],[63,1425,72],[15,1416,69],[60,1389,84],[45,1443,63],[18,1389,78],[75,1413,73],[15,1434,59]]},{"p":[[23,1372,78],[45,1358,102],[73,1329,115],[99,1295,116],[120,1259,107],[136,1222,93],[145,1184,75],[149,1147,55],[149,1111,32],[147,1077,6],[142,1046,-22],[135,1016,-52],[124,987,-81],[111,959,-111],[85,955,-136]],"a":[[12,1374,82],[27,1353,83],[30,1389,70]],"b":[[97,954,-129],[81,980,-132],[76,932,-146]]},{"p":[[14,1371,79],[19,1384,84],[21,1380,101],[24,1371,116],[27,1357,127],[30,1341,132],[32,1323,131],[33,1307,126],[34,1292,116],[33,1279,103],[33,1269,89],[30,1261,73],[25,1257,57],[19,1256,41],[14,1265,30]],"a":[[15,1377,81],[9,1356,83],[36,1374,77],[-3,1377,77]],"b":[[12,1263,32],[18,1272,28],[3,1266,41],[21,1260,20]]},{"p":[[24,1371,79],[23,1381,80],[31,1370,88],[40,1356,91],[47,1343,87],[51,1331,77],[53,1323,63],[55,1318,48],[56,1314,33],[58,1310,17],[62,1305,2],[67,1299,-12],[74,1293,-24],[80,1288,-37],[77,1298,-49]],"a":[[30,1362,83],[36,1386,70],[6,1365,83]],"b":[[69,1299,-53],[81,1284,-42],[81,1311,-51]]},{"p":[[9,1117,101],[13,1129,106],[17,1141,112],[15,1131,118],[11,1118,121],[7,1105,119],[1,1094,111],[-3,1086,101],[-6,1081,88],[-6,1079,74],[-5,1078,60],[-1,1079,47],[5,1081,34],[13,1084,24],[15,1097,20]],"a":[[6,1125,115],[15,1089,93],[39,1140,102],[-24,1113,92]],"b":[[15,1095,21],[12,1104,20],[15,1083,20],[18,1107,19]]},{"p":[[20,1176,76],[20,1161,100],[23,1156,123],[34,1175,139],[45,1199,149],[53,1225,153],[58,1253,153],[61,1281,152],[62,1308,150],[62,1336,146],[62,1363,138],[62,1388,126],[61,1408,107],[61,1424,84],[56,1406,73]],"a":[[18,1167,108],[42,1188,29],[-3,1185,62],[39,1149,100],[30,1212,57],[-9,1152,103]],"b":[[51,1413,75],[51,1386,75],[75,1416,71],[30,1410,62],[72,1377,86],[60,1437,68]]},{"p":[[23,1120,97],[27,1138,117],[48,1117,126],[71,1095,125],[92,1074,114],[111,1054,98],[127,1035,77],[138,1018,52],[142,1003,25],[142,990,-5],[137,980,-34],[130,970,-64],[120,959,-92],[107,946,-118],[86,954,-135]],"a":[[21,1131,91],[24,1092,94],[57,1134,94],[-9,1122,108]],"b":[[82,946,-141],[97,971,-123],[60,961,-147],[103,937,-129]]},{"p":[[13,1098,20],[6,1084,48],[-5,1087,81],[-17,1098,112],[-33,1119,135],[-48,1148,147],[-61,1180,152],[-69,1214,154],[-74,1249,154],[-76,1284,151],[-77,1319,145],[-77,1352,133],[-76,1381,114],[-74,1405,88],[-62,1400,72]],"a":[[15,1101,20],[12,1092,21],[15,1089,21],[12,1110,19]],"b":[[-54,1398,74],[-84,1407,64],[-54,1368,84],[-54,1428,67]]},{"p":[[14,1097,21],[11,1090,21],[6,1103,22],[2,1116,22],[1,1129,23],[1,1142,23],[3,1156,24],[6,1169,26],[11,1181,28],[16,1194,31],[20,1206,33],[22,1219,35],[21,1233,34],[17,1246,32],[9,1252,28]],"a":[[12,1095,20],[15,1086,21],[15,1110,20]],"b":[[3,1248,33],[21,1254,13],[3,1254,38]]},{"p":[[15,1094,20],[9,1099,20],[4,1116,19],[2,1133,17],[3,1151,15],[7,1168,12],[13,1184,8],[22,1198,4],[32,1212,-1],[42,1225,-6],[53,1239,-11],[63,1252,-18],[72,1265,-26],[80,1277,-35],[78,1269,-47]],"a":[[15,1089,21],[18,1107,19],[12,1098,21],[15,1083,20]],"b":[[72,1269,-46],[90,1266,-38],[72,1284,-50],[78,1257,-53]]},{"p":[[-79,1291,71],[-75,1279,49],[-72,1266,26],[-55,1266,45],[-41,1266,66],[-33,1268,91],[-32,1278,114],[-36,1298,129],[-41,1323,135],[-46,1348,134],[-52,1372,128],[-59,1393,115],[-66,1409,95],[-71,1419,72],[-72,1393,71]],"a":[[-72,1284,88],[-75,1305,81],[-90,1278,83],[-54,1290,88],[-96,1308,72],[-75,1263,15],[-57,1314,78],[-111,1287,66]],"b":[[-72,1404,68],[-87,1386,74],[-54,1392,77],[-87,1413,62],[-75,1368,82],[-51,1416,71],[-105,1395,55],[-48,1371,83]]},{"p":[[-86,1242,-4],[-74,1256,15],[-64,1231,5],[-57,1205,-6],[-58,1179,-18],[-66,1155,-33],[-78,1134,-48],[-91,1113,-64],[-103,1091,-80],[-111,1067,-93],[-116,1041,-104],[-119,1013,-113],[-120,985,-122],[-121,958,-132],[-115,965,-135]],"a":[[-69,1245,-9],[-102,1251,60],[-87,1230,-63]],"b":[[-124,955,-136],[-94,955,-146],[-128,985,-123]]},{"p":[[-53,1269,47],[-62,1267,34],[-71,1265,21],[-65,1260,13],[-51,1255,7],[-36,1253,2],[-20,1252,-3],[-4,1252,-6],[12,1252,-9],[28,1254,-12],[43,1258,-16],[57,1264,-21],[69,1272,-28],[80,1281,-36],[70,1283,-48]],"a":[[-51,1278,94],[-63,1260,7],[-33,1269,98],[-69,1284,89],[-54,1248,-14],[-36,1290,93],[-84,1263,22],[-30,1257,-9]],"b":[[66,1287,-54],[69,1275,-49],[78,1290,-44],[57,1281,-49],[81,1275,-43],[66,1299,-54],[60,1272,-54],[87,1287,-35]]},{"p":[[50,1402,78],[57,1422,77],[57,1422,90],[53,1410,108],[48,1394,121],[43,1375,129],[40,1354,133],[37,1333,132],[35,1313,126],[34,1294,115],[33,1279,100],[31,1268,83],[26,1260,63],[19,1257,43],[17,1266,28]],"a":[[66,1398,81],[48,1431,69],[36,1377,85]],"b":[[15,1272,30],[9,1257,31],[27,1269,21]]},{"p":[[64,1411,74],[60,1427,79],[61,1417,97],[62,1402,111],[62,1383,118],[62,1363,114],[62,1346,102],[61,1335,85],[61,1327,67],[60,1321,47],[61,1315,27],[64,1309,8],[69,1301,-10],[77,1291,-27],[80,1294,-43]],"a":[[72,1416,72],[42,1398,80],[90,1392,75],[54,1437,67]],"b":[[75,1293,-48],[93,1296,-29],[72,1308,-54],[81,1281,-42]]},{"p":[[48,1452,54],[53,1444,62],[58,1436,71],[60,1441,79],[58,1451,86],[54,1462,90],[48,1473,91],[40,1483,91],[31,1492,89],[23,1501,85],[15,1509,80],[7,1517,73],[2,1525,65],[-3,1531,55],[-2,1529,46]],"a":[[36,1458,51],[54,1437,67],[51,1479,35],[21,1437,60],[78,1449,54]],"b":[[3,1530,46],[-6,1533,47],[-3,1521,43],[6,1536,46],[-12,1527,46]]},{"p":[[89,955,-132],[102,955,-119],[108,977,-101],[114,998,-84],[122,1019,-66],[128,1042,-50],[133,1067,-38],[136,1093,-29],[135,1121,-23],[131,1149,-21],[124,1177,-21],[114,1203,-22],[103,1229,-26],[93,1255,-31],[87,1269,-38]],"a":[[103,960,-121],[73,975,-139],[93,932,-137]],"b":[[84,1278,-42],[75,1260,-49],[102,1269,-22]]}]}},"cells":{"side":214.087,"tile":640,"patch":[212.956,212.956,214.087],"pts":[6.34,209.72,60.61,197.9,4.32,197.13,63.67,188.6,33.54,188.82,2.61,183.94,22.88,183.8,61.88,182.17,8.42,175.94,39.47,173.89,66.61,170.49,62,170.54,56.31,168.61,20.36,159.31,2.88,159.04,60.47,159.23,51.49,157.28,8.81,155.58,22.9,149.65,12.82,148.85,33.94,147.13,11.32,144.25,68.64,142.17,22.32,141.69,56.64,139.78,47.03,136.98,29.04,135.22,21.56,131.96,40.84,131.26,35.03,130.49,7.97,129.56,65.18,126.36,39.03,125.33,55.4,123.48,61.69,123.49,41.97,120.5,13.14,115.06,54.14,115.81,19.74,112.29,46.52,110.09,0.26,100.14,21.05,93.87,26.62,92.6,24.5,85.71,4.66,69.67,25.03,66.96,29.07,60.83,26.32,39.36,24.52,30.93,34.87,28.28,20.8,24.86,51.41,20.21,34.19,20.07,35.4,11.72,45.37,9.74,13.87,7.25,71.11,5.28,135.01,213.26,150.35,213.23,116.07,204.21,114.72,191.26,84.34,186.82,91.59,184.06,109.5,182.86,149.22,181.14,131.31,176.69,158.68,171.2,120.49,168.71,133.14,165.83,85.1,158.99,165.29,153.88,141.38,153.85,138.98,148.68,152.27,147.09,179.28,146.78,145.35,145.58,155.74,139.92,134.86,133.43,149.03,114.66,175.94,91.31,144.3,90.97,128.74,75.82,177.62,66.83,160.59,64.28,138.97,57.61,171.61,54.04,121.1,38.77,96.69,34.34,97.25,22.84,163.31,21.69,123.52,20.76,173.98,17.63,85.08,16.62,118.05,16.57,91.75,15.32,155.66,12.59,80.99,6.4,87.54,1.72,174.65,0.73,201.24,190.65,202.33,157.8,190.52,141.29,213.48,140.57,208.83,131.63,192.1,121.08,208.89,98.27,196.45,77.57,202.48,67.56,212.65,63.1,210.51,53.53],"links":[31,34,2.257,10,11,2.307,19,21,2.421,32,35,2.827,71,72,2.852,41,42,2.854,28,29,2.932,11,12,3.004,28,32,3.098,33,34,3.15,29,32,3.265,3,7,3.339,92,94,3.397,14,17,3.429,90,93,3.447,73,75,3.542,72,75,3.545,48,50,3.558,36,38,3.579,42,43,3.604,45,46,3.672,26,29,3.816,61,62,3.881,33,37,3.885,17,19,3.916,73,76,3.981,18,23,3.992,96,97,4.024,26,27,4.081,49,52,4.121,25,28,4.217,52,53,4.22,47,48,4.31,41,43,4.429,71,75,4.591,15,16,4.594,88,94,4.661,23,26,4.664,37,39,4.762,23,27,4.882,1,3,4.896,108,109,4.904,60,63,4.943,5,8,4.948,56,96,4.972,13,18,4.993,24,25,4.999,102,103,5.036,18,19,5.057,53,54,5.083,12,15,5.133,48,49,5.343,34,37,5.46,92,96,5.503,65,68,5.505,107,108,5.552,21,23,5.645,18,20,5.663,35,39,5.681,11,15,5.709,89,91,5.712,87,88,5.758,7,11,5.813,106,107,5.84,4,6,5.893,89,95,5.942,19,23,5.949,51,54,6.043,13,17,6.069,75,76,6.083,22,24,6.12,12,16,6.159,74,101,6.256,7,10,6.304,0,2,6.374,20,23,6.417,20,26,6.437,13,19,6.445,10,15,6.461,67,68,6.487,59,60,6.511,35,37,6.525,71,73,6.591,2,5,6.65,65,67,6.721,64,66,6.858,33,35,6.876,27,30,6.9,47,49,7.002,82,85,7.063,50,52,7.111,94,96,7.113,94,97,7.118,28,35,7.235,68,71,7.268,70,73,7.341,48,52,7.371,83,85,7.521,21,30,7.534,88,92,7.55,57,58,7.671,27,29,7.682,30,36,7.698,17,21,7.708,7,12,7.709,70,74,7.842,72,77,7.898,25,33,7.943,24,31,7.956,75,77,8.026,4,9,8.03,31,33,8.055,52,54,8.072,22,31,8.09,21,27,8.092,24,33,8.175,6,8,8.227,107,109,8.241,28,33,8.251,20,25,8.281,70,76,8.46,91,98,8.46,51,52,8.609,82,83,8.61,20,28,8.653,20,29,8.665,9,12,8.826,8,14,8.893,63,67,8.956,62,63,8.974,86,90,9.087,16,24,9.119,49,51,9.2,64,65,9.228,38,41,9.23,66,70,9.273,43,45,9.38,27,36,9.439,15,22,9.459,50,55,9.462,6,9,9.661,36,40,9.856,27,38,9.876,103,104,9.886,15,24,9.911,91,95,10.06,101,104,10.136,16,20,10.137,100,101,10.147,56,92,10.22,5,6,10.222,8,13,10.234,9,16,10.255,100,102,10.26,44,45,10.277,13,20,10.297,101,103,10.348,3,61,10.372,16,25,10.388,8,17,10.414,81,84,10.446,57,59,10.496,68,72,10.522,46,47,10.823,82,106,10.839,80,81,10.859,88,93,10.859,40,41,10.86,10,69,10.887,38,42,10.898,53,55,10.995,60,65,11.041,50,53,11.116,64,68,11.133,76,77,11.188,95,98,11.194,83,84,11.316,63,65,11.336,2,6,11.427,101,102,11.483,14,21,11.599,87,92,11.619,32,38,11.642,7,61,11.671,77,78,11.759,22,69,11.768,35,38,11.849,29,38,11.887,7,9,11.989,9,13,12.02,10,61,12.053,38,40,12.075,105,106,12.076,78,80,12.079,66,71,12.25,79,82,12.272,6,13,12.311,15,69,12.318,79,106,12.346,51,56,12.36,74,76,12.362,86,87,12.406,82,107,12.44,56,97,12.548,66,73,12.56,43,44,12.758,86,93,12.915,62,69,12.951,74,100,12.958,84,86,12.98,66,68,13.049,54,56,13.063,76,78,13.068,39,42,13.25,38,39,13.458,9,20,13.666,60,62,13.71,93,94,13.951,61,69,14.009,104,105,14.163,1,7,14.187,1,61,14.239,1,4,14.276,86,88,14.46,4,7,14.558,41,44,15.211,5,14,15.364,40,44,15.393,79,83,15.592,80,83,15.633,79,80,15.822,67,72,16.009,58,64,16.057,99,100,16.436,90,95,16.583,74,104,16.66,103,105,16.682,85,89,16.699,79,105,16.839,79,104,16.937,0,6,17.186,44,46,17.186,59,62,17.256,0,4,17.293,81,83,17.327,63,69,17.366,51,92,17.436,30,40,17.478,57,64,17.565,57,60,17.567,105,107,17.748,78,79,17.813,93,97,18.045,105,108,18.072,67,69,18.349,85,91,18.359,57,65,18.382,85,107,18.893,84,85,18.945,44,47,19.091,85,109,19.567,81,86,19.801,76,104,20.81,59,61,20.829,84,89,21.691,78,104,21.775,89,90,22.095,14,30,22.115,67,77,22.502,86,89,22.902,47,50,23.247,46,49,23.384,66,99,23.396,70,100,23.487,66,100,23.624,43,46,24.054,93,95,24.102,91,109,25.607,51,87,26.648,58,99,27.835,64,99,27.969,69,77,28.165,81,87,28.249,44,50,28.591,46,51,28.702,77,80,29.108,39,43,31.345,39,46,32.941,0,1,33.468,77,81,34.046,1,59,34.615,22,77,34.96,31,77,35.143,46,87,37.048,54,55,40.556,31,81,40.599,34,81,42.062,37,81,42.853,98,109,43.114,39,87,45.451,102,105,45.875,37,87,46.029,44,55,47.793,99,102,50.079,95,97,65.139,97,98,66.297,14,40,71.144,55,56,115.653,1,57,116.208,0,57,158.535,102,108,182.062,55,97,207.657,5,40,753.424]}};
const NETSHOW=(()=>{
 const IDS=Object.keys(NETMAP.NETS),now={net_node:0,net_link:0,net_dim:0,net_sel:''},own={};for(const k of IDS){now['net_'+k]=0;own[k]=-1;}
 const Z={now,off:null,ready:{},gone:1,LEFT:.45,at:{at:'hall',fork:'',organ:''}};let t=0,out=1;
 Z.step=(V,on,sel,dt)=>{
 Z.at.at=V.organ||'hall';Z.at.fork=V.fork||'';const R=NETMAP.at(Z.at,V.lw+.30);Z.off=on?R.off:null;
 out=on?Math.max(0,out-dt/NETMAP.OUT):Math.min(1,out+dt/NETMAP.OUT);if(!on&&out>=1)t=0;else if(on)t+=dt;
 const left=NETMAP.go(out*NETMAP.OUT);let dim=0,young=t;
 for(const k of IDS)now['net_'+k]=0;
 for(const[k,a]of R.on){const has=!Z.ready[k]||Z.ready[k]();if(!has){own[k]=t;continue;}if(own[k]>=0&&t>own[k])young=Math.min(young,t-own[k]);now['net_'+k]=a*left;dim+=a*left;}
 if(!on&&out>=1)for(const k of IDS)own[k]=-1;
 const C=NETMAP.come(young);now.net_node=C.node;now.net_link=C.link;now.net_dim=dim*C.dim;now.net_sel=sel||'';return now;
 };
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
float k = position.x, wa = iA.w, wb = iB.w, light = iCol.a, s0 = iAux.x, s1 = max(iAux.y, iAux.x + 1e-4); vec3 col = iCol.rgb * iCol.rgb, up = vec3(0.0, 0.0, 1.0); float more = 1.0;
vec3 A = iA.xyz + iOa.xyz * uNetB.x + up * (iOa.w * uNetB.y), B = iB.xyz + iOb.xyz * uNetB.x + up * (iOb.w * uNetB.y), Ta = iTa.xyz + up * (iTa.w * uNetB.y), Tb = iTb.xyz + up * (iTb.w * uNetB.y);
FX_MOVE
float grow = clamp(uNet.y * 1.75 - iAux.z, 0.0, 0.75) / 0.75; grow = grow * grow * (3.0 - 2.0 * grow);
float e = clamp((grow * 1.0002 - s0) / (s1 - s0), 0.0, 1.0); k *= e;

mat4 W = uSI * modelMatrix; float sc = length(W[0].xyz), s = mix(s0, s1, k), w = mix(wa, wb, k) * uNetB.x * sc, l = distance(A, B), k2 = k * k, k3 = k2 * k;
vec3 P = (2.0 * k3 - 3.0 * k2 + 1.0) * A + (k3 - 2.0 * k2 + k) * l * Ta + (3.0 * k2 - 2.0 * k3) * B + (k3 - k2) * l * Tb, T = 6.0 * (k2 - k) * (A - B) + l * ((3.0 * k2 - 4.0 * k + 1.0) * Ta + (3.0 * k2 - 2.0 * k) * Tb);
P = (W * vec4(P, 1.0)).xyz; T = normalize(mat3(W) * T + vec3(1e-9)); vec3 E = fxEye() - P; float d = length(E); vec3 V = E / max(d, 1e-4);
float px = fxWide(fxClip(P)), wide = max(w, uNetB.z * px); vec3 side = cross(V, T); side /= max(length(side), 1e-4); vec3 F = normalize(cross(T, side));
float see = mix(uNet.z, 1.0, max(iSee, 1.0 - uNet.w)), on = uA${share} * fxFog(d) * fxRoom(P) * min(w / wide, 1.0) * see * more * step(1e-5, e);
FX_LAST
P += side * (wide * position.y);
float tl = dot(T, uKey), tv = dot(T, V), sl = sqrt(max(1.0 - tl * tl, 0.0)), sv = sqrt(max(1.0 - tv * tv, 0.0)), sp = max(sl * sv - tl * tv, 0.0); sp *= sp; sp *= sp; sp *= sp; sp *= sp;
vL = vec3(dot(side, uKey), dot(F, uKey), sp * (0.35 + 0.65 * sl)); vC = col; vX = vec4(position.y, s, wide / px, iAux.w); vS = vec4(on, light, see, d);
gl_Position = on > 0.003 ? fxClip(P) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
 const FSILK=`
varying vec3 vC, vL; varying vec4 vX; varying vec4 vS; uniform vec4 uSilk;
${HEAD}FX_HEAD
void main() {
float y = vX.x, r = 1.0 - y * y, z = sqrt(max(r, 0.0)), a = clamp((1.0 - abs(y)) * vX.z + 0.18, 0.0, 1.0) * vS.x;
#ifdef NET_DASH
if (vX.w > 0.5) { float q = abs(fract(vX.y * uSilk.w * (vX.w * 2.0 - 1.0) * 8.0) - 0.5), f = max(fwidth(vX.y) * uSilk.w * (vX.w * 2.0 - 1.0) * 8.0, 1e-4); a *= clamp((0.31 - q) / f + 0.5, 0.0, 1.0); }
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
 const vertexOnly=(m,o)=>{if(o.ride)m.vertexShader=m.vertexShader.replace('/*RIDE*/',o.ride.head);return m;};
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
 return{uni,silk,pearls,lay,pearl,through,choose,sq,b8};
})();
SETS.net_body=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('net_body');if(late())yield;const L=TRIP.level(set,SETS.net_body.world);if(late())yield;const D=NETDATA.body;if(late())yield;const U=NETKIT.uni();if(late())yield;const N=8;if(late())yield;const fig={};if(late())yield;const uOn={value:new Float32Array(D.links.length)};if(late())yield;
 const RNG=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296;if(late())yield;const add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];if(late())yield;const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];if(late())yield;const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];if(late())yield;const unit=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return a.map(v=>v/l);};if(late())yield;
 const BLUE=['#5c92f2','#3f74dc','#86b2ff'];if(late())yield;const RED=['#e8543c','#c93a28','#ff8468'];if(late())yield;const most=Math.max(...D.links.map(l=>Math.abs(l[2])));if(late())yield;
 const order=D.links.map((l,i)=>i).sort((a,b)=>Math.abs(D.links[b][2])-Math.abs(D.links[a][2]));if(late())yield;const rank=[];if(late())yield;yield*inTurn(order,function*(l,i){rank[l]=i/(order.length-1);});
 for(const w of['w','m']){if(late())yield;
 const F=D[w],g=fig[w]=new THREE.Group(),strands=F.links.reduce((s,l)=>s+l.a.length,0),th=NETKIT.silk(set,strands*N,U,{mid:true,sub:4,dash:8,sheen:1,uniforms:{uOn},head:'uniform float uOn['+D.links.length+'];',move:'more = uOn[int(iMid.x * 255.0 + 0.5)];'}),pe=NETKIT.pearls(set,2*strands,U,{uniforms:{uOn},head:'uniform float uOn['+D.links.length+'];',move:'more = uOn[int(iAux.z * 255.0 + 0.5)];'});
 let i=0,q=0;
 yield*inTurn(F.links,function*(l,k){
 const[,,r]=D.links[k],rnd=RNG(k*131+7),P=NETKIT.through(l.p.map(p=>p.map(v=>v/1000)),N),s=Math.abs(r)/most,hue=r>0?BLUE:RED,when=.62*rank[k];
 let long=0;for(let j=1;j<=N;j++){if(late8())yield;long+=Math.hypot(...sub(P[j],P[j-1]));}
 const T=P.map((p,j)=>unit(sub(P[Math.min(N,j+1)],P[Math.max(0,j-1)]))),X=[unit(cross(T[0],[0,0,1]))];for(let j=1;j<=N;j++){if(late8())yield;const a=X[j-1],d=a[0]*T[j][0]+a[1]*T[j][1]+a[2]*T[j][2];X.push(unit(add(a,T[j],-d)));}
 const n=l.a.length,ww=.0011,wide=.00042+ww*.62*Math.sqrt(n),arch=.05+.16*long,seed=r<0? .5+.5*Math.min(1,long/.011/64):.2;
 for(let j=0;j<n;j++){if(late8())yield;
 const a=l.a[j].map(v=>v/1000),b=l.b[j].map(v=>v/1000),th0=2*Math.PI*(j/n+.1*rnd()),out=j? .55+.45*rnd():.1,turns=(.5+.12*rnd())*long/.16,off=[],lift=[];
 for(let m=0;m<=N;m++){if(late8())yield;
 const u=m/N,ea=Math.pow(Math.max(0,1-u/.22),2),eb=Math.pow(Math.max(0,1-(1-u)/.22),2),full=(1-ea)*(1-eb),t=th0+turns*2*Math.PI*u,Y=cross(T[m],X[m]),R=wide*out*full*(.75+.5*Math.sin(Math.PI*u));
 let o=add(add([0,0,0],X[m],R*Math.cos(t)),Y,R*Math.sin(t));o=add(add(o,sub(a,P[0]),ea),sub(b,P[N]),eb);off.push(o);lift.push(arch*Math.pow(Math.sin(Math.PI*u),1.3));
 }
 const c=hue[Math.floor(rnd()*3)];
 i=NETKIT.lay(th,i,{pts:P,off,lift,w:[ww*.4,ww*.4,ww],col:c,light:.55+.3*s,when:when+.05*rnd(),seed,mid:[k,0,0,0]});
 NETKIT.pearl(pe,q++,a,.0017,c,.5,.55*rnd(),k);NETKIT.pearl(pe,q++,b,.0017,c,.5,.55*rnd(),k);
 }
 });
 g.add(th,pe);L.g.add(g);set[w]={th,pe};
 }if(late())yield;
 const id=o=>D.organs.indexOf(o);if(late())yield;const touch=(o,l)=>D.links[l][0]===o||D.links[l][1]===o;if(late())yield;let was='';if(late())yield;
 return Object.assign(set,{
 params:{net_body:0,net_organ:0,net_node:0,net_link:0,net_sel:''},U,uOn,
 update(S){
 const a=S.net_body||0,o=S.net_organ||0;if(!L.put(S)||a+o<=0){L.g.visible=false;return;}
 const V=TRIP.view,near=id(V.organ),sel=/^body:/.test(S.net_sel||'')?id(S.net_sel.slice(5)):-1,u=U.uNet.value,b=U.uNetB.value,W=Math.pow(10,V.lw+.30);
 for(let l=0;l<D.links.length;l++)uOn.value[l]=(a+o*+touch(near,l))*(sel<0||touch(sel,l)?1:.2);
 u.x=S.net_node;u.y=S.net_link;b.x=Math.max(.8,Math.min(2.2,W/1.1));b.y=Math.min(1,W/1.1);
 for(const w of['w','m']){const g=fig[w],r=ROOT[w];g.visible=r.on>.01;if(g.visible)figureAt(w,g);}
 },
 });
});
SETS.net_body.world={unit:1,at:[0,0,0],lw:[2.2,1.6,-2.4,-2.6]};
const TIMELINE={"v":1,"chapters":[{"key":"hall","name":"The hall","a":0,"b":7}],"start":{},"ev":[{"t":0,"on":"camera","what":"cam","set":"trip","view":"default"},{"t":0.3,"on":"panel","what":"line","line":"hall.title"},{"t":0.3,"on":"panel","what":"line","line":"hall.lede"},{"t":0.8,"on":"panel","what":"line","line":"hall.two"},{"t":1.4,"on":"panel","what":"line","line":"hall.out"},{"t":1.8,"on":"panel","what":"line","line":"hall.go"},{"t":2,"on":"panel","what":"line","line":"hall.credits"}],"fp":"38cbafe4","narration":{"sync":[[0,0],[7.7,7]],"ends":{}}};
const TEXT={"langs":["en"],"strings":{"ch.hall":{"en":"The hall"},"hall.title":{"en":"Inside us"},"hall.lede":{"en":"Two people, and everything inside them at its true size"},"hall.two":{"en":"A woman and a man, both closed. Choose an organ, and we go in."},"hall.out":{"en":"Or go the other way: out through the roof, over Vienna, to the whole Earth."},"hall.go":{"en":"Look for yourself"},"hall.credits":{"en":"Bodies: MakeHuman (CC0). Organs: Human Reference Atlas (CC BY 4.0). What each size shows, and what is drawn, stands on its card."},"ch.explore":{"en":"Explore"},"scene.trip":{"en":"Inside us"},"scene.trip.about":{"en":"From the living Earth to a molecule in a cell, in one picture."},"tab.body":{"en":"The way"},"x.page":{"en":"Zoom with the wheel, or press an organ. Drag to look around."},"x.xr":{"en":"Zoom with the right stick, or press an organ."},"x.who":{"en":"Whose body"},"x.who.w":{"en":"Hers"},"x.who.m":{"en":"His"},"x.of.w":{"en":"of the woman"},"x.of.m":{"en":"of the man"},"x.deep":{"en":"All the way down"},"x.look":{"en":"The two"},"x.look.closed":{"en":"Closed"},"x.look.open":{"en":"Opened"},"x.look.glass":{"en":"Glass"},"x.pace":{"en":"Speed"},"x.pace.calm":{"en":"Calm"},"x.pace.normal":{"en":"Normal"},"x.pace.quick":{"en":"Quick"},"x.hall":{"en":"The hall"},"x.earth":{"en":"The Earth"},"x.down":{"en":"All the way down"},"organ.liver":{"en":"Liver"},"organ.nose":{"en":"Nose"},"organ.heart":{"en":"Heart"},"organ.muscle":{"en":"Arm muscle"},"organ.brain":{"en":"Brain"}}};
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
 V.nets=NETSHOW.step(V,X.net,X.net?X.sel:'',dt);Object.assign(S,V.nets);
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
