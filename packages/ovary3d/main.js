//#from e1_head
HOST.register('ovary3d',H=>OVARY3D(H));
var OVARY3D=(function(HOST){
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
const KEY='ovary3d';
const pkgUrl=file=>(HOST.pkgUrl?HOST.pkgUrl(KEY,file):`packages/${KEY}/${file}`);
const pkgMeta=()=>(HOST.packages&&HOST.packages.get(KEY))||(HOST.meta&&HOST.meta(KEY))||null;
const SETS={};
const OVARY_DATA={"source":{"poster":"Chakraborty P, Moustafa S, Rendeiro A. Mapping the histological landscape of human ovarian aging (poster).","title":"Mapping the histological landscape of human ovarian aging","authors":[{"name":"Parijat Chakraborty","aff":[1]},{"name":"Samir Moustafa","aff":[2,3]},{"name":"André Rendeiro","aff":[1,3]}],"affiliations":["Ludwig Boltzmann Institute for Network Medicine at the University of Vienna","CeMM Research Center for Molecular Medicine of the Austrian Academy of Sciences","Faculty of Computer Science, University of Vienna"],"support":["CeMM","the European Research Council (ERC)"],"data":"GTEx (the Genotype-Tissue Expression project)"},"facts":{"donors":255,"ages":[20,70],"data":["H&E histology","bulk RNA-seq","clinical and demographic information"],"scale":{"young":"1.58 mm","old":"791 µm"}},"hist":{"from":21,"width":2.45,"counts":[9,6,10,5,7,6,3,5,13,10,9,25,15,25,15,14,12,21,25,20]},"kinds":[{"key":"vessel","name":"blood vessel","plural":"blood vessels","title":"Blood vessels","color":"#8e9dba","annotated":8706,"rf":{"precision":0.81,"recall":0.88,"f1":0.86},"iou":0.84,"trend":{"rf":{"r":-0.24,"p":0.00021},"seg":{"r":-0.43,"p":8.3e-12}},"compare":{"r":0.78,"p":2.2e-47}},{"key":"macrophage","name":"macrophage","plural":"macrophages","title":"Macrophage","color":"#a4b58a","annotated":5540,"rf":{"precision":0.96,"recall":0.79,"f1":0.87},"iou":0.95,"trend":{"rf":{"r":0.05,"p":0.497},"seg":{"r":-0.29,"p":0.0000078}},"compare":{"r":0.51,"p":3.7e-16}},{"key":"albicans","name":"corpus albicans","plural":"corpora albicantia","title":"Corpus albicans","color":"#ad60bf","annotated":421,"rf":{"precision":0.87,"recall":0.89,"f1":0.88},"iou":0.97,"trend":{"rf":{"r":0.4,"p":5.7e-10},"seg":{"r":0.25,"p":0.00012}},"compare":{"r":0.41,"p":1.2e-10}},{"key":"follicle","name":"follicle","plural":"follicles","title":"Follicle","color":"#402580","annotated":274,"rf":{"precision":0.87,"recall":0.8,"f1":0.83},"iou":0.7,"trend":{"rf":{"r":-0.48,"p":1.5e-14},"seg":{"r":-0.48,"p":1.8e-14}},"compare":{"r":0.94,"p":1.4e-13}},{"key":"cyst","name":"cyst","plural":"cysts","title":"Cyst","color":"#d9a05b","segOnly":true,"iou":0.15}],"chartOrder":["vessel","albicans","follicle","macrophage"],"methods":{"rf":{"key":"rf","short":"RF","name":"random forest","title":"Tile-level classification","dot":"#4078b0","line":"#004898","steps":["tissue tiling","label assignment","feature extraction with UNI2 (a pathology foundation model)","random forest classification","tile prediction"]},"seg":{"key":"seg","short":"Seg","name":"segmentation","title":"Semantic segmentation","dot":"#c87060","line":"#b03828","steps":["label assignment","semantic segmentation with SegFormer","mask prediction"]}},"trends":{"vessel":{"rf":{"line":[[21,1000],[25,967],[30,927.5],[35,889],[40,852.5],[45,817.5],[50,783.99],[55,751.49],[60,720.49],[65,690.99],[70,663.49]],"zeroAge":null,"zero":[0,0,0,0,0]},"seg":{"line":[[21,1094.99],[25,1035.99],[30,967.5],[35,904],[40,843],[45,788],[50,735.5],[55,687],[60,641.5],[65,599],[70,560]],"zeroAge":null,"zero":[0,0,0,0,0]}},"albicans":{"rf":{"line":[[21,74.83],[25,92.39],[30,122.98],[35,147.43],[40,171.97],[45,207.48],[50,235],[55,258.48],[60,277.49],[65,300],[70,322.49]],"zeroAge":null,"zero":[0,0.01,0.01,0,0]},"seg":{"line":[[21,16],[25,17.75],[30,20.24],[35,22.45],[40,24.92],[45,27.93],[50,30.94],[55,32.94],[60,35.47],[65,37.99],[70,39.99]],"zeroAge":null,"zero":[0,0,0.05,0.04,0.08]}},"follicle":{"rf":{"line":[[21,31.5],[25,28.5],[30,23.98],[35,18.89],[40,16.43],[45,12.19],[50,7.6],[55,3.45]],"zeroAge":58.55,"zero":[0.04,0.05,0.2,0.63,0.8]},"seg":{"line":[[21,42.5],[25,36.5],[30,30.67],[35,25.26],[40,21.07],[45,15.87],[50,10.6],[55,5.24]],"zeroAge":59,"zero":[0.03,0.05,0.23,0.6,0.78]}},"macrophage":{"rf":{"line":[[21,63.99],[25,65.5],[30,67.5],[35,69],[40,70],[45,71],[50,72],[55,73.5],[60,74.5],[65,74.99],[70,75.99]],"zeroAge":null,"zero":[0,0,0,0,0.01]},"seg":{"line":[[21,47],[25,42.47],[30,37.95],[35,33.47],[40,28.5],[45,24.98],[50,19.49],[55,16.16],[60,11.4],[65,7.1],[70,2.15]],"zeroAge":null,"zero":[0.18,0.09,0.18,0.4,0.57]}}},"compare":{"vessel":{"slope":0.77,"intercept":75.87},"albicans":{"slope":0.05,"intercept":19.73},"follicle":{"slope":1.26,"intercept":0.49},"macrophage":{"slope":0.27,"intercept":5.33}},"message":{"why":"The ovary is highly susceptible to age-related decline (loss of follicles, profound morphological changes), which shapes female reproductive lifespan.","reserve":"The ovarian reserve cannot be measured directly; AMH and FSH, widely used as indirect markers, cannot accurately reflect the true follicle reserve.","approach":"Histology with deep learning maps the ovary's microanatomy and finds features linked to ovarian fitness.","future":["study the spatial relationships between ovarian features","monitor how age affects the positional distribution of the microanatomical domains","validate in independent cohorts"]},"background":{"stages":["primordial","primary","secondary","antral"],"atBirth":[1000000,2000000],"atPuberty":[300000,400000],"atMenopause":1000,"menopauseAge":51,"notes":["follicles mature from primordial to primary, secondary and antral follicles","after ovulation the follicle becomes a corpus luteum, which shrinks to a pale scar of collagen, the corpus albicans, so scars accumulate over the years","AMH comes from the granulosa cells of growing follicles; FSH rises as the reserve falls"]},"cohort":{"note":"the donors' ages in whole years, filling the poster's histogram bars (it gives only the bars)","age":[21,21,22,22,22,22,23,23,23,24,24,24,25,25,26,26,26,26,27,27,27,28,28,28,28,29,29,29,30,31,31,31,32,32,32,33,33,33,34,34,35,35,36,36,37,38,39,39,40,40,40,41,41,41,41,41,42,42,42,42,42,43,43,43,43,43,44,44,44,44,45,45,45,45,46,46,46,46,47,47,47,47,48,48,48,48,48,48,49,49,49,49,49,49,49,49,49,49,49,50,50,50,50,50,50,50,50,50,51,51,51,51,51,51,51,52,52,52,52,52,52,53,53,53,53,53,53,53,53,54,54,54,54,54,54,54,54,54,54,54,55,55,55,55,55,55,55,55,55,56,56,56,56,56,56,57,57,57,57,57,57,58,58,58,58,58,58,59,59,59,59,59,59,60,60,60,60,60,61,61,61,61,61,61,62,62,62,62,63,63,63,63,63,63,63,63,63,64,64,64,64,64,64,64,64,65,65,65,65,65,65,65,65,65,66,66,66,66,66,66,66,66,66,66,67,67,67,67,67,67,67,67,67,67,68,68,68,68,68,68,68,68,68,69,69,69,69,69,69,69,69,70,70,70,70]},"checks":{"f1":{"vessel":{"printed":0.86,"computed":0.84},"macrophage":{"printed":0.87,"computed":0.87},"albicans":{"printed":0.88,"computed":0.88},"follicle":{"printed":0.83,"computed":0.83}},"histSum":255,"annotated":14941}};
const OVARY_TREND=(()=>{
 const D=OVARY_DATA,KEYS=D.kinds.map(k=>k.key);
 const kind=key=>D.kinds.find(k=>k.key===key);
 const EXT={};
 function line(o,m,age){
 const T=D.trends[o]&&D.trends[o][m];
 if(!T)return 0;
 const L=EXT[o+m]||(EXT[o+m]=T.zeroAge?T.line.concat([[T.zeroAge,0]]):T.line);
 if(age<=L[0][0])return L[0][1];
 for(let i=1;i<L.length;i++)if(age<=L[i][0]){const[a0,c0]=L[i-1],[a1,c1]=L[i];return c0+(c1-c0)*(age-a0)/(a1-a0);}
 return T.zeroAge?0:L[L.length-1][1];
 }
 const level=(o,age)=>(D.trends[o]?(line(o,'rf',age)/line(o,'rf',21)+line(o,'seg',age)/line(o,'seg',21))/2:1);
 const LV={};
 const lv=(o,i)=>(LV[o]||(LV[o]=Array.from({length:201},(_,k)=>level(o,20+k*0.25))))[i];
 function crossing(o,x,rising){
 const top=rising?lv(o,200):1;
 let prev=lv(o,0)/top;
 for(let i=1,a=20.25;i<=200;i++,a+=0.25){
 const v=lv(o,i)/top;
 if(rising?v>=x:v<=x)return a-0.25*(rising?(v-x)/Math.max(1e-6,v-prev):(x-v)/Math.max(1e-6,prev-v));
 prev=v;
 }
 return rising?(lv(o,0)/top>=x?0:99):99;
 }
 const SUP={'-':'⁻',0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹'};
 const rText=r=>(r>0?'+':r<0?'−':'')+Math.abs(r).toFixed(2);
 function pText(p){
 if(p>=0.001)return String(p);
 const[m,e]=p.toExponential(1).split('e');
 return`${m}×10${String(+e).split('').map(c=>SUP[c]).join('')}`;
 }
 return{KEYS,kind,line,level,crossing,rText,pText};
})();
const OVARY3D_DATA=(()=>{
 const D=OVARY_DATA,T=OVARY_TREND,KEYS=['vessel','macrophage','albicans','follicle'],k=T.kind,H=D.hist,B=D.background;
 const COL={vessel:'#d9574a',macrophage:'#5fb7a6',albicans:'#efe6d2',follicle:'#f0b44c',cyst:'#8fb4dc'};
 const zero=['rf','seg'].map(m=>D.trends.follicle[m].zero.at(-1)),mid=r=>(Array.isArray(r)?(r[0]+r[1])/2:r);
 const facts={
 donors:D.facts.donors,age0:D.facts.ages[0],age1:D.facts.ages[1],
 over40:H.counts.reduce((s,n,i)=>s+(H.from+i*H.width>=40?n:0),0),
 marked:KEYS.reduce((s,q)=>s+k(q).annotated,0),none60:Math.round(zero.reduce((s,x)=>s+x,0)/zero.length*20)*5,
 };
 const count=(q,m,age)=>{const c=Math.max(0,T.line(q,m,age));return c<99.5?Math.round(c):Math.round(c/10)*10;};
 return{
 KEYS,facts,count,level:T.level,col:COL,
 kinds:D.kinds.map(x=>({key:x.key,name:x.name,plural:x.plural,col:COL[x.key]})),
 groups:H.counts.map((n,i)=>({n,from:H.from+i*H.width,to:H.from+(i+1)*H.width})),
 store:{birth:1,puberty:mid(B.atPuberty)/mid(B.atBirth),menopause:B.atMenopause/mid(B.atBirth)},
 place:{lamp:[-.10,-.16,1.0],ripe:[.665,-.195,-.03,.5],egg:[.44,-.10,.33],hill:[.4317,-.3314,-.2149,.0122,.05],view:{whole:[-10,8,4.6,.16,.30,0],ripe:[8,6,1.9,.665,-.195,0],fringe:[16,6,2.2,1.22,.12,.1],one:[0,-.5,1.75,0,.13,1.55]},
 xr:{at:[.52,-.08,-1.65],big:2.6,most:1.0},
 night:.42,
 square:{win:[.335,.545,.40],at:[0,.13,1.55,.275],xr:{at:[.17,-.06,-1],big:2.2,most:1.35}}},
 };
})();
const AWAY=(()=>{
 const jobs=new Map();let w=null,url='',on=false,heard=0;
 const end=()=>{if(w)w.terminate();w=null;if(url)URL.revokeObjectURL(url);url='';};
 const run=async(list,post)=>{
 for(const[name,make,own]of list){
 const g=make(...own);let r=g.next(),t=performance.now();while(!r.done){if(performance.now()-t>500){t=performance.now();post(0);}r=g.next();}
 const L=new Set(),see=v=>{if(ArrayBuffer.isView(v))L.add(v.buffer);else if(v&&typeof v==='object')Object.values(v).forEach(see);};see(r.value);post([name,r.value],[...L]);
 }
 post(1);
 };
 function start(){
 on=true;if(typeof Worker==='undefined'||typeof Blob==='undefined'||typeof URL==='undefined'||!URL.createObjectURL)return;
 const list=[...jobs].map(([k,j])=>`[${JSON.stringify(k)}, (${j.make}), [${j.own.map(f=>`(${f})`).join(', ')}]]`).join(',\n');
 try{
 url=URL.createObjectURL(new Blob([`postMessage(0);\n(${run})([${list}], (m, own) => postMessage(m, own || [])).catch(e => postMessage(String(e && e.message || e)));`],{type:'text/javascript'}));
 w=new Worker(url);heard=performance.now();
 w.onmessage=e=>{const m=e.data;heard=performance.now();if(Array.isArray(m)){const j=jobs.get(m[0]);if(j&&!j.out){j.out=m[1];j.g=null;}}else if(m!==0)end();};
 w.onerror=e=>{if(e&&e.preventDefault)e.preventDefault();end();};w.onmessageerror=end;
 }catch(e){end();}
 }
 const fns=[],wait=new Map();let c=null,curl='',id=0,late=0,idle=0,nap=0,lost=false;
 const cend=()=>{clearTimeout(late);clearTimeout(idle);if(c)c.terminate();c=null;if(curl)URL.revokeObjectURL(curl);curl='';};
 const here=q=>{fns[q.k](q.arg,()=>new Promise(r=>{nap=setTimeout(r,0);})).then(q.yes,q.no);},fail=()=>{lost=true;cend();const l=[...wait.values()];wait.clear();l.forEach(here);};
 const desk=(fns,post)=>{
 post([0]);onmessage=e=>{const[id,k,arg]=e.data;fns[k](arg,async()=>{}).then(v=>{
 const own=new Set(),see=x=>{if(x instanceof ArrayBuffer||(typeof ImageBitmap!=='undefined'&&x instanceof ImageBitmap))own.add(x);else if(ArrayBuffer.isView(x))own.add(x.buffer);else if(x&&typeof x==='object')Object.values(x).forEach(see);};
 see(v);post([id,v],[...own]);}).catch(e=>post([id,null,String(e&&e.message||e)]));};
 };
 function hire(){
 try{
 if(typeof Worker==='undefined'||typeof Blob==='undefined'||!URL.createObjectURL)throw 0;
 curl=URL.createObjectURL(new Blob([`(${desk})([${fns.map(f=>`(${f})`).join(',\n')}], (m, own) => postMessage(m, own || []));`],{type:'text/javascript'}));c=new Worker(curl);late=setTimeout(fail,5000);
 c.onmessage=e=>{const[k,v,why]=e.data;if(!k){clearTimeout(late);return;}const q=wait.get(k);wait.delete(k);if(q){if(why===undefined)q.yes(v);else q.no(new Error(why));}clearTimeout(idle);idle=setTimeout(()=>{if(!wait.size)cend();},8000);};
 c.onerror=e=>{if(e&&e.preventDefault)e.preventDefault();fail();};c.onmessageerror=fail;
 }catch(e){lost=true;cend();}
 }
 function clerk(fn){
 const k=fns.push(fn)-1;
 return(arg,own=[])=>new Promise((yes,no)=>{const q={k,arg,yes,no};if(!c&&!lost)hire();if(!c){here(q);return;}wait.set(++id,q);c.postMessage([id,k,arg],own);});
 }
 return{
 clerk,add(name,make,...own){jobs.set(name,{make,own,g:null,out:null});},
 take(name,ms=8){
 const j=jobs.get(name);if(!j)throw new Error(`AWAY: no work '${name}'`);if(!on)start();
 if(w&&ms<Infinity&&!j.out&&!j.g){if(performance.now()-heard<8000)return null;end();}
 const t0=performance.now();if(!j.out){j.g=j.g||j.make(...j.own);do{const r=j.g.next();if(r.done)j.out=r.value;}while(!j.out&&performance.now()-t0<ms);}
 if(j.out)jobs.delete(name);return j.out;
 },
 dispose(){clearTimeout(late);clearTimeout(idle);clearTimeout(nap);end();jobs.clear();lost=true;cend();wait.clear();},
 };
})();
const FX=(()=>{
 const v1=x=>({value:x}),v3=(x,y,z)=>({value:new THREE.Vector3(x,y,z)}),v4=(x,y,z,w)=>({value:new THREE.Vector4(x,y,z,w)});
 const hex=h=>(Array.isArray(h)?h:[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));
 const toLin=v=>(v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4));
 const lin=h=>hex(h).map(toLin);
 const curve=c=>{const q=6.2*c;return c*(q+.5)/(c*(q+1.7)+.06);};
 const uncurve=v=>{v=Math.min(v,.985);const a=6.2*(1-v),b=.5-1.7*v;return(-b+Math.sqrt(b*b+.24*a*v))/(2*a);};
 const back=h=>hex(h).map(uncurve);
 const room=()=>{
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
 return{KEY,BOXES,studio,norm};
 };
 const{KEY,BOXES,studio,norm}=room();
 const TOP=5;
 AWAY.add('studio',function*(room,TOP){
 const{studio,norm}=room(),SIZE=128,levels=[],F1=new Float32Array(1),B1=new Uint32Array(F1.buffer);
 const FACE=[(s,t)=>[1,-t,-s],(s,t)=>[-1,-t,s],(s,t)=>[s,1,t],(s,t)=>[s,-1,-t],(s,t)=>[s,-t,1],(s,t)=>[-s,-t,-1]];
 const half=v=>{F1[0]=Math.min(v,65504);const b=B1[0],e=(b>>23)-127,m=b&0x7fffff;return e<-27?0:e<-14?(0x400>>-e-14)+(m>>-e-1):(e+15<<10)+(m>>13);};
 for(let l=0,n=SIZE;n>=1;l++,n>>=1){
 const faces=[];
 for(let f=0;f<6;f++){
 const d=new Uint16Array(n*n*4);
 for(let j=0,k=0;j<n;j++){
 for(let i=0;i<n;i++,k+=4){const v=norm(FACE[f]((2*i+1)/n-1,(2*j+1)/n-1)),c=studio(v[0],v[1],v[2],Math.min(1,l/TOP));d[k]=half(c[0]);d[k+1]=half(c[1]);d[k+2]=half(c[2]);d[k+3]=15360;}
 if(n>32&&j%16===15)yield 0;
 }
 faces.push(d);
 }
 levels.push(faces);yield 0;
 }
 const sh=[[0,0,0,0],[0,0,0,0],[0,0,0,0]],N=1500;
 for(let i=0;i<N;i++){const y=1-(2*i+1)/N,r=Math.sqrt(1-y*y),a=i*2.399963,d=[r*Math.cos(a),y,r*Math.sin(a)],c=studio(d[0],d[1],d[2],.25,true);for(let k=0;k<3;k++){sh[k][3]+=.72*c[k]/N;for(let j=0;j<3;j++)sh[k][j]+=1.44*c[k]*d[j]/N;}}
 return{levels,sh};
 },room,TOP);
 function studioMap(L){
 const levels=L.map((faces,l)=>faces.map(d=>{const t=new THREE.DataTexture(d,128>>l,128>>l,THREE.RGBAFormat,THREE.HalfFloatType);t.needsUpdate=true;return t;}));
 const c=new THREE.CubeTexture(levels[0]);c.format=THREE.RGBAFormat;c.type=THREE.HalfFloatType;c.generateMipmaps=false;c.flipY=false;
 c.mipmaps=levels.slice(1).map(image=>({image}));c.minFilter=THREE.LinearMipmapLinearFilter;c.magFilter=THREE.LinearFilter;c.needsUpdate=true;c.name='fx studio';
 return c;
 }
 const u={
 uEnv:v1(null),uGrain:v1(null),uFin:v1(1),uAR:v1(0),uT:v1(0),uKey:v3(...KEY),uKeyC:v3(1.02,.93,.80),
 uShR:v4(0,0,0,0),uShG:v4(0,0,0,0),uShB:v4(0,0,0,0),
 uTop:v3(.004,.006,.011),uLow:v3(.003,.003,.005),uPool:v3(.018,.022,.034),uPoolD:v4(0,0,-1,7),uPx:v1(400),uNear:v1(1),uSeat:v3(0,0,4),uJoin:v1(0),uThree:v1(3),uFour:v1(4),
 uPlace:{value:Array.from({length:9},()=>new THREE.Vector3())},uPlaceK:v4(1,0,0,0),
 };
 const SHARED=`
uniform highp mat4 uS, uSI; uniform highp vec4 uGain, uFogK, uPoolD, uShR, uShG, uShB; uniform highp vec3 uKey, uKeyC, uTop, uLow, uPool, uPlace[9]; uniform highp vec4 uPlaceK; uniform highp float uA, uFin, uAR, uT, uPx, uNear, uAlone, uOther;
uniform highp int uThree, uFour;
vec3 fxCurve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
vec3 fxFin(vec3 c) { return uFin > 0.5 ? fxCurve(c) : c; }

vec3 fxPlace(vec3 d) { d = vec3(uPlaceK.x * d.x + uPlaceK.y * d.z, d.y, uPlaceK.x * d.z - uPlaceK.y * d.x); return max(uPlace[0] + uPlace[1] * d.y + uPlace[2] * d.z + uPlace[3] * d.x + uPlace[4] * (d.x * d.y) + uPlace[5] * (d.y * d.z) + uPlace[6] * (3.0 * d.z * d.z - 1.0) + uPlace[7] * (d.x * d.z) + uPlace[8] * (d.x * d.x - d.y * d.y), 0.0); }
vec3 fxBack(vec3 d) { vec3 c = mix(uLow, uTop, smoothstep(-0.55, 0.65, d.y)) + uPool * exp2((dot(d, uPoolD.xyz) - 1.0) * uPoolD.w); return mix(c, fxPlace(d), uPlaceK.z); }
`;
 const VSHARED=`
uniform highp vec3 uSeat;
#ifdef FX_PLAIN
uniform highp mat4 uDrawS, uShowS; uniform highp vec3 uEyeS, uSeatS; vec3 fxSeat() { return uSeatS; }
vec3 fxEye() { return uEyeS; }
#else
vec3 fxSeat() { return (uSI * vec4(uSeat, 1.0)).xyz; }
vec3 fxEye() { return (uSI * vec4(cameraPosition, 1.0)).xyz; }
#endif
float fxFog(float d) { float x = max(d * uNear - uFogK.x, 0.0) * uFogK.y; return exp2(-x * sqrt(x)); }
vec3 fxTurn(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
vec3 fxOct(vec2 e) { vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.0); n.xy += vec2(n.x < 0.0 ? t : -t, n.y < 0.0 ? t : -t); return normalize(n); }
#ifdef FX_PLAIN
vec4 fxClip(vec3 P) { return uShowS * vec4(P, 1.0); }
#else
vec4 fxClip(vec3 P) { return projectionMatrix * (viewMatrix * (uS * vec4(P, 1.0))); }
#endif
float fxWide(vec4 c) { return max(c.w, 0.01) / (uPx * projectionMatrix[1][1]); }
`;
 const LIGHT=`
struct Mat { vec3 col; float rough, metal, coat, open, sun, thin, wrap; vec3 emi; vec3 n; };
uniform highp samplerCube uEnv;
vec3 fxLight(Mat m, vec3 V) {
float nV = dot(m.n, V), nv = clamp(nV, 0.0, 1.0), nk = dot(m.n, uKey), a = m.rough;
vec3 wr = m.wrap * vec3(1.0, 0.45, 0.3), k3 = clamp((nk + wr) / (1.0 + wr), 0.0, 1.0);
vec4 n1 = vec4(m.n, 1.0);
vec3 all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0), dc = m.col * (1.0 - m.metal);
vec3 open = m.open / (1.0 - 0.85 * (1.0 - m.open) * min(m.col, vec3(0.9)));
vec3 c = dc * (uKeyC * k3 * (m.sun * uGain.x) + all * open * uGain.y);
vec3 R = 2.0 * nV * m.n - V;
float seen = clamp(m.open * 1.25 + (nv - 1.0) * (1.0 - m.open), 0.0, 1.0) * mix(m.sun, 1.0, 0.55);
vec4 r = a * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
float f = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; vec2 ab = vec2(-1.04, 1.04) * f + r.zw;
c += textureLod(uEnv, R, a * ${TOP}.0).rgb * (mix(vec3(0.04), m.col, m.metal) * ab.x + ab.y) * (seen * uGain.z);
#ifdef FX_COAT
{ float e = 1.0 - nv, fr = 0.04 + 0.96 * e * e * e * e * e; c = c * (1.0 - fr * m.coat) + textureLod(uEnv, R, 0.35).rgb * (fr * m.coat * seen * uGain.z); }
#endif
#ifdef FX_THIN
{ float t = clamp(dot(V, -uKey) * 0.5 + 0.5, 0.0, 1.0); c += sqrt(m.col) * m.col * uKeyC * (m.thin * (0.15 + 0.85 * t * t) * uGain.x); }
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
centroid varying vec3 vP, vV, vN; centroid varying vec4 vCol, vBake; varying float vOn;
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
vL = p * (FX_GSIZE); vec3 an = abs(n); float ax = an.x > an.y ? (an.x > an.z ? 0.0 : 2.0) : (an.y > an.z ? 1.0 : 2.0); vGx = vec2(ax, uGrainK.w);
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
vOn = uA * mix(1.0, fxFog(d), uFogK.z);
FX_LAST
gl_Position = on > 0.5 ? fxClip(vP) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
 const FMESH=`
centroid varying vec3 vP, vV, vN; centroid varying vec4 vCol, vBake; varying float vOn;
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
vec3 vBk;
FX_HEAD
void main() { vBk = fxBack(normalize(mat3(uS) * -vV));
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
{ bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? c : mix(vBk, c, vOn)), 1.0) * (ar ? vOn : 1.0); }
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
centroid varying vec3 vP, vV, vN; vec3 vBk; centroid varying vec4 vCol, vBake; varying float vOn; uniform vec3 uEmi; uniform vec4 uMore;
FX_HEAD
void main() { vBk = fxBack(normalize(mat3(uS) * -vV));
vec3 V = normalize(vV); float e = 1.0 - clamp(V.y, 0.0, 1.0), k = vBake.z; vec3 R = vec3(-V.x, V.y, -V.z);
vec3 c = vCol.rgb * (uKeyC * (max(uKey.y, 0.0) * vBake.y * uGain.x) + vec3(dot(uShR, vec4(0.0, 1.0, 0.0, 1.0)), dot(uShG, vec4(0.0, 1.0, 0.0, 1.0)), dot(uShB, vec4(0.0, 1.0, 0.0, 1.0))) * (vBake.x * uGain.y));
c += textureLod(uEnv, R, vCol.a * ${TOP}.0).rgb * ((0.04 + 0.5 * e * e * e * e * e) * vBake.x * uMore.x);
FX_BODY
c *= uGain.w;
gl_FragColor = uAR > 0.5 ? vec4(0.0, 0.0, 0.0, 0.55 * (1.0 - vBake.x) * k * vOn) : vec4(fxFin(mix(vBk, c + vBk * (1.0 - k), k * vOn)), 1.0);
}
`;
 function of(set){
 if(set.fx)return set.fx;
 const f=set.fx={uS:v1(new THREE.Matrix4()),uSI:v1(new THREE.Matrix4()),uGain:v4(1,1,1,1),uFogK:v4(3,0,1,0),uA:set.uA,uAlone:v1(1),uOther:v1(0),
 gain(key,fill=1,shine=1,exposure=1){f.uGain.value.set(key,fill,shine,exposure);return f;},fog(near,per){f.uFogK.value.x=near;f.uFogK.value.y=per;return f;}};
 const up=set.group.updateMatrixWorld;
 set.group.updateMatrixWorld=function(force){up.call(this,force);f.uS.value.copy(this.matrixWorld);f.uSI.value.copy(this.matrixWorld).invert();};
 return f;
 }
 const mark=(t,name,by)=>t.split(name).join(by||'');
 function shader(set,kind,vs,fs,o,own,def){
 if(!u.uEnv.value)prep(Infinity);
 const f=of(set),U=Object.assign({},u,{uS:f.uS,uSI:f.uSI,uGain:f.uGain,uFogK:f.uFogK,uAlone:f.uAlone,uOther:f.uOther,uA:set.uA},own,o.uniforms);
 if(typeof K!=='undefined'&&K.U)U.uPx=K.U.uPx;
 if(/\bvBk = /.test(o.last||''))vs=vs.replace(/  vBk = fxBack\([^;]*\);/,' ');
 vs=SHARED+VSHARED+mark(mark(mark(mark(vs,'FX_HEAD',o.head),'FX_MOVE',o.move),'FX_LAST',o.last),'FX_GSIZE',o.grainOf||'1.0');
 fs=SHARED+LIGHT+mark(mark(fs,'FX_HEAD',(o.head||'')+'\n'+(o.fhead||'')),'FX_BODY',o.body?`{ ${o.body} }`:'');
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
 function floor(set,o={}){
 const R=o.r||2.2,nr=o.rings||40,ns=o.sectors||72,P=[],S=[],I=[],sh=o.shade||(()=>[1,1]),po=o.pool||((x,z)=>{const q=Math.min(1,Math.hypot(x,z)/R),k=1-q*q;return k*k*k;});
 for(let i=0;i<=nr;i++)for(let j=0;j<ns;j++){const r=R*Math.pow(i/nr,1.35),a=j/ns*Math.PI*2,x=r*Math.cos(a),z=r*Math.sin(a),s=sh(x,z);P.push(x,0,z);S.push(Math.max(0,s[0])*255,Math.max(0,s[1])*255,Math.max(0,po(x,z))*255,0);if(i<nr){const b=i*ns+j,c=i*ns+(j+1)%ns;I.push(b,c,b+ns,c,c+ns,b+ns);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((e,i)=>(i%3===1?1:0)),3));g.setAttribute('aSh',new THREE.BufferAttribute(new Uint8Array(S),4,true));g.setIndex(I);
 const U=meshOwn(Object.assign({rough:.45},o));U.uMore.value.set(o.gloss===undefined?1:o.gloss,0,0,0);
 const m=shader(set,'floor',VMESH.replace('FX_LAST','vBake = aSh; FX_LAST'),FFLOOR,Object.assign({},o,{head:'FX_VONLY\n'+(o.head||'')}),U,{});
 m.vertexShader=m.vertexShader.replace('FX_VONLY','attribute vec4 aSh;');m.fragmentShader=m.fragmentShader.replace('FX_VONLY','');
 over(m);Object.defineProperty(m,'transparent',{configurable:true,get:()=>u.uAR.value>.5,set(){}});Object.defineProperty(m,'depthWrite',{configurable:true,get:()=>u.uAR.value<.5,set(){}});
 const e=new THREE.Mesh(g,m);e.position.y=o.y||0;e.frustumCulled=false;e.renderOrder=40;
 return e;
 }
 const quad=(()=>{const a=[],ix=[0,1,2,2,1,3];for(const y of[-1,1])for(const x of[-1,1])a.push(x,y,0);return{a,ix};})();
 function instanced(n,corners,index,attrs){
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(corners,3));g.setIndex(index);g.instanceCount=n;
 for(const[k,w,byte]of attrs){const a=new THREE.InstancedBufferAttribute(byte?new Uint8Array(n*w):new Float32Array(n*w),w,!!byte);g.setAttribute(k,a);}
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
{ bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? vLit : mix(vBk, vLit, vOn)), a * (ar ? vOn : 1.0)); }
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
{ bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? c : mix(vBk, c, vOn)), a * (ar ? vOn : 1.0)); }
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
 const e=holder(g,m,o.adds?Math.max(45,o.order||0):o.order);if(o.adds)lay(m,of(set));if(!split)return e;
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
if (x < 0.55 || dot(c, vec3(1.0)) < 0.02 + 0.8 * (1.0 - uAlone)) discard;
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
 const e=holder(g,m,o.order===undefined?46:o.order);
 if(o.depth===false)return e;
 const q=new THREE.ShaderMaterial({name:'fx-threads-depth',defines:Object.assign({FX_CORE:1},m.defines),uniforms:m.uniforms,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,transparent:true,depthWrite:true,colorWrite:false,toneMapped:false});set.mats.push(q);
 const w=new THREE.Mesh(g,q);w.frustumCulled=false;w.renderOrder=900;w.userData.page=1;Object.defineProperty(w,'visible',{configurable:true,get:()=>u.uFin.value<.5,set(){}});e.add(w);
 return e;
 }
 const links=(set,n,o={})=>{const e=line(set,instanced(n,quad.a,quad.ix,[['iA',4],['iB',4],['iCol',4,1],['iAux',4,1]]),o,{});const x=e.at.iAux;for(let i=0;i<n;i++)x[4*i+1]=255;return e;};
 function threads(set,curves,o={}){
 let n=0;for(const c of curves)n+=c.pts.length-1;
 const g=instanced(n,quad.a,quad.ix,[['iA',4],['iB',4],['iCol',4,1],['iAux',4,1],['iTa',3],['iTb',3]]),A=g.attributes,q=v=>Math.max(0,Math.min(255,Math.round(255*v)));
 let i=0;const r=(()=>{let s=7;return()=>{s=Math.imul(s,48271)%2147483647;return(s&0xffff)/65536;};})();
 for(const c of curves){
 const P=c.pts,m=P.length,L=[0],wa=Array.isArray(c.w)?c.w[0]:c.w,wb=Array.isArray(c.w)?c.w[1]:c.w,col=(Array.isArray(c.col)?c.col:lin(c.col)).map(Math.sqrt),seed=c.seed===undefined?r():c.seed;
 for(let k=1;k<m;k++)L.push(L[k-1]+Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1],P[k][2]-P[k-1][2]));
 const T=k=>{const a=P[Math.max(0,k-1)],b=P[Math.min(m-1,k+1)];return norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);},all=L[m-1]||1;
 let t0=T(0);
 for(let k=0;k<m-1;k++,i++){
 const t1=T(k+1),s0=L[k]/all,s1=L[k+1]/all;
 A.iA.array.set([...P[k],wa+(wb-wa)*s0],4*i);A.iB.array.set([...P[k+1],wa+(wb-wa)*s1],4*i);A.iTa.array.set(t0,3*i);A.iTb.array.set(t1,3*i);
 A.iCol.array.set([q(col[0]),q(col[1]),q(col[2]),q(c.light===undefined?1:c.light)],4*i);A.iAux.array.set([q(s0),q(s1),q(seed),q(c.free||0)],4*i);t0=t1;
 }
 }
 return line(set,g,o,{FX_BENT:1});
 }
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
 return holder(g,add(shader(set,'glow',VGLOW,FGLOW,o,{uLine:v4(o.light===undefined?1:o.light,o.fall===undefined?14:o.fall,0,0)},{})),o.order===undefined?48:o.order);
 }
 function inst(geometry,n){
 const g=new THREE.InstancedBufferGeometry();g.index=geometry.index;for(const k in geometry.attributes)g.setAttribute(k,geometry.attributes[k]);g.userData=geometry.userData;g.instanceCount=n;
 g.setAttribute('iPos',new THREE.InstancedBufferAttribute(new Float32Array(4*n),4));const q=new Float32Array(4*n);for(let i=3;i<4*n;i+=4)q[i]=1;
 g.setAttribute('iQuat',new THREE.InstancedBufferAttribute(q,4));g.setAttribute('iTint',new THREE.InstancedBufferAttribute(new Uint8Array(4*n).fill(255),4,true));
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);
 return g;
 }
 const MOOD0={top:'#0e121b',low:'#090a0f',pool:'#2b3448',size:.8,up:.1};
 const moods=new Map();
 function moodOf(m){
 if(moods.has(m))return moods.get(m);
 const o=Object.assign({},MOOD0,m),top=back(o.top),low=back(o.low),pk=back(o.pool),r=[...top,...low,...pk.map((v,i)=>Math.max(0,v-.5*(top[i]+low[i]))),7/(o.size*o.size),o.up];
 moods.set(m,r);return r;
 }
 const BASE=moodOf(MOOD0),W=new Float64Array(11),GLOW=[[...back('#1a1114'),...back('#0d0809'),...back('#a07860'),22],[...back('#6b4a3c'),...back('#3a2522'),...back('#d9ab84'),4.2]];
 const _d=new THREE.Vector3(),_e=new THREE.Vector3();
 function mix(sets,between=1){
 let sum=0,a1=0,a2=0,first=null;W.fill(0);
 for(const k in sets){const s=sets[k],a=s.group.visible?s.uA.value:0;if(a>a1){a2=a1;a1=a;first=s;}else if(a>a2)a2=a;}
 u.uJoin.value=Math.min(1,Math.max(a2/.3,(1-a1)/.3));
 for(const k in sets){const s=sets[k],f=s.fx;if(!f||!s.group.visible)continue;const o=s===first?a2:a1,x=Math.max(0,1-o/.5)*Math.min(1,Math.max(0,(s.uA.value-.35)/.6));f.uOther.value=o;f.uAlone.value=x*x*(3-2*x);}
 for(const k in sets){const s=sets[k],a=s.group.visible?s.uA.value:0;if(a<=.003)continue;const r=s.mood?moodOf(s.mood):BASE;sum+=a;for(let i=0;i<11;i++)W[i]+=a*r[i];}
 if(sum<.05){const k=.05-sum;sum=.05;for(let i=0;i<11;i++)W[i]+=k*BASE[i];}
 for(let i=0;i<11;i++)W[i]/=sum;
 {let g=Math.min(1,Math.max(0,1-a1/.75));g=g*g*(3-2*g)*between;let l=0;for(const k in sets)if(sets[k].group.visible&&sets[k].light)l+=sets[k].uA.value*sets[k].light;l/=sum;if(g>0)for(let i=0;i<10;i++)W[i]+=(GLOW[0][i]+(GLOW[1][i]-GLOW[0][i])*l-W[i])*g;}
 u.uTop.value.set(W[0],W[1],W[2]);u.uLow.value.set(W[3],W[4],W[5]);u.uPool.value.set(W[6],W[7],W[8]);u.uPoolD.value.w=W[9];
 }
 function frame(o){
 u.uT.value=o.t||0;u.uAR.value=o.ar?1:0;u.uFin.value=o.linear?0:1;u.uNear.value=1/(o.back||1);
 if(o.eye)u.uSeat.value.copy(o.eye);
 if(o.eye&&o.at){_d.subVectors(o.at,o.eye);const l=_d.length()||1;_d.y+=W[10]*l;_d.normalize();const p=u.uPoolD.value;p.set(_d.x,_d.y,_d.z,p.w);}
 }
 let stageMesh=null;const hide=x=>{if(stageMesh)stageMesh.visible=!x;};
 function stage(scene){
 const U=Object.assign({},u,{uA:v1(1),uS:v1(new THREE.Matrix4()),uSI:v1(new THREE.Matrix4()),uGain:v4(1,1,1,1),uFogK:v4(0,0,0,0),uAlone:v1(1),uOther:v1(0)});
 const m=new THREE.ShaderMaterial({name:'fx-back',uniforms:U,side:THREE.BackSide,depthWrite:false,toneMapped:false,blending:THREE.NoBlending,
 vertexShader:SHARED+'varying vec3 vD; void main() { vD = position; vec4 c = projectionMatrix * vec4(mat3(viewMatrix) * position * 100.0, 1.0); c.z = c.w * 0.999999; gl_Position = uAR > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : c; }',
 fragmentShader:SHARED+'varying vec3 vD; void main() { vec3 c = fxFin(fxBack(normalize(vD))); float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); gl_FragColor = vec4(c + (n - 0.5) / 255.0 * uFin, 1.0); }'});
 const g=new THREE.IcosahedronGeometry(1,3);
 stageMesh=new THREE.Mesh(g,m);stageMesh.frustumCulled=false;stageMesh.renderOrder=50;stageMesh.name='fx-back';scene.add(stageMesh);
 return stageMesh;
 }
 AWAY.add('grain',function*(){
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
 const out=new Uint8Array(N*N*4*TILES.length),h=new Float32Array(N*N),gl=new Float32Array(N*N);
 for(let k=0;k<TILES.length;k++){
 for(let y=0;y<N;y++){for(let x=0;x<N;x++){h[y*N+x]=TILES[k](x/N,y/N);gl[y*N+x]=gloss;}if(y%8===7)yield 0;}
 const at=(x,y)=>h[(y&255)*N+(x&255)];let sum=0,lo=1e9,hi=-1e9,av=0;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=at(x+1,y)-at(x-1,y),b=at(x,y+1)-at(x,y-1),v=h[y*N+x];sum+=a*a+b*b;av+=v;if(v<lo)lo=v;if(v>hi)hi=v;}
 yield 0;
 const s=.30/Math.sqrt(sum/(2*N*N)),mean=av/(N*N),r=.5/Math.max(hi-mean,mean-lo),b8=v=>Math.max(0,Math.min(255,Math.round(255*v)));
 for(let y=0,i=k*N*N*4;y<N;y++){for(let x=0;x<N;x++,i+=4){out[i]=b8(.5+.5*s*(at(x+1,y)-at(x-1,y)));out[i+1]=b8(.5+.5*s*(at(x,y+1)-at(x,y-1)));out[i+2]=b8(.5+r*(h[y*N+x]-mean));out[i+3]=b8(.5+gl[y*N+x]);}if(y%64===63)yield 0;}
 }
 return{d:out,n:N,k:TILES.length};
 });
 function grains({d,n,k}){
 const t=new THREE.DataArrayTexture(d,n,n,k);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;t.name='fx grain';
 return t;
 }
 function prep(ms=8){
 if(!u.uEnv.value){const L=AWAY.take('studio',ms);if(!L)return false;u.uEnv.value=studioMap(L.levels);[u.uShR,u.uShG,u.uShB].forEach((v,k)=>v.value.set(...L.sh[k]));}
 if(!u.uGrain.value){const g=AWAY.take('grain',ms);if(!g)return false;u.uGrain.value=grains(g);}
 return true;
 }
 function demo(GL,o={}){
 const r=GL.renderer,real=r.render.bind(r),eye=new THREE.Vector3(),at=new THREE.Vector3(...(o.at||[0,0,0]));let busy=false;stage(GL.scene);
 r.render=(s,c)=>{
 if(s===GL.scene)s.traverse(o=>{for(const m of[].concat(o.material||[],Array.isArray(o.userData.alt)?o.userData.alt:[]))plain(m,o);});
 if(busy||s!==GL.scene)return real(s,c);
 busy=true;const lens=o.lens&&typeof LENS!=='undefined'&&LENS.can&&!o.ar;if(lens){LENS.auto=false;LENS.step=LENS.top=3;LENS.at.copy(at);LENS.aperture=o.aperture||0;}
 for(const k in GL.sets)if(GL.sets[k].look)GL.sets[k].look(GL.lastS||{});
 mix(GL.sets);eye.setFromMatrixPosition(c.matrixWorld);frame({t:K.U.uTime.value,eye,at,linear:lens,ar:o.ar});
 if(!lens||!LENS.draw(r,s,c,K.U.uTime.value,.016)){u.uFin.value=1;if(o.ar)r.setClearColor(o.room||0x9a958c,1);real(s,c);}
 busy=false;
 };
 }
 const PRECISE=['float','int','sampler2D','sampler2DArray','samplerCube','sampler3D'].map(t=>`precision highp ${t};\n`).join('');
 const PLAIN_V=PRECISE+'#define FX_PLAIN 1\n#define attribute in\n#define varying out\n#define texture2D texture\n#define textureCube texture\nuniform mat4 modelMatrix, viewMatrix, projectionMatrix;\nuniform vec3 cameraPosition;\nattribute vec3 position;\nattribute vec3 normal;\n';
 const PLAIN_F=PRECISE+'#define varying in\n#define texture2D texture\n#define textureCube texture\n#define gl_FragColor fxOut\nuniform mat4 viewMatrix;\nuniform vec3 cameraPosition;\nout highp vec4 fxOut;\n';
 const LEAN=new Map(),given=M=>{for(const k in M.of){const[p,pick,as,n]=M.of[k];LEAN.set(k,{t:M.list[p],none:M.none[p],pick,as,n});}};
 const sum=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36);};
 const DU={uDrawS:v1(new THREE.Matrix4()),uShowS:v1(new THREE.Matrix4()),uEyeS:v3(0,0,0),uSeatS:v3(0,0,0)},drawn={cam:null,m:null};
 function onDraw(m,cam,o){
 const U=m.uniforms,I=U.uSI.value;DU.uDrawS.value.multiplyMatrices(I,o.matrixWorld);
 DU.uShowS.value.multiplyMatrices(cam.matrixWorldInverse,U.uS.value).premultiply(cam.projectionMatrix);DU.uEyeS.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(I);DU.uSeatS.value.copy(u.uSeat.value).applyMatrix4(I);
 if(drawn.cam===cam&&drawn.m===m)m.uniformsNeedUpdate=true;drawn.cam=cam;drawn.m=m;
 }
 const hook=function(r,scene,cam,geo,o){onDraw(this,cam,o);},old=typeof THREE!=='undefined'&&THREE.COMPAT&&THREE.COMPAT.rev<150;
 const drawnV=t=>t.split('uSI * modelMatrix').join('uDrawS');
 const was=m=>(m.userData.was?{isShaderMaterial:true,name:m.userData.was.name,defines:m.userData.was.defines,vertexShader:m.userData.was.v,fragmentShader:m.userData.was.f,uniforms:m.uniforms,extensions:m.extensions,glslVersion:null}:m);
 function plain(m,o){
 if(old&&o&&m.isShaderMaterial&&m.uniforms.uSI&&!(o.userData.drawn)){const was=o.onBeforeRender;o.userData.drawn=1;o.onBeforeRender=function(r,scene,cam,geo,x){was.apply(this,arguments);if(x.uniforms&&x.uniforms.uDrawS)onDraw(x,cam,o);};}
 if(!m.isShaderMaterial||m.userData.was||m.isRawShaderMaterial)return;if(m.uniforms.uSI){Object.assign(m.uniforms,DU);if(!old)m.onBeforeRender=hook;}
 const d=Object.keys(m.defines||{}).map(k=>`#define ${k} ${m.defines[k]}\n`).join('');
 const v=PLAIN_V+d+drawnV(m.vertexShader),f=PLAIN_F+d+m.fragmentShader,key=sum(v+f),L=LEAN.get(key);
 m.userData.was={name:m.name,v:m.vertexShader,f:m.fragmentShader,defines:m.defines,key};
 m.isRawShaderMaterial=true;m.type='RawShaderMaterial';m.glslVersion=THREE.GLSL3;m.defines={};m.name='';m.vertexShader=L?L.t[0]:v;m.fragmentShader=L?L.t[1]:f;
 if(L&&L.as){const U=m.uniforms=Object.assign({},m.uniforms);U.uPick=v1(L.pick);if(L.n.length)U.uN=v1(L.n);for(const k in L.as)U[k]=U[L.as[k]];for(const k of L.none)if(!U[k])U[k]=v1(null);}
 }
 const code={shared:SHARED,vshared:VSHARED,light:LIGHT},own=(set,more)=>{const f=of(set);return Object.assign({},u,{uS:f.uS,uSI:f.uSI,uGain:f.uGain,uFogK:f.uFogK,uAlone:f.uAlone,uOther:f.uOther,uA:set.uA},typeof K!=='undefined'&&K.U?{uPx:K.U.uPx}:{},more);};
 return{u,code,own,demo,KEY,BOXES,studio,lin,back,curve,uncurve,hex,of,solid,glass,floor,over,add,beads,links,threads,glow,inst,mix,frame,stage,hide,prep,moodOf,plain,given,whole:m=>[PLAIN_V,PLAIN_F].map((h,i)=>h+Object.keys(m.userData.was.defines||{}).map(k=>`#define ${k} ${m.userData.was.defines[k]}\n`).join('')+(i?m.userData.was.f:drawnV(m.userData.was.v))),was};
})();
const MODELS=(()=>{
 const files={},geos={},texs={},TYPE={u8:Uint8Array,s8:Int8Array,u16:Uint16Array,s16:Int16Array,u32:Uint32Array,f32:Float32Array};
 const ATTR={position:[3,true],aN:[2,true],aCol:[4,true],aBake:[4,true],aKind:[4,false],aUv:[2,true]};
 const read=AWAY.clerk(async url=>{
 const unzip=b=>{const h=new Uint8Array(b,0,2);return h[0]===0x1f&&h[1]===0x8b?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;};
 const ask=again=>fetch(url).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();}).then(unzip).catch(e=>(again?ask(false):Promise.reject(e)));
 const ab=await ask(true),d=new DataView(ab),u=new Uint8Array(ab,0,4);if(String.fromCharCode(...u)!=='OVA1')throw new Error('not a model file');
 const n=d.getUint32(4,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n))),base=Math.ceil((8+n)/4)*4,pics={};
 await Promise.all(Object.entries(head.images).map(([k,[o,len,mime]])=>createImageBitmap(new Blob([new Uint8Array(ab,base+o,len)],{type:mime}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(b=>{pics[k]=b;})));
 return{head,base,ab,pics};
 });
 const then={};const when=(name,f)=>{(then[name]=then[name]||[]).push(f);};
 function get(name){
 if(files[name])return files[name];
 const f=files[name]={ready:false,error:null};
 read(new URL(pkgUrl('data/'+name+'.bin'),location.href).href).then(v=>{if(files[name]!==f){for(const k in v.pics)v.pics[k].close();return;}Object.assign(f,v);f.ready=true;try{for(const g of then[name]||[])g();}catch(e){f.error=e;}},e=>{f.error=new Error(`the models of '${name}' could not be read: ${e.message}`);});
 return f;
 }
 function prep(names,ms){let all=true;for(const n of names.split(' ')){const f=get(n);if(f.error)throw f.error;if(!f.ready)all=false;}return all&&(typeof FX==='undefined'||FX.prep(ms));}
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
 return{get,when,prep,there:n=>!!(files[n]&&files[n].ready),done:n=>!!(files[n]&&(files[n].ready||files[n].error)),geo,tex,levels:(n,m)=>(file(n).head.meshes[m]||[]).length,names:n=>Object.keys(file(n).head.meshes),has:(n,m)=>!!file(n).head.meshes[m],arr:(n,a)=>{const f=file(n),v=f.head.arrays[a];if(!v)throw new Error(`MODELS: ${n} has no array ${a}`);return view(f,v);},meta:n=>file(n).head.meta,free:n=>{const f=files[n];if(f)f.ab=null;},
 dispose(){for(const k in texs){const b=texs[k].image;texs[k].dispose();if(b&&b.close)b.close();delete texs[k];}for(const k in geos){geos[k].dispose();delete geos[k];}for(const k in files)delete files[k];}};
})();
const LOAD_REST='rest',LOAD_WAIT='wait',LOAD_MS=4,PACE={ses:null,at:-1e9,due:false,said:0,still:false,n:0,ch:null,end:Infinity};
const loadLate=()=>performance.now()>PACE.end,loadPaced=()=>!!HOST.session&&performance.now()-PACE.at<(ASK.cur?3000:150);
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
 LOAD.t=0;const t0=performance.now(),paced=loadPaced();PACE.end=t0+(paced?LOAD_MS:40);
 let rest=askTurn(),wait=false;
 while(!LOAD.gone&&LOAD.i<LOAD.steps.length&&!rest&&!loadLate()){
 const[label,fn,scene,,card]=LOAD.steps[LOAD.i],t1=performance.now();let more=false;
 if(card&&ASK.cur&&paced){wait=true;break;}
 try{
 do{
 const r=loadRun?loadRun.next():fn(),v=loadRun?r.value:r;
 if(loadRun){more=!r.done;if(!more)loadRun=null;}else if(r&&typeof r.next==='function'){loadRun=r;more=true;}else more=r===true||r===LOAD_REST||r===LOAD_WAIT;
 wait=more&&v===LOAD_WAIT;rest=wait||(more&&paced&&v===LOAD_REST);
 }while(more&&!rest&&!loadLate()&&loadRun);
 }catch(err){
 PACE.end=Infinity;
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
 PACE.end=Infinity;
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
function*loadSet(k){
 const at=SETS[k],g=at.parts?at.parts(K):null;let s=null;
 if(g)for(;;){const r=g.next();if(r.done){s=r.value;break;}yield r.value||true;}else s=at(K);
 GL.sets[k]=s;GL.world.add(s.group);s.setAlpha(0);yield;
 for(const[m,o]of calmMats(s.group)){FX.plain(m,o);yield;}
}
const calmParts=make=>{const f=K=>{const g=make(K);for(;;){const r=g.next();if(r.done)return r.value;}};f.parts=make;return f;};
const calmMats=root=>{const L=new Map();root.traverse(o=>{if(o.material)for(const m of[].concat(o.material,o.userData&&Array.isArray(o.userData.alt)?o.userData.alt:[]))if(m&&m.isMaterial)L.set(m,o);});return L;};
const SEND_MB=1e6,SEND={seen:new Set(),draw:[],sent:0,sc:null,cam:null,put:null,rt:null};
const sendDone=n=>{SEND.sent+=n;if(SEND.sent<SEND_MB)return false;SEND.sent=0;return true;};
function sendFind(root){
 const L={pairs:[],arrays:[],tex:[]},one=(v,to)=>{if(v&&!SEND.seen.has(v)){SEND.seen.add(v);to.push(v);}},vr=!!HOST.session;
 root.traverse(o=>{
 if(!o.geometry||!o.material||(vr&&o.userData.page))return;for(const k in o.geometry.attributes)one(o.geometry.attributes[k],L.arrays);
 for(const m of[].concat(o.material,Array.isArray(o.userData.alt)?o.userData.alt:[])){
 if(!m||!m.isMaterial)continue;L.pairs.push({o,m});one(m.map,L.tex);
 for(const k in m.uniforms||{}){const v=m.uniforms[k].value;if(v&&v.isTexture&&(!m.vertexShader||m.vertexShader.includes(k)||m.fragmentShader.includes(k)))one(v,L.tex);}
 }
 });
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
function*loadSend(root){
 const L=sendFind(root),n=L.arrays.length+L.tex.length||1;let k=0;const on=()=>{LOAD.part=++k/n;};
 ASK.q.push(...L.pairs);if(!HOST.session)yield*askRest();
 const h=SEND.put=SEND.put||Object.assign(new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({visible:false})),{frustumCulled:false}),g=h.geometry;
 let b=0;const go=()=>{sendDraw(h);for(const x of Object.keys(g.attributes))g.deleteAttribute(x);b=0;};
 for(const a of L.arrays){const z=a.array.byteLength;if(b&&b+z>SEND_MB){go();yield LOAD_REST;}g.setAttribute(b?'a'+k:'position',a);b+=z;on();}
 if(b){const z=b;go();yield sendDone(z)?LOAD_REST:true;}
 for(const t of L.tex){yield*sendPicture(t);on();}
}
const ASK_LOST=.15,ASK={q:[],cur:null,own:[],o:null,texts:0,done:new Set(),k:1,ms:new Map(),ks:[],log:[],went:0,last:0,per:0,gaps:[],quiet:0,lost:[]};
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
 const A=ASK,r=GL.renderer;if(!r||!loadPaced())return false;let c=A.cur;
 if(c){
 if(!c.at){if(!askLinked(c))return false;if(c.sync)r.getContext().deleteSync(c.sync);c.at=performance.now();return false;}
 const took=c.lost*A.per;A.ks.push(Math.max(.02,Math.min(3,took/c.ms)));if(A.ks.length>5)A.ks.shift();A.k=A.ks.slice().sort((a,b)=>a-b)[A.ks.length>>1];
 A.log.push([Math.round(c.t0),Math.round(c.ms),Math.round(took),+A.k.toFixed(2)]);A.cur=null;askWords(c.q);return true;
 }
 while(A.q.length&&!loadLate()){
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
function askEnd(){for(const m of ASK.own.splice(0))m.dispose();ASK.o=null;}
function askWords(q){
 if(!q||!q.getUniforms||ASK.done.has(q))return false;ASK.done.add(q);
 const r=GL.renderer,D=r.debug,was=D.checkShaderErrors,gl=r.getContext();
 try{if(loadPaced()&&q.program&&gl.getProgramParameter(q.program,gl.LINK_STATUS))D.checkShaderErrors=false;q.getUniforms();}catch(e){}finally{D.checkShaderErrors=was;}
 return true;
}
function*askTexts(){
 if(!MODELS.there('shaders'))return;const T=MODELS.meta('shaders'),vr=!!HOST.session;FX.given(T);
 T.list.forEach(([v,f],i)=>{ASK.ms.set(v,Math.max(T.ms[i],ASK.ms.get(v)||0));if(!(vr&&T.page.includes(i))){ASK.q.push({v,f,ms:T.ms[i]});ASK.texts++;}});
 if(!HOST.session)yield*askRest();
}
function*askRest(){while(ASK.q.length){const p=ASK.q.shift();if(p.v)ASK.texts--;sendAsk(p.m?p:{o:ASK.o,m:askOwn(p)});if(p.o)SEND.draw.push(p);yield true;}}
function sendDraw(o,cam){
 const r=GL.renderer,sc=SEND.sc=SEND.sc||new THREE.Scene(),rt=SEND.rt=SEND.rt||new THREE.WebGLRenderTarget(4,4,{samples:HOST.session?4:0}),was=r.getRenderTarget(),xr=r.xr.enabled,ar=r.autoClear,far=[];
 if(!SEND.cam){const c=SEND.cam=new THREE.PerspectiveCamera(50,1,0.1,10);c.position.set(0,1e5,0);c.lookAt(0,2e5,0);c.updateMatrixWorld();}
 if(cam)o.traverseVisible(x=>{if(x.frustumCulled&&x.geometry){x.frustumCulled=false;far.push(x);}});
 const kids=GL.scene.children,par=o.parent;sc.children=kids.filter(x=>x.isLight).concat(o);r.xr.enabled=false;r.autoClear=false;
 try{r.setRenderTarget(rt);r.render(sc,cam||SEND.cam);}finally{r.setRenderTarget(was);r.xr.enabled=xr;r.autoClear=ar;sc.children=[];o.parent=par;for(const x of far)x.frustumCulled=true;}
}
function*sendPicture(t){
 const r=GL.renderer,im=t.image,d=im&&im.data,cv=!!im&&typeof HTMLCanvasElement!=='undefined'&&im instanceof HTMLCanvasElement&&im.getContext('2d'),deep=t.isDataArrayTexture||t.isData3DTexture?im.depth:1,flat=!!im&&(d?d instanceof Uint8Array||d instanceof Uint8ClampedArray:cv?true:typeof ImageBitmap!=='undefined'&&im instanceof ImageBitmap),red=t.format===THREE.RedFormat,B=red?1:4,bytes=(im.width||512)*(im.height||512)*B;
 if(!flat||t.isCubeTexture||!t.source||!r.capabilities.isWebGL2||!r.state.pixelStorei||!red&&t.format!==THREE.RGBAFormat||t.type!==THREE.UnsignedByteType||t.flipY||t.premultiplyAlpha||(t.mipmaps&&t.mipmaps.length)||bytes*deep<4096){r.initTexture(t);yield sendDone(bytes*deep)?LOAD_REST:true;return;}
 const gl=r.getContext(),S=r.state,F=red?gl.RED:gl.RGBA,T=t.isData3DTexture?gl.TEXTURE_3D:t.isDataArrayTexture?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,rows=Math.max(1,Math.min(im.height,Math.floor(SEND_MB/4/(im.width*B))));
 const small=t.generateMipmaps,had=t.mipmaps;if(small){t.mipmaps=[];for(let w=im.width,h=im.height,z=t.isData3DTexture?deep:1;;w=Math.max(1,w>>1),h=Math.max(1,h>>1),z=Math.max(1,z>>1)){t.mipmaps.push({width:w,height:h,depth:z});if(w*h*z===1)break;}t.generateMipmaps=false;}
 t.source.dataReady=false;try{r.initTexture(t);}finally{t.source.dataReady=true;t.mipmaps=had;t.generateMipmaps=small;}
 const x=r.properties.get(t).__webglTexture,set=(align,skip)=>{S.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);S.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);S.pixelStorei(gl.UNPACK_ALIGNMENT,align);S.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,skip);};yield LOAD_REST;
 for(let z=0;z<deep;z++)for(let y=0;y<im.height;y+=rows){
 const n=Math.min(rows,im.height-y);S.bindTexture(T,x);
 if(d){const part=d.subarray(B*im.width*(y+im.height*z),B*im.width*(y+n+im.height*z));set(B,0);if(T===gl.TEXTURE_2D)gl.texSubImage2D(T,0,0,y,im.width,n,F,gl.UNSIGNED_BYTE,part);else gl.texSubImage3D(T,0,0,y,z,im.width,n,1,F,gl.UNSIGNED_BYTE,part);}
 else if(cv){set(4,0);gl.texSubImage2D(T,0,0,y,im.width,n,F,gl.UNSIGNED_BYTE,cv.getImageData(0,y,im.width,n).data);}
 else{set(4,y);gl.texSubImage2D(T,0,0,y,im.width,n,F,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);}
 yield sendDone(im.width*n*B)?LOAD_REST:true;
 }
 if(t.generateMipmaps){S.bindTexture(T,x);gl.generateMipmap(T);yield LOAD_REST;}
}
function*loadFirst(){
 const r=GL.renderer,seen=new Set(),t0=performance.now();let n=0,left=()=>SEND.draw.length+ASK.q.length+(ASK.cur?1:0);
 while(left()){
 if(!HOST.session)yield*askRest();
 const ready=p=>{const q=r.properties.get(p.m).currentProgram;return!q||!q.isReady||q.isReady();};
 let i=ASK.cur?-1:SEND.draw.findIndex(ready);if(i<0){if(loadPaced()?left()&&!(SEND.draw.length&&!ASK.q.length&&!ASK.cur&&performance.now()-t0>20000):performance.now()-t0<8000){yield LOAD_WAIT;continue;}i=0;if(!SEND.draw.length)break;}
 const{o,m}=SEND.draw.splice(i,1)[0],g=o.geometry,q=r.properties.get(m).currentProgram,fresh=!!q&&!seen.has(q);if(q)seen.add(q);
 if(fresh&&askWords(q))yield LOAD_REST;
 const Kind=o.isPoints?THREE.Points:o.isLineSegments?THREE.LineSegments:o.isLine?THREE.Line:o.isSprite?THREE.Sprite:THREE.Mesh,st=Kind===THREE.Sprite?new Kind(m):new Kind(g,m),a=g.drawRange.start,b=g.drawRange.count,c=g.instanceCount;
 st.frustumCulled=false;if(g.isInstancedBufferGeometry)g.instanceCount=1;g.setDrawRange(0,96);
 try{sendDraw(st);}catch(e){console.warn('not drawn ahead',e);}finally{g.setDrawRange(a,b);if(g.isInstancedBufferGeometry)g.instanceCount=c;}
 n++;LOAD.part=n/(n+left());yield fresh?LOAD_REST:true;if(fresh&&!HOST.session)yield*loadDone();
 }
 askEnd();
}
function*loadDone(){
 const gl=GL.renderer.getContext(),t0=performance.now();if(!gl.fenceSync||HOST.session)return;
 const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();while(gl.getSyncParameter(s,gl.SYNC_STATUS)!==gl.SIGNALED&&performance.now()-t0<12000)yield LOAD_WAIT;gl.deleteSync(s);
}
function loadKinds(){
 const G=new THREE.Group(),t=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1),g=new THREE.PlaneGeometry(1,1),flat={transparent:true,depthTest:false,depthWrite:false};t.needsUpdate=true;
 for(const o of[{map:t,...flat},{map:t,...flat,side:THREE.DoubleSide},{map:t,transparent:true,alphaTest:0.1},{color:0xffffff,...flat}])G.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial(o)));
 if(XR.warmed)XR.warmed.traverse(o=>{if(o.material&&!o.isMesh)ASK.q.push({o,m:o.material});});
 return(XR.warmed2=G);
}
function*loadPanels(){
 if(!HOST.session)return;
 {const s=HOST.session,b=s.environmentBlendMode;XR.clear=!(b&&b!=='opaque')&&HOST.mode!=='immersive-ar';}
 if(document.fonts&&!XR.fontOK){let in_=false;Promise.all([document.fonts.load(vfont(30,700)),document.fonts.load(vfont(30))]).then(()=>{XR.fontOK=1;TXW.clear();}).catch(()=>{}).then(()=>{in_=true;});const t0=performance.now();while(!in_&&performance.now()-t0<1500)yield LOAD_WAIT;}
 if(APP.mode==='story')updateStoryDOM(storyT(APP.t));XR.last=[];
 for(const P of[XR.main,XR.foot]){
 yield LOAD_REST;panelLook(P,performance.now(),true);yield LOAD_REST;yield LOAD_REST;GL.renderer.initTexture(P.tex);XR.last.push(P.last);
 yield LOAD_REST;if(P.back&&P.back.t===undefined)panelBackDraw(P.back,true);
 }
}
function*loadLabels(){
 if(!HOST.session||APP.mode!=='story'||xrLabelMode()==='hidden')return;
 for(const L of ST.labels){if(L.sprite||L.sign)continue;try{(xrLabelMode()==='fixed'?labelSign(L):labelSprite(L)).visible=false;}catch(e){hideLabelXR(L);}yield LOAD_REST;}
}
function loadSetAt(t){
 const r=GL.renderer,c=_calmC||(_calmC=new THREE.Color()),k=r.getClearAlpha();r.getClearColor(c);
 try{const S=storyState(t,storyOwn());storyCam(t);updateSets(S,t,0,true);updateLight(true);loadLook(t,S);}finally{r.setClearColor(c,k);}
}
let _calmC=null;
function*loadOnce(){
 if(!HOST.session||APP.mode!=='story')return;
 loadSetAt(storyT(APP.t));yield LOAD_REST;sendDraw(GL.rig);yield LOAD_REST;
}
function*loadThrough(){
 if(!HOST.session||APP.mode!=='story'||!MODELS.there('shaders'))return;const at=MODELS.meta('shaders').at[HOST.mode==='immersive-ar'?'ar':'vr']||[],cam=new THREE.PerspectiveCamera(100,1,.05,50);let n=0;
 for(const t of at){
 const t0=performance.now();while(loadPaced()&&!askMay(20,1)&&performance.now()-t0<1500)yield LOAD_WAIT;
 loadSetAt(t);yield true;
 GL.rig.updateMatrixWorld(true);cam.position.set(0,0,3.6*GL.world.scale.x);cam.updateMatrixWorld();sendDraw(GL.rig,cam);LOAD.part=++n/at.length;yield LOAD_REST;
 }
}
const BTN=[];
function btnHold(over){
 for(const b of BTN.splice(0))b.style.display='';
 if(!over)for(const b of[$('#btnVR'),$('#btnAR')])if(b&&b.hidden){b.style.display='none';BTN.push(b);}
}
function loadGone(){
 SEND.draw.length=0;SEND.seen.clear();ASK.q.length=0;if(SEND.rt)SEND.rt.dispose();if(SEND.put){SEND.put.geometry.dispose();SEND.put.material.dispose();}SEND.rt=SEND.put=null;
 if(PACE.ch){PACE.ch.port1.onmessage=null;PACE.ch.port1.close();PACE.ch=null;}btnHold(true);askEnd();
 for(const w of[XR.warmed,XR.warmed2])if(w)w.traverse(o=>{if(o.geometry)o.geometry.dispose();if(w===XR.warmed2&&o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}});
}
// Method after "Cloud Forest" by Robin Witzner (MIT, src/render/optics.ts: the blur's formula, contact shade by pairs, the glow's and
const LENS=(()=>{
 const MAXPX=2.35e6,KEY='ovary3d.lens',NAR=32,FAR=22;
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
const STAIN=()=>{
 const M=MODELS.meta('page'),W=M.W,H=M.H,T=M.T,BEND=5.2,SC=.74,HALO=.62,[EW,EH,EX,EY]=M.edge,f3=x=>x.toFixed(4),v1=x=>({value:x}),v4=(...a)=>({value:new THREE.Vector4(...a)}),KIND=[...OVARY3D_DATA.KEYS,'cyst'],COL=KIND.map(k=>FX.lin(OVARY3D_DATA.col[k]));
 const bend=(x,y,z=0)=>{const a=x/BEND;return[Math.sin(a)*(BEND-z),y,BEND-(BEND-z)*Math.cos(a)];};
 const bends=`
vec3 pgBend(vec3 p) { float a = p.x / ${f3(BEND)}, r = ${f3(BEND)} - p.z; return vec3(sin(a) * r, p.y, ${f3(BEND)} - cos(a) * r); }
vec3 pgTurn(float x, vec3 n) { float a = x / ${f3(BEND)}, c = cos(a), s = sin(a); return vec3(c * n.x - s * n.z, n.y, s * n.x + c * n.z); }
`;
 const glsl=`
float pgA = 1.0, pgV = 1.0; uniform sampler2D uPh, uPe, uPm, uPd; uniform vec4 uLamp, uKa; uniform float uKb, uPaint; uniform vec3 uCols[5];
vec3 pgBack(vec3 v) { v = min(v, vec3(0.985)); vec3 a = 6.2 * (1.0 - v), b = 0.5 - 1.7 * v; return (sqrt(b * b + 0.24 * a * v) - b) / (2.0 * a); }
vec3 pgShow(vec3 pic) { return pgBack(pow(max(pic, vec3(0.0)), vec3(0.4545))) / uGain.w; }
float pgLit(float k) { return mix(uLamp.w, 1.0, k < 0.5 ? uKa.x : k < 1.5 ? uKa.y : k < 2.5 ? uKa.z : k < 3.5 ? uKa.w : uKb); }

float pgLamp(vec2 p) {
float l = 0.965 + 0.030 * sin(p.x * 2.3 + p.y * 1.7 + uLamp.z) + 0.018 * sin(p.x * 5.1 - p.y * 4.2 - 1.6 * uLamp.z);
return l * uLamp.x * smoothstep(0.0, 0.9, uLamp.y * 2.9 - length(p));
}
vec3 pgDusk(float l) { float k = clamp(l, 0.0, 1.0); return vec3(0.985, 0.968, 0.945) * l * mix(vec3(0.95, 0.54, 0.78), vec3(1.0), k); }
float pgEdge(vec2 p) { return texture2D(uPd, vec2(p.x / ${f3(EX)} + 0.5, 0.5 - p.y / ${f3(EY)})).r * 0.92 - 0.66; }
float pgFar(float d) { float k = clamp((d + ${f3(HALO)}) / ${f3(HALO*.96)}, 0.0, 1.0), k2 = k * k; k = k2 * (0.05 + 0.13 * k2 * k); return uFin > 0.5 ? k : 0.055 * k; }
vec3 pgRound(float e) { return vec3(0.94, 0.76, 0.90); }
vec2 pgUV(vec2 p) { return vec2(p.x / ${f3(W)} + 0.5, 0.5 - p.y / ${f3(H)}); }
vec2 pgDyes(vec2 uv) { return vec2(-log(max(texture2D(uPh, uv).r, 0.012)), -log(max(texture2D(uPe, uv).r, 0.012))); }
vec3 pgOD(float h, float e, float x, float b) { return vec3(1.02, 1.20, 0.36) * h + vec3(0.15, 1.02, 0.42) * e + vec3(0.16, 0.55, 1.10) * x + vec3(0.22, 0.50, 0.95) * b; }
vec3 pgTint(vec2 q, vec3 m, vec2 dye) { float k = floor(m.g * 5.1); return pgOD(q.x * dye.x, q.y * dye.y, clamp(q.y - 1.1, 0.0, 1.0) * 1.6 * dye.y, smoothstep(0.47, 0.54, m.r) * step(0.5, k) * step(k, 1.5) * (0.16 + 0.30 * smoothstep(0.18, 0.42, q.y)) * dye.y); }

vec3 pgPic(vec2 p, vec2 dye, inout float lamp, out float clear) {
vec2 uv = pgUV(p), q = pgDyes(uv); vec3 m = texture2D(uPm, uv).rgb; float k = floor(m.g * 5.1);
clear = exp2(-2.2 * (q.x + q.y)); lamp *= mix(uLamp.w, pgLit(k), smoothstep(0.38, 0.52, m.r)); vec3 pic = pgDusk(lamp) * exp(-1.18 * pgTint(q, m, dye));
pic = mix(pic, vec3(0.80, 0.50, 0.68) * lamp, clear * min(1.0, dye.x) * (1.0 - smoothstep(0.02, 0.20, pgEdge(p))));

if (uPaint > 0.002) {
float lum = dot(pic, vec3(0.3, 0.5, 0.2)) / max(lamp, 0.02), f = uPaint * 1.20 - m.b * 1.02 + 0.10 * (lum - 0.55), in2 = smoothstep(0.490, 0.525, m.r) * step(m.b, 0.992), wet = smoothstep(0.0, 0.13, f) * in2, rim = smoothstep(0.75, 0.51, m.r), brim = wet * exp2(-900.0 * (f - 0.05) * (f - 0.05)); int ki = int(k + 0.5);
vec3 c = pow(uCols[ki], vec3(0.95 + 0.45 * rim + 0.25 * brim)); pic = mix(pic * mix(1.0, 0.66, smoothstep(0.0, 0.25, uPaint)), c * lamp * (0.28 + 0.80 * lum) * (1.0 - 0.16 * rim), wet * 0.90);
}
return pic;
}
`;
 const pane='m.col = vec3(0.004); m.open = 1.0; m.sun = 0.0; m.rough = 0.22; m.emi = pgShow(pic);';
 const tex=(n,red)=>{const t=MODELS.tex('page',n);if(red){t.format=THREE.RedFormat;t.anisotropy=8;}else{t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;}return t;};
 const edges={},edge=s=>{if(!edges[s]){const t=edges[s]=new THREE.DataTexture(MODELS.arr('page',s+'edge'),EW,EH,THREE.RedFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;}return edges[s];};
 const own=(s,more)=>Object.assign({uPh:v1(tex(s+'h',true)),uPe:v1(tex(s+'e',true)),uPm:v1(tex(s+'map')),uPd:v1(edge(s)),uLamp:v4(1,1,0,1),uKa:v4(0,0,0,0),uKb:v1(0),uPaint:v1(0),uCols:v1(COL.map(c=>new THREE.Vector3(...c)))},more);
 const rim=(s,step=1)=>{const r=MODELS.arr('page',s+'rim'),P=[];for(let i=0;i<r.length;i+=2*step)P.push([r[i]/1e4,r[i+1]/1e4]);return P;};
 const plane=(P,I)=>{const g=new THREE.BufferGeometry(),n=P.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Array.from({length:3*n},(_,i)=>(i%3===2?1:0)),3));g.setIndex(I);return g;};
 function star(s,rows=8,step=1){
 const R=rim(s,step),n=R.length,P=[0,0,0],I=[];for(let j=1;j<=rows;j++)for(const[x,y]of R)P.push(x*j/rows,y*j/rows,0);
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const k=(i+1)%n,a=1+(j-1)*n,b=1+j*n;if(!j)I.push(0,b+i,b+k);else I.push(a+i,b+i,b+k,a+i,b+k,a+k);}return plane(P,I);
 }
 function round(s,rows=6){
 const R=rim(s,1),n=R.length,P=[],I=[],w=Math.round(n/14),F=R.map((_,i)=>{let x=0,y=0,c=0;for(let k=-w;k<=w;k++){const g=1-Math.abs(k)/(w+1),p=R[(i+k+n)%n];x+=g*p[0];y+=g*p[1];c+=g;}return[x/c,y/c];});
 const N=F.map((_,i)=>{const p=F[(i-6+n)%n],q=F[(i+6)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[1]-p[1])/l,(p[0]-q[0])/l];});
 for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){const d=Math.pow(j/rows,1.2),r=HALO*1.10;P.push(R[i][0]+(F[i][0]+N[i][0]*r-R[i][0])*d,R[i][1]+(F[i][1]+N[i][1]*r-R[i][1])*d,0);}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const k=(i+1)%n,a=j*n,b=a+n;I.push(a+i,b+i,b+k,a+i,b+k,a+k);}return plane(P,I);
 }
 const figures=()=>{const cv=document.createElement('canvas'),W=40,H=64;cv.width=12*W;cv.height=H;const x=cv.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,cv.width,H);x.strokeStyle='#fff';x.lineWidth=11;x.lineCap='round';x.lineJoin='round';
 ['M30 6C10 6 6 28 6 50C6 72 10 94 30 94C50 94 54 72 54 50C54 28 50 6 30 6Z','M14 22L34 6L34 94','M8 29C8 -1 52 -1 52 28C52 50 8 70 8 94L54 94','M9 17C16 2 50 0 50 27C50 43 36 48 25 48C40 48 54 54 54 71C54 98 14 101 7 80','M43 94L43 6L6 67L56 67','M50 6L16 6L12 45C24 33 54 36 54 64C54 98 16 101 7 82','M46 8C22 14 7 42 7 66C7 84 17 94 31 94C45 94 54 84 54 68C54 38 14 40 7 64','M7 6L54 6L24 94','M30 48C10 44 10 7 30 6C50 7 50 44 30 48C4 54 4 94 30 94C56 94 56 54 30 48Z','M14 92C38 86 53 58 53 34C53 16 43 6 29 6C15 6 6 16 6 32C6 62 46 60 53 36','M30 90L30 92'].forEach((d,i)=>{x.save();x.translate(i*W+6,7);x.scale(.47,.50);x.stroke(new Path2D(d));x.restore();});
 const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t;};
 return{XR:{at:[.50,.06,-2.2],big:5,most:1.5},W,H,T,BEND,SC,KIND,COL,bend,bends,glsl,pane,tex,own,rim,star,round,figures,mean:s=>M[s].mean};
};
const EGGK=(()=>{
 const N=64;let tex=null;
 AWAY.add('egg grain',function*(N){
 const A=new Float32Array(N*N*N*4),M=N-1;let s=20261;const r=()=>{s=Math.imul(s,48271)%2147483647;if(s<0)s+=2147483647;return s/2147483647;};
 const each=(x,y,z,R,f)=>{const e=Math.ceil(R);for(let k=-e;k<=e;k++)for(let j=-e;j<=e;j++)for(let i=-e;i<=e;i++){const X=Math.floor(x)+i,Y=Math.floor(y)+j,Z=Math.floor(z)+k,d=Math.hypot(X-x,Y-y,Z-z);if(d<R)f(4*((X&M)+N*((Y&M)+N*(Z&M))),d/R);}};
 for(let n=0;n<11000;n++){const w=.35+.65*r()*r();each(r()*N,r()*N,r()*N,1.3+1.1*r(),(o,d)=>{A[o]+=w*(1-d*d)*(1-d*d);});if(n%700===0)yield 0;}
 for(let n=0;n<46;n++){const R=2.4+3.6*r()*r(),w=.6+.4*r();each(r()*N,r()*N,r()*N,R+1,(o,d)=>{const e=d*(R+1)/R,v=e<.72? .34:Math.max(0,1-Math.abs(e-.86)*5.5);A[o+1]=Math.max(A[o+1],w*v);});}
 yield 0;
 const L=[4,8,16].map((p,q)=>{const g=new Float32Array(p*p*p);for(let i=0;i<g.length;i++)g[i]=r();return{p,g};}),F=[6,12,20].map(p=>{const g=new Float32Array(p*p*p);for(let i=0;i<g.length;i++)g[i]=r();return{p,g};});
 const at=(l,x,y,z)=>{const p=l.p,X=x*p/N,Y=y*p/N,Z=z*p/N,i=Math.floor(X),j=Math.floor(Y),k=Math.floor(Z),q=t=>t*t*(3-2*t),a=q(X-i),b=q(Y-j),c=q(Z-k),g=l.g,v=(e,f,h)=>g[(i+e)%p+p*((j+f)%p+p*((k+h)%p))],m=(u,w,t)=>u+(w-u)*t;return m(m(m(v(0,0,0),v(1,0,0),a),m(v(0,1,0),v(1,1,0),a),b),m(m(v(0,0,1),v(1,0,1),a),m(v(0,1,1),v(1,1,1),a),b),c);};
 for(let z=0,o=0;z<N;z++){for(let y=0;y<N;y++)for(let x=0;x<N;x++,o+=4){A[o+2]=.55*at(L[0],x,y,z)+.3*at(L[1],x,y,z)+.15*at(L[2],x,y,z);let f=0;for(let i=0;i<3;i++)f=Math.max(f,(1-Math.abs(2*at(F[i],x,y,z)-1)*3.2)*[1,.85,.7][i]);A[o+3]=Math.max(0,f);}if(z%4===3)yield 0;}
 const B=new Uint8Array(A.length);let hi=0;for(let i=0;i<A.length;i+=4)hi=Math.max(hi,A[i]);for(let i=0;i<A.length;i++)B[i]=Math.min(255,255*(i%4===0?A[i]/(hi*.62):A[i]));yield 0;
 return{d:B};
 },N);
 function picture(B){
 const t=new THREE.Data3DTexture(B,N,N,N);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;t.name='egg grain';
 return t;
 }
 function prep(ms=8){if(!FX.prep(ms))return false;if(!tex){const g=AWAY.take('egg grain',ms);if(g)tex=picture(g.d);}return!!tex;}
 const VS=`
varying vec3 vO, vD; varying float vOn, vNear; varying vec3 vBk; uniform float uAhead;
void main() {
mat4 W = uSI * modelMatrix; vec3 P = (W * vec4(position, 1.0)).xyz, eye = fxEye();
vO = (inverse(W) * vec4(eye, 1.0)).xyz; vD = position - vO; vec3 V = eye - P; float d = length(V);
vBk = fxBack(normalize(mat3(uS) * -V)); vOn = uA * mix(1.0, fxFog(d), uFogK.z); vNear = d;

vec3 M = W[3].xyz, F = eye - M; float m = length(F); vec4 c = fxClip(P), c2 = fxClip(M + F / m * min(0.70 * 0.35 * length(W[0].xyz) + uAhead, 0.5 * m)); c.z = c2.z / c2.w * c.w; gl_Position = c;
}`;
 const FS=`
precision highp sampler3D;
varying vec3 vO, vD; varying float vOn, vNear; varying vec3 vBk;
uniform sampler3D uVol; uniform vec4 uLit, uTurn; uniform vec3 uLitC, uFront, uBody, uWarm; uniform float uShell, uStepN, uDense, uSheen, uSolid, uHeart;
const float RC = 0.5, RI = 0.552, RO = 0.70;
vec2 ball(vec3 o, vec3 d, float r) { float b = dot(o, d), c = dot(o, o) - r * r, h = b * b - c; if (h < 0.0) return vec2(1e3, -1e3); h = sqrt(h); return vec2(-b - h, -b + h); }
vec2 egg3(vec3 o, vec3 d, vec3 c, vec3 ax, vec2 r) {
vec3 p = o - c; float pa = dot(p, ax), da = dot(d, ax); p += ax * pa * (r.x / r.y - 1.0); vec3 e = d + ax * da * (r.x / r.y - 1.0); float A = dot(e, e), b = dot(p, e), h = b * b - A * (dot(p, p) - r.x * r.x); if (h < 0.0) return vec2(1e3, -1e3); h = sqrt(h); return vec2(-b - h, -b + h) / A; }
mat3 turned() { vec3 a = 2.0 * uTurn.xyz, x = uTurn.x * a, w = uTurn.w * a; float yy = uTurn.y * a.y, yz = uTurn.y * a.z, zz = uTurn.z * a.z; return mat3(1.0 - yy - zz, x.y + w.z, x.z - w.y, x.y - w.z, 1.0 - x.x - zz, yz + w.x, x.z + w.y, yz - w.x, 1.0 - x.x - yy); }
float out1(vec3 q, vec3 d, float r) { float b = dot(q, d); return -b + sqrt(max(b * b - dot(q, q) + r * r, 0.0)); }
void main() {
mat3 TU = turned(); vec3 o = vO, d = normalize(vD), L = uLit.xyz; vec3 col = vec3(0.0), z = vec3(0.0); float a = 0.0, whole = 1.0;
vec2 h0 = ball(o, d, RO * 1.02); if (h0.y < 0.0 || h0.x > 1e2) discard;

vec3 p0 = o + d * max(h0.x, 0.0), n0 = normalize(p0), nb = normalize(o - d * dot(o, d)); vec3 t0 = TU * n0; vec4 f0 = textureLod(uVol, t0 * 1.35, 0.0), f1 = textureLod(uVol, t0 * 5.3 + 0.3, 0.0);
vec4 fb = textureLod(uVol, TU * nb * 1.35, 0.0); float ro = RO * (0.974 + 0.028 * (fb.a * 0.4 + fb.b * 0.6));
float bO = length(o - d * dot(o, d)), fw = max(fwidth(bO), 1e-5), limb = clamp((ro - bO) / fw * 0.62, 0.0, 1.0);
vec2 h = ball(o, d, ro); float mu = 0.5 + 0.5 * dot(d, L), fwd = 0.30 + 1.05 * mu * mu * mu; vec3 KL = uLitC * uLit.w, KF = KL * fwd;
if (h.x < 1e2 && uShell > 0.001) {
vec3 p = o + d * max(h.x, 0.0), n = normalize(p + 0.022 * (vec3(f0.a, f1.a, f0.b) - 0.4)); vec3 e = refract(d, n, 0.955); if (dot(e, e) < 0.1) e = d;
vec2 hi = ball(p, e, RI); float len = hi.x < 1e2 ? hi.x : out1(p, e, ro);


float sum = 0.0, seen = 0.0, pp = dot(p, p), pe = 2.0 * dot(p, e), pL = dot(p, L), eL = dot(e, L); vec3 tp = TU * p * 3.7, te = TU * e * 3.7;
for (int i = 0; i < 3; i++) {
float t = (float(i) + 0.5) / 3.0 * len, rr = pp + t * (pe + t), r = sqrt(rr), felt = textureLod(uVol, tp + te * t, 0.0).a;
float bq = pL + eL * t, miss = sqrt(max(rr - bq * bq, 0.0)), sh = bq > 0.0 ? 1.0 : smoothstep(RC * 0.80, RC * 1.06, miss);
float ring = 0.24 + 1.9 * smoothstep(RI + 0.030, RI, r) + 1.1 * smoothstep(ro - 0.055, ro - 0.012, r), w = len / 3.0 * ring * (0.62 + 1.1 * felt) * (0.25 + 0.75 * smoothstep(ro, ro - 0.03, r));
sum += w; seen += w * mix(0.07, 1.0, sh);
}
vec3 lit = KF * seen + uFront * (0.5 * sum); if (hi.x < 1e2) { lit *= 2.0; sum *= 2.0; }
float wm = smoothstep(-0.75, 0.75, dot(nb, normalize(L - d * dot(L, d) + 1e-4))); col += lit * mix(vec3(0.66, 0.84, 1.22), vec3(1.10, 0.98, 0.84), wm) * (0.30 + 0.34 * wm) * uShell; a = (1.0 - exp(-3.4 * sum)) * 0.76 * uShell;
{ float x = clamp((ro - bO) / 0.030, 0.0, 1.0); x = 1.0 - x; col += KL * mix(vec3(0.10, 0.15, 0.24), vec3(1.0, 0.92, 0.78), wm * wm) * (x * x * (0.10 + 0.95 * wm * wm) * uShell); }

if (hi.x > 1e2) { vec3 x = p + e * len, g = refract(e, -normalize(x), 1.0 / 0.955); if (dot(g, g) > 0.1) { float k = max(dot(normalize(g + (g - d) * 2.2), L), 0.0); k *= k; k *= k; k *= k; col += KL * (0.55 * k * k * smoothstep(0.0, 0.10, len) * uShell); } }
{ float nv = max(-dot(d, normalize(p)), 0.0), u1 = 1.0 - nv, fr = 0.03 + 0.5 * u1 * u1 * u1 * u1 * u1; vec3 R = reflect(d, normalize(p + 0.05 * (vec3(f1.a, f0.a, f1.b) - 0.4))); col += textureLod(uEnv, R, 2.2).rgb * (fr * 0.55 * uShell * smoothstep(0.0, 0.16, len) * uSheen); }
whole = limb; o = p; d = e;
}
col += vec3(1.0, 0.66, 0.34) * (uHeart * 0.13 * uShell * exp(-max(bO - RC, 0.0) * 9.0));
z = fxFin(col * uWarm * uGain.w);

vec3 c0 = -uBody * 0.020, O = o - c0; vec2 hc = ball(O, d, RC); float bC = length(O - d * dot(O, d));

vec3 pc = uBody * 0.512; vec2 hp = egg3(o, d, pc, uBody, vec2(0.092, 0.050));
if (hc.x < 1e2) {
vec3 p = O + d * hc.x, n = p / RC; vec3 e = refract(d, n, 0.985); float len = out1(p, e, RC), nv = max(-dot(d, n), 0.0);
const int S = 8; vec3 T = vec3(1.0), sum = vec3(0.0), fr = vec3(0.0);
float reach = min(len, 0.72), pp = dot(p, p), pe = 2.0 * dot(p, e), pL = dot(p, L), eL = dot(e, L); vec3 tp = TU * p, te = TU * e;

vec2 hs = egg3(p, e, uBody * 0.405 , uBody, vec2(0.052, 0.066)); float sp = hs.x < 1e2 ? smoothstep(0.0, 0.09, hs.y - max(hs.x, 0.0)) : 0.0;
for (int i = 0; i < S; i++) {
float u = (float(i) + 0.35) / float(S), t = reach * u * (0.35 + 0.65 * u), dt = reach * (0.35 + 1.3 * u) / float(S); vec4 v = texture(uVol, (tp + te * t) * 3.7 + uStepN * float(i));
float rr = pp + t * (pe + t), bq = pL + eL * t, r = sqrt(rr) / RC, clear = sp * (hs.x < 1e2 && t > hs.x - 0.02 && t < hs.y + 0.02 ? 1.0 : 0.0);
float grain = mix(v.r, 0.32, clear), ves = v.g * (1.0 - clear), cort = smoothstep(0.90, 0.985, r) * v.r * 1.1;
float dens = 2.6 + 4.6 * grain + 2.0 * v.b + 2.2 * cort - 2.4 * ves * step(0.3, 1.0 - ves) ;
float lq = sqrt(max(bq * bq - rr + RC * RC, 0.0)) - bq; vec3 tl = exp(-lq * uDense * vec3(2.45, 3.25, 4.35) * (0.72 + 0.6 * v.b));
sum += T * tl * (dt * (0.42 + 1.55 * grain + 2.1 * ves + 0.6 * cort)); fr += T * (dt * (0.35 + 0.9 * grain + 0.9 * ves) * exp(-t * 3.0)); T *= exp(-dt * dens * vec3(0.72, 0.86, 1.06));
}
vec3 c = (KF * sum + uFront * fr) * (3.1 * vec3(1.04, 0.99, 0.88));
if (sp > 0.0) { vec3 q = p + e * max(0.5 * (hs.x + hs.y), 0.0) - uBody * 0.405, s1 = normalize(cross(uBody, vec3(0.3, 1.0, 0.2))), s2 = cross(uBody, s1); float w = max(1.0 - pow(abs(dot(q, uBody)) / 0.07, 2.0), 0.05), g = 0.5 + 0.5 * sin(dot(q, s1) / w * 330.0 + dot(q, s2) / w * 120.0); c *= 1.0 + sp * (0.28 + 0.22 * g); }
{ vec4 f = texture(uVol, tp * 8.7 + 0.41); c *= 0.84 + 0.46 * f.r + 0.30 * f.g; c += vec3(1.0, 0.60, 0.21) * (uHeart * exp(-bC * bC * 7.5) * (0.35 + 0.95 * f.r + 0.5 * f.g)); }

{ float w = 1.0 - nv, wl = w * w * w; float sh = 0.25 + 0.75 * smoothstep(-0.35, 0.25, pL); float lm = max(dot(nb, normalize(L - d * dot(L, d) + 1e-4)), 0.0); c += KF * (0.34 * sh + 1.5 * lm * lm * lm) * wl * wl; vec3 R = reflect(d, normalize(n + 0.06 * (texture(uVol, tp * (1.7 / RC)).rgb - 0.45))); c += textureLod(uEnv, R, 2.6).rgb * ((0.02 + 0.22 * wl * w) * uSheen); }
float cov = clamp((RC - bC) / fw * 0.6, 0.0, 1.0); col = col * 0.32 + c; z = mix(z, fxFin(col * uWarm * uGain.w), cov); a = mix(a, 1.0, cov);
}
if (hp.x < 1e2 && hp.x < hc.x) {
vec3 p = o + d * hp.x, w = p - pc, n = normalize(w + uBody * dot(w, uBody) * 3.2); float len = hp.y - hp.x, nv = max(-dot(d, n), 0.0), u1 = 1.0 - nv; vec3 q = p + d * min(len * 0.4, 0.03); vec4 v = texture(uVol, TU * q * 3.9 + 0.2), v2 = texture(uVol, TU * p * 1.9 + 0.6);
vec2 hl = egg3(q, L, pc, uBody, vec2(0.092, 0.050)); float lq = max(hl.y, 0.0), cov = smoothstep(0.0, 0.022, len), core = smoothstep(0.036, 0.016, length(p + d * len * 0.5 - pc - uBody * 0.004));
vec3 c = KF * exp(-lq * vec3(7.0, 9.5, 13.0)) * (0.20 + 0.42 * v.r + 0.5 * v.g + 0.25 * v2.b) * (1.0 - 0.45 * core) + uFront * (0.35 + 0.5 * v.r); c += KF * 0.34 * u1 * u1 * u1 * (0.3 + 0.7 * smoothstep(-0.4, 0.4, dot(n, L)));
z = mix(z, fxFin((col * 0.15 + c * vec3(1.08, 0.98, 0.88)) * uGain.w), cov); a = mix(a, 1.0, cov);
}
z *= whole; a = clamp(a, 0.0, 1.0) * whole;
if (uAR > 0.5) { float y = max(z.r, max(z.g, z.b)); gl_FragColor = vec4(z, max(a * mix(min(1.0, y * 1.5), 1.0, uSolid), 0.75 * y)) * vOn; return; }
gl_FragColor = vec4(z * vOn, a * vOn);
}`;
 function ball(set,o={}){
 const v3=a=>({value:new THREE.Vector3(...a)});
 const U=FX.own(set,{uVol:{value:tex},uLit:{value:new THREE.Vector4(-.42,.50,-.76,1)},uLitC:v3([1,.80,.56]),uFront:v3([.026,.025,.040]),uBody:v3([.5,.72,.48]),uWarm:v3([1,1,1]),uShell:{value:1},uDense:{value:1},uSheen:{value:1},uSolid:{value:1},uAhead:{value:0},uTurn:{value:new THREE.Vector4(0,0,0,1)},uStepN:{value:.137},uHeart:{value:0}});
 {const l=U.uLit.value,k=Math.hypot(l.x,l.y,l.z);l.x/=k;l.y/=k;l.z/=k;U.uBody.value.normalize();}
 const m=new THREE.ShaderMaterial({name:'egg-ball',uniforms:U,vertexShader:FX.code.shared+FX.code.vshared+VS,fragmentShader:FX.code.shared+'uniform highp samplerCube uEnv;\n'+FS});m.toneMapped=false;FX.over(m);set.mats.push(m);
 const e=new THREE.Mesh(new THREE.IcosahedronGeometry(.70*1.045,5),m);e.renderOrder=o.order===undefined?41:o.order;e.name='egg';return e;
 }
 const VC=`
attribute vec4 iP, iQ, iS, iC; varying vec3 vO, vD, vAx, vBk, vCol, vLL, vN0; varying vec4 vS; varying float vOn, vPxr, vK, vNu; uniform vec4 uLit; uniform vec4 uCell; uniform float uAhead;
CELL_HEAD
void main() {
vec3 P = iP.xyz, ax = iQ.xyz; float ra = iP.w, rb = iQ.w, on = 1.0, seed = iS.x; vec4 S = iS; vec3 col = iC.rgb * iC.rgb;
CELL_MOVE
mat4 W = uSI * modelMatrix; float s = length(W[0].xyz); ra *= s; rb *= s; P = (W * vec4(P, 1.0)).xyz; ax = normalize(mat3(W) * ax);
vec3 eye = fxEye(), E = eye - P; float d = length(E); vec3 F = E / max(d, 1e-4), X = ax - F * dot(ax, F); float ls = length(X); X = ls > 1e-3 ? X / ls : normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)); vec3 Y = cross(F, X);
float big = max(ra, rb) * 1.12, px = fxWide(fxClip(P)); vPxr = ra / px; vec2 hs = max(1.12 * vec2(sqrt(mix(ra * ra, rb * rb, min(ls * ls, 1.0))), ra), vec2(px)); big = max(big, px);
vec2 c = position.xy * hs * min(1.0 / sqrt(max(1.0 - big * big / (d * d), 0.05)), 2.0) * (1.0 + 0.7 * px / hs);
vec3 q = X * c.x + Y * c.y, D = q - E; float k = ra / rb - 1.0;
vO = (E + ax * dot(E, ax) * k) / ra; vD = (D + ax * dot(D, ax) * k) / ra; vec3 l = uLit.xyz; vLL = (l + ax * dot(l, ax) * k); vK = k; vAx = ax; vS = S; vCol = col; vNu = iC.a; vN0 = F;
CELL_BACK vOn = uA * mix(1.0, fxFog(d), uFogK.z) * on;
CELL_LAST
vec4 c1 = fxClip(P + q), c2 = fxClip(P + F * min(ra * 0.8 + uAhead, 0.5 * d)); c1.z = c2.z / c2.w * c1.w;
gl_Position = on > 0.002 && ra > 1e-5 ? c1 : vec4(2.0, 2.0, 2.0, 1.0);
}`;
 const FC=`
precision highp sampler3D;
varying vec3 vO, vD, vAx, vBk, vCol, vLL, vN0; varying vec4 vS; varying float vOn, vPxr, vK, vNu;
uniform sampler3D uVol; uniform vec4 uLit, uCell; uniform vec3 uLitC, uFront; uniform float uSolid;
CELL_HEAD
void main() {
vec3 o = vO, d = vD; float A = dot(d, d), b = dot(o, d), cc = dot(o, o), m2 = cc - b * b / A; if (m2 > 1.7) discard;

float h = sqrt(max((1.0 - m2) / A, 0.0)); vec3 n1 = normalize(o + d * (-b / A - h)); vec3 sd = vec3(vS.x * 7.31, vS.x * 3.7, vS.x * 11.9);
vec4 v = textureLod(uVol, n1 * 0.15 + sd, 0.0); float r = 0.88 + (0.40 + 0.34 * vS.w) * (v.b - 0.5) + 0.42 * dot(n1, vAx) * (vS.x - 0.42);
float miss = sqrt(m2), al = clamp((r - miss) * vPxr + 0.5, 0.0, 1.0); if (al < 0.03) discard;
h = sqrt(max((r * r - m2) / A, 0.0)); vec3 p = o + d * (-b / A - h); float len = 2.0 * h * sqrt(A);
vec3 n = normalize(p); n = normalize(n + vAx * dot(n, vAx) * vK); vec4 g = texture(uVol, p * uCell.x + sd); n = normalize(n + uCell.y * (vec3(g.b, g.a, v.a) - vec3(0.5, 0.2, 0.2)));
vec3 V = -normalize(d - vAx * dot(d, vAx) * (vK / (1.0 + vK))); float nv = clamp(dot(n, V), 0.0, 1.0), u1 = 1.0 - nv, mu = dot(-V, uLit.xyz), fwd = 0.44 + 0.92 * pow(0.5 + 0.5 * mu, 3.0);

vec3 q = p + normalize(d) * min(len * 0.35, 0.45); float bl = dot(q, vLL), AL = dot(vLL, vLL), lq = (-bl + sqrt(max(bl * bl - AL * (dot(q, q) - r * r), 0.0))) / AL;
float nu = 0.0; { vec3 c0 = 0.16 * (vec3(vS.x, v.b, v.a) - 0.4); vec3 oc = o - c0; float bn = dot(oc, d), mn = dot(oc, oc) - bn * bn / A; nu = smoothstep(0.30, 0.20, mn) * vNu; }
vec3 tl = exp(-lq * uCell.z * vec3(0.42, 0.92, 1.36) * (1.0 + 0.45 * nu));
vec3 L3 = uLitC * (uLit.w * fwd * vS.y); float side = smoothstep(-0.75, 0.85, dot(n, uLit.xyz)), rim = u1 * u1;
vec3 c = vCol * L3 * tl * (0.32 + 0.46 * g.r + 0.40 * g.g + 0.22 * v.b) * (1.0 - 0.22 * nu);
c += mix(vCol, vec3(1.0, 0.95, 0.88), 0.55) * L3 * (rim * (0.02 + 0.98 * side * side * side) * 1.35);
c += vCol * uFront * (vS.z * (1.6 + 1.6 * nv + 0.6 * g.r));
c += textureLod(uEnv, reflect(-V, n), 2.2).rgb * ((0.02 + 0.30 * rim * u1) * uCell.w * vS.z);
CELL_BODY
c *= uGain.w;
bool ar = uAR > 0.5; c = fxFin(ar ? c : mix(vBk, c, vOn)); if (ar) al *= vOn * mix(min(1.0, 1.5 * max(c.r, max(c.g, c.b))), 1.0, uSolid); gl_FragColor = vec4(c, al);
}`;
 function cells(set,n,o={}){
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3]);g.instanceCount=n;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);
 const at={};for(const k of['iP','iQ'])g.setAttribute(k,new THREE.InstancedBufferAttribute(at[k]=new Float32Array(4*n),4));for(const k of['iS','iC'])g.setAttribute(k,new THREE.InstancedBufferAttribute(at[k]=new Uint8Array(4*n).fill(255),4,true));
 const U=FX.own(set,Object.assign({uVol:{value:tex},uSolid:{value:1},uAhead:{value:0},uCell:{value:new THREE.Vector4(o.grain||.95,o.bump===undefined? .30:o.bump,o.dense||.80,o.shine===undefined?1:o.shine)}},o.uniforms));
 const put=t=>t.split('CELL_HEAD').join(o.head||'').split('CELL_MOVE').join(o.move||'').split('CELL_BODY').join(o.body||'').split('CELL_LAST').join(o.last||'').split('CELL_BACK').join(/\bvBk = /.test(o.last||'')?'':'vBk = fxBack(normalize(mat3(uS) * -E));'),m=new THREE.ShaderMaterial({name:'egg-cells',uniforms:U,vertexShader:FX.code.shared+FX.code.vshared+put(VC),fragmentShader:FX.code.shared+'uniform highp samplerCube uEnv;\n'+put(FC)});
 m.toneMapped=false;m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.ZeroFactor;m.blendSrcAlpha=m.blendDstAlpha=THREE.OneFactor;m.alphaToCoverage=true;
 set.mats.push(m);const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.at=at;e.name='cells';return e;
 }
 return{prep,ball,cells,get tex(){return tex;}};
})();
const ORGAN={
 RUN:`
uniform vec4 uRun;
vec3 runs(vec3 c, vec3 n, float k) { vec3 d = (uRun.xyz - vP) * k; float q = dot(d, d); d *= inversesqrt(q); float l = clamp(dot(n, d), 0.0, 1.0); return c * vec3(1.0, 0.78, 0.52) * (uRun.w * ((0.12 + l) * 3.0 / (1.0 + 66.0 * q) + 0.42 * l * exp2(-3.6 * q))); }`,
 of(set,n){const g=FX.glow(set,n,{light:1,fall:9,move:'light = iCol.a; P += normalize(fxEye() - P) * 0.03;',body:'c = c * 0.55 + vC * vec3(1.0, 0.92, 0.80) * (2.4 * exp2(-q * 260.0) + 0.5 * exp2(-q * 40.0));'});g.frustumCulled=false;g.renderOrder=49;set.group.add(g);for(let i=0;i<n;i++)g.at.iCol.set([255,205,138,255],4*i);return g;},
 lin:u=>.5-Math.sin(Math.asin(1-2*Math.max(0,Math.min(1,u)))/3),spline:(a,b,c,d,u)=>b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a))),
 lastMark:()=>null,
};
SETS.organ=calmParts(function*(K){
 const{THREE,clamp}=K,D=OVARY3D_DATA,set=K.newSet('organ'),fx=FX.of(set),lin=FX.lin,V4=(a,b,c,d)=>new THREE.Vector4(a,b,c,d),V3=(a,b,c)=>new THREE.Vector3(a,b,c),v=x=>({value:x});
 const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);},FE=MODELS.meta('organ').feats,NF=FE.length,RI=FE.findIndex(f=>f[0]==='ripe'),LI=FE.findIndex(f=>f[0]==='luteum'),RIPE_R=D.place.ripe[3],R0=FE[RI][4],RP=FE[RI].slice(1,4);
 yield;
 const own={uRip:v(V4(FE[RI][1],FE[RI][2],FE[RI][3],R0)),uAgeK:v(V4(0,1,1,1)),uLit:v(V4(0,0,0,0)),uLit2:v(V4(0,0,0,0)),uDim:v(0),uOld:v(V3(1,1,1))},uRun=v(V4(0,0,0,0));
 const HEAD=`uniform vec4 uRip, uAgeK, uLit, uLit2; uniform vec3 uOld; uniform float uDim; centroid varying vec4 vKw;
const vec3 ORG_HIL = vec3(0.02, 0.50, -0.10); const float ORG_R0 = ${R0.toFixed(4)};
float orgGrow(float d) { float r = uRip.w; return r <= ORG_R0 ? d : pow(max(d * d * d + r * r * r - ORG_R0 * ORG_R0 * ORG_R0, 1e-9), 0.33333333); }
void orgPush(inout vec3 p, inout vec3 n, float k) { if (uRip.w > ORG_R0) { vec3 d = p - uRip.xyz; float l = max(length(d), 1e-4), g = orgGrow(l) / l; vec3 u = d / l; float a = dot(n, u); n = normalize(mix(n, (n - u * a) / g + u * (a * g * g), k)); p = mix(p, uRip.xyz + d * g, k); } }
vec3 orgAge(vec3 p, float bound) { return ORG_HIL - vec3(0.0, 0.15 * uAgeK.x, 0.0) + (p - ORG_HIL) * mix(uAgeK.z, uAgeK.y, bound); }
`;
 const BUMP='m.n = normalize(N - vec3(1.0 - N.x * N.x * a, -N.x * N.y * a, -N.x) * g.x - vec3(-N.x * N.y * a, 1.0 - N.y * N.y * a, -N.y) * g.y);';
 const lerp3=(a,b,k)=>a+(b-a)*k;
 const attr=(g,file,list)=>{for(const[k,a,w,nz]of list)g.setAttribute(k,new THREE.BufferAttribute(MODELS.arr(file,a),w,!!nz));return g;};
 const mesh=(g,m,up)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;(up||set.group).add(e);return e;};
 const more=(m,a)=>{m.vertexShader=m.vertexShader.replace(/(centroid )?varying vec3 vP, vV/,s=>a+'\n'+s);return m;};
 yield;
 const uFe=v(new Float32Array(4*112)),face=attr(MODELS.geo('organ','face'),'organ',[['aFe','faceFe',4],['aRe','faceRe',2,1],['aAge','faceAge',4,1]]);
 const MO=MODELS.meta('organ'),SCS=MO.scars,SC0=SCS[0][0],NSC=SCS.length,SCP=MO.scar.map(a=>'vec2('+a.map(x=>x.toFixed(6)).join(', ')+')');
 const cob=MODELS.meta('organ').cob.map(a=>'vec2('+a.map(x=>x.toFixed(5)).join(', ')+')');
 const faceU={uFe,uRun,uSc:v(new Float32Array(NSC)),uHa:v(new Float32Array(4*NSC)),uOne:v(0),uPic:v(MODELS.tex('organ','face')),uLo:v(V3(.50,.17,.17)),uHi:v(V3(1.24,1.32,1.38)),uTheca:v(V3(...lin('#a2443b'))),uPk:v(V4(2.0,.8,1,0)),uRipe:v(0),uPale:v(0),uBed:v(V3(...MO.bed))};
 const faceMat=(g,T,mir,its)=>more(FX.solid(set,{geo:g,uv:true,wrap:.5,thin:.55,coat:1,side:mir?THREE.BackSide:THREE.FrontSide,uniforms:Object.assign({uMir:v(mir?-1:1),uGone:mir?lidU.uGone:v(0)},own,faceU,its),
 head:HEAD+`uniform float uMir, uGone, uRipe, uPale; uniform vec3 uBed; uniform float uSc[${NSC}]; uniform vec4 uHa[${NSC}]; varying float vRp; varying vec3 vDm;`,last:'vOn *= 1.0 - uGone;',
 move:`
{ vRp = 0.0; vDm = vec3(0.0); int id = int(aFe.x + 0.5); float s = 1.0, own = 0.0, red = aFe.z / 255.0, wet = aFe.w / 255.0, halo = 0.0;
${T?`
vec4 fe = uFe[id]; { float q = floor(fe.w / 8.0); s = fe.w - 8.0 * q; own = q / 63.0; } if (aFe.y > 0.5 && aFe.y < 1.5) { vRp = -3.0 - (floor(uSc[0] * 15.0 + 0.5) + 0.03 + 0.93 * own) / 16.0; vBake.xy = mix(vBake.xy, vec2(1.0), uPale * 0.9); n = normalize(mix(n, vec3(0.0, 0.0, 1.0), uPale)); p.z = mix(p.z, fe.z, uPale); vCol.rgb = mix(vCol.rgb, uBed, uPale); }
float rm = aRe.x * 0.65, g = s; vDm = vec3((p.xy - fe.xy) / rm, max(fe.z - p.z, 0.0) / rm); vec3 b = p - fe.xyz;
if (id == ${RI}) { if (s > 1.0) { float D = length(vec2(rm, ${(.055*R0+.0012).toFixed(5)})); g = orgGrow(D) / D; } float h = length(b.xy) / rm, k = 1.0 - 0.62 * uRipe; b.xy *= h > 0.7 ? (1.0 - (1.0 - h) * k) / h : (1.0 - 0.3 * k) / 0.7; vRp = uRipe; } p = fe.xyz + b * g; if (s < 0.004) on = 0.0;`:`

if (aFe.y > 5.5) { vec4 fe = uFe[id]; float q = floor(fe.w / 8.0), e = fe.w - 8.0 * q; vDm = vec3((aRe * 2.0 - 1.0) * ${MO.scarW.toFixed(1)} / max(e, 0.06), aFe.w + 0.9 * smoothstep(0.03, 0.40, e)); vRp = -1.0 - (floor(uSc[id - ${SC0}] * 15.0 + 0.5) + 0.03 + 0.93 * q / 63.0) / 16.0; red = wet = 0.0; p.z += aAge.w * (0.04 * smoothstep(0.5, 1.0, e)); }
else if (id < 250) { vec4 fe = uFe[id]; s = mod(fe.w, 8.0); vec2 d = p.xy - fe.xy; float rm = aRe.x * 0.65, R = aRe.y * 0.65;
if (R > 0.0) { if (id == ${RI}) s = min(s, 1.0); float B2 = dot(d, d), k = rm * rm, A2 = max(B2 - k * 1.002, 0.0) / (1.0 - k / (R * R)), w = clamp(1.0 - A2 / (R * R), 0.0, 1.0); p.xy = fe.xy + d * (sqrt(A2 + s * s * k * w) / max(sqrt(B2), 1e-5)); p.z = mix(p.z, fe.z + s * (p.z - fe.z), w); vDm.z = w * s; float o = w * max(1.0 - s, 0.0); n = normalize(mix(n, vec3(0.0, 0.0, 1.0), o)); vBake.xy = mix(vBake.xy, vec2(1.0), o); red *= smoothstep(0.0, 0.7, s) * (id == ${LI} ? 1.0 - uPale : 1.0); if (id == ${RI} && uRip.w > ORG_R0) p.z = fe.z + (p.z - fe.z) * mix(1.0, uRip.w / ORG_R0, w); }
}`}
${T?`if (id != ${RI})`:''} { vec2 d = p.xy - uRip.xy; float l = max(length(d), 1e-4); p.xy = uRip.xy + d / l * orgGrow(l); }

${T?`if (uLit.z > 0.0 && vRp < -2.5) { vec2 d = p.xy - uHa[0].xy; halo = uHa[0].w * exp(-dot(d, d) * uHa[0].z); }`:`if (uLit.z > 0.0) for (int i = 0; i < ${NSC}; i++) { vec2 d = p.xy - uHa[i].xy; halo += uHa[i].w * exp(-dot(d, d) * uHa[i].z); }`}
p += aAge.xyz * (0.16 * uAgeK.x); p.z *= uMir; n.z *= uMir; p = orgAge(p, 1.0);
${T?'float lit = own, til = 0.0; if (vRp < -2.5) { til = uPale; lit = mix(own, min(halo, 1.0), uPale); }':'float lit = min(halo, 1.0), til = 1.0;'} vKw = vec4(wet, lit, red, til); vCol.rgb = mix(vCol.rgb, vec3(dot(vCol.rgb, vec3(0.34, 0.46, 0.20))) * vec3(1.74, 1.29, 1.14), mix(0.30, 0.70, til) * uAgeK.x); vCol.rgb = mix(vCol.rgb, uTheca, red * 0.85); vCol.rgb *= mix(vec3(1.0), vec3(1.10, 0.90, 0.87), uDim * uAgeK.x) * (1.0 - uDim * 0.64 * (1.0 - lit)); }`,
 fhead:'uniform sampler2D uPic; uniform vec3 uLo, uHi; uniform vec4 uPk; uniform float uOne;'+ORGAN.RUN,
 body:`
{ vec3 t = texture2D(uPic, vUv).rgb; vec3 N = vec3(m.n.xy, m.n.z * uMir); ${T?'float d = vKw.x, w = smoothstep(0.0, 0.07, d);':''}

float sK = 0.0, sT = 0.0, sA = 0.0, sL = 0.0, sR = 9.0, sC = 0.0; vec3 sW = vec3(0.0); vec2 sG = vec2(0.0), qx = dFdx(vDm.xy), qy = dFdy(vDm.xy), ux = dFdx(vUv), uy = dFdy(vUv);
if (vRp < -0.5) { ${T?`float c = (-vRp - 3.0) * 16.0; vec2 q = vDm.xy * 1.03; sC = smoothstep(0.25, 0.95, uPale); { vec3 b = textureGrad(uPic, ${SCP[2]} + vDm.xy * ${SCP[3]}, qx * ${SCP[3]}, qy * ${SCP[3]}).rgb; b.b = max(b.b, 0.36); t = mix(t, b, smoothstep(0.1, 0.7, uPale)); }`
 :'float c = (-vRp - 1.0) * 16.0, kin = floor(vDm.z); vec2 q = vDm.xy; sC = min(fract(vDm.z) / 0.9, 1.0);'} sA = floor(c) / 15.0; sL = clamp((fract(c) - 0.03) / 0.93, 0.0, 1.0); sR = length(q);
if (sR < 1.09 && sC > 0.0) { vec2 pw = ${SCP[1]} * (0.5 / ${MO.scarE.toFixed(2)}), at = ${SCP[0]} + ${SCP[1]} * vec2(0.5) + ${T?`vec2(0.0, 3.0) * ${SCP[4]};`:`vec2(mod(kin, 3.0), floor(kin / 3.0) + (kin > 5.5 ? 1.0 : 0.0)) * ${SCP[4]}; if (kin > 10.5) { pw = ${SCP[6]} * (0.5 / ${MO.scarE.toFixed(2)}); at = ${SCP[5]} + ${SCP[6]} * 0.5; }`} vec3 o = textureGrad(uPic, at + vec2(q.x, -q.y) * pw, vec2(qx.x, -qx.y) * pw, vec2(qy.x, -qy.y) * pw).rgb;
float th = min(o.b / 0.30, 1.0), fb = clamp((t.b - 0.5) * 3.2, -1.0, 1.0); sK = smoothstep(0.02, 0.80 + 0.18 * sA, th * (1.0 + (0.55 + 0.65 * sA) * fb)) * (0.93 - 0.27 * sA) * sC; sT = clamp((o.b - 0.30) / 0.70, 0.0, 1.0); sG = o.rg - 0.498;

${T?'':`{ vec2 a = vec2(ux.x, -ux.y * ${(MO.pic[1]/MO.pic[0]).toFixed(5)}), r = vec2(qx.x * a.x + qx.y * a.y, qx.y * a.x - qx.x * a.y); r /= max(length(r), 1e-9); sG = vec2(sG.x * r.x + sG.y * r.y, sG.y * r.x - sG.x * r.y); }`} } }
${T?'':'float ves = smoothstep(0.33, 0.20, t.b) * (1.0 - sK), sq = vRp > -0.5 ? smoothstep(0.25, 0.80, vDm.z) : 0.0;'}
${T?`if (vRp * w > 0.01) { vec2 c = (vUv - ${cob[0]}) / ${cob[1]}; t = mix(t, texture2D(uPic, ${cob[0]} + ${cob[1]} * (0.04 + 0.92 * abs(fract(c * 2.1 + 0.2) * 2.0 - 1.0))).rgb, 0.75 * w * smoothstep(0.0, 0.5, vRp)); } t.b = mix(t.b, 0.5 + (t.b - 0.5) * 0.55, w);`:'t.b = mix(t.b, 0.5, ves * uAgeK.x * 0.6);'}
float a = 1.0 / (1.0 + max(N.z, -0.8)); vec2 g = (t.rg - 0.498) * (uPk.x * (1.0 - 0.30 * uAgeK.x) * ${T?'(1.0 - 0.6 * w)':'(1.0 - 0.7 * sq)'} * (1.0 - 0.85 * sK)) + sG * (1.5 * sK);
${BUMP} m.n.z *= uMir;
m.col *= t.b < 0.5 ? mix(uLo, vec3(1.0), t.b * 2.0) : mix(vec3(1.0), uHi, t.b * 2.0 - 1.0); ${T?'':'m.col *= 1.0 + 1.6 * uDim * uLit.w * ves;'}
if (sK > 0.0) { vec3 c = mix(vec3(0.56, 0.28, 0.235), vec3(0.80, 0.625, 0.475), smoothstep(0.05, 0.80, sT)) * (0.80 + 0.28 * sT); c = mix(c, vec3(0.64, 0.475, 0.405) * (0.80 + 0.30 * sT), 0.62 * sA); c = mix(c, vec3(dot(c, vec3(0.34, 0.46, 0.20))) * vec3(1.12, 0.95, 0.89), 0.35 * uAgeK.x); sW = c; m.col = mix(m.col, mix(m.col * vec3(1.04, 0.98, 0.94), c * (1.0 - uDim * 0.64 * (1.0 - sL)), smoothstep(0.0, 0.26, sT)), sK); m.thin = mix(m.thin, 0.55, sK); }
m.rough = mix(m.rough + (0.5 - t.b) * 0.22${T?'':' * (1.0 - ves) - 0.12 * ves'}, 0.36, sK * 0.8); m.coat *= mix(${T?'smoothstep(0.36, 0.62, t.b)':'max(smoothstep(0.36, 0.62, t.b), ves)'}, 0.45, sK) * uPk.y;
m.rough = mix(m.rough, 0.85, vKw.w * (1.0 - sK) * max(0.55 * uAgeK.x, uDim * (1.0 - vKw.y)));
m.coat *= ${T?'(1.0 - w)':'(1.0 - 0.95 * sq)'} * (1.0 - 0.95 * smoothstep(0.0, 0.5, vKw.z)) * smoothstep(0.15, 0.62, dot(m.n, V)) * (1.0 - 0.92 * uDim * (1.0 - vKw.y)) * (1.0 - 0.65 * uAgeK.x);
{ float l = ${T?'vKw.y':'max(vKw.y, uLit.w * ves)'}; m.col *= mix(vec3(1.0), vec3(1.0, 0.90, 0.76) * (0.42 + 0.58 * m.open * m.open), vKw.y * (1.0 - vKw.w)); m.emi += m.col * mix(vec3(1.0, 0.82, 0.62), vec3(1.0, 0.44, 0.22), vKw.w${T?'':' * (1.0 - ves)'}) * (l * mix(0.62, ${T?'0.85':'mix(0.85, 0.34, ves)'}, vKw.w) * m.open);

if (sL * sC > 0.0) { float fl = max(sL - 0.6, 0.0) * 2.5, on = min(sL / 0.6, 1.0); m.emi += (sW * vec3(1.0, 0.84, 0.66) * ((0.30 * on + 0.55 * fl) * smoothstep(0.02, 0.55, sT) * sK)); m.coat *= 1.0 - 0.3 * on * sK; } }
if (uRun.w > 0.0) m.emi += runs(m.col / (1.0 - 0.64 * uDim), normalize(mix(normalize(vN), m.n, mix(0.55, 1.0, sK))), mix(1.9, 3.1, uOne)) * (1.0 - 0.45 * uOne * (1.0 - sK));

${T?`if (w > 0.0) { m.col *= mix(vec3(1.0), exp(vec3(0.02, -0.30, -0.74) * d), w); m.rough = mix(m.rough, 0.95, w); vec2 q = vDm.xy + V.xy / max(V.z * uMir, 0.3) * vDm.z; float r2 = dot(q, q); vec3 pn = normalize(vec3(q * (0.20 + 0.75 * smoothstep(0.30, 0.72, r2)), uMir)); float e = 1.0 - clamp(dot(pn, V), 0.0, 1.0), e2 = e * e;
m.emi += textureLod(uEnv, 2.0 * dot(pn, V) * pn - V, 0.6).rgb * (w * (0.045 + 0.9 * e2 * e2 * e) * (1.0 - smoothstep(0.80, 0.95, r2)) * (1.0 - uDim * 0.6 * (1.0 - vKw.y))); }`:''} }`}),'attribute vec4 aFe, aAge; attribute vec2 aRe; uniform highp vec4 uFe[112]; uniform vec3 uTheca;');
 const lidU={uGone:v(0)},lid=new THREE.Group(),capG=attr(MODELS.geo('organ','cap'),'organ',[['aFe','capFe',4],['aRe','capRe',2,1],['aAge','capAge',4,1]]);set.group.add(lid);
 const[tissueG,thingG]=(()=>{const I=face.index.array,f=MODELS.arr('organ','faceFe'),L=[[],[]];for(let i=0;i<I.length;i+=3){const l=L[f[4*I[i]+1]>4.5&&f[4*I[i]+1]<6.5?0:1];l.push(I[i],I[i+1],I[i+2]);}return L.map(l=>{const g=new THREE.BufferGeometry();for(const k in face.attributes)g.setAttribute(k,face.attributes[k]);g.userData=face.userData;g.setIndex(l);return g;});})();
 const cut=[mesh(tissueG,faceMat(face,false,false)),mesh(thingG,faceMat(face,true,false))],cut2=mesh(capG,faceMat(capG,false,true),lid);
 const twinU={uGone:v(1),uFe:v(new Float32Array(4*112)),uSc:v(new Float32Array(NSC)),uRip:v(V4(...RP,.5*R0)),uAgeK:v(V4(0,1,1,1)),uLit:v(V4(0,0,0,0)),uLit2:v(V4(0,0,0,0)),uDim:v(.52),uOld:v(V3(1,1,1)),uRun:v(V4(0,0,0,0)),uOne:v(0),uRipe:v(0),uPale:v(0)},twin=new THREE.Group();set.group.add(twin);mesh(tissueG,faceMat(face,false,false,twinU),twin);mesh(thingG,faceMat(face,true,false,twinU),twin);
 yield;
 const skinU={uSkin:v(MODELS.tex('organskin','skin')),uCutOn:v(0)};
 const skinV=new THREE.Vector4();set.skinLit=1;const skinGain={get value(){const g=fx.uGain.value,k=set.skinLit;return skinV.set(g.x*k,g.y*k,g.z*k,g.w);}};
 const skinMat=(g,gone)=>more(FX.solid(set,{geo:g,uv:true,wrap:.55,thin:.5,coat:.5,uniforms:Object.assign({uGone:gone,uGain:skinGain},own,skinU),
 head:HEAD+`uniform float uGone, uCutOn; varying vec3 vL;`,last:'vOn *= 1.0 - uGone;',
 move:`
{ float y = uAgeK.x; vec3 p0 = p; p += aAge.xyz * (0.16 * y); n = normalize(mix(n, fxOct(aNo), y)); vBake.xy = mix(vBake.xy, vec2(aAge.w, min(vBake.y, 0.4 + 0.6 * aAge.w)), y);
float d = length(p - uRip.xyz); orgPush(p, n, 1.0); float near = uRip.w > ORG_R0 ? 1.0 - smoothstep(0.75, 1.45, length(p - uRip.xyz) / uRip.w * 1.0) : 0.0;
vL = p0; p = orgAge(p, 1.0); vKw = vec4(near * smoothstep(0.12, 0.40, uRip.w), 0.0, 0.0, 0.0); vCol.rgb *= 1.0 - 0.72 * uDim; }`,
 fhead:'uniform sampler2D uSkin;',
 body:`
{ vec3 t = texture2D(uSkin, vUv).rgb; float s = vL.z < 0.0 ? -1.0 : 1.0, y = uAgeK.x; vec3 N = vec3(m.n.xy, m.n.z * s); float a = 1.0 / (1.0 + max(N.z, -0.8)); vec2 g = (t.rg - 0.498) * (1.7 - 0.6 * vKw.x + 1.5 * y); if (y > 0.0) g += (texture2D(uSkin, abs(fract(vUv * 1.35 + 0.13) * 2.0 - 1.0)).rg - 0.498) * vec2(2.2 * y); g *= mix(0.15, 1.0, smoothstep(0.20, 0.75, dot(normalize(vN), V)));
${BUMP} m.n.z *= s; float bl = clamp(1.0 - t.b * 2.0, 0.0, 1.0) * (1.0 - 0.45 * y), pa = clamp(t.b * 2.0 - 1.0, 0.0, 1.0);
m.col = mix(m.col, mix(vec3(0.36, 0.15, 0.12), vec3(0.67, 0.54, 0.47), smoothstep(0.30, 0.95, m.open)), 0.74 * y); m.col = mix(m.col, vec3(0.74, 0.47, 0.33), vKw.x * 0.7); m.col = mix(m.col, m.col * vec3(0.52, 0.12, 0.13), bl * (1.0 + 0.2 * vKw.x)); m.col = mix(m.col, vec3(0.82, 0.74, 0.70), pa * 0.8);
{ vec3 b1 = (vL - vec3(-0.222, -0.172, 0.420)) / 0.165, b2 = (vL - vec3(0.412, -0.224, 0.353)) / 0.090; float q1 = length(b1), q2 = length(b2), q = min(q1, q2), gl = smoothstep(1.02, 0.80, q) * (1.0 - y);
if (gl > 0.0) { vec3 bn = normalize(q1 < q2 ? b1 : b2); float cr = smoothstep(-0.05, 0.75, -dot(bn, vec3(uKey.xy, 0.0))) * smoothstep(0.25, 0.80, q); vec3 am = mix(vec3(0.36, 0.175, 0.115), vec3(0.50, 0.24, 0.165), smoothstep(0.2, 0.95, q)); m.col = mix(m.col, am * (1.0 - 0.55 * bl), 0.86 * gl * (1.0 - 0.55 * uDim)); m.emi += vec3(0.86, 0.46, 0.20) * (gl * cr * 0.42 * (1.0 - uDim) * (1.0 - 0.6 * bl)); m.rough = mix(m.rough, 0.16, gl); m.coat = mix(m.coat, 2.2, gl); } }
float ed = uCutOn * smoothstep(0.17, 0.03, abs(vL.z) + 0.03 * (t.b - 0.5)); m.col = mix(m.col, mix(vec3(0.74, 0.575, 0.485), vec3(0.67, 0.54, 0.47), y) * (1.0 - 0.72 * uDim), 0.92 * ed);
m.rough = mix(1.0, m.rough + 0.08 + 0.10 * y - 0.06 * vKw.x, smoothstep(0.42, 0.88, min(dot(normalize(vN), V), dot(m.n, V)))); m.coat *= (1.0 - 0.80 * y) * 1.7 * (0.45 + 0.55 * smoothstep(0.40, 0.56, t.b)) * smoothstep(0.45, 0.90, dot(m.n, V)); m.n = normalize(m.n + V * max(0.0, 0.42 - dot(m.n, V))); m.thin += 0.5 * vKw.x; { float sh = smoothstep(0.15, -0.45, dot(m.n, uKey)) * (1.0 - 0.70 * ed); m.coat *= 1.0 - ed; m.emi += m.col * vec3(0.10, 0.075, 0.065) * ed; m.col = mix(m.col, m.col * mix(vec3(1.45, 0.92, 0.76), vec3(1.12, 0.96, 0.86), y), sh); m.emi += m.col * mix(vec3(0.10, 0.055, 0.04), vec3(0.13, 0.085, 0.07), sh); } vec3 nb = normalize(mix(normalize(vN), m.n, 1.7)); m.emi += textureLod(uEnv, 2.0 * dot(nb, V) * nb - V, 1.0).rgb * (0.13 * (1.0 - ed) * (1.0 - 0.80 * y) * smoothstep(0.42, 0.62, t.b) * smoothstep(0.62, 0.95, min(dot(normalize(vN), V), dot(m.n, V)))); }`}),'attribute vec4 aAge; attribute vec2 aNo;');
 const lidG=attr(MODELS.geo('organskin','lid'),'organskin',[['aAge','lidAge',4,1],['aNo','lidNo',2,1]]),backG=attr(MODELS.geo('organskin','back'),'organskin',[['aAge','backAge',4,1],['aNo','backNo',2,1]]);
 const lidMesh=mesh(lidG,skinMat(lidG,lidU.uGone),lid),back=mesh(backG,skinMat(backG,v(0)));
 const v3=a=>'vec3('+a.map(x=>x.toFixed(5)).join(', ')+')',LEAF=(()=>{const f=MODELS.meta('organplace').fringe;return`attribute vec4 aLa, aLb, aLc, aLd;
const vec3 ORG_FU = ${v3(f.u)}, ORG_FV = ${v3(f.v)}, ORG_FA = ${v3(f.ax)};
vec3 orgLeaf(float t, float s, out float wave) {
float L = aLa.w, W = aLb.w, sd = aLc.w, tw = aLd.x, ru = aLd.y, k = aLd.z, a = aLd.w; vec3 b0 = aLa.xyz, sw = L * vec3(0.16 * sin(uT * 0.62 + a - 1.0) + 0.05 * sin(uT * 1.13 + 3.0 * a), 0.05 * sin(uT * 0.53 + 2.0 * a), 0.15 * sin(uT * 0.47 + 2.0 * a));
vec3 p1 = b0 + aLb.xyz * (L * 0.42) + 0.25 * sw, p2 = p1 + aLc.xyz * (L * 0.62) + sw, e0 = p1 - b0, e1 = p2 - p1, T = normalize(mix(e0, e1, t)), P = mix(mix(b0, p1, t), mix(p1, p2, t), t);
vec3 S = cross(ORG_FA, b0 - ${v3(f.e.slice(0,3))}); S = normalize(S - T * dot(S, T)); vec3 N = cross(T, S); float q = tw * t * t, c = cos(q), z = sin(q); vec3 S1 = S * c + N * z; N = N * c - S * z; S = S1;
P += N * (L * 0.055 * t * sin(6.0 * t + sd * 40.0 - uT * 0.55)) + S * (L * 0.05 * t * sin(4.3 * t + sd * 71.0));
float w = W * (0.45 + 0.75 * smoothstep(0.0, 0.55, t)) * sqrt(max(1.0 - pow(clamp((t - 0.88) / 0.12, 0.0, 1.0), 2.0), 0.0)) * (1.0 - 0.45 * smoothstep(0.50, 1.0, t)) * (1.0 + 0.20 * sin(t * 9.0 + sd * 50.0) + 0.10 * sin(t * 21.0 + sd * 31.0)), far = max(s * s, 0.35 * smoothstep(0.70, 1.0, t)), am = W * ru * smoothstep(0.12, 0.62, t) * far * (1.0 - 0.94 * smoothstep(0.62, 0.98, t));
float ph = k * (t * L / 0.42 + 0.10 * sin(7.0 * t + sd * 20.0)) + sd * 60.0 + s * 2.4; wave = (sin(ph) + 0.28 * sin(1.7 * ph + sd * 33.0) * far) * far * smoothstep(0.05, 0.4, t); float lobe = cos(ph) * am * 0.28;
return P + S * (s * (w + lobe)) + T * ((1.0 - s * s) * 0.10 * W * t * t) + N * (-0.45 * w * s * s + am * (sin(ph) + 0.28 * sin(1.7 * ph + sd * 33.0) * far));
}`;})();
 yield;
 const place=new THREE.Group();set.group.add(place);const placeU={uTube:v(1)};
 const softG=attr(MODELS.geo('organplace','soft'),'organplace',[['aSo','softSo',4,1],['aVe','softVe',4,1]]),veilG=attr(MODELS.geo('organplace','veil'),'organplace',[['aSo','veilSo',4,1]]);
 const softMesh=mesh(softG,more(FX.solid(set,{geo:softG,uv:true,side:THREE.DoubleSide,wrap:.6,thin:.6,coat:.18,uniforms:Object.assign({uSkin:skinU.uSkin},own,placeU),head:HEAD+'uniform float uTube; varying float vShow;',last:'vOn *= vShow; if (vOn < 0.004) on = 0.0;',
 move:`

if (aVe.w > 0.05) { float go = aVe.w, inn = smoothstep(0.984, 0.9995, aSo.w), k = (go > 0.99 ? 1.0 : smoothstep(0.0, 0.16, go - uAgeK.x + 0.08)) * mix(smoothstep(0.0, 0.5, inn), smoothstep(0.0, 0.35, aSo.z), uTube); if (k < 0.02) on = 0.0; p += aVe.xyz * (0.08 * (1.0 - k));
orgPush(p, n, aSo.w); p = orgAge(p, aSo.w); vShow = aSo.z * mix(uTube, 1.0, inn); vCol.rgb *= mix(vec3(1.0), vec3(0.92, 0.95, 0.9), uAgeK.x) * (1.0 - uDim * 0.78 * (1.0 - uLit.w)); vKw = vec4(1.0, uLit.w, 0.0, 0.0); vUv = vec2(0.0); }
else { orgPush(p, n, aSo.w); p.y -= 0.045 * uAgeK.x * aSo.x; p = orgAge(p, aSo.w); vShow = aSo.z * max(uTube, aSo.x); vKw = vec4(0.0); float y = uAgeK.x; vCol.rgb = mix(vCol.rgb, vec3(dot(vCol.rgb, vec3(0.4, 0.4, 0.2))) * vec3(1.25, 1.05, 0.92), 0.45 * y); vCol.rgb *= 1.0 - 0.6 * uDim; vUv.x = vUv.y > 0.55 ? vUv.x * 4.4 : (vUv.x - 0.12) * 4.8; }`,
 fhead:'uniform sampler2D uSkin;',
 body:`
if (vKw.x > 0.5) { m.emi += m.col * vKw.y * 0.25; m.n = normalize(m.n + V * max(0.0, 0.55 - dot(m.n, V))); m.rough += 0.05; m.coat *= 0.7; }
else { vec3 t = textureGrad(uSkin, abs(fract(vUv * 0.5 + 0.5) * 2.0 - 1.0), dFdx(vUv) * 0.5, dFdy(vUv) * 0.5).rgb; vec3 N = m.n; float s = N.z < 0.0 ? -1.0 : 1.0; N.z *= s; float a = 1.0 / (1.0 + N.z); vec2 g = (t.rg - 0.498) * (1.7 * mix(0.15, 1.0, smoothstep(0.20, 0.75, abs(dot(normalize(vN), V))))); ${BUMP} m.n.z *= s; float bl = clamp(1.0 - t.b * 2.0, 0.0, 1.0);
m.col = mix(m.col, m.col * vec3(0.55, 0.14, 0.16), bl * 0.8); m.coat *= smoothstep(0.35, 0.60, t.b) * 0.8 * smoothstep(0.10, 0.50, dot(m.n, V)); m.n = normalize(m.n + V * max(0.0, 0.34 - dot(m.n, V))); m.rough = mix(1.0, m.rough + 0.06, smoothstep(0.35, 0.85, min(abs(dot(normalize(vN), V)), dot(m.n, V)))); }`}),'attribute vec4 aSo, aVe;'),place),softAll=softG.index.count,softOnly=MODELS.meta('organplace').soft;
 yield;
 const FR=MODELS.meta('organplace').fringe,NL=58,leafMesh=(()=>{
 const nu=28,nv=14,P=[],N=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){P.push(1-Math.pow(1-i/nu,1.45),Math.sin((2*j/nv-1)*1.3)/Math.sin(1.3),0);N.push(0,0,1);if(i<nu&&j<nv){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,b,a+1,a+1,b,b+1);}}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);g.instanceCount=NL;
 const rn=K.rng?K.rng(909):(s=>()=>{s=(s*16807)%2147483647;return s/2147483647;})(909),at=[0,1,2,3].map(()=>new Float32Array(4*NL)),W3=(a,k)=>a.map(x=>x*k),pl=(...L)=>L.reduce((a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]),un=a=>W3(a,1/Math.hypot(...a)),row=[24,20,14];
 let q=0;row.forEach((n,l)=>{for(let i=0;i<n;i++,q++){
 const a=(i+.75*rn()+.37*l)/n*2*Math.PI,d=pl(W3(FR.u,Math.cos(a)),W3(FR.v,Math.sin(a))),own1=q===0;
 const big=rn(),L=own1? .78:[.36,.42,.34][l]*(.55+.75*big),w=own1? .056:[.054,.046,.035][l]*(.60+.50*big+.45*rn()),b0=pl(FR.e.slice(0,3),W3(FR.ax,[.145,.150,.085][l]),W3(d,FR.e[3]*[1.44,1.24,.92][l]));
 const D0=own1?[-1,.1,.2]:d,up=pl(W3(FR.ax,[.10,.75,1.7][l]+.5*rn()),D0),fall=un(pl([-.10,-1,.08],W3(D0,own1?1.4:[.95,.55,.25][l]*(.4+1.1*rn())),[.7*(rn()-.5),.5*(rn()-.5),.7*(rn()-.5)]));
 if(own1)b0.splice(0,3,...pl(FR.e.slice(0,3),W3(FR.ax,.14),W3(un([-1,-.1,.1]),FR.e[3]*1.35)));
 at[0].set([...b0,L],4*q);at[1].set([...un(up),w],4*q);at[2].set([...fall,rn()],4*q);at[3].set([(rn()-.5)*(own1? .6:2.4),.30+.26*rn(),12+10*rn(),a],4*q);}});
 ['aLa','aLb','aLc','aLd'].forEach((k,i)=>g.setAttribute(k,new THREE.InstancedBufferAttribute(at[i],4)));
 return mesh(g,more(FX.solid(set,{geo:g,side:THREE.DoubleSide,rough:.62,wrap:.40,thin:1,coat:.06,uniforms:Object.assign({},own,placeU),head:HEAD+'uniform float uTube; varying float vShow; varying vec3 vNn;',last:'vOn *= vShow; if (vOn < 0.004) on = 0.0; vNn = vN;',
 move:`
{ float wv, w2; vec3 P0, P1, P2; for (int i = 0; i < uThree; i++) { vec3 q = orgLeaf(p.x + (i == 1 ? 0.016 : 0.0), p.y + (i == 2 ? 0.05 : 0.0), w2); if (i == 0) { P0 = q; wv = w2; } else if (i == 1) P1 = q; else P2 = q; } n = normalize(cross(P2 - P0, P1 - P0)); vKw = vec4(p.x, p.y, aLc.w, wv); p = P0;
orgPush(p, n, 1.0); p = orgAge(p, 0.0); vShow = uTube; float y = uAgeK.x, t = vKw.x; vec3 D = cos(aLd.w) * ORG_FU + sin(aLd.w) * ORG_FV; float o = clamp(aLb.w * 14.0, 0.0, 1.0);
vBake = vec4(mix(0.42, 1.0, smoothstep(0.02, 0.50, t)), mix(0.30, mix(0.70, 1.0, smoothstep(-0.5, 0.4, dot(D, vec3(-0.576, 0.613, 0.539)))), smoothstep(0.05, 0.65, t)), 0.35, 0.0); vCol = vec4(1.0, 1.0, 1.0, 0.66 + 0.06 * y); }`,
 fhead:'#define ORG_LEAF 1',
 body:`
{ float t = vKw.x, s = vKw.y, sd = vKw.z, face = gl_FrontFacing ? 1.0 : -1.0, y = uAgeK.x; vec3 nn = normalize(vNn);
float w = s * (6.0 + 4.0 * sd) + 0.9 * sin(t * 4.0 + sd * 30.0) * (0.3 + s * s) + sd * 40.0, h = sin(w), k = smoothstep(0.0, 0.12, t) * (1.0 - 0.75 * smoothstep(0.72, 1.0, abs(s))) * (1.0 - 0.6 * smoothstep(0.8, 1.0, t));
vec3 dx = dFdx(vP), dy = dFdy(vP); float hx = dFdx(w) * cos(w), hy = dFdy(w) * cos(w); vec3 r1 = cross(dy, m.n), r2 = cross(m.n, dx); float det = dot(dx, r1); m.n = normalize(abs(det) * m.n - face * sign(det) * (hx * r1 + hy * r2) * (0.0020 * k));
float edge = max(smoothstep(0.72, 1.0, abs(s)), smoothstep(0.88, 1.0, t)), val = clamp(0.5 + 0.5 * face * (vKw.w + 0.35 * h * k), 0.0, 1.0);
m.col = mix(vec3(0.46, 0.10, 0.11), vec3(0.62, 0.19, 0.18), smoothstep(0.0, 0.6, t)); m.col = mix(m.col, vec3(0.70, 0.31, 0.28), 0.65 * smoothstep(0.35, 0.9, val)); m.col = mix(m.col, vec3(0.93, 0.62, 0.54), 0.80 * edge); m.emi += vec3(0.30, 0.115, 0.095) * (edge * smoothstep(0.1, 0.6, t) * (1.0 - 0.6 * uDim)) * (0.45 + 0.55 * smoothstep(0.75, 0.15, abs(dot(m.n, V)))); { float r = vKw.z * 17.0 + s * 9.0, ve = abs(sin(r + 1.3 * sin(t * 7.0 + vKw.z * 9.0) + 0.6 * sin(t * 19.0 + s * 5.0))); m.col = mix(m.col, vec3(0.50, 0.07, 0.08), 0.42 * smoothstep(0.10, 0.02, ve) * smoothstep(0.05, 0.3, t) * (1.0 - edge)); } m.col = mix(m.col, vec3(dot(m.col, vec3(0.4, 0.4, 0.2))) * vec3(1.25, 1.02, 0.90), 0.45 * y) * (1.0 - 0.6 * uDim);
m.open *= 0.80 + 0.20 * val; m.sun *= 0.84 + 0.16 * val; m.thin = 0.50 + 0.70 * edge; m.emi += m.col * vec3(0.14, 0.055, 0.05); m.coat *= 0.5 + 0.5 * val; m.n = normalize(m.n + V * max(0.0, 0.22 - dot(m.n, V))); }`}),LEAF),place);
 })();
 const veil=mesh(veilG,more(FX.glass(set,{geo:veilG,uv:true,side:THREE.DoubleSide,cover:.22,edge:.34,shine:.10,rough:.6,uniforms:Object.assign({uVeil:v(MODELS.tex('organplace','veil'))},own,placeU),head:HEAD+'uniform float uTube; varying float vShow;',last:'vOn *= vShow; if (vOn < 0.004) on = 0.0;',
 move:'{ p = orgAge(p, 0.35); vShow = aSo.x * 0.0 + aSo.z * uTube; vCol.rgb *= 1.0 - 0.6 * uDim; }',fhead:'uniform sampler2D uVeil; float vA = 0.0;',
 body:'{ vec3 t = texture2D(uVeil, vUv).rgb; float th = 1.0 - 0.45 * uAgeK.x, ar = t.r * th, ve = t.g * th; m.col = mix(mix(m.col, vec3(0.30, 0.10, 0.20), ve), vec3(0.58, 0.07, 0.05), ar); vA = clamp(uMore.x * (0.35 + 1.3 * t.b) + 0.55 * max(ar, ve), 0.0, 0.85); }'}),'attribute vec4 aSo;'),place);
 veil.material.fragmentShader=veil.material.fragmentShader.replace('mix(uMore.x, uMore.y, e2 * e)','mix(vA, max(vA, uMore.y), e2 * e)');
 veil.renderOrder=45;
 yield;
 const SP=MODELS.arr('organskin','storeP'),SM=MODELS.arr('organskin','storeM'),NS=SP.length/3,NM=56,storeU={uStoreN:v(NS),uMac:v(NM)};
 const store=FX.beads(set,NM+NS,{minPx:.55,rough:.36,coat:.5,wrap:.4,thin:.3,uniforms:Object.assign({},own,storeU),head:HEAD+'uniform float uStoreN, uMac; varying float vMac;',
 move:`
{ float id = float(gl_InstanceID), mac = step(id, ${NM}.0 - 0.5); vMac = mac; float k = mac > 0.5 ? clamp(uMac - id, 0.0, 1.0) : clamp((uStoreN - (id - ${NM}.0)) / (0.05 * uStoreN + 1.0), 0.0, 1.0); r *= k * k * (3.0 - 2.0 * k); vec3 nn = vec3(0.0, 0.0, 1.0);
P += iSh * (0.16 * uAgeK.x); if (iAux.w > 0.5) { vec2 dd = P.xy - uRip.xy; float l = max(length(dd), 1e-4); P.xy = uRip.xy + dd / l * orgGrow(l); } if (uRip.w > ORG_R0) r *= mix(1.0, smoothstep(1.0, 1.35, length(P - uRip.xyz) / uRip.w), smoothstep(1.2, 2.2, uRip.w / ORG_R0)); if (iAux.w < 0.5) orgPush(P, nn, 1.0); float lit0 = uLit2.y * mix(1.0, step(id, uLit2.w), uLit2.x); P = orgAge(P, 1.0); r *= uAgeK.y * (1.0 + 1.9 * mac * lit0); P.z += 0.0012 * uAgeK.y; float lit = mac > 0.5 ? lit0 : uLit2.z; col *= 1.0 - 0.56 * uDim * (1.0 - lit); vKw = vec4(0.0, lit, iAux.z, 0.0); shade = 1.0; }`,last:'vP = P + vec3(position.xy * grow, 0.0) * big;',
 body:`
{ float R = sqrt(q), th = atan(vQ.y, vQ.x), sd = vKw.z; m.n = normalize(vec3(vQ.xy * 0.22, 1.0)); vec3 bed = vec3(0.60, 0.33, 0.25);
if (vMac > 0.5) { float e = 0.74 + 0.13 * sin(th * 3.0 + sd * 30.0) + 0.10 * sin(th * 5.0 + sd * 71.0); if (R > e) discard; m.col = mix(vec3(0.50, 0.27, 0.13), vec3(0.20, 0.08, 0.07), 0.8 * smoothstep(0.34, 0.24, length(vQ - vec2(0.15, -0.1)))); m.col *= 0.92 + 0.16 * sin(vQ.x * 9.0 + sd * 20.0 + 2.0 * sin(vQ.y * 6.0)) + 0.12 * sin(vQ.y * 11.0 + sd * 50.0); m.col = mix(m.col, bed, 0.35 * smoothstep(e - 0.25, e, R)); m.coat = 0.2; }
else { float c = 0.5 + 0.5 * cos(th * (9.0 + floor(sd * 4.0)) + sd * 40.0), ring = smoothstep(0.64, 0.72, R) * smoothstep(1.02, 0.90, R), deep = 0.62 * smoothstep(0.35, 1.0, sd); m.col = mix(vec3(0.93, 0.78, 0.60), vec3(0.52, 0.20, 0.17) * (0.70 + 0.5 * c), ring); m.col = mix(m.col, vec3(0.55, 0.27, 0.25), 0.75 * smoothstep(0.30, 0.22, length(vQ - vec2(0.14, 0.06) * (sd * 2.0 - 1.0)))); m.col = mix(m.col, bed, max(deep, smoothstep(0.86, 1.0, R))); a *= smoothstep(1.0, 0.90, R); m.coat = 0.35 * (1.0 - deep); }
m.col *= 1.0 - 0.56 * uDim * (1.0 - vKw.y);
if (vMac > 0.5) m.col = mix(m.col, vec3(0.78, 0.60, 0.30) * (0.7 + 0.5 * m.col.r), 0.8 * vKw.y); m.emi += m.col * vKw.y * 0.4; }`});
 {const A=store.at;let h=7;const rn=()=>(h=(h*16807)%2147483647)/2147483647;
 for(let i=0;i<NS;i++){if(!(i&511))yield;const j=NM+i,t=SM[4*i+2]/255;A.iPos[4*j]=SP[3*i]/32000;A.iPos[4*j+1]=SP[3*i+1]/32000;A.iPos[4*j+2]=SP[3*i+2]/32000;A.iPos[4*j+3]=.0037*SM[4*i+1]/255*1.3;A.iCol[4*j]=235-20*t;A.iCol[4*j+1]=196+14*t;A.iCol[4*j+2]=178;A.iCol[4*j+3]=12;A.iAux[4*j]=255;A.iAux[4*j+1]=SM[4*i];A.iAux[4*j+2]=SM[4*i+2];A.iAux[4*j+3]=SM[4*i+3];}
 for(let i=0;i<NM;){yield;const a=rn()*6.2832,q=Math.sqrt(rn())*.86,x=.90*q*Math.cos(a),y=.53*q*Math.sin(a);if(FE.some(f=>Math.hypot(f[1]-x,f[2]-y)<f[4]*1.25+.012))continue;A.iPos.set([x,y,MAC_Z(x,y),.0056+.003*rn()],4*i);A.iCol.set([196,158,118,0],4*i);A.iAux.set([255,128,Math.floor(255*rn()),255],4*i);i++;}
 const G=48,cell=new Map(),P=face.attributes.position,b=face.userData.box,aF=MODELS.arr('organ','faceFe'),aA=MODELS.arr('organ','faceAge'),sh=new Int8Array(4*(NM+NS)),key=(x,y)=>Math.floor((x+2)*G)*512+Math.floor((y+2)*G);
 for(let i=0;i<P.count;i++){if(!(i&2047))yield;if(aF[4*i+1]!==5)continue;const x=b[0][0]+P.getX(i)*b[1][0],y=b[0][1]+P.getY(i)*b[1][1],k=key(x,y);let L=cell.get(k);if(!L)cell.set(k,L=[]);L.push(x,y,i);}
 for(let j=0;j<NM+NS;j++){if(!(j&255))yield;const x=A.iPos[4*j],y=A.iPos[4*j+1];let w=0,X=0,Y=0,Z=0;for(let q=1;q<5&&!w;q++)for(let u=-q;u<=q;u++)for(let t=-q;t<=q;t++){const L=cell.get(key(x+u/G,y+t/G));if(L)for(let e=0;e<L.length;e+=3){const d=(L[e]-x)**2+(L[e+1]-y)**2+1e-6,s=1/(d*d),i=4*L[e+2];w+=s;X+=s*aA[i];Y+=s*aA[i+1];Z+=s*aA[i+2];}}if(w){sh[4*j]=Math.round(X/w);sh[4*j+1]=Math.round(Y/w);sh[4*j+2]=Math.round(Z/w);}}
 store.geometry.setAttribute('iSh',new THREE.InstancedBufferAttribute(sh,4,true));more(store.material,'attribute vec3 iSh;');
 store.sent();}
 function MAC_Z(x,y){const P=face.attributes.position,b=face.userData.box,k=1;let m=9,z=0;for(let i=0;i<P.count;i++){const X=b[0][0]+P.getX(i)*k*b[1][0],Y=b[0][1]+P.getY(i)*k*b[1][1],d=(X-x)*(X-x)+(Y-y)*(Y-y);if(d<m){m=d;z=b[0][2]+P.getZ(i)*k*b[1][2];}}return z+.001;}
 set.group.add(store);
 const HL=D.place.hill,RM=MODELS.meta('room'),CP=MODELS.arr('room','cp'),CS=MODELS.arr('room','cs'),CC=MODELS.arr('room','cc'),KO=D.place.ripe[3]/RM.RO,mine=[];
 for(let i=0,n=0;i<RM.n;i++)if(CS[4*i+3]>2){const p=[0,1,2].map(k=>CP[4*i+k]*RM.sp-RM.egg[k]);if(Math.hypot(...p)<.5&&n++%2)mine.push([i,p]);}
 const cloud=FX.beads(set,mine.length+1,{rough:.42,coat:.35,wrap:.5,thin:.5,minPx:.4});cloud.renderOrder=1;set.group.add(cloud);
 {const P=cloud.at.iPos,C=cloud.at.iCol,X=cloud.at.iAux;P.set([0,0,0,HL[3]],0);C.set([246,200,118,60],0);
 mine.forEach(([i,p],j)=>{j=4*(j+1);P.set([p[0]*KO,p[1]*KO,p[2]*KO,CP[4*i+3]*RM.sw*KO*1.25],j);C.set([CC[4*i],CC[4*i+1]*1.02,CC[4*i+2]*.82,30],j);X.set([255*(.60+.40*clamp(.5+1.2*p[1]+1.2*p[2],0,1)),0,0,0],j);});cloud.sent();}
 const eggG=(()=>{const g=FX.beads(set,190,{rough:.42,coat:.35,wrap:.5,thin:.5,minPx:.4}),P=g.at.iPos,C=g.at.iCol,X=g.at.iAux;let h=11,n=1;const rn=()=>(h=(h*16807)%2147483647)/2147483647;P.set([0,0,0,.43],0);C.set([250,230,196,60],0);X.set([255,0,0,0],0);P.set([0,0,.05,.395],4);C.set([232,178,98,70],4);X.set([255,0,0,0],4);P.set([.09,.06,.33,.125],8);C.set([246,214,150,80],8);X.set([255,0,0,0],8);n=3;
 for(let t=0;t<20000&&n<190;t++){const z=2*rn()-1,a=rn()*6.2832,q=Math.sqrt(1-z*z),R=.52+.46*rn()*rn(),r=.075+.040*rn(),p=[q*Math.cos(a)*R,q*Math.sin(a)*R,z*R];if(p[2]>.05&&Math.hypot(p[0],p[1])<.44+.10*rn()||p[2]>.45)continue;let ok=true;for(let i=3;i<n&&ok;i++)ok=Math.hypot(P[4*i]-p[0],P[4*i+1]-p[1],P[4*i+2]-p[2])>.72*(r+P[4*i+3]);if(!ok)continue;const v=rn();P.set([...p,r],4*n);C.set([226+18*v,180+24*v,128+26*v,24],4*n);X.set([255*(.62+.38*clamp(.5+.6*p[1]+.7*p[2],0,1)),0,0,0],4*n);n++;}
 for(;n<190;n++)P.set([0,0,0,0],4*n);g.sent();return g;})(),eggs=MO.hills.map((h,i)=>{const e=i?new THREE.Mesh(eggG.geometry,eggG.material):eggG;e.frustumCulled=false;e.renderOrder=1;set.group.add(e);e.quaternion.setFromUnitVectors(V3(0,0,1),V3(.45*h.up[0],.45*h.up[1],1).normalize());return Object.assign(e,{h,k:h.r*1.05});});
 const left=a=>Math.pow(.004,Math.pow(Math.max(0,a-20)/31,1.55))*(1-sm(54,64,a));
 const kindOf={antral:'follicle',small:'follicle',ripe:'follicle',artery:'vessel',vein:'vessel',scar:'albicans',luteum:'albicans'},byte=k=>FX.lin(D.col[k]).map(x=>Math.round(255*Math.sqrt(Math.min(1,x)))),pts=[],pair=[],seen=new Set();
 for(let l=0,q=7;l<3;l++)for(const f of FE){if(!kindOf[f[0]])continue;q=(q*16807)%2147483647;const u=q/2147483647,a=l*2.1+.5*u,x=l? .92*(f[1]*Math.cos(a)-1.5*f[2]*Math.sin(a)):f[1],y=l? .92*(f[1]*Math.sin(a)/1.5+f[2]*Math.cos(a)):f[2],d=Math.sqrt(Math.max(0,1-(x/.92)**2-(y/.53)**2));if(d>.05&&y<.40-.12*x*x&&(l<2||u>.4))pts.push([x,y,.42*d*Math.sin(pts.length*2.4),byte(kindOf[f[0]]),.5+.5*u]);}
 for(const[i,p]of pts.entries()){if(!(i&7))yield;pts.map((q,j)=>[(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2,j]).sort((a,b)=>a[0]-b[0]).slice(1,4).forEach(([,j])=>{const k=Math.min(i,j)*1000+Math.max(i,j);if(!seen.has(k)){seen.add(k);pair.push([i,j]);}});}
 const net=FX.links(set,pair.length,{light:0,minPx:.55,uniforms:own,head:HEAD,move:'A.xy *= 1.0 - 0.13 * uAgeK.x; B.xy *= 1.0 - 0.13 * uAgeK.x; A = orgAge(A, 1.0); B = orgAge(B, 1.0); light *= 0.30 + 0.70 * smoothstep(-0.36, 0.36, 0.5 * (A.z + B.z));'}),dots=FX.glow(set,pts.length,{light:0,fall:22,uniforms:own,head:HEAD,order:49,move:'P.xy *= 1.0 - 0.13 * uAgeK.x; P = orgAge(P, 1.0); light *= 0.25 + 0.75 * smoothstep(-0.36, 0.36, P.z);'});
 pair.forEach(([i,j],k)=>{const p=pts[i],q=pts[j];net.at.iA.set([p[0],p[1],p[2],.0016],4*k);net.at.iB.set([q[0],q[1],q[2],.0016],4*k);net.at.iCol.set([0,1,2].map(c=>Math.round(.5*(p[3][c]+q[3][c]))).concat(255),4*k);});pts.forEach((p,i)=>{dots.at.iPos.set([p[0],p[1],p[2],.022+.016*p[4]],4*i);dots.at.iCol.set([...p[3],255],4*i);});net.sent();dots.sent();
 for(const e of[net,dots]){e.material.depthTest=false;set.group.add(e);}net.renderOrder=48;const netLight=net.material.uniforms.uLine.value,dotLight=dots.material.uniforms.uLine.value;
 yield;
 const TAIL=20,run=ORGAN.of(set,TAIL),WAY=[4,5,6,0,7,3,8,9,1,10,11,12,13,14,15,2,16],SCAR=WAY.map(k=>{const id=FE.findIndex(f=>(k===11?f[0]==='luteum':f[0]==='scar'&&f[5]===k)),f=FE[id],fe=MODELS.arr('organ','faceFe'),ag=MODELS.arr('organ','faceAge'),P=face.attributes.position,b=face.userData.box;let m=9,q=0;
 for(let i=0;i<P.count;i++)if(fe[4*i]===id){const d=Math.hypot(b[0][0]+P.getX(i)*b[1][0]-f[1],b[0][1]+P.getY(i)*b[1][1]-f[2]);if(d<m){m=d;q=i;}}
 return{id,rank:k,r:f[4],p:[f[1],f[2],f[3]],a:[0,1,2].map(j=>ag[4*q+j]/127*.16),s:0};}),LAST=SCAR[SCAR.length-1];
 {let l=0;SCAR.forEach((q,i)=>{if(i)l+=Math.hypot(q.p[0]-SCAR[i-1].p[0],q.p[1]-SCAR[i-1].p[1]);q.s=l;});SCAR.forEach(q=>{q.s/=l;});}
 const SAT={};for(const q of SCAR)SAT[q.rank]=q.s;
 const lies=(q,y,o)=>{const k=1-.38*y;o[0]=.02+(q.p[0]+q.a[0]*y-.02)*k;o[1]=.50-.15*y+(q.p[1]+q.a[1]*y-.50)*k;o[2]=-.10+(q.p[2]+q.a[2]*y+.10)*k;return o;},Q4=[0,1,2,3].map(()=>[0,0,0]);
 const wayAt=(s,y,o)=>{let i=0;while(i<SCAR.length-2&&s>SCAR[i+1].s)i++;const u=clamp((s-SCAR[i].s)/(SCAR[i+1].s-SCAR[i].s),0,1);for(let k=0;k<4;k++)lies(SCAR[clamp(i+k-1,0,SCAR.length-1)],y,Q4[k]);for(let k=0;k<3;k++)o[k]=ORGAN.spline(Q4[0][k],Q4[1][k],Q4[2][k],Q4[3][k],u);o[2]+=.040+.024*Math.sin(Math.PI*u);return o;};
 const lastO={at:[0,0,0],r:.1,n:[0,0,1]};ORGAN.lastMark=()=>{const y=(cur.age-20)/50;lies(LAST,y,lastO.at);lastO.r=LAST.r*(1-.38*y);return lastO;};
 dots.frustumCulled=false;
 for(let i=0;i<NF;i++){const f=FE[i],k=f[0],n=f[5];twinU.uFe.value.set([f[1],f[2],f[3],k==='antral'||k==='small'?sm(n-.9,n+.7,37):k==='ripe'? .5:k==='scar'?sm(n-.1,n+1.4,5):k==='artery'||k==='vein'?sm(n-1,n+.6,52):1],4*i);}for(const q of SCAR)twinU.uSc.value[q.id-SC0]=clamp((5-q.rank)/17*.85+.22*((q.id*.618)%1)-.05,0,1);
 yield;
 const[num,num20]=(()=>{
 const cv=document.createElement('canvas'),W=96,H=160,x=cv.getContext('2d',{willReadFrequently:true});cv.width=1200;cv.height=H;x.fillStyle='#000';x.fillRect(0,0,cv.width,H);x.strokeStyle='#fff';x.lineWidth=6.5;x.lineCap='round';x.lineJoin='round';
 ['M30 6C10 6 6 28 6 50C6 72 10 94 30 94C50 94 54 72 54 50C54 28 50 6 30 6Z','M15 20L33 6L33 94','M8 29C8 -1 52 -1 52 28C52 50 8 70 8 94L54 94','M9 17C16 2 50 0 50 27C50 43 36 48 25 48C40 48 54 54 54 71C54 98 14 101 7 80','M43 94L43 6L6 67L56 67','M50 6L16 6L12 45C24 33 54 36 54 64C54 98 16 101 7 82','M46 8C22 14 7 42 7 66C7 84 17 94 31 94C45 94 54 84 54 68C54 38 14 40 7 64','M7 6L54 6L24 94','M30 47C4 45 4 6 30 6C56 6 56 45 30 47C0 48 0 94 30 94C60 94 60 48 30 47Z','M14 92C38 86 53 58 53 34C53 16 43 6 29 6C15 6 6 16 6 32C6 62 46 60 53 36']
 .forEach((d,i)=>{x.save();x.translate(i*W+14,18);x.scale(1.12,1.24);x.stroke(new Path2D(d));x.restore();});
 x.lineWidth=9;for(const d of['M70 66C56 52 30 58 28 82C27 104 44 110 56 102C66 95 70 80 70 64C70 80 69 98 79 104','M141 66C127 52 101 58 99 80C98 100 115 106 127 98C137 90 141 78 141 64L141 116C141 144 113 148 103 134','M166 84C180 82 204 78 202 66C200 54 172 54 168 80C165 104 188 112 208 98']){x.save();x.translate(960,0);x.stroke(new Path2D(d));x.restore();}
 const tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.52,-.5,0,.52,-.5,0,.52,.92,0,-.52,.92,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setAttribute('aUv',new THREE.Float32BufferAttribute([0,0,2,0,2,1.42,0,1.42],2));g.setIndex([0,1,2,0,2,3]);
 return[0,1].map(()=>{const uNum=v(V4(2,0,0,0)),e=mesh(g,FX.over(FX.solid(set,{geo:g,uv:true,side:THREE.DoubleSide,defines:{FX_UV:1},uniforms:{uNumT:v(tex),uNum},head:'uniform vec4 uNum;\n',fhead:'uniform sampler2D uNumT;',
 body:`
float a, ed; vec2 at, gx = dFdx(vUv), gy = dFdy(vUv);
if (vUv.y > 1.0) { if (vUv.x > 1.0) discard; at = vec2(0.8 + 0.2 * vUv.x, (vUv.y - 1.0) / 0.42); a = textureGrad(uNumT, at, gx * vec2(0.16, 1.9), gy * vec2(0.16, 1.9)).r; ed = 1.0; }
else { float right = step(1.0, vUv.x), d = right > 0.5 ? uNum.y : uNum.x, lo = floor(d), y = vUv.y + d - lo, up = step(1.0, y), k = mod(lo + up, 10.0); vec2 c = vec2(mix(0.07, 0.93, fract(vUv.x)), y - up); at = vec2((k + c.x) * 0.08, c.y); ed = smoothstep(0.0, 0.10, vUv.y) * smoothstep(1.0, 0.90, vUv.y); a = textureGrad(uNumT, at, gx * vec2(0.064, 0.8), gy * vec2(0.064, 0.8)).r * ed; }
ed *= smoothstep(0.02, 0.34, textureLod(uNumT, at, 3.0).r) * 0.62 * min(1.6 * uNum.z, 1.0) * vOn * step(0.5, uAR); a *= uNum.z * vOn; if (max(a, ed) < 0.03) discard; gl_FragColor = vec4(fxFin(vec3(0.60, 0.49, 0.39)) * a, max(a, ed)); return;`})));e.material.depthWrite=true;e.renderOrder=46;e.uNum=uNum.value;return e;});})();
 const YEARS=[[0,20],[.05,22.6],[.1,25.9],[.1667,30.4],[.2167,36.6],[.2667,45],[.32,54.2],[.3667,60.4],[.395,62.1],[.4467,63.6],[.567,65.2],[.667,66.6],[.767,68],[.9,69.4],[1,70]].map(([x,a])=>[x*x*(3-2*x),a]),SL=(()=>{const h=[],d=[],m=[];for(let i=0;i+1<YEARS.length;i++){h.push(YEARS[i+1][0]-YEARS[i][0]);d.push((YEARS[i+1][1]-YEARS[i][1])/h[i]);}m.push(d[0]);for(let i=1;i<d.length;i++){const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m.push((a+b)/(a/d[i-1]+b/d[i]));}m.push(d[d.length-1]);return m;})();
 const yearsAt=u=>{let i=0;while(i<YEARS.length-2&&u>YEARS[i+1][0])i++;const[x0,y0]=YEARS[i],[x1,y1]=YEARS[i+1],h=x1-x0,t=(u-x0)/h,a=t*t,b=a*t;return(2*b-3*a+1)*y0+(b-2*a+t)*h*SL[i]+(3*a-2*b)*y1+(b-a)*h*SL[i+1];};
 const cur={age:20},tag=k=>()=>[T('kn.'+k),T('y.count',D.count(k,'rf',Math.round(cur.age)),D.count(k,'seg',Math.round(cur.age)))],base=k=>D.level(k,20),of=(k,r)=>{const f=FE.find(f=>f[0]===k&&(r===undefined||f[5]===r));return at(f[1],f[2]);};
 const at=(x,y,z=.04)=>{const o=[x,y,z];return()=>{const q=(cur.age-20)/50,k=1-.38*q;o[0]=.02+(x-.02)*k;o[1]=.50-.15*q+(y-.50)*k;o[2]=-.10+(z+.10)*k;return o;};};
 const litOf=(k,rk,a,b,c)=>(k==='antral'||k==='small'||k==='ripe'?a:k==='scar'||k==='luteum'?sm(.045*(k==='luteum'?11:rk),.045*(k==='luteum'?11:rk)+.24,b):k==='artery'||k==='vein'?sm(.012*rk,.012*rk+.4,c):0);
 const ageO=[0,0,0],W1=[0,0,0],numAt=y=>{ageO[0]=.86-.41*y;ageO[1]=-.54+.17*y;ageO[2]=.05;return ageO;},MOOD={top:'#1c1219',low:'#0d090b',pool:'#4a3036',size:1,up:.05},LATE={top:'#0c0a12',low:'#060509',pool:'#241a26',size:.85,up:.05},mixHex=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(lerp3(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
 const DUSK=Array.from({length:25},(_,i)=>(i?{top:mixHex(MOOD.top,LATE.top,i/24),low:mixHex(MOOD.low,LATE.low,i/24),pool:mixHex(MOOD.pool,LATE.pool,i/24),size:lerp3(MOOD.size,LATE.size,i/24),up:.05}:MOOD));
 const LASTV=[-13,17,.235,0,0,0];lies(LAST,1,W1);LASTV[3]=W1[0];LASTV[4]=W1[1];LASTV[5]=W1[2];
 const XRO={at:[.50,-.08,-1.62],big:2.6,most:1.45};
 function update(S){
 const age=S.organ_years>0?yearsAt(Math.min(1,S.organ_years)):clamp(S.organ_age,20,70),y=(age-20)/50,u=uFe.value,lv=k=>D.level(k,age)/base(k),nF=37*lv('follicle'),nV=52*lv('vessel'),nS=5*lv('albicans');
 const ripe=clamp(S.organ_ripe,0,1),has=sm(9.1,10.7,nF),rr=R0*(.5+4.5*ripe)*has,pale=sm(10.2,12.4,nS),open=clamp(S.organ_open,0,1),tube=clamp(S.organ_tube,0,1),nt=clamp(S.organ_net,0,1);
 cur.age=age;const wr=S.organ_years>0&&!(S.organ_lamps>0)?clamp(S.organ_write,0,1):1,wgo=(ORGAN.lin(wr)-.04)/.90;
 {const q=S.organ_years>0?sm(.62,.96,y):0,e=sm(.12,1,S.organ_one||0);XRO.big=lerp3(2.6,3.9,q);XRO.most=lerp3(lerp3(1.45,2.1,q),4.8,e);XRO.at[0]=lerp3(lerp3(.50,.57,q),.30,e);XRO.at[1]=lerp3(-.08,-.03,e);XRO.at[2]=lerp3(lerp3(-1.62,-1.72,q),-1.12,e);}
 const a=clamp(S.organ_kind_follicle,0,1),b=clamp(S.organ_kind_albicans,0,1),c=clamp(S.organ_kind_vessel,0,1),d=clamp(S.organ_kind_macrophage,0,1),nM=NM*lv('macrophage');
 for(let i=0;i<NF;i++){const f=FE[i],k=f[0],rk=f[5];let s=1;if(k==='antral'||k==='small')s=sm(rk-.9,rk+.7,nF);else if(k==='ripe')s=rr/R0;else if(k==='artery'||k==='vein')s=sm(rk-1,rk+.6,nV)*(1+(k==='artery'? .18:.05)*y);else if(k==='scar')s=sm(rk-.1,rk+1.4,nS)*(wr<1&&rk>4? .62+.38*sm(-.01,.07,wgo-SAT[rk]):1);else if(k==='luteum')s=(1-.56*pale)*(1-.36*ripe*(1-pale));u[4*i]=f[1];u[4*i+1]=f[2];u[4*i+2]=f[3];u[4*i+3]=s+8*Math.round(63*litOf(k,rk,a,b,c));}
 {const q=rr/RIPE_R,k=rr<.02?0:Math.min(1,.3+.75*q)*Math.min(1,q*2.6)*(S.organ_years>0?1-sm(0,.4,30*ORGAN.lin(S.organ_years)):1),m=1-.38*y;cloud.visible=k>.001&&S.organ_open>.001;const R0=D.place.ripe;cloud.position.set(.02+(RP[0]+(HL[0]-R0[0])*q-.02)*m,.50-.15*y+(RP[1]+(HL[1]-R0[1])*q-.50)*m,-.10+(RP[2]+(HL[2]-R0[2])*q+.10)*m);cloud.scale.setScalar(Math.max(1e-3,k*m));}
 {const m=1-.38*y;for(const e of eggs){const s=u[4*e.h.id+3]%8,p=e.h.at,f=FE[e.h.id];e.visible=s>(S.organ_years>0? .5:.02)&&S.organ_open>.001;e.position.set(.02+(f[1]+(p[0]-f[1])*s-.02)*m,.50-.15*y+(f[2]+(p[1]-f[2])*s-.50)*m,-.10+(f[3]+(p[2]-f[3])*s+.10)*m);e.scale.setScalar(Math.max(1e-3,e.k*s*m));}}
 own.uRip.value.w=rr;faceU.uRipe.value=ripe*has;faceU.uPale.value=Math.max(pale,.50*ripe*(1-pale));own.uAgeK.value.set(sm(0,1,y),1-.38*y,1-.14*y,1-y);own.uOld.value.set(1-.05*y,1-.01*y,1+.06*y);
 own.uLit.value.set(a,0,b,c);own.uLit2.value.set(clamp(S.organ_doubt,0,1),d,0,nM*D.count('macrophage','seg',age)/Math.max(1,.5*(D.count('macrophage','seg',age)+D.count('macrophage','rf',age))));own.uDim.value=Math.min(1,a*sm(0,11,nF)+b+c+d);
 const e=sm(0,.55,open),g=sm(.22,1,open);lid.visible=open<.999;cut2.visible=open>.001;const inn=open>.001;cut[0].visible=cut[1].visible=store.visible=inn;lid.position.set(-1.75*g,-.62*g*g,.20*e-.10*g);lid.rotation.set(.10*e,-.55*g,.16*g);lidU.uGone.value=sm(.55,.95,open);
 skinU.uCutOn.value=sm(0,.3,open);placeU.uTube.value=tube;const deep=inn&&S.organ_deep>.5;back.visible=store.visible=!deep;place.visible=!deep;leafMesh.visible=veil.visible=tube>.004;softG.setDrawRange(0,tube>.004?softAll:softOnly);
 const st=clamp(S.organ_store,0,1)*left(age);storeU.uStoreN.value=NS*st;storeU.uMac.value=nM;store.geometry.instanceCount=Math.min(NM+NS,NM+Math.ceil(NS*st));
 net.visible=nt>.003;netLight.y=.85*nt;dotLight.x=1.5*nt;
 const gl=clamp(S.organ_lamps,0,1),one=clamp(S.organ_one,0,1),du=sm(0,.16,gl),gone0=(ORGAN.lin(gl)-.05)/.86,sc=faceU.uSc.value;
 if(gl>0){own.uDim.value=Math.max(own.uDim.value,.94*du);for(const[i,q]of SCAR.entries()){const e=gone0-q.s,on=sm(-.010,.030,e),fl=e>0?Math.pow(2,-e*20)*sm(0,.02,e):0,m=q===LAST,k=4*q.id+3;u[k]=u[k]%8+8*Math.round(63*Math.min(1,(.6*on+.4*fl)*(m?1-.62*one:1-sm(.028*(SCAR.length-i),.028*(SCAR.length-i)+.34,one))));}}
 for(const q of SCAR)sc[q.id-SC0]=clamp((nS-q.rank)/17*.85+.22*((q.id*.618)%1)-.05+(q===LAST?-1:.8)*one,0,1);
 if(wr<1||b>0)for(const[i,q]of SCAR.entries()){const e=wgo-q.s,on=sm(-.010,.030,e),fl=wr<1&&e>0?Math.pow(2,-e*20)*sm(0,.02,e):0,k=4*q.id+3;if(S.organ_years>0&&!gl){u[k]=u[k]%8+8*Math.round(63*Math.min(1,.6*on*b+.4*fl));if(q.rank>4)sc[q.id-SC0]=Math.max(sc[q.id-SC0],1-.9*on);}}
 {const wi=!(gl>0)&&wr>0&&wr<1,go=wi?wgo:gone0,w=gl>0?sm(-.05,0,go):wi?sm(-.04,0,go)*sm(1.10,1.02,go):0,h=1-sm(0,.30,one),e=sm(.05,.60,one),R=LAST.r*(1-.38*y);run.visible=w*h>.002;wayAt(clamp(go,0,1),y,W1);uRun.value.set(lerp3(W1[0],W1[0]-.80*R,e),lerp3(W1[1],W1[1]+.78*R,e),lerp3(W1[2],W1[2]-.040+.50*R,e),w*lerp3(1,.74,e));faceU.uOne.value=e;if(run.visible){for(let i=0;i<TAIL;i++){const b=i/TAIL,back=i*.0042;if(i)wayAt(clamp(go-back,0,1),y,W1);run.at.iPos.set([W1[0],W1[1],W1[2]-.035*(1-h),.066*(i? .62-.42*b:1)],4*i);run.at.iCol[4*i+3]=Math.round(255*.62*w*h*(i?(go-back>0&&go<1.02? .26*(1-b)**1.4:0):1));}run.sent();}}
 dots.visible=nt>.003;
 {const H=faceU.uHa.value;for(let i=0;i<NSC;i++){const k=4*(SC0+i),w=u[k+3],q=Math.floor(w/8),e=(w-8*q)*SCS[i][1],on=q>.5&&w-8*q>.02;H[4*i]=u[k];H[4*i+1]=u[k+1];H[4*i+2]=on?1/(1.9*e*e):0;H[4*i+3]=on?q/63*(i?1:faceU.uPale.value):0;}}
 const N=num.uNum;N.z=clamp(S.organ_number,0,1);num.visible=N.z>.003;
 {const t=S.organ_years>0?30*ORGAN.lin(S.organ_years):0,w=num.visible?sm(.4,3.6,t):0,k=.40,vr=(typeof XR!=='undefined'&&XR.on)||!!GL.seat;twin.visible=w>.001;num20.visible=w>.5;if(twin.visible){twinU.uGone.value=1-Math.min(1,4*w)*N.z;const x=vr? .10:-.98,h=vr? .92:-.26;twin.position.set(x*w,h*w,-.30-.30*w);twin.scale.setScalar(lerp3(.9,k,w));num20.uNum.z=.62*sm(.5,1,w)*N.z;num20.position.set(x+.30,h-.33,-.55);num20.scale.setScalar(.135);}}
 if(num.visible){const w=Math.floor(age+1e-4),f=sm(.74,1,age-w),un=w%10;N.y=un+f;N.x=Math.floor(w/10)+(un===9?f:0);numAt(y);num.position.set(ageO[0],ageO[1],.05);num.scale.setScalar(.27-.08*y);}
 set.mood=DUSK[Math.round(24*du)];const q=(1-.84*nt)*(1-.84*du*(1-.14*FX.u.uAR.value));fx.gain(q,q*(1-.15*du),1-.9*Math.max(.67*nt,du),1);fx.fog(4+5*one,.10-.05*one);
 }
 fx.gain(1,1,1,1).fog(4,.10);
 return Object.assign(set,{
 mood:MOOD,
 xr:XRO,
 params:{organ_open:0,organ_tube:1,organ_age:20,organ_store:.23,organ_kind_vessel:0,organ_kind_macrophage:0,organ_kind_albicans:0,organ_kind_follicle:0,organ_ripe:0,organ_deep:0,organ_net:0,organ_tags:0,organ_years:0,organ_number:0,organ_doubt:0,organ_lamps:0,organ_one:0,organ_write:0},
 update,
 anchors:{center:[0,0,0],tube:[.25,1.62,-.30],fringe:[1.45,.02,.30],cortex:at(-.80,-.24),medulla:at(-.02,.02),follicle:of('antral',21),resting:at(.02,-.52),tagFollicle:at(-.655,.015),tagScar:at(-.12,-.135),tagVessel:at(.03,.38),tagMacrophage:at(.22,-.33),ripe:[RP[0],RP[1],.06],lutein:of('luteum'),scar:of('scar',0),vessel:of('vein'),egg:D.place.egg,age:()=>numAt((cur.age-20)/50),one:()=>ORGAN.lastMark().at},
 labels:[['tagFollicle','follicle','amb'],['tagScar','albicans',''],['tagVessel','vessel','mag'],['tagMacrophage','macrophage','grn']].map(([p,k,cls])=>({text:tag(k),at:p,cls,alpha:S=>clamp(S.organ_tags,0,1)})),
 cam:{default:[-9,9,3.10,0,.02,0],whole:D.place.view.whole,face:[-4,5,2.75,0,.01,0],ripe:D.place.view.ripe,fringe:D.place.view.fringe,years:[-9,9,2.75,0,-.05,0],old:[-3,8,2.45,0,-.04,0],closed:[-16,12,3.2,0,.03,0],dusk:[-9,8,2.30,.02,.01,0],read:[-4,5,1.78,.02,-.01,0],last:LASTV,rim:[-18,-16,.80,-.14,-.42,-.02]},
 controls:[{key:'view',label:T('y.view'),options:[['open',T('y.open')],['closed',T('y.closed')],['whole',T('y.tube')]]}],
 explore:c=>({organ_open:c.view==='open'||!c.view?1:0,organ_tube:c.view==='whole'?1:0}),
 api:()=>({level:k=>D.level(k,cur.age),age:()=>Math.round(cur.age)}),
 });
});
SETS.organ.prep=ms=>MODELS.prep('organ',ms)&&MODELS.prep('room',ms)&&MODELS.prep('organskin',ms)&&MODELS.prep('organplace',ms);
SETS.egg=calmParts(function*(K){
 const{THREE,clamp,lerp}=K,set=K.newSet('egg'),M=MODELS.meta('egg'),n=M.n,G=new THREE.Group(),fx=FX.of(set),v3=a=>({value:new THREE.Vector3(...a)}),st=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
 fx.fog(4.2,.13);set.group.add(G);
 const uCloud={value:1},uFar={value:0},uBud={value:0};
 const SWIM=`uniform float uCloud, uFar;
vec3 swim(vec3 P, float rn) { vec3 u = normalize(P), w = sin(P.yzx * vec3(2.1, 1.7, 1.9) + uT * vec3(0.23, 0.19, 0.17) + vec3(0.0, 2.0, 4.0)); return P + (w - u * (dot(w, u) * 0.6)) * (0.055 * rn * rn + 0.002); }
float here(float rn, float j) { float a = sqrt(rn) * 0.74 + 0.10 * j; return smoothstep(a, a + 0.16, uCloud); }
`,HEAD='#ifdef attribute\n'+SWIM+'#endif\n',RN='clamp((length(P) - 0.74) / 1.15, 0.0, 1.0)';
 const ball=EGGK.ball(set),U=ball.material.uniforms;const uBall=U.uA={value:1};G.add(ball);U.uLitC.value.set(1,.83,.60);
 const uLit={value:U.uLit.value.clone()},cells=EGGK.cells(set,n,{uniforms:{uLit,uLitC:v3([1,.86,.68]),uFront:v3([0,0,0]),uCloud,uFar,uBud,uHeart:U.uHeart},head:HEAD+'uniform float uBud, uHeart;\n',dense:.86,bump:.26,move:`
{ float rn = ${RN}, k = here(rn, S.w); vec3 u = normalize(P); S.y = min(S.y + uHeart * 0.55 * exp((0.7 - length(P)) * 3.0), 1.5); P = swim(P, rn) + u * ((1.0 - k) * (0.10 + 0.40 * S.w)); k *= smoothstep(0.1, 0.9, uA); { float bu = smoothstep(uBud - 0.25, uBud + 0.25, (1.0 - rn) * 0.5 + 0.25); k *= mix(1.0, bu, step(0.001, uBud)); P *= mix(1.0, 0.72 + 0.28 * bu, step(0.001, uBud)); } ra *= k; rb *= k; on = max(smoothstep(0.02, 0.35, k), step(0.001, uBud)) * (1.0 - uFar); }`,body:'c += vCol * uFront * (vS.y * (0.6 + 2.0 * nv) * (0.4 + 0.6 * side));'}),CU=cells.material.uniforms;
 {const p=MODELS.arr('egg','pos'),q=MODELS.arr('egg','ax'),P=cells.at.iP,A=cells.at.iQ,s0=MODELS.arr('egg','s'),c0=MODELS.arr('egg','col');
 const far=i=>.21*p[4*i]-.17*p[4*i+1]-.96*p[4*i+2],fa=Float32Array.from({length:n},(_,i)=>far(i));yield;const row=Array.from({length:n},(_,i)=>i).sort((i,j)=>fa[i]-fa[j]);yield;
 for(const[j,i]of row.entries()){if(!(j&2047))yield;for(let k=0;k<4;k++){P[4*j+k]=p[4*i+k]*(k>2?M.sw:M.sp);A[4*j+k]=q[4*i+k]*(k>2?M.sw:1/32767);cells.at.iS[4*j+k]=s0[4*i+k];cells.at.iC[4*j+k]=c0[4*i+k];}}}G.add(cells);
 yield;
 let silk;
 {yield;const tn=MODELS.arr('egg','tn'),tp=MODELS.arr('egg','tp'),tw=MODELS.arr('egg','tw'),C=[];for(let i=0,o=0;i<tn.length;i++){const pts=[];for(let k=0;k<tn[i];k++,o+=3)pts.push([tp[o]*M.sp,tp[o+1]*M.sp,tp[o+2]*M.sp]);C.push({pts,w:tw[2*i],light:tw[2*i+1],col:i%3?'#e6d6c4':'#c9d2e6'});if(!(i&63))yield;}
 silk=FX.threads(set,C,{light:.15,minPx:.6,maxPx:2.5,order:40,uniforms:{uCloud,uFar},head:HEAD,move:`{ vec3 P = A; float ra = ${RN}; P = B; float rb = ${RN}, k = here(min(ra + 0.05, 1.0), 0.5); A = swim(A, ra); B = swim(B, rb); light *= k * (1.0 - uFar) * (1.0 - 0.75 * smoothstep(0.25, 0.7, rb)); }`,body:'c *= smoothstep(0.0, 0.32, vX.y) * smoothstep(1.0, 0.55, vX.y) * (0.42 + 1.9 * pow(0.5 + 0.5 * sin(vX.y * 6.5 + vX.z * 6.2832 - uT * 0.42), 6.0));'});G.add(silk);}
 yield;
 const NE=420,nest={uC0:v3([0,0,0]),uR0:v3([1,1,1]),uC1:v3([0,0,0]),uR1:v3([1,1,1]),uC2:v3([0,0,0]),uR2:v3([1,1,1]),uOnN:v3([0,0,0]),uTilt:{value:new THREE.Vector4(1,0,1,0)},uStar:{value:0}};
 const air=FX.glow(set,4+NE,{light:1,fall:3.6,order:20,uniforms:nest,head:'varying float vStar;\n#ifdef attribute\nuniform vec3 uC0, uR0, uOnN; uniform vec4 uTilt; uniform float uStar;\n#endif\n',body:'if (vStar > 0.5) c = vC * (e * e) * (1.9 * exp2(-q * 210.0) * vec3(1.0, 1.95, 4.6) + 0.60 * exp2(-q * 34.0) * vec3(1.0, 1.25, 1.7) + 0.15 * exp2(-q * 7.0));   // (the last picture\'s light and the scar\'s: a hot heart in a soft halo)\n',move:`vStar = gl_InstanceID == 2 || gl_InstanceID == 3 ? uStar : 0.0; if (r < 0.0 && uStar > 0.5) {
vec3 h = fract(P.yzx * vec3(17.3, 23.9, 31.7) + P.zxy * 5.1), w = sin(uT * vec3(0.11, 0.14, 0.09) + h * 6.283); P = uC0 + P * uR0 * (0.55 + 1.15 * h.x) + 0.22 * w; r = -r * (0.25 + 0.45 * h.y); light *= uOnN.x * 1.5 * smoothstep(0.62, 0.86, h.z) * (0.55 + 0.45 * sin(uT * (0.4 + 0.5 * h.y) + h.x * 40.0));
} else if (r < 0.0) {
float a = fract(P.x * 7.13 + P.y * 3.7) * 6.283; P *= uR0; P = uC0 + vec3(P.x * uTilt.x - P.y * uTilt.y, P.x * uTilt.y + P.y * uTilt.x, P.z); r = -r * uR0.y; light *= uOnN.x * (0.72 + 0.28 * sin(uT * 0.7 + a)); }`}),AIR=[[-.30,.36,-1.0,1.9,255,200,140,14],[-.10,.12,-1.2,2.7,118,150,222,9]];AIR.forEach((a,i)=>air.at.iCol.set(a.slice(4),4*i));air.at.iCol.set([255,226,176,0,255,196,120,0],8);set.group.add(air);
 yield;
 {let sd=91;const rr=()=>{sd=Math.imul(sd,48271)%2147483647;if(sd<0)sd+=2147483647;return sd/2147483647;};for(let i=0;i<NE;i++){const z=2*rr()-1,a=6.2832*rr(),c=Math.sqrt(1-z*z),d=.70+.22*Math.sqrt(rr()),w=rr(),o=4*(4+i);air.at.iPos.set([d*c*Math.cos(a),d*z,d*c*Math.sin(a),-(.022+.030*w*w)],o);air.at.iCol.set([255,158+30*rr(),88+40*rr(),74+124*w*w],o);}}
 yield;
 const shells=(()=>{
 const m=FX.add(new THREE.ShaderMaterial({name:'egg-nest',side:THREE.BackSide,uniforms:FX.own(set,Object.assign({uVol:{value:EGGK.tex}},nest)),vertexShader:FX.code.shared+FX.code.vshared+`varying vec3 vD; void main() { vec3 p = position * 60.0 + fxEye(); vD = position; vec4 c = fxClip(p); gl_Position = vec4(c.xy, c.w * 0.99999, c.w); }`,
 fragmentShader:FX.code.shared+`precision highp sampler3D; varying vec3 vD; uniform sampler3D uVol; uniform vec3 uEyeN, uC0, uR0, uC1, uR1, uC2, uR2, uOnN; uniform vec4 uTilt;


vec3 shell(vec3 c, vec3 R, vec2 q, float thin, float k, vec3 sd, vec3 form) {
vec3 o = uEyeN - c, d = vD; o.xy = vec2(o.x * q.x + o.y * q.y, o.y * q.x - o.x * q.y); d.xy = vec2(d.x * q.x + d.y * q.y, d.y * q.x - d.x * q.y); o /= R; d /= R;
float A = dot(d, d), b = dot(o, d); vec3 e = o - d * min(b / A, 0.0); { float l = length(e); e /= max(l, 1.0); } vec4 w0 = textureLod(uVol, normalize(e) * 0.115 + sd, 0.0), w1 = textureLod(uVol, normalize(e) * 0.31 + sd.yzx, 0.0);
float g = 1.0 + form.x * (0.6 - e.x * e.x) * e.y + form.y * e.y + form.z * ((w0.b - 0.5) * 1.5 + (w1.b - 0.5) * 0.5); o /= g; d /= g; A /= g * g; b /= g * g;
float m2 = dot(o, o) - b * b / A; vec3 lit = normalize(vec3(-0.50, 0.72, -0.30)); float li = 0.5 + 0.5 * dot(normalize(e * R), lit); li = 0.10 + 1.15 * li * li; vec3 s = vec3(0.0);
if (m2 > 1.0) { if (b > 0.0) return s; float x = (sqrt(m2) - 1.0) / thin; return vec3(exp(-x * x * 14.0) * 0.55, exp(-x * 2.0) * 0.45, 0.0) * (li * smoothstep(0.02, 0.30, -b / A * 0.05)); }
float h = sqrt((1.0 - m2) / A), dl = 1.0 / length(d * R); for (int i = 0; i < 2; i++) { float t = -b / A + (i == 0 ? -h : h); if (t < 0.0) continue; vec3 p = o + d * t, n = normalize(p / R); vec4 w = textureLod(uVol, p * k * 0.45 + sd, 0.0), v = textureLod(uVol, p * k + sd.zxy + 0.16 * (w.rgb - 0.5), 0.0), u = textureLod(uVol, p * k * 2.3 + sd.yxz + 0.10 * (w.rgb - 0.5), 0.0);
float f = 1.0 - abs(dot(n, d * R)) * dl, f2 = f * f, near = smoothstep(0.02, 0.30, t * dl * 0.05), ve = max(smoothstep(0.62, 0.98, v.a), 0.55 * smoothstep(0.66, 0.98, u.a)) * (0.16 + 0.84 * f) * smoothstep(0.36, 0.62, w.b); s += vec3(f2 * f2 * f2 * 0.55, (f2 * 0.62 + 0.05) * (0.55 + 0.9 * w.b), ve) * (li * near * (i == 0 ? 1.0 : 0.75)); }
return s; }
void main() {
vec3 c = vec3(0.0), s;
if (uOnN.x > 0.0) { s = shell(uC0, uR0, uTilt.xy, 0.12, 0.34, vec3(0.13, 0.41, 0.72), vec3(0.17, 0.0, 0.17)); c += uOnN.x * (vec3(1.0, 0.40, 0.26) * (s.x * 0.62) + vec3(0.60, 0.085, 0.075) * (s.y * 0.80) + vec3(0.95, 0.15, 0.10) * (s.z * 0.62)); }
if (uOnN.y > 0.0) { s = shell(uC1, uR1, uTilt.xy, 0.09, 0.26, vec3(0.57, 0.21, 0.32), vec3(0.0, 0.05, 0.12)); c += uOnN.y * (vec3(1.0, 0.72, 0.54) * (s.x * 0.34) + vec3(0.40, 0.21, 0.17) * (s.y * 0.40) + vec3(0.72, 0.30, 0.22) * (s.z * 0.16)); }
if (uOnN.z > 0.0) { s = shell(uC2, uR2, uTilt.zw, 0.18, 0.30, vec3(0.83, 0.61, 0.17), vec3(0.0, 0.13, 0.14)); c += uOnN.z * (vec3(0.92, 0.30, 0.20) * (s.x * 0.36) + vec3(0.42, 0.062, 0.066) * (s.y * 0.72) + vec3(0.72, 0.095, 0.080) * (s.z * 0.46)); }
vec3 o = fxFin(c * (uA * uGain.w)); gl_FragColor = vec4(o, uAR * 0.6 * max(o.r, max(o.g, o.b))); }`}));m.toneMapped=false;m.uniforms.uEyeN={value:new THREE.Vector3()};set.mats.push(m);
 m.vertexShader=m.vertexShader.replace('varying vec3 vD;','varying vec3 vD; varying vec3 vE;').replace('vD = position;','vD = position; vE = fxEye();');m.fragmentShader=m.fragmentShader.replace('varying vec3 vD;','varying vec3 vD, vE;').replace('uniform vec3 uEyeN, uC0','\n#define uEyeN vE\nuniform vec3 uC0');delete m.uniforms.uEyeN;
 const e=new THREE.Mesh(new THREE.IcosahedronGeometry(1,2),m);e.frustumCulled=false;e.renderOrder=19;e.visible=false;set.group.add(e);return e;})();
 yield;
 const SH=[[-.85,.16,-.50,3.15,2.10,1.90],[-.35,.10,-.6,5.3,3.75,4.4],[.1,-.35,-.4,8.2,5.7,7.2]],OV=[.06,.0,.0,.95,.57,.47],seated=()=>(typeof XR!=='undefined'&&XR.on)||(typeof GL!=='undefined'&&!!GL.seat);
 const END=[-6.38,5.31,10.95],F0=[0,0,0],O0=[0,0,0];let og;
 const scar=()=>{if(og===undefined&&typeof GL!=='undefined'&&GL.sets)og=[GL.sets.organ,GL.sets.mark].find(q=>q&&(q.anchors.one||q===GL.sets.mark))||null;const a=og&&(og.anchors.one||og.anchors.scar),p=typeof a==='function'?a():a;return p||F0;};
 const MOOD={top:'#080a12',low:'#060506',pool:'#10131f',size:.9,up:.2},LEAN={top:'#040a12',low:'#060502',pool:'#000916',size:.95,up:.35},LASTM=Array.from({length:13},(_,i)=>{const o={size:lerp(MOOD.size,LEAN.size,i/12),up:lerp(MOOD.up,LEAN.up,i/12)};for(const k of['top','low','pool'])o[k]='#'+[1,3,5].map(j=>Math.round(lerp(parseInt(MOOD[k].slice(j,j+2),16),parseInt(LEAN[k].slice(j,j+2),16),i/12)).toString(16).padStart(2,'0')).join('');return o;});
 const E=OVARY3D_DATA.place.egg,q=new THREE.Quaternion(),ax=new THREE.Vector3(.2,1,.1).normalize(),L1=new THREE.Vector3(...M.lit),L0=new THREE.Vector3(-.20,.26,-.95).normalize(),L=new THREE.Vector3();
 const XRL={at:[0,0,0],big:1,most:1,last:true},homeOf=q=>{const a=GL.sets.organ.xr,b=OVARY3D_DATA.place.xr;for(let i=0;i<3;i++)XRL.at[i]=lerp(a.at[i],b.at[i],q);XRL.big=lerp(a.big,b.big,q);XRL.most=lerp(a.most,b.most,q);return XRL;};
 return Object.assign(set,{mood:MOOD,params:{egg_near:1,egg_cloud:1,egg_far:0,egg_nest:0,egg_last:0},
 update(S,t){
 const f=st(0,1,S.egg_far),nr=Math.max(clamp(S.egg_near,0,1),.72*FX.u.uAR.value),la=S.egg_last>.5,tm=t,sk=la&&seated()?1-f:0,s=lerp(1,.75,sk)*Math.pow(.012,f)*(1+.005*Math.sin(tm*.7));set.xr=la&&GL.sets.organ?homeOf(st(.98,.60,S.egg_far)):undefined;G.scale.setScalar(s);
 const A=la?scar():E,B=la?END:O0,fp=la?lerp(f,S.egg_far,.75):f;const f0=la? .42:.72,f1=la? .56:.90;uBall.value=set.uA.value*(1-st(f0,f1,f));cells.visible=silk.visible=S.egg_cloud>.003&&f<(la? .60:.85);ball.visible=f<f1;ball.material.depthWrite=uBall.value>.98;const li=la?st(1,.95,f)*f:0;G.position.set(lerp(B[0],A[0],fp)-.30*sk,lerp(B[1],A[1],fp)+.34*li+.30*sk,lerp(B[2],A[2],fp)+(la? .13*f:0)+.22*li);set.mood=la?LASTM[Math.round(12*st(1,.2,f))]:MOOD;
 uCloud.value=S.egg_cloud;uFar.value=S.egg_last>.5?0:st(.64,.84,f);uBud.value=S.egg_last>.5?st(.18,.60,f):0;
 const w=st(0,1,nr);const nn=st(.4,2.6,S.egg_nest)*(1-f);L.copy(L0).lerp(L1,w).normalize();U.uLit.value.set(L.x,L.y,L.z,lerp(1.05,1.35,w)*(1+.9*nn));uLit.value.set(L.x,L.y,L.z,lerp(1.0,2.35,w)*(1+.5*nn));U.uDense.value=lerp(9,1,w);U.uSheen.value=w;U.uSolid.value=CU.uSolid.value=w;CU.uCell.value.z=lerp(9,.86,w);CU.uCell.value.w=w;
 U.uHeart.value=la?(.21+.05*Math.sin(t*.85))*st(.62,.30,f)+2.6*st(.04,.44,f):0;U.uFront.value.set(.026*w,.025*w,.040*w);CU.uFront.value.set(.046*w,.036*w,.040*w);
 q.setFromAxisAngle(ax,.35*Math.sin(tm*.045));U.uTurn.value.set(q.x,q.y,q.z,q.w);
 const h=air.at,g=lerp(.55,1,w)*(1-st(.3,.9,f)),k=Math.pow(s,.7);for(let i=0;i<2;i++){const a=AIR[i],o=4*i;h.iPos[o]=G.position.x+a[0]*s;h.iPos[o+1]=G.position.y+a[1]*s;h.iPos[o+2]=G.position.z+a[2]*s;h.iPos[o+3]=a[3]*k;h.iCol[o+3]=a[7]*g;}
 h.iPos[8]=G.position.x;h.iPos[9]=G.position.y;h.iPos[10]=G.position.z;h.iPos[11]=f>.45?lerp(.10,.034,st(.6,1,f)):nn>.01?1.5:0;h.iCol[11]=f>.45?255*st(.55,.86,f):26*nn;h.iPos[12]=h.iPos[8];h.iPos[13]=h.iPos[9];h.iPos[14]=h.iPos[10];h.iPos[15]=f>.45?lerp(.6,.34,st(.4,1,f)):nn>.01?3.4:0;h.iCol[15]=f>.45?9*st(.45,.95,f):14*nn;
 const c=h.iCol;nest.uStar.value=la?1:0;c[9]=la?170:226;c[10]=la?90:176;c[13]=la?138:196;c[14]=la?66:120;
 if(la){const m=st(.10,.46,f),p=scar(),k3=lerp(1.05,.42,st(.3,1,f));
 h.iPos[11]=lerp(2.5,.30,st(.36,1,f));c[11]=255*Math.max(m,(.13+.025*Math.sin(t*.85))*st(.62,.30,f));h.iPos[12]=p[0]-.02;h.iPos[13]=p[1]+.03;h.iPos[14]=p[2]+.22;h.iPos[15]=k3;c[15]=lerp(255,150,st(0,.5,f))*st(1,.5,f);const lit=1-.70*FX.u.uAR.value;c[11]*=lit;c[15]*=lit;}
 const ne=clamp(S.egg_nest,0,3),wide=seated()?2.1:1;shells.visible=ne>.002&&f<.985;nest.uOnN.value.set(st(0,1,ne)*(1-st(.84,1,f)),st(1,2,ne)*(1-st(.05,.50,f)),st(2,3,ne)*(1-st(.02,.36,f))*(wide>1?1.9:1));if(la){nest.uOnN.value.x=.9*st(.42,.05,f);nest.uC0.value.copy(G.position);nest.uR0.value.set(2.6,1.9,seated()?1.2:2.0);}
 if(shells.visible){const br=1+.010*Math.sin(t*.5),g1=st(0,1,f),k0=Math.exp(lerp(0,Math.log(OV[3]/SH[0][3]),g1)),a=lerp(.30,.10,g1);nest.uTilt.value.set(Math.cos(a),Math.sin(a),1,0);
 nest.uC0.value.set(lerp(SH[0][0]*k0+E[0]*f,OV[0],g1),lerp(SH[0][1]*k0+E[1]*f,OV[1],g1),lerp(SH[0][2]*k0+E[2]*f,OV[2],g1));nest.uR0.value.set(k0*SH[0][3],lerp(SH[0][4]*k0,OV[4],g1),lerp(SH[0][5]*k0,OV[5],g1)).multiplyScalar(br);
 const k1=1+1.1*g1,k2=(1+1.6*g1)*wide;nest.uC1.value.set(SH[1][0],SH[1][1],SH[1][2]);nest.uR1.value.set(SH[1][3],SH[1][4],SH[1][5]).multiplyScalar(k1*(wide>1?1.15:1)*(1+.008*Math.sin(t*.37+1)));nest.uC2.value.set(SH[2][0],SH[2][1],SH[2][2]);nest.uR2.value.set(SH[2][3],SH[2][4],SH[2][5]).multiplyScalar(k2*(1+.007*Math.sin(t*.29+2)));}
 shells.material.depthTest=air.material.depthTest=la||f<.62;
 air.sent();
 },
 anchors:{cell:[0,0,.50],zona:[.50,.36,.20],polar:[.27,.39,.26],corona:[.80,-.50,.20],light:E,center:[0,0,0]},labels:[],
 cam:{default:[-18,9,4.4,0,0,0],all:[-18,9,5.5,0,0,0],small:[-30,6,7.0,0,0,0],end:[-4,8,6.3,END[0],END[1],END[2]],near:[-12,10,2.6,0,0,0],nest:[-14,7,16,-.2,0,0],far:(OVARY3D_DATA.place.view||{}).whole||[-14,8,5.0,.12,.12,0]},
 controls:[],explore:()=>({egg_near:1,egg_cloud:1,egg_far:0,egg_nest:0,egg_last:0}),api:()=>({cells:n})});
});
SETS.egg.prep=ms=>EGGK.prep(ms)&&MODELS.prep('egg',ms);
SETS.room=calmParts(function*(K){
 const{THREE,clamp,lerp}=K,PL=OVARY3D_DATA.place.ripe,st=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);},set=K.newSet('room'),M=MODELS.meta('room'),f=FX.of(set),v3=a=>({value:new THREE.Vector3(...a)}),v1=x=>({value:x}),V=(...a)=>new THREE.Vector3(...a);
 const KO=PL[3]/M.RO,AT=[0,1,2].map(i=>PL[i]-M.C[i]*KO),view=([az,el,d,x,y,z])=>[az,el,d*KO,AT[0]+x*KO,AT[1]+y*KO,AT[2]+z*KO];
 const FR=MODELS.meta('organplace').fringe,W3=V(...M.T).addScaledVector(V(...M.X1),M.mid[0]).addScaledVector(V(...M.Y1),M.mid[1]),PSI=Math.atan2(FR.e[0]-PL[0],FR.e[2]-PL[2])-Math.atan2(W3.x-M.C[0],W3.z-M.C[2]),CP=Math.cos(PSI),SP=Math.sin(PSI);
 const tu=(x,y,z)=>[PL[0]+KO*((x-M.C[0])*CP+(z-M.C[2])*SP),PL[1]+KO*(y-M.C[1]),PL[2]+KO*((z-M.C[2])*CP-(x-M.C[0])*SP)],bv=a=>V(a[0]*CP-a[2]*SP,a[1],a[0]*SP+a[2]*CP),bk=a=>bv([a[0]-PL[0],a[1]-PL[1],a[2]-PL[2]]).multiplyScalar(1/KO).add(V(...M.C));
 const view2=([az,el,d,x,y,z])=>[az+PSI*180/Math.PI,el,d*KO,...tu(x,y,z)];
 f.fog(1e4,0);
 const O=V(...M.T),U0=V(...M.u0),G=V(...M.glow),BK=V(...M.back);
 const Q={uG:{value:BK.clone().normalize()},uO:{value:O},uU0:{value:U0},uIn:v1(1),uLit1:v1(1),uThin:v1(0),uTear:v1(0),uOpen:v1(0),uTile:{value:SETS.room.tile},uTree:{value:SETS.room.tree},
 uX1:v3(M.X1),uY1:v3(M.Y1),uC:v3(M.C),uPole:v3(M.POLE),uQ1:v3(M.Q1),uQ2:v3(M.Q2),uOut:v1(0),uSmall:v1(0),uGo:v1(0),uShow:v1(1),uPx:{get value(){return K.U.uPx.value*KO;}},uEgg:{value:V(...M.egg)},uLamp:v1(1),
 uSh0:{value:new THREE.Vector4(0,0,0,.34)},uSd0:v3([0,1,0]),uSh1:{value:new THREE.Vector4(0,0,0,.22)},uSd1:v3([0,1,0])};
 const mine=e=>{for(const m of[].concat(e.material,e.userData.alt||[]))m.uniforms.uPx=Q.uPx;return e;};
 const IN_HOLE=`
uniform vec3 uO, uU0, uC, uPole, uQ1, uQ2; uniform float uThin, uTear, uOpen;

float opened(vec3 P, vec3 N) { vec3 q = P - uO; float d2 = dot(q, q); vec3 l = q / sqrt(d2 + 1e-4); return clamp(-dot(N, l) * 0.7 + 0.3, 0.0, 1.0) * clamp(0.25 - dot(l, uU0), 0.0, 1.0) * 1.1 / (0.35 + d2) * uOpen; }
`;
 const SHAFT=`
#define HALL 3.1, 3.0, 3.35
uniform vec4 uSh0, uSh1; uniform vec3 uSd0, uSd1;
float fxErf(float x) { x = clamp(x, -2.6, 2.6); return tanh(1.2 * x + 0.12 * x * x * x); }
float shaft(vec3 o, vec3 d, float t, vec4 c, vec3 ax) { vec3 w = o - c.xyz, a = w - ax * dot(w, ax), b = d - ax * dot(d, ax); float A = max(dot(b, b), 1e-4), k = dot(a, b), s = c.w, r = sqrt(A) * s; return exp(-max(dot(a, a) - k * k / A, 0.0) / (s * s)) * 0.8862 * s / sqrt(A) * (fxErf((t * A + k) / r) - fxErf(k / r)); }

uniform vec3 uG, uEgg, uO, uU0, uC; uniform float uLamp, uIn;
vec4 fluid(vec3 eye, vec3 P) { vec3 d = P - eye; float t = length(d); d /= max(t, 1e-3); { float i = -dot(eye - uO, uU0), o = -dot(P - uO, uU0); vec3 ax = vec3(HALL), e = (eye - uC) / ax, f = d / ax; float A = dot(f, f), B = dot(e, f), D = B * B - A * (dot(e, e) - 1.0), t0 = D > 0.0 ? max((-B - sqrt(D)) / A, 0.0) : 0.0; t = max(t - t0, 0.0) * (max(i, 0.0) + max(o, 0.0)) / (abs(i) + abs(o) + 1e-3); eye += d * t0; }
float a = 1.0 - exp(-0.066 * max(t - 0.8, 0.0)), g = 0.5 + 0.5 * dot(d, uG); g *= g;
vec3 c = mix(vec3(0.34, 0.110, 0.055), vec3(0.80, 0.33, 0.115), smoothstep(0.02, 0.80, g)) * a; for (int i = 0; i < 2; i++) c += vec3(1.0, 0.50, 0.19) * ((i == 0 ? 0.050 : 0.035) * shaft(eye, d, t, i == 0 ? uSh0 : uSh1, i == 0 ? uSd0 : uSd1));
{ vec3 e = uEgg - eye; float k = clamp(dot(e, d), 0.0, t), m = length(e - d * k); c += vec3(1.0, 0.62, 0.28) * (uLamp * 0.013 / (0.08 + m * m * 3.0) * smoothstep(0.0, 0.8, k)); }
return vec4(c * uIn, a); }
`;
 const VW=`
attribute vec2 aN; attribute vec4 aCol, aBake, aX, aL; uniform vec3 uBox0, uBox1;
#ifdef ROOF
attribute vec3 aD; attribute vec4 aDn, aOr; varying vec3 vN0;
#endif
varying vec3 vP, vN, vR, vE, vTr, vDd, vV; varying vec3 vM; varying vec4 vL, vH; varying float vEdge;
${IN_HOLE}${SHAFT.replace('uEgg, uO, uU0, uC;','uEgg;')}
void main() {
vec3 p = uBox0 + position * uBox1, n = fxOct(aN); float edge = 0.0;
vR = p;
#ifdef ROOF
vN0 = n; float o1 = clamp((uTear * 1.55 - aOr.x * 0.55), 0.0, 1.0); o1 = o1 * o1 * (3.0 - 2.0 * o1); p += aD * (2.0 * o1); n = normalize(mix(n, aDn.xyz, o1)); edge = aOr.y;
#endif
vN = n; vP = p;
vec3 eye = fxEye(); vV = eye - p; float dist = length(vV);
vE = aCol.rgb * aCol.rgb * TOP; vTr = aBake.rgb * aBake.rgb * TOP; vM.y = aCol.a; vM.z = aX.y; vEdge = edge;
vDd = fxOct(aL.xy * 2.0 - 1.0) * aL.z; vL = vec4(0.0, opened(p, n) + aX.w * aX.w * 0.5 * uOpen, aX.z * aX.z * 12.0 * uLamp, 0.0);
vH = fluid(eye, p);
{ vec3 e = eye - uC; float l = length(e); e /= l; p += e * (4.0 * step(2.6, l) * step(dot(e, uU0), 0.4) * smoothstep(0.62, 0.72, dot(normalize(p - uC), e))); }
gl_Position = fxClip(p);
}`;
 const FW=`
#ifdef ROOF
varying vec3 vN0;
#endif
varying vec3 vP, vN, vR, vE, vTr, vDd, vV; varying vec3 vM; varying vec4 vL, vH; varying float vEdge; uniform sampler2D uTile; uniform samplerCube uTree; uniform float uSmall, uLamp, uIn, uShow, uLit1;
${IN_HOLE}
uniform vec3 uRose, uEgg, uX1, uY1;
const float SIDE = 1.0 / 2.2;

void laid(vec4 q, out vec3 t, out vec3 b) { t = q.xzy; vec3 a = q.x > 0.5 ? vec3(0.0, 0.5257311, 0.8506508 * q.w) : q.y > 0.5 ? vec3(0.5257311, 0.8506508 * q.w, 0.0) : vec3(0.8506508 * q.w, 0.0, 0.5257311); b = cross(a, t); }
vec2 on6(vec3 p, vec3 t, vec3 b, vec4 q) { return vec2(dot(p, t), dot(p, b)) * SIDE + q.xy * vec2(0.37, 0.61) + q.w * 0.19; }
void main() {
vec3 V = normalize(vV), n = normalize(vN);
#ifdef ROOF
if (!gl_FrontFacing) n = -n;
#endif


vec3 n0 = n;
#ifdef ROOF
n0 = normalize(vN0);
#endif
vec3 A = n0.yxz + 1.6180340 * n0.zyx, D6 = n0.yxz - 1.6180340 * n0.zyx, aA = abs(A), aD = abs(D6); vec3 m3 = max(aA, aD); float w1 = max(m3.x, max(m3.y, m3.z)); vec4 q1 = vec4(0.0), q2 = q1; float sg = 1.0;
if (m3.x == w1) { sg = aA.x > aD.x ? 1.0 : -1.0; q1 = vec4(1.0, 0.0, 0.0, sg); } else if (m3.y == w1) { sg = aA.y > aD.y ? 1.0 : -1.0; q1 = vec4(0.0, 1.0, 0.0, sg); } else { sg = aA.z > aD.z ? 1.0 : -1.0; q1 = vec4(0.0, 0.0, 1.0, sg); }
{ vec3 a1 = aA - q1.xyz * (sg > 0.0 ? 9.0 : 0.0), d1 = aD - q1.xyz * (sg > 0.0 ? 0.0 : 9.0), m = max(a1, d1); float w = max(m.x, max(m.y, m.z)), g; if (m.x == w) { g = a1.x > d1.x ? 1.0 : -1.0; q2 = vec4(1.0, 0.0, 0.0, g); } else if (m.y == w) { g = a1.y > d1.y ? 1.0 : -1.0; q2 = vec4(0.0, 1.0, 0.0, g); } else { g = a1.z > d1.z ? 1.0 : -1.0; q2 = vec4(0.0, 0.0, 1.0, g); } w1 = (w1 - w) * 2.6; }
float fz = uIn * smoothstep(0.085, 0.27, vH.a); vec3 px = dFdx(vR) * (1.0 + 2.6 * fz), py = dFdy(vR) * (1.0 + 2.6 * fz), ta, tb, ua, ub; laid(q1, ta, tb); vec4 a = textureGrad(uTile, on6(vR, ta, tb, q1), vec2(dot(px, ta), dot(px, tb)) * SIDE, vec2(dot(py, ta), dot(py, tb)) * SIDE); vec3 sl = ta * (a.r * 2.0 - 1.0) + tb * (a.g * 2.0 - 1.0);
if (w1 < 1.0) { laid(q2, ua, ub); vec4 b = textureGrad(uTile, on6(vR, ua, ub, q2), vec2(dot(px, ua), dot(px, ub)) * SIDE, vec2(dot(py, ua), dot(py, ub)) * SIDE); float k = clamp((a.b - b.b + w1) * 5.0 + 0.5, 0.0, 1.0); k = max(k, w1); sl = mix(ua * (b.r * 2.0 - 1.0) + ub * (b.g * 2.0 - 1.0), sl, k); a = mix(b, a, k); }
sl -= n * dot(sl, n); sl *= 1.0 - 0.45 * fz; float h = mix(a.b, 0.84, 0.50 * fz), nu = a.a;
float thin = vM.z * uThin, ao = vM.y; sl *= 1.0 - 0.45 * thin; vec3 N = normalize(sl + n * sqrt(max(1.0 - dot(sl, sl), 0.05))); float nv = clamp(dot(N, V), 0.0, 1.0), fv = max(dot(n, V), 0.0);

vec3 gap = pow(vec3(h), vec3(0.75, 1.30, 1.55));

float gone = smoothstep(0.05, 0.8, thin); vec3 k0 = vR - uO; vec2 kp = vec2(dot(k0, uX1), dot(k0, uY1)); vec3 q = vR - uC - sl * 0.016 - (uX1 * (0.30 * sign(kp.x + 0.02)) + uY1 * (0.45 * kp.y)) * gone; float iv = 1.0 / max(fv, 0.38); float v1 = textureCube(uTree, q - V * (0.26 * iv)).r, v2 = textureCube(uTree, q - V * (0.085 * iv)).g;
float lt = dot(vTr, vec3(0.40, 0.45, 0.15)), see = smoothstep(0.01, 0.20, lt), ve = 1.0 - (1.0 - smoothstep(0.02, 0.50, v1) * 0.92) * (1.0 - smoothstep(0.03, 0.42, v2) * 0.80); ve *= see * (1.0 - smoothstep(0.45, 0.95, thin));

float sh = 0.0; vec3 thr = vTr * uIn; { float o = max(thr.r - 1.7 * thr.g, 0.0); thr += o * vec3(-0.18, 0.06, 0.12); }
{
vec2 g = kp - vec2(0.30, -1.25) + 0.10 * V.xy; float a = atan(g.x, g.y), l = length(g), b = a * 11.0 + 0.9 * sin(l * 2.6 - uT * 0.42) + 0.5 * sin(a * 3.0 + uT * 0.23) + 0.6, w = 0.5 + 0.5 * sin(b), z = smoothstep(0.25, 0.80, thin) * smoothstep(0.25 + 0.2 * sin(b * 0.37), 0.85, w) * smoothstep(2.5, 1.9, l + 0.3 * sin(b * 0.5 + 1.0));
sh = z; thr = mix(thr, mix(vec3(1.05, 0.52, 0.24), vec3(0.20, 0.026, 0.030), z) * (0.55 + 0.45 * uIn), smoothstep(0.0, 0.75, thin)); } thr *= mix(vec3(1.0), vec3(0.34, 0.060, 0.060), ve);
float deep = smoothstep(0.50, 0.97, ao); thr *= (0.30 + 0.70 * deep) * (0.50 + 0.62 * nv) * (0.72 + 0.36 * nu) * mix(vec3(1.0), gap, 0.85);

vec3 e = vE * uIn * vec3(0.86, 0.80, 0.96) * max(1.0 + 1.7 * dot(N - n, vDd), 0.0); vec3 Lp = uEgg - vP; Lp = normalize(Lp); float lp = max(dot(N, Lp) + 0.25, 0.0) / max(dot(n, Lp) + 0.25, 0.30);
e += vec3(1.0, 0.72, 0.42) * (vL.z * lp * 0.32);
vec3 lo = normalize(uO - vP); e += uRose * (vL.y * 1.9 * max(dot(N, lo) + 0.2, 0.0) / max(dot(n, lo) + 0.2, 0.3));
vec3 skin = mix(vec3(0.80, 0.47, 0.34), vec3(0.98, 0.77, 0.58), nu) * mix(vec3(1.0), vec3(0.86, 0.62, 0.55), ve * 0.6);
vec3 c = skin * e * gap * (0.26 * ao * ao) * mix(vec3(1.0), vec3(0.30, 0.10, 0.10), sh) * (1.0 - 0.45 * smoothstep(0.0, 0.75, thin)) + thr * vec3(1.26, 1.20, 1.20);

{ float dl = length(vDd); vec3 D = vDd / max(dl, 1e-3), H1 = normalize(D + V), H2 = normalize(Lp + V), m = normalize(mix(N, n, 0.6)); float s1 = pow(max(dot(N, H1), 0.0), 90.0), s2 = pow(max(dot(N, H2), 0.0), 110.0), s3 = pow(max(dot(m, H1), 0.0), 14.0), u1 = 1.0 - nv, fr = 0.05 + 0.6 * u1 * u1 * u1 * u1;
c += (vE * uIn + 0.05) * (dl * (s1 * 1.5 * (1.0 - 0.85 * fz) * smoothstep(0.66, 0.80, nu) + s3 * 0.10) * h * h) + vec3(1.0, 0.78, 0.50) * (vL.z * s2 * 0.55 * h * h) + vE * uIn * (fr * 0.35 * h * ao); c += uRose * (pow(max(dot(N, normalize(lo + V)), 0.0), 70.0) * vL.y * 2.5 * (1.0 - 0.9 * fz) * h * h); }
#ifdef ROOF
{ float k = uTear * smoothstep(0.12, 0.60, vEdge + 0.25 * (h - 0.5)); c = mix(c, vec3(0.42, 0.060, 0.045) * (0.35 + 0.9 * h) + uRose * (0.10 * nv * nv * h), 0.85 * k * k); }
#endif
c = c * (1.0 - vH.a) + vH.rgb;

if (uSmall > 0.0) { float lam = max(dot(mix(n, N, 0.3), vec3(-0.576, 0.613, 0.540)), 0.0); vec3 old = (vec3(0.66, 0.31, 0.12) * (0.10 + 0.82 * lam) + vec3(0.24, 0.135, 0.085) * max(dot(n, vec3(0.92, 0.1, 0.38)), 0.0)) * ((0.66 + 0.34 * h) * (0.35 + 0.65 * ao)); c = mix(c, old, uSmall); }
c *= uGain.w;
float here = uShow;
if (uAR > 0.5) {
float m = max(uSmall, smoothstep(0.02, 0.62, dot(normalize(vP), vec3(0.062, 0.139, -0.988)))), on = here * smoothstep(0.0, 0.30, m * 1.35 - 0.46 + (h - 0.45) * 0.75 * (1.0 - m)); gl_FragColor = vec4(fxFin(c) * on, on); return; }
gl_FragColor = vec4(fxFin(c * uLit1), here);
}`;
 const W4={uRose:v3([1.0,.76,.60])};
 const fades=[],fade=m=>{m.toneMapped=false;m.blending=THREE.NoBlending;m.blendEquation=THREE.AddEquation;m.blendSrc=m.blendSrcAlpha=THREE.SrcAlphaFactor;m.blendDst=m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.OneFactor;set.mats.push(m);fades.push(m);return m;};
 const wallMat=(geo,roof)=>{const b=geo.userData.box,U=FX.own(set,Object.assign({uBox0:v3(b[0]),uBox1:v3(b[1])},Q,W4)),m=new THREE.ShaderMaterial({name:roof?'room-roof':'room-wall',defines:Object.assign({TOP:M.top.toFixed(3)},roof?{ROOF:1}:{}),uniforms:U,vertexShader:FX.code.shared+FX.code.vshared+VW,fragmentShader:FX.code.shared+FW});m.side=roof?THREE.DoubleSide:THREE.FrontSide;return fade(m);};
 yield;
 const twin=k=>{const g=MODELS.geo('room',k),q=new THREE.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(g.index);q.userData=g.userData;return q;},gw=twin('wall'),gr=twin('roof');
 const B4=(n,w,nor=true)=>new THREE.BufferAttribute(MODELS.arr('room',n),w,nor);gw.setAttribute('aX',B4('wx',4));gw.setAttribute('aL',B4('wd',4));gr.setAttribute('aX',B4('rx',4));gr.setAttribute('aL',B4('rdr',4));gr.setAttribute('aD',B4('rd',3));gr.setAttribute('aDn',B4('rn',4));gr.setAttribute('aOr',B4('ro',4));
 yield;
 const wall=new THREE.Mesh(gw,wallMat(gw)),roof=new THREE.Mesh(gr,wallMat(gr,true));for(const e of[wall,roof]){e.frustumCulled=false;e.renderOrder=41;set.group.add(e);}
 let fading=false;wall.onBeforeRender=q=>{if(fading)q.clearDepth();};
 yield;
 const E0=V(...M.egg),W1=E0.clone().add(V(-.20,.52,.42)),W2=W3.clone().addScaledVector(U0,-1.05).add(V(-.601,-.006,.073)),SO=.74,SE=.86,SM=SO+SE,MO=bk(FR.e),MA=bv(FR.ax),N4=W3.clone().addScaledVector(W3.clone().sub(W2),SE/SO),N5=MO.clone().addScaledVector(MA,1.75),N6=MO.clone().addScaledVector(MA,1.2);
 const way=(s,out)=>{if(s<=SO){const t=s/SO,u=1-t;return out.set(0,0,0).addScaledVector(E0,u*u*u).addScaledVector(W1,3*u*u*t).addScaledVector(W2,3*u*t*t).addScaledVector(W3,t*t*t);}const t=Math.min((s-SO)/SE,1),u=1-t;return out.set(0,0,0).addScaledVector(W3,u*u*u).addScaledVector(N4,3*u*u*t).addScaledVector(N5,3*u*t*t).addScaledVector(N6,t*t*t);};
 Object.assign(Q,{uE0:{value:E0},uW1:{value:W1},uW2:{value:W2},uW3:{value:W3},uW4:{value:N4},uW5:{value:N5},uW6:{value:N6},uSpin:{value:new THREE.Vector4(0,0,0,1)},uFlow:v1(0),uCut1:v3([0,0,0]),uCut2:v3([0,0,0])});
 const WAY=`uniform vec3 uE0, uW1, uW2, uW3, uW4, uW5, uW6, uO, uU0; uniform vec4 uSpin; uniform float uOut, uFlow, uOpen;
vec3 way(float s) { bool on = s > ${SO}; float t = on ? min((s - ${SO}) / ${SE}, 1.0) : s / ${SO}, u = 1.0 - t; return (on ? uW3 : uE0) * (u * u * u) + (on ? uW4 : uW1) * (3.0 * u * u * t) + (on ? uW5 : uW2) * (3.0 * u * t * t) + (on ? uW6 : uW3) * (t * t * t); }
`,PULL=`float parted(float fo) { return smoothstep(0.50, 0.92, uOut) * (1.0 - smoothstep(0.34, 0.52, fo)); }

vec3 pulled(vec3 P, float fo) {
vec3 r = P - uE0; float s = max(uOut - (1.0 - fo) * 0.26, 0.0) * smoothstep(0.05, 0.85, fo); s *= 1.0 - 0.62 * parted(fo); s += (uOut - s) * 0.55 * smoothstep(0.50, 0.92, uOut) * smoothstep(0.36, 0.60, fo); vec3 T = vec3(1e-5); for (int i = 0; i < 2; i++) T += way(max(s + (i == 0 ? 0.02 : -0.02), 0.0)) * (i == 0 ? 1.0 : -1.0); T = normalize(T); float back = max(-dot(r, T), 0.0), mv = smoothstep(0.0, 0.22, s);
s = max(s - mv * back * 0.22 * fo * fo, 0.0); vec4 q = uSpin; q.xyz *= fo; q = normalize(q); vec3 r1 = fxTurn(q, r), a1 = T * dot(r1, T); r1 = mix(r1, a1 * 1.3 + (r1 - a1) * mix(0.45, 1.0 + 0.30 * smoothstep(0.55, 1.1, uOut), fo), mv);
{ float b = fo * (1.0 - fo) * 4.0 * mv, a = P.x * 23.0 + P.z * 17.0; vec3 w = cross(T, vec3(0.2, 0.3, 1.0)); r1 += (w * sin(fo * 5.0 + 0.35 * a + uT * 0.33) + cross(T, w) * cos(fo * 6.3 + 0.27 * a - uT * 0.27)) * (0.050 * b); }
return way(s) + r1 + 0.012 * sin(uT * vec3(0.31, 0.37, 0.29) + P.zxy * 9.0) * (0.4 + length(r) * 3.0) * smoothstep(0.02, 0.4, fo);
}
`;
 yield;
 const go=new THREE.Group();set.group.add(go);const ball=EGGK.ball(set,{order:44}),U=ball.material.uniforms,ES=M.es;const uB=U.uA={value:1};ball.scale.setScalar(ES);go.add(ball);go.position.set(...M.egg);
 {const l=V(...M.glow);U.uLit.value.set(l.x,l.y,l.z,1.9);}U.uLitC.value.set(1,.78,.50);U.uFront.value.set(.24,.155,.085);U.uDense.value=.72;U.uBody.value.set(.62,.66,.42).normalize();U.uSheen.value=.14;U.uWarm.value.set(1.62,1.24,.92);U.uShell.value=.36;
 const uLit2={value:U.uLit.value.clone()},cells=mine(EGGK.cells(set,M.n,{uniforms:Object.assign({},Q,{uA:v1(1),uTo:Q.uEgg,uLit:uLit2,uLitC:U.uLitC,uFront:v3([.17,.105,.060])}),head:'uniform float uShow, uSmall, uGo;\n#ifdef attribute\n'+WAY+PULL+SHAFT.replace('uEgg, uO, uU0, uC;','uEgg, uC;')+'\n#endif\nvarying float vBaked; varying vec3 vAt; uniform vec3 uTo;\n',last:`{ vec4 h = fluid(eye, P); vBk = h.rgb / max(h.a, 1e-4); vOn = 1.0 - h.a; }`,move:`
vBaked = step(rb, 0.0); rb = abs(rb); vAt = P; if (vBaked < 0.5) { vec3 g = P - uEgg; S.y += 0.45 * uLamp * (1.0 - uOpen) / (1.0 + 24.0 * dot(g, g)); } { vec3 e = fxSeat(), q = e - uC; float lq = length(q), w = length(e - P); ra *= smoothstep(0.45, 0.95, w); if (S.w > 0.002 && S.w < 0.006 || vBaked > 0.5) ra *= 1.0 - smoothstep(2.3, 2.6, lq) * smoothstep(0.35, 0.55, dot(P - uC, q) / (lq * length(P - uC))); } { float ap = S.w > 0.01 && vBaked < 0.5 ? smoothstep(0.0, 0.2, uShow) : smoothstep(0.55, 1.0, uShow); if (vBaked > 0.5) { ap *= 1.0 - smoothstep(0.1, 0.8, uSmall); if (uAR > 0.5) ap *= smoothstep(0.10, 0.45, dot(normalize(P), vec3(0.062, 0.139, -0.988))); } ra *= ap; rb *= ap; if (uGo > 0.5 && S.w < 0.5) { ra = 0.0; rb = 0.0; } }
if (S.w > 0.006 && S.w < 0.01) { float a = S.x * 39.0; P += vec3(sin(uT * 0.061 + a), 0.8 * sin(uT * 0.047 + a * 2.3), cos(uT * 0.053 + a * 1.7)) * 0.09; ax = normalize(ax + 0.6 * vec3(sin(uT * 0.09 + a), cos(uT * 0.11 + a), sin(uT * 0.07 - a))); }
{ float fo = S.w; if (fo > 0.01) { vec3 P1, d1, f1; for (int i = 0; i < uThree; i++) { vec3 h = pulled(P + ax * (i == 1 ? 0.01 : 0.0), i == 2 ? min(fo + 0.03, 1.0) : fo); if (i == 0) P1 = h; else if (i == 1) d1 = h - P1; else f1 = h - P1; } float mv = smoothstep(0.0, 0.10, uOut) * (1.0 - smoothstep(0.75, 1.0, fo)); ax = normalize(mix(normalize(d1), normalize(f1 + 1e-5), mv)); rb *= 1.0 + 0.5 * mv; P = P1; { vec3 e = fxSeat(), c = way(uOut), d = c - e, v = P - e; float l = length(d); d /= l; float al = dot(v, d), of = length(v - d * al), k = smoothstep(0.0, 0.05, l - al) * (1.0 - smoothstep(0.10, 0.20, of)) * smoothstep(0.35, 0.7, uOut); ra *= 1.0 - k; rb *= 1.0 - k; }    { float w = smoothstep(0.42, 0.80, length(fxSeat() - P)); ra *= w; rb *= w; } S.y = mix(S.y, mix(0.34, 0.62, smoothstep(0.60, 0.95, fo)), 0.6 * uOpen * smoothstep(0.0, 0.1, uOut)); col = mix(col, vec3(1.0, 0.74, 0.46), 0.6 * smoothstep(0.15, 0.55, uOut) * smoothstep(0.60, 0.95, fo)); } else if (fo < 0.002) { if (vBaked < 0.5) S.y = max(S.y, 0.42 * uOpen); if (vBaked < 0.5) col = mix(col, vec3(0.74, 0.46, 0.25), 0.55 * uOpen); } }`,dense:.58,shine:.07,body:`
if (vBaked > 0.5) {
float e = 0.5 + 0.5 * dot(n, normalize(uTo - vAt)); c = vCol * (vS.y * vS.y * 4.4) * ((0.56 + 0.40 * nv + 0.40 * e * e) * (0.55 + 0.45 * vS.z) * (0.80 + 0.45 * g.r) * (1.0 - 0.14 * nu)); c += vec3(1.0, 0.72, 0.42) * (vS.y * (0.10 * rim * e + 0.5 * pow(max(dot(n, normalize(normalize(uTo - vAt) + V)), 0.0), 60.0)));
} else {
c = c * (0.58 + 0.62 * side) + vCol * uLitC * (vS.y * (0.05 + 0.20 * nv) * (0.35 + 0.65 * side)); c *= mix(vec3(1.50, 1.02, 0.76), vec3(1.46, 1.16, 0.98), side);
}
if (uSmall > 0.0) c = mix(c, vec3(0.60, 0.36, 0.17) * (0.10 + 0.75 * max(dot(n, vec3(-0.576, 0.613, 0.540)), 0.0) + 0.12 * nv), uSmall);`}));{const p=MODELS.arr('room','cp'),q=MODELS.arr('room','ca'),P=cells.at.iP,A=cells.at.iQ;for(let i=0;i<p.length;i++){const w=i%4===3;P[i]=p[i]*(w?M.sw:M.sp);A[i]=q[i]*(w?M.sw:1/32767);}}cells.at.iS.set(MODELS.arr('room','cs'));cells.at.iC.set(MODELS.arr('room','cc'));set.group.add(cells);
 yield;
 {const sn=MODELS.arr('room','sn'),sp=MODELS.arr('room','sp'),L=[];for(let i=0,o=0;i<sn.length;i++){const pts=[];for(let k=0;k<sn[i];k++,o+=3)pts.push([sp[o]*M.sp,sp[o+1]*M.sp,sp[o+2]*M.sp]);L.push({pts,w:.0022,light:.5+.5*((i*37%100)/100),col:'#ffd9a8'});}
 {let sd=11;const r=()=>{sd=Math.imul(sd,48271)%2147483647;if(sd<0)sd+=2147483647;return sd/2147483647;},CC=V(...M.C);
 for(let i=0;i<18;i++){let p,d=V(r()-.5,r()-.5,r()-.5).normalize(),b=V(r()-.5,r()-.5,r()-.5),pts=[];do p=V(4.6*(r()-.5)+M.C[0]*.6,4.2*(r()-.5)+M.C[1]*.5,4.8*(r()-.5)+M.C[2]);while(p.length()<1.5);
 for(let k=0;k<22;k++){pts.push([p.x,p.y,p.z]);b.x+=.5*(r()-.5);b.y+=.5*(r()-.5);b.z+=.5*(r()-.5);d.addScaledVector(b,.16).normalize();const l=p.length();if(l<1.5)d.addScaledVector(p,.35/l).normalize();if(Math.hypot((p.x-M.C[0])/3.1,(p.y-M.C[1])/3,(p.z-M.C[2])/3.35)>.78)d.addScaledVector(p.clone().sub(CC),-.12).normalize();p.addScaledVector(d,.075);}L.push({pts,w:.0016,light:.22+.30*r(),col:'#ffdcae',free:1});}}
 const silk=mine(FX.threads(set,L,{light:.30,minPx:.55,maxPx:1.7,order:45,depth:false,uniforms:Q,head:'#ifdef attribute\nuniform float uShow, uGo;\n'+WAY+PULL+'#endif\n',move:`if (iAux.w > 0.5) { A += 0.07 * sin(uT * 0.11 + A * 1.3 + 2.0); B += 0.07 * sin(uT * 0.11 + B * 1.3 + 2.0); light *= smoothstep(0.5, 1.0, uShow) * (1.0 - uGo) * smoothstep(0.7, 1.3, length(0.5 * (A + B) - fxSeat())); } else { float e = 0.02, a = s2.x, b = s2.y; vec3 a0, b0; for (int i = 0; i < uFour; i++) { bool j = i == 1 || i == 3; vec3 h = pulled((j ? B : A) + (i < 2 ? vec3(0.0) : j ? Tb * e : Ta * e), j ? b : a); if (i == 0) a0 = h; else if (i == 1) b0 = h; else if (i == 2) Ta = h - a0; else Tb = h - b0; } A = a0; B = b0; if (uOut > 0.001) { Ta = mix(Ta, normalize(B - A) * e, 0.7); Tb = mix(Tb, normalize(B - A) * e, 0.7); } light *= smoothstep(0.0, 0.10, a) * (0.35 + 0.65 * uOpen) * smoothstep(0.45, 1.7, length(0.5 * (A + B) - fxSeat())) * (1.0 - smoothstep(0.48, 0.74, uOut) * smoothstep(0.20, 0.36, a) * smoothstep(0.66, 0.46, a)); } if (light < 0.004) { A = vec3(0.0, -99.0, 0.0); B = A; }`}));set.group.add(silk);set.silk=silk;}
 yield;
 const motes=mine(FX.beads(set,560,{rough:.5,minPx:.7,glow:1.5,split:false,order:48,uniforms:Q,head:'#ifdef attribute\n'+WAY+'#endif\nuniform vec3 uX1, uY1, uCut1, uCut2, uC; uniform float uTear, uShow;',move:`
if (iCol.a < 0.01) {
float l = P.y, w = P.x, a = w < 0.5 ? 3.75 : 0.35, go = smoothstep(l * 0.8, l * 0.8 + 0.2, clamp(uTear * 1.7 - 0.45, 0.0, 1.0)) * (1.0 - smoothstep(0.55, 0.9, uOut));
vec3 rim = w < 0.5 ? uCut1 : uCut2, d = uU0 * (0.40 * l) - (uX1 * cos(a) + uY1 * sin(a)) * (0.10 * l + 0.34 * l * l); vec3 c = vec3(sin(l * 6.0 + uT * 0.21 + w * 2.0), sin(l * 5.0 - uT * 0.17 + 1.0), cos(l * 7.0 + uT * 0.13)) * (0.07 * l);
P = rim + d + c + (vec3(iAux.y, iAux.z, iAux.w) - 0.5) * (0.006 + 0.15 * l * l * l); r *= go * (1.0 - 0.7 * l); on = go > 0.01 ? 1.0 : 0.0; lit = 0.0;
} else { float a = iAux.y * 6.283, b = iAux.z, w = iAux.w; P += vec3(sin(uT * 0.05 + a), 0.8 * sin(uT * 0.037 + a * 2.3) , cos(uT * 0.043 + a * 1.7)) * (0.10 + 0.16 * b);
float s = clamp((uFlow - 0.55 * w) / 0.45, 0.0, 1.0); s = s * s * (3.0 - 2.0 * s); vec3 E = uW3 + uU0 * 0.5; P = mix(P, E + (P - E) * 0.10, s); P += cross(uU0, P - E) * (0.5 * s * (1.0 - s)); }
r *= smoothstep(0.55, 1.0, uShow) * smoothstep(0.42, 0.70, length(P - fxSeat()));`,last:'vBk = vec3(0.62, 0.27, 0.11);'}));
 {let sd=7;const r=()=>{sd=Math.imul(sd,48271)%2147483647;if(sd<0)sd+=2147483647;return sd/2147483647;};for(let i=0;i<430;i++){let x,y,z;do{x=6.2*(r()-.5);y=6*(r()-.5);z=6.7*(r()-.5);}while(Math.hypot(x/3.1,y/3,z/3.35)>.84||Math.hypot(x+M.C[0],y+M.C[1],z+M.C[2])<.85);const b=r();motes.at.iPos.set([x+M.C[0],y+M.C[1],z+M.C[2],.0013+.0022*b*b],4*i);motes.at.iCol.set([255,200+40*r(),120+50*r(),40+50*r()],4*i);motes.at.iAux.set([120,255*r(),255*r(),255*r()],4*i);}
 for(let i=0;i<130;i++){const k=430+i,w=i<84?0:1;motes.at.iPos.set([w,(i%84)/84+.01*r(),r(),.0050+.0022*r()],4*k);motes.at.iCol.set([214,38,28,0],4*k);motes.at.iAux.set([235,255*r(),255*r(),255*r()],4*k);}
 motes.sent();set.group.add(motes);}
 yield;
 const soft=(()=>{
 const L=[[-25,13,.95,.036],[-37,-15,1.25,.046],[31,15,1.10,.044],[47,-7,.85,.032],[20,-30,1.30,.048],[-11,35,1.20,.036],[72,22,1.20,.046],[-78,9,.80,.034],[112,-10,1.10,.046],[-122,16,.90,.040],[166,2,1.20,.048],[9,-62,1.10,.046],[62,-46,1.10,.040],[-52,-52,.95,.036],[4,66,1.20,.046]].map(([a,e,d,r])=>[d*Math.sin(a*Math.PI/180)*Math.cos(e*Math.PI/180),d*Math.sin(e*Math.PI/180),-d*Math.cos(a*Math.PI/180)*Math.cos(e*Math.PI/180),r]).concat([[.30,.60,1.0,.042],[1.33,.00,.95,.036],[.52,-.16,.72,.030],[1.22,.66,.60,.040],[.02,.16,1.10,.030]]),n=L.length;
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3]);g.instanceCount=n;g.setAttribute('iPos',new THREE.InstancedBufferAttribute(new Float32Array(L.flat()),4));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);
 const m=FX.over(new THREE.ShaderMaterial({name:'room-soft',uniforms:FX.own(set,Object.assign({},Q)),vertexShader:FX.code.shared+FX.code.vshared+`attribute vec4 iPos; uniform vec3 uG; uniform float uShow, uSmall; varying vec2 vQ; varying vec4 vS; varying vec2 vG;
void main() { float a = float(gl_InstanceID) * 2.4; vec3 P = iPos.xyz + 0.10 * vec3(sin(uT * 0.071 + a), 0.8 * sin(uT * 0.053 + a * 2.3), cos(uT * 0.061 + a * 1.7)), E = fxEye() - P; float d = length(E), near = 0.45 + 0.55 * smoothstep(2.2, 1.0, d), r = iPos.w * (0.25 + 1.15 * near) * smoothstep(0.35, 0.60, d); vec3 F = E / d, X = normalize(cross(vec3(0.0, 1.0, 0.0), F)), Y = cross(F, X);
float el = 1.0 + 0.22 * sin(a * 3.1), w = a + uT * 0.05; vec2 q = position.xy, k = vec2(q.x * el, q.y / el); k = vec2(k.x * cos(w) - k.y * sin(w), k.x * sin(w) + k.y * cos(w)); vQ = q; vec2 g = vec2(dot(uG, X), dot(uG, Y)); vG = vec2(dot(g, vec2(cos(w), sin(w))) * el, dot(g, vec2(-sin(w), cos(w))) / el); vS = vec4(near, fract(a * 0.37), 0.5 + 0.5 * dot(-F, uG), smoothstep(2.8, 1.7, d) * smoothstep(0.7, 1.0, uShow) * (1.0 - uSmall)); gl_Position = fxClip(P + (X * k.x + Y * k.y) * r); }`,
 fragmentShader:FX.code.shared+`varying vec2 vQ; varying vec4 vS; varying vec2 vG; uniform float uIn;
void main() { float q = length(vQ), near = vS.x, on = smoothstep(1.0, mix(0.93, 0.25, near), q) * mix(0.85, 0.60, near) * vS.w; float s = dot(vQ, vG), rim = q * q * (0.5 + 0.5 * s / max(q, 1e-3)), nu = smoothstep(0.55, 0.15, length(vQ + 0.12));
vec3 c = mix(vec3(0.74, 0.21, 0.090), vec3(0.88, 0.33, 0.120), vS.y) * (0.48 + 0.45 * vS.z + 0.24 * s) * (1.0 - 0.10 * nu) + vec3(0.95, 0.42, 0.16) * (rim * (0.10 + 0.55 * vS.z)); c *= uIn; gl_FragColor = vec4(fxFin(c * uGain.w), 1.0) * on; }`}));m.toneMapped=false;set.mats.push(m);
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=47;set.group.add(e);return e;})();
 const ro=MODELS.arr('room','ro'),rd=MODELS.arr('room','rd'),rp=gr.attributes.position.array,[bp,bs]=gr.userData.box,cuts=[Q.uCut1.value,Q.uCut2.value];
 const spin=new THREE.Quaternion(),axis=V(.5,.3,.8).normalize(),P0=V(0,0,0),dir=V(0,0,0),l0=V(U.uLit.value.x,U.uLit.value.y,U.uLit.value.z);
 const vec=a=>`vec3(${a.toArray().map(x=>x.toFixed(4)).join(', ')})`,KEYH=bv(FX.u.uKey.value.toArray()),LOUT=bv([.42,.76,-.50]).normalize();
 const OG={s:undefined,skin:[],leaf:[],dots:[],was:0,k:[0,0],lit:1},seen=(l,on)=>{for(let i=0;i<l.length;i++)l[i].layers.mask=on?1:0;},outside=how=>{
 if(OG.s===undefined){OG.s=typeof GL!=='undefined'&&GL.sets&&GL.sets.organ||null;const a=['lid','back'].map(k=>MODELS.geo('organskin',k));if(OG.s){OG.s.group.traverse(e=>{if(a.includes(e.geometry))OG.skin.push(e);else if(e.geometry&&e.geometry.attributes.aLa)OG.leaf.push(e);else if(e.material&&/^fx-beads/.test(e.material.name))OG.dots.push(e);});const f=OG.s.fx.uFogK.value;OG.k=[f.x,f.y];}}
 if(!OG.s||!(how||OG.was))return;const f=OG.s.fx,all=how===1||how===2,was=OG.was===1||OG.was===2;if(all)seen(OG.skin,how===2);else if(was)seen(OG.skin,true);
 if(how)seen(OG.leaf,false);else seen(OG.leaf,true);if(how===1||how===4)seen(OG.dots,false);else if(OG.was===1||OG.was===4)seen(OG.dots,true);
 if(all){f.gain(.62,.62,.35,.92);OG.s.skinLit=OG.lit;f.fog(5.0,.16);}else if(was){f.gain(1,1,1,1);f.fog(OG.k[0],OG.k[1]);OG.s.skinLit=1;}OG.was=how;};
 yield;
 const wound=yield*(function*(){
 const c0=PL.slice(0,3),dir0=V(...tu(W3.x,W3.y,W3.z)).sub(V(...c0)).normalize(),e1=V(0,1,0).cross(dir0).normalize(),e2=dir0.clone().cross(e1),NR=15,NA=72,P=[],B=[],A=[],I=[],tris=[];
 for(const k of['lid','back']){const g=MODELS.geo('organskin',k),p=g.attributes.position.array,ix=g.index.array,b=g.userData.box,q=i=>[0,1,2].map(j=>b[0][j]+p[3*i+j]/65535*b[1][j]-c0[j]);for(let i=0;i<ix.length;i+=3){const a=q(ix[i]),l=Math.hypot(...a);if((a[0]*dir0.x+a[1]*dir0.y+a[2]*dir0.z)/l>.62)tris.push(a,q(ix[i+1]),q(ix[i+2]));}yield;}
 const hit=d=>{let best=1e3;for(let i=0;i<tris.length;i+=3){const a=tris[i],b=tris[i+1],c=tris[i+2],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],hx=d.y*v[2]-d.z*v[1],hy=d.z*v[0]-d.x*v[2],hz=d.x*v[1]-d.y*v[0],t=u[0]*hx+u[1]*hy+u[2]*hz;if(Math.abs(t)<1e-9)continue;const s=[-a[0],-a[1],-a[2]],U1=(s[0]*hx+s[1]*hy+s[2]*hz)/t;if(U1<-.01||U1>1.01)continue;const qx=s[1]*u[2]-s[2]*u[1],qy=s[2]*u[0]-s[0]*u[2],qz=s[0]*u[1]-s[1]*u[0],V1=(d.x*qx+d.y*qy+d.z*qz)/t;if(V1<-.01||U1+V1>1.01)continue;const k=(v[0]*qx+v[1]*qy+v[2]*qz)/t;if(k>.05&&k<best)best=k;}return best<1e3?best:.35;};
 for(let i=0;i<=NR;i++)for(let j=0;j<=NA;j++){if(j===36||!j)yield;const r=i/NR,a=j/NA*2*Math.PI,w=.21*Math.pow(r,1.25),d=dir0.clone().addScaledVector(e1,Math.cos(a)*w*1.25).addScaledVector(e2,Math.sin(a)*w).normalize(),k=j===NA?A[4*(i*(NA+1))+2]:hit(d),l=bv([d.x,d.y,d.z]);P.push(l.x,l.y,l.z);B.push(l.x*k,l.y*k,l.z*k);A.push(r,a,k,0);if(i<NR&&j<NA){const o=i*(NA+1)+j,n=o+NA+1;I.push(o,n,o+1,o+1,n,n+1);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(A,4));g.setIndex(I);
 {const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(B,3));b.setIndex(I);b.computeVertexNormals();g.setAttribute('normal',b.attributes.normal);}
 const FORM=`float wk(float r, float a) { return r * (1.0 + 0.16 * sin(3.0 * a + 1.0) + 0.10 * sin(5.0 * a) + 0.06 * sin(9.0 * a + 2.0)); }
float wh(float k, float a) { float e = (k - 0.40) / 0.13; return 0.018 * exp(-e * e) * (1.0 + 0.35 * sin(7.0 * a + 0.8 * sin(3.0 * a))) - 0.004 * (1.0 - smoothstep(0.08, 0.34, k)); }
`;
 const m=FX.over(new THREE.ShaderMaterial({name:'room-wound',uniforms:FX.own(set,{uC:Q.uC,uRipe:v1(.5),uLit1:Q.uLit1,uKeyH:{value:KEYH},uEnv:FX.u.uEnv}),vertexShader:FX.code.shared+FX.code.vshared+`attribute vec4 aW; uniform vec3 uC; uniform float uRipe; varying vec3 vP, vV, vN; varying vec2 vW;
`+FORM+`void main() { float d = pow(max(aW.z * aW.z * aW.z + uRipe * uRipe * uRipe - 0.001, 1e-6), 0.3333333), r = aW.x, a = aW.y; d += 0.004 + wh(wk(r, a), a); vW = vec2(r, a); vN = normal; vP = uC + position * (d * ${(1/KO).toFixed(4)}); vV = fxEye() - vP; gl_Position = fxClip(vP); }`,
 fragmentShader:FX.code.shared+`uniform vec3 uKeyH; uniform float uLit1; uniform highp samplerCube uEnv; varying vec3 vP, vV, vN; varying vec2 vW;
`+FORM+`void main() { vec3 N = normalize(vN), V = normalize(vV); if (dot(N, V) < 0.0) N = -N; float k = wk(vW.x, vW.y), a = vW.y, fold = sin(a * 13.0 + 1.6 * sin(a * 4.0) + k * 5.0);
{ float h = (wh(k, a) + 0.0013 * fold * smoothstep(0.06, 0.30, k) * smoothstep(0.85, 0.5, k)) * ${(1/KO).toFixed(4)}; vec3 sx = dFdx(vP), sy = dFdy(vP), r1 = cross(sy, N), r2 = cross(N, sx); float q = dot(sx, r1); N = normalize(abs(q) * N - sign(q) * (dFdx(h) * r1 + dFdy(h) * r2) + 1e-9 * N); }
float red = 1.0 - smoothstep(0.42, 0.95, k + 0.05 * fold);
vec3 col = mix(vec3(0.60, 0.33, 0.27), vec3(0.42, 0.055, 0.05), red); col = mix(col, vec3(0.13, 0.010, 0.014), smoothstep(0.36, 0.14, k + 0.03 * fold)); col *= 0.90 + 0.12 * fold * smoothstep(0.1, 0.4, k);
float nk = clamp(dot(N, uKeyH) * 0.8 + 0.2, 0.0, 1.0), nv = clamp(dot(N, V), 0.0, 1.0); vec3 c = col * (uKeyC * nk + 0.20) + col * vec3(0.10, 0.03, 0.02); vec3 H = normalize(uKeyH + V); c += vec3(1.0, 0.88, 0.76) * (pow(max(dot(N, H), 0.0), 60.0) * 0.55 * smoothstep(0.75, 0.25, k)) + vec3(0.30, 0.14, 0.11) * pow(1.0 - nv, 3.0) * red;
float on = (1.0 - smoothstep(0.55, 0.98, k + 0.06 * fold)) * uA; gl_FragColor = vec4(fxFin(c * (uGain.w * uLit1)), 1.0) * on; }`}));m.toneMapped=false;m.depthWrite=false;set.mats.push(m);
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=40.5;e.visible=false;set.group.add(e);return e;
 })();
 yield;
 const EL=Math.PI/180,eyeOf=([az,el,d,x,y,z])=>[x+d*Math.cos(el*EL)*Math.sin(az*EL),y+d*Math.sin(el*EL),z+d*Math.cos(el*EL)*Math.cos(az*EL)],WATCH=[2,-15,6.8,.16,1.21,-2.35],TAKEN=[4,-9,1.22,1.24,.15,.10],WOUND=[24,10,1.25,1.12,.13,.08];
 const bez=(A,B,C,D,t,out)=>{const u=1-t;return out.set(0,0,0).addScaledVector(A,u*u*u).addScaledVector(B,3*u*u*t).addScaledVector(C,3*u*t*t).addScaledVector(D,t*t*t);};
 const line=(A,a,D,out,e,w,w1=w)=>{const m=W3.clone().add(V(0,-.05,0)),L=[V(...A),V(...A).add(V(...a)),m.clone().addScaledVector(U0,-w),m,m.clone().addScaledVector(U0,w1),V(...D).add(V(...e)),V(...D)];return(g,o)=>(g<.5?bez(L[0],L[1],L[2],L[3],g*2,o):bez(L[3],L[4],L[5],L[6],g*2-1,o));};
 const seatEnd=V(-.585,3.198,-2.544),pageAt=line(eyeOf(WATCH),[0,.25,-1.8],bk(eyeOf(TAKEN)).toArray(),null,bv([-1.6,-.3,-4.4]).toArray(),.9);
 const UNX=y=>.5-Math.sin(Math.asin(clamp(1-2*y,-1,1))/3),pageGo=y=>st(.117,1,UNX(y)),SEAT=(()=>{const m=W3.clone().addScaledVector(V(...M.X1),-.198).addScaledVector(V(...M.Y1),.100),d=V(-.118,.172,-.978),B=[[V(0,0,0),V(-.547,.191,-1.201),m.clone().addScaledVector(d,-2.299),m],[m,m.clone().addScaledVector(d,.894),seatEnd.clone().add(V(0,-.059,-.761)),seatEnd]],N=128,L=new Float32Array(2*N+1),p=V(0,0,0),q=V(0,0,0);for(let i=1;i<=2*N;i++){const k=i>N?1:0;bez(...B[k],(i-k*N)/N,p);L[i]=L[i-1]+p.distanceTo(q);q.copy(p);}return{B,N,L};})();
 const seatGo=y=>{const x=clamp(UNX(y)/.987,0,1),a=.158,e=u=>a*(u*u*u-u*u*u*u/2),w=(e(clamp(x/a,0,1))+Math.max(x-a,0)-(x>1-a?(x-1+a)-(a/2-e(clamp((1-x)/a,0,1))):0))/(1-a),{L,N}=SEAT,l=clamp(w,0,1)*L[2*N];let i=0,j=2*N;while(j-i>1){const k=i+j>>1;if(L[k]<=l)i=k;else j=k;}return(i+(l-L[i])/Math.max(L[j]-L[i],1e-6))/(2*N);};
 const seatAt=(g,o)=>bez(...SEAT.B[g<.5?0:1],g<.5?g*2:g*2-1,o),seated=()=>(typeof XR!=='undefined'&&XR.on)||(typeof GL!=='undefined'&&!!GL.seat);
 const LW=V(...WATCH.slice(3)),LT=bk(TAKEN.slice(3)),cp=V(0,0,0),lp=V(0,0,0),keep=[0,0,0],tu3=(p,o)=>{const x=p.x-M.C[0],z=p.z-M.C[2];o[0]=PL[0]+KO*(x*CP+z*SP);o[1]=PL[1]+KO*(p.y-M.C[1]);o[2]=PL[2]+KO*(z*CP-x*SP);return o;};let now=null;const look=[0,0,0];
 yield;
 const MU=bv(FR.u),MV=bv(FR.v),MR=FR.e[3]/KO,take=(()=>{
 const nu=26,nv=12,P=[],N=[],I=[],A=[],B=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){P.push(i/nu,Math.sin((2*j/nv-1)*1.25)/Math.sin(1.25),0);N.push(0,0,1);if(i<nu&&j<nv){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,b,a+1,a+1,b,b+1);}}
 let sd=77;const r=()=>{sd=Math.imul(sd,48271)%2147483647;if(sd<0)sd+=2147483647;return sd/2147483647;};
 for(const[n,r0,h,L,w,k]of[[14,1.60,1.16,2.20,.34,0],[10,1.28,1.05,1.85,.30,1],[6,.80,.45,1.45,.24,2],[7,1.66,1.10,1.9,.30,4]])for(let i=0;i<n;i++){A.push((i+.75*r()+.37*k)/n*2*Math.PI,r0*MR*.95,h,L*(.78+.5*r()));B.push(r(),w*(.75+.55*r()),7+6*r(),k);}
 {const q=O.clone().sub(MO);A.push(Math.atan2(q.dot(MV),q.dot(MU))+.75,1.42*MR,1.05,3.3);B.push(.37,.30,9,3);}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);g.instanceCount=B.length/4;g.setAttribute('aL',new THREE.InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('aM',new THREE.InstancedBufferAttribute(new Float32Array(B),4));
 const nl=B.length/4,bow=[0,1,2,3].map(k=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(3*nl),3);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('b'+k,a);return a;});
 const Z2=pageAt(.57,V(0,0,0)),Z3=pageAt(.80,V(0,0,0)),MC=V(...M.C),[D,S,sw,b0,b1,b2,b3,x,y,z,aw,t2,t3]=Array.from({length:13},()=>V(0,0,0)),mix=lerp,into=(v,w,k)=>v.lerp(w,k);
 const off=(p,a,b,r)=>{x.subVectors(b,a);y.subVectors(p,a);y.addScaledVector(x,-clamp(y.dot(x)/x.dot(x),0,1));const l=Math.max(y.length(),1e-3);return p.addScaledVector(y,Math.max(r-l,0)/l);};
 const free=p=>{off(p,O,seatEnd,1.25);off(p,Z2,Z3,1.35);y.subVectors(p,MC);return p.copy(MC).addScaledVector(y,Math.max(1,4/y.length()));};
 const give=(b,see,e,R,k)=>{x.subVectors(e,see);const L2=Math.max(x.dot(x),1e-3),t=clamp(y.subVectors(b,see).dot(x)/L2,0,1),r=R*mix(.30,1,t);y.addScaledVector(x,-t);z.subVectors(b0,see);z.addScaledVector(x,-z.dot(x)/L2).normalize();return b.addScaledVector(z,k*st(1.5*r,.9*r,y.length())*Math.max(r-y.dot(z),0));};
 const shy=(b,see)=>{y.subVectors(b,see);z.subVectors(b0,see).normalize();return b.addScaledVector(z,st(1.35,.85,y.length())*Math.max(.85-y.dot(z),0));};
 const bows=(see,e,T,t)=>{
 for(let i=0;i<nl;i++){
 const a=A[4*i],R=A[4*i+1],L=A[4*i+3],sd=B[4*i],r4=B[4*i+3],skirt=r4>3.5,lg=r4>2.5&&!skirt,row=skirt?0:r4;
 D.copy(MU).multiplyScalar(Math.cos(a)).addScaledVector(MV,Math.sin(a));S.crossVectors(MA,D);
 sw.copy(D).multiplyScalar(.10*Math.sin(t*.50+a-1)+.04*Math.sin(t*.93+3*a)).addScaledVector(S,.12*Math.sin(t*.41+2*a)).addScaledVector(MA,.06*Math.sin(t*.37+a*1.7));
 b0.copy(MO).addScaledVector(MA,A[4*i+2]).addScaledVector(D,R);const o=(row<.5?1:row<1.5? .62:row<2.5? .30:.15)*(.75+.5*sd);
 b1.copy(b0).addScaledVector(D,.36*o*L).addScaledVector(MA,(.24+(lg?0:.10*row))*L).addScaledVector(sw,.3);b2.copy(b1).addScaledVector(D,.26*o*L).addScaledVector(MA,.24*L).addScaledVector(sw,.48*L);b2.y-=.08*L;
 b3.copy(b2).addScaledVector(MA,.20*L).addScaledVector(D,-.16*(1-sd)*L).addScaledVector(S,.3*(sd-.5)*L).addScaledVector(sw,.84*L);b3.y-=.20*L;
 if(lg){aw.copy(O).addScaledVector(U0,.75).addScaledVector(S,.55);b1.copy(b0).addScaledVector(MA,.30*L).addScaledVector(D,.12*L).addScaledVector(sw,.4);b2.copy(b0).lerp(aw,.72).addScaledVector(D,.35).addScaledVector(sw,.7);b3.copy(aw).add(sw);}
 free(b1);free(b2);free(b3);
 x.subVectors(e,MO);x.addScaledVector(MA,-x.dot(MA));x.x+=1e-4;x.y+=1e-4;x.z+=1e-4;const near=x.normalize().dot(D),q=clamp(T*1.55-.30*(.5+.5*near)-.25*sd,0,1);let c1=st(0,.60,q),c2=st(.40,1,q);if(lg)c1*=.6;if(skirt){c1*=.25;c2*=.45;}
 aw.subVectors(e,MO).addScaledVector(MA,-.3).normalize();t2.copy(e).addScaledVector(D,.62-.2*c2).addScaledVector(aw,.28);t3.copy(e).addScaledVector(aw,.46+.10*sd).addScaledVector(D,-(.10+.25*sd)).addScaledVector(S,.35*(sd-.5));
 x.copy(b0).lerp(t2,.42).addScaledVector(D,.35).addScaledVector(MA,.25);into(b1,x,c1);into(b2,t2,c1);into(b3,t3,c1);
 const u=.8+.4*sd;
 if(lg){t2.copy(b0).addScaledVector(MA,.9).addScaledVector(D,.3);t3.copy(b0).addScaledVector(MA,1.5).addScaledVector(D,-.5);aw.copy(b0).addScaledVector(MA,1.2).addScaledVector(D,-1.5);}
 else{t2.copy(b0).addScaledVector(MA,.62*u).addScaledVector(D,.10);t3.copy(MO).addScaledVector(MA,1.95*u).addScaledVector(D,R*.42).addScaledVector(S,.4*(sd-.5));aw.copy(MO).addScaledVector(MA,1.55*u).addScaledVector(D,.10-.25*sd).addScaledVector(S,.5*(sd-.5));}
 into(b1,t2.addScaledVector(sw,.15),c2);into(b2,t3.addScaledVector(sw,.3),c2);into(b3,aw.addScaledVector(sw,.3),c2);
 const k=1-st(.13,.42,T);for(let j=1;j<4;j++){const b=j===1?b1:j===2?b2:b3;off(b,O,seatEnd,.95);off(b,Z2,Z3,.95);if(k>0)give(b,see,e,.80,k);shy(b,see);b.toArray(bow[j].array,3*i);}
 b0.toArray(bow[0].array,3*i);
 }
 for(const a of bow)a.needsUpdate=true;
 };
 const rot=c=>{const w=c.value;return{value:new THREE.Vector4(w.x*CP-w.z*SP,w.y,w.x*SP+w.z*CP,w.w)};};
 const m=FX.solid(set,{geo:g,side:THREE.DoubleSide,rough:.50,wrap:.35,thin:1,coat:.25,uniforms:{uMA:{value:MA},uMU:{value:MU},uMV:{value:MV},uEg:{value:V(0,0,0)},uGlow:v1(0),uGain:{value:new THREE.Vector4(.78,.68,.35,.95)},uKey:{value:KEYH},uShR:rot(FX.u.uShR),uShG:rot(FX.u.uShG),uShB:rot(FX.u.uShB)},head:'centroid varying vec4 vKw; varying vec3 vNn;',fhead:'uniform float uGlow; uniform vec3 uEg;',last:'vNn = vN;',move:`
{ float wv, w2; vec3 P0, P1, P2; for (int i = 0; i < uThree; i++) { vec3 q = leaf(p.x + (i == 1 ? 0.02 : 0.0), p.y + (i == 2 ? 0.06 : 0.0), w2); if (i == 0) { P0 = q; wv = w2; } else if (i == 1) P1 = q; else P2 = q; } n = normalize(cross(P2 - P0, P1 - P0)); vKw = vec4(p.x, p.y, aM.x, wv); p = P0; float t = vKw.x; vBake = vec4(mix(0.30, 1.0, smoothstep(0.02, 0.55, t)), mix(0.30, 1.0, smoothstep(0.05, 0.6, t)), 0.35, 0.0); vCol = vec4(1.0, 1.0, 1.0, 0.44); }`,
 body:`
{ float t = vKw.x, s = vKw.y, sd = vKw.z, face = gl_FrontFacing ? 1.0 : -1.0; vec3 nn = normalize(vNn);
float w = s * (8.0 + 5.0 * sd) + 1.1 * sin(t * 4.0 + sd * 30.0) * (0.3 + s * s) + sd * 40.0, h = sin(w), k = smoothstep(0.0, 0.12, t) * (1.0 - 0.75 * smoothstep(0.78, 1.0, abs(s))) * (1.0 - 0.6 * smoothstep(0.85, 1.0, t));
vec3 dx = dFdx(vP), dy = dFdy(vP); float hx = dFdx(w) * cos(w), hy = dFdy(w) * cos(w); vec3 r1 = cross(dy, m.n), r2 = cross(m.n, dx); float det = dot(dx, r1); m.n = normalize(abs(det) * m.n - face * sign(det) * (hx * r1 + hy * r2) * (0.0085 * k));
float edge = max(smoothstep(0.70, 1.0, abs(s)), smoothstep(0.86, 1.0, t)), val = clamp(0.5 + 0.5 * face * (vKw.w + 0.55 * h * k), 0.0, 1.0);
m.col = mix(vec3(0.42, 0.085, 0.095), vec3(0.66, 0.22, 0.205), smoothstep(0.0, 0.7, t)); m.col = mix(m.col, vec3(0.76, 0.40, 0.35), 0.60 * smoothstep(0.35, 0.9, val)); m.col = mix(m.col, vec3(0.90, 0.60, 0.51), 0.70 * edge);
{ float r = sd * 17.0 + s * 9.0, ve = abs(sin(r + 1.3 * sin(t * 7.0 + sd * 9.0) + 0.6 * sin(t * 19.0 + s * 5.0))); m.col = mix(m.col, vec3(0.46, 0.05, 0.06), 0.45 * smoothstep(0.12, 0.02, ve) * smoothstep(0.05, 0.3, t) * (1.0 - edge)); }
m.open *= 0.62 + 0.38 * val; m.sun *= 0.70 + 0.30 * val; m.thin = 0.45 + 0.55 * edge; m.emi += m.col * vec3(0.12, 0.035, 0.032); m.coat *= 0.5 + 0.5 * val; m.n = normalize(m.n + V * max(0.0, 0.22 - dot(m.n, V)));
vec3 g = vP - uEg; float g2 = dot(g, g); m.emi += vec3(1.0, 0.40, 0.20) * (0.35 + m.col) * (uGlow * (0.55 + 0.45 * edge + 0.25 * h * k) * (2.1 * exp(-g2 * 1.5) + 0.05 / (0.10 + g2))); }`});
 m.vertexShader=m.vertexShader.replace(/(centroid )?varying vec3 vP, vV/,q=>`attribute vec4 aL, aM; attribute vec3 b0, b1, b2, b3; uniform vec3 uMA, uMU, uMV;
vec3 leaf(float t, float s, out float wave) {
float u = 1.0 - t, L = aL.w; vec3 P = b0 * (u * u * u) + b1 * (3.0 * u * u * t) + b2 * (3.0 * u * t * t) + b3 * (t * t * t), T = normalize(u * u * (b1 - b0) + 2.0 * u * t * (b2 - b1) + t * t * (b3 - b2) + 1e-5);
vec3 D = uMU * cos(aL.x) + uMV * sin(aL.x), S = cross(uMA, D); S = normalize(S - T * dot(S, T)); vec3 N = cross(T, S); float sd = aM.x, W = aM.y, q = (sd - 0.5) * 1.8 * t * t, c = cos(q), z = sin(q); vec3 S1 = S * c + N * z; N = N * c - S * z; S = S1;
P += N * (L * 0.05 * t * sin(6.0 * t + sd * 40.0 - uT * 0.55)) + S * (L * 0.05 * t * sin(4.3 * t + sd * 71.0 + uT * 0.21));
float w = W * (0.10 + 0.32 * smoothstep(0.0, 0.16, t) + 0.78 * smoothstep(0.0, 0.55, t)) * sqrt(max(1.0 - pow(smoothstep(0.50, 1.03, t), 2.0), 0.0)) * (1.0 + 0.16 * sin(t * 9.0 + sd * 50.0)), far = max(s * s, 0.8 * smoothstep(0.70, 1.0, t)), am = W * 0.36 * smoothstep(0.12, 0.62, t) * far * (1.0 - 0.55 * smoothstep(0.72, 1.0, t));
float ph = aM.z * (t * 1.4 + 0.10 * sin(7.0 * t + sd * 20.0)) + sd * 60.0 + s * (2.4 + 2.6 * smoothstep(0.6, 1.0, t)); wave = (sin(ph) + 0.28 * sin(1.7 * ph + sd * 33.0) * far) * far * smoothstep(0.05, 0.4, t); float lobe = cos(ph) * am * 0.40;
return P + S * (s * (w + lobe)) + T * ((1.0 - s * s) * 0.55 * W * t * t + lobe * smoothstep(0.6, 1.0, t)) + N * (-0.50 * w * s * s + am * (sin(ph) + 0.28 * sin(1.7 * ph + sd * 33.0) * far)); }
`+q);
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=-5;e.visible=false;set.group.add(e);
 const m0=m.clone();m0.uniforms=m.uniforms;m0.colorWrite=false;const d=new THREE.Mesh(g,m0);d.frustumCulled=false;d.renderOrder=-6;e.add(d);e.bows=bows;return e;
 })(),TK=take.material.uniforms;
 yield;
 const seatV=view([0,0,.01,0,0,0]),sp=V(0,0,0);let yawIn=0,yawOut=null;
 set.group.scale.setScalar(KO);
 return Object.assign(set,{mood:{top:'#2a0d12',low:'#12050a',pool:'#6e2c26',size:1.0,up:.42},params:{room_in:1,room_thin:0,room_tear:0,room_out:0,room_turn:0,room_go:0,room_take:0},
 update(S,t){
 const G0=set.group,on=S.room_turn>.5?1:0;if(G0.rotation.y!==yawOut)yawIn=G0.rotation.y;yawOut=yawIn+on*PSI;G0.rotation.y=yawOut;
 {const x=on?PL[0]-KO*(M.C[0]*CP+M.C[2]*SP):AT[0],z=on?PL[2]-KO*(M.C[2]*CP-M.C[0]*SP):AT[2],c=Math.cos(yawIn),s=Math.sin(yawIn);G0.position.set(x*c+z*s,AT[1],z*c-x*s);}
 now=S;const op=clamp(S.room_tear,0,1),sg=seatGo(clamp(S.room_go,0,1)),go1=seated()?sg:pageGo(clamp(S.room_go,0,1)),out=Math.pow(clamp(S.room_out,0,1),.8)*SM;seatAt(sg,sp);
 {const c=on?CP:1,s=on?SP:0,x=sp.x-M.C[0],z=sp.z-M.C[2];seatV[0]=on*PSI*180/Math.PI;seatV[3]=PL[0]+KO*(x*c+z*s);seatV[4]=PL[1]+KO*(sp.y-M.C[1]);seatV[5]=PL[2]+KO*(z*c-x*s);}
 const past=go1>(seated()? .735:.64),a1=set.uA.value>.003,lit=OG.lit=on&&seated()?1-.96*(past?st(.90,.74,go1):st(.56,.73,go1)):1;outside(!a1?0:on===1?(past?2:1):S.room_in>.62&&S.room_in<.999?(S.room_in>.74?4:3):0);
 const here=set.uA.value*st(.64,.78,S.room_in),show=past?0:here;set.xr.in=st(0,.90,S.room_in);Q.uShow.value=here;Q.uGo.value=past?1:0;set.xr.over=go1>0?1/Math.max(set.uA.value,.004):set.uA.value;Q.uSmall.value=.92*(1-st(.69,.97,S.room_in));
 fading=show>.002&&!on&&(here<.998||!!OG.s&&OG.s.uA.value>.002);for(const m of fades){m.transparent=fading;m.blending=show>.998?THREE.NoBlending:THREE.CustomBlending;}cells.material.transparent=fading;cells.renderOrder=fading?42:go1>.5?4:-5;wall.visible=roof.visible=show>.002;wall.renderOrder=fading?40.9:-4;roof.renderOrder=fading?41:-4;take.renderOrder=go1>.5?-6:-2;take.children[0].renderOrder=take.renderOrder-1;cells.visible=go.visible=here>.002;set.silk.visible=here>.002&&S.room_take<.8;motes.visible=show>.002;soft.visible=show>.5&&go1<.5;
 {const a=t*.021,c=Math.cos(a)*.10,d=Math.sin(a*1.37)*.08;Q.uSd0.value.set(-.52+c,.62,-.50+d).normalize();Q.uSd1.value.set(-.60-d,.60,-.34+c).normalize();Q.uSh0.value.set(1.0,.2,-2.3,.36);Q.uSh1.value.set(2.35,.1,-1.5,.20);}
 Q.uIn.value=(.70+.30*st(.69,.97,S.room_in))*(1-.25*Math.min(1,op*1.5))*lit;Q.uLit1.value=lit;Q.uThin.value=S.room_thin;Q.uTear.value=op;Q.uOut.value=out;Q.uFlow.value=Math.min(1,.35*op+.75*out);Q.uOpen.value=Math.min(1,op*1.6);
 Q.uLamp.value=1-.8*st(0,.35,out);Q.uEgg.value.copy(E0);
 if(op>.1)for(let i=0;i<2;i++){const v=M.bleed[i],o=clamp(op*1.55-ro[4*v]/255*.55,0,1),e=2*o*o*(3-2*o)/32767;cuts[i].set(bp[0]+rp[3*v]/65535*bs[0]+rd[3*v]*e,bp[1]+rp[3*v+1]/65535*bs[1]+rd[3*v+1]*e,bp[2]+rp[3*v+2]/65535*bs[2]+rd[3*v+2]*e);}
 way(out,P0);go.position.copy(P0);ball.material.depthWrite=here>.98;uB.value=here;go.position.y+=.004*Math.sin(t*.5);spin.setFromAxisAngle(axis,.9*out);go.quaternion.copy(spin);Q.uSpin.value.set(spin.x,spin.y,spin.z,spin.w);
 const w=st(.35,.85,out);dir.copy(l0).lerp(LOUT,w).normalize();uLit2.value.set(dir.x,dir.y,dir.z,2.0+.3*w);dir.z-=.95*(1-w);dir.normalize();U.uLit.value.set(dir.x,dir.y,dir.z,1.75+.75*w);U.uDense.value=.72+.22*w;U.uShell.value=.36+.64*w;U.uWarm.value.set(1.62-.50*w,1.24-.20*w,.92+.04*w);U.uFront.value.set(.24-.13*w,.155-.085*w,.085-.025*w);
 take.visible=here>.004&&op>.001;TK.uEg.value.copy(P0);if(take.visible)take.bows(seated()?sp:pageAt(go1,cp),P0,clamp(S.room_take,0,1),t);TK.uGlow.value=st(.75,1.1,out)*(.35+.65*st(.2,.8,S.room_take))*(1-.55*st(.90,1,S.room_take));wound.visible=past&&here>.002;{const k=S.organ_ripe===undefined?1:clamp(S.organ_ripe,0,1);wound.material.uniforms.uRipe.value=.1*(.5+4.5*k);}
 },
 anchors:{egg:()=>[go.position.x,go.position.y+.11,go.position.z],hill:[M.crown[0]+.1,M.crown[1]-.25,M.crown[2]+.2],opening:W3.clone().addScaledVector(V(...M.X1),.40).add(V(.08,-.34,.05)).toArray(),wall:[-1.35,.75,-2.4],fluid:[-.55,.25,-1.5],center:[0,0,-1.6],mouth:MO.toArray()},
 labels:[],idle(){outside(0);return false;},
 keepOut(p){
 if(!now||!(now.room_go>0)||now.room_turn<.5||typeof _vt==='undefined')return p;const g=pageGo(clamp(now.room_go,0,1)),w=st(0,.10,g)*(1-st(.92,1,g)),k=st(.62,1,g);
 pageAt(g,cp);tu3(cp,keep);for(let i=0;i<3;i++)keep[i]=p[i]+(keep[i]-p[i])*w;
 way(Math.pow(clamp(now.room_out,0,1),.8)*SM,P0);lp.copy(LW).lerp(P0,st(0,.34,g)).lerp(LT,k);tu3(lp,look);_vt.x+=(look[0]-_vt.x)*w;_vt.y+=(look[1]-_vt.y)*w;_vt.z+=(look[2]-_vt.z)*w;return keep;
 },
 cam:{default:view([6,3,3.9,.40,.10,-1.7]),in:view([6,3,3.9,.40,.10,-1.7]),hill:view([-7,7,2.3,.06,-.36,-1.95]),hill2:view2([-7,7,2.3,.06,-.36,-1.95]),watch:view2(WATCH),taken:TAKEN,wound:WOUND,seat:seatV},
 xr:{unit:1/KO,seat:'seat',in:1,over:1},
 controls:[],
 explore:()=>({room_in:1,room_thin:0,room_tear:0,room_out:0,room_turn:0,room_go:0,room_take:0}),
 api:()=>({cells:M.n}),
 });
});
SETS.room.prep=ms=>{
 if(!(EGGK.prep(ms)&&MODELS.prep('room',ms)&&MODELS.prep('organskin',ms)&&MODELS.prep('organplace',ms)))return false;
 if(!SETS.room.tile){const g=AWAY.take('room cells',ms);if(g)SETS.room.tile=SETS.room.picture(g.d);return false;}
 const v=SETS.room.sides;if(v&&v.e)throw v.e;if(!SETS.room.tree){if(!v)return false;SETS.room.tree=SETS.room.vessels(v);SETS.room.sides=null;}return true;
};
AWAY.add('room cells',function*(){
 const N=2048,m=N-1,Z=new Float32Array(N*N).fill(-9),I=new Uint16Array(N*N);let sd=4711;const r=()=>{sd=Math.imul(sd,48271)%2147483647;if(sd<0)sd+=2147483647;return sd/2147483647;};
 const L=[[5,.55],[11,.30],[23,.15]].map(([p,w])=>{const g=new Float32Array(p*p);for(let i=0;i<g.length;i++)g[i]=r();return{p,w,g};}),q3=t=>t*t*(3-2*t);
 const soft=(x,y)=>{let s=0;for(const{p,w,g}of L){const X=x/N*p,Y=y/N*p,i=Math.floor(X),j=Math.floor(Y),a=q3(X-i),b=q3(Y-j),v=(e,f)=>g[(i+e)%p+p*((j+f)%p)];s+=w*((v(0,0)*(1-a)+v(1,0)*a)*(1-b)+(v(0,1)*(1-a)+v(1,1)*a)*b);}return s;};
 const R0=16.4,C=[],G=30,cell=N/G;yield 0;
 for(let l=0;l<3;l++){
 const grid=Array.from({length:G*G},()=>[]),gap=[1.50,1.62,1.72][l];let miss=0;
 for(let t=0;t<60000&&miss<900;t++){
 const x=r()*N,y=r()*N,s=soft(x,y);if(l===2&&s<.40+.22*r()){miss+=.2;continue;}
 const nest=soft((x*2+700)%N,(y*2+300)%N),kq=r(),kind=kq<(nest>.55? .72:.14)?0:kq>(nest<.47? .84:.955)?2:1,a=R0*(kind===0? .46+.20*r():kind===2?1.45+.60*r():.78+.38*r()),gi=Math.floor(x/cell),gj=Math.floor(y/cell);let ok=true;
 for(let e=-1;e<2&&ok;e++)for(let f=-1;f<2&&ok;f++)for(const c of grid[(gi+e+G)%G+G*((gj+f+G)%G)]){let dx=Math.abs(c.x-x),dy=Math.abs(c.y-y);if(dx>N/2)dx=N-dx;if(dy>N/2)dy=N-dy;if(dx*dx+dy*dy<((c.a+a)*.5*gap)**2){ok=false;break;}}
 if(!ok){miss++;continue;}miss=0;const th=r()*Math.PI,e=kind===0?1+.15*r():kind===2?1+.30*r():1+.62*r()*r(),c={x,y,z:(s-.5)*58+(l-1)*11+7*(r()-.5)+(kind===2?3:kind===0?-1:0),a,cs:Math.cos(th),sn:Math.sin(th),ax:1/(a*e),ay:Math.sqrt(e)/a,hz:a*(kind===2? .72+.16*r():.86+.22*r()),t:r(),nx:(r()-.5)*.7,ny:(r()-.5)*.7};
 grid[gi+G*gj].push(c);C.push(c);
 }
 yield 0;
 }
 for(let q=0;q<C.length;q++){
 const c=C[q],b=Math.ceil(c.a*1.66),x0=Math.floor(c.x),y0=Math.floor(c.y);
 for(let j=y0-b;j<=y0+b;j++)for(let i=x0-b;i<=x0+b;i++){const dx=i+.5-c.x,dy=j+.5-c.y,u=(dx*c.cs+dy*c.sn)*c.ax,v=(dy*c.cs-dx*c.sn)*c.ay,h=1-u*u-v*v;if(h<=0)continue;const z=c.z+c.hz*Math.sqrt(h),k=(i&m)+N*(j&m);if(z>Z[k]){Z[k]=z;I[k]=q;}}
 if(q%700===699)yield 0;
 }
 const Q=N>>2,mq=Q-1,S=new Float32Array(Q*Q);for(let j=0;j<N;j++)for(let i=0;i<N;i++)S[(i>>2)+Q*(j>>2)]+=Math.max(Z[i+N*j],-40)/16;yield 0;
 const blur=(A,w)=>{let B=A;for(let k=0;k<2;k++){const O=new Float32Array(Q*Q);for(let j=0;j<Q;j++){let s=0;for(let i=-w;i<=w;i++)s+=B[(i&mq)+Q*j];for(let i=0;i<Q;i++){O[j+Q*i]=s/(2*w+1);s+=B[((i+w+1)&mq)+Q*j]-B[((i-w)&mq)+Q*j];}}B=O;}return B;};
 const B1=blur(blur(S,3),3),B2=blur(blur(S,9),9);yield 0;
 const D=new Uint8Array(4*N*N),lin=(A,x,y)=>{const X=x/4-.375,Y=y/4-.375,i=Math.floor(X),j=Math.floor(Y),a=X-i,b=Y-j;return(A[(i&mq)+Q*(j&mq)]*(1-a)+A[((i+1)&mq)+Q*(j&mq)]*a)*(1-b)+(A[(i&mq)+Q*((j+1)&mq)]*(1-a)+A[((i+1)&mq)+Q*((j+1)&mq)]*a)*b;};
 for(let j=0,o=0;j<N;j++){
 for(let i=0;i<N;i++,o+=4){
 const k=o>>2,z=Z[k],c=C[I[k]];let dx=i+.5-c.x,dy=j+.5-c.y;if(dx>N/2)dx-=N;else if(dx<-N/2)dx+=N;if(dy>N/2)dy-=N;else if(dy<-N/2)dy+=N;
 const u=(dx*c.cs+dy*c.sn)*c.ax,v=(dy*c.cs-dx*c.sn)*c.ay,h=Math.sqrt(Math.max(1-u*u-v*v,.002)),gx=u*c.ax*c.cs-v*c.ay*c.sn,gy=u*c.ax*c.sn+v*c.ay*c.cs,gz=h/c.hz,l=1/Math.sqrt(gx*gx+gy*gy+gz*gz);
 const d1=(lin(B1,i,j)-z)/16,d2=(lin(B2,i,j)-z)/16,op=1/(1+Math.exp(d1*2.6+.1))*1.30-Math.max(0,d2)*.20+.08,nu=(u-c.nx)**2+(v-c.ny)**2;
 D[o]=127.5+127*gx*l;D[o+1]=127.5+127*gy*l;D[o+2]=255*Math.min(1,Math.max(0,op));D[o+3]=255*Math.min(1,(.50+.50*c.t)*(1-.26/(1+Math.exp((nu-.11)*38))));
 }
 if(j%128===127)yield 0;
 }
 return{d:D};
});
SETS.room.picture=d=>{
 const t=new THREE.DataTexture(d,2048,2048,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;t.name='room cells';
 return t;
};
{const sides=AWAY.clerk(async([a,b],rest)=>{
 const read=b=>{const c=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(b.width,b.height):Object.assign(document.createElement('canvas'),{width:b.width,height:b.height}),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);return x.getImageData(0,0,b.width,b.height).data;};
 const W=a.width,n=W/3,A=read(a);await rest();const E=read(b),F=[];await rest();
 for(let f=0;f<6;f++){const d=new Uint8Array(2*n*n),x0=(f%3)*n,y0=Math.floor(f/3)*n;for(let y=0,o=0;y<n;y++)for(let x=0;x<n;x++,o+=2){const k=4*(x0+x+W*(y0+y));d[o]=A[k];d[o+1]=E[k];}F.push(d);}
 return{d:F,n};
});MODELS.when('room',()=>{const p=['trunks','twigs'].map(k=>MODELS.tex('room',k).image);sides(p,p).then(v=>{SETS.room.sides=v;},e=>{SETS.room.sides={e};});});}
SETS.room.vessels=F=>{
 F=F.d.map(d=>{const q=new THREE.DataTexture(d,F.n,F.n,THREE.RGFormat);q.needsUpdate=true;return q;});
 const cu=new THREE.CubeTexture(F);cu.format=THREE.RGFormat;cu.type=THREE.UnsignedByteType;cu.flipY=false;cu.generateMipmaps=true;cu.minFilter=THREE.LinearMipmapLinearFilter;cu.magFilter=THREE.LinearFilter;cu.needsUpdate=true;cu.name='room vessels';
 return cu;
};
SETS.mark=calmParts(function*(K){
 const{THREE,clamp,lerp}=K,A=n=>MODELS.arr('mark',n),M=MODELS.meta('mark'),set=K.newSet('mark'),fx=FX.of(set),st=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);},v=x=>({value:x}),V4=a=>new THREE.Vector4(...a),f5=x=>(+x).toFixed(5),v4=a=>`vec4(${a.map(f5).join(', ')})`;
 yield;
 const n=M.n,S=M.states,geoOf=yield*(function*(){
 const pos=A('pos'),nr=A('nr'),sh=A('sh'),col=A('col'),sta=A('sta'),uv=A('uv'),G=new THREE.BufferGeometry(),last=new Int32Array(3*n),ln=new Int8Array(2*n),ls=new Uint8Array(2*n);
 for(let s=0;s<S;s++){yield;const P=new Int16Array(4*n);for(let q=0;q<3;q++){let run=0,o=(3*s+q)*n;for(let i=0;i<n;i++){run=(run+pos[o+i])<<16>>16;last[3*i+q]=(last[3*i+q]+run)<<16>>16;P[4*i+q]=last[3*i+q];}}for(let q=0;q<2;q++){const o=(2*s+q)*n;for(let i=0;i<n;i++)ls[2*i+q]+=sh[o+i];}for(let i=0;i<n;i++)P[4*i+3]=256*ls[2*i]+ls[2*i+1]-32768;G.setAttribute('aP'+s,new THREE.BufferAttribute(P,4,true));if(!s)G.setAttribute('position',G.attributes.aP0);}
 for(let s=0;s<S;s+=2){yield;const N=new Int8Array(4*n);for(let e=0;e<2&&s+e<S;e++)for(let q=0;q<2;q++){const o=(2*(s+e)+q)*n,k=2*e+q;for(let i=0;i<n;i++){ln[2*i+q]+=nr[o+i];N[4*i+k]=ln[2*i+q];}}G.setAttribute('aO'+s/2,new THREE.BufferAttribute(N,4,true));}
 const four=a=>{const o=new Uint8Array(4*n);for(let q=0;q<4;q++)for(let i=0;i<n;i++)o[4*i+q]=a[q*n+i];return new THREE.BufferAttribute(o,4,true);};G.setAttribute('aC',four(col));G.setAttribute('aM',four(sta));
 const U=new Uint16Array(2*n);for(let q=0;q<2;q++){let run=0;for(let i=0;i<n;i++){run=(run+uv[q*n+i])&65535;U[2*i+q]=run;}}G.setAttribute('aUv',new THREE.BufferAttribute(U,2,true));
 return name=>{const g=new THREE.BufferGeometry();for(const k in G.attributes)g.setAttribute(k,G.attributes[k]);const d=A(name),ix=new Uint16Array(d.length);let p=0;for(let i=0;i<d.length;i++){p=(p+d[i])&65535;ix[i]=p;}g.setIndex(new THREE.BufferAttribute(ix,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),4);return g;};
 })();
 const uW=v(new Float32Array(S)),uSt=v(new THREE.Vector4()),uDi=v(0),own={uW,uSt,uDi,uRun:v(new THREE.Vector4()),uGo:v(0)};
 const ATT=`attribute vec4 ${Array.from({length:S},(_,i)=>'aP'+i).join(', ')}, aO0, aO1, aO2, aC, aM; uniform float uW[${S}];
vec2 mkShade(float w) { float u = floor(w * 32767.0 + 0.5) + 32768.0, a = floor(u / 256.0); return vec2(a, u - 256.0 * a) / 255.0; }`;
 const HEAD='uniform vec4 uSt; uniform float uDi; varying vec4 vM; varying vec3 vR;\n';
 const MOVE=(body)=>`
  { p = (${Array.from({length:S},(_,i)=>`aP${i}.xyz * uW[${i}]`).join(' + ')}) * ${f5(M.scale)};
    n = normalize(${Array.from({length:S},(_,i)=>`fxOct(aO${i>>1}.${i&1?'zw':'xy'}) * uW[${i}]`).join(' + ')} + vec3(0.0, 0.0, 1e-4));
    vBake.xy = clamp(${Array.from({length:S},(_,i)=>`mkShade(aP${i}.w) * uW[${i}]`).join(' + ')}, 0.0, 1.0); vBake.zw = vec2(1.0, 0.0);
    vCol = vec4(aC.rgb * aC.rgb, aC.a); vM = aM; vR = aP4.xyz * ${f5(M.scale)}; ${body} }`;
 const more=m=>{m.vertexShader=m.vertexShader.replace(/(centroid )?varying vec3 vP, vV/,s=>ATT+'\n'+s).replace('vec3 p = position, n = normal;','vec3 p, n;');return m;};
 const BUMP='{ vec3 N = m.n; float s = N.z < 0.0 ? -1.0 : 1.0; N.z *= s; float a = 1.0 / (1.0 + N.z); m.n = normalize(N - vec3(1.0 - N.x * N.x * a, -N.x * N.y * a, -N.x) * g2.x - vec3(-N.x * N.y * a, 1.0 - N.y * N.y * a, -N.y) * g2.y); m.n.z *= s; }';
 const mesh=(g,m,order)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;if(order)e.renderOrder=order;set.group.add(e);return e;};
 const SCAR=`
float scarK(float b, float tis, float age, out float tone) { float th = min(b / 0.30, 1.0), fb = clamp((tis - 0.5) * 3.2, -1.0, 1.0); tone = clamp((b - 0.30) / 0.70, 0.0, 1.0); return smoothstep(0.02, 0.80 + 0.18 * age, th * (1.0 + (0.55 + 0.65 * age) * fb)) * (0.93 - 0.27 * age); }
vec3 scarC(float t, float age, vec3 tis) { vec3 c = mix(vec3(0.56, 0.28, 0.235), vec3(0.80, 0.625, 0.475), smoothstep(0.05, 0.80, t)) * (0.80 + 0.28 * t); return mix(tis * vec3(1.04, 0.98, 0.94), mix(c, vec3(0.64, 0.475, 0.405) * (0.80 + 0.30 * t), 0.62 * age), smoothstep(0.0, 0.26, t)); }`;
 const RUN=ORGAN.RUN+`
uniform float uGo;
vec2 lits(float a) { float e = uGo - a; return vec2(smoothstep(-0.010, 0.030, e), step(0.0, e) * exp2(-e * 20.0) * smoothstep(0.0, 0.02, e)); }`;
 yield;
 const[SW,SH]=M.size,at=(b,u)=>`(vec2(${f5((b[0]+1)/SW)}, ${f5((b[1]+1)/SH)}) + clamp(${u}, 0.0, 1.0) * vec2(${f5((b[2]-2)/SW)}, ${f5((b[3]-2)/SH)}))`,win=(w,p)=>`vec2((${p}.x - ${f5(w[0])}) / ${f5(w[2])}, (${f5(w[1])} - ${p}.y) / ${f5(w[3])})`;
 const bodyMat=W=>more(FX.solid(set,{uv:true,wrap:.55,thin:.6,coat:1,defines:{FX_UV:1},uniforms:Object.assign({uPic:v(MODELS.tex('mark','body')),uVe:v(MODELS.tex('mark','veins')),uOrg:v(MODELS.tex('organ','face'))},own),
 head:HEAD+'varying vec3 vG;\n',move:MOVE(`vG = vec3(aP2.xy * ${f5(M.scale)}, abs(p.z - ${f5(M.z)}) * 2.0); { float q = smoothstep(0.60, 1.0, uSt.y) * (1.0 - smoothstep(0.75, 1.0, aM.x * 2.0 - 1.0)); n = normalize(mix(n, vec3(0.0, 0.0, 1.0), 0.88 * q)); vBake.xy = mix(vBake.xy, max(vBake.xy, vec2(0.92)), q); }`),fhead:'uniform sampler2D uPic, uVe, uOrg;'+SCAR+RUN,
 body:`
vec2 dc = (vUv - 0.5) / 0.245; float R = length(dc), wt = clamp(R - 1.0, 0.0, 1.0), wall = smoothstep(0.97, 1.0, R), cl = vM.y;
vec2 ug = ${win(M.win.gold,'vG')}; vec3 tg = texture2D(uPic, ${at(M.box.gold,'ug')}).rgb, tc = texture2D(uPic, ${at(M.box.clot,'vec2(0.5 + 0.5 * dc.x, 0.5 - 0.5 * dc.y)')}).rgb, ve = texture2D(uVe, ${win(M.win.veins,'vG')}).rgb;

${W?'float wh = clamp(':'float go = clamp(uSt.x * 1.35 - 0.35 * clamp(0.5 + 2.2 * (0.55 - tg.b) + 0.3 * vM.w, 0.0, 1.0), 0.0, 1.0);'}${W?`uSt.y * 1.30 - 0.30 * clamp(0.5 + 2.5 * (tg.b - 0.55) + 0.25 * (1.0 - wt), 0.0, 1.0), 0.0, 1.0), kb = smoothstep(0.0, 0.50, wh), ks = smoothstep(0.52, 1.0, wh);`:' go = go * go * (3.0 - 2.0 * go);'}
float tone = tg.b * 2.0 - 1.0, inner = smoothstep(0.16, 0.0, wt), outer = smoothstep(0.90, 1.0, wt);
${W?'':`vec3 red = mix(vec3(0.42, 0.090, 0.058), vec3(0.62, 0.215, 0.125), smoothstep(-0.3, 0.4, tone)); red = mix(red, vec3(0.33, 0.045, 0.040), 0.7 * inner); red = mix(red, vec3(0.55, 0.27, 0.19), outer * 0.6);
vec3 half1 = mix(vec3(0.60, 0.20, 0.075), vec3(0.80, 0.36, 0.15), smoothstep(-0.3, 0.4, tone));`}
vec3 gold = mix(vec3(0.42, 0.115, 0.016), vec3(0.80, 0.36, 0.060), smoothstep(-0.46, 0.10, tone)); gold = mix(gold, vec3(0.90, 0.56, 0.20), 0.75 * smoothstep(0.06, 0.48, tone)); gold = mix(gold, vec3(0.62, 0.37, 0.25), 0.50 * inner + 0.55 * outer);
${W?`vec3 buff = mix(vec3(0.50, 0.270, 0.105), vec3(0.76, 0.515, 0.265), smoothstep(-0.38, 0.38, tone));


vec2 og = (vec2(${f5(M.at[0])}, ${f5(M.at[1])}) + dc / max(R, 0.001) * (${f5(M.r0)} * (0.55 * min(R, 1.0) + 0.45 * wt))) / 1.7; vec3 org = texture2D(uOrg, vec2((og.x + 1.0) * ${f5(1920/2.02/1920)}, (0.610 - og.y) * ${f5(1920/2.02/MODELS.meta('organ').pic[1])})).rgb; vec3 ts = texture2D(uPic, ${at(M.box.scar,win(M.win.scar,'vR'))}).rgb; float sT, sK = scarK(ts.b, org.b, 0.0, sT); vec3 white = vCol.rgb * (org.b < 0.5 ? mix(vec3(0.50, 0.17, 0.17), vec3(1.0), org.b * 2.0) : mix(vec3(1.0), vec3(1.24, 1.32, 1.38), org.b * 2.0 - 1.0)); white = mix(white, scarC(sT, 0.0, white), sK);`:''}
${W?'vec3 c = mix(mix(gold, buff, kb), white, ks);':'vec3 c = mix(mix(red, half1, smoothstep(0.0, 0.5, go)), gold, smoothstep(0.35, 1.0, go));'}

${W?'c = mix(c, mix(vec3(0.62, 0.36, 0.25), vec3(0.88, 0.80, 0.70), kb), ve.g * (0.75 + 0.25 * kb) * (1.0 - ks)); c = mix(c, vec3(0.40, 0.030, 0.022), ve.r * 0.85 * (1.0 - smoothstep(0.15, 0.75, uSt.y)));'
 :'float front = 1.08 - 1.25 * uSt.x; c = mix(c, vec3(0.62, 0.36, 0.25), ve.g * 0.75 * go); c = mix(c, vec3(0.40, 0.030, 0.022), ve.r * 0.85 * smoothstep(front - 0.10, front + 0.06, wt) * smoothstep(0.02, 0.25, uSt.x));'}

vec3 clot = mix(vec3(0.050, 0.006, 0.007), vec3(0.26, 0.028, 0.022), smoothstep(0.25, 0.62, tc.b)); clot = mix(clot, vec3(0.62, 0.42, 0.31), 0.75 * smoothstep(0.62, 0.86, tc.b)); clot = mix(vec3(0.40, 0.075, 0.055) * (0.6 + 0.8 * tc.b), clot, smoothstep(0.1, 0.6, cl));
vec3 jel = mix(vec3(0.36, 0.215, 0.165), vec3(0.66, 0.50, 0.41), smoothstep(-0.25, 0.35, tone)); ${W?'jel = mix(mix(jel, vec3(0.70, 0.56, 0.42), kb), white, ks);':''}
float ck = smoothstep(0.30, 0.95, uSt.x + 0.25 * (0.5 - cl)) * ${W?'mix(1.0 - 0.80 * smoothstep(0.15, 0.60, cl + 0.5 * (tc.b - 0.5)), 1.0, smoothstep(0.25, 0.70, uSt.y))':'(1.0 - 0.80 * smoothstep(0.15, 0.60, cl + 0.5 * (tc.b - 0.5)))'}; vec3 mid = mix(clot, jel, ck); c = mix(mid, c, wall);
${W?'c = mix(c, mix(vec3(0.17, 0.014, 0.012), vec3(0.36, 0.17, 0.08), kb), ve.b * 0.85 * (1.0 - ks));':`c = mix(c, vec3(0.17, 0.014, 0.012), ve.b * 0.85 * go); { float wo = vM.z * wall * (1.0 - smoothstep(0.25, 0.95, uSt.x)); c = mix(c, vec3(0.42, 0.075, 0.050), 0.8 * smoothstep(0.02, 0.40, wo)); c = mix(c, mix(vec3(0.075, 0.007, 0.007), vec3(0.28, 0.028, 0.020), smoothstep(0.3, 0.7, tc.b)), smoothstep(0.38, 0.72, wo)); }`}
m.col = c; ${W?`vec2 sl = (tg.rg - 0.498) * (1.0 - 0.55 * ks) * (1.0 - ks); sl = mix(sl, mix(tc.rg - 0.498, sl, ck), 1.0 - wall); vec2 g2 = sl * 1.9 + ((ts.rg - 0.498) * (1.7 * sK) + (org.rg - 0.498) * (2.0 * (1.0 - 0.85 * sK))) * ks;`
 :'vec2 sl = (tg.rg - 0.498) * (0.35 + 0.65 * go), g2 = mix(sl, mix(tc.rg - 0.498, sl, ck), 1.0 - wall) * 1.9;'} ${BUMP}
${W?`m.rough = mix(mix(0.46, 0.37, ck), mix(0.40, mix(0.42 + (0.5 - org.b) * 0.22, 0.36, sK), ks), wall); m.coat = mix(1.0, mix(0.34, 0.8, max(ck, 0.6 * (1.0 - cl))), 1.0 - wall) * mix(0.55, 0.70 * mix(smoothstep(0.36, 0.62, org.b), 0.42, sK), ks); m.thin = mix(0.35, mix(0.05, 0.55, sK), ks);
{ float du = smoothstep(0.0, 0.16, uDi) * ks, di = 1.0 - du * 0.74 * (1.0 - 0.60 * sK * mix(0.25, 1.0, smoothstep(0.0, 0.45, sT))); vec2 li = lits(0.0); m.emi = c * (0.05 * (1.0 + ks * sK) * (1.0 - 0.8 * du)); if (uRun.w > 0.0) m.emi += runs(m.col, m.n, 1.0) * ks; m.col *= di; m.coat *= di; m.thin *= di; m.emi += c * vec3(1.0, 0.84, 0.66) * (du * sK * (0.03 + (0.20 * li.x + 0.35 * li.y) * smoothstep(0.02, 0.55, sT))); }`
 :`m.rough = mix(mix(0.46, 0.37, ck), mix(0.30, 0.40, go), wall); m.coat = mix(1.0, mix(0.34, 0.8, max(ck, 0.6 * (1.0 - cl))), 1.0 - wall) * mix(0.70, 0.55, go); m.thin = 0.10 + 0.25 * go; m.emi = c * (0.05 * go);`}`}));
 const bodyG=geoOf('body'),body=[mesh(bodyG,bodyMat(false)),mesh(bodyG,bodyMat(true))];
 yield;
 const PIC={x0:-1.0,top:.610,ppu:1920/2.02,w:1920,h:MODELS.meta('organ').pic[1]},OB=M.obox,OLD=M.old,NO=OLD.length,UP=[.02,.26,.20],mid=o=>[o[0]+UP[0],o[1]+UP[1],o[2]+UP[2]];
 const bedMat=W=>more(FX.solid(set,{uv:true,wrap:.5,thin:.5,coat:1,defines:{FX_UV:1},uniforms:Object.assign({uPic:v(MODELS.tex('organ','face')),uOldP:v(MODELS.tex('mark','old')),uVe:v(MODELS.tex('mark','veins'))},own),head:HEAD+'varying vec2 vG;\n',move:MOVE(`vG = aP2.xy * ${f5(M.scale)};`),fhead:'uniform sampler2D uPic, uOldP, uVe;'+SCAR+RUN,
 body:`
vec3 t = texture2D(uPic, vUv).rgb; vec2 r = vec2(${f5(PIC.x0)} + vUv.x * ${f5(PIC.w/PIC.ppu)}, ${f5(PIC.top)} - vUv.y * ${f5(PIC.h/PIC.ppu)}) * 1.7, uo = vec2((r.x - ${f5(OB.x)}) / ${f5(OB.w)}, (${f5(OB.y)} - r.y) / ${f5(OB.h)}); vec3 o = texture2D(uOldP, uo).rgb;
float skn = smoothstep(0.38, 0.46, vM.x) * smoothstep(0.62, 0.54, vM.x), flu = smoothstep(0.345, 0.315, vCol.a) * smoothstep(0.7, 0.75, vM.x), dee = clamp((0.32 - vCol.a) / 0.22, 0.0, 1.0), tis = smoothstep(0.83, 0.85, vM.x) * (1.0 - flu), age = clamp((vM.z - 0.12) / 0.86, 0.0, 1.0), tn, k = scarK(o.b, t.b, age, tn) * tis, pk = mix(0.30, 1.0, smoothstep(0.5, 0.8, vM.x)), ves = tis * smoothstep(0.33, 0.20, t.b) * (1.0 - smoothstep(0.0, 0.2, k));
m.col *= mix(t.b < 0.5 ? mix(vec3(0.50, 0.17, 0.17), vec3(1.0), t.b * 2.0) : mix(vec3(1.0), vec3(1.24, 1.32, 1.38), t.b * 2.0 - 1.0), vec3(1.0), 0.6 * skn);

float bl = vM.w${W?' * (1.0 - smoothstep(0.1, 0.9, uSt.y))':''}; m.col = mix(m.col, m.col * vec3(0.92, 0.50, 0.42), 0.55 * bl * tis);
{ vec2 uv = ${win(M.win.veins,'vG')}, eg = min(uv, 1.0 - uv); float ve = texture2D(uVe, uv).r * smoothstep(0.0, 0.06, min(eg.x, eg.y)) * tis, d = length(vG - vec2(${f5(M.at[0])}, ${f5(M.at[1])})), se = smoothstep(0.0, 0.25, uSt.x * 1.3 - 0.5 * max(d - 0.65, 0.0))${W?' * (1.0 - smoothstep(0.15, 0.85, uSt.y))':''}; m.col = mix(m.col, vec3(0.42, 0.060, 0.048), ve * (0.12 + 0.70 * se)); }
{ ${W?'':`float wo = vM.y * (1.0 - smoothstep(0.25, 0.95, uSt.x)), wi = smoothstep(0.38, 0.72, wo + 0.35 * (t.b - 0.5)); m.col = mix(m.col, vec3(0.50, 0.115, 0.075), 0.85 * smoothstep(0.02, 0.40, wo)); m.col = mix(m.col, mix(vec3(0.075, 0.007, 0.007), vec3(0.30, 0.030, 0.022), smoothstep(0.35, 0.7, t.b)), wi); m.rough = mix(m.rough, 0.24, wi);`} float he = vM.y * vM.y${W?' * (1.0 - 0.6 * uSt.y)':' * smoothstep(0.3, 1.0, uSt.x)'}; m.col = mix(m.col, ${W?'mix(vec3(0.72, 0.40, 0.32), vec3(0.80, 0.64, 0.53), uSt.y)':'vec3(0.72, 0.40, 0.32)'}, 0.14 * he); }
${W?'vec2 li = lits(vM.z); float on = li.x, du = smoothstep(0.0, 0.16, uDi);':''}

vec3 oc = scarC(tn, age, m.col); ${W?'oc *= mix(vec3(1.0), vec3(0.80, 0.70, 0.62), on * du);':''} m.col = mix(m.col, oc, k * ${W?'mix(0.42, 1.0, on)':'0.42'});

${W?`vec2 q0 = vR.xy - vec2(${f5(M.mid[0])}, ${f5(M.mid[1])}), q1 = q0 / vec2(1.25, 0.9); float qa = atan(q1.y, q1.x), qr = length(q1), pu = uSt.y * uSt.y * smoothstep(0.62, 0.20, qr) * tis * (1.0 - k), ph1 = 17.0 * qa + 2.2 * sin(3.0 * qa + 9.0 * qr) + 1.5 * sin(7.0 * qr), ph2 = 31.0 * qa + 2.0 * sin(5.0 * qa - 14.0 * qr); m.col *= 1.0 + pu * (0.06 * sin(ph1) + 0.04 * sin(ph2));`:''}
vec2 g2 = (t.rg - 0.498) * (2.0 * pk * (1.0 - 0.85 * k) * (1.0 - 0.6 * flu)) + (o.rg - 0.498) * (k * ${W?'(1.5 + 0.3 * on)) + vec2(-q0.y, q0.x) / max(qr, 0.05) * (pu * (0.11 * cos(ph1) + 0.08 * cos(ph2)))':'1.5)'}; ${BUMP}
m.rough += (0.5 - t.b) * 0.22 * (1.0 - ves) - 0.12 * ves - 0.06 * k; m.coat *= max(smoothstep(0.36, 0.62, t.b), ves) * 0.7 * (1.0 - flu) * smoothstep(0.15, 0.62, dot(m.n, V)); m.thin = 0.05 + 0.40 * k; m.coat *= 1.0 - 0.85 * skn;
{ float f = dot(m.n, V); m.rough = mix(1.0, m.rough, smoothstep(0.12, 0.55, f)); m.n = normalize(m.n + V * max(0.0, 0.34 - f)); }

if (flu > 0.0) { m.col *= mix(vec3(1.0), exp(vec3(0.02, -0.30, -0.74) * dee), flu); m.rough = mix(m.rough, 0.95, flu); vec3 pn = normalize(vec3(-vN.xy * 0.55, 1.0)); float e = 1.0 - clamp(dot(pn, V), 0.0, 1.0), e2 = e * e; m.emi += textureLod(uEnv, 2.0 * dot(pn, V) * pn - V, 0.6).rgb * (flu * (0.045 + 0.9 * e2 * e2 * e) * (1.0 - uDi * 0.6)); }

float sk = skn; m.emi += m.col * vec3(0.15, 0.080, 0.058) * sk; m.col = mix(m.col, m.col * vec3(1.08, 0.88, 0.80), sk);
${W?`float lit = k * on * mix(0.25, 1.0, smoothstep(0.02, 0.50, tn)), dim = 1.0 - du * 0.74 * (1.0 - 0.80 * lit); if (uRun.w > 0.0) m.emi += runs(m.col, m.n, 1.0); vec3 c0 = m.col; m.col *= dim; m.coat *= dim * dim; m.thin *= dim; m.emi += c0 * vec3(1.0, 0.84, 0.66) * (lit * du * (0.05 + (0.15 * li.x + 0.35 * li.y) * smoothstep(0.02, 0.55, tn)));`:''}`}));
 const bedG=geoOf('bed'),bed=[mesh(bedG,bedMat(false)),mesh(bedG,bedMat(true))];
 const c4=[M.at[0],M.at[1],M.z];
 yield;
 const fibs=(()=>{const F=A('fib'),C=[],w=1+21;for(let i=0;i<M.fib;i++){const pts=[];for(let k=0;k<7;k++)pts.push([F[w*i+1+3*k],F[w*i+2+3*k],F[w*i+3+3*k]]);C.push({pts,w:[F[w*i],F[w*i]*.7],col:i%3?'#e2c3a4':'#c98f73',light:.30+.5*(i*7%10)/10});}const g=FX.threads(set,C,{light:.42,minPx:.45,maxPx:5,order:40,uniforms:own,head:'uniform vec4 uSt;\n',move:'light *= 1.0 - smoothstep(0.03, 0.30, uSt.x);'});g.frustumCulled=false;set.group.add(g);return g;})();
 yield;
 const TAIL=20,LAMP=OVARY3D_DATA.place.lamp,WAY=[[c4[0],c4[1],c4[2]+.01,.2,0],...OLD],run=ORGAN.of(set,TAIL),{spline,lin}=ORGAN;
 const wayAt=(s,o)=>{let i=0;while(i<NO-1&&s>WAY[i+1][4])i++;const q=k=>WAY[clamp(k,0,NO)],u=clamp((s-q(i)[4])/(q(i+1)[4]-q(i)[4]),0,1);for(let k=0;k<3;k++)o[k]=spline(q(i-1)[k],q(i)[k],q(i+1)[k],q(i+2)[k],u);o[2]+=.085+.05*Math.sin(Math.PI*u);return o;};
 const goOf=u=>(lin(u)-.06)/.88,W0=[0,0,0],W1=[0,0,0];
 const lightAt=(d,r,o)=>{const g=goOf(d);wayAt(clamp(g,0,1),o);if(r>0){const e=st(0,1,r),a=1-e;o[0]=lerp(o[0],LAMP[0],e);o[1]=lerp(o[1],LAMP[1],e)+.42*Math.sin(Math.PI*e)*a;o[2]=lerp(o[2],LAMP[2],st(0,.9,r))+.5*Math.sin(Math.PI*e)*a;}return o;};
 const runTo=(d,r,hand)=>{const g=goOf(d),k=st(-.06,0,g);run.visible=own.uRun.value.w>0;if(!run.visible)return;for(let i=0;i<TAIL;i++){const b=i/TAIL,back=i*.0034;if(r>0)lightAt(1,Math.max(0,r-.009*i),W1);else wayAt(clamp(g-back,0,1),W1);const on=i?(r>0||g-back>0? .26*(1-b)**1.4:0):1;run.at.iPos.set([W1[0],W1[1],W1[2],.115*(i? .62-.42*b:1)],4*i);run.at.iCol[4*i+3]=Math.round(255*.62*k*on*(i&&r>0?1-st(.75,1,r):1)*hand);}run.sent();};
 const mixHex=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
 const mood0={top:'#1a1010',low:'#0a0707',pool:'#46292a',size:1,up:.05};
 const NIGHT={top:'#0a090f',low:'#06060a',pool:'#1a1822',size:.95,up:.1},steps=to=>Array.from({length:25},(_,i)=>{const t=i/24;return i?{top:mixHex(mood0.top,to.top,t),low:mixHex(mood0.low,to.low,t),pool:mixHex(mood0.pool,to.pool,t),size:lerp(1,to.size,t),up:lerp(.05,to.up,t)}:mood0;}),NIGHTS=steps(NIGHT);
 const XRM={at:[.34,-.09,-1.70],most:.88},viewX=(t,x)=>(typeof APP!=='undefined'&&APP.mode==='story'&&typeof storyCam==='function'?storyCam(t)[3]:x);
 const stand=(w,y,r,t)=>{const q=st(0,.35,y),k=r>0?1-st(.05,1,r):1,R=lerp(lerp(.645,.80,w),.75,q),tx=w>0?viewX(t,.93):.99;XRM.most=lerp(.88,lerp(.88,.77,q),k);XRM.at[0]=lerp(.34,lerp(.20*w,.42,q)+(tx-.09)*R,k);};
 return Object.assign(set,{
 mood:mood0,
 params:{mark_gold:0,mark_white:0,mark_diary:0,mark_rise:0},
 update(P,t){
 const g=clamp(P.mark_gold,0,1),w=clamp(P.mark_white,0,1),s=w>0?2*w:2*g,o0=w>0?2:0,k=Math.min(1,Math.floor(s)),u=s-k,W=uW.value;
 W.fill(0);const a=u*u*u,b=u*u,w0=.5*(-a+2*b-u),w1=.5*(3*a-5*b+2),w2=.5*(-3*a+4*b+u),w3=.5*(a-b);
 if(k)W[o0]+=w0;else{W[o0]+=2*w0;W[o0+1]-=w0;}W[o0+k]+=w1;W[o0+k+1]+=w2;if(k){W[o0+2]+=2*w3;W[o0+1]-=w3;}else W[o0+2]+=w3;
 uSt.value.set(g,w,0,t);{const W=w>0||P.mark_diary>0;body[0].visible=bed[0].visible=!W;body[1].visible=bed[1].visible=W;}
 {const d=clamp(P.mark_diary,0,1),r=clamp(P.mark_rise,0,1),hand=1-clamp(P.mark_rise-1,0,1),k=goOf(d);stand(w,d,r,t);uDi.value=d;fibs.visible=g<.3;own.uGo.value=d>0?k:-1;lightAt(d,r,W0);own.uRun.value.set(W0[0],W0[1],W0[2],d>0?st(-.06,0,k)*hand:0);runTo(d,r,hand);}
 set.mood=NIGHTS[Math.round(24*st(0,.3,P.mark_diary))];
 const y=st(0,.3,P.mark_diary);fx.gain(1-.14*y,1-.30*y,1,1);
 },
 anchors:{body:[c4[0],c4[1]+.30,c4[2]+.1],scar:[c4[0],c4[1]+.12,c4[2]+.05],clot:[c4[0],c4[1],c4[2]-.1],old:mid(OLD[0]),old2:mid(OLD[1]),center:[c4[0]+UP[0],c4[1]+UP[1],c4[2]+UP[2]-.08]},
 labels:[],
 cam:{default:[-4,5,4.9,0,0,0],all:[-4,5,6.5,0,0,0],near:[10,10,3.5,c4[0]-.05,c4[1],c4[2]],scar:[-6,8,1.90,c4[0]-.12,c4[1]+.02,c4[2]],diary:[-4,5,4.9,0,0,0],read:[-8,5,3.0,.46,-.10,c4[2]],reads:[3,5,3.0,.32,-.12,c4[2]]},
 controls:[],xr:XRM,
 explore:()=>({mark_gold:1,mark_white:0,mark_diary:0,mark_rise:0}),
 api:()=>({old:i=>mid(OLD[((i%NO)+NO)%NO]),n:NO,lamp:()=>LAMP.slice()}),
 });
});
SETS.mark.prep=ms=>{const a=MODELS.prep('mark organ',ms);return a;};
SETS.people=calmParts(function*(K){
 const{THREE,clamp,smooth,lerp}=K,set=K.newSet('people'),fx=FX.of(set),M=MODELS.meta('people'),r=K.rng(255),GR=OVARY3D_DATA.groups,N=GR.reduce((s,g)=>s+g.n,0),EYE=1.35,BACK=2,D2R=Math.PI/180;
 fx.gain(1,1,1,1).fog(9,0);
 yield;
 const HALF=160,GAP=2.6,ROWS=6,P=[],Y0=[0,.42,.90,1.42,1.96,2.52],E0=[0,3.28,3.70,4.10,4.46,4.80,5.35],sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
 const yOf=(k,a)=>(k?(Y0[k]+(.03+.012*k)*Math.sin(2*a+1.7*k)+.025*Math.sin(5*a+2.9*k))*(1-.93*sm(147*D2R,181*D2R,Math.abs(a))):0),eOf=(k,a)=>E0[k]+(k>5?0:.055*Math.sin(3*a+2.3*k)+.025*Math.sin(7*a+1.1*k));
 {const all=N+GAP*(GR.length-1),A=u=>(-HALF+2*HALF*u/all)*D2R;let u0=0;
 for(const g of GR){const mine=[];for(let i=0;i<g.n;i++){if(!(i&3))yield;let best=null,far=-1;for(let c=0;c<200;c++){const row=Math.floor(ROWS*r())%ROWS,a=A(u0+(g.n+.5)*r()+.9*Math.sin(row*2.1+u0)),R=row?eOf(row,a)+(row<3? .10+.15*r():.085+.05*r()):2.86+.28*r();let d=9;for(let k=Math.max(0,P.length-46);k<P.length;k++){const q=P[k];d=Math.min(d,Math.hypot((a-q.a0)*Math.min(R,q.R),(row-q.row)*.34));}if(d>far){far=d;best={row,R,a0:a};}}P.push(best);mine.push(best);}mine.sort((p,q)=>p.a0-q.a0).forEach((p,i)=>{p.k=(u0+i+.5)/all;});u0+=g.n+GAP;}
 for(const p of P){p.x=p.R*Math.sin(p.a0);p.z=-p.R*Math.cos(p.a0);p.y=yOf(p.row,p.a0);p.a=-p.a0+.30*(r()-.5);p.s=.02+.98*r();p.side=r()<.5?-1:1;p.lo=p.row?eOf(p.row,p.a0)+.014:0;p.hi=eOf(p.row+1,p.a0)-.004;p.sl=(yOf(p.row,p.a0+.02)-yOf(p.row,p.a0-.02))/(.04*p.R);}P.sort((p,q)=>p.k-q.k);for(const p of P)p.on=clamp(p.k+.07*(r()-.5),0,1);}
 const FOL=P.reduce((b,p,i)=>(p.row===1&&Math.abs(p.a0+116*D2R)<Math.abs(P[b].a0+116*D2R)||P[b].row!==1?i:b),0);
 {const J=P.map((_,i)=>i);for(let i=0;i<N;i++){const j=clamp(i+Math.round((r()-.5)*150),0,N-1),t=J[i];J[i]=J[j];J[j]=t;}P.forEach((p,i)=>{const q=P[J[i]];p.j=[q.a0-p.a0,q.R,q.y,r()];});}
 const uOn={value:1},uRing={value:1},uDim={value:1},uDown={value:EYE},uTurn={value:0},uHere={value:1},uSort={value:1},uWave={value:-1},uGive={value:0},uTo={value:new THREE.Vector4(0,0,0,1)},uFrom={value:new THREE.Vector4(0,1,0,0)},uAges={value:0},U={uOn,uRing,uDim,uDown,uTurn,uHere,uSort,uWave,uGive,uTo,uFrom,uAges};
 const HEAD=`
uniform float uOn, uRing, uDim, uDown, uTurn, uHere, uSort, uWave, uGive, uAges; uniform vec4 uFrom, uTo;
const vec3 WARM = vec3(1.0, 0.66, 0.30);
float wayTo(float k) { float d = abs(k - uFrom.x); return d < 1e-4 ? 0.0 : 0.114 + 0.836 * d * uFrom.y; }
float lampAt(float k) { k = wayTo(k); return smoothstep(k, k + 0.05, uOn); }
float fillAt(float k) { return clamp((uOn - wayTo(k) - 0.012) / 0.038, 0.0, 1.0); }

float runAt(float k) { float d = uAges * 1.12 - 0.06 - k; return exp2(-abs(d) * (d > 0.0 ? 26.0 : 70.0)) * step(0.001, uAges) * step(uAges, 0.999); }

vec2 waveAt(float k) { if (uWave < 0.0) return vec2(mix(1.0, 0.40, smoothstep(-1.0, 0.0, uWave)), 0.0); float d = uWave * 1.16 - 0.05 - k, on = smoothstep(-0.012, 0.016, d); return vec2(mix(0.40, 1.05 + 2.5 * exp2(-max(d, 0.0) * 22.0), on), smoothstep(0.0, 0.05, d)); }
float goAt(float k, float s) { float q = clamp(uGive * 1.9 - 0.55 * k - 0.35 * s, 0.0, 1.0); return q; }
float breath(float s) { return 1.0 + 0.05 * sin(uT * (0.90 + 0.35 * s) + s * 40.0); }

float sideAt(vec2 p) { return uFrom.z > 0.5 ? mix(1.0 - smoothstep(0.3, 1.5, cos(uTurn) * p.y - sin(uTurn) * p.x), 1.0, smoothstep(0.55, 0.90, uOn)) : 1.0; }
`;
 yield;
 const ring=[],NUM=(()=>{const cv=document.createElement('canvas'),x=cv.getContext('2d'),C=168;cv.width=6*C;cv.height=C;x.fillStyle='#000';x.fillRect(0,0,cv.width,C);x.strokeStyle='#fff';x.lineWidth=6.5;x.lineCap='round';x.lineJoin='round';
 const G={0:'M30 6C10 6 6 28 6 50C6 72 10 94 30 94C50 94 54 72 54 50C54 28 50 6 30 6Z',2:'M8 29C8 -1 52 -1 52 28C52 50 8 70 8 94L54 94',3:'M9 17C16 2 50 0 50 27C50 43 36 48 25 48C40 48 54 54 54 71C54 98 14 101 7 80',4:'M43 94L43 6L6 67L56 67',5:'M50 6L16 6L12 45C24 33 54 36 54 64C54 98 16 101 7 82',6:'M46 8C22 14 7 42 7 66C7 84 17 94 31 94C45 94 54 84 54 68C54 38 14 40 7 64',7:'M7 6L54 6L24 94'};
 for(let i=0;i<6;i++)[i+2,0].forEach((d,k)=>{x.save();x.translate(i*C+17+72*k,26);x.scale(1.06,1.17);x.stroke(new Path2D(G[d]));x.restore();});
 const t=new THREE.CanvasTexture(cv);t.anisotropy=8;return t;})();
 const kOf=age=>{const all=N+GAP*(GR.length-1);let u=0;for(const g of GR){if(age<=g.to||g===GR[GR.length-1])return clamp(u+g.n*clamp((age-g.from)/(g.to-g.from),0,1),0,all)/all;u+=g.n+GAP;}},AK=[20,30,40,50,60,70].map(kOf);AK[0]=.012;AK[5]=.988;
 const uNum={uNu:{value:AK.map(()=>new THREE.Vector4())},uNuK:{value:AK},uNuS:{value:new THREE.Vector2(.42,.74)},uAge0:{value:new THREE.Vector2(AK[0],AK[5])}};
 function ages(w,hs){const c=Math.cos(w),n=Math.sin(w),R=hs?2.14:2.02;uNum.uNuS.value.set(hs? .46:.74,hs? .80:1.20);AK.forEach((k,i)=>{const a=(k-.5)*2*HALF*D2R,x=Math.sin(a),z=-Math.cos(a);uNum.uNu.value[i].set(R*x,R*z,hs?x:n,hs?z:-c);});}
 yield;
 {const ns=180,Q=[],V=[],S=[],I=[],strip=L=>{const at=Q.length/3;L.forEach((f,i)=>{for(let j=0;j<ns;j++){const a=j/ns*2*Math.PI,[R,y,up,lip,kind]=f(a>Math.PI?a-2*Math.PI:a);Q.push(R*Math.sin(a),y,-R*Math.cos(a));V.push(up?0:-Math.sin(a),up,up?0:Math.cos(a));S.push(lip,kind);if(i){const b=at+(i-1)*ns+j,c=at+(i-1)*ns+(j+1)%ns;I.push(b,c,b+ns,c,c+ns,b+ns);}}});};
 strip([0,1.4,2.4,0].map((R,i)=>a=>[i===3?eOf(1,a):R,0,1,0,0]));
 for(let k=1;k<ROWS;k++){strip([a=>[eOf(k,a),yOf(k-1,a),0,yOf(k,a)-yOf(k-1,a),k],a=>[eOf(k,a),yOf(k,a)-.010,0,.010,k],a=>[eOf(k,a)+.010,yOf(k,a),1,0,k],a=>[eOf(k+1,a),yOf(k,a),1,eOf(k,a)-eOf(k+1,a),k]]);}
 strip([[5.35,1],[6.6,.86],[9,.4],[12.4,0]].map(([R,h])=>a=>[R,yOf(5,a)*h,1,0,9]).concat([[12.6,1.5],[12.6,2.4],[12.4,3.8],[11.7,6],[10.2,8.6],[7.6,11],[4,12.6],[0,13.1]].map(([R,y])=>()=>[R,y,1,0,9])));
 const TW=1024,T=new Float32Array(TW*8);for(const p of P){if(loadLate())yield;const c=Math.cos(p.a),n=Math.sin(p.a),lx=p.x+c*p.side*(.058+.014*p.s)+n*.066,lz=p.z-n*p.side*(.058+.014*p.s)+c*.066,la=Math.atan2(lx,-lz),lr=Math.hypot(lx,lz);for(let j=-60;j<=60;j++){const i=Math.round((la/(2*Math.PI)+.5)*TW)+j,d=((i+.5)/TW-.5-la/(2*Math.PI))*2*Math.PI*lr,m=((i%TW)+TW)%TW;T[p.row*TW+m]+=.72*Math.exp(-d*d*46)+.28*Math.exp(-d*d*420);}}
 const px=new Uint8Array(4*TW*8);for(let i=0;i<TW*8;i++)px[4*i]=255*Math.min(1,T[i]);const tex=new THREE.DataTexture(px,TW,8,THREE.RGBAFormat);tex.magFilter=tex.minFilter=THREE.LinearFilter;tex.wrapS=THREE.RepeatWrapping;tex.needsUpdate=true;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(V,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(S,2));g.setIndex(I);
 const m=FX.solid(set,{geo:g,side:THREE.FrontSide,uniforms:Object.assign({uFlames:{value:tex},uNumT:{value:NUM}},uNum,U),head:'STEP_V\nvarying vec2 vS;\n'+HEAD,fhead:'uniform sampler2D uFlames, uNumT; uniform vec4 uNu[6]; uniform vec2 uNuS, uAge0; uniform float uNuK[6];',move:'vS = aS; if (uFrom.w > 0.998 || uAR > 0.5 && (aS.y > 0.5 || uAges <= 0.0)) on = 0.0;',body:`
float R = length(vP.xz), A = atan(vP.x, -vP.z), k = A / ${(2*HALF*D2R).toFixed(5)} + 0.5, L = lampAt(clamp(k, 0.0, 1.0)) * smoothstep(-0.02, 0.0, k) * smoothstep(1.02, 1.0, k) * uDim * mix(waveAt(k).x, 0.25, smoothstep(0.2, 0.9, uGive)) * mix(0.30, 1.0, uSort), e = 1.0 - max(V.y, 0.0), fr = 0.04 + 0.96 * e * e * e * e * e; vec3 c;
if (vS.y < 8.5) {
float row = floor(vS.y + 0.5), fl = texture2D(uFlames, vec2(A / 6.28318530718 + 0.5, (row + 0.5) / 8.0)).r, un = row > 0.5 ? texture2D(uFlames, vec2(A / 6.28318530718 + 0.5, (row - 0.5) / 8.0)).r : 0.0, dn = max(vS.x, 0.0), bk = row > 0.5 ? max(-vS.x, 0.0) : 6.0 * abs(R - 2.92), up = smoothstep(0.3, 0.8, abs(m.n.y));
c = vec3(0.0028, 0.0046, 0.0098) + vec3(0.0036, 0.0064, 0.0140) * fr * up;
c += WARM * (L * (fl * mix(0.105 * exp2(-dn * 15.0) + 0.0140 * exp2(-dn * 3.6), 0.012 * exp2(-bk * 5.0), up) + un * (1.0 - up) * 0.022 * exp2(-max(0.40 - dn, 0.0) * 7.0)));
if (uAges > 0.0 && vS.y < 0.5) {
float go = uAges * 1.12 - 0.06, dl = abs(R - 2.68) / 0.0055, in_ = smoothstep(uAge0.x - 0.004, uAge0.x, k) * smoothstep(uAge0.y + 0.004, uAge0.y, k) * smoothstep(0.0, 0.01, go - k), aw = fwidth(R) / 0.0055; float ink = in_ * (0.34 * (1.0 - smoothstep(1.0, 1.0 + 1.5 * aw, dl)) / max(1.0, 0.45 * aw) + 0.018 * exp2(-dl * 0.10)), run = runAt(k) * exp2(-dl * 0.055);
for (int i = 0; i < 6; i++) { vec2 d = vP.xz - uNu[i].xy, u = vec2(dot(d, vec2(-uNu[i].w, uNu[i].z)), dot(d, uNu[i].zw)) / uNuS; if (abs(u.x) < 0.5 && abs(u.y) < 0.5) { float on_ = smoothstep(0.0, 0.05, go - uNuK[i]); u += 0.5; vec2 at = vec2((float(i) + clamp(u.x, 0.02, 0.98)) / 6.0, u.y), gx = dFdx(u) * vec2(0.1667, 1.0), gy = dFdy(u) * vec2(0.1667, 1.0); vec2 e2_ = min(u, 1.0 - u); ink += on_ * (0.62 * textureGrad(uNumT, at, gx, gy).r + 0.10 * (textureLod(uNumT, at, 3.0).r + textureLod(uNumT, at, 4.0).r) * smoothstep(0.0, 0.22, min(e2_.x, e2_.y))) * (1.0 + 1.5 * exp2(-max(go - uNuK[i], 0.0) * 14.0) * step(uAges, 0.999)); } }
vec3 li = vec3(1.0, 0.77, 0.52) * (ink + 0.5 * run) * uDim * (1.0 - smoothstep(0.15, 0.75, uGive)); c += li; if (uAR > 0.5) { li = fxFin(li) * uA * (1.0 - uFrom.w); gl_FragColor = vec4(li, max(li.r, li.g) * 0.55); return; } }
else if (uAR > 0.5) discard; }
else {
float el = (vP.y - uDown) / length(vec2(R, vP.y - uDown)), over = max(el - 0.27, 0.0); c = mix(vec3(0.0050, 0.0092, 0.0205), vec3(0.0022, 0.0038, 0.0094), smoothstep(0.0, 0.80, el));
c += vec3(0.66, 0.37, 0.19) * ((0.020 * exp2(-over * 24.0) + 0.0036 * exp2(-over * 7.5)) * smoothstep(5.0, 8.0, R) * uDim * smoothstep(-0.04, 0.28, uOn - 0.80 * wayTo(clamp(k, 0.0, 1.0))) * smoothstep(0.10, 0.24, uOn) *
smoothstep(-0.05, 0.06, k) * smoothstep(1.05, 0.94, k)); c = mix(vec3(0.0028, 0.0046, 0.0098), c, smoothstep(5.4, 11.5, R) * step(vP.y, 1.4) + step(1.4, vP.y) * smoothstep(5.4, 6.6, R + max(vP.y - 2.6, 0.0) * 9.0)); }
float ho = vOn * uHere * (1.0 - uFrom.w) * sideAt(vP.xz), nz = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); gl_FragColor = vec4(fxFin(c) + (nz - 0.5) / 255.0 * uFin, 1.0) * ho; return;`});
 FX.over(m);m.depthWrite=true;
 m.vertexShader=m.vertexShader.replace('STEP_V','attribute vec2 aS;').replace(/}\s*$/,'  if (uFrom.z > 0.5 && on > 0.5) gl_Position.z = mix(gl_Position.w * 0.9999, gl_Position.z, smoothstep(0.0, 0.45, sideAt(vP.xz)));\n}\n');m.fragmentShader=m.fragmentShader.replace('STEP_V','');
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=-80;set.group.add(e);ring.push(e);}
 yield;
 const PO=MODELS.arr('people','pos'),NO=MODELS.arr('people','nrm'),IX=MODELS.arr('people','idx'),tiles=[];
 for(let i=0;i<N;i++){let t=0;for(let q=0;q<80;q++){t=clamp(Math.round((i+.5)/N*64-.5+(r()-.5)*(13+q*.1)),0,63);if(!tiles.slice(-9).some(b=>(b&63)===t))break;}tiles.push(t+64*Math.floor(4*r()));}
 const NS=N-1,LO=new Float32Array(NS),IJ=new Float32Array(4*NS);
 const order=P.map((_,i)=>i).filter(i=>i!==FOL).sort((a,b)=>Math.hypot(P[b].x,P[b].z)-Math.hypot(P[a].x,P[a].z));
 const slab=(n,fill)=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(PO),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(NO),3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(IX),1));const A=new Float32Array(4*n),B=new Float32Array(4*n);for(let i=0;i<n;i++)fill(i,A,B);g.setAttribute('iP',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('iS',new THREE.InstancedBufferAttribute(B,4));g.instanceCount=n;return g;};
 const RING=slab(NS,(i,A,B)=>{const p=P[order[i]];A.set([p.x,p.y,p.z,p.a],4*i);B.set([p.on,tiles[order[i]],p.s*p.side,0],4*i);LO[i]=p.lo;IJ.set(p.j,4*i);});RING.setAttribute('iLo',new THREE.InstancedBufferAttribute(LO,1));RING.setAttribute('iJ',new THREE.InstancedBufferAttribute(IJ,4));
 const H=M.H,FROST=H*.845,GLASS=`
uniform sampler2D uTissue; varying vec3 vQ, vL, vE; varying vec2 vR; flat varying vec4 vI; flat varying vec3 vWv;
vec4 fxSlide(float lit, float full, float clean) {
float s = abs(vI.z), side = sign(vI.z), y = vQ.y, x = vQ.x, px = max(fwidth(vQ.x), fwidth(vQ.y)) + 1e-6, face = smoothstep(0.75, 0.95, abs(vL.z)), up = smoothstep(full * ${(1.3*H).toFixed(3)} + 0.001, full * ${(1.3*H).toFixed(3)} - 0.12, y);
vec3 I = normalize(vQ - vE), lp = vec3(side * (0.058 + 0.014 * s), 0.024, 0.066), w = lp - vQ; float lx = abs(x - lp.x), way = lx + y;
vec2 b = max(vec2(${(M.W/2).toFixed(4)} - abs(x), ${H.toFixed(4)} - y), 0.0); float foot = smoothstep(0.004, 0.030, y), bd = min(b.x, b.y);

float line = max((1.0 - smoothstep(0.0012 + 0.5 * px, 0.0030 + 1.3 * px, bd)) * min(1.0, 0.0042 / px + 0.35) * mix(0.25, 1.0, foot), (1.0 - face) * foot), bleed = exp2(-bd * 150.0), run = exp2(-way * 6.5), uneven = 0.78 + 0.22 * sin(y * 23.0 + s * 60.0) * sin(y * 9.0 + s * 31.0 + x * 40.0);
vec3 ec = mix(vec3(0.34, 0.62, 0.60), vec3(1.0, 0.68, 0.34), clamp(1.25 * run, 0.0, 1.0)) * ((0.095 + 1.5 * run * run + 0.30 * run) * uneven);
vec3 c = ec * (line + 0.13 * bleed * face) * up * lit; float a = line * 0.45 * up;

float gn = fract(sin(dot(floor(vQ.xy * 900.0), vec2(12.9898, 78.233)) + s * 9.0) * 43758.5453), gk = clamp(0.0011 / px, 0.0, 1.0), cl = sin(x * 61.0 + s * 40.0 + 2.0 * sin(y * 43.0 + s * 17.0)) * sin(y * 74.0 - s * 23.0 + x * 30.0), fd = y - ${FROST.toFixed(4)}, fe = smoothstep(-0.0045, 0.0045, fd + 0.0016 * (gn - 0.5) * gk + 0.0007 * cl) * face * (1.0 - line), lift = max(fd, 0.0), body = 0.86 + 0.14 * cl + 0.34 * (gn - 0.5) * gk;
c += mix(vec3(0.42, 0.55, 0.62), vec3(1.0, 0.70, 0.42), 0.30 + 0.62 * exp2(-lift * 26.0)) * ((0.012 + 0.125 * exp2(-lift * 30.0) + 0.040 * exp2(-lift * 9.0) + 0.060 * exp2(-b.x * 150.0) + 0.035 * exp2(-b.y * 130.0)) * body * (0.75 + 0.5 * exp2(-lx * 22.0)) * fe * up * lit); a += (0.13 + 0.10 * exp2(-lift * 30.0)) * fe * up;

if (clean < 0.5) { vec2 q = vec2(x, y - ${(H*.43).toFixed(4)}), cg = vec2(${(M.W/2-.0095).toFixed(4)}, ${(H*.255).toFixed(4)}) - abs(q); float cd = abs(min(cg.x, cg.y)); c += ec * ((1.0 - smoothstep(0.2 * px, 1.4 * px, cd)) * min(1.0, 0.0022 / px) * face * 0.30 * up * lit);
float id = floor(vI.y + 0.5), fl = floor(id / 64.0), t8 = mod(id, 8.0), t9 = floor(mod(id, 64.0) / 8.0), ta = (s - 0.5) * 0.12; q -= vec2(fract(s * 29.0) - 0.5, (fract(s * 53.0) - 0.5) * 2.0) * 0.007; vec2 u = vec2(cos(ta) * q.x - sin(ta) * q.y, sin(ta) * q.x + cos(ta) * q.y) / vec2(${((M.W/2-.0095)*2*.985).toFixed(4)}, ${(H*.51*.985).toFixed(4)}); if (mod(fl, 2.0) > 0.5) u.x = -u.x; if (fl > 1.5) u.y = -u.y;
vec4 t = texture2D(uTissue, vec2((clamp(u.x, -0.5, 0.5) * 0.985 + 0.5 + t8) / 8.0, 1.0 - (clamp(u.y, -0.5, 0.5) * 0.985 + 0.5 + t9) / 8.0)); float la = t.a * face * (1.0 - line) * step(max(abs(u.x), abs(u.y)), 0.5); vec3 tc = t.rgb * t.rgb; tc = mix(vec3(dot(tc, vec3(0.3, 0.5, 0.2))), tc, 0.92) * 1.12; { float old = vWv.y * smoothstep(0.02, 0.95, vWv.z); tc = mix(tc, (0.30 + 0.85 * dot(tc, vec3(0.3, 0.5, 0.2))) * vec3(1.0, 0.90, 0.74), 0.88 * old); ec = mix(ec, dot(ec, vec3(0.4)) * vec3(1.0, 0.93, 0.80), 0.7 * old); } la *= TIS;
float near = 0.0042 / (dot(w, w) + 0.0060); c = c * (1.0 - 0.8 * la) + tc * (vec3(1.0, 0.75, 0.50) * (1.30 * near + 0.085) + vec3(0.030, 0.050, 0.085)) * (la * up * lit); a = mix(a, 0.72, la * up); }

float cz = abs(I.z), f = 1.0 - cz; f = (0.045 + 0.955 * f * f * f * f * f) * smoothstep(0.0, 0.10, cz); vec3 R = vec3(I.xy, -I.z);
if (clean < 0.5) { float t = max(dot(w, R), 0.0), d2 = dot(w, w) - t * t; vec3 w2 = w + vec3(0.0, 0.0, 0.017); float t2 = max(dot(w2, R), 0.0), d3 = dot(w2, w2) - t2 * t2; c += vec3(1.0, 0.70, 0.38) * ((exp2(-d2 * 9000.0) * 1.5 + 0.10 * exp2(-d2 * 700.0) + exp2(-d3 * 12000.0) * 0.6) * f * 2.6 * smoothstep(0.05, 0.22, cz) * face * step(0.0, vL.z) * up * lit); }
float sh = exp2(-pow((R.x * 0.9 + R.y * 0.55 + (s - 0.5) * 0.7) * 3.2, 2.0)); c += vec3(0.07, 0.10, 0.155) * (f * (0.5 + 2.6 * sh * fract(s * 17.0))) * face * up * (0.5 + 0.5 * lit); a += f * 0.3 * up * face;
return vec4(c, min(a, 1.0));
}
`,SV='attribute vec4 iP, iS, iJ; attribute float iLo;',ST={uTissue:{value:MODELS.tex('people','tissue')}};
 const PUT=`
float full = fillAt(iS.x), q0 = 1.0, tw = iP.w; vec3 at0 = iP.xyz;
if (uSort < 1.0) { q0 = clamp(uSort * 1.7 - 0.7 * iJ.w, 0.0, 1.0); q0 = q0 * q0 * (3.0 - 2.0 * q0); float A1 = atan(iP.x, -iP.z) + iJ.x * (1.0 - q0), up = sin(3.14159 * q0), RR = mix(iJ.y, length(iP.xz), q0) - 0.35 * up * fract(iJ.w * 5.3); at0 = vec3(RR * sin(A1), mix(iJ.z, iP.y, q0) + (0.22 + 0.40 * fract(iJ.w * 9.1)) * up, -RR * cos(A1)); tw -= iJ.x * (1.0 - q0) - 0.9 * up * (iJ.w - 0.5); }
{ vec2 wv = waveAt(iS.x); vWv = vec3((wv.x + 1.6 * runAt(iS.x)) * breath(abs(iS.z)) * uDim * mix(1.0, 0.42, smoothstep(0.0, 0.5, goAt(iS.x, abs(iS.z)))) * (uSort < 1.0 && uWave < 0.0 ? mix(1.0, mix(0.90, 0.40, q0) + 0.90 * sin(3.14159 * q0), smoothstep(0.0, 1.0, -uWave)) : 1.0), wv.y, iS.x); }
float ca = cos(tw), sa = sin(tw); vQ = vec3(position.x, position.y + ${(H/2).toFixed(4)}, position.z); vL = normal; vI = iS;
vec3 g = vec3(ca * vQ.x + sa * vQ.z, vQ.y, -sa * vQ.x + ca * vQ.z); float st = iP.y; n = vec3(ca * normal.x + sa * normal.z, normal.y, -sa * normal.x + ca * normal.z); if (full <= 0.0 || uFrom.w > 0.998) on = 0.0; vR = vec2(full, (1.0 - uFrom.w) * (uAR > 0.5 ? smoothstep(0.02, 0.60, uDim) : 1.0) * (1.0 - smoothstep(0.25, 0.62, uGive)) * (uFrom.z > 0.5 ? smoothstep(1.0, 1.9, distance(fxEye(), at0 + vec3(0.0, 0.25, 0.0))) * sideAt(at0.xz) : 1.0)); { vec3 e = fxEye() - at0; vE = vec3(ca * e.x - sa * e.z, e.y, sa * e.x + ca * e.z); }`;
 const glassy=(g,o)=>{const m=FX.solid(set,{geo:g,uniforms:Object.assign({},U,ST,o.uniforms),head:'PEOPLE_V\n'+(o.uniforms&&o.uniforms.uTis?'uniform float uTis;\n#define TIS uTis\n':'#define TIS 1.0\n')+HEAD+GLASS,move:o.move,last:o.last,body:o.body,side:o.side});m.vertexShader=m.vertexShader.replace('PEOPLE_V','#define fwidth(x) 0.0\n'+SV);m.fragmentShader=m.fragmentShader.replace('PEOPLE_V','');return m;};
 {const m=FX.over(glassy(RING,{move:PUT+' p = at0 + g;',body:'vec4 s = fxSlide(vWv.x, vR.x, 0.0); gl_FragColor = vec4(fxFin(s.rgb * uA), s.a * uA) * vR.y; return;'})),e=new THREE.Mesh(RING,m);e.frustumCulled=false;e.renderOrder=47;set.group.add(e);ring.push(e);}
 {
 const m=FX.add(glassy(RING,{side:THREE.BackSide,move:PUT+' vQ.y = min(vQ.y, 0.17); g.y = vQ.y; vE.y = -vE.y; vec3 mq = vec3(at0.x, st - g.y, at0.z) + vec3(g.x, 0.0, g.z), ey = fxEye(); float ms = (ey.y - st) / max(ey.y - mq.y, 1e-3); p = mix(ey, mq, ms); p.y = st + 0.0015; n.y = -n.y; if (uAR > 0.5 || ey.y < st + 0.12 || q0 < 1.0) on = 0.0; vR.y = iLo;',
 body:'if (length(vP.xz) < vR.y) discard; float e = 1.0 - max(V.y, 0.0), fr = 0.10 + 0.90 * e * e * e * e, dn = 1.0 - vQ.y / 0.17; vec4 s = fxSlide(vWv.x, vR.x, 0.0); gl_FragColor = vec4(fxFin(s.rgb * (fr * 1.1 * uA * (1.0 - uFrom.w) * (1.0 - smoothstep(0.25, 0.62, uGive)) * sideAt(vP.xz) * dn * dn)), 0.0); return;'})),e=new THREE.Mesh(RING,m);e.frustumCulled=false;e.renderOrder=43;ring.push(e);m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-20;set.group.add(e);}
 yield;
 const LV=Float32Array.from({length:4*N}),FV=new Float32Array(N),at=i=>{const p=P[i],c=Math.cos(p.a),s=Math.sin(p.a),x=p.side*(.058+.014*p.s),z=.066;return[p.x+c*x+s*z,p.y,p.z-s*x+c*z];};
 P.forEach((p,i)=>{FV[i]=i===FOL?1:0;LV.set([p.on,p.s,p.y,i/N],4*i);});
 const give=(g,two)=>{const a=new Float32Array(4*N*(two?2:1)),b=new Float32Array(a.length/4);for(let k=0;k<(two?2:1);k++){a.set(LV,4*N*k);b.set(FV,N*k);}if(two)for(let i=N;i<2*N;i++)a[4*i+3]=2;g.setAttribute('iL',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('iF',new THREE.InstancedBufferAttribute(b,1));};
 const vonly=m=>{m.vertexShader=m.vertexShader.replace('PEOPLE_L','attribute vec4 iL; attribute float iF;');m.fragmentShader=m.fragmentShader.replace('PEOPLE_L','');};
 const glow=FX.glow(set,2*N,{light:1,fall:9,uniforms:Object.assign({uHand:{value:new THREE.Vector4()}},U),head:'PEOPLE_L\nvarying float vGo; uniform vec4 uHand;   // (uHand: where the one that is followed has gone, and how far)\n'+HEAD,body:`{ vec2 p = vQ * 0.095 - vec2(0.0, 0.004); c *= mix(1.0, smoothstep(-0.026, 0.012, p.y), vGo); float u = clamp((p.y + 0.013) / 0.036, 0.0, 1.0), hw = 0.0205 * sqrt(u) * pow(1.0 - u, 0.72), aa = 0.0012 + fwidth(p.x), k = smoothstep(hw + aa, hw - aa, abs(p.x)) * step(0.001, u) * step(u, 0.999); c = c * 0.55 + vC * vec3(1.0, 0.92, 0.80) * (k * (2.4 + 3.6 * exp2(-pow(abs(p.x) / (hw + 1e-4), 2.0) * 3.0 - pow((u - 0.34) * 2.6, 2.0)))); }`,move:`float lamp = lampAt(iL.x); bool gold = iF > 0.5; float give = goAt(iL.x, iL.y), gg = give * give * (3.0 - 2.0 * give), rest = uSort < 1.0 ? 0.0 : 1.0;
light *= lamp * breath(iL.y) * (gold ? (uSort < 1.0 || uWave >= 0.0 ? waveAt(iL.x).x : 1.0) : uDim * (1.0 - uFrom.w) * (waveAt(iL.x).x + 1.2 * runAt(iL.x))) * rest; r *= (0.7 + 0.3 * lamp) * (gold ? 1.7 + 0.9 * uHand.w : 1.0); vGo = 1.0; if (gold && uHand.w > 0.0) { P = uHand.xyz; vGo = 0.0; } if (uFrom.z > 0.5 && !gold) light *= smoothstep(0.9, 1.7, distance(fxEye(), P)) * sideAt(P.xz);
if (gg > 0.0) {
float tc = cos(uTurn), ts = sin(uTurn), h1 = fract(iL.y * 91.7) * 2.0 - 1.0, h2 = fract(iL.y * 37.3 + iL.x * 11.0) * 6.2831853, hr = sqrt(1.0 - h1 * h1); vec3 b = vec3(0.86 * h1, 0.50 * hr * sin(h2), 0.40 * hr * cos(h2)) * uTo.w + uTo.xyz - vec3(0.0, 0.0, 2.0), to = vec3(tc * b.x - ts * b.z, b.y + uDown, ts * b.x + tc * b.z), hd = vec3(0.0, uDown, 0.0);
P = mix(P, to, gg); P.y += (0.5 + 0.5 * iL.y) * sin(3.14159 * gg) * 0.6; float hl = length(P - hd); P = hd + (P - hd) * (sqrt(hl * hl + 0.9 * smoothstep(2.0, 0.6, hl)) / max(hl, 1e-3)); vGo = 0.0; r *= 1.0 - 0.45 * gg; light *= (1.0 + 0.8 * gg) * (1.0 - smoothstep(0.90, 1.0, give)); }

if (iL.w > 1.5) { vec3 ey = fxEye(); float st = iL.z; P.y = 2.0 * st - P.y; float s = (ey.y - st) / max(ey.y - P.y, 1e-3); P = mix(ey, P, s); r *= s; light *= 0.26 * (1.0 - smoothstep(0.0, 0.15, gg)) * step(uHand.w, 0.0005 + step(iF, 0.5)); if (uAR > 0.5 || ey.y < st + 0.12) light = 0.0; P += normalize(ey - P) * 0.05; }
else P += normalize(fxEye() - P) * 0.03;`});vonly(glow.material);give(glow.geometry,true);glow.renderOrder=48;
 for(let i=0;i<N;i++){const q=at(i);for(const j of[i,i+N]){glow.at.iPos.set([q[0],q[1]+.020,q[2],.095],4*j);glow.at.iCol.set(i===FOL?[255,190,96,235]:[255,205,138,150],4*j);}}glow.sent();set.group.add(glow);
 {const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,2,1,0,3,2]);const A=new Float32Array(4*N),C=new Float32Array(3*N);for(let i=0;i<N;i++){const q=at(i);A.set([q[0],q[1],q[2],.22],4*i);C.set([P[i].lo-.010,P[i].hi,P[i].sl],3*i);}g.setAttribute('iP',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('iR',new THREE.InstancedBufferAttribute(C,3));give(g);g.instanceCount=N;
 const m=FX.add(FX.solid(set,{geo:g,uniforms:U,head:'LAY_V\n'+HEAD+'varying vec4 vQ;',move:'vQ = vec4(position.xz, iR.xy); float lamp = smoothstep(0.90, 1.0, uSort) * waveAt(iL.x).x * (1.0 - 0.8 * goAt(iL.x, iL.y)) * lampAt(iL.x) * breath(iL.y) * (iF > 0.5 ? 1.3 * (1.0 - smoothstep(0.0, 0.3, 1.0 - uDim)) * smoothstep(0.90, 1.0, uRing) : uDim * (1.0 - uFrom.w)), rr = length(iP.xz); lamp *= sideAt(iP.xz); p = iP.xyz + position * iP.w; p.y += 0.002 + iR.z * dot(position.xz * iP.w, vec2(-iP.z, iP.x) / rr); vTint = lamp; if (lamp <= 0.0 || fxEye().y < iP.y + 0.12) on = 0.0;',body:'float q = dot(vQ.xy, vQ.xy); if (q > 1.0) discard; float R = length(vP.xz); if (R < vQ.z || R > vQ.w) discard; float e = 1.0 - q; e *= e; vec3 c = WARM * (vTint * e * (0.018 * exp2(-q * 2.0) + 0.16 * exp2(-q * 19.0))); gl_FragColor = vec4(fxFin(c * vOn * mix(1.0, 2.4, uAR)), 0.0); return;',side:THREE.DoubleSide}));
 m.vertexShader=m.vertexShader.replace('LAY_V','attribute vec4 iP, iL; attribute float iF; attribute vec3 iR; varying float vTint;');m.fragmentShader=m.fragmentShader.replace('LAY_V','varying float vTint;');m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-8;const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=42;set.group.add(e);ring.push(e);}
 yield;
 const bench=typeof GL!=='undefined'&&GL.sets&&GL.sets.bench&&GL.sets.bench.api?GL.sets.bench.api():null,LIE=Object.assign({at:[.86,-.38,.12],long:.80},bench&&bench.slide),F=P[FOL],ONE=slab(1,(i,A,B)=>{A.fill(0);B.set([0,tiles[FOL],F.s*F.side,0],0);});
 const uOne={uShow:{value:new THREE.Vector4(1,1,0,0)},uTis:{value:1},uInv:{value:new THREE.Matrix4()}};
 const one=new THREE.Mesh(ONE,FX.over(glassy(ONE,{uniforms:uOne,move:`if (uFrom.w > 0.998) on = 0.0; vQ = vec3(position.x, position.y + ${(H/2).toFixed(4)}, position.z); vL = normal; vI = iS; vR = vec2(uShow.x, 0.0); vWv = uShow.yzw; vE = (uInv * vec4(fxEye(), 1.0)).xyz + vec3(0.0, ${(H/2).toFixed(4)}, 0.0);`,
 body:'vec3 nn = normalize(vN); vec4 s = fxSlide(vWv.x, vR.x, 0.0); s.rgb += textureLod(uEnv, reflect(-V, nn), 1.5).rgb * 0.05 * (1.0 - TIS); gl_FragColor = vec4(fxFin(s.rgb * uA), s.a * uA) * (1.0 - uFrom.w); return;'}))),uShow=uOne.uShow.value;one.frustumCulled=false;one.renderOrder=47.5;one.matrixAutoUpdate=false;set.group.add(one);
 for(const k of['vertexShader','fragmentShader'])one.material[k]=one.material[k].replace('void main()','uniform vec4 uShow; uniform mat4 uInv;\nvoid main()');
 const UP=new THREE.Vector3(0,1,0),Q0=new THREE.Quaternion(),Q1=new THREE.Quaternion(),Q2=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0))),QT=new THREE.Quaternion(),E1=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),hand=glow.material.uniforms.uHand.value,Q={x:0,y:0,z:0,s:1,q:1,c:1,n:0};
 const seated=()=>(typeof XR!=='undefined'&&XR.on)||(typeof GL!=='undefined'&&!!GL.seat),sst=(a,b,x)=>smooth(clamp((x-a)/(b-a),0,1)),exp2=x=>Math.pow(2,x);
 function pose(k,down,turn,sort){
 let x=F.x,y=F.y,z=F.z,tw=F.a,q=1;if(sort<1){q=smooth(clamp(sort*1.7-.7*F.j[3],0,1));const A=F.a0+F.j[0]*(1-q),up=Math.sin(Math.PI*q),RR=lerp(F.j[1],F.R,q)-.35*up*((F.j[3]*5.3)%1);x=RR*Math.sin(A);y=lerp(F.j[2],F.y,q)+(.22+.40*((F.j[3]*9.1)%1))*up;z=-RR*Math.cos(A);tw-=F.j[0]*(1-q)-.9*up*(F.j[3]-.5);}
 const u=smooth(k),c=Math.cos(turn),n=Math.sin(turn),wx=c*x+n*z,wz=-n*x+c*z;
 const v=1-u,a=v*v*v,b=3*v*v*u,d=3*v*u*u,e=u*u*u,M1=[wx*.55,down+.10,wz*.55-.35],M2=[.35,down+.12,-BACK+.25],A2=[LIE.at[0],LIE.at[1]+down,LIE.at[2]-BACK];
 const px=a*wx+b*M1[0]+d*M2[0]+e*A2[0],py=a*(y+H/2)+b*M1[1]+d*M2[1]+e*A2[1],pz=a*wz+b*M1[2]+d*M2[2]+e*A2[2],sc=lerp(1,LIE.long/H,sst(.35,1,k));
 Q0.setFromAxisAngle(UP,tw+turn);Q1.setFromEuler(E1.set(-.20,.18,.10));QT.copy(Q0);if(u>0){if(u<.5)QT.slerp(Q1,sst(0,.5,u));else QT.copy(Q1).slerp(Q2,sst(.5,1,u));}
 Q.x=px;Q.y=py;Q.z=pz;Q.s=sc;Q.q=q;Q.c=c;Q.n=n;return Q;
 }
 const PAGE=98;
 const LAMP=OVARY3D_DATA.place.lamp,BULB=[.30,.36,-.80],QS=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.05,.20,.045)),FOOT=new THREE.Vector3(F.side*(.058+.014*F.s)*.4,-H/2+.020,0);
 function take(k,down,turn,sort,wave,on,t,home,up){
 pose(k,down,turn,sort);const{s:sc,q,c,n}=Q;let{x:px,y:py,z:pz}=Q;
 if(home<1){_p.copy(FOOT).applyQuaternion(QS);px=lerp(LAMP[0]-_p.x,px,home);py=lerp(LAMP[1]+down-_p.y,py,home)+.28*Math.sin(Math.PI*home);pz=lerp(LAMP[2]-BACK-_p.z,pz,home);QT.copy(Q0).slerp(QS,1-sst(.1,1,home));}
 one.position.set(c*px-n*pz,py,n*px+c*pz);one.quaternion.setFromAxisAngle(UP,-turn).multiply(QT);one.scale.setScalar(sc);one.updateMatrix();uOne.uInv.value.copy(one.matrix).invert();
 const kk=F.on,dw=wave*1.16-.05-kk,wv=wave<0?1:lerp(.13,.85+2.3*exp2(-Math.max(dw,0)*26),sst(-.012,.016,dw)),out=Math.max(sst(0,.25,k),1-home);
 uShow.set(clamp((on-.012)/.060,0,1),(sort<1?lerp(.62,wave<-.5? .55:.13,q)+.75*Math.sin(Math.PI*q):wv)*(1+.05*Math.sin(t*1.1))*(1+.75*out),wave<0?0:sst(0,.05,dw),kk);uOne.uTis.value=1-sst(.12,.44,k);
 const f=Math.max(sst(0,.3,k),1-sst(.7,1,home));_p.set(F.side*(.058+.014*F.s)*(1-.6*f),-H/2+.020,.066*(1-f)).applyQuaternion(one.quaternion).multiplyScalar(sc).add(one.position);
 if(up>0){const a=Math.sin(Math.PI*up);_p.x=lerp(_p.x,c*BULB[0]-n*(BULB[2]-BACK),up);_p.y=lerp(_p.y,BULB[1]+down,up)+.10*a;_p.z=lerp(_p.z,n*BULB[0]+c*(BULB[2]-BACK),up);}
 hand.set(_p.x,_p.y,_p.z,Math.max(k>.001?Math.max(k,.002):0,home<1? .002+.4*(1-home):0));
 }
 const SEAT=222*D2R;
 const XRP={unit:1,seat:'seat',in:1,over:0,at:undefined,big:undefined,most:undefined};
 const down=()=>(typeof XR!=='undefined'&&XR.on&&GL.world&&GL.rig?clamp(GL.rig.position.y/Math.max(.2,GL.world.scale.y),.8,2):EYE);
 const spot=(deg,y=.75,R=3.4)=>[R*Math.sin(deg*D2R),y,-R*Math.cos(deg*D2R)],YOUNG=spot(-152,1.25),OLD=spot(152,1.25);
 return Object.assign(set,{
 mood:{top:'#04060d',low:'#04070c',pool:'#090f19',size:1.6,up:-.05},
 params:{people_on:0,people_ring:1,people_ages:0,people_left:0,people_pick:0,people_walk:0,people_sort:1,people_wave:-1,people_give:0},
 update(S,t){
 const h=down(),hs=seated(),k=clamp(S.people_pick,0,1),on=clamp(S.people_on,0,1),rg=clamp(S.people_ring,0,1),gone=clamp(S.people_left,0,1),up=smooth(clamp(S.people_left-1,0,1));
 const w=hs?SEAT:D2R*(35*clamp(S.people_walk,-1,1)-PAGE*Math.max(smooth(clamp(k/.5,0,1)),1-sst(.12,.88,on)));
 set.group.position.set(0,-h,BACK);set.group.rotation.y=w;uDown.value=h;uTurn.value=w;ages(w,hs);
 uRing.value=rg;uOn.value=on;uFrom.value.set(F.on,1/Math.max(F.on,1-F.on),hs?0:1,gone);uAges.value=clamp(S.people_ages,0,1);for(const e of ring)e.visible=gone<1;
 uHere.value=sst(0,.34,rg);set.wall=uHere.value*(1-gone);uSort.value=clamp(S.people_sort,0,1);uWave.value=S.people_wave;uGive.value=clamp(S.people_give,0,1);if(!hs)uTo.value.set(0,0,0,1);
 uDim.value=(1-.965*smooth(clamp(k/.45,0,1)))*(hs||!(S.people_sort<1||S.people_wave>=0)?1:1.45);
 take(k,h,w,uSort.value,uWave.value,on,t||0,sst(.24,.97,rg),up);
 {const by=typeof GL!=='undefined'&&GL.sets&&(rg<1?GL.sets.mark:k>0?GL.sets.bench:null),X=by&&by.xr,own=rg<1||k>0;XRP.over=own?1:0;XRP.in=own?sst(.10,.96,rg)*(1-smooth(gone)):1;XRP.at=X?X.at:undefined;XRP.big=X?X.big:undefined;XRP.most=X?X.most:undefined;}
 },
 anchors:{center:[0,EYE,0],young:YOUNG,old:OLD,front:spot(0,.9)},
 labels:[],
 cam:{default:[0,11,8.4,0,.26,1.6],ring:[0,11,8.4,0,.26,1.6],arc:[20,3,3,-2.92,-.90,-.41],whole:[0,30,12.4,0,-.45,1.8],order:[0,25,10.3,0,-.55,1.0],diary:[-4,5,4.9,0,0,0],pick:[0,14,3.7,0,-.05,0],near:[8,10,1.6,-.57,-1.03,-1.46],seat:[0,0,.1,0,0,1.9]},
 xr:XRP,
 controls:[],
 explore:()=>({people_on:1,people_ring:1,people_ages:1,people_left:0,people_pick:0,people_walk:0,people_sort:1,people_wave:-1,people_give:0}),
 api:()=>({n:N,to:(x,y,z,s)=>uTo.value.set(x,y,z,s),groups:GR.map(g=>g.n),stop:(at,q)=>{const h=down(),w=seated()?SEAT:-PAGE*D2R;pose(.5,h,w,1);at.set(Q.x,Q.y-h,Q.z+BACK);q.copy(QT);return Q.s*H;}}),
 });
});
SETS.people.prep=ms=>MODELS.prep('people',ms);
SETS.bench=calmParts(function*(K){
 const{THREE,clamp,lerp}=K,set=K.newSet('bench'),fx=FX.of(set),M=MODELS.meta('bench'),G=n=>MODELS.geo('bench',n),{W,H,SC,bends:BENDS,glsl:PIC,pane:PANE,own:STAINED,XR:PX}=STAIN();
 const{TY,YE,ZE,X0,X1,Z1,X2,Y2,Z2,FW,FH,SLOPE,WL,LAMP,SX,SZ}=M,OFF=.10,SM=FW/W,TURNS=4,LS=FH*.93,f=x=>x.toFixed(4),v1=x=>({value:x}),v4=(...a)=>({value:new THREE.Vector4(...a)}),st=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
 const own=STAINED('y'),uGo=v4(0,0,0,0),uDye=v4(0,0,0,0),uRib=v1(0),uSl=v1(new THREE.Matrix4()),uSi=v1(new THREE.Matrix4()),uGl=v4(0,0,1,1),uUp=v1(0),uNite=v4(1,1,0,0),uCut=v4(0,0,0,0),gone=v1(0),XF=X1+.06,ZF=Z1+.05;
 const sh=new THREE.DataTexture(yield*(function*(){const a=MODELS.arr('bench','shade'),d=new Uint8Array(4*M.NS*M.NT);for(let i=0;i<M.NS*M.NT;i++){if(!(i&8191))yield;d[4*i]=a[2*i];d[4*i+1]=a[2*i+1];d[4*i+3]=255;}return d;})(),M.NS,M.NT,THREE.RGBAFormat);sh.minFilter=sh.magFilter=THREE.LinearFilter;sh.needsUpdate=true;
 const topT=MODELS.tex('bench','top');topT.anisotropy=8;topT.wrapS=topT.wrapT=THREE.MirroredRepeatWrapping;
 yield;
 const NWAY=72,DS=.02,WAYP=(()=>{
 const c=Math.cos(SLOPE),s=Math.sin(SLOPE),P=[],a=[ZE+c*.285+s*.0075,YE-s*.285+c*.0075],b=[.215,WL+.0014],out=[];P.push([ZE+s*.0030,YE+c*.0030]);for(let i=1;i<30;i++)P.push([lerp(P[0][0],a[0],i/30),lerp(P[0][1],a[1],i/30)]);
 for(let i=0;i<=60;i++){const t=i/60,t2=t*t,t3=t2*t,h0=2*t3-3*t2+1,h1=t3-2*t2+t,h2=3*t2-2*t3,h3=t3-t2;P.push([h0*a[0]+h1*c*.52+h2*b[0]+h3*.42,h0*a[1]-h1*s*.52+h2*b[1]]);}P.push([3,b[1]]);
 let i=0,l=0;for(let k=0;k<NWAY;k++){const w=k*DS;for(;;){const d=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);if(l+d>=w){const t=(w-l)/d;out.push(new THREE.Vector2(lerp(P[i][0],P[i+1][0],t),lerp(P[i][1],P[i+1][1],t)));break;}l+=d;i++;}}return out;
 })(),WET=WAYP.findIndex(p=>p.y<WL+.003)*DS;
 const SHARE=Object.assign({uGo,uDye,uRib,uSl,uSi,uGl,uUp,uNite,uCut,uGone:gone,uShade:v1(sh),uTop:undefined,uStone:v1(topT)},own);delete SHARE.uTop;const HEAD='uniform vec4 uGo, uDye, uGl, uCut, uNite; uniform float uRib, uUp, uGone; uniform mat4 uSl, uSi;\n';
 yield;
 const NIGHT=`
uniform sampler2D uShade, uStone;
const vec3 LP = vec3(${LAMP.map(f).join(', ')}), WARM = vec3(1.0, 0.68, 0.37);
float bBox(vec2 p, vec2 h, float s) { vec2 q = smoothstep(-s, s, h - abs(p)); return q.x * q.y; }
vec3 bLamp(vec3 P, out vec3 l) { vec3 d = LP - P; float q = dot(d, d); l = d / sqrt(q); return WARM * (3.1 * uNite.x * smoothstep(0.10, 0.40, l.y) / (q + 0.22)); }

vec3 bFill(vec3 P, vec3 n, float open) { vec3 d = vec3(0.30, ${f(TY)}, -0.52) - P; float q = dot(d, d), w = 0.5 + 0.5 * dot(n, d / sqrt(q)); vec3 g = vec3(0.10, ${f(TY-.3)}, 1.1) - P; float w2 = 0.5 + 0.5 * dot(n, normalize(g)); return (1.0 + 1.5 * uAR) * (vec3(0.115, 0.070, 0.036) * (w * w / (0.22 + q)) + vec3(0.052, 0.037, 0.024) * w2) * (uNite.x * open) + vec3(0.010, 0.017, 0.034) * (uNite.y * open * (0.35 + 0.65 * clamp(dot(n, vec3(0.55, 0.35, -0.75)), 0.0, 1.0))); }
vec3 bStone(vec2 q) { vec3 c = texture2D(uStone, vec2((q.x - ${f(SX[0])}) / ${f(SX[1]-SX[0])}, 1.0 - (q.y - ${f(SZ[0])}) / ${f(SZ[1]-SZ[0])})).rgb; return c * c; }
vec2 bShade(vec2 q) { return texture2D(uShade, vec2((q.x - ${f(SX[0])}) / ${f(SX[1]-SX[0])}, (q.y - ${f(SZ[0])}) / ${f(SZ[1]-SZ[0])})).rg; }

vec3 bNight(vec3 P, vec3 R, float rough) {
vec2 u_ = P.xz + R.xz * ((2.0 - P.y) / max(R.y, 0.15)) - vec2(0.2, -0.3); vec3 c = vec3(0.0050, 0.0052, 0.0065) + (vec3(0.115, 0.080, 0.049) * smoothstep(0.0, 0.8, R.y) * (0.25 + 1.5 * exp2(-0.9 * dot(u_, u_))) + vec3(0.050, 0.035, 0.022) * smoothstep(-0.1, 0.9, R.z) * smoothstep(-0.8, 0.0, R.y)) * uNite.x;
float fw = min(length(fwidth(R)), 0.4), sp = 0.55 * rough + 0.8 * fw;
if (R.y > 0.02) { float t = (LP.y - 0.040 - P.y) / R.y; if (t > 0.0) { float r = length(P.xz + R.xz * t - LP.xz), s = 0.010 + sp * t * 0.55, k = 0.172 * 0.172 / (0.172 * 0.172 + s * s); c += WARM * (uNite.x * k * (3.4 * smoothstep(0.172 + s, 0.172 - min(s, 0.16), r) + 13.0 * exp2(-r * r / (0.0011 + s * s)) * 0.0022 / (0.0011 + s * s))); } }
else if (R.y < -0.02) { float t = (${f(TY)} - P.y) / R.y; if (t > 0.0) { vec2 q = P.xz + R.xz * t; vec3 l, E = bLamp(vec3(q.x, ${f(TY)}, q.y), l); c += vec3(0.115, 0.120, 0.110) * E * l.y * exp2(-0.25 * t); } }
if (R.z < -0.05) { float t = (-2.3 - P.z) / R.z; vec2 q = P.xy + R.xy * t; float s = 0.012 + sp * t * 0.5; c += mix(vec3(0.020, 0.045, 0.115), vec3(0.055, 0.075, 0.125), smoothstep(0.9, 0.0, q.y)) * (uNite.y * 2.0 * bBox(q - vec2(1.42, 0.72), vec2(0.50, 0.70), s) * mix(1.0, smoothstep(0.012, 0.03 + s, abs(q.x - 1.42)), 0.85)); }
return c;
}
float bWet(float nv) { float e = 1.0 - nv, e2 = e * e; return 0.02 + 0.98 * e2 * e2 * e; }
float bSpec(vec3 n, vec3 l, vec3 V, float rough) { vec3 h = normalize(l + V); float a = rough * rough + 0.035, a2 = a * a, nh = clamp(dot(n, h), 0.0, 1.0), d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (3.1416 * d * d) * 0.25 / max(0.25, 0.5 * (clamp(dot(n, l), 0.0, 1.0) + clamp(dot(n, V), 0.0, 1.0))) * smoothstep(0.0, 0.08, dot(n, l)); }

vec3 bSurf(vec3 P, vec3 n, vec3 V, vec3 col, float rough, float metal, float open, float sun) {
vec3 l, E = bLamp(P, l), F0 = mix(vec3(0.04), col, metal); float nv = clamp(dot(n, V), 0.0, 1.0), e = 1.0 - nv, e2 = e * e; vec3 F = F0 + (1.0 - F0) * (e2 * e2 * e * (1.0 - 0.8 * rough));
return col * (1.0 - 0.75 * metal) * bFill(P, n, open) * step(0.5, metal) + col * (1.0 - metal) * (E * (max(dot(n, l), 0.0) * sun) + bFill(P, n, open)) + E * F * (bSpec(n, l, V, rough) * sun) + bNight(P, 2.0 * dot(n, V) * n - V, rough) * F * (0.25 + 0.75 * open);
}

vec3 bCast(vec3 P) {
vec3 c = uSl[3].xyz; float up = c.y - P.y; if (up < 0.004 || c.y > 0.0) return vec3(1.0); vec3 q = mix(P, LP, up / (LP.y - P.y)), l = (uSi * vec4(q, 1.0)).xyz; float s = 0.03 + 0.9 * up;
float in_ = bBox(l.xy - uGl.xy, uGl.zw, s) * (1.0 - smoothstep(0.15, 0.5, up)); if (in_ < 0.004) return vec3(1.0);
vec2 uv = pgUV(l.xy); float sec = bBox(l.xy, vec2(${f(W/2)}, ${f(H/2)}), s) * uGo.w, h = -log(max(textureLod(uPh, uv, 6.0).r, 0.02)) * uDye.x, e = -log(max(textureLod(uPe, uv, 6.0).r, 0.02)) * uDye.y;
return mix(vec3(1.0), vec3(0.86, 0.90, 0.90) * mix(vec3(1.0), exp(-(vec3(1.02, 1.20, 0.36) * h + vec3(0.15, 1.02, 0.42) * e) * 0.7), sec) * exp(-vec3(2.2, 2.6, 0.55) * uCut.w * (1.0 - step(0.001, uDye.w)) - vec3(0.10, 2.0, 0.9) * uCut.w * step(0.001, uDye.w)), in_);
}

vec3 bJar(vec3 P, vec2 c, float top, vec3 ink) { vec2 d = LP.xz - P.xz, e = c - P.xz; float L = length(d); d /= L; float t = dot(e, d), o = abs(e.x * d.y - e.y * d.x); if (t < 0.0) return vec3(1.0); float y = P.y + (LP.y - P.y) * t / L - ${f(TY)}, in_ = smoothstep(0.126, 0.094, o) * smoothstep(0.330, 0.290, y); vec3 c_ = mix(vec3(0.62, 0.66, 0.66), ink * (0.7 + 3.2 * exp2(-o * o * 900.0)), smoothstep(top + 0.012, top - 0.004, y)); return mix(vec3(1.0), c_, in_); }
vec3 bJars(vec3 P) { vec3 c = vec3(1.0); for (int i = 0; i < 2; i++) c *= bJar(P, i == 0 ? vec2(0.72, -0.42) : vec2(1.02, -0.36), i == 0 ? 0.200 : 0.165, i == 0 ? vec3(0.16, 0.08, 0.95) : vec3(1.0, 0.10, 0.28)); return c; }
`;
 const LIT='vec3 c = fxLight(m, V);',LAST='{ bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? c : mix(vBk, c, vOn)), 1.0) * (ar ? vOn : 1.0); }',swap=(m,a,b)=>{if(!m.fragmentShader.includes(a))throw new Error('bench: the look has changed: '+a.slice(0,40));m.fragmentShader=m.fragmentShader.replace(a,b);return m;},night=m=>swap(m,LIT,'vec3 c = m.emi * uGain.w;');
 const GONE='vOn *= 1.0 - uGone;',put=(geo,m,order)=>{const e=new THREE.Mesh(geo,m);e.frustumCulled=false;e.renderOrder=order||0;set.group.add(e);return e;};
 yield;
 const hard=(n,more='')=>{const g=G(n);return put(g,night(FX.solid(set,{geo:g,grain:{tile:1,scale:5,bump:.05,col:.10,rough:.10},uniforms:SHARE,head:HEAD,fhead:PIC+NIGHT,last:GONE,
 body:`float ro = vCol.a; m.metal = smoothstep(0.155, 0.17, ro) * (1.0 - smoothstep(0.31, 0.32, ro)); float liq = 1.0 - smoothstep(0.070, 0.085, ro), hot = smoothstep(0.95, 0.99, ro); vec3 n0 = normalize(vN); m.col = mix(vCol.rgb, m.col, m.metal); m.n = normalize(mix(n0, m.n, 0.35 * m.metal)); m.rough = clamp(m.rough + 0.5 * min(length(fwidth(n0)), 1.0), 0.05, 0.9); ${more}
vec3 lit = bSurf(vP, m.n, V, m.col, m.rough, m.metal, m.open, m.sun);
if (liq > 0.5) { vec3 l, E = bLamp(vP, l); vec2 ln = normalize(l.xz); float nv = clamp(dot(n0, V), 0.0, 1.0), side_ = 1.0 - step(0.5, abs(n0.y)), th = side_ * -dot(normalize(n0.xz + 1e-5), ln), low = smoothstep(${f(TY)}, ${f(TY+.10)}, vP.y); vec3 ab = -log(max(m.col, vec3(0.004))); float thick = mix(1.9, 0.10 + 1.7 * nv, side_); lit = bNight(vP, 2.0 * dot(n0, V) * n0 - V, 0.05) * bWet(nv) + E * exp(-ab * thick) * mix(0.42, (0.30 + 0.45 * low) * (0.8 + 2.4 * pow(max(th, 0.0), 8.0) * low), side_); }
m.emi = mix(lit, m.col * WARM * (m.col.r > 0.9 ? 16.0 : 9.0) * uNite.x, hot);`})));};
 const body=hard('body',`if (vP.x > ${f(X2-.55)} && vP.y < ${f(TY+.10)}) m.sun *= 1.0; if (vP.x > ${f(X2-.55)} && vP.y < ${f(TY+.06)} && vP.z > ${f(Z2-.32)}) m.col *= bCast(vP);`),head=hard('head'),wheel=hard('wheel');wheel.position.set(...M.wheel);
 const wax=put(G('wax'),night(FX.solid(set,{geo:G('wax'),uniforms:SHARE,head:HEAD+'varying vec3 vW;',move:'vW = p;',fhead:PIC+NIGHT+`float bPiece(vec3 p) { float e = length(p.xy / vec2(${f(1.335*SM)}, ${f(.745*SM)})); return (1.0 - smoothstep(0.86, 1.08, e)) * smoothstep(-0.082, -0.066, p.z); }\n`,last:GONE,
 body:`vec3 N0 = normalize(vN), l, E = bLamp(vP, l); float face = smoothstep(0.93, 0.985, N0.z) * smoothstep(-0.004, -0.001, vW.z), in_ = 0.0;
vec3 q = vW - N0 * 0.012; vec2 hs = vec2(${f(FW/2)}, ${f(FH/2)}) + 0.18 * max(-vW.z, 0.0); float way = min((hs.x - q.x) / max(l.x, 0.05), (hs.y + 0.05 - q.y) / max(l.y, 0.05)), dark = 0.0; way = max(way, 0.0); for (int i = 0; i < 5; i++) dark += bPiece(q + l * way * (float(i) + 0.5) * 0.2); dark *= way * 0.2;
vec3 glow = E * (vec3(0.95, 0.70, 0.46) * exp(-way * vec3(3.4, 5.0, 8.0)) * exp(-dark * vec3(9.0, 16.0, 17.0)) * 0.62);
vec2 uv = pgUV(vW.xy / ${f(SM)}), dy = pgDyes(uv); float tis = 1.0 - exp(-1.3 * (0.7 * dy.x + dy.y)), show = max(tis * face, 0.55 * bPiece(vW - N0 * 0.016) * (1.0 - face)); vec3 col = mix(m.col, vec3(0.50, 0.27, 0.20) * (1.15 - 0.4 * min(dy.x, 1.2)), show * 0.85);
float lines = sin(vW.x * 900.0 + 5.0 * sin(vW.x * 70.0)) * 0.5 + sin(vW.x * 370.0); m.n = normalize(m.n + vec3(0.010 * lines, 0.0, 0.0) * face); m.emi = bSurf(vP, m.n, V, col, mix(m.rough, 0.16, face), 0.0, m.open, m.sun) + glow * mix(vec3(1.0), vec3(0.55, 0.32, 0.26), show * 0.8);`})));
 yield;
 const WG=(()=>{const[hx,hz,r]=M.bath,n=40,P=[0,0,0],I=[];for(let i=0;i<4*n;i++){const q=i/n,k=Math.floor(q),a=(k+(q-k))*Math.PI/2,cx=(hx-r)*[1,-1,-1,1][k],cz=(hz-r)*[1,1,-1,-1][k];P.push(cx+r*Math.cos(a),0,cz+r*Math.sin(a));I.push(0,1+(i+1)%(4*n),1+i);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>+(i%3===1)),3));g.setIndex(I);return g;})();
 const water=put(WG,night(FX.solid(set,{geo:WG,uniforms:SHARE,head:HEAD,fhead:PIC+NIGHT,last:GONE,
 body:`vec2 q = vP.xz - vec2(${f(X1)}, ${f(Z1)}), g = vec2(0.0); float t = uT;
g += 0.0050 * vec2(sin(q.x * 17.0 + q.y * 9.0 + 0.9 * t) + sin(q.x * 7.0 - q.y * 15.0 - 0.6 * t), sin(q.y * 16.0 - q.x * 7.0 + 0.8 * t) + sin(q.x * 11.0 + q.y * 10.0 - 0.7 * t)) + 0.0030 * vec2(sin(q.x * 41.0 - q.y * 23.0 + 2.1 * t), sin(q.y * 47.0 + q.x * 19.0 - 1.8 * t));
{ vec2 c = q - vec2(${f(XF-X1)}, ${f(ZF-Z1)}); float d = length(c), w = uCut.x * 0.75, a = uCut.y * smoothstep(0.0, 0.08, w); g += normalize(c + 1e-4) * a * 0.24 * exp2(-140.0 * (d - w) * (d - w)) * sin((d - w) * 95.0); }

{ vec2 c = vec2(max(abs(vP.x - ${f(X0)}) - ${f(FW*.5)}, 0.0), vP.z - uRib); float d = length(c); g += vec2(sign(vP.x - ${f(X0)}) * c.x, c.y) / (d + 0.01) * uCut.z * step(0.0, vP.z - uRib) * 0.12 * exp2(-9.0 * d) * sin(d * 80.0 - 9.0 * t); }
vec2 wl = vec2(${f(M.bath[0])}, ${f(M.bath[1])}) - abs(q); float el = min(wl.x, wl.y); g -= sign(q) * (wl.x < wl.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0)) * 0.9 * exp2(-el * 130.0);
vec3 n = normalize(vec3(g.x, 1.0, g.y)); float nv = clamp(dot(n, V), 0.0, 1.0); vec3 l, E = bLamp(vP, l); vec2 cq = q * 17.0 - V.xz / max(V.y, 0.3) * 1.5; float ca = 0.0; for (int i = 0; i < 3; i++) { cq = mat2(0.80, 0.60, -0.60, 0.80) * cq * 1.25 + vec2(0.7, 1.9); ca += 1.0 - abs(sin(cq.x + 1.4 * sin(cq.y * 0.8 + 0.7 * t) + 0.5 * t) ); } ca *= 0.333; m.emi = E * vec3(0.0050, 0.0062, 0.0066) * (0.40 + 1.9 * ca * ca * ca * ca) * smoothstep(0.0, 0.10, el) + bNight(vP, 2.0 * dot(n, V) * n - V, 0.02) * bWet(nv) * 1.25;

vec3 D = -V; D = normalize(vec3(D.x * 0.75, D.y, D.z * 0.75)); vec3 o = (uSi * vec4(vP, 1.0)).xyz, r = mat3(uSi) * D; float k = -o.z / (abs(r.z) < 1e-3 ? 1e-3 : r.z); vec2 s = o.xy + r.xy * k - uGl.xy; float deep = k * length(D); if (k > 0.0) { float a = bBox(s, uGl.zw, 0.03), rim = a - bBox(s, uGl.zw - 0.05, 0.03); m.emi += (vec3(0.040, 0.034, 0.026) * a + vec3(0.22, 0.17, 0.11) * rim) * exp2(-9.0 * deep) * uNite.x; }`})));
 water.position.set(X1,WL,Z1);
 const deep=put(body.geometry,new THREE.ShaderMaterial({name:'fx-solid',defines:body.material.defines,uniforms:body.material.uniforms,vertexShader:body.material.vertexShader,fragmentShader:'void main() { gl_FragColor = vec4(0.0); }',glslVersion:body.material.glslVersion,colorWrite:false}),-5);
 water.renderOrder=-4.5;body.renderOrder=-4;wax.renderOrder=-3;head.renderOrder=-2;wheel.renderOrder=-1;
 yield;
 const NX=38,NY=30,sg=new THREE.BufferGeometry();{const P=[],N=[],I=[];for(let k=3;k>=0;k--){const o=P.length/3;for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){P.push(i/NX-.5,.5-j/NY,k);N.push(0,0,1);if(i<NX&&j<NY){const a=o+j*(NX+1)+i;I.push(a,a+NX+1,a+1,a+1,a+NX+1,a+NX+2);}}}sg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));sg.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));sg.setIndex(I);}
 const WAY=`
uniform vec2 uWay[${NWAY}];
vec2 bAt(float d) { float q = clamp(d / ${f(DS)}, 0.0, ${f(NWAY-2.01)}); int i = int(q + 0.5); float t = q + 0.5 - float(i); vec2 a = uWay[max(i - 1, 0)], b = uWay[i], c = uWay[i + 1]; return 0.5 * (a * (1.0 - t) * (1.0 - t) + c * t * t) + b * (0.5 + t - t * t); }
float bCrease(vec2 s) { float a = s.x + 0.10 * sin(s.y * 6.0 + 1.0), b = 0.8 * s.x + 0.6 * s.y + 0.05 * sin(s.x * 11.0), c = s.y + 0.12 * sin(s.x * 5.0 + 2.0); return exp2(-900.0 * (a - 0.13) * (a - 0.13)) * smoothstep(0.42, -0.1, s.y) + 0.8 * exp2(-1100.0 * (b + 0.21) * (b + 0.21)) * smoothstep(-0.5, 0.1, s.y) + 0.6 * exp2(-1000.0 * (c - 0.27) * (c - 0.27)) * smoothstep(0.45, 0.0, abs(s.x + 0.1)); }

vec3 bWay(vec2 s, float k, out float way) {
float E = uGo.x, d = E - (k + s.y + 0.5) * ${f(LS)}; way = d; float dd = max(d, 0.0), wet = smoothstep(${f(WET-.02)}, ${f(WET+.16)}, dd), m_ = (k + s.y) * ${f(LS)}; vec2 q = bAt(dd), u = normalize(bAt(dd + 0.012) - bAt(max(dd - 0.012, 0.0)) + vec2(1e-5, 0.0)), up = vec2(-u.y, u.x);

float air = smoothstep(0.25, 0.36, dd) * (1.0 - wet), free_ = smoothstep(0.0, 0.03, dd), h = free_ * (1.0 - 0.72 * wet) * (0.0018 * (1.0 + sin(m_ * 190.0 + 2.5 * sin(s.x * 5.0 + k))) + 0.0016 * (1.0 + sin(m_ * 83.0 + 3.0 * sin(s.x * 3.0 - 1.7 * k)))) + air * (0.010 * cos(s.x * 3.1) + 0.004 * sin(uT * 1.3 + m_ * 9.0 + s.x * 4.0));
float roll = 1.0 - smoothstep(${f(WET*.72)}, ${f(WET+.05)}, E), bk = max(E - d, 0.0), a = roll * 3.0 * exp(-bk / 0.055) * smoothstep(0.02, 0.10, E), r_ = 0.050 * roll * smoothstep(0.02, 0.12, E) * exp(-bk / 0.050); h += r_ * (1.0 - 0.3 * cos(a)); q -= u * r_ * 0.9 * sin(a) * 0.9; h += roll * 0.0;
q += up * h; vec3 A = vec3(${f(X0)} + s.x * ${f(FW)} * (1.0 - 0.030 * s.y), q.y, q.x);
if (k > 0.5) { A.z -= 0.0 * uGo.y; return A; }

float fl = uGo.y, e = smoothstep(0.0, 0.62, fl), flat_ = smoothstep(0.25, 0.95, fl), an = 0.10 * sin(3.1416 * e) * (1.0 - 0.5 * e), sz = mix(0.93, 1.0, flat_); vec2 b = vec2(s.x * ${f(FW)}, -s.y * ${f(FH)} * sz) * mat2(cos(an), sin(an), -sin(an), cos(an));
vec3 B = vec3(mix(${f(X0)}, ${f(XF)}, e) + b.x, ${f(WL+.0016)}, mix(${f(WAYP[Math.round((TURNS-.5)*LS/DS)].x)}, ${f(ZF)}, e) + b.y); B.y += 0.0007 * sin(s.x * 8.0 + uT) * sin(s.y * 7.0 - 0.8 * uT) + (1.0 - flat_) * (0.007 * bCrease(s) + 0.0016 * (1.0 + sin(m_ * 83.0 + 3.0 * sin(s.x * 3.0))));
vec3 p = mix(A, B, smoothstep(0.0, 0.10, fl)), C = (uSl * vec4(s * vec2(${f(W)}, ${f(H)}), 0.090, 1.0)).xyz; if (uGo.z > 0.0) p = mix(p, C, smoothstep(-0.004, 0.006, C.y - B.y));
return p;
}
`;
 const PALE=`
vec4 bPale(vec2 s, float nv, float thick) {
vec2 uv = s + 0.5; uv.y = 1.0 - uv.y; vec2 d = pgDyes(uv); float dens = 1.0 - exp(-1.1 * d.x - 0.9 * d.y), wob = sin(s.x * 7.0 + 2.0 * sin(s.y * 5.0)) + sin(s.y * 9.0 - s.x * 4.0);
vec3 film = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + 1.15 * nv + 0.16 * wob + 0.5)); vec3 c = mix(vec3(0.70, 0.69, 0.66) * mix(vec3(1.0), film, 0.22), vec3(0.95, 0.80, 0.70) * mix(vec3(1.0), film, 0.08) * (1.12 - 0.42 * min(d.x, 1.3)), smoothstep(0.02, 0.60, dens)); return vec4(c, mix(0.20, 0.80, dens) * thick);
}
`;
 const POOL=`
float bPlate(float d, float w) { float k = clamp(1.0 - d / w, 0.0, 1.0); return sqrt(max(1.0 - k * k, 0.0)); }
float bPool(vec2 p, float go, float si, out float since) {
vec2 u = p - uGl.xy, ed = uGl.zw - abs(u); float cd = length(max(0.12 - ed, 0.0)), rim = min(min(ed.x, ed.y), 0.12 - cd); vec2 c = u - vec2(-uGl.x + 0.25 * si, 0.12); float a = atan(c.y, c.x), r = length(c * vec2(0.72, 1.0)), lob = 0.10 * sin(3.0 * a + 1.3 * si) + 0.07 * sin(5.0 * a - 2.0) + 0.04 * sin(9.0 * a + si), R = 3.2 * smoothstep(0.0, 0.46, go) + 0.10; since = go - 0.10 * r; if (go <= 0.0 || go >= 1.0) return 0.0;
float front = R * (1.0 + lob * smoothstep(0.1, 0.5, R)) - r, off_ = smoothstep(0.60, 0.97, go), yr = mix(uGl.w + 0.15, -uGl.w - 0.10, off_) + (0.10 * sin(u.x * 2.1 + si) + 0.07 * sin(u.x * 4.7 + 2.0) + 0.05 * sin(u.x * 9.1 + si)) * smoothstep(0.0, 0.2, off_) * (1.0 - 0.75 * off_), left = yr - u.y;
float h = bPlate(front, 0.16) * bPlate(rim, 0.13) * bPlate(left, 0.34); return h * (1.0 + 0.45 * off_ * smoothstep(0.5, 0.0, ed.y) * step(u.y, 0.0) + 0.05 * sin(u.x * 3.0 - 5.0 * uT) * sin(u.y * 4.0 + 3.0 * uT) * smoothstep(0.5, 0.0, front) + 0.30 * exp2(-60.0 * (front - 0.14) * (front - 0.14)) * (1.0 - smoothstep(0.3, 0.5, go)));
}
`;
 const slice=put(sg,FX.over(night(FX.solid(set,{geo:sg,side:THREE.DoubleSide,uniforms:Object.assign({uWay:v1(WAYP)},SHARE),head:HEAD+'varying vec3 vS; varying float vWay;',fhead:'float bA = 1.0;\n'+PIC+NIGHT+PALE,last:GONE+' vOn *= step(0.001, uGo.x);',
 move:'float o1, k_ = p.z; vS = p; vec3 p0, p1, p2; for (int i = 0; i < uThree; i++) { vec3 q = bWay(vS.xy + vec2(i == 1 ? 0.012 : 0.0, i == 2 ? -0.012 : 0.0), k_, o1); if (i == 0) { p0 = q; vWay = o1; } else if (i == 1) p1 = q; else p2 = q; } n = normalize(cross(p2 - p0, p1 - p0)); p = p0;',
 body:`if (vWay < 0.0 || (vS.z < 0.5 && uGo.w > 0.999)) discard; vec3 N0 = normalize(vN); if (dot(N0, V) < 0.0) N0 = -N0; float nv0 = dot(N0, V); vec4 k = bPale(vS.xy, nv0, 0.92); vec2 b = 0.5 - abs(vS.xy); float ax = smoothstep(0.010, 0.0, b.x), ay = smoothstep(0.014, 0.0, b.y), free_ = smoothstep(0.20, 0.32, vWay);
bA = clamp(k.a + 0.30 * max(ax, ay) + 0.40 * pow(1.0 - nv0, 2.0), 0.0, 0.96) * (vS.z < 0.5 ? 1.0 - uGo.w : 1.0); vec3 l, E = bLamp(vP, l); float nl = dot(N0, l), thr = (max(nl, 0.0) * 0.8 + free_ * 0.62 * abs(nl) + 0.16 + 0.10 * free_);
{ float g_ = dot(E, vec3(0.35, 0.5, 0.15)); E = mix(E, vec3(g_) * vec3(1.06, 1.0, 0.90), 0.55); } m.emi = k.rgb * (E * thr * mix(vec3(1.0), vec3(1.0, 0.86, 0.72), free_) + bFill(vP, N0, 1.0)) * (1.0 + 0.25 * ay) + bNight(vP, 2.0 * nv0 * N0 - V, 0.10) * bWet(nv0) * 1.3 + E * bSpec(N0, l, V, 0.30) * 0.05; m.emi /= max(bA, 0.3) * 0.55 + 0.45;`}))),6);
 slice.material.vertexShader=slice.material.vertexShader.replace('void main()',WAY+'void main()');swap(slice.material,LAST,'gl_FragColor = vec4(fxFin(c), 1.0) * (bA * vOn);');
 yield;
 const pg=(()=>{
 const run=(n,c)=>{const o=[];for(let i=c;i>0;i--)o.push(-1-i/c);for(let i=0;i<=n;i++)o.push(-1+2*i/n);for(let i=1;i<=c;i++)o.push(1+i/c);return o;},X=run(36,5),Y=run(12,5),nx=X.length,ny=Y.length,P=[],N=[],I=[];
 for(const z of[1,0]){const o=P.length/3;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){P.push(X[i],Y[j],z);N.push(0,0,z?1:-1);if(i+1<nx&&j+1<ny){const q=o+j*nx+i,t=[q,q+1,q+nx+1,q,q+nx+1,q+nx];I.push(...(z?t:t.reverse()));}}}
 const edge=[];for(let i=0;i<nx;i++)edge.push([X[i],-2]);for(let j=1;j<ny;j++)edge.push([2,Y[j]]);for(let i=nx-2;i>=0;i--)edge.push([X[i],2]);for(let j=ny-2;j>=0;j--)edge.push([-2,Y[j]]);
 const o=P.length/3;edge.forEach(([x,y],i)=>{const u=Math.max(Math.abs(x)-1,0)*Math.sign(x),v=Math.max(Math.abs(y)-1,0)*Math.sign(y),l=Math.hypot(u,v)||1;for(const z of[1,0]){P.push(x,y,z);N.push(u/l,v/l,0);}if(i+1<edge.length){const q=o+2*i;I.push(q,q+1,q+3,q,q+3,q+2);}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g;
 })();
 const slide=put(pg,FX.solid(set,{geo:pg,coat:.5,rough:.22,uniforms:SHARE,head:HEAD+BENDS+'varying vec2 vXY; varying float vSide; varying vec3 vT, vB;',fhead:'float bA = 1.0, bW = 0.0; vec4 bS = vec4(0.0);\n'+PIC+NIGHT+PALE+POOL,
 move:`vSide = 1.0 - abs(n.z); float cr = mix(0.10, 0.25, uUp); vec2 kn = max(abs(p.xy) - 1.0, 0.0); float kl = length(kn); if (kl > 0.0) kn *= max(kn.x, kn.y) / kl; vec2 c = uGl.xy + min(abs(p.xy), vec2(1.0)) * sign(p.xy) * (uGl.zw - cr) + sign(p.xy) * kn * cr; vXY = c; float th = mix(0.080, 0.0, smoothstep(0.3, 0.9, uUp)), be = smoothstep(0.25, 0.95, uUp); vec3 flat_ = vec3(c, (p.z - 1.0) * th + mix(0.075, 0.0, uUp)), n0 = n; p = mix(flat_, pgBend(flat_), be); n = normalize(mix(n0, pgTurn(c.x, n0), be)); vT = mat3(uSl) * vec3(1.0, 0.0, 0.0); vB = mat3(uSl) * vec3(0.0, 1.0, 0.0);
p = (uSl * vec4(p, 1.0)).xyz; n = normalize(mat3(uSl) * n);`,
 body:`vec2 ed = uGl.zw - abs(vXY - uGl.xy); float cr = mix(0.10, 0.25, uUp), cd = length(max(cr - ed, 0.0)); float rim = min(min(ed.x, ed.y), cr - cd), w = smoothstep(0.05, 0.62, uUp), clear, lampP = pgLamp(vXY), lamp = mix(1.0, lampP, w), far_ = pgEdge(vXY), two = step(0.0005, uDye.w), h = 0.0; vec3 n0 = normalize(vN), n = n0; vec2 dye = mix(uDye.xy, vec2(1.0), smoothstep(0.2, 0.5, uUp));
if (w < 0.999) {
float go = mix(uDye.z, uDye.w, two), si = 1.0 - 2.0 * two, since; vec2 g = vec2(0.0); for (int i = 0; i < uThree; i++) { if (i > 0 && h <= 0.001) break; float q_, h_ = bPool(vXY + vec2(i == 1 ? 0.012 : 0.0, i == 2 ? 0.012 : 0.0), go, si, q_); if (i == 0) { h = h_; since = q_; } else if (i == 1) g.x = h_ - h; else g.y = h_ - h; } float took = smoothstep(0.02, 0.30, since) * step(0.0005, go); dye = mix(dye, two > 0.5 ? vec2(1.0, took) : vec2(took, 0.0), 1.0 - smoothstep(0.2, 0.5, uUp));
if (h > 0.001) { float gl2 = length(g) * 7.0; g *= 7.0 / max(1.0, gl2 / 0.9); n = normalize(n0 - (normalize(vT) * g.x + normalize(vB) * g.y) * (1.0 - vSide)); }
}

vec2 sec = vXY / vec2(${f(W)}, ${f(H)}); float on = uGo.w * step(max(abs(sec.x), abs(sec.y)), 0.5); vec3 pic = pgPic(vXY, dye * mix(on, 1.0, w), lamp, clear);
if (w < 0.999) {
vec3 D = -V, l, l2; float tt = (${f(TY+.012)} - vP.y) / min(D.y, -0.05); vec3 Q = vP + D * tt, E = bLamp(vP, l); float over = bBox(Q.xz - vec2(${f(X2)}, ${f(Z2)}), vec2(0.465, 0.250), 0.02); vec3 El = bLamp(Q, l2) * max(l2.y, 0.0) + vec3(0.02), base = mix(bStone(Q.xz) * bJars(Q), vec3(0.70, 0.62, 0.50), over) * El * mix(0.35, 1.0, bShade(Q.xz).y * (1.0 - over) + over) * step(abs(vP.y - ${f(Y2)}), 0.12) + 0.002;
vec3 T = pic * pgDusk(1.0) / max(pgDusk(mix(1.0, lampP, w)), 0.02); { vec2 d_ = pgDyes(pgUV(vXY)); T *= mix(vec3(1.0), vec3(0.90, 0.86, 0.79), on * (1.0 - exp(-1.4 * (0.6 * d_.x + d_.y)))); } vec4 k = bPale(sec, 0.8, on * mix(0.80, 0.62, smoothstep(0.0, 0.3, max(dye.x, dye.y)) ));
vec3 thr = mix(vec3(1.0), pow(min(T / vec3(0.965, 0.95, 0.925), vec3(1.0)), vec3(1.35)), on) * exp(-(two < 0.5 ? vec3(3.6, 4.2, 1.05) : vec3(0.14, 3.0, 1.45)) * h), film = k.rgb * E * (0.35 + 0.65 * max(dot(n0, l), 0.0)) * 0.55, more = film * k.a * thr; thr *= 1.0 - k.a;
float lab = smoothstep(0.985, 1.0, (vXY.x - uGl.x + uGl.z) / (2.0 * uGl.z - 0.92)) * (1.0 - smoothstep(0.05, 0.35, uUp)), side_ = max(vSide * 0.75, 0.55 * smoothstep(0.030, 0.0, rim)) * (1.0 - uUp); more = mix(more, vec3(0.62, 0.68, 0.68) * (E * (0.30 + 0.70 * max(dot(n0, l), 0.0)) + 0.01) * 0.7, lab * 0.80); thr *= 1.0 - 0.80 * lab; more = mix(more, vec3(0.36, 0.60, 0.50) * (E * 0.42 + 0.008), side_); thr *= 1.0 - side_;
float nv = clamp(dot(n, V), 0.0, 1.0), wet = step(0.001, h); more += bNight(vP, 2.0 * dot(n, V) * n - V, mix(0.04, 0.02, wet)) * bWet(nv) * (1.4 - 0.5 * wet) * (1.0 - 0.8 * lab) + E * bSpec(n, l, V, 0.12) * 0.05 * wet;

if (uNite.z > 0.001) { float up_ = (vXY.x - uGl.x + uGl.z) * ${f(SM)}, run_ = exp2(-up_ * 4.2), un = 0.80 + 0.20 * sin(up_ * 23.0) * sin(up_ * 9.0 + vXY.y * 6.0), ln = max(smoothstep(0.055, 0.015, rim), vSide); vec3 ec = mix(vec3(0.34, 0.62, 0.60), vec3(1.0, 0.68, 0.34), clamp(1.25 * run_, 0.0, 1.0)) * ((0.10 + 1.5 * run_ * run_ + 0.35 * run_) * un); more += ec * (ln * 1.6 + 0.13 * exp2(-rim * 18.0) + 0.030) * uNite.z + mix(vec3(0.42, 0.55, 0.62), vec3(1.0, 0.70, 0.42), 0.35) * (lab * 0.075 * uNite.z); thr *= 1.0 - 0.45 * ln * uNite.z; }
{ base = max(base, vec3(0.002)); vec3 est, r, all_; for (int i = 0; i < uThree; i++) { vec3 q_ = fxFin(i == 0 ? base : base * thr + (i == 1 ? vec3(0.0) : more)); if (i == 0) est = q_; else if (i == 1) r = q_ / est; else all_ = q_; } float t = clamp(min(r.x, min(r.y, r.z)), 0.0, 1.0); bS = vec4(max(all_ - est * t, vec3(0.0)), 1.0 - t); }
}

if (far_ <= 0.0) { float e_ = pgFar(far_); pic = pgRound(e_); bA = e_ * lampP * lampP; }
${PANE} m.coat = 0.5; m.open = 1.0; bW = w;`}),9);
 swap(FX.over(slide.material),LAST,'gl_FragColor = mix(bS, vec4(fxFin(uAR > 0.5 ? c : mix(vBk, c, vOn)), 1.0) * bA, bW) * mix(vOn, uAR > 0.5 ? vOn : 1.0, bW);');
 {const m=slide.material,get=(k,g)=>Object.defineProperty(m,k,{configurable:true,enumerable:true,get:g,set(){}});get('depthWrite',()=>focus);get('depthFunc',()=>(high?THREE.LessEqualDepth:THREE.AlwaysDepth));m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-8;}
 const glass=put(G('glass'),FX.glass(set,{geo:G('glass'),cover:.03,edge:.50,shine:0,uniforms:SHARE,head:HEAD,fhead:'vec3 glz;\n'+PIC+NIGHT,last:GONE,body:'vec3 l, E = bLamp(vP, l); float nv_ = abs(dot(m.n, V)); glz = bNight(vP, 2.0 * dot(m.n, V) * m.n - V, 0.05) * (bWet(nv_) * 1.5) + vec3(0.30, 0.42, 0.38) * E * (0.10 * pow(1.0 - nv_, 3.0)) + E * bSpec(normalize(vN), l, V, 0.16) * 0.10; m.col = vec3(0.0);'}),8);
 swap(glass.material,'vec3 o = fxFin(c);','c = glz * uGain.w; vec3 o = fxFin(c);');
 const ink=yield*(function*(){
 const cv=document.createElement('canvas'),S_=1024;cv.width=cv.height=S_;const g=cv.getContext('2d',{willReadFrequently:true}),r=K.rng(7),blot=(n,a,x0,y0,w,h,c)=>{for(let i=0;i<n;i++){const x=x0+w*r(),y=y0+h*r(),R=8+60*r()*r(),q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,c+a+')');q.addColorStop(1,c+'0)');g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R);}};
 yield;
 g.fillStyle='#e9dcbd';g.fillRect(0,0,S_,S_);blot(90,.10,0,0,S_,S_,'rgba(120,80,30,');blot(60,.16,0,0,S_,S_,'rgba(255,248,226,');
 yield;
 ['Hematoxylin','Eosin'].forEach((w,i)=>{const x=i*512,c=i?'#6e1526':'#1f1a4a';g.strokeStyle=c;g.lineWidth=7;g.strokeRect(x+26,24,460,246);g.lineWidth=2;g.strokeRect(x+38,36,436,222);g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';let s=84;do{g.font=`600 ${s}px Georgia, 'Times New Roman', serif`;s-=2;}while(g.measureText(w).width>392);g.fillText(w,x+256,128);g.fillRect(x+150,186,212,3);g.font="italic 34px Georgia, 'Times New Roman', serif";g.fillText(i?'the pink':'the blue',x+256,218);blot(7,.5,x+30,150,440,130,i?'rgba(190,40,90,':'rgba(60,40,150,');});
 yield;
 const pen=(x,y,w,a)=>{g.beginPath();let t=6*r(),px=x;g.moveTo(px,y);while(px<x+w){t+=.62+.5*r();px+=3.2+1.6*Math.sin(t*.5);g.quadraticCurveTo(px-2,y-a*(1+Math.sin(t)+.9*r()*(r()<.16?2.4:.3)),px,y-a*.2*Math.sin(t*1.7));}g.stroke();};
 yield;
 g.strokeStyle='rgba(110,130,160,.30)';g.lineWidth=1.5;for(let y=372;y<1010;y+=34){g.beginPath();g.moveTo(10,y);g.lineTo(1014,y);g.stroke();}g.strokeStyle='rgba(28,30,58,.86)';g.lineWidth=2.1;for(let y=372,k=0;y<1000;y+=34,k++){yield;if(k%7===5)continue;let x=44;while(x<430){const w=24+66*r();pen(x,y-4,w,6.5);x+=w+15;}if(k<4||k>12){x=556;const to=820+150*r();while(x<to){const w=24+66*r();pen(x,y-4,w,6.5);x+=w+15;}}}
 yield;
 g.lineWidth=2.6;const ring=(x,y,a,b,k=0)=>{g.beginPath();for(let i=0;i<=60;i++){const q=i/60*6.4+k,w=1+.03*Math.sin(3*q+k)+.02*Math.sin(7*q);g.lineTo(x+a*w*Math.cos(q),y+b*w*Math.sin(q));}g.stroke();};ring(770,656,168,104,.4);ring(700,640,40,38,1);ring(700,640,30,29,2);ring(708,648,9,9,3);ring(838,676,26,25,4);ring(838,676,17,16,5);for(let i=0;i<26;i++){const a=6.28*i/26+.1*r();ring(770+150*Math.cos(a),656+89*Math.sin(a),5,5,a);}g.lineWidth=1.6;for(const[x,y,u,v]of[[720,605,880,520],[850,660,985,610]]){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();}
 yield;
 const t=new THREE.CanvasTexture(cv);t.flipY=false;t.anisotropy=8;return t;
 })();
 const paper=put(G('paper'),night(FX.solid(set,{geo:G('paper'),uv:true,side:THREE.DoubleSide,uniforms:Object.assign({uInk:v1(ink)},SHARE),head:HEAD,fhead:PIC+NIGHT+'uniform sampler2D uInk;\n',last:GONE,body:'vec3 t = texture2D(uInk, vUv).rgb; vec3 n0 = normalize(vN); if (dot(n0, V) < 0.0) n0 = -n0; vec3 l, E = bLamp(vP, l); m.emi = t * t * (E * (max(dot(n0, l), 0.0) * m.sun) + bFill(vP, n0, m.open) * 1.6 + E * 0.05);'})),1);
 const floor=FX.floor(set,{r:3.2,y:TY,col:'#404040',rough:.5,gloss:0,pool:(x,z)=>{const q=Math.min(1,Math.hypot(x*.80,z)/2.5),k=1-q*q;return k*k*(3-2*k);},uniforms:SHARE,head:HEAD+'float bO = 1.0;',fhead:PIC+NIGHT,last:GONE,
 body:`vec2 s = bShade(vP.xz); bO = s.x; k = (1.0 - smoothstep(0.55, 1.0, length((vP.xz - vec2(0.0, -0.35)) * vec2(0.80, 1.0)) / 2.05)); vec3 st0 = bStone(vP.xz); float px = 0.004, lum = dot(st0, vec3(0.4)); vec2 dl = vec2(dot(bStone(vP.xz + vec2(px, 0.0)), vec3(0.4)), dot(bStone(vP.xz + vec2(0.0, px)), vec3(0.4))) - lum;
vec3 n = normalize(vec3(-dl.x * 0.35, 1.0, -dl.y * 0.35)); vec3 thrown = bCast(vP) * bJars(vP); vec3 l, E = bLamp(vP, l); float nv = clamp(dot(n, V), 0.0, 1.0), e_ = 1.0 - nv, F = 0.035 + 0.55 * e_ * e_ * e_ * e_ * e_;
c = st0 * (E * l.y * s.y * thrown + bFill(vP, vec3(0.0, 1.0, 0.0), s.x)) + E * thrown * (F * bSpec(n, l, V, 0.34) * s.y) + bNight(vP, 2.0 * dot(n, V) * n - V, 0.30) * F * s.x * s.x; k *= 1.0;`});set.group.add(floor);floor.frustumCulled=false;floor.renderOrder=1;
 swap(floor.material,'vec4(0.0, 0.0, 0.0, 0.55 * (1.0 - vBake.x) * k * vOn)','vec4(fxFin(c), 1.0) * (k * k * vOn)');
 yield;
 const V=(x,y,z)=>new THREE.Vector3(x,y,z),E=(x,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,0,z,'ZXY')),flatQ=E(-Math.PI/2,0),dipQ=E(-Math.PI/2,.30),inQ=E(-Math.PI/2,.55),noQ=new THREE.Quaternion(),REST=V(X2-OFF,Y2+.001,Z2+.035),DIP=V(XF,WL-.078,ZF),_p=V(0,0,0),_q=new THREE.Quaternion(),_t=new THREE.Quaternion(),_s=V(1,1,1),_x=V(1,0,0),_o=V(0,0,0);
 const LIE={at:[.86,-.38,.12],long:.80},S0=V(0,0,0),standQ=new THREE.Quaternion(),upQ=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),Math.PI/2);
 const lab={top:'#0a0c13',low:'#070608',pool:'#17130f',size:1.3,up:.15},page={top:'#0c0a10',low:'#070609',pool:'#241c24',size:1.25,up:.02},mL=FX.moodOf(lab).slice(),mN=FX.moodOf(page),mE=FX.moodOf({top:'#04060c',low:'#030408',pool:'#070b15',size:1.6,up:-.05}),now=FX.moodOf(lab);
 const BENCH=[deep,body,head,wheel,wax,water,glass,paper,floor,slice],BXR={at:[.42,-.20,-1.55],big:1.9,most:1.0},AT0=[.42,-.20,-1.55];
 let focus=false,high=true;
 function update(S,t){
 const inn=clamp(S.bench_in,0,1),c=clamp(S.bench_cut,0,1),fl=clamp(S.bench_float,0,1),on=clamp(S.bench_on,0,1),up=clamp(Math.max(S.bench_up,S.bench_lift),0,1);
 const tau=c*TURNS,n=Math.min(Math.floor(tau),TURNS-1),q=tau-n,HI=YE+FH/2+.030,LO=YE-FH/2-.014,y=q<.56?lerp(HI,LO,st(-.04,.60,q)*.96+.04*(q/.56)):lerp(LO,HI,st(.56,1,q)),cut=q<.56?clamp((YE-(y-FH/2))/FH,0,1):1;
 head.position.set(X0,y,ZE-.010*(q<.56?0:st(.56,.62,q)*(1-st(.94,1,q))));wax.position.copy(head.position);wheel.rotation.x=tau*Math.PI*2;const E0=(n+(c>0?cut:0))*LS;{const k=E0/DS,i=Math.min(Math.floor(k),NWAY-2);uRib.value=lerp(WAYP[i].x,WAYP[i+1].x,k-i);}
 uUp.value=0;
 if(up>0){const a=st(0,.85,up);_p.lerpVectors(REST,_o,a);_p.y+=.34*Math.sin(Math.PI*Math.pow(a,.8))*(1-.45*a);_p.z+=.62*Math.sin(Math.PI*a);_q.slerpQuaternions(flatQ,noQ,st(.04,.80,up));_s.setScalar(SM*Math.pow(SC/SM,st(.02,1,up)));uUp.value=st(0,1,up);}
 else if(inn<1){const p=typeof GL!=='undefined'&&GL.sets&&GL.sets.people,STS=(p?p.api().stop(S0,standQ):.6)/.86,u=st(0,1,inn),k=st(0,.9,inn);standQ.multiply(upQ);_q.slerpQuaternions(standQ,flatQ,k);_s.setScalar(SM*lerp(STS,1,u));_p.set(OFF*lerp(STS,1,u),0,0).applyQuaternion(_q);_p.set(lerp(S0.x,REST.x+OFF,u)-_p.x,lerp(S0.y,REST.y,u)+.24*Math.sin(Math.PI*u)-_p.y,lerp(S0.z,REST.z,u)-_p.z);}
 else{
 _s.setScalar(SM);const g=st(.22,.95,fl);
 if(on<=0){const h=st(0,.55,g),dn=st(.50,1,g);_p.lerpVectors(REST,DIP,st(.05,.55,g));_p.y=lerp(REST.y+.30*h,DIP.y,dn);_p.x+=.46*st(.05,.5,g)*(1-st(.25,1,dn));_q.slerpQuaternions(flatQ,inQ,h);_q.slerp(dipQ,st(.4,1,dn));}
 else{const r=st(0,.42,on),g2=st(.34,.90,on);_p.lerpVectors(DIP,REST,g2);_p.y=lerp(DIP.y+.24*r,REST.y,st(.55,1,on))+.05*Math.sin(Math.PI*g2);_q.slerpQuaternions(dipQ,flatQ,st(.30,.85,on));
 const d=S.bench_dye2>0?S.bench_dye2:S.bench_dye1,tip=st(.55,.72,d)*(1-st(.90,1,d));if(tip>0){_t.setFromAxisAngle(_x,.34*tip);_q.premultiply(_t);_p.y+=.070*tip;}}
 }
 uSl.value.compose(_p,_q,_s);uSi.value.copy(uSl.value).invert();
 {const k=st(.10,.80,up);uGl.value.set(lerp(OFF/SM,0,k),0,lerp(.43/SM,W/2+.75,k),lerp(.158/SM,H/2+.75,k));}
 const d1=clamp(S.bench_dye1,0,1),d2=clamp(S.bench_dye2,0,1),laid=up>0?1:st(.44,.66,on),d=d2>0?d2:d1;uGo.value.set(E0,fl,on,laid);uDye.value.set(st(.1,.5,d1),st(.1,.5,d2),d1<1?d1:1,d2);uCut.value.set(st(.0,.6,fl)*(1-on)+on,4*on*(1-on)*(on<.7?1:0)*.6+.5*st(0,.1,fl)*(1-st(.4,.9,fl)),q>.05&&q<.7&&c>0&&c<1?1:0,d>0&&d<1?st(.05,.4,d)*(1-st(.6,.85,d)):0);
 const wake=st(.30,.85,inn),off=st(.10,.62,up);own.uLamp.value.set(up>0?lerp(.40,1,st(.12,.92,up)):1,1,t*.11,1);gone.value=Math.max(st(.10,.60,up),1-st(.12,.60,inn));uNite.value.set(wake*(1+.12*Math.exp(-14*(wake-.8)*(wake-.8)))*(1-.6*off),1,1-st(.25,.8,inn),0);
 const a=up>0?st(.08,.75,up):1-st(.1,.8,inn),m0=up>0?mN:mE;for(let i=0;i<now.length;i++){const p=mL[i],q_=m0[i];if(p<0||q_<0)now[i]=lerp(p,q_,a);else{const v=lerp(Math.sqrt(p),Math.sqrt(q_),a);now[i]=v*v;}}
 {const k=st(.25,1,up);for(let i=0;i<3;i++)BXR.at[i]=lerp(AT0[i],PX.at[i],k);BXR.big=lerp(1.9,PX.big,k);BXR.most=lerp(1.0,PX.most,k);}
 const pageOn=up>.999&&typeof GL!=='undefined'&&GL.sets&&GL.sets.page&&GL.sets.page.group.visible&&GL.sets.page.uA.value>.995;
 {const p=typeof GL!=='undefined'&&GL.sets&&GL.sets.people,ring=p&&p.group.visible&&p.uA.value>.2;focus=up>.22||(inn<.6&&!ring);high=up<=.2&&(inn>.62||inn<=0);}
 slide.visible=!pageOn;const stay=gone.value<.995;for(const m of BENCH)m.visible=stay;if(stay)slice.visible=E0>.001;
 fx.gain(.22,.35,.8,1);
 }
 return Object.assign(set,{
 mood:lab,
 params:{bench_in:1,bench_cut:1,bench_float:1,bench_on:1,bench_dye1:1,bench_dye2:1,bench_up:0,bench_lift:0},
 update,
 anchors:{block:[X0,.30,ZE],blade:[X0+.30,YE-.04,ZE+.07],slice:[X0,-.10,0],water:[X1,WL+.03,Z1+.16],slide:[X2-OFF,Y2+.02,Z2+.12],up:[0,0,0],center:[0,0,0]},
 labels:[],
 cam:{default:[5,13,3.0,.10,-.06,-.10],cut:[24,15,1.95,X0+.10,.02,-.02],water:[-3,29,1.66,X1+.06,-.27,.14],dye:[18,36,1.34,X2-.09,-.33,.07],in:[4,5,2.3,.23,-.29,.17],up:[0,2,3.05,0,0,0]},
 controls:[],xr:BXR,
 explore:()=>({bench_in:1,bench_cut:1,bench_float:1,bench_on:1,bench_dye1:1,bench_dye2:1,bench_up:0,bench_lift:0}),
 api:()=>({slide:LIE}),
 });
});
SETS.bench.prep=ms=>MODELS.prep('bench page',ms);
SETS.page=calmParts(function*(K){
 const{THREE,clamp,lerp}=K,set=K.newSet('page'),fx=FX.of(set),A=n=>MODELS.arr('page',n),P_=STAIN(),{W,H,SC,BEND,KIND,COL,bend,bends:BENDS,glsl:PIC,pane:PANE,own:STAINED}=P_;
 const st=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);},v4=(...a)=>({value:new THREE.Vector4(...a)}),v1=x=>({value:x}),f3=x=>x.toFixed(4),b8=c=>c.map(v=>Math.round(255*Math.sqrt(v)));
 const root=new THREE.Group();root.scale.setScalar(SC);set.group.add(root);
 const uKa=v4(0,0,0,0),uKb=v1(0),uPaint=v1(0),uTile=v4(0,0,0,0),uRing=v1(0),uNet=v1(0),uSolid=v1(0),uRise=v1([0,0,0,0,0]),uRun=v4(0,0,0,0),uUp=v1(0),SHARE={uKa,uKb,uPaint,uTile,uRing,uNet,uSolid,uRise,uRun,uUp};
 const get=(m,k,f)=>Object.defineProperty(m,k,{configurable:true,enumerable:true,get:f,set(){}}),LAST='{ bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? c : mix(vBk, c, vOn)), 1.0) * (ar ? vOn : 1.0); }';
 const glassy=(m,thin,whole=false)=>{FX.over(m);if(!m.fragmentShader.includes(LAST))throw new Error('page: the look has changed its last line');m.fragmentShader=m.fragmentShader.replace(LAST,'{ bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? c : mix(vBk, c, vOn)), 1.0) * (pgA * pgV * (ar ? vOn : 1.0)); }');const on=()=>FX.u.uAR.value>.5||thin();get(m,'transparent',on);get(m,'blending',()=>(on()?THREE.CustomBlending:THREE.NoBlending));get(m,'depthWrite',()=>(whole?FX.u.uAR.value<=.5||(!thin()&&set.uA.value>.98):!on()));return m;};
 yield;
 const VIEW='float clear, lamp = pgLamp(vXY); vec3 pic = pgPic(vXY, vec2(1.0), lamp, clear);';
 const RISE=`uniform float uSolid, uRise[5]; uniform vec4 uRun;
`;
 function page(s){
 const own=STAINED(s,SHARE),g=new THREE.Group();root.add(g);const add=(geo,m,order)=>{const e=new THREE.Mesh(geo,m);e.frustumCulled=false;e.renderOrder=order;g.add(e);return e;};
 const flat={coat:.5,side:THREE.DoubleSide,uniforms:own,head:BENDS+'varying vec2 vXY;',move:'vXY = p.xy; n = pgTurn(p.x, n); p = pgBend(p);'};
 const star=P_.star(s),sheet=add(star,FX.solid(set,Object.assign({geo:star,fhead:PIC,body:VIEW+PANE+' m.emi += vBk * (1.0 - smoothstep(0.0, 0.9, uLamp.y * 2.9 - length(vXY)));'},flat)),1);
 const rg=P_.round(s),glow=add(rg,glassy(FX.solid(set,Object.assign({geo:rg,fhead:PIC+'uniform vec4 uTile; uniform float uSolid;',body:`float lamp = pgLamp(vXY) * mix(0.35, 1.0, uLamp.w), e_ = pgFar(pgEdge(vXY)); vec3 pic = pgRound(e_); e_ *= lamp * lamp; ${PANE} pgA = e_ * mix(1.0, 0.12, uSolid) * (1.0 - smoothstep(0.0, 0.30, uTile.x));`},flat)),()=>true),30);get(glow.material,'depthFunc',()=>(panesOn&&uTile.value.x<.3?THREE.AlwaysDepth:THREE.LessEqualDepth));
 const bg=SETS.page.built[s],block=add(bg,FX.solid(set,{geo:bg,uv:true,coat:.6,rough:.34,uniforms:own,head:BENDS+RISE+'varying vec3 vB;',move:`float k_ = floor(aMat.x * 6.0 + 0.5), r_ = k_ > 4.5 ? uSolid : k_ < 0.5 ? uRise[0] : k_ < 1.5 ? uRise[1] : k_ < 2.5 ? uRise[2] : k_ < 3.5 ? uRise[3] : uRise[4];
p = vec3(mix(aUv, position.xy, r_), position.z * r_ + color.x * uSolid + (k_ > 4.5 ? 0.0 : 0.004)); n = normalize(vec3(normal.xy * r_ - color.yz * uSolid, normal.z + 0.6 * (1.0 - r_))); n = pgTurn(p.x, n); p = pgBend(p); vB = p; vCol = vec4(k_, aMat.yzw); vBake = vec4(1.0, 0.0, 0.0, 0.0); if (k_ < 4.5 && r_ < 0.004) on = 0.0;`,fhead:PIC,
 body:`float k_ = floor(vCol.x + 0.5), clear, lamp = pgLamp(vUv), lq = lamp; vec3 N = normalize(vN); const vec3 L_ = vec3(-0.750, 0.485, 0.450); vec2 l2 = vec2(-0.840, 0.543);
vec3 pic = pgPic(vUv, vec2(1.0), lamp, clear);

vec2 uv = pgUV(vUv), q1 = pgDyes(uv), q0 = pgDyes(uv + vec2(l2.x, -l2.y) * 0.0016); float emb = clamp((q1.x + q1.y - q0.x - q0.y) * 0.55, -0.5, 0.5);
float nl = dot(N, L_), sh = 0.20 + 1.22 * max(nl * 0.72 + 0.28, 0.0) + 0.34 * emb * max(nl + 0.3, 0.0), up_ = 0.0;
if (k_ > 4.5) {
for (int i = 0; i < 4; i++) { float s_ = 0.014 + 0.012 * float(i * i) + 0.022 * float(i); vec3 m_ = texture2D(uPm, pgUV(vUv + l2 * s_)).rgb; float t_ = floor(m_.g * 5.1), h_ = t_ < 0.5 ? uRise[0] : t_ < 1.5 ? uRise[1] * (i < 1 ? 1.0 : 0.0) : t_ < 2.5 ? uRise[2] : t_ < 3.5 ? uRise[3] : uRise[4]; up_ = max(up_, smoothstep(0.44, 0.60, m_.r) * h_ * (1.0 - 0.16 * float(i))); }
sh *= 1.0 - 0.62 * up_;
}
if (k_ < 0.5) pic = mix(pic, uCols[0] * lamp * (0.62 + 0.40 * dot(pic, vec3(0.3, 0.5, 0.2))) + pic * 0.18, 0.62 * uRise[0]);
if (k_ == 1.0) pic = mix(pic, mix(vec3(1.0, 0.90, 0.70), uCols[1], 0.62) * (lamp * (0.55 + 0.60 * dot(pic, vec3(0.3, 0.5, 0.2)))), 0.80 * uRise[1]);
if (k_ < 0.5) sh = mix(sh, 0.45 + 0.75 * sh, uRise[0]);
float ri_ = k_ > 4.5 ? smoothstep(0.03, 0.17, pgEdge(vUv)) : 1.0; sh = mix(min(sh, 0.80), sh, ri_);
sh = mix(1.0, sh, uSolid); pic *= sh * mix(vec3(1.0), mix(vec3(0.93, 0.88, 1.0), vec3(1.05, 1.0, 0.94), clamp(sh, 0.0, 1.0)), uSolid);

float nv = clamp(dot(N, normalize(vV)), 0.0, 1.0), mine = k_ == 2.0 ? smoothstep(-0.02, 0.05, uRun.w - vCol.y) : 0.0, own_ = max(uRise[2], 0.0) * mine;
pic = mix(pic, vec3(1.0, 0.90, 0.80) * (lq * sh * sh * (uFin > 0.5 ? 1.0 : 0.62) * (0.36 + 0.52 * dot(pic, vec3(0.3, 0.5, 0.2)))), (uFin > 0.5 ? 0.60 : 0.72) * own_) + vec3(1.0, 0.70, 0.42) * (own_ * lq * (0.04 + 0.26 * (1.0 - nv) * (1.0 - nv)));

{ vec3 w_ = pgBend(uRun.xyz) - vB; float d2 = dot(w_, w_); pic += vec3(1.0, 0.70, 0.40) * (pic + 0.10) * (smoothstep(0.0, 0.05, uRun.w) * (1.0 - smoothstep(0.94, 1.0, uRun.w)) * lq * 0.085 * max(dot(N, normalize(w_)), 0.0) / (d2 + 0.020)); }
if (vCol.w > 0.5) pic += vec3(1.0, 0.86, 0.80) * (lq * uRise[3] * 0.16 * (1.0 - nv));
${PANE} m.n = N; m.rough = mix(0.42, 0.20, vCol.z); m.coat = mix(0.35, 1.0, vCol.z) * mix(1.0, 0.75, uSolid) * ri_;`}),0);
 return{g,own,sheet,glow,block};
 }
 const Y=page('y'),O=page('o'),ONE=OVARY3D_DATA.place.square,XRP=P_.XR,ONEXR={at:[0,0,0],big:1,most:1};
 yield;
 const uRead=v4(0,0,0,0),LINE=u=>.5-Math.sin(Math.asin(1-2*clamp(u,0,1))/3);
 const RB=(()=>{
 const[x,y,z,a]=ONE.at,b=a/2,zf=z+.030,K_=[[x-b,y,zf],[x,y,zf],[x+b,y,zf],[.34,.125,1.585],[.53,.19,1.36],[.43,.33,1.02],[.02,.42,.86],[-.41,.37,1.04],[-.52,.22,1.36],[-.33,.135,1.585],[x-b,y,zf],[x,y,zf],[x+b,y,zf]],D=[],cr=(a,b,c,d,u)=>b.map((_,i)=>.5*(2*b[i]+(c[i]-a[i])*u+(2*a[i]-5*b[i]+4*c[i]-d[i])*u*u+(3*b[i]-a[i]-3*c[i]+d[i])*u*u*u));
 for(let i=0;i<K_.length-1;i++)for(let k=0;k<50;k++)D.push(cr(K_[Math.max(0,i-1)],K_[i],K_[i+1],K_[Math.min(K_.length-1,i+2)],k/50));D.push(K_[K_.length-1]);
 const F=[0];for(let k=1;k<D.length;k++)F.push(F[k-1]+Math.hypot(...D[k].map((v,j)=>v-D[k-1][j])));const all=F[F.length-1],WAY=[];for(let i=0,k=0;i<32;i++){const to=all*i/31;while(k<D.length-2&&F[k+1]<to)k++;const u=(to-F[k])/(F[k+1]-F[k]);WAY.push(new THREE.Vector3(...D[k].map((v,j)=>v+(D[k+1][j]-v)*u)));}
 const n=39,ROWS=13,ADV=.0118,dt=.031,v=(n/ROWS*ADV-a/n)/dt,L=all-2*a,off=.34;return{n,dt,v,L,off,ROWS,ADV,PH:.0179,WAY,T:(n-1)*dt+.1+(L+a)/v};
 })();
 const TS=W/24,TI=A('ytile'),NT=TI.length/4,r=K.rng(77);let square=null;
 const panes=(()=>{
 const b=new THREE.BoxGeometry(1,1,1),g=new THREE.InstancedBufferGeometry();g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('normal',b.attributes.normal);g.instanceCount=NT;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);
 const P=new Float32Array(4*NT),Q=new Float32Array(4*NT),C=new Uint8Array(4*NT),xy=i=>[(TI[4*i]-12.5)*TS,(8.5-TI[4*i+1])*TS];let one=0,best=9;for(let i=0;i<NT;i++){const[x,y]=xy(i),d=Math.hypot(x-ONE.win[0],y-ONE.win[1]);if(TI[4*i+3]===3&&d<best){best=d;one=i;}}square=xy(one);
 for(let i=0;i<NT;i++){const[x,y]=xy(i),k=TI[4*i+3];P.set([x,y,(r()-.5)*.85,TI[4*i+2]>26?1:0],4*i);Q.set([clamp(.5*(x/W+.5)+.5*r(),0,1),k<5?1:0,(r()-.5)*.5,i===one?9:(r()-.5)*.5],4*i);C.set([...(k<5?b8(COL[k]):[255,255,255]),255*Math.min(k,5)/5],4*i);}
 g.setAttribute('iPos',new THREE.InstancedBufferAttribute(P,4));g.setAttribute('iQuat',new THREE.InstancedBufferAttribute(Q,4));g.setAttribute('iTint',new THREE.InstancedBufferAttribute(C,4,true));
 const m=glassy(FX.solid(set,{geo:g,coat:.6,uniforms:Object.assign({},Y.own,{uRead}),fhead:PIC,head:BENDS+'uniform vec4 uTile, uRead; varying vec2 vXY; varying vec4 vGel; varying vec3 vEO;',
 move:`float T = uTile.x, far = smoothstep(0.0, 0.55, T), one = iQuat.w > 5.0 ? uTile.z : 0.0, od = iQuat.x, vt = smoothstep(od * 0.9, od * 0.9 + 0.1, uTile.y), hop = vt * (1.0 - vt) * 4.0; vXY = mix(at.xy, vec2(${f3(ONE.win[0])}, ${f3(ONE.win[1])}), one) + position.xy * mix(${f3(TS)}, ${f3(ONE.win[2])}, one); vEO = vec3(abs(normal.z) < 0.5 ? 1.0 : 0.0, iQuat.w > 5.0 ? 2.0 : 1.0 - mix(0.82, 0.12, uTile.y) * uTile.z, iPos.w);
vGel = vec4(tint.rgb, vt * (iQuat.y > 0.5 ? 1.0 : -1.0)); tint.rgb = vec3(1.0); float s_ = mix(1.0, 0.90, far) * (iPos.w > 0.5 ? 1.0 : 1.0 - smoothstep(0.0, 0.10, T)) * mix(1.0 + ${f3(ONE.at[3]/SC/TS/.9-1)} * one, 1.0 - smoothstep(0.62 * fract(od * 7.31), 0.62 * fract(od * 7.31) + 0.38, uTile.w), iQuat.w > 5.0 ? 0.0 : 1.0);
vec3 l_ = position * vec3(vec2(${f3(TS)}) * s_, 0.016 * far); float ry = iQuat.z * T * 0.5 * (1.0 - one), rx = (iQuat.w > 5.0 ? 0.0 : iQuat.w) * T * 0.36; l_.xz = mat2(cos(ry), sin(ry), -sin(ry), cos(ry)) * l_.xz; l_.yz = mat2(cos(rx), sin(rx), -sin(rx), cos(rx)) * l_.yz; n.xz = mat2(cos(ry), sin(ry), -sin(ry), cos(ry)) * n.xz;
p = vec3(at.xy * (1.0 + 0.10 * T), at.z * T + 0.04 * hop + 0.010 * T * sin(uT * 0.5 + 40.0 * od)); p.xy *= 1.0 - 0.06 * uTile.z; p.z -= 1.15 * uTile.z; p = mix(p, vec3(0.0, ${f3(ONE.at[1]/SC)}, ${f3(ONE.at[2]/SC)}), one) + l_; n = mix(pgTurn(p.x, n), n, one); p = mix(pgBend(p), p, one); at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0); if (s_ < 0.02) on = 0.0;`,
 body:`${VIEW} if (vEO.y > 1.5 && uRead.y > 0.5) { float x_ = (floor((vXY.x - ${f3(ONE.win[0]-ONE.win[2]/2)}) / ${f3(ONE.win[2])} * ${RB.n}.0) + 0.5) / ${RB.n}.0, go = uRead.x - (1.0 - x_) * ${f3(RB.n*RB.dt)}; pic *= 1.0 - 0.90 * smoothstep(0.0, 0.10, go) * smoothstep(0.0, 0.12, ${f3((RB.L+ONE.at[3])/RB.v+.10)} - go); }
float ga = abs(vGel.w), gl = max(vGel.w, 0.0), lu = dot(pic, vec3(0.3, 0.5, 0.2)), vEdge = vEO.x;
vec3 gel = pow(vGel.rgb, vec3(0.80)); pic = mix(pic, gel * (lamp * (0.20 + 1.25 * lu)), gl * 0.94); pic *= mix(vec3(1.0), vec3(0.34, 0.20, 0.33), ga * (1.0 - gl)) * min(vEO.y, 1.0);
if (vEdge > 0.5) pic = mix(vec3(0.86, 0.84, 0.90), gel * 1.35 + 0.10, gl) * (lamp * mix(0.70, 1.0, gl) * mix(1.0, 0.30, ga * (1.0 - gl)) * min(vEO.y, 1.0)); ${PANE} pgA = max(smoothstep(-0.012, 0.0, pgEdge(vXY)), vEO.z * max(smoothstep(0.0, 0.25, uTile.x), vEdge));`}),()=>uTile.value.x<.26,true);
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=1;Y.g.add(e);return e;
 })();
 yield;
 const ribbon=(()=>{
 const{n,dt,v,L,off,ROWS,ADV,PH,WAY}=RB,KN=ONE.at,side=KN[3]/n,x0=KN[0]-KN[3]/2,y0=KN[1]-KN[3]/2,N=n*n,sub=n/ROWS;
 const q=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('normal',q.attributes.normal);g.instanceCount=N;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);
 const P=new Float32Array(4*N),Q=new Float32Array(4*N),C=new Uint8Array(4*N).fill(255);let run=[];for(let i=0;i<N;i++){const cx=i%n,cy=i/n|0;if(!run.length)run=[Math.floor(10*r()),Math.floor(10*r()),10,0,11];P.set([x0+(cx+.5)*side,y0+(cy+.5)*side,(n-1-cx)*dt,(cy/sub|0)-(ROWS-1)/2],4*i);Q.set([(cx+.5)/n-.5,(cy+.5)/n-.5,(cy%sub-(sub-1)/2)*ADV,0],4*i);}
 for(let k=0;k<ROWS;k++){let l=[];while(l.length<n*sub)l.push(Math.floor(10*r()),Math.floor(10*r()),10,0,11);for(let j=0;j<n*sub;j++){const cx=j/sub|0,cy=k*sub+j%sub;Q[4*(cy*n+cx)+3]=l[j];}}
 g.setAttribute('iPos',new THREE.InstancedBufferAttribute(P,4));g.setAttribute('iQuat',new THREE.InstancedBufferAttribute(Q,4));g.setAttribute('iTint',new THREE.InstancedBufferAttribute(C,4,true));
 const m=glassy(FX.solid(set,{geo:g,uniforms:Object.assign({},Y.own,{uRead,uWay:v1(WAY),uFig:v1(P_.figures()),uPhv:Y.own.uPh,uPev:Y.own.uPe}),fhead:PIC+'uniform sampler2D uFig;',head:'uniform vec4 uRead; uniform vec3 uWay[32]; uniform sampler2D uPhv, uPev; varying vec2 vXY; varying vec4 vFig; varying vec3 vMean;',
 move:`{ float go = uRead.x - at.z, x_ = at.x - ${f3(x0)}, from = x_ - ${f3(KN[3])}, to = ${f3(L)} + x_, s = min(from + max(go - 0.10, 0.0) * ${f3(v)}, to), left = (to - s) / ${f3(v)}, away = smoothstep(0.0, ${f3(off)}, go) * smoothstep(0.0, ${f3(off)}, left);
float f = (s + iQuat.z * away + ${f3(KN[3])}) * ${f3(31/(L+2*KN[3]))}; f = clamp(f, 0.0, 30.999); int i = int(f); vec3 A = uWay[i], T = uWay[i + 1] - A, c_ = A + T * fract(f); T = normalize(T);
vec3 e = normalize(fxEye() - (uSI * modelMatrix * vec4(c_, 1.0)).xyz), X = normalize(cross(vec3(0.0, 1.0, 0.0), e)), U = cross(e, X); vec2 l_ = normalize(vec2(dot(T, X), dot(T, U)) + vec2(1e-4, 0.0)); l_ = normalize(vec2(1.0, 1.6 * l_.x * l_.y)); vec3 R = mix(vec3(1.0, 0.0, 0.0), X * l_.x + U * l_.y, away), V_ = mix(vec3(0.0, 1.0, 0.0), U * l_.x - X * l_.y, away);
c_.y += at.w * ${f3(PH)} + 0.008 * sin(5.0 * s - 2.2 * uRead.x) * away; vec3 cell = vec3(at.xy, ${f3(KN[2]+.008)}); vec2 z = mix(vec2(${f3(side)}), vec2(${f3(PH*1.16)}), smoothstep(0.2, 0.9, away));
p = mix(cell, c_, away) + R * (position.x * z.x) + V_ * (position.y * z.y); n = vec3(0.0, 0.0, 1.0); vXY = vec2(${f3(ONE.win[0])}, ${f3(ONE.win[1])}) + (iQuat.xy + position.xy / ${n}.0) * ${f3(ONE.win[2])};
vec2 uv = vec2((${f3(ONE.win[0])} + iQuat.x * ${f3(ONE.win[2])}) / ${f3(W)} + 0.5, 0.5 - (${f3(ONE.win[1])} + iQuat.y * ${f3(ONE.win[2])}) / ${f3(H)}); float dh = -log(max(textureLod(uPhv, uv, 3.4).r, 0.012)), de = -log(max(textureLod(uPev, uv, 3.2).r, 0.012)); vMean = exp(-1.18 * (vec3(1.02, 1.20, 0.36) * dh + vec3(0.15, 1.02, 0.42) * de));
vCol.rgb = mix(mix(vec3(0.896, 0.485, 0.723), vec3(0.600, 0.470, 0.905), smoothstep(-0.25, 0.35, dh - de)), vec3(0.930, 0.760, 0.645), smoothstep(0.50, 0.70, dot(vMean, vec3(0.3, 0.5, 0.2)))) * (0.72 + 0.34 * fract(43.7 * iQuat.x + 91.3 * iQuat.y)); vFig = vec4((iQuat.w + 0.5 + position.x * 1.25) / 12.0, 0.5 + position.y, away, exp2(-70.0 * (go - 0.12) * (go - 0.12)));
if (go < 0.0 || left <= 0.0 || uRead.y < 0.5) on = 0.0; at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0); }`,
 body:`float clear, lamp = uLamp.x, k_ = vFig.z; vec3 pic = pgPic(vXY, vec2(1.0), lamp, clear); pic = mix(pic, vMean * lamp, smoothstep(0.0, 0.35, k_)); float ink = texture2D(uFig, vFig.xy).r, a_ = mix(1.0, ink, smoothstep(0.35, 0.85, k_));
pic = mix(pic, vCol.rgb * (uFin > 0.5 ? 1.35 : 0.90), smoothstep(0.35, 0.85, k_)) + vec3(1.0, 0.62, 0.30) * ((uFin > 0.5 ? 0.45 : 0.22) * vFig.w); if (a_ < 0.10) discard; ${PANE} m.coat = 0.0; m.open = 0.0; pgA = a_; pgV = smoothstep(0.0, 0.6, vOn);`}),()=>true,true);
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=31;set.group.add(e);return e;
 })();
 yield;
 const LIT='uniform vec4 uKa; uniform float uKb; uniform vec4 uLamp; float pgLit(float k) { return mix(uLamp.w, 1.0, k < 0.5 ? uKa.x : k < 1.5 ? uKa.y : k < 2.5 ? uKa.z : k < 3.5 ? uKa.w : uKb); }';
 const rings=(()=>{
 const I=A('yring'),P=Float32Array.from(A('yringp'),v=>v/1e4),cs=[],n=I.length/4;
 for(let i=0;i<n;i++){const[a,m,k,o]=I.subarray(4*i,4*i+4),pts=[];for(let j=0;j<m;j++)pts.push(bend(P[2*(a+j)],P[2*(a+j)+1],.014));cs.push({pts,w:[.0052,.0036],col:COL[k],light:1,free:o<5?o*.115:.58+.32*(o-5)/(n-5),seed:k/5});}
 const e=FX.threads(set,cs,{minPx:1.2,light:2.3,hot:.10,uniforms:Y.own,head:'uniform float uRing;'+LIT,move:'float go = (uRing - iAux.w) / (iAux.w < 0.5 ? 0.112 : 0.095), s0 = s2.x, e0 = clamp((go - s0) / max(s2.y - s0, 1e-3), 0.0, 1.0); B = mix(A, B, e0); if (e0 <= 0.0) light = 0.0; light *= pgLit(floor(iAux.z * 5.0 + 0.5)) * (1.0 + 2.5 * exp2(-60.0 * (go - s0) * (go - s0)) * step(go, 1.2));'});
 Y.g.add(e);return e;
 })();
 yield;
 const NODE=A('ynode'),EDGE=A('yedges'),nN=NODE.length/4,nE=EDGE.length/2;
 const net=(()=>{
 const I=A('yring'),P=A('yringp'),cs=[],at=i=>[NODE[4*i],NODE[4*i+1]],shape=i=>{const[a,m]=I.subarray(4*i,4*i+2),q=[];const l=Math.round(m/1.07),dx=P[2*a]-P[2*(a+l)],dy=P[2*a+1]-P[2*(a+l)+1];for(let j=0;j<l;j++){const w=st(.6,1,j/l);q.push([(P[2*(a+j)]+dx*w)/1e4,(P[2*(a+j)+1]+dy*w)/1e4]);}return q;},SH=Array.from({length:nN},(_,i)=>shape(i));
 const r=K.rng(5),len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),by=Array.from({length:nN},()=>[]);for(let e=0;e<nE;e++){const a=EDGE[2*e],b=EDGE[2*e+1],l=len(at(a),at(b));by[a].push([b,l,e]);by[b].push([a,l,e]);}
 let first=0,best=9;for(let i=0;i<nN;i++){const d=len(at(i),OVARY3D_DATA.place.square.win);if(d<best){best=d;first=i;}}
 const when=new Float32Array(nN).fill(1e9),done=new Uint8Array(nN),from=new Int16Array(nN).fill(-1);when[first]=0;for(;;){let i=-1;for(let k=0;k<nN;k++)if(!done[k]&&when[k]<1e8&&(i<0||when[k]<when[i]))i=k;if(i<0)break;done[i]=1;for(const[j,l,e]of by[i])if(when[i]+l+.16<when[j]){when[j]=when[i]+l+.16;from[j]=e;}}
 let end=0;for(const w of when)if(w<1e8)end=Math.max(end,w);const T=w=>.03+.80*Math.min(1,w/end),rim=(i,to)=>{let b=null,d=9;const c=at(i),l=len(c,to),u=[(to[0]-c[0])/l,(to[1]-c[1])/l];SH[i].forEach((p,k)=>{const x=p[0]-c[0],y=p[1]-c[1],m=Math.hypot(x,y),q=1-(x*u[0]+y*u[1])/m;if(q<d){d=q;b=k;}});return b;};
 const curve=(pts,col,w,light,t0,long,kd)=>cs.push({pts,w,col,light:clamp(long,.004,1),free:t0,seed:(kd+.1+.8*light)/5});
 for(let e=0;e<nE;e++){
 let a=EDGE[2*e],b=EDGE[2*e+1];if(when[a]>when[b])[a,b]=[b,a];const main=from[b]===e,ka=rim(a,at(b)),kb=rim(b,at(a)),p=SH[a][ka],q=SH[b][kb],l=len(p,q),t0=T(when[a])+(main? .012:.02+.10*r()),long=main?Math.max(.02,T(when[b])-t0):.10+.06*r(),s=(r()-.5)*.22*l,nx=-(q[1]-p[1])/(l||1),ny=(q[0]-p[0])/(l||1),n=l<.05?4:l<.16?7:11,pts=[];
 for(let k=0;k<n;k++){const u=k/(n-1),h=4*u*(1-u),w=s*h;pts.push(bend(p[0]+(q[0]-p[0])*u+nx*w,p[1]+(q[1]-p[1])*u+ny*w,.010+(.02+.10*l)*h));}
 const c=COL[NODE[4*a+3]],d=COL[NODE[4*b+3]];curve(pts,c.map((v,i)=>.16+.84*.5*(v+d[i])),main?[.0023,.0019]:[.0014,.0013],main?1:.30,t0,long,NODE[4*a+3]);
 }
 for(let i=0;i<nN;i++){
 const q=SH[i],m=q.length,k0=from[i]<0?0:rim(i,at(EDGE[2*from[i]]===i?EDGE[2*from[i]+1]:EDGE[2*from[i]])),t0=when[i]<1e8?T(when[i]):.86,half=m>>1,kd=NODE[4*i+3],c=COL[kd].map(v=>.14+.86*v),step=Math.max(1,Math.round(m/72));
 for(const s of[1,-1]){const pts=[],n=s>0?half:m-half;for(let k=0;k<=n;k+=step){const p=q[(k0+s*k+m)%m];pts.push(bend(p[0],p[1],.010));}const p=q[(k0+s*n+m)%m];if(n%step)pts.push(bend(p[0],p[1],.010));curve(pts,c,.0021+.004*NODE[4*i+2],.92,t0,.05+.10*NODE[4*i+2],kd);}
 }
 const e=FX.threads(set,cs,{minPx:.85,light:1,hot:.22,uniforms:Y.own,head:'uniform float uNet, uUp;'+LIT+`vec3 ntUp(vec3 p) { float u = clamp(uUp * 1.7 - 0.36 * length(p.xy - vec2(${f3(at(first)[0])}, ${f3(at(first)[1])})), 0.0, 1.0); u *= u * (3.0 - 2.0 * u); return normalize(vec3(-p.x, 0.0, ${f3(BEND)} - p.z)) * (u * (0.36 + 0.10 * sin(2.4 * p.x + 0.6) + 0.07 * cos(3.3 * p.y + 1.2 * p.x) + 0.012 * sin(1.1 * uT + 4.0 * p.x))); }`,move:`if (uUp > 0.0) { A += ntUp(A); B += ntUp(B); } float kd_ = floor(iAux.z * 5.0), go = clamp((uNet - iAux.w) / light, 0.0, 1.0), s0 = s2.x, e0 = clamp((go - s0) / max(s2.y - s0, 1e-3), 0.0, 1.0), li_ = (fract(iAux.z * 5.0) - 0.1) * 1.25; B = mix(A, B, e0); w2 *= 1.0 + 1.7 * uUp;
float run = fract(0.5 * (s0 + s2.y) * 0.8 - uT * 0.16 + 13.0 * iAux.w) - 0.5; light = e0 <= 0.0 ? 0.0 : pgLit(kd_) * li_ * (li_ < 0.5 ? 1.0 - 0.6 * uUp : 1.0) * (1.75 + 5.0 * exp2(-40.0 * (go - s0) * (go - s0)) * step(go, 0.999) + 1.1 * exp2(-90.0 * run * run) * smoothstep(0.9, 1.0, uNet));`});
 Y.g.add(e);return e;
 })();
 {const n=90,e=FX.glow(set,n,{light:.55,fall:3,uniforms:Y.own,head:BENDS+'uniform vec4 uLamp, uRun;',move:'float a_ = 61.0 * fract(P.x * 7.3 + P.y * 3.1); P += vec3(0.05 * sin(uT * 0.11 + a_), 0.06 * sin(uT * 0.08 + 1.7 * a_), 0.05 * sin(uT * 0.09 + 2.3 * a_)); light *= uLamp.y * (0.55 + 0.45 * sin(uT * 0.6 + a_)); if (r > 0.02) { P = pgBend(uRun.xyz); light = 1.6 * smoothstep(0.0, 0.03, uRun.w) * (1.0 - smoothstep(0.95, 1.0, uRun.w)); }'});
 for(let i=0;i<n;i++){const x=(r()-.5)*3.4,y=(r()-.5)*2.2,z=.12+.60*r()*r();e.at.iPos.set([...bend(x,y,z),.0045+.008*r()*r()],4*i);e.at.iCol.set([255,236,230,70+110*r()],4*i);}e.at.iPos.set([0,0,.4,.030],0);e.at.iCol.set([255,196,128,255],0);e.sent();root.add(e);}
 yield;
 let panesOn=false,alone=false;Object.defineProperty(panes,'visible',{get:()=>{const G_=typeof GL!=='undefined'&&GL.sets&&GL.sets.grove;return panesOn&&!(alone&&G_&&G_.group.visible);},set(){}});
 const BOTH=[Y,O],LIGHT={level:0,color:[0,0,0],at:[0,0,0],wide:2.8*SC,high:1.75*SC},MEAN=[P_.mean('y'),P_.mean('o')],VOTED=[0,1,2].map(i=>{let s=0,n=0;for(let k=0;k<NT;k++){const v=TI[4*k+3];if(TI[4*k+2]>26){s+=v<5? .55*COL[v][i]:.10;n++;}}return s/n;});
 function update(S,t){
 const c=k=>clamp(S[k],0,1),lit=c('page_light'),y=c('page_young'),o=c('page_old'),tl=c('page_tiles'),vo=c('page_votes'),ri=c('page_rings'),ne=c('page_net'),so=c('page_solid'),one=c('page_one'),al=c('page_alone'),kd=Math.round(S.page_kind);
 let some=0;const k=i=>{const v=kd===i?1:c('page_kind_'+KIND[i]);some+=v;return v;};
 uKa.value.set(k(0),k(1),k(2),k(3));uKb.value=k(4);uPaint.value=c('page_paint');uTile.value.set(tl,vo,st(0,1,one),al);
 {const X=ONE.xr,q=st(0,1,one);for(let i=0;i<3;i++)ONEXR.at[i]=lerp(XRP.at[i],X.at[i],q);ONEXR.big=lerp(XRP.big,X.big,q);ONEXR.most=lerp(XRP.most,X.most,q);}uRing.value=ri;uNet.value=ne;uUp.value=c('page_up');uSolid.value=so;
 {const any=Math.min(some,1),near=[uKa.value.x,uKa.value.y,uKa.value.z,uKa.value.w,uKb.value];for(let i=0;i<5;i++)uRise.value[i]=so*lerp(.55,lerp(.14,1,near[i]),any);}
 {const u=LINE(c('page_mark')),G_=SETS.page.built.y.userData.way;let i=1;while(i<G_.length-1&&u>G_[i][2])i++;const a=G_[i-1],b=G_[i],q=clamp((u-a[2])/(b[2]-a[2]),0,1);uRun.value.set(lerp(a[0],b[0],q),lerp(a[1],b[1],q),.40+.03*Math.sin(9*u),so>.001?u:0);}
 const quiet=(1-.42*st(0,.34,ri)*(1-so))*(1-.66*st(0,.16,ne))*(1-.45*c('page_up'))*(1-lerp(.17,.07,vo)*al),
 apart=tl>.001||vo>.001,both=y*o,keep=lerp(1,lerp(.30,.56,so),Math.min(some,1));
 for(const P of BOTH){
 const a=P===Y?y:o,me=P===Y;P.g.visible=a>.004;if(!P.g.visible)continue;
 P.own.uLamp.value.set(lit*a*(me?quiet:1),lit,t*.11,keep);P.g.scale.setScalar(lerp(1,.56,both)*lerp(.6,1,a));P.g.position.set((me?-.92:.92)*both,0,-1.2*(1-a));
 const flat=!(me&&apart);P.sheet.visible=flat&&so<=.001;P.block.visible=flat&&so>.001;P.glow.visible=flat||tl<.3;
 }
 root.rotation.set(.04*so*Math.sin(.41*t+1),.11*so*Math.sin(.52*t-.9),0);
 panesOn=apart;alone=al>.999;
 {const q=c('page_read'),on=q>0&&q<1&&y>.5;uRead.value.set(LINE(q)*RB.T,on?1:0,0,0);ribbon.visible=on;}
 rings.visible=ri>.001;net.visible=ne>.001;fx.gain(.5,.4,.9,1);
 {const w=y+o>1?1/(y+o):1,left=1-.97*al,part=(some>.01?lerp(1,lerp(.42,.75,so),Math.min(some,1)):1)*(1-.25*so);LIGHT.level=lit*Math.min(1,y+o)*quiet*part*left*(1-.25*vo);for(let i=0;i<3;i++)LIGHT.color[i]=lerp(w*(y*MEAN[0][i]+o*MEAN[1][i]),VOTED[i],vo*y);LIGHT.at[2]=.13*so*SC;}
 }
 const first=(k,side=0)=>{let b=null;for(let i=0;i<nN;i++)if(NODE[4*i+3]===k&&(!b||NODE[4*i+2]>b[2]))b=NODE.subarray(4*i,4*i+4);return bend(b[0]+side*b[2],b[1]+b[2],.06).map(v=>v*SC);};
 const kinds={};for(const k of KIND)kinds['page_kind_'+k]=0;
 return Object.assign(set,{
 mood:{top:'#0c0a10',low:'#070609',pool:'#241c24',size:1.25,up:.02},
 params:Object.assign({page_light:1,page_solid:0,page_rings:0,page_tiles:0,page_votes:0,page_paint:0,page_net:0,page_young:1,page_old:0,page_one:0,page_alone:0,page_mark:0,page_read:0,page_up:0,page_kind:-1},kinds),
 update,
 anchors:{center:[0,0,0],vessel:first(0),macrophage:first(1),albicans:first(2),follicle:first(3),cyst:first(4),square:[ONE.at[0]-ONE.at[3]/2,ONE.at[1]-ONE.at[3]/2-.035,ONE.at[2]],net:[.2,.2,.2]},
 labels:KIND.map((k,i)=>({text:()=>[T('kn.'+k),''],at:k,cls:['mag','grn','','amb','cyn'][i],alpha:S=>(S.page_young>.5&&S.page_old<.5&&Math.round(S.page_kind)===i?1:0)})),
 cam:{default:[0,2,3.05,0,0,0],near:[-10,3,2.1,-.26,.08,0],side:[31,9,3.0,0,0,.1],one:OVARY3D_DATA.place.view.one,both:[0,3,3.6,0,0,0]},
 xr:ONEXR,
 controls:[{key:'view',label:T('p.view'),options:['stained','solid','squares','paint','net'].map(k=>[k,T('p.'+k)])},{key:'age',label:T('p.age'),options:[['young',T('p.young')],['old',T('p.old')]],when:c=>c.view!=='squares'&&c.view!=='net'}],
 explore:c=>{const old=c.age==='old'&&c.view!=='squares'&&c.view!=='net';return{page_light:1,page_young:old?0:1,page_old:old?1:0,
 page_solid:c.view==='solid'?1:0,page_mark:c.view==='solid'?1:0,page_tiles:c.view==='squares'?1:0,page_votes:c.view==='squares'?1:0,page_paint:c.view==='paint'?1:0,page_net:c.view==='net'?1:0,page_up:c.view==='net'?1:0,page_rings:0};},
 api:()=>({reads:RB.T,way:RB.L,things:nN,tiles:NT,square,light:LIGHT}),
 });
});
SETS.page.built={};
SETS.page.build=AWAY.clerk(async({M,arr,s},rest)=>{
 const A=n=>arr[n];
 const KW=M.waves,T=M.T,{sin,cos,asin,hypot,PI,sqrt,max,min,round}=Math,P=[],B=[],U=[],D=[],I=[];let n=0;
 const waves=(x,y,z,ph,f)=>{let w=0;for(let i=0;i<6;i++)w+=sin(f*(1+.37*i)*(KW[i][0]*x+KW[i][1]*y+KW[i][2]*z)+ph[i])/(1+.45*i);return w/2.1;};
 const[EW,EH,EX,EY]=M.edge,E=A('edge'),G=new Float32Array(EW*EH),UP=.13,IN=.235;for(let j=0;j<EH;j++)for(let i=0;i<EW;i++){let a=0,c=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const w=(2-y*y)*(2-x*x);a+=w*E[min(EH-1,max(0,j+y))*EW+min(EW-1,max(0,i+x))];c+=w;}G[j*EW+i]=a/c/255*.92-.66;}await rest();
 const inn=(x,y)=>{const u=min(EW-1.001,max(0,(x/EX+.5)*EW-.5)),v=min(EH-1.001,max(0,(.5-y/EY)*EH-.5)),i=u|0,j=v|0,a=u-i,b=v-j,k=j*EW+i;return(G[k]*(1-a)+G[k+1]*a)*(1-b)+(G[k+EW]*(1-a)+G[k+EW+1]*a)*b;};
 const swell=(x,y)=>{const e=min(1,max(0,inn(x,y)/IN));return UP*sqrt(1-(1-e)*(1-e))*(1+.10*sin(2.6*x+1.1)*cos(3.1*y));},cap=v=>max(-2.5,min(2.5,v));
 const put=(p,x,y,L,rim)=>{P.push(p[0],p[1],p[2]);B.push(rim?0:swell(x,y),cap((swell(x+.012,y)-swell(x-.012,y))/.024),cap((swell(x,y+.012)-swell(x,y-.012))/.024));U.push(x,y);D.push(round(255*L.kind/6),round(255*(L.at||0)),round(255*(L.wet||0)),L.egg?255:0);return n++;};
 const patch=(rows,sides,at,L)=>{const e=at(0,0),c=put(e,e[3]===undefined?e[0]:e[3],e[4]===undefined?e[1]:e[4],L),b=n;for(let j=1;j<=rows;j++)for(let i=0;i<sides;i++){const q=at(j,i);put(q,q[3]===undefined?q[0]:q[3],q[4]===undefined?q[1]:q[4],L);}
 for(let i=0;i<sides;i++){const k=(i+1)%sides;I.push(c,b+i,b+k);for(let j=1;j<rows;j++){const p=b+(j-1)*sides,q=b+j*sides;I.push(p+i,q+i,q+k,p+i,q+k,p+k);}}};
 const r=A('rim'),m=r.length/2,step=max(1,round(m/260)),R=[];for(let i=0;i<m;i+=step)R.push([r[2*i]/1e4,r[2*i+1]/1e4]);
 {const N=R.length,F=[0,.16,.32,.46,.58,.68,.76,.82,.87,.91,.94,.965,.985,1],L={kind:5,wet:.35},c=put([0,0,0],0,0,L),b=n,J=F.length;for(let j=1;j<=J+1;j++){for(let i=0;i<N;i++){const k=j<J?F[j]:1,x=R[i][0]*k,y=R[i][1]*k;put([x,y,j<J?0:-.06*(j-J+1)],x*(j<J?1:.985),y*(j<J?1:.985),L,j>=J-1);}if(j%4===0)await rest();}
 for(let i=0;i<N;i++){const k=(i+1)%N;I.push(c,b+i,b+k);for(let j=1;j<=J;j++){const p=b+(j-1)*N,q=b+j*N;I.push(p+i,q+i,q+k,p+i,q+k,p+k);}}}await rest();
 const rd=A('rd'),EG=M[s].eggs||[],mix=(a,b,k)=>a+(b-a)*k,over=(a,b,k)=>{const h=max(0,min(1,.5+.5*(a-b)/k));return mix(b,a,h)+k*h*(1-h);};
 for(let q=0;q<rd.length;q+=18){
 const[kind,stage,cx,cy,cz,rx,ry,rz,turn,wob,f]=rd.subarray(q,q+11),ph=rd.subarray(q+11,q+17),w=rd[q+17],ca=cos(turn),sa=sin(turn),Q=sqrt(rx*ry),t0=asin(max(-.9,min(.9,-cz/rz))),c0=cos(t0),s0=sin(t0),egg=EG.find(e=>e[0]===q/18),sides=round(10+150*Q),L={kind,wet:kind===3? .5:kind===1? .7:1};
 const edge=a=>{const x=cos(a)*c0,y=sin(a)*c0,k=1+wob*waves(x,y,s0,ph,f);return[k*(ca*rx*x-sa*ry*y),k*(sa*rx*x+ca*ry*y)];};
 if(kind===3&&stage===3){
 const H=.46*Q+.02,mid=(1+w)/2,half=(1-w)/2,rows=26,up=k=>(k>=mid?H*sqrt(max(0,1-((k-mid)/half)**2)):k>w?H*(.50+.50*sqrt(1-((mid-k)/half)**2)):.022+(H*.50-.022)*(k/w)**4),at=j=>(j<12?w*j/12:j<25?mix(w,1,.5-.5*cos((j-12)/13*PI)):1);
 patch(rows,sides,(j,i)=>{const e=edge(i/sides*2*PI),k=at(j),x=cx+e[0]*k,y=cy+e[1]*k;let z=j===rows?-.03:up(k);if(egg&&j<rows){const d=hypot(x-egg[1],y-egg[2]),h=egg[4]+.042;if(d<h*1.25)z=over(z,.010+.92*sqrt(max(0,h*h-d*d)),.03);}return[x,y,z];},L);
 }else if(kind===3&&egg){
 const H=.62*Q,rows=13;patch(rows,sides,(j,i)=>{const e=edge(i/sides*2*PI),k=min(1,j/(rows-1)),g=egg[4]/Q,u=(k-(1+g)/2)/((1-g)/2);return[cx+e[0]*k,cy+e[1]*k,j===rows?-.02:k<g?H*.45:H*mix(u<0? .45:0,1,sqrt(max(0,1-u*u)))];},L);
 }else{
 const H=kind===1?1.9*Q:kind===4? .7*Q:.85*Q,rows=max(5,round(4+40*Q));patch(rows,max(9,round(9+70*Q)),(j,i)=>{const S_=max(9,round(9+70*Q)),a=i/S_*2*PI,e=edge(a),k=sin(min(1,j/(rows-1))*PI/2),l=kind===1?1+.22*waves(cos(a)*k,sin(a)*k,.6,ph,3.1):1;return[cx+e[0]*k,cy+e[1]*k,j===rows?-.02:H*l*cos(min(1,j/(rows-1))*PI/2)];},L);
 }
 if(egg&&kind===3){const[,x,y,,g]=egg,z=stage===3? .012+.72*(g+.042):.62*Q*.55,S_=round(20+200*g);patch(12,S_,(j,i)=>{const t=j/12*2.0,a=i/S_*2*PI,k=sin(t),b=min(k,.97)*(t>PI/2?1.02:1);return[x+g*k*cos(a),y+g*k*sin(a),z+g*cos(t),x+g*b*cos(a),y+g*b*sin(a)];},{kind:3,wet:1,egg:1});}
 if(!(q%90))await rest();
 }
 const lb=A('lb'),Z=[];for(let q=0;q<lb.length;q+=4+4*lb[q+3])Z.push({x:lb[q],y:lb[q+1],R:lb[q+2],B:Array.from({length:lb[q+3]},(_,i)=>lb.subarray(q+4+4*i,q+8+4*i))});
 const W=[Z.reduce((a,b)=>(b.x<a.x?b:a))];{const big=Z.reduce((a,b)=>(b.R>a.R?b:a)),left=Z.filter(z=>z!==W[0]);let next=big===W[0]?null:big;while(left.length){const l=W[W.length-1],z=next||left.reduce((a,b)=>(hypot(b.x-l.x,b.y-l.y)<hypot(a.x-l.x,a.y-l.y)?b:a));next=null;W.push(z);left.splice(left.indexOf(z),1);}}
 const way=[[W[0].x-.62,W[0].y+.10],...W.map(z=>[z.x,z.y]),[W[W.length-1].x+.55,W[W.length-1].y+.28]];let sum=0;for(let i=0;i<way.length;i++){if(i)sum+=hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1]);way[i][2]=sum;}for(const p of way)p[2]/=sum;
 for(const z of Z){
 const sides=round(34+210*z.R),rows=round(9+52*z.R),rim=Float32Array.from({length:sides},(_,i)=>{const c=cos(i/sides*2*PI),v=sin(i/sides*2*PI);let far=0;for(const[bx,by,bz,br]of z.B){const x=bx-z.x,y=by-z.y,u=x*c+y*v,w=x*v-y*c,q=br*br-bz*bz-w*w;if(q>0)far=max(far,u+sqrt(q));}return far;}),edge=i=>(rim[(i+sides-1)%sides]+2*rim[i%sides]+rim[(i+1)%sides])/4,big=max(...rim);
 patch(rows,sides,(j,i)=>{const k=sin(min(1,j/(rows-1))*PI/2),a=i/sides*2*PI,x=z.x+k*edge(i)*cos(a),y=z.y+k*edge(i)*sin(a);if(j===rows)return[x,y,-.03];const d=hypot(x-z.x,y-z.y)/big;let h=.90*z.R*sqrt(max(0,1-.9*d*d));for(const[bx,by,bz,br]of z.B){const d=1.2*br*br-(x-bx)**2-(y-by)**2;if(bz>-.01&&d>0)h=over(h,.95*bz+.95*sqrt(d),.11*z.R+.010);}h*=sqrt(1-k**7);return[x,y,j===rows-1?min(h,.3*h+.004):h];},{kind:2,at:way[1+W.indexOf(z)][2],wet:.72});await rest();
 }
 const tb=A('tb'),tp=A('tp');let at=0;for(let q=0;q<tb.length;q+=11){
 const wob=tb[q+1],f=tb[q+2],ph=tb.subarray(q+3,q+9),wall=tb[q+9],tw=tb[q+10],pt=i=>[tp[at+4*i]/1e4,tp[at+4*i+1]/1e4,tp[at+4*i+2]/1e4,tp[at+4*i+3]/1e4],C=Array.from({length:41},(_,i)=>pt(i)),O=C[20],end=32,sides=O[3]>.06?26:O[3]>.034?18:12,L={kind:0,wet:.8};
 const skin=(c,u,r)=>{let g=r;for(let k=0;k<2;k++)g=r-wob*waves(c[0]+u[0]*g,c[1]+u[1]*g,c[2],ph,f);return g;},a=i=>i/sides*2*PI;
 const ring=(j,i,k)=>{const c=C[j],e=C[min(40,j+1)],b=C[max(0,j-1)],l=hypot(e[0]-b[0],e[1]-b[1],e[2]-b[2]),g=a(i),u=[cos(g),sin(g)],d=(u[0]*(e[0]-b[0])+u[1]*(e[1]-b[1]))/l;return[c[0]+u[0]*skin(c,u,c[3])/sqrt(max(.2,1-d*d))*k,c[1]+u[1]*skin(c,u,c[3])/sqrt(max(.2,1-d*d))*k];},home=(i,k)=>{const u=[cos(a(i)),sin(a(i))],g=skin(O,u,O[3]);return[O[0]+u[0]*g*k,O[1]+u[1]*g*k];};
 const lu=1-wall,K_=[0,lu*.55,lu*.94,lu*1.02,.94],rows=K_.length-1+end-20+2;
 patch(rows,sides,(j,i)=>{const m_=K_.length-1;if(j<=m_){const k=K_[j],p=ring(end,i,k),h=home(i,k);return[p[0],p[1],C[end][2]-(j<3? .55*O[3]:0),h[0],h[1]];}const jj=max(20,end+1-(j-m_)),p=ring(jj,i,1),h=home(i,.93);return[p[0],p[1],j===rows?-.02:C[jj][2],h[0],h[1]];},L);at+=164;
 for(let t=0;t<tw;t++,at+=40){const C2=Array.from({length:10},(_,i)=>pt(i));if(C2[0][2]<.02||C2[0][2]>C[end][2]-.03)continue;const b2=n;let ref=[0,0,1];
 for(let j=0;j<10;j++){const c=C2[j],a=C2[max(0,j-1)],e=C2[min(9,j+1)],l=hypot(e[0]-a[0],e[1]-a[1],e[2]-a[2]),t_=[0,1,2].map(k=>(e[k]-a[k])/l),d=ref[0]*t_[0]+ref[1]*t_[1]+ref[2]*t_[2];ref=ref.map((v,k)=>v-d*t_[k]);const m_=hypot(...ref);ref=ref.map(v=>v/m_);const v=[t_[1]*ref[2]-t_[2]*ref[1],t_[2]*ref[0]-t_[0]*ref[2],t_[0]*ref[1]-t_[1]*ref[0]];
 for(let i=0;i<7;i++){const g=i/7*2*PI,r=c[3]*(j===9? .25:1),h=home(i,.9);put([0,1,2].map(k=>c[k]+(ref[k]*cos(g)+v[k]*sin(g))*r),h[0],h[1],L);if(j){const k=(i+1)%7,p=b2+(j-1)*7,q2=b2+j*7;I.push(p+i,p+k,q2+k,p+i,q2+k,q2+i);}}}}await rest();
 }
 const N=new Float32Array(3*n);for(let f=0;f<I.length;f+=3){const a=3*I[f],b=3*I[f+1],c=3*I[f+2],ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const i of[a,b,c]){N[i]+=x;N[i+1]+=y;N[i+2]+=z;}}await rest();
 const nb=new Int8Array(3*n);for(let i=0;i<3*n;i+=3){const l=hypot(N[i],N[i+1],N[i+2])||1;for(let k=0;k<3;k++)nb[i+k]=round(127*N[i+k]/l);}
 return{P:Float32Array.from(P),N:nb,C:Float32Array.from(B),D:Uint8Array.from(D),U:Float32Array.from(U),I:n>65535?Uint32Array.from(I):Uint16Array.from(I),way};
});
SETS.page.shape=v=>{const g=new THREE.BufferGeometry(),at=(k,a,w,one)=>g.setAttribute(k,new THREE.BufferAttribute(a,w,one));at('position',v.P,3,false);at('normal',v.N,3,true);at('color',v.C,3,false);at('aMat',v.D,4,true);at('aUv',v.U,2,false);g.setIndex(new THREE.BufferAttribute(v.I,1));g.userData.way=v.way;return g;};
MODELS.when('page',()=>{for(const s of['y','o']){const arr=Object.fromEntries(['rd','lb','tb','tp','rim','edge'].map(n=>[n,MODELS.arr('page',s+n).slice()]));SETS.page.build({M:MODELS.meta('page'),arr,s},Object.values(arr).map(a=>a.buffer)).then(v=>{SETS.page.built[s]=SETS.page.shape(v);},e=>{SETS.page.built.e=e;});}});
SETS.page.prep=ms=>{const B=SETS.page.built;if(!MODELS.prep('page',ms))return false;if(B.e)throw B.e;return!!(B.y&&B.o);};
SETS.grove=function(K){
 const{THREE,clamp,smooth,lerp}=K,set=K.newSet('grove'),I=MODELS.meta('grove'),NT=I.trees.length,NF=I.crowns.length,NV=NT+NF,fx=FX.of(set);
 fx.gain(.5,.8,1,1).fog(3,0);
 const v4=(a,b,c,d)=>({value:new THREE.Vector4(a,b,c,d)}),c3=(r,g,b)=>({value:new THREE.Vector3(r,g,b)});
 const NIGHT=OVARY3D_DATA.place.night,SQ=[-.36,1.52,-2.0],EYE=1.35,BACK=2;
 const AIR={uLampA:v4(0,-9,0,1),uLampC:c3(0,0,0),uLampB:v4(SQ[0],SQ[1],SQ[2],1),uLampD:c3(0,0,0)};
 const AIRG=`
uniform vec4 uLampA, uLampB; uniform vec3 uLampC, uLampD;
vec3 gSky(vec3 d) { float y = d.y, c = dot(d, vec3(-0.1601, 0.1301, -0.9785)) - 1.0, h = 0.10 + 0.90 * exp(y < 0.0 ? 3.0 * y : -3.4 * y);
return ${NIGHT.toFixed(3)} * (vec3(0.026, 0.062, 0.072) * (0.30 + 0.75 * exp(c * 2.0)) + vec3(0.16, 0.335, 0.345) * exp(c * 5.5) + vec3(0.40, 0.62, 0.56) * exp(c * 34.0) + vec3(0.022, 0.046, 0.062) * exp((dot(d, vec3(0.6191, 0.1598, 0.7689)) - 1.0) * 6.0)) * h + ${NIGHT.toFixed(3)} * vec3(0.0045, 0.0095, 0.0150) * (0.5 + 0.5 * max(y, 0.0)); }

vec4 gAir(vec3 e, vec3 p) { vec3 v = p - e; float d = length(v), ya = max(e.y, 0.0), yb = max(p.y, 0.0), dy = yb - ya, low = abs(dy) > 1e-3 ? 0.55 * (exp(-ya / 0.55) - exp(-yb / 0.55)) / dy : exp(-ya / 0.55), T = exp(-max(d - 0.8, 0.0) * (0.052 + 0.20 * low)); v /= d; if (v.y < 0.0) v.y *= 0.25; return uAR > 0.5 ? vec4(0.0, 0.0, 0.0, 1.0) : vec4(gSky(v) * (1.0 - T), T); }
`;
 const KEYS=OVARY3D_DATA.KEYS,kindC=KEYS.map(k=>{const l=FX.lin(OVARY3D_DATA.col[k]),m=Math.max(...l);return l.map(v=>Math.pow(v/m,k==='albicans'?1.1:1.45));});
 const uJ={value:Array.from({length:NT},()=>new THREE.Vector4(-1,0,99,0))},uJC={value:Array.from({length:NT},()=>new THREE.Vector4(1,1,1,1))};
 let trees=null,far=null,half=null,front=Infinity;
 {const g=new THREE.BufferGeometry(),at=new THREE.InterleavedBuffer(MODELS.arr('grove','at'),4),nor=new THREE.InterleavedBuffer(MODELS.arr('grove','nor'),4);
 g.setAttribute('position',new THREE.InterleavedBufferAttribute(at,3,0));g.setAttribute('aS',new THREE.InterleavedBufferAttribute(at,1,3));g.setAttribute('normal',new THREE.InterleavedBufferAttribute(nor,3,0,true));g.setAttribute('aG',new THREE.InterleavedBufferAttribute(nor,1,3,true));
 g.setAttribute('aB',new THREE.BufferAttribute(MODELS.arr('grove','uv'),2));g.setAttribute('aC',new THREE.BufferAttribute(MODELS.arr('grove','col'),4,true));g.setAttribute('aW',new THREE.BufferAttribute(MODELS.arr('grove','way'),4));g.setAttribute('aP',new THREE.BufferAttribute(MODELS.arr('grove','up'),4));g.setIndex(new THREE.BufferAttribute(MODELS.arr('grove','idx'),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);
 {const W=MODELS.arr('grove','way'),X=g.index.array,n=I.trees.findIndex(t=>t.z>-1.3);front=0;while(front<X.length&&W[4*X[front]]<n)front+=3;}
 const bark=fade=>{const m=FX.solid(set,{geo:g,side:THREE.DoubleSide,uniforms:Object.assign({uJ,uJC,uFade:{value:fade},uBark:{value:MODELS.tex('grove','bark',{repeat:true})}},AIR),head:`GROVE_V
${AIRG}
varying vec2 vB, vF; varying vec4 vW, vAir; varying vec3 vLit; flat varying vec4 vJ, vJC;
`,move:`
{ p = position * 0.0004; n = normalize(normal); vec4 J = uJ[int(aW.x + 0.5)]; float way = J.x > aW.y - 0.5 && J.x < aW.z - 0.5 ? 1.0 : J.x > aP.x - 0.5 && J.x < aP.y - 0.5 ? 0.5 : 0.0;
vJ = vec4(way, J.yzw); vJC = uJC[int(aW.x + 0.5)]; vB = aB * 0.001; vF = vec2(aP.z / 255.0, aP.w * 0.002); vW = vec4(aS * 0.001, max(aG, 0.0), aC.a, aW.w * 0.001); vLit = aC.rgb * aC.rgb * ${(I.top*NIGHT).toFixed(5)}; if (uAR > 0.5) vLit = vLit * 16.0 + vec3(0.012, 0.011, 0.009) * aC.g; }`,last:'vAir = gAir(eye, vP);',fhead:'uniform sampler2D uBark; uniform float uFade;',body:`{
vec3 N = m.n, q0 = dFdx(vP), q1 = dFdy(vP), b = texture2D(uBark, vB).rgb; vec2 t0 = dFdx(vB), t1 = dFdy(vB); vec3 S = q0 * t1.y - q1 * t0.y, T = q1 * t0.x - q0 * t1.x; float gl = vW.y, k = vF.x * (1.0 - gl) * (1.0 - 0.5 * vW.z), sg = sign(t0.x * t1.y - t1.x * t0.y);
vec2 sl = (b.rg - 0.5) * 2.0; vec3 N2 = normalize(N - (S * (sl.x / (length(S) + 1e-9)) + T * (sl.y / (length(T) + 1e-9))) * (sg * k * 0.95)); const vec3 M = vec3(-0.1601, 0.1301, -0.9785);
float l0 = 0.30 + max(dot(N, M) * 0.62 + 0.38, 0.0), l1 = 0.30 + max(dot(N2, M) * 0.62 + 0.38, 0.0), fur = b.b * k, tone = 0.72 + 0.56 * texture2D(uBark, vB * 0.17 + 0.3).b; vec3 c = vLit * (l1 / l0) * (1.0 - 0.80 * fur) * mix(1.0, tone, 1.0 - gl);
float nv = clamp(dot(N2, V), 0.0, 1.0), e = 1.0 - nv, fr = 0.04 + 0.96 * e * e * e * e * e; vec3 R = reflect(-V, N2);

if (gl > 0.0) { vec3 th = refract(-V, N, 0.70), sk = uAR > 0.5 ? vec3(0.0) : gSky(normalize(th - 0.35 * N)); float sp = pow(max(dot(R, M), 0.0), 26.0); c = mix(c, vLit * 0.5 + sk * (0.22 + 0.60 * nv * nv) + gSky(R) * fr * 1.2 + vec3(0.55, 0.85, 0.85) * sp * 0.24, gl); }
bool leaf = vW.w < 0.0016 && gl > 0.9; float rib = leaf ? exp2(-abs(vB.x) * 90.0) : 0.0;
if (leaf) { vec3 th = uAR > 0.5 ? vec3(0.20, 0.27, 0.25) : gSky(-V); c = (th * 0.75 + vLit * 1.2) * mix(vec3(0.30, 0.86, 0.62), vec3(0.75, 1.0, 0.92), rib) + gSky(R) * fr * 1.6 + vec3(0.55, 0.85, 0.85) * pow(max(dot(R, M), 0.0), 40.0) * 0.5; }
c += gSky(R) * (fr * 0.35 * (1.0 - gl) * (1.0 - fur));

{ vec3 al = mix(mix(vec3(0.17, 0.14, 0.11) * (1.0 - 0.75 * fur), vec3(0.05, 0.11, 0.05), vW.z), vec3(0.10), gl), l = uLampA.xyz - vP; float d2 = dot(l, l), i = 1.0 / (d2 + 0.004), nl; l *= inversesqrt(d2); nl = max(dot(N2, l), 0.0) * 0.85 + 0.15 * max(dot(N, l) * 0.5 + 0.5, 0.0); c += uLampC * i * (al * nl + (0.02 + 0.5 * gl) * pow(max(dot(R, l), 0.0), 24.0));
l = uLampB.xyz - vP; d2 = dot(l, l); i = 1.0 / (d2 + 0.03); l *= inversesqrt(d2); c += uLampD * i * (al * max(dot(N2, l) * 0.8 + 0.2, 0.0) + (0.02 + 0.4 * gl) * pow(max(dot(R, l), 0.0), 18.0)); }

if (vJ.x > 0.25) { float s = vW.x, back = vJ.y - s, on = smoothstep(-0.03, 0.01, back), lit = vJ.x > 0.75 ? on * (0.34 + 1.7 * exp(-max(back, 0.0) * 2.4)) : 0.0; lit += vJ.w * exp(-max(-back, 0.0) / 0.26) * step(back, 0.02) * 2.2; vec3 hue = mix(vec3(1.0, 0.60, 0.24), vJC.rgb, smoothstep(-0.12, 0.12, s - vJ.z));
float cr = smoothstep(0.30, 0.95, b.b) * mix(1.0, 1.5, vF.x), em = mix(cr * 1.8 + 0.012, leaf ? 0.55 + 1.1 * rib + 0.9 * e * e : pow(nv, 2.5) * 0.62 + 0.34 * e * e + 0.10, gl) * smoothstep(-0.03, 0.16, vP.y); c += mix(hue, vec3(1.0, 0.9, 0.75), 0.10 * gl) * (em * lit * vJC.a); }
if (uAR > 0.5) { float lo = smoothstep(0.02, 0.38, vP.y + 0.025 * sin(vP.x * 9.0 + vP.z * 6.0)); gl_FragColor = vec4(fxFin(c) * lo + vec3(0.075, 0.125, 0.115) * (1.0 - lo) * (0.08 + 1.1 * lo), lo) * uA; return; }
gl_FragColor = vec4(fxFin(c * vAir.a + vAir.rgb), 1.0) * mix(1.0, uA, uFade); return; }`});
 m.vertexShader=m.vertexShader.replace('GROVE_V',`uniform vec4 uJ[${NT}], uJC[${NT}]; attribute float aS, aG; attribute vec2 aB; attribute vec4 aC, aW, aP;`);m.fragmentShader=m.fragmentShader.replace('GROVE_V','');return m;};
 const add=(m,order)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=order;set.group.add(e);return e;};
 trees=add(bark(0),1);far=add(new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2}),-87);far.scale.setScalar(.0004);half=add(FX.over(bark(1)),-86);}
 const VOTE=[];{const r=K.rng(5);for(let k=0;k<4;k++){const v=new Uint8Array(NV).fill(k);let left=Math.round(NV*.33);const others=[0,1,2,3].filter(x=>x!==k),share=[.45,.33,.22],free=Array.from({length:NV},(_,i)=>i).filter(i=>i).sort(()=>r()-.5);let j=0;others.forEach((o,q)=>{for(let m=Math.round(left*share[q]);m>0;m--)v[free[j++]]=o;});VOTE.push(v);}}
 const PC=new Float32Array(3);
 function onWay(w,s){const S=w.s;let i=0;while(i<S.length-2&&s>S[i+1])i++;const q=clamp((s-S[i])/(S[i+1]-S[i]+1e-6),0,1),a=w.p[i],b=w.p[i+1];for(let c=0;c<3;c++)PC[c]=a[c]+(b[c]-a[c])*q;return PC;}
 const totOf=w=>w.s[w.s.length-1],AIRL='{ vec4 A = gAir(eye, vP); vOn = A.a * uA; vBk = A.rgb / max(1.0 - A.a, 0.02); }';
 {const P=[],N=[],Aa=[],Ix=[],rows=5,cols=2;for(let w=0;w<2;w++)for(let q=0;q<(w?5:6);q++)for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){P.push(2*i/cols-1,j/rows,w);N.push(0,0,1);Aa.push((q+w*.5)/(w?5:6)*Math.PI*2+w*.2);if(j<rows&&i<cols){const a=P.length/3-1,d=a+cols+1;Ix.push(a,a+1,d,d,a+1,d+1);}}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aA',new THREE.Float32BufferAttribute(Aa,1));g.setIndex(Ix);g.instanceCount=NT;
 const F=SETS.grove.flower={at:new THREE.InstancedBufferAttribute(new Float32Array(4*NT),4),dir:new THREE.InstancedBufferAttribute(new Float32Array(4*NT),4),col:new THREE.InstancedBufferAttribute(new Float32Array(4*NT),4)};g.setAttribute('iP',F.at);g.setAttribute('iD',F.dir);g.setAttribute('iC',F.col);
 const m=FX.solid(set,{geo:g,side:THREE.DoubleSide,uniforms:AIR,head:AIRG+'FLOWER_V\nvarying vec4 vF; varying vec3 vAir; flat varying vec3 vKC;',move:`
{ vec3 Y = normalize(iD.xyz), X = normalize(cross(Y, vec3(0.31, 0.1, 0.94))), Z = cross(X, Y); float op = iC.w, in1 = position.z, y = position.y, x = position.x, al = aA + iD.w;
float wd = 0.40 * pow(max(sin(3.14159 * pow(y, 0.72)), 0.0), 0.7) + 0.02, bend = mix(0.10, mix(1.05, 0.55, in1), op), len = iP.w * mix(1.0, 0.74, in1), an = bend * (1.25 - 0.45 * y);
float ry = len * y * cos(an * 0.8), rx = len * (0.10 + 0.28 * sin(3.14159 * y) * (1.0 - op) + y * sin(an)), cw = wd * len * mix(0.75, 1.0, op) * x;
vec3 o = X * cos(al) + Z * sin(al), s = Z * cos(al) - X * sin(al); p = iP.xyz + Y * (ry + 0.16 * len * x * x * wd) + o * rx + s * cw; n = normalize(o * -cos(an) + Y * sin(an) + s * x * 0.5);
vF = vec4(x, y, op, in1); vKC = iC.rgb; if (op <= 0.001) on = 0.0; }`,last:'{ vec4 A = gAir(eye, vP); vOn = A.a; vAir = A.rgb; }',body:`{
float e = abs(vF.x), rim = smoothstep(0.55, 1.0, e), vein = exp(-e * e * 60.0) * (1.0 - vF.y), f = 1.0 - abs(dot(m.n, V)); vec3 hot = mix(vKC, vec3(1.0), 0.45);
vec3 c = vKC * (0.10 + 0.34 * (1.0 - vF.y) + 0.45 * f * f) * (0.45 + 0.75 * vF.z) + hot * (rim * 0.42 + vein * 0.55 + exp(-vF.y * 7.0) * 1.8);
if (uAR > 0.5) { gl_FragColor = vec4(fxFin(c) * uA, uA); return; }
gl_FragColor = vec4(fxFin(mix(vBk, c * vOn + vAir, uA)), 1.0); return; }`});
 m.vertexShader=m.vertexShader.replace('FLOWER_V','attribute vec4 iP, iD, iC; attribute float aA;');m.fragmentShader=m.fragmentShader.replace('FLOWER_V','');
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=4;set.group.add(e);F.mesh=e;}
 const FL=SETS.grove.flower;
 const NR=NT+2,LONG=96,GAPF=.030,WHOLE=1.35,ROW=[10,6,2,8,4,0,0,0,9,3,1,7,5],uStr=v4(0,0,0,0),OUT=[SQ[0]-.29,SQ[1],SQ[2]+.10],PART=[OUT[0]+WHOLE,OUT[1]-.04,OUT[2]+.20];
 const far4=(D,r)=>{const b=[PART[0]+.75-.032*r,PART[1]-.02,PART[2]+.10],c=[lerp(PART[0],D[0],.45),.95-.04*r,lerp(-1.3,D[2],.25)];let l=0,p=PART;for(let i=1;i<=24;i++){const t=i/24,v=1-t,q=PART.map((a,k)=>v*v*v*a+3*v*v*t*b[k]+3*v*t*t*c[k]+t*t*t*D[k]);l+=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);p=q;}return l;};
 const uFoot={value:ROW.map((i,k)=>{const T=I.trees[i],D=[T.x+(k-6)*(i?0:.05),T.y+.10,T.z+(i?0:T.r)];return new THREE.Vector4(D[0],D[1],D[2],far4(D,k));})},STREAM=WHOLE+Math.max(...uFoot.value.map(v=>v.w))+LONG*GAPF;
 const FIG=(()=>{const cv=document.createElement('canvas'),x=cv.getContext('2d'),W=40,H=64;cv.width=12*W;cv.height=H;x.fillStyle='#000';x.fillRect(0,0,cv.width,H);x.strokeStyle='#fff';x.lineWidth=11;x.lineCap='round';x.lineJoin='round';
 ['M30 6C10 6 6 28 6 50C6 72 10 94 30 94C50 94 54 72 54 50C54 28 50 6 30 6Z','M14 22L34 6L34 94','M8 29C8 -1 52 -1 52 28C52 50 8 70 8 94L54 94','M9 17C16 2 50 0 50 27C50 43 36 48 25 48C40 48 54 54 54 71C54 98 14 101 7 80','M43 94L43 6L6 67L56 67','M50 6L16 6L12 45C24 33 54 36 54 64C54 98 16 101 7 82','M46 8C22 14 7 42 7 66C7 84 17 94 31 94C45 94 54 84 54 68C54 38 14 40 7 64','M7 6L54 6L24 94','M30 48C10 44 10 7 30 6C50 7 50 44 30 48C4 54 4 94 30 94C56 94 56 54 30 48Z','M14 92C38 86 53 58 53 34C53 16 43 6 29 6C15 6 6 16 6 32C6 62 46 60 53 36','M30 90L30 92'].forEach((d,i)=>{x.save();x.translate(i*W+6,7);x.scale(.47,.50);x.stroke(new Path2D(d));x.restore();});
 const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t;})();
 const gA=0,gO=NT,gFar=2*NT,gV=gFar+NF,gQ=gV+NV,gH=gQ+5,gU=gH+4,NG=gU+1,glow=FX.glow(set,NG,{light:1,fall:11,uniforms:AIR,head:AIRG+'varying float vCore;',move:'vCore = r > 0.33 ? 0.0 : 1.0; light *= gAir(fxEye(), P).a * (uFin < 0.5 ? smoothstep(1.5, 3.0, distance(fxEye(), P)) : 1.0); P += normalize(fxEye() - P) * min(r, 0.12) * 0.7;',body:'c += vC * (smoothstep(0.022, 0.006, q) * 1.6 * vCore);'}),gP=glow.at.iPos,gC=glow.at.iCol;set.group.add(glow);
 const BEAD={rough:.22,coat:.7,glow:1.5,minPx:1,split:false,last:AIRL,uniforms:Object.assign({uStr,uFoot,uFig:{value:FIG}},AIR),head:AIRG+`varying vec4 vDg; uniform vec4 uStr, uFoot[${NR}];`,fhead:'uniform sampler2D uFig;',move:`
vDg = vec4(1.0, 0.0, 0.0, 0.0); if (uFin < 0.5 && r > 0.0) r *= smoothstep(1.5, 3.0, distance(fxEye(), P));
if (r < 0.0) {
float k = P.x, s = uStr.x - P.y * ${GAPF}; vec4 F = uFoot[int(k + 0.5)]; vec3 lane = vec3(0.0, (6.0 - k) * 0.049, 0.0), T;
float t = (s - ${WHOLE.toFixed(3)}) / F.w, v = 1.0 - t; const vec3 G = vec3(${PART.map(v=>v.toFixed(4)).join(', ')});
if (t <= 0.0) { P = vec3(${OUT.map(v=>v.toFixed(4)).join(', ')}) + vec3(s, -0.04 * s * s / 1.8225 + 0.045 * sin(s * 5.0 - uT * 1.6) * clamp(s * 1.5 - 0.7, 0.0, 1.0), 0.20 * s / ${WHOLE.toFixed(3)}) + lane; T = vec3(1.0, 0.15 * cos(s * 5.0 - uT * 1.6) * clamp(s * 1.5 - 0.7, 0.0, 1.0), 0.1); }
else { vec3 B = G + vec3(0.75 - 0.032 * k, -0.02, 0.10), C = vec3(mix(G.x, F.x, 0.45), 0.95 - 0.04 * k, mix(-1.3, F.z, 0.25)); P = v * v * v * G + 3.0 * v * v * t * B + 3.0 * v * t * t * C + t * t * t * F.xyz + lane * (1.0 - smoothstep(0.0, 0.8, t)); P.y += 0.045 * sin(s * 5.0 - uT * 1.6) * v * v; T = v * v * (B - G) + 2.0 * v * t * (C - B) + t * t * (F.xyz - C); }
vec3 hd = vec3(0.0, 1.35, 0.0), w = P - hd; float hl = length(w); P = hd + w * (sqrt(hl * hl + 0.9 * smoothstep(1.9, 0.6, hl)) / max(hl, 1e-3));
vec3 e = normalize(fxEye() - P), X = normalize(cross(vec3(0.0, 1.0, 0.0), e)), Y = cross(e, X); vec2 q = normalize(vec2(dot(T, X), dot(T, Y)) + vec2(1e-4, 0.0)); vDg = vec4(normalize(vec2(1.0, 1.6 * q.x * q.y)), iPos.z, 1.0);
if (s <= 0.0 || t >= 1.0) on = 0.0; r = -r * smoothstep(0.0, 0.10, s) * (1.0 - smoothstep(0.93, 1.0, t)); }`,body:`
if (vDg.w > 0.5) { vec2 h = vec2(dot(vQ, vDg.xy), dot(vQ, vec2(-vDg.y, vDg.x))); a = abs(h.x) < 0.60 ? smoothstep(0.14, 0.46, texture2D(uFig, vec2((vDg.z + 0.5 + h.x * 0.8) / 12.0, 0.5 + 0.5 * h.y)).r) : 0.0; if (a < 0.1) discard; vec3 li = vCol.rgb * (0.35 + 0.75 * vCol.a); gl_FragColor = uAR > 0.5 ? vec4(fxFin(li), vOn * a) : vec4(fxFin(mix(vBk, li, vOn)), a); return; }`};
 const figs=FX.beads(set,NR*LONG,BEAD);{const r=K.rng(12),tints=['#f3b9dd','#d9b6f2','#f7e2d2','#e79ccb','#c3b4f5'].map(h=>FX.lin(h));for(let k=0;k<NR;k++){const q=[10,0,11].slice(Math.floor(3*r()));while(q.length<LONG){q.push(Math.floor(10*r()),Math.floor(10*r()));if(r()<.4)q.push(Math.floor(10*r()));q.push(10,r()<.8?0:1,11);}for(let i=0;i<LONG;i++){figs.at.iPos.set([k,i,q[i],-.0265],4*(k*LONG+i));const c=tints[Math.floor(tints.length*r())];figs.at.iCol.set([...c.map(v=>255*Math.sqrt(v)),120+135*r()],4*(k*LONG+i));}}figs.sent();figs.renderOrder=5;set.group.add(figs);}
 const put=(A,i,x,y,z,r)=>{A[4*i]=x;A[4*i+1]=y;A[4*i+2]=z;A[4*i+3]=r;},tint=(A,i,c,l)=>{A[4*i]=255*Math.sqrt(Math.min(1,c[0]));A[4*i+1]=255*Math.sqrt(Math.min(1,c[1]));A[4*i+2]=255*Math.sqrt(Math.min(1,c[2]));A[4*i+3]=255*clamp(l,0,1);},none=i=>put(gP,i,0,-9,0,0);
 const BR=.034,HEAP=[-22,17.5,-8,6].map(a=>[2.4*Math.sin(a*Math.PI/180),-.004,-2.4*Math.cos(a*Math.PI/180)]),PILE=[[],[],[],[]],NEAR=I.trees.map((T,i)=>i>0&&T.z<-1),START=new Float32Array(NV),SLOT=[];
 PILE.forEach((A,h)=>{const r=K.rng(8+h),ca=Math.cos(h*1.3+.4),sa=Math.sin(h*1.3+.4);for(let l=0;l<7;l++)for(let a=-7;a<=7;a++)for(let b=-7;b<=7;b++){const x=2.04*(a+.5*b)+(l%3)*1.03+.42*(r()-.5)+.3*Math.sin(b*1.9+h),z=2.04*.866*b+(l%3)*.595+.42*(r()-.5)+.3*Math.sin(a*2.3+h),y=.96+(1.60+.06*r())*l+.22*(r()-.5)*Math.min(l,1);A.push([ca*x-sa*z,y,sa*x+ca*z,Math.hypot(x,z)*.60+y+1.1*r()]);}A.sort((a,b)=>a[3]-b[3]);});
 {let n=0;for(let i=0;i<NV;i++)START[i]=i===0?0:NEAR[i]? .05+.026*n++:.20+.26*((i*.6180339)%1);
 const by=Array.from({length:NV},(_,i)=>i).sort((a,b)=>START[a]-START[b]);for(let k=0;k<4;k++){const at=new Uint8Array(NV),n4=[0,0,0,0];for(const i of by)at[i]=n4[VOTE[k][i]]++;SLOT.push(at);}}
 const heap=FX.beads(set,NV,BEAD);heap.renderOrder=5;set.group.add(heap);
 const sq=new THREE.Group();set.group.add(sq);let tile=null;
 const uSq=v4(0,0,0,0),uSqC={value:new THREE.Vector3(1,1,1)},uSqG={value:new THREE.Vector3(1,1,1)},pageC=KEYS.map(k=>FX.lin(OVARY3D_DATA.col[k])),ONE=OVARY3D_DATA.place.square,XRO={unit:1,seat:'seat',in:1,at:ONE.xr.at,big:ONE.xr.big,most:ONE.xr.most};
 {const w=.35,d=.011,g=new THREE.BoxGeometry(2*w,2*w,2*d),uv=[],Pp=g.attributes.position;for(let i=0;i<Pp.count;i++)uv.push(Pp.getX(i)/w*.5+.5,.5-Pp.getY(i)/w*.5);g.setAttribute('aUv',new THREE.Float32BufferAttribute(uv,2));
 const m=FX.solid(set,{geo:g,map:MODELS.tex('grove','square'),rough:.1,uniforms:Object.assign({uSq,uSqC,uSqG,uSqM:{value:MODELS.tex('grove','square-mask')}},AIR),head:'uniform sampler2D uSqM; uniform vec4 uSq; uniform vec3 uSqC, uSqG; varying float vEd;\n'+AIRG,move:'vEd = abs(normal.z) < 0.5 ? 1.0 : 0.0;',body:`{
vec2 q = abs(vUv - 0.5) * 2.0; float ed = max(q.x, q.y), px = fwidth(ed) + 1e-4, inn = smoothstep(0.905 + px, 0.905 - px, ed), rim = smoothstep(0.970 - px, 0.985, ed);

vec2 at2 = (clamp((vUv - 0.5) / 0.905 + 0.5, 0.008, 0.992) + uSq.zw) * 0.5; float mk = smoothstep(0.15, 0.85, texture2D(uSqM, at2).r); vec3 t = texture2D(uMap, at2).rgb, own = pow(t, vec3(2.2)) * 1.04; t *= t; t = mix(vec3(dot(t, vec3(0.3, 0.55, 0.15))), t, 0.80); float back = 0.62 + 0.30 * exp2(-dot(q, q) * 1.1), k = uSq.y, lum = dot(t, vec3(0.25, 0.6, 0.15));
float thru = smoothstep(0.05, 0.62, lum); vec3 dyed = (uSqC * (0.030 + 0.78 * thru + 0.66 * thru * thru) + t * (0.10 + 0.08 * thru)) * (0.62 + 0.62 * exp2(-dot(q, q) * 1.5)) * mix(0.50, 1.0, mk), page = mix(t * back, dyed, k);

own = mix(own, mix(vec3(dot(own, vec3(0.3, 0.5, 0.2))) * uSqG * 1.5, uSqG * 1.04, 0.35), 0.90 * k) * 0.80; own = min(pow(own, vec3(0.4545)), vec3(0.985)); { vec3 a = 6.2 * (1.0 - own), b = 0.5 - 1.7 * own; own = (sqrt(b * b + 0.24 * a * own) - b) / (2.0 * a); } page = mix(page, own, uSq.x);

vec3 clear = gSky(refract(-V, m.n, 0.75)) * 0.62 + mix(vec3(0.020, 0.042, 0.046), uSqC * 0.16, k); clear += mix(vec3(0.16, 0.24, 0.24), uSqC * 0.8, k) * exp2(-abs(ed - 0.918) * 60.0) * 0.5;
vec3 gl = mix(vec3(0.42, 0.66, 0.66) * (0.35 + 0.45 * vUv.x + 0.35 * (1.0 - vUv.y)), uSqC * 1.5, k); vec3 c = mix(mix(clear, page, inn), gl, max(rim * 0.55, vEd));
{ float f = 1.0 - max(dot(m.n, V), 0.0); f = 0.04 + 0.96 * f * f * f * f * f; c += gSky(reflect(-V, m.n)) * f * 1.4; }
{ float grown = 1.0 - uSq.x; if (grown < 0.999 && (vEd > 0.5 || ed > mix(0.905, 1.0, grown))) discard; }
float al = max(uA, step(0.001, uSq.x)); if (uAR > 0.5) { gl_FragColor = vec4(fxFin(c) * al, al); return; } vec4 A = mix(gAir(vV + vP, vP), vec4(0.0, 0.0, 0.0, 1.0), uSq.x); gl_FragColor = vec4(fxFin(mix(vBk, c * A.a + A.rgb, al)), 1.0); return; }`});
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=7;sq.add(e);
 tile=new THREE.Mesh(g,m);tile.frustumCulled=false;tile.renderOrder=7;set.group.add(tile);}
 const LATE=Float32Array.from({length:NV},(_,i)=>(i*.6180339)%1),LANDED=[0,0,0,0],WARM=[1,.62,.28],MIXC=[0,0,0],ROSE=[.86,.46,.82],HERO=I.trees[0];let shown=-1;
 function fall(x,y,z,T,S,u){const a=u*(1.35-.35*u);PC[0]=lerp(x,T[0]+S[0]*BR,a);PC[1]=lerp(y,T[1]+S[1]*BR,u*u)+.16*Math.sin(Math.PI*u);PC[2]=lerp(z,T[2]+S[2]*BR,a);if(u>=1)return PC;
 const dy=PC[1]-EYE,l=Math.hypot(PC[0],dy,PC[2]),k=1-smooth(clamp((l-.6)/1.3,0,1)),m=Math.sqrt(l*l+.9*k)/Math.max(l,1e-3);PC[0]*=m;PC[1]=EYE+dy*m;PC[2]*=m;return PC;}
 const beat=(W,i,tot)=>(i<1?0:i>3||i>W.forks.length?tot:W.forks[i-1]),wayAt=(W,x,tot)=>{const i=Math.min(3,Math.floor(x));return lerp(beat(W,i,tot),beat(W,i+1,tot),smooth(x-i));},askAt=(x,q)=>1-smooth(clamp((Math.abs(x-q)-.04)/.20,0,1));
 const down=()=>(typeof XR!=='undefined'&&XR.on&&GL.world&&GL.rig?clamp(GL.rig.position.y/Math.max(.2,GL.world.scale.y),.8,2):EYE);
 function update(S,t){
 set.group.position.set(0,-down(),BACK);{const on=S.grove_a===undefined||S.grove_a>.999;trees.visible=on;far.visible=half.visible=!on;trees.geometry.setDrawRange(0,set.tall?front:Infinity);}
 const come=clamp(S.grove_in,0,1),beads=clamp(S.grove_beads,0,1),path=clamp(S.grove_path,0,4),climb=clamp(S.grove_climb,0,1),vote=clamp(S.grove_vote,0,1),win=smooth(clamp((vote-.66)/.12,0,1)),kind=clamp(Math.round(S.grove_kind),0,3),V=VOTE[kind];
 const taken=smooth(clamp((vote-.86)/.11,0,1));
 {const q=smooth(come),w=q*q,k=kind,z0=ONE.at[2]-BACK+.006;sq.position.set(lerp(ONE.at[0],SQ[0],q),lerp(ONE.at[1]+down(),SQ[1],q)+.34*Math.sin(3.1416*q)*(1-q)+w*.012*Math.sin(t*.8),lerp(z0,SQ[2],q));sq.rotation.set(w*(.02*Math.sin(t*.6)-.03)-.30*Math.sin(3.1416*q),w*(.20+.05*Math.sin(t*.45))+.22*Math.sin(3.1416*q),w*.012*Math.sin(t*.7));sq.scale.setScalar(lerp(ONE.at[3]/(.7*.905),1.12,q));sq.visible=true;
 const j=1-smooth(clamp(come/.8,0,1));uSq.value.set(j,taken,k%2,kind>>1);uSqC.value.fromArray(kindC[k]);uSqG.value.fromArray(pageC[k]);XRO.in=q;const o=AIR.uLampD.value,c=kindC[k],b=.55*w*(1+.8*taken);o.set(lerp(ROSE[0],c[0],taken)*b,lerp(ROSE[1],c[1],taken)*b,lerp(ROSE[2],c[2],taken)*b);AIR.uLampB.value.set(sq.position.x,sq.position.y,sq.position.z+.10,1);}
 uStr.value.x=(.5-Math.sin(Math.asin(clamp(1-2*beads,-1,1))/3))*STREAM;figs.visible=beads>0&&beads<1;
 {const W=HERO.ways[kind],tot=totOf(W),s=wayAt(W,path,tot),near=Math.round(path),ask=near>=1&&near<=3?askAt(path,near):0,open=smooth(clamp((path-3.86)/.14,0,1)),J=uJ.value[0],C=uJC.value[0],col=kindC[kind],go=smooth(clamp(path/.12,0,1))*(1-open);
 J.set(path>0?W.end:-1,s,path>3.8?tot-.55*open:99,ask);C.set(col[0],col[1],col[2],1-.45*smooth(clamp(vote*4,0,1)));onWay(W,Math.max(s,.02));const px=PC[0],py=PC[1],pz=PC[2],sway=.5+.5*Math.sin(t*2.1);
 tile.visible=go>.002;tile.position.set(px-px*.03,py+.115+.006*sway,pz+.10);tile.rotation.set(-.12,-.32*px,.10*Math.sin(t*1.3));tile.scale.setScalar(.215*go);
 AIR.uLampA.value.set(tile.position.x,tile.position.y-.01,tile.position.z+.02,1);AIR.uLampC.value.set(ROSE[0],ROSE[1],ROSE[2]).multiplyScalar(.050*go*(1+.4*ask));
 if(go>0){put(gP,gQ,tile.position.x,tile.position.y,tile.position.z-.03,.26);tint(gC,gQ,ROSE,.10*go);put(gP,gA,px,py,pz,.10);tint(gC,gA,WARM,.34*go);}else{none(gQ);none(gA);}
 for(let q=0;q<3;q++){const a=askAt(path,q+1);if(a>.003){onWay(W,W.forks[q]);put(gP,gQ+2+q,PC[0],PC[1],PC[2]+.04,.17);tint(gC,gQ+2+q,WARM,.34*a);}else none(gQ+2+q);}
 {const g=come*(.10+.24*taken);put(gP,gQ+1,sq.position.x,sq.position.y,sq.position.z-.34,.56);MIXC[0]=lerp(ROSE[0],col[0],taken);MIXC[1]=lerp(ROSE[1],col[1],taken);MIXC[2]=lerp(ROSE[2],col[2],taken);tint(gC,gQ+1,MIXC,smooth(clamp((come-.5)*2,0,1))*g);}}
 const A=FL.col.array;
 for(let i=0;i<NT;i++){
 const T=I.trees[i],k=V[i],W=T.ways[k],tot=totOf(W),e=T.ends[W.end],col=kindC[k],late=LATE[i],nr=NEAR[i],u=i&&!nr?clamp((climb-.34*late)/.60,0,1):path/4,open=i&&!nr?smooth(clamp((climb-.34*late-.54)/.10,0,1)):smooth(clamp((path-3.86)/.14,0,1)),left=1-.62*smooth(clamp((vote-START[i])/.10,0,1));
 if(i){const s=nr?wayAt(W,path,tot):tot*(u*u*(3-2*u)*.4+.6*u),q=Math.round(path),J=uJ.value[i],C=uJC.value[i];J.set(u>0?W.end:-1,s,open>0?tot-1.1*open:99,nr&&q>0&&q<4?askAt(path,q):0);C.set(col[0],col[1],col[2],1.15*(.4+.6*left));
 if(u>0&&u<1){onWay(W,s);put(gP,gA+i,PC[0],PC[1],PC[2],.15);tint(gC,gA+i,WARM,.8);}else none(gA+i);}
 {const q=clamp(.034+.008*Math.hypot(T.x,T.z),.045,.085);put(FL.at.array,i,e[0],e[1],e[2],q);put(FL.dir.array,i,e[3],e[4]+.15,e[5],i*1.7);A[4*i]=col[0];A[4*i+1]=col[1];A[4*i+2]=col[2];A[4*i+3]=open;if(open>.003){put(gP,gO+i,e[0],e[1],e[2],4.2*q);tint(gC,gO+i,col,.46*left*open);}else none(gO+i);}
 }
 for(let j=0;j<NF;j++){const c=I.crowns[j],i=NT+j,col=kindC[V[i]],u=clamp((climb-.34*LATE[i])/.60,0,1),d=Math.hypot(c[0],c[2]);if(u<=0){none(gFar+j);continue;}
 const q=smooth(clamp(u/.92,0,1)),h=Math.min(1,q*1.25),open=smooth(clamp((u-.86)/.14,0,1));put(gP,gFar+j,lerp(c[3],c[0],h*h),lerp(.1,c[1],q),lerp(c[4],c[2],h*h),.024*d*(1+1.1*open));MIXC[0]=lerp(WARM[0],col[0],open);MIXC[1]=lerp(WARM[1],col[1],open);MIXC[2]=lerp(WARM[2],col[2],open);tint(gC,gFar+j,MIXC,(.95-.60*smooth(clamp((vote-START[i])/.10,0,1)))*smooth(clamp(u*12,0,1)));}
 heap.visible=vote>0;LANDED.fill(0);{const at=SLOT[kind],bP=heap.at.iPos,bC=heap.at.iCol,rest=smooth(clamp((come-.74)/.22,0,1)),fresh=shown!==kind;shown=kind;
 for(let i=0;i<NV;i++){const u=clamp((vote-START[i])/.26,0,1),k=V[i],j=at[i],S=PILE[k][j],col=kindC[k];if(fresh)heap.at.iAux[4*i]=255*clamp(.30+.12*(S[3]-1)*(k===kind? .55:1.1),.3,1);if(u<=0){none(gV+i);put(bP,i,0,-9,0,0);continue;}
 if(i<NT){const T=I.trees[i],e=T.ends[T.ways[k].end];fall(e[0],e[1],e[2],HEAP[k],S,u);}else{const c=I.crowns[i-NT];fall(c[0],c[1],c[2],HEAP[k],S,u);}
 const on=1-smooth(clamp((vote-START[i]-.26)/.07,0,1));put(bP,i,PC[0],PC[1],PC[2],BR*(.95+.1*((j*.618)%1))*smooth(clamp(u*5,0,1))*rest);tint(bC,i,col,.30+.30*on+(k===kind? .40*win:-.12*win));LANDED[k]+=u>=1?1:0;
 if(on>0){put(gP,gV+i,PC[0],PC[1],PC[2],lerp(.115,.085,u));tint(gC,gV+i,col,.95*smooth(clamp(u*10,0,1))*on);}else none(gV+i);}
 for(let h=0;h<4;h++){const q=Math.sqrt(LANDED[h]/72),w=h===kind?win:0,l=(.13*q*(1-.5*(h===kind?0:win))+.34*w)*rest*(1+.05*w*Math.sin(t*2.4));if(l>.002){put(gP,gH+h,HEAP[h][0],.10+.04*w,HEAP[h][2],(.34+.22*q)*(1+.30*w));tint(gC,gH+h,kindC[h],l);}else none(gH+h);}
 if(heap.visible)heap.sent();const up=clamp((vote-.76)/.13,0,1),H=HEAP[kind];if(up>0&&up<1){const q=smooth(up);put(gP,gU,lerp(H[0],sq.position.x,q),lerp(.30,sq.position.y,q),lerp(H[2],sq.position.z+.06,q)+.22*Math.sin(Math.PI*q),.20+.10*q);tint(gC,gU,kindC[kind],.9*smooth(clamp(Math.min(up,1-up)*6,0,1)));}else none(gU);}
 FL.at.needsUpdate=FL.dir.needsUpdate=FL.col.needsUpdate=true;glow.sent();
 }
 return Object.assign(set,{
 mood:{top:'#03070d',low:'#030606',pool:'#1c3d47',size:2,up:0},
 params:{grove_in:0,grove_beads:0,grove_path:0,grove_climb:0,grove_vote:0,grove_kind:3},
 update,
 anchors:{center:[0,EYE,-2.1],square:[SQ[0],SQ[1]+.34,SQ[2]],tree:[I.spots[0][0]+.20,I.spots[0][1]-.22,I.spots[0][2]],pool:[HEAP[3][0],.66,HEAP[3][2]],numbers:[.42,2.02,-1.9]},
 labels:[],
 cam:{default:[-6,3,3.3,-.10,.14,-.15],square:[-5,8,4.7,.05,-.42,-.50],first:OVARY3D_DATA.place.view.one,way:[-5,1,2.95,-.10,.02,-.15],end:[-2,-3,2.6,.02,.30,-.10],wide:[-5,7,5.0,-.05,-.30,-.50],vote:[-3,9,4.7,.0,-.46,-.50],seat:[0,0,.1,0,0,1.9]},
 xr:XRO,
 controls:[],
 explore:()=>({grove_in:1,grove_beads:1,grove_path:4,grove_climb:1,grove_vote:1}),
 api:()=>({kinds:KEYS,heaps:HEAP,votes:k=>VOTE[k].reduce((n,v)=>{n[v]++;return n;},[0,0,0,0])}),
 });
};
SETS.grove.prep=ms=>MODELS.prep('grove',ms);
SETS.place=function(K){
 const{THREE,clamp,rng}=K,set=K.newSet('place'),META=MODELS.meta('place'),v1=x=>({value:x}),v3=()=>({value:new THREE.Vector3()}),v4=(...a)=>({value:new THREE.Vector4(...a)});
 const DUSK='0.90, 0.93, 1.48',IVORY='1.32, 1.14, 0.98';
 const NAMES=['water','body','lab','library','wood'],GO=[0,1,2,3,4,3,1,3,1,0],WALLS={room:1,people:2},NM=90,EYE=1.35;
 const HOW={water:{level:1,mote:[.34,.52,.74],size:1},body:{level:1,mote:[.80,.42,.32],size:.8},lab:{level:1,mote:[.50,.46,.42],size:.5},library:{level:1,mote:[.62,.42,.66],size:.55},wood:{level:OVARY3D_DATA.place.night,mote:[.36,.62,.60],size:.8}};
 const VERT=`
attribute vec4 aSp;
uniform mat4 uM; uniform vec4 uHow, uMote, uSpot; uniform float uAR, uT, uEven;
varying vec3 vD; varying vec4 vS;
void main() {
vec4 c; vS = aSp; vD = position;
if (aSp.z == 0.0) {
vec3 p = position / mix(1.0, length(position) * 0.14, uEven); if (p.y < 0.0) p.y *= uHow.x; vec4 v = viewMatrix * (uM * vec4(p, 1.0)); v.xy *= uHow.y; c = projectionMatrix * v; c.z = c.w * 0.99999 - 0.0009 * min(c.w, 1.0); if (uAR > 0.5) c = vec4(2.0, 2.0, 2.0, 1.0);
} else if (aSp.z < 0.0) { vec3 p = vec3(uSpot.x + aSp.x * uSpot.w, uSpot.y, uSpot.z + aSp.y * uSpot.w); c = uAR > 0.5 ? projectionMatrix * (viewMatrix * (uM * vec4(p, 1.0))) : vec4(2.0, 2.0, 2.0, 1.0); }
else {
float s = aSp.w * 6.2831853, r = 0.12 + 0.10 * fract(aSp.w * 7.7); vec3 p = position + r * vec3(sin(uT * (0.11 + 0.05 * fract(aSp.w * 3.1)) + s), sin(uT * 0.13 + s * 3.0) + 0.6 * sin(uT * 0.05 + s), cos(uT * 0.09 + s * 2.0));
vec4 v = viewMatrix * (uM * vec4(p, 1.0)); float d = length(v.xyz) / uMote.w; v.xy += aSp.xy * aSp.z * uHow.w * uMote.w; c = projectionMatrix * v; vS.z = smoothstep(0.55, 0.9, d) * (0.35 + 0.65 * fract(aSp.w * 5.3)) * (0.75 + 0.25 * sin(uT * 0.4 + s * 5.0));
}
gl_Position = c;
}`,FRAG=`
uniform sampler2D uPic, uPicN; uniform vec4 uHow, uMote, uSpot, uPale, uPaleN; uniform vec3 uTopC, uTopN, uSpotC; uniform float uFin, uK, uKN;
varying vec3 vD; varying vec4 vS;
vec3 fxCurve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
vec3 look(vec3 t, vec3 top, vec4 pale) { vec3 c = t * t * top; float l = dot(c, vec3(0.42, 0.42, 0.16)); c = mix(c, l * mix(mix(vec3(${DUSK}), pale.rgb, smoothstep(0.02, 0.17, l / top.r)), vec3(${IVORY}), smoothstep(0.20, 0.60, l / top.r)), pale.a); return uFin > 0.5 ? fxCurve(c) : c; }
void main() {
vec4 o;
if (vS.z == 0.0) {
vec3 d = normalize(vD); float az = atan(d.x, -d.z), h = max(length(d.xz), 1e-4); vec2 at = vec2(0.5 + (az + 0.6 * d.x / h) * 0.15915494, 0.5 - asin(clamp(d.y, -1.0, 1.0)) * 0.31830989);
vec3 c = look(textureLod(uPic, at, 0.0).rgb, uTopC, uPale); if (uKN > 0.0) c = mix(c, look(textureLod(uPicN, at, 0.0).rgb, uTopN, uPaleN), uKN);
c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0 * uFin; o = vec4(c, 1.0) * uK;
} else {
float r = dot(vS.xy, vS.xy); if (r > 1.0) discard; float g = (1.0 - r) * (1.0 - r);
o = vS.z < 0.0 ? vec4(uSpotC * g, 0.0) : vec4(uMote.rgb * (g * g * vS.z * uHow.z), 0.0);
}
gl_FragColor = o;
}`;
 const g={},RN=rng(4711),MP=[],MS=[],MI=[];
 for(let i=0;i<NM;i++){
 const y=1-2*(i+.5)/NM,a=i*2.399963+RN()*.8,r=Math.sqrt(1-y*y),d=.95+3.6*Math.pow(RN(),.8),n=RN(),s=.0035+.0075*Math.pow(RN(),2.5);if(-Math.cos(a)*r>.93&&d<2.6)continue;
 const b=MP.length/3;for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]]){MP.push(Math.sin(a)*r*d,y*d*.75,-Math.cos(a)*r*d);MS.push(x,z,s,n);}MI.push(b,b+1,b+2,b,b+2,b+3);
 }
 {const b=MP.length/3;for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]]){MP.push(0,0,0);MS.push(x,-z,-1,0);}MI.push(b,b+1,b+2,b,b+2,b+3);}
 for(const n of NAMES){
 const P=MODELS.arr('place',n+'P'),I=MODELS.arr('place',n+'I'),np=P.length/3,nm=MP.length/3,pos=new Float32Array(P.length+MP.length),sp=new Float32Array(4*(np+nm)),idx=new Uint16Array(I.length+MI.length);
 for(let i=0;i<P.length;i++)pos[i]=P[i]/1000;pos.set(MP,P.length);sp.set(MS,4*np);idx.set(I);for(let i=0;i<MI.length;i++)idx[I.length+i]=MI[i]+np;
 const G=g[n]=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('aSp',new THREE.BufferAttribute(sp,4));G.setIndex(new THREE.BufferAttribute(idx,1));G.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);G.userData={shell:I.length,motes:MI.length};G.name='place/'+n;
 const t=MODELS.tex('place',n);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.anisotropy=1;t.wrapS=THREE.RepeatWrapping;
 }
 const uSpot=v4(0,-EYE,-1.6,1.3),uSpotC=v3();
 const mat=(name,first)=>new THREE.ShaderMaterial({name,vertexShader:VERT,fragmentShader:FRAG,side:THREE.DoubleSide,depthWrite:false,toneMapped:false,transparent:!first,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:first?THREE.ZeroFactor:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:first?THREE.ZeroFactor:THREE.OneMinusSrcAlphaFactor,
 uniforms:{uM:{value:new THREE.Matrix4()},uSpot,uSpotC,uAR:FX.u.uAR,uT:FX.u.uT,uFin:FX.u.uFin,uPic:v1(MODELS.tex('place',first?'water':'body')),uHow:v4(1,0,1,1),uMote:v4(1,1,1,1),uPale:v4(1,1,1,0),uTopC:v3(),uK:v1(1),uPicN:v1(MODELS.tex('place','body')),uPaleN:v4(1,1,1,0),uTopN:v3(),uKN:v1(0),uEven:v1(0)}});
 const add=(n,first)=>{const m=new THREE.Mesh(g[n],mat(first?'fx-place':'fx-place-next',first));m.frustumCulled=false;m.renderOrder=first?50:-90;set.group.add(m);return m;};
 const A=add('water',true),B=add('body',false),IV=[1.92,1.02,1.17],MID=[1.66,1.02,1.20],SH=FX.u.uPlace.value,PF=FX.u.uPlaceK.value,_p=new THREE.Vector3(),_q=new THREE.Quaternion(),_s=new THREE.Vector3(),_e=new THREE.Vector3(),X={on:'',from:'water',to:'water',k:1};
 const DIM=[1,1];
 function dress(m,n,k,L){
 const u=m.material.uniforms,h=HOW[n],b=n==='body';m.geometry=g[n];u.uPic.value=MODELS.tex('place',n);u.uK.value=k;
 const top=META[n].top*h.level*(n==='library'?L.page:b?1-.72*L.dim:1);u.uTopC.value.set(top,top,top);u.uPale.value.set(IV[0],IV[1],IV[2],b? .82*L.pale:0);DIM[m===A?0:1]=top/META[n].top;
 }
 function next(n,k,L){const u=A.material.uniforms,b=B.material.uniforms;u.uKN.value=k;if(k<=0){u.uEven.value=0;return;}dress(B,n,0,L);u.uPicN.value=b.uPic.value;u.uTopN.value.copy(b.uTopC.value);u.uPaleN.value.copy(b.uPale.value);const e=1-Math.abs(2*k-1);u.uEven.value=e*e*(3-2*e);}
 function light(n,k,dim,L,start){
 const s=META[n].sh,pale=n==='body'? .82*L.pale:0;
 for(let i=0;i<9;i++){const r=s[i][0]*dim,gg=s[i][1]*dim,b=s[i][2]*dim,l=.42*r+.42*gg+.16*b,v=SH[i];if(start)v.set(0,0,0);v.x+=k*(r+(l*MID[0]-r)*pale);v.y+=k*(gg+(l*MID[1]-gg)*pale);v.z+=k*(b+(l*MID[2]-b)*pale);}
 }
 const stand=(m,n)=>{m.uHow.value.x=1;m.uHow.value.y=n==='wood'?1:.6;if(n==='wood')m.uM.value.makeTranslation(0,0,2);else m.uM.value.makeTranslation(_p.x,_p.y,_p.z);};
 const L={pale:0,dim:0,page:1};
 set.follow=(S,scene,dt,ar,seat,sets)=>{
 let n0,n1,k,own=0,hid=0,all=0;for(const s in sets){const q=sets[s];if(q===set||!q.group.visible)continue;let a=q.uA.value;all=Math.max(all,a);if(q.wall!==undefined)a*=q.wall;if(WALLS[s]){own=Math.max(own,a);if(WALLS[s]>1)hid=Math.max(hid,a);}}
 if(scene){
 const w=scene==='egg'?'water':scene==='bench'?'lab':scene==='page'?'library':scene==='grove'?'wood':'body';if(!X.on){X.from=X.to=w;X.k=1;X.on=w;}
 if(w!==X.on){if(X.k<.5)X.k=1-X.k;else{X.from=X.to;X.k=0;}if(X.from===w)X.from=X.to;X.to=w;X.on=w;}
 X.k=Math.min(1,X.k+dt/1.1);n0=X.from;n1=X.to;k=X.k;k=k*k*(3-2*k);
 }else{X.on='';const x=clamp(S.place_go||0,0,GO.length-1),i=Math.min(GO.length-2,Math.floor(x));n0=NAMES[GO[i]];n1=NAMES[GO[i+1]];k=x-i;}
 if(n0===n1)k=1;
 const pg=sets.page,pa=pg&&pg.group.visible?pg.uA.value:0;L.pale=S.place_pale||0;L.dim=S.place_dim||0;L.page=.20+.80*pa*pa*(3-2*pa)*(pg&&pg.light?clamp(pg.light.level,0,1.2):1);
 if(scene){L.dim=0;L.pale=scene==='organ'?clamp(((S.organ_age||25)-38)/30,0,1):0;}
 const full=k>=.999,none=k<=.001,main=full?n1:n0;
 dress(A,main,1,L);g[main].setDrawRange(0,g[main].userData.shell);const one=seat&&!full&&!none;next(n1,one?k:0,L);
 if(one&&k>.5){A.geometry=g[n1];g[n1].setDrawRange(0,g[n1].userData.shell);}
 A.visible=!ar&&hid<.995;
 {const n=full||none?main:n1,two=!(full||none||one);B.userData.n=n;dress(B,n,two?k:0,L);B.geometry=two||ar?g[n]:g[n];const G=B.geometry,U=G.userData;if(G!==A.geometry)G.setDrawRange(two&&!ar?0:U.shell,two&&!ar?U.shell+U.motes:U.motes);else B.geometry=motes(n);
 const u=B.material.uniforms,a=HOW[main],b=HOW[n],q=full||none?1:k;u.uMote.value.set(a.mote[0]+(b.mote[0]-a.mote[0])*q,a.mote[1]+(b.mote[1]-a.mote[1])*q,a.mote[2]+(b.mote[2]-a.mote[2])*q,1);u.uHow.value.w=a.size+(b.size-a.size)*q;u.uHow.value.z=(1-own)*.5*Math.min(1,all*2);}
 B.visible=hid<.995||ar;
 light(n0,full?0:1-k,DIM[0],L,true);light(n1,full?1:k,full?DIM[0]:DIM[1],L,false);PF.set(PF.x,PF.y,1-own,0);
 const ua=A.material.uniforms,ub=B.material.uniforms;ub.uMote.value.w=1;
 if(seat){const r=GL.rig,y=Math.max(.6,r.position.y||EYE);ua.uM.value.compose(r.position,r.quaternion,_s.set(1,1,1));ub.uM.value.copy(ua.uM.value);ua.uHow.value.y=ub.uHow.value.y=1;ua.uHow.value.x=ub.uHow.value.x=y/EYE;uSpot.value.y=-y+.01;_q.copy(r.quaternion);}
 else{
 const c=GL.camera;_p.copy(c.position).multiplyScalar(.10);const l=_p.length();if(l>.6)_p.multiplyScalar(.6/l);_p.subVectors(c.position,_p);_q.identity();
 stand(ua,main);stand(ub,B.userData.n);}
 _e.set(0,0,-1).applyQuaternion(_q);PF.x=-_e.z;PF.y=_e.x;
 if(ar){const w=GL.world.position;_e.copy(w).sub(GL.rig.position).applyQuaternion(_q.invert());uSpot.value.x=_e.x;uSpot.value.z=clamp(_e.z,-3,-.8);const c=FX.u.uPool.value;uSpotC.value.set(c.x,c.y,c.z).multiplyScalar(all*Math.min(1.2,.22/Math.max(.01,c.x,c.y,c.z))).addScalar(.012*all);}
 if(sets.grove)sets.grove.tall=!seat&&(GL.aspect||1)<1;
 FX.hide(!ar&&A.visible);
 };
 const mg={};function motes(n){let G=mg[n];if(!G){const a=g[n];G=mg[n]=new THREE.BufferGeometry();for(const k in a.attributes)G.setAttribute(k,a.attributes[k]);G.setIndex(a.index);G.boundingSphere=a.boundingSphere;G.userData=a.userData;G.setDrawRange(a.userData.shell,a.userData.motes);G.name=a.name+'/motes';}return G;}
 for(const n of NAMES)motes(n);
 return Object.assign(set,{
 back:1,
 params:{place_go:0,place_pale:0,place_dim:0},update(){},anchors:{center:[0,0,0]},labels:[],cam:{default:[0,0,4,0,0,0]},controls:[],explore:()=>({}),api:()=>({names:NAMES}),
 });
};
SETS.place.prep=ms=>MODELS.prep('place',ms);
const TIMELINE={"v":1,"chapters":[{"key":"egg","name":"The egg","a":0,"b":30.77},{"key":"store","name":"The store","a":30.77,"b":80.47},{"key":"month","name":"One month","a":80.47,"b":136.61},{"key":"people","name":"255 people","a":136.61,"b":165.02},{"key":"slice","name":"A thin slice","a":165.02,"b":213.7},{"key":"readers","name":"Two readers","a":213.7,"b":272.39},{"key":"years","name":"Fifty years","a":272.39,"b":316.73},{"key":"next","name":"Side by side","a":316.73,"b":362.66}],"start":{"place_go":0,"place_pale":0,"place_dim":0,"egg_near":0,"egg_cloud":1,"egg_far":0,"egg_nest":0,"egg_last":0,"organ_open":0,"organ_tube":1,"organ_age":20,"organ_store":1,"organ_ripe":0,"room_in":0,"room_turn":0,"room_go":0,"room_take":0,"mark_gold":0,"people_on":0,"people_ring":0,"people_walk":0,"people_sort":1,"people_wave":-1,"bench_cut":0,"bench_float":0,"bench_on":0,"bench_dye1":0,"bench_dye2":0,"bench_up":0,"page_kind":-1},"ev":[{"t":0,"on":"egg","what":"show","dur":1.6},{"t":0,"on":"camera","what":"cam","set":"egg","view":"small"},{"t":0.3,"on":"panel","what":"line","line":"egg.h"},{"t":2.48,"on":"egg_near","what":"ramp","dur":6,"from":0,"to":1},{"t":2.6,"on":"panel","what":"line","line":"egg.a"},{"t":3.26,"on":"camera","what":"cam","set":"egg","view":"small","spin":4,"ease":"spin"},{"t":3.26,"on":"sound","what":"cue","name":"rise","set":"egg","at":"center","opt":{"dur":5,"gain":0.4},"note":"the egg comes into light"},{"t":5.22,"on":"labels","what":"label","set":"egg","at":"cell","html":"<b>{lbl.egg}</b>","dur":4.2,"cls":"amb"},{"t":8.75,"on":"camera","what":"cam","set":"egg","view":"default"},{"t":9.14,"on":"egg_cloud","what":"ramp","dur":2.6,"from":1,"to":0.5},{"t":10.31,"on":"labels","what":"label","set":"egg","at":"zona","html":"<b>{lbl.zona}</b>","dur":3.6},{"t":10.9,"on":"labels","what":"label","set":"egg","at":"corona","html":"<b>{lbl.corona}</b>","dur":3.2},{"t":11.3,"on":"labels","what":"label","set":"egg","at":"polar","html":"<b>{lbl.polar}</b>","dur":2.6},{"t":12.7,"on":"camera","what":"cam","set":"egg","view":"near"},{"t":12.8,"on":"panel","what":"line","line":"egg.b"},{"t":13.3,"on":"camera","what":"cam","set":"egg","view":"near","spin":1,"ease":"spin"},{"t":13.4,"on":"egg_nest","what":"ramp","dur":7.4,"from":0,"to":3},{"t":13.6,"on":"egg_cloud","what":"ramp","dur":3.4,"from":0.5,"to":0.32},{"t":13.6,"on":"sound","what":"cue","name":"rise","set":"egg","at":"center","opt":{"dur":7,"gain":0.3},"note":"back through three rounds of light"},{"t":20.9,"on":"camera","what":"cam","set":"egg","view":"nest"},{"t":22.74,"on":"panel","what":"line","line":"egg.c"},{"t":23,"on":"camera","what":"cam","set":"egg","view":"nest","spin":4,"ease":"spin"},{"t":24.41,"on":"egg_far","what":"ramp","dur":5.76,"from":0,"to":1},{"t":24.41,"on":"sound","what":"cue","name":"whoosh","set":"egg","at":"center","opt":{"dur":3,"gain":0.5},"note":"the egg grows small"},{"t":27.9,"on":"organ","what":"show","dur":2.2},{"t":28.4,"on":"place_go","what":"ramp","dur":3.4,"from":0,"to":1},{"t":30.17,"on":"camera","what":"cam","set":"egg","view":"far"},{"t":30.97,"on":"camera","what":"cam","set":"organ","view":"whole"},{"t":31.07,"on":"panel","what":"line","line":"store.h"},{"t":31.97,"on":"panel","what":"line","line":"store.a"},{"t":32.37,"on":"egg","what":"hide","dur":1.4},{"t":32.48,"on":"labels","what":"label","set":"organ","at":"cortex","html":"<b>{lbl.ovary}</b>","dur":4.4,"cls":"amb"},{"t":34.2,"on":"egg_nest","what":"jump","from":3,"to":0},{"t":34.2,"on":"egg_cloud","what":"jump","from":0.32,"to":1},{"t":37.58,"on":"labels","what":"label","set":"organ","at":"tube","html":"<b>{lbl.tube}</b>","dur":5},{"t":40.55,"on":"labels","what":"label","set":"organ","at":"fringe","html":"<b>{lbl.fringe}</b>","dur":4.6,"cls":"mag"},{"t":44.11,"on":"camera","what":"cam","set":"organ","view":"whole","spin":-14,"ease":"spin"},{"t":46.2,"on":"panel","what":"line","line":"store.b"},{"t":46.33,"on":"organ_tube","what":"ramp","dur":2.2,"from":1,"to":0},{"t":46.61,"on":"organ_open","what":"ramp","dur":3.4,"from":0,"to":1},{"t":46.81,"on":"sound","what":"cue","name":"whoosh","set":"organ","at":"center","opt":{"dur":2.4,"gain":0.5},"note":"the front half lifts away"},{"t":48.51,"on":"camera","what":"cam","set":"organ","view":"default"},{"t":49.53,"on":"labels","what":"label","set":"organ","at":"cortex","html":"<b>{lbl.cortex}</b>","dur":5},{"t":50.69,"on":"labels","what":"label","set":"organ","at":"resting","html":"<b>{lbl.resting}</b>","dur":5.4,"cls":"amb"},{"t":52.26,"on":"labels","what":"label","set":"organ","at":"follicle","html":"<b>{lbl.follicle}</b>","dur":4.4,"cls":"amb"},{"t":53.96,"on":"camera","what":"cam","set":"organ","view":"default","spin":5,"ease":"spin"},{"t":55.55,"on":"panel","what":"line","line":"store.c"},{"t":56.7,"on":"camera","what":"cam","set":"organ","view":"rim"},{"t":59.18,"on":"organ_store","what":"ramp","dur":2.6,"from":1,"to":0.23},{"t":59.18,"on":"sound","what":"cue","name":"patter","set":"organ","at":"resting","opt":{"dur":2.4,"gain":0.4},"note":"the store thins"},{"t":62.36,"on":"organ_store","what":"ramp","dur":2.8,"from":0.23,"to":0.0007},{"t":62.36,"on":"sound","what":"cue","name":"patter","set":"organ","at":"resting","opt":{"dur":2.6,"gain":0.35},"note":"and thins"},{"t":66.76,"on":"panel","what":"line","line":"store.d"},{"t":78.72,"on":"camera","what":"cam","set":"organ","view":"rim","spin":-7,"ease":"spin"},{"t":80.67,"on":"organ_store","what":"ramp","dur":2,"from":0.0007,"to":0.23},{"t":80.77,"on":"panel","what":"line","line":"month.h"},{"t":81.27,"on":"panel","what":"line","line":"month.a"},{"t":81.87,"on":"camera","what":"cam","set":"organ","view":"default"},{"t":82.31,"on":"organ_ripe","what":"ramp","dur":5.5,"from":0,"to":0.55},{"t":82.46,"on":"sound","what":"cue","name":"grow","set":"organ","at":"ripe","opt":{"dur":6,"gain":0.4},"note":"one follicle grows"},{"t":83.84,"on":"camera","what":"cam","set":"organ","view":"default","spin":3,"ease":"spin"},{"t":87.06,"on":"organ_ripe","what":"ramp","dur":3.2,"from":0.55,"to":1},{"t":87.67,"on":"labels","what":"label","set":"organ","at":"ripe","html":"<b>{lbl.ripe}</b>","dur":3.4,"cls":"amb"},{"t":89.2,"on":"camera","what":"cam","set":"organ","view":"ripe","spin":3},{"t":90.92,"on":"room","what":"show","dur":1.4},{"t":91.12,"on":"camera","what":"cam","set":"organ","view":"ripe"},{"t":91.29,"on":"panel","what":"line","line":"month.b"},{"t":91.72,"on":"sound","what":"cue","name":"whoosh","set":"room","at":"center","opt":{"dur":3,"gain":0.5},"note":"into the follicle"},{"t":92.02,"on":"room_in","what":"ramp","dur":4,"from":0,"to":1},{"t":93.75,"on":"labels","what":"label","set":"room","at":"fluid","html":"<b>{lbl.fluid}</b>","dur":3},{"t":94.45,"on":"organ_deep","what":"jump","from":0,"to":1},{"t":94.84,"on":"organ","what":"hide","dur":0.12},{"t":95.12,"on":"camera","what":"cam","set":"room","view":"in"},{"t":95.35,"on":"labels","what":"label","set":"room","at":"egg","html":"<b>{lbl.hill}</b>","dur":4.4,"cls":"amb"},{"t":96,"on":"organ_deep","what":"jump","from":1,"to":0},{"t":96.81,"on":"camera","what":"cam","set":"room","view":"in","spin":3,"ease":"spin"},{"t":98.85,"on":"camera","what":"cam","set":"room","view":"hill"},{"t":102.04,"on":"panel","what":"line","line":"month.c"},{"t":102.17,"on":"camera","what":"cam","set":"room","view":"hill","spin":5,"ease":"spin"},{"t":102.17,"on":"camera","what":"cam","set":"room","view":"hill2","spin":5},{"t":102.17,"on":"room_turn","what":"jump","from":0,"to":1},{"t":102.5,"on":"room_thin","what":"ramp","dur":2.3,"from":0,"to":1},{"t":102.87,"on":"labels","what":"label","set":"room","at":"opening","html":"<b>{lbl.wall}</b>","dur":2},{"t":103.31,"on":"organ_open","what":"jump","from":1,"to":0},{"t":103.31,"on":"organ_tube","what":"jump","from":0,"to":1},{"t":104.1,"on":"organ","what":"show","dur":0.16},{"t":104.2,"on":"camera","what":"cam","set":"room","view":"watch"},{"t":104.45,"on":"room_tear","what":"ramp","dur":2.4,"from":0,"to":1},{"t":104.5,"on":"sound","what":"cue","name":"spark","set":"room","at":"opening","opt":{"gain":0.3},"note":"the wall opens"},{"t":104.8,"on":"room_go","what":"ramp","dur":7.7,"from":0,"to":1},{"t":104.82,"on":"labels","what":"label","set":"room","at":"opening","html":"<b>{lbl.opening}</b>","dur":2.4,"cls":"amb"},{"t":105.1,"on":"room_out","what":"ramp","dur":8.1,"from":0,"to":1},{"t":108.1,"on":"camera","what":"cam","set":"room","view":"watch"},{"t":108.1,"on":"camera","what":"cam","set":"room","view":"taken"},{"t":109.5,"on":"room_take","what":"ramp","dur":4.7,"from":0,"to":1},{"t":109.7,"on":"organ_ripe","what":"ramp","dur":3.2,"from":1,"to":0.35},{"t":111.9,"on":"camera","what":"cam","set":"room","view":"taken"},{"t":113.02,"on":"panel","what":"line","line":"month.d"},{"t":114.59,"on":"organ","what":"hide","dur":0.62},{"t":114.59,"on":"room","what":"hide","dur":0.62},{"t":115.1,"on":"camera","what":"cam","set":"room","view":"wound"},{"t":115.14,"on":"mark","what":"show","dur":1.2},{"t":115.59,"on":"camera","what":"cam","set":"mark","view":"near"},{"t":116.1,"on":"mark_gold","what":"ramp","dur":3,"from":0,"to":1},{"t":116.1,"on":"sound","what":"cue","name":"grow","set":"mark","at":"body","opt":{"dur":3,"gain":0.4},"note":"it folds up and turns yellow"},{"t":117.64,"on":"labels","what":"label","set":"mark","at":"body","html":"<b>{lbl.luteum}</b>","dur":3.6,"cls":"amb"},{"t":120.66,"on":"camera","what":"cam","set":"mark","view":"near","spin":6,"ease":"spin"},{"t":122.7,"on":"mark_white","what":"ramp","dur":3.2,"from":0,"to":1},{"t":122.77,"on":"panel","what":"line","line":"month.e"},{"t":125.48,"on":"labels","what":"label","set":"mark","at":"scar","html":"<b>{lbl.albicans}</b>","dur":3.2},{"t":125.88,"on":"camera","what":"cam","set":"mark","view":"scar"},{"t":127.54,"on":"panel","what":"line","line":"month.f"},{"t":127.9,"on":"camera","what":"cam","set":"mark","view":"scar","spin":2,"ease":"spin"},{"t":128,"on":"mark_diary","what":"ramp","dur":6.4,"from":0,"to":1},{"t":129.1,"on":"sound","what":"cue","name":"pulse","set":"mark","at":"old","opt":{"gain":0.3},"note":"the older scars come up in the low light"},{"t":130.2,"on":"camera","what":"cam","set":"mark","view":"read"},{"t":130.6,"on":"labels","what":"label","set":"mark","at":"old","html":"<b>{lbl.scars}</b>","dur":3},{"t":134.5,"on":"mark_rise","what":"ramp","dur":3,"from":0,"to":1},{"t":134.6,"on":"camera","what":"cam","set":"mark","view":"reads"},{"t":136.81,"on":"camera","what":"cam","set":"people","view":"diary"},{"t":136.91,"on":"panel","what":"line","line":"people.h"},{"t":137.2,"on":"people","what":"show","dur":0.3},{"t":137.21,"on":"camera","what":"cam","set":"mark","view":"diary","ease":"spin"},{"t":137.4,"on":"people_on","what":"ramp","dur":1.3,"from":0,"to":0.1,"note":"the light from the ovary lights the first slide"},{"t":137.5,"on":"mark_rise","what":"ramp","dur":0.2,"from":1,"to":2,"note":"the light is handed over to the first slide's lamp"},{"t":137.51,"on":"mark","what":"hide","dur":1.2},{"t":137.81,"on":"camera","what":"cam","set":"people","view":"diary","ease":"spin"},{"t":137.9,"on":"people_ring","what":"ramp","dur":3,"from":0,"to":1},{"t":138.21,"on":"panel","what":"line","line":"people.a"},{"t":138.21,"on":"sound","what":"cue","name":"rush","set":"people","at":"center","opt":{"dur":4,"gain":0.35},"note":"the lights run round the ring"},{"t":140.1,"on":"people_on","what":"ramp","dur":7,"from":0.1,"to":1,"note":"the others catch from it, one from the next"},{"t":141.81,"on":"camera","what":"cam","set":"people","view":"ring"},{"t":146.06,"on":"camera","what":"cam","set":"people","view":"ring","spin":4,"ease":"spin"},{"t":146.56,"on":"people_walk","what":"ramp","dur":3.3,"from":0,"to":-1,"note":"the ring turns under the low camera, so the page walks along it"},{"t":147.52,"on":"panel","what":"line","line":"people.b"},{"t":150,"on":"camera","what":"cam","set":"people","view":"arc"},{"t":150.06,"on":"people_walk","what":"ramp","dur":8.6,"from":-1,"to":1},{"t":152,"on":"place_go","what":"jump","from":1,"to":2},{"t":157.57,"on":"camera","what":"cam","set":"people","view":"arc","ease":"spin"},{"t":157.75,"on":"panel","what":"line","line":"people.c"},{"t":158.2,"on":"people_ages","what":"ramp","dur":3,"from":0,"to":1,"note":"a light runs from the youngest to the oldest and leaves the ages in the floor"},{"t":158.76,"on":"people_walk","what":"ramp","dur":2.4,"from":1,"to":0},{"t":160.21,"on":"camera","what":"cam","set":"people","view":"whole"},{"t":162.62,"on":"camera","what":"cam","set":"people","view":"whole","spin":3,"ease":"spin"},{"t":163.12,"on":"people_pick","what":"ramp","dur":1.3,"from":0,"to":0.5,"note":"the ring goes dark but for one slide, and it comes out to you"},{"t":164.32,"on":"bench","what":"show","dur":0.4},{"t":164.52,"on":"camera","what":"cam","set":"bench","view":"in"},{"t":164.72,"on":"people_left","what":"ramp","dur":1,"from":0,"to":1,"note":"all of the ring goes but the one lamp"},{"t":165.32,"on":"panel","what":"line","line":"slice.h"},{"t":165.72,"on":"bench_in","what":"ramp","dur":1.7,"from":0,"to":1},{"t":165.72,"on":"people_left","what":"ramp","dur":0.95,"from":1,"to":2,"note":"it goes up into the bench's own"},{"t":166.02,"on":"panel","what":"line","line":"slice.a"},{"t":166.22,"on":"camera","what":"cam","set":"bench","view":"default"},{"t":166.6,"on":"people","what":"hide","dur":0.5},{"t":168.24,"on":"camera","what":"cam","set":"bench","view":"cut"},{"t":168.64,"on":"labels","what":"label","set":"bench","at":"block","html":"<b>{lbl.wax}</b>","dur":3,"cls":"amb"},{"t":169.1,"on":"bench_cut","what":"ramp","dur":4.4,"from":0,"to":1},{"t":169.5,"on":"sound","what":"cue","name":"whoosh","set":"bench","at":"blade","opt":{"dur":0.6,"gain":0.22,"pitch":0.9},"note":"one turn of the wheel, one slice"},{"t":169.98,"on":"labels","what":"label","set":"bench","at":"blade","html":"<b>{lbl.blade}</b>","dur":2.6},{"t":170.6,"on":"sound","what":"cue","name":"whoosh","set":"bench","at":"blade","opt":{"dur":0.45,"gain":0.22,"pitch":0.87},"note":"one turn of the wheel, one slice"},{"t":171.36,"on":"sound","what":"cue","name":"whoosh","set":"bench","at":"blade","opt":{"dur":0.45,"gain":0.22,"pitch":0.89},"note":"one turn of the wheel, one slice"},{"t":171.76,"on":"camera","what":"cam","set":"bench","view":"cut","spin":5,"ease":"spin"},{"t":172.18,"on":"sound","what":"cue","name":"whoosh","set":"bench","at":"blade","opt":{"dur":0.5,"gain":0.22,"pitch":0.86},"note":"one turn of the wheel, one slice"},{"t":172.55,"on":"labels","what":"label","set":"bench","at":"water","html":"<b>{lbl.water}</b>","dur":2.2,"cls":"cyn"},{"t":173.1,"on":"bench_float","what":"ramp","dur":2.2,"from":0,"to":1},{"t":173.83,"on":"camera","what":"cam","set":"bench","view":"water"},{"t":174.7,"on":"panel","what":"line","line":"slice.b"},{"t":174.97,"on":"camera","what":"cam","set":"bench","view":"water","spin":2,"ease":"spin"},{"t":175.35,"on":"bench_on","what":"ramp","dur":1.75,"from":0,"to":1},{"t":177.3,"on":"camera","what":"cam","set":"bench","view":"dye"},{"t":177.5,"on":"bench_dye1","what":"ramp","dur":2.1,"from":0,"to":1},{"t":177.68,"on":"sound","what":"cue","name":"patter","set":"bench","at":"slide","opt":{"dur":1.6,"gain":0.35},"note":"blue"},{"t":179.53,"on":"sound","what":"cue","name":"patter","set":"bench","at":"slide","opt":{"dur":1.6,"gain":0.35,"pitch":1.2},"note":"pink"},{"t":179.63,"on":"bench_dye2","what":"ramp","dur":2.7,"from":0,"to":1},{"t":183.92,"on":"camera","what":"cam","set":"bench","view":"dye","spin":4,"ease":"spin"},{"t":183.96,"on":"panel","what":"line","line":"slice.c"},{"t":184.54,"on":"bench_up","what":"ramp","dur":3,"from":0,"to":1},{"t":186.6,"on":"place_go","what":"ramp","dur":2.4,"from":2,"to":3},{"t":187.34,"on":"camera","what":"cam","set":"bench","view":"up"},{"t":187.44,"on":"page","what":"show","dur":0.5},{"t":187.94,"on":"bench","what":"hide","dur":0.5},{"t":187.94,"on":"camera","what":"cam","set":"page","view":"default"},{"t":188.29,"on":"camera","what":"cam","set":"page","view":"default","ease":"spin"},{"t":189.03,"on":"page_solid","what":"ramp","dur":3,"from":0,"to":1},{"t":189.03,"on":"sound","what":"cue","name":"grow","set":"page","at":"center","opt":{"dur":3,"gain":0.4},"note":"the whole things grow out of the page"},{"t":191.12,"on":"camera","what":"cam","set":"page","view":"side"},{"t":193.2,"on":"panel","what":"line","line":"slice.d"},{"t":193.29,"on":"page_kind_vessel","what":"ramp","dur":0.9,"from":0,"to":1},{"t":193.47,"on":"sound","what":"cue","name":"ping","set":"page","at":"vessel","opt":{"gain":0.25},"note":"named"},{"t":193.57,"on":"labels","what":"label","set":"page","at":"vessel","html":"<b>{lbl.vessel}</b>","dur":1.78,"cls":"mag"},{"t":194.36,"on":"camera","what":"cam","set":"page","view":"side","spin":-6,"ease":"spin"},{"t":195.1,"on":"page_kind_vessel","what":"ramp","dur":0.8,"from":1,"to":0},{"t":195.1,"on":"page_kind_follicle","what":"ramp","dur":0.9,"from":0,"to":1},{"t":195.25,"on":"sound","what":"cue","name":"ping","set":"page","at":"follicle","opt":{"gain":0.25},"note":"named"},{"t":195.25,"on":"panel","what":"line","line":"slice.d2"},{"t":195.35,"on":"labels","what":"label","set":"page","at":"follicle","html":"<b>{lbl.follicle.egg}</b>","dur":2.05,"cls":"amb"},{"t":196.5,"on":"camera","what":"cam","set":"page","view":"default"},{"t":197,"on":"page_mark","what":"ramp","dur":3.2,"from":0,"to":1,"note":"a small warm light runs over the scars; each it passes stays a little brighter"},{"t":197.1,"on":"page_kind_albicans","what":"ramp","dur":0.8,"from":0,"to":1},{"t":197.2,"on":"page_kind_follicle","what":"ramp","dur":0.8,"from":1,"to":0},{"t":197.31,"on":"sound","what":"cue","name":"ping","set":"page","at":"albicans","opt":{"gain":0.25},"note":"named"},{"t":197.31,"on":"panel","what":"line","line":"slice.d3"},{"t":197.41,"on":"labels","what":"label","set":"page","at":"albicans","html":"<b>{lbl.scar}</b>","dur":1.52},{"t":198.82,"on":"sound","what":"cue","name":"ping","set":"page","at":"macrophage","opt":{"gain":0.25},"note":"named"},{"t":198.82,"on":"panel","what":"line","line":"slice.d4"},{"t":198.84,"on":"page_kind_macrophage","what":"ramp","dur":0.8,"from":0,"to":1},{"t":198.92,"on":"labels","what":"label","set":"page","at":"macrophage","html":"<b>{lbl.macro}</b>","dur":3.75,"cls":"grn"},{"t":199.6,"on":"page_kind_albicans","what":"ramp","dur":1.2,"from":1,"to":0},{"t":203.3,"on":"page_solid","what":"ramp","dur":1.7,"from":1,"to":0},{"t":203.3,"on":"page_kind_macrophage","what":"ramp","dur":0.9,"from":1,"to":0},{"t":204,"on":"page_rings","what":"ramp","dur":1.6,"from":0,"to":1},{"t":204.12,"on":"panel","what":"line","line":"slice.e"},{"t":207.98,"on":"camera","what":"cam","set":"page","view":"default","spin":-5,"ease":"spin"},{"t":214,"on":"panel","what":"line","line":"readers.h"},{"t":214.2,"on":"camera","what":"cam","set":"page","view":"default","spin":-5},{"t":214.5,"on":"panel","what":"line","line":"readers.a"},{"t":215.76,"on":"page_rings","what":"ramp","dur":1.6,"from":1,"to":0},{"t":219.43,"on":"panel","what":"line","line":"readers.b"},{"t":220.16,"on":"camera","what":"cam","set":"page","view":"default","ease":"spin"},{"t":220.62,"on":"page_tiles","what":"ramp","dur":2.4,"from":0,"to":1},{"t":220.81,"on":"sound","what":"cue","name":"link","set":"page","at":"center","opt":{"gain":0.4},"note":"the page breaks into squares"},{"t":222.65,"on":"page_one","what":"ramp","dur":2.2,"from":0,"to":1},{"t":222.84,"on":"camera","what":"cam","set":"page","view":"one"},{"t":224.32,"on":"labels","what":"label","set":"page","at":"square","html":"<b>{lbl.square}</b>","dur":3.2,"cls":"amb"},{"t":224.55,"on":"page_read","what":"ramp","dur":4.6,"from":0,"to":1,"note":"its points turn into figures, a ribbon once round it, and back"},{"t":227.7,"on":"page_alone","what":"ramp","dur":1.5,"from":0,"to":1},{"t":228.6,"on":"place_go","what":"ramp","dur":2.8,"from":3,"to":4},{"t":229.1,"on":"camera","what":"cam","set":"page","view":"one","ease":"spin"},{"t":229.12,"on":"grove","what":"show","dur":1.8},{"t":229.14,"on":"camera","what":"cam","set":"grove","view":"first"},{"t":229.2,"on":"page","what":"hide","dur":1.5},{"t":229.2,"on":"grove_in","what":"ramp","dur":2.4,"from":0,"to":1},{"t":231.2,"on":"grove_beads","what":"ramp","dur":4.2,"from":0,"to":1},{"t":231.39,"on":"panel","what":"line","line":"readers.c"},{"t":231.7,"on":"camera","what":"cam","set":"grove","view":"default"},{"t":231.9,"on":"labels","what":"label","set":"grove","at":"numbers","html":"<b>{lbl.numbers}</b>","dur":2,"cls":"cyn"},{"t":233.5,"on":"camera","what":"cam","set":"grove","view":"default","spin":1,"ease":"spin"},{"t":234,"on":"labels","what":"label","set":"grove","at":"tree","html":"<b>{lbl.tree}</b>","dur":2.4},{"t":234,"on":"grove_path","what":"ramp","dur":1.8,"from":0,"to":1,"note":"the near trees, one at the height of your eyes: the first question"},{"t":234.2,"on":"sound","what":"cue","name":"patter","set":"grove","at":"tree","opt":{"dur":4,"gain":0.3},"note":"the light goes along the branches"},{"t":235.7,"on":"camera","what":"cam","set":"grove","view":"way"},{"t":236.56,"on":"grove_path","what":"ramp","dur":0.46,"from":1,"to":2,"note":"left"},{"t":237.06,"on":"grove_path","what":"ramp","dur":0.46,"from":2,"to":3,"note":"or right"},{"t":237.78,"on":"grove_path","what":"ramp","dur":0.84,"from":3,"to":4,"note":"left, and to the end"},{"t":238.55,"on":"grove_climb","what":"ramp","dur":1.6,"from":0,"to":1,"note":"the whole wood answers at once"},{"t":238.6,"on":"camera","what":"cam","set":"grove","view":"end"},{"t":238.95,"on":"sound","what":"cue","name":"patter","set":"grove","at":"center","opt":{"dur":2,"gain":0.4},"note":"all the others"},{"t":238.95,"on":"grove_vote","what":"ramp","dur":3.4,"from":0,"to":1,"note":"every tree's one vote falls onto its heap; at 241.2 the biggest glows"},{"t":239.7,"on":"camera","what":"cam","set":"grove","view":"wide"},{"t":240.7,"on":"labels","what":"label","set":"grove","at":"pool","html":"<b>{lbl.votes}</b>","dur":2,"cls":"amb"},{"t":241.2,"on":"sound","what":"cue","name":"ping","set":"grove","at":"pool","opt":{"gain":0.35},"note":"the votes are in"},{"t":241.7,"on":"camera","what":"cam","set":"grove","view":"vote"},{"t":243.2,"on":"place_go","what":"ramp","dur":2.2,"from":4,"to":5},{"t":243.2,"on":"camera","what":"cam","set":"grove","view":"vote","ease":"spin"},{"t":243.3,"on":"grove_in","what":"ramp","dur":1.6,"from":1,"to":0},{"t":243.4,"on":"grove","what":"hide","dur":1.5},{"t":243.8,"on":"page","what":"show","dur":1.15},{"t":244.71,"on":"page_votes","what":"ramp","dur":0.2,"from":0,"to":1},{"t":244.95,"on":"camera","what":"cam","set":"grove","view":"first"},{"t":245,"on":"camera","what":"cam","set":"page","view":"one"},{"t":245.03,"on":"panel","what":"line","line":"readers.d"},{"t":245.05,"on":"page_alone","what":"ramp","dur":1.3,"from":1,"to":0},{"t":245.9,"on":"camera","what":"cam","set":"page","view":"one","ease":"spin"},{"t":246,"on":"page_one","what":"ramp","dur":1.6,"from":1,"to":0},{"t":247.1,"on":"page_tiles","what":"ramp","dur":1.8,"from":1,"to":0},{"t":247.2,"on":"page_votes","what":"ramp","dur":1.8,"from":1,"to":0},{"t":247.66,"on":"sound","what":"cue","name":"rise","set":"page","at":"center","opt":{"dur":4,"gain":0.4},"note":"paint wells up"},{"t":247.9,"on":"camera","what":"cam","set":"page","view":"default"},{"t":247.9,"on":"page_paint","what":"ramp","dur":4.6,"from":0,"to":1},{"t":250.17,"on":"camera","what":"cam","set":"page","view":"near"},{"t":255.98,"on":"panel","what":"line","line":"readers.e"},{"t":257.36,"on":"camera","what":"cam","set":"page","view":"near","spin":4,"ease":"spin"},{"t":258.6,"on":"page_kind_vessel","what":"ramp","dur":0.5,"from":0,"to":1},{"t":258.6,"on":"panel","what":"line","line":"readers.e2"},{"t":259.29,"on":"page_kind_vessel","what":"ramp","dur":0.5,"from":1,"to":0},{"t":259.29,"on":"page_kind_albicans","what":"ramp","dur":0.5,"from":0,"to":1},{"t":259.29,"on":"panel","what":"line","line":"readers.e3"},{"t":259.57,"on":"camera","what":"cam","set":"page","view":"default"},{"t":259.98,"on":"page_kind_albicans","what":"ramp","dur":0.5,"from":1,"to":0},{"t":259.98,"on":"page_kind_follicle","what":"ramp","dur":0.5,"from":0,"to":1},{"t":259.98,"on":"panel","what":"line","line":"readers.e4"},{"t":261.23,"on":"page_kind_follicle","what":"ramp","dur":0.5,"from":1,"to":0},{"t":261.3,"on":"panel","what":"line","line":"readers.en"},{"t":264.39,"on":"organ_open","what":"jump","from":0,"to":1},{"t":264.39,"on":"organ_tube","what":"jump","from":1,"to":0},{"t":264.39,"on":"organ_ripe","what":"jump","from":0.35,"to":0},{"t":264.55,"on":"page_kind_cyst","what":"ramp","dur":0.5,"from":0,"to":1},{"t":264.55,"on":"labels","what":"label","set":"page","at":"cyst","html":"<b>{lbl.cyst}</b>","dur":5,"cls":"cyn"},{"t":264.55,"on":"panel","what":"line","line":"readers.e5"},{"t":265.38,"on":"page_rings","what":"ramp","dur":1.4,"from":0,"to":1},{"t":270.91,"on":"page_kind_cyst","what":"ramp","dur":0.5,"from":1,"to":0},{"t":270.99,"on":"page_rings","what":"ramp","dur":1.2,"from":1,"to":0},{"t":271.89,"on":"page","what":"hide","dur":1},{"t":271.9,"on":"people_pick","what":"jump","from":0.5,"to":0},{"t":271.9,"on":"people_left","what":"jump","from":2,"to":0},{"t":271.9,"on":"people_ages","what":"jump","from":1,"to":0},{"t":271.9,"on":"people_sort","what":"jump","from":1,"to":0},{"t":271.92,"on":"people","what":"show","dur":1.1},{"t":272,"on":"camera","what":"cam","set":"page","view":"default","ease":"spin"},{"t":272.39,"on":"mark_diary","what":"jump","from":1,"to":0},{"t":272.69,"on":"panel","what":"line","line":"years.h"},{"t":272.7,"on":"people_sort","what":"ramp","dur":2.7,"from":0,"to":1,"note":"the slides are put in order"},{"t":273,"on":"camera","what":"cam","set":"people","view":"order"},{"t":273.39,"on":"panel","what":"line","line":"years.a"},{"t":273.4,"on":"people_ages","what":"ramp","dur":1.7,"from":0,"to":1},{"t":274.3,"on":"people_wave","what":"ramp","dur":0.8,"from":-1,"to":0,"note":"the lamps go low before it"},{"t":274.6,"on":"place_go","what":"jump","from":5,"to":6},{"t":275.1,"on":"people_wave","what":"ramp","dur":2.1,"from":0,"to":1,"note":"a light runs from the youngest to the oldest"},{"t":276.5,"on":"camera","what":"cam","set":"people","view":"order","spin":5,"ease":"spin"},{"t":277,"on":"people_give","what":"ramp","dur":1.9,"from":0,"to":1,"note":"one ovary, drawn from all of them"},{"t":277.5,"on":"camera","what":"cam","set":"people","view":"ring"},{"t":278,"on":"people","what":"hide","dur":0.9},{"t":278.35,"on":"organ","what":"show","dur":0.8},{"t":278.7,"on":"camera","what":"cam","set":"organ","view":"years"},{"t":278.9,"on":"organ_number","what":"ramp","dur":0.9,"from":0,"to":1},{"t":279,"on":"place_pale","what":"ramp","dur":28,"from":0,"to":1},{"t":279,"on":"organ_years","what":"ramp","dur":30,"from":0,"to":1},{"t":282.25,"on":"camera","what":"cam","set":"organ","view":"years","spin":-4,"ease":"spin"},{"t":285.1,"on":"organ_kind_follicle","what":"ramp","dur":0.8,"from":0,"to":1},{"t":285.11,"on":"panel","what":"line","line":"years.b"},{"t":286.07,"on":"labels","what":"label","set":"organ","at":"follicle","html":"<b>{lbl.follicles}</b>","dur":3.6,"cls":"amb"},{"t":286.07,"on":"sound","what":"cue","name":"patter","set":"organ","at":"follicle","opt":{"dur":5,"gain":0.3},"note":"fewer and fewer"},{"t":290.6,"on":"camera","what":"cam","set":"organ","view":"old","spin":2},{"t":292.9,"on":"organ_kind_follicle","what":"ramp","dur":1.6,"from":1,"to":0},{"t":294.3,"on":"organ_write","what":"ramp","dur":5,"from":0,"to":1,"note":"the light writes the scars, one after another"},{"t":294.3,"on":"organ_kind_albicans","what":"ramp","dur":3.4,"from":0,"to":1},{"t":294.76,"on":"panel","what":"line","line":"years.c"},{"t":295.27,"on":"labels","what":"label","set":"organ","at":"scar","html":"<b>{lbl.whites}</b>","dur":3.4},{"t":295.51,"on":"sound","what":"cue","name":"pulse","set":"organ","at":"scar","opt":{"gain":0.3},"note":"the scars gather"},{"t":299.6,"on":"organ_kind_albicans","what":"ramp","dur":1.6,"from":1,"to":0.4},{"t":300.5,"on":"organ_kind_vessel","what":"ramp","dur":1.8,"from":0,"to":1},{"t":300.6,"on":"panel","what":"line","line":"years.d"},{"t":301.02,"on":"labels","what":"label","set":"organ","at":"vessel","html":"<b>{lbl.vessel}</b>","dur":3,"cls":"mag"},{"t":305.51,"on":"panel","what":"line","line":"years.e"},{"t":307.5,"on":"organ_kind_albicans","what":"ramp","dur":1.2,"from":0.4,"to":0},{"t":307.5,"on":"organ_kind_vessel","what":"ramp","dur":1.2,"from":1,"to":0},{"t":307.6,"on":"organ_kind_macrophage","what":"ramp","dur":1.2,"from":0,"to":1},{"t":308.49,"on":"labels","what":"label","set":"organ","at":"medulla","html":"<b>{lbl.macro}</b>","dur":4.4,"cls":"grn"},{"t":311.3,"on":"organ_doubt","what":"ramp","dur":0.9,"from":0,"to":1},{"t":312.9,"on":"organ_doubt","what":"ramp","dur":1.4,"from":1,"to":0.5},{"t":314.6,"on":"organ_number","what":"ramp","dur":1.2,"from":1,"to":0},{"t":314.9,"on":"organ_kind_macrophage","what":"ramp","dur":1.2,"from":1,"to":0},{"t":315.4,"on":"camera","what":"cam","set":"organ","view":"old","spin":9,"ease":"spin"},{"t":315.9,"on":"place_go","what":"ramp","dur":2,"from":6,"to":7},{"t":316.33,"on":"organ","what":"hide","dur":0.9},{"t":317.01,"on":"organ_age","what":"jump","from":20,"to":70},{"t":317.03,"on":"panel","what":"line","line":"next.h"},{"t":317.03,"on":"camera","what":"cam","set":"organ","view":"old","spin":10,"ease":"spin"},{"t":317.15,"on":"page","what":"show","dur":1.08},{"t":317.53,"on":"panel","what":"line","line":"next.a"},{"t":317.73,"on":"camera","what":"cam","set":"page","view":"default"},{"t":321.73,"on":"organ_age","what":"jump","from":70,"to":30},{"t":322.99,"on":"panel","what":"line","line":"next.b"},{"t":324.55,"on":"camera","what":"cam","set":"page","view":"default","ease":"spin"},{"t":325.52,"on":"page_net","what":"ramp","dur":4.6,"from":0,"to":1},{"t":325.84,"on":"page_paint","what":"ramp","dur":3,"from":1,"to":0},{"t":325.84,"on":"sound","what":"cue","name":"link","set":"page","at":"net","opt":{"gain":0.4},"note":"neighbors joined"},{"t":327.4,"on":"page_up","what":"ramp","dur":3.4,"from":0,"to":1,"note":"the network comes off the page as threads"},{"t":330.36,"on":"camera","what":"cam","set":"page","view":"side","spin":14},{"t":332.54,"on":"panel","what":"line","line":"next.c"},{"t":333.31,"on":"camera","what":"cam","set":"page","view":"side","spin":18,"ease":"spin"},{"t":334.6,"on":"page_kind_follicle","what":"ramp","dur":0.5,"from":0,"to":1},{"t":335.04,"on":"camera","what":"cam","set":"page","view":"near"},{"t":336.29,"on":"page_kind_follicle","what":"ramp","dur":0.5,"from":1,"to":0},{"t":336.29,"on":"page_kind_albicans","what":"ramp","dur":0.5,"from":0,"to":1},{"t":338.2,"on":"place_dim","what":"jump","from":0,"to":0.2},{"t":338.2,"on":"place_go","what":"ramp","dur":1.9,"from":7,"to":8},{"t":338.33,"on":"organ_net","what":"jump","from":0,"to":1},{"t":338.52,"on":"page_kind_albicans","what":"ramp","dur":0.5,"from":1,"to":0},{"t":338.52,"on":"camera","what":"cam","set":"page","view":"near","spin":5,"ease":"spin"},{"t":339.03,"on":"page","what":"hide","dur":0.9},{"t":339.69,"on":"panel","what":"line","line":"next.d"},{"t":339.85,"on":"organ","what":"show","dur":1.05},{"t":340.53,"on":"camera","what":"cam","set":"organ","view":"dusk"},{"t":340.9,"on":"organ_net","what":"ramp","dur":2.4,"from":1,"to":0},{"t":343.4,"on":"organ_lamps","what":"ramp","dur":5.6,"from":0,"to":1},{"t":344,"on":"place_dim","what":"ramp","dur":1.8,"from":0.2,"to":1},{"t":345.4,"on":"camera","what":"cam","set":"organ","view":"read"},{"t":348.7,"on":"panel","what":"line","line":"next.e"},{"t":348.8,"on":"camera","what":"cam","set":"organ","view":"read","spin":2,"ease":"spin"},{"t":349.1,"on":"organ_one","what":"ramp","dur":3.4,"from":0,"to":1},{"t":350.2,"on":"egg_last","what":"jump","from":0,"to":1},{"t":352.5,"on":"camera","what":"cam","set":"organ","view":"last"},{"t":352.69,"on":"sound","what":"cue","name":"ping","set":"organ","at":"one","opt":{"gain":0.25,"pitch":0.7},"note":"the one white scar"},{"t":353.1,"on":"egg","what":"show","dur":0.8},{"t":353.2,"on":"place_go","what":"ramp","dur":4.6,"from":8,"to":9},{"t":353.4,"on":"egg_far","what":"ramp","dur":5.1,"from":1,"to":0},{"t":353.4,"on":"sound","what":"cue","name":"rise","set":"egg","at":"center","opt":{"dur":5,"gain":0.4},"note":"a light comes out of the scar and opens into the egg"},{"t":355.4,"on":"camera","what":"cam","set":"organ","view":"last","spin":5,"ease":"spin"},{"t":358.5,"on":"camera","what":"cam","set":"egg","view":"end"},{"t":359.2,"on":"panel","what":"line","line":"next.credits"}],"fp":"32f0d2aa","narration":{"sync":[[0,0],[33.85,30.77],[88.52,80.47],[150.27,136.61],[181.52,165.02],[235.07,213.7],[299.63,272.39],[348.4,316.73],[398.93,362.66]],"ends":{"egg":29.75,"store":86,"month":146.95,"people":178,"slice":232.75,"readers":297.1,"years":345.7,"next":389}}};
const TEXT={"langs":["en"],"strings":{"ch.egg":{"en":"The egg"},"egg.h":{"en":"The living ovary"},"egg.a":{"en":"One human egg, a single cell about a tenth of a millimeter across."},"egg.a.say":{"en":"This is a human egg. One single cell. It is one of the largest cells a human body makes, and you could just about see it without a microscope."},"egg.b":{"en":"Eggs are made <b>before birth</b>."},"egg.b.say":{"en":"And it is old. All the eggs an ovary will ever hold are made before birth. So the egg you came from began its life inside your grandmother."},"egg.c":{"en":"Where are they kept, and what do fifty years do to that place?"},"egg.c.say":{"en":"This is the story of the place that keeps them. And of what fifty years do to it."},"ch.store":{"en":"The store"},"store.h":{"en":"The ovary"},"store.a":{"en":"An <b>ovary</b>, about 3.5 centimeters long. There is one on each side of the womb."},"store.a.say":{"en":"Here it is. An ovary. It's shaped like an almond, and only a little longer than the top joint of your thumb. The tube that leads to the womb bends over it, and its soft fringe hangs there, like a sea anemone, waiting."},"store.b":{"en":"The outer layer, the <b>cortex</b>, holds the eggs, each in its own small sac: a <b>follicle</b>."},"store.b.say":{"en":"Let's open it. The eggs are out here, just under the surface. Each one sleeps in a tiny sac of its own, called a follicle."},"store.c":{"en":"At birth 1 to 2 million. At puberty 300,000 to 400,000. At menopause, at about 51, around 1,000. Textbook figures: they differ enormously from person to person."},"store.c.say":{"en":"A newborn girl has something like one to two million of them. By puberty, there are three to four hundred thousand. And at about fifty-one, only around a thousand."},"store.d":{"en":"No new ones are made, and most fade away unused. How many are left cannot be measured directly; blood tests (AMH, FSH) and ultrasound are only indirect signs."},"store.d.say":{"en":"As far as we know, no new ones are made, and most of them simply fade away over the years. And in a living person, nobody can count what is left. A blood test or a scan gives us a hint, and that's all."},"ch.month":{"en":"One month"},"month.h":{"en":"One month"},"month.a":{"en":"Many follicles start to grow, and most of them die on the way. In most months <b>one</b> ripens, to about 2 centimeters."},"month.a.say":{"en":"Some of them wake up and start to grow. It takes them the better part of a year, and most of them die on the way. But in most months, one gets through."},"month.b":{"en":"Inside: fluid, and the egg on a small hill of cells."},"month.b.say":{"en":"Come inside. This hall is full of fluid. And over there, on a little hill of cells, sits the egg. Everything in here is looking after it."},"month.c":{"en":"<b>Ovulation</b>: the wall opens, and the egg leaves."},"month.c.say":{"en":"Now watch the wall. It gets thin. It opens. And the egg drifts out, in a cloud of its own cells, and the fringe takes it in."},"month.d":{"en":"What stays turns into the yellow <b>corpus luteum</b>, which makes hormones for about two weeks."},"month.d.say":{"en":"What stays behind isn't finished yet. It folds up, turns yellow, and for about two weeks makes the hormones that prepare the womb."},"month.e":{"en":"It shrinks to a white scar, a <b>corpus albicans</b>. Many fade slowly, some stay for years."},"month.e.say":{"en":"And in the end, it shrinks to a small white scar."},"month.f":{"en":"An egg let go, a scar left behind."},"month.f.say":{"en":"So the ovary keeps a kind of diary. For every egg it lets go, it makes a mark. And a diary can be read."},"ch.people":{"en":"255 people"},"people.h":{"en":"{0} people"},"people.a":{"en":"One slice of ovary from each of <b>{0}</b> donors, aged <b>{1} to {2}</b>."},"people.a.say":{"en":"But one diary isn't enough. Around you are two hundred fifty-five. Each light is one slice of ovary, from one person."},"people.b":{"en":"They had died, and their families agreed to give tissue to research (the GTEx project)."},"people.b.say":{"en":"All of them had died. And their families said yes, science may learn from this. Everything that comes next, we owe to them."},"people.c":{"en":"From {0} to {1}, by age. At least {2} of the {3} were over 40. Slides drawn; how many stand at each age is the study's."},"people.c.say":{"en":"They stand in order of age. The youngest were twenty, the oldest seventy."},"ch.slice":{"en":"A thin slice"},"slice.h":{"en":"A thin slice"},"slice.a":{"en":"The tissue is set in wax and cut into slices far thinner than a hair."},"slice.a.say":{"en":"How do you open a diary like that? You put the tissue in wax, and you cut. One slice, far thinner than a hair."},"slice.b":{"en":"Two dyes (<b>H&E</b>): one turns the cells' nuclei blue-violet, the other turns most of the rest pink."},"slice.b.say":{"en":"It has almost no color. So it gets a bath. Blue, for the nuclei of the cells. And pink, for almost everything else."},"slice.c":{"en":"Every page a cut through solid things. (A drawing, not a donor's slide.)"},"slice.c.say":{"en":"And then you hold it up to the light. This is one page of the diary. It looks flat, but everything on it was solid once."},"slice.d":{"en":"tubes cut across"},"slice.d.say":{"en":"These were blood vessels. This is a follicle, with its egg. This pale one is a scar. And the little ones, scattered about, are macrophages, the cells that tidy up."},"slice.e":{"en":"<b>{0}</b> things marked by hand: {1} vessels, {2} macrophages, {3} corpora albicantia, {4} follicles."},"slice.e.say":{"en":"On pages like this one, people marked almost fifteen thousand things, by hand. Not to count them. To teach a computer to read."},"ch.readers":{"en":"Two readers"},"readers.h":{"en":"Two readers"},"readers.a":{"en":"Two ways to find the same things."},"readers.a.say":{"en":"In fact, there are two readers, and they could hardly be more different."},"readers.b":{"en":"First reader: small squares. <b>UNI2</b>, a large model trained on pictures of tissue, turns each square into a list of numbers."},"readers.b.say":{"en":"The first one cuts the page into little squares. Each square goes to a large model that has seen a great many pictures of tissue. It answers with a long list of numbers."},"readers.c":{"en":"A <b>random forest</b>: many small decision trees, one vote each. (Trees drawn as an illustration.)"},"readers.c.say":{"en":"And the numbers go into a forest. Every tree asks one small question after another. Left or right. Left or right. Then every tree has one vote, and the most votes win."},"readers.d":{"en":"Second reader: <b>SegFormer</b>, which colors every point of the page."},"readers.d.say":{"en":"The second reader doesn't want squares. It paints. It looks at the small things and at the wide view together, and fills in each thing, right up to its edge."},"readers.e":{"en":"first reader {0} · second reader {1}"},"readers.e.say":{"en":"And do they read well? Mostly, yes. Vessels, scars and follicles, they find most of them, and most of what they find is right. Only cysts, small sacs of fluid, are still hard. There, the paint and the marks made by hand hardly overlap."},"ch.years":{"en":"Fifty years"},"years.h":{"en":"Fifty years"},"years.a":{"en":"Drawn after the study's lines. At every age these are <b>different donors</b>, not one ovary followed over time."},"years.a.say":{"en":"Now let them read all the pages, and put them in order. You will see one ovary grow fifty years older. But remember, it is drawn from many people, different ones at every age."},"years.b":{"en":"<b>Follicles</b>: fewer with age, both readers agree. About {2}% of donors in their 60s have none left in their slice."},"years.b.say":{"en":"Watch the follicles. They get fewer, and fewer. And among the donors in their sixties, about eight in ten have none left in their slice."},"years.c":{"en":"<b>Scars</b> (corpora albicantia): more with age, both readers agree."},"years.c.say":{"en":"The white scars gather. The diary fills up."},"years.d":{"en":"<b>Blood vessels</b>: fewer with age, both readers agree."},"years.d.say":{"en":"And there are fewer blood vessels."},"years.e":{"en":"<b>Macrophages</b>: one reader sees no clear change, the other sees fewer."},"years.e.say":{"en":"On all of that, the two readers agree. Only on the macrophages they don't. One sees no clear change, the other sees fewer. So that question stays open."},"ch.next":{"en":"Side by side"},"next.h":{"en":"Side by side"},"next.a":{"en":"So far: how many. Next: <b>who is next to whom</b>."},"next.a.say":{"en":"So far, we have only counted. That's like counting the words in a diary."},"next.b":{"en":"A <b>neighbor network</b>: each thing joined to what lies close by. The study's next step, drawn here as an illustration."},"next.b.say":{"en":"But words mean something because of the words around them. So join everything to its neighbors, and the page becomes a network."},"next.c":{"en":"What surrounds the last follicles? What happens around a scar?"},"next.c.say":{"en":"Then we can ask new questions. What lies around the last follicles? What happens next to a scar?"},"next.d":{"en":"The ovary ages earlier than most organs."},"next.d.say":{"en":"The ovary grows old long before most of the body does. And it has written it all down. We are only just learning to read it."},"next.e":{"en":""},"next.e.say":{"en":"And once, in an ovary like this one, the egg that became you left one small white scar."},"slice.d.name":{"en":"Blood vessels"},"slice.d2.name":{"en":"Follicles"},"slice.d2":{"en":"an egg in a ring of cells"},"slice.d3.name":{"en":"Corpora albicantia"},"slice.d3":{"en":"the scars"},"slice.d4.name":{"en":"Macrophages"},"slice.d4":{"en":"cells that clear up"},"readers.e.cyst":{"en":"second reader {0}"},"readers.en":{"en":"Scores run from 0 to 1. The two are measured differently (F1 and IoU), so compare down, not across."},"next.credits":{"en":"{0} The living ovary: models drawn for this story, after the anatomy; no slide or picture of a donor is shown. Voice synthetic (Kokoro)."},"go":{"en":"Explore it yourself"},"lbl.egg":{"en":"the egg: one cell"},"lbl.ovary":{"en":"an ovary"},"lbl.follicles":{"en":"follicles"},"lbl.whites":{"en":"white scars"},"lbl.zona":{"en":"a clear shell"},"lbl.polar":{"en":"a polar body"},"lbl.corona":{"en":"cells that feed it"},"lbl.tube":{"en":"the tube"},"lbl.fringe":{"en":"its fringe"},"lbl.cortex":{"en":"the cortex"},"lbl.medulla":{"en":"the medulla"},"lbl.follicle":{"en":"a follicle"},"lbl.resting":{"en":"resting follicles"},"lbl.ripe":{"en":"the one that ripens"},"lbl.luteum":{"en":"corpus luteum"},"lbl.albicans":{"en":"corpus albicans: a scar"},"lbl.scars":{"en":"older scars"},"lbl.hill":{"en":"the egg on its hill"},"lbl.fluid":{"en":"fluid"},"lbl.wall":{"en":"the wall"},"lbl.opening":{"en":"the opening"},"lbl.clot":{"en":"a clot"},"lbl.wax":{"en":"ovary in wax"},"lbl.blade":{"en":"the blade"},"lbl.slice":{"en":"one slice"},"lbl.water":{"en":"warm water"},"lbl.vessel":{"en":"blood vessels"},"lbl.follicle.egg":{"en":"a follicle, with its egg"},"lbl.scar":{"en":"a scar"},"lbl.macro":{"en":"macrophages"},"lbl.cyst":{"en":"a cyst"},"lbl.square":{"en":"one square"},"lbl.numbers":{"en":"its numbers"},"lbl.tree":{"en":"a decision tree"},"lbl.votes":{"en":"one vote each"},"tab.years":{"en":"Fifty years"},"tab.month":{"en":"One month"},"tab.page":{"en":"The page"},"y.sub":{"en":"One ovary, drawn from many people. At every age these are different donors."},"y.age":{"en":"Age"},"y.store":{"en":"The store of resting follicles"},"y.birth":{"en":"At birth"},"y.puberty":{"en":"At puberty"},"y.menopause":{"en":"At menopause"},"y.full":{"en":"By age"},"y.store.birth":{"en":"About 1 to 2 million, all there will ever be."},"y.store.puberty":{"en":"About 300,000 to 400,000 are left."},"y.store.menopause":{"en":"About 1,000 are left, at about 51."},"y.store.note":{"en":"Shown on a grown ovary."},"y.view":{"en":"The ovary"},"y.open":{"en":"Cut open"},"y.closed":{"en":"Closed"},"y.tube":{"en":"With its tube"},"y.light":{"en":"Light one kind"},"y.none":{"en":"on the lines, none"},"y.count":{"en":"{0} · {1}"},"y.counts":{"en":"In a slice, at {0}: first reader · second reader"},"y.note":{"en":"Counts read off the study’s figures: approximate. The ovary is drawn to follow them, not to scale."},"m.sub":{"en":"One follicle, from its sleep to its scar."},"m.dial":{"en":"Its life"},"m.0":{"en":"resting"},"m.1":{"en":"growing"},"m.2":{"en":"ripe"},"m.3":{"en":"opening"},"m.4":{"en":"yellow"},"m.5":{"en":"white"},"m.0.about":{"en":"An egg in a single layer of flat cells. It may sleep like this for decades."},"m.1.about":{"en":"The cells multiply, fluid gathers. Most follicles die on the way."},"m.2.about":{"en":"About 2 centimeters across, full of fluid. The egg sits on a small hill of cells."},"m.3.about":{"en":"The wall thins and opens. The egg drifts out in its cloud of cells."},"m.4.about":{"en":"The corpus luteum: folded and yellow, it makes hormones for about two weeks."},"m.5.about":{"en":"The corpus albicans: a small white scar. Many fade slowly, some stay for years."},"m.in":{"en":"Go inside"},"m.egg":{"en":"The egg"},"m.whole":{"en":"The whole ovary"},"m.where":{"en":"Where to look"},"p.sub":{"en":"A drawn slice of ovary, as big as a window. Pick a kind for its numbers."},"p.view":{"en":"The page"},"p.stained":{"en":"Stained"},"p.solid":{"en":"Solid"},"p.squares":{"en":"Squares"},"p.paint":{"en":"Paint"},"p.net":{"en":"Neighbors"},"p.age":{"en":"Whose page"},"p.young":{"en":"Younger"},"p.old":{"en":"Older"},"p.kind":{"en":"Kinds"},"p.forest":{"en":"Into the forest"},"p.again":{"en":"Vote again"},"p.back":{"en":"Back to the page"},"p.marked":{"en":"Marked by hand"},"p.labels":{"en":"training marks"},"p.rf":{"en":"First reader"},"p.seg":{"en":"Second reader"},"p.f1":{"en":"F1 {0}"},"p.pr":{"en":"precision {0} · recall {1}"},"p.iou":{"en":"IoU {0}"},"p.iou.more":{"en":"overlap with the marks"},"p.trend":{"en":"With age"},"p.r":{"en":"r {0} · {1}"},"p.p":{"en":"p {0} · {1}"},"p.agree":{"en":"The two agree"},"p.agree.r":{"en":"r {0}"},"p.agree.p":{"en":"p {0}"},"p.f1.note":{"en":"The study prints 0.86; its precision and recall give {0}."},"p.note":{"en":"The page is a drawing, not a donor’s slide. The network is an illustration. r and p are the study’s."},"p.forest.sub":{"en":"Each tree asks one small question after another; each has one vote. The trees are an illustration."},"k.vessel":{"en":"Tubes that carry blood, here cut across: a wall round an opening."},"k.macrophage":{"en":"Immune cells that clear away debris."},"k.albicans":{"en":"Pale scars, each left by a corpus luteum. They gather over the years."},"k.follicle":{"en":"An egg in a ring of cells. The large ones hold fluid. No new ones are made."},"k.cyst":{"en":"Small sacs of fluid. Only the second reader looks for them, and they are hard."},"kn.vessel":{"en":"Blood vessels"},"kn.macrophage":{"en":"Macrophages"},"kn.albicans":{"en":"Corpora albicantia"},"kn.follicle":{"en":"Follicles"},"kn.cyst":{"en":"Cysts"},"scene.egg":{"en":"The egg"},"scene.egg.about":{"en":"One human egg in its cloud of cells."},"scene.organ":{"en":"The ovary"},"scene.organ.about":{"en":"An ovary, cut open, from 20 to 70."},"scene.room":{"en":"Inside"},"scene.room.about":{"en":"Inside a ripe follicle."},"scene.mark":{"en":"The scar"},"scene.mark.about":{"en":"What a follicle leaves behind."},"scene.people":{"en":"255 people"},"scene.people.about":{"en":"One light for each donor."},"scene.bench":{"en":"The bench"},"scene.bench.about":{"en":"Wax, blade, water and dye."},"scene.page":{"en":"The page"},"scene.page.about":{"en":"A stained slice, as big as a window."},"scene.grove":{"en":"The forest"},"scene.grove.about":{"en":"Decision trees, one vote each."}}};
const SET_ORDER=['organ','egg','room','mark','people','bench','page','grove','place'];
//#from e2_scene
//#use head GL
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
const LOOK={on:false,back:null,eye:new THREE.Vector3(),o:{t:0,ar:false,linear:false,eye:null,at:null}};
function lookStage(){
 if(LOOK.on)return;LOOK.on=true;LOOK.o.eye=LOOK.eye;LOOK.o.at=LENS.at;
 LOOK.back=FX.stage(GL.scene);FX.plain(LOOK.back.material,LOOK.back);LOOK.back.geometry.addEventListener('dispose',()=>{loadGone();LENS.dispose();MODELS.dispose();AWAY.dispose();});
}
const loadLook=(t,S)=>lookFrame(t,true,S,0);
function lookFrame(t,xr,S,dt){
 if(!LOOK.on)lookStage();
 GL.stars.visible=false;
 if(xr){LOOK.eye.copy(GL.rig.position);LENS.at.set(0,0,0);GL.world.localToWorld(LENS.at);}else{LOOK.eye.setFromMatrixPosition(GL.camera.matrixWorld);LENS.at.copy(_vt);for(const k in GL.sets){const g=GL.sets[k];if(g.focus&&g.group.visible)g.focus(LOOK.eye,LENS.at);}}
 LENS.aperture=0.25;if(!xr)for(const k in GL.sets){const g=GL.sets[k];if(g.stop&&g.group.visible)LENS.aperture*=1+(g.stop-1)*g.uA.value;}
 LOOK.o.t=t;LOOK.o.back=xr?1:narrowK();LOOK.o.ar=!!xr&&!XR.clear;LOOK.o.linear=!xr&&LENS.step>0;
 FX.mix(GL.sets,APP.mode==='story'&&storyT(APP.t)<3?0:1);FX.frame(LOOK.o);
 const P=GL.sets.place;P.group.visible=true;LOOK.S=S;P.follow(S,APP.mode==='story'?'':X.scene,dt,LOOK.o.ar,xr||!!GL.seat,GL.sets);
}
const NAMES={k:'',at:'',els:null,w:null};
const CARD={on:false,ch:null,n:-1,w:0,h:0,s:'',t:0};
const FILES=['shaders','organ','organskin','organplace','room','egg','mark','people','bench','page','grove','place'];
{const go=xrStart;xrStart=mode=>(LOAD.done?go(mode):undefined);}
//#from e3_story
//#use head
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
const NARROW={egg:{default:1.1,small:1.1,far:1.3},organ:{default:1.5,whole:1.35,face:1.6,closed:1.5,fringe:1.2},room:{default:1.1,in:1.1},mark:{diary:1.3},people:{default:1.4,ring:1.4,diary:1.3},bench:{default:1.5,up:1.6,cut:1.2,water:1.2,dye:1.2},page:{default:1.6,side:1.4,both:1.9,one:1.4,near:1.3},grove:{first:1.4,square:1.25,default:1.25,way:1.2,end:1.35}};
FIT.grove={default:[0,0,0,.26,0,0],way:[0,0,0,.14,0,0],end:[0,0,0,.06,0,0]};
const OD=OVARY_DATA,D3=OVARY3D_DATA,KD=Object.fromEntries(OD.kinds.map(k=>[k.key,k])),FACTS=D3.facts;
const sc2=v=>(+v).toFixed(2),rT=OVARY_TREND.rText,pT=OVARY_TREND.pText;
const creditText=()=>{const S=OD.source;return`Poster: "${S.title}" by ${listOf(S.authors.map(a=>`${a.name} (${a.aff.join(', ')})`))}. ${S.affiliations.map((x,i)=>`(${i+1}) ${x}`).join('; ')}. Supported by ${listOf(S.support)}. Data: ${S.data}.`;};
const LINE_V=(()=>{
 const F=FACTS,r=k=>[rT(KD[k].trend.rf.r),rT(KD[k].trend.seg.r)],m=D3.KEYS.map(k=>num(KD[k].annotated));
 return{'people.h':[F.donors],'people.a':[F.donors,F.age0,F.age1],'people.c':[F.age0,F.age1,F.over40,F.donors],'slice.e':[num(F.marked),...m],'years.b':[...r('follicle'),F.none60],'years.c':r('albicans'),'years.d':r('vessel'),'years.e':r('macrophage')};
})();
const said=k=>` data-line="${k}" data-say="${TEXT.strings[k+'.say']?esc(T(k+'.say')):''}"`,line=(k,tag='p',cls='')=>`<${tag}${cls?` class="${cls}"`:''}${said(k)}>${T(k,...(LINE_V[k]||[]))}</${tag}>`;
const points=l=>`<ul class="steps">${l.map(([k,q,txt])=>`<li${said(k)} data-col="${D3.col[q]}" style="border-left-color:${swCol(D3.col[q])}"><b style="color:${inkCol(D3.col[q])}">${T('kn.'+q)}</b>${txt}</li>`).join('')}</ul>`;
const OWN_LINE={
 'slice.d':()=>points([['slice.d','vessel'],['slice.d2','follicle'],['slice.d3','albicans'],['slice.d4','macrophage']].map(([k,q])=>[k,q,T(k)])),
 'readers.e':()=>points([['readers.e','vessel'],['readers.e2','albicans'],['readers.e3','follicle'],['readers.e4','macrophage']].map(([k,q])=>[k,q,T('readers.e',sc2(KD[q].rf.f1),sc2(KD[q].iou))]).concat([['readers.e5','cyst',T('readers.e.cyst',sc2(KD.cyst.iou))]]))+`<p class="note" data-line="readers.en" data-say="">${T('readers.en')}</p>`,
 'next.e':()=>`<p${said('next.e')}>&#8203;<button id="btnGoExplore" class="btn primary">${T('go')}</button></p><p class="credits" data-line="next.credits" data-say="">${T('next.credits',creditText())}</p>`,
};
const PART=/^(slice\.d\d|readers\.e[\dn]|next\.credits)$/;
function storyHTML(){
 const out={};
 for(const c of TIMELINE.chapters){
 const k=c.key,ls=TIMELINE.ev.filter(e=>e.what==='line'&&e.line.startsWith(k+'.')&&e.line!==k+'.h'&&!PART.test(e.line)).map(e=>e.line);
 out[k]=line(k+'.h',k==='egg'?'h1':'h2')+ls.map(l=>(OWN_LINE[l]?OWN_LINE[l]():line(l,'p',l==='egg.a'?'lede':''))).join('');
 }
 return out;
}
function storyVals(){return{};}
function buildStory(){
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
const SCENES=[
 ['organ',T('scene.organ'),T('scene.organ.about')],
 ['egg',T('scene.egg'),T('scene.egg.about')],
 ['room',T('scene.room'),T('scene.room.about')],
 ['mark',T('scene.mark'),T('scene.mark.about')],
 ['page',T('scene.page'),T('scene.page.about')],
 ['grove',T('scene.grove'),T('scene.grove.about')],
];
const TABS=[['years',T('tab.years')],['month',T('tab.month')],['page',T('tab.page')]];
const KINDS5=[...D3.KEYS,'cyst'],STORES=['birth','puberty','menopause'];
const XDEF={
 age:{first:20,kind:'int',num:{label:T('y.age'),min:D3.facts.age0,max:D3.facts.age1,step:1,col:'#f0b44c'},set:(v,ui)=>{X.age=v;if(ui){X.store='';if(X.scene!=='organ')openScene('organ');}renderAll();}},
 store:{first:'',kind:'str',ok:s=>s===''||STORES.includes(s),set:s=>{X.store=s;renderAll();}},
 kind:{first:'',kind:'str',ok:s=>s===''||KINDS5.includes(s),set:s=>{X.kind=s;renderAll();}},
 stage:{first:0,kind:'num',num:{label:T('m.dial'),min:0,max:5,step:.05,col:'#f0b44c',text:v=>T('m.'+Math.round(v))},set:(v,ui)=>{X.stage=v;if(ui){X.look='';monthScene(true);}renderAll();}},
 look:{first:'',kind:'str',ok:s=>['','in','egg','whole'].includes(s),set:s=>{X.look=s;renderAll();}},
};
const COLLAB_V=1;
const kindChips=ks=>ks.map(k=>({id:'kind:'+k,label:T('kn.'+k),on:X.kind===k,col:D3.col[k],act:()=>pickKind(X.kind===k?'':k)}));
const PANES={
 years:()=>[
 {sub:T('y.sub')},{field:'age'},
 {head:T('y.store'),chips:()=>STORES.map(s=>({id:'store:'+s,label:T('y.'+s),on:X.store===s,act:()=>pickStore(X.store===s?'':s)}))},
 ...(X.store?[{sub:`${T('y.store.'+X.store)} ${T('y.store.note')}`,lines:3}]:[]),
 {ctl:['organ','view'],head:T('y.view')},
 {head:T('y.light'),chips:()=>kindChips(D3.KEYS)},
 ...(X.store?[]:[{head:T('y.counts',X.age),stats:()=>D3.KEYS.map(k=>[T('kn.'+k),T('y.count',D3.count(k,'rf',X.age),D3.count(k,'seg',X.age)),''])}]),
 {note:T('y.note'),room:40,lines:3},
 ],
 month:()=>[
 {sub:T('m.sub')},{field:'stage'},
 {chips:()=>[0,1,2,3,4,5].map(i=>({id:'stage:'+i,label:T('m.'+i),on:Math.round(X.stage)===i,act:()=>{xSet('stage',i,true);sfxAct('step',X.scene,null);}}))},
 {sub:T(`m.${Math.round(X.stage)}.about`),lines:3},
 {head:T('m.where'),chips:()=>[['in','m.in'],['egg','m.egg'],['whole','m.whole']].map(([k,w])=>({id:'look:'+k,label:T(w),on:X.look===k,act:()=>lookFrom(X.look===k?'':k)}))},
 ],
 page:()=>{
 if(X.scene==='grove')return[{sub:T('p.forest.sub'),lines:4},{chips:()=>[{id:'again',label:T('p.again'),act:()=>{voteT=performance.now();voteWas=voteK;voteK=(voteK+1)%4;sfxAct('ping','grove','square');}},{id:'back',label:T('p.back'),act:()=>openScene('page')}]}];
 const k=X.kind&&KD[X.kind],rows=[{sub:T('p.sub'),lines:3},{ctl:['page','view'],head:T('p.view')},...(ctlShown('page',ctlOf('page','age'))?[{ctl:['page','age'],head:T('p.age')}]:[]),{head:T('p.kind'),chips:()=>kindChips(KINDS5)}];
 if(k)rows.push({title:T('kn.'+k.key),col:D3.col[k.key]},{sub:T('k.'+k.key),lines:3},{stats:()=>kindStats(k)});
 const f=k&&OD.checks.f1[k.key];if(f&&f.printed!==f.computed)rows.push({note:T('p.f1.note',sc2(f.printed),sc2(f.computed)),room:30,lines:2});
 rows.push({chips:()=>[{id:'forest',label:T('p.forest'),act:()=>{voteT=performance.now();voteWas=voteK;openScene('grove');}}]},{note:T('p.note'),room:40,lines:3});return rows;
 },
};
function kindStats(k){
 const o=[];if(k.annotated)o.push([T('p.marked'),num(k.annotated),T('p.labels')]);
 if(k.rf)o.push([T('p.rf'),T('p.f1',sc2(k.rf.f1)),T('p.pr',sc2(k.rf.precision),sc2(k.rf.recall))]);
 o.push([T('p.seg'),T('p.iou',sc2(k.iou)),T('p.iou.more')]);
 if(k.trend)o.push([T('p.trend'),T('p.r',rT(k.trend.rf.r),rT(k.trend.seg.r)),T('p.p',pT(k.trend.rf.p),pT(k.trend.seg.p))]);
 if(k.compare)o.push([T('p.agree'),T('p.agree.r',rT(k.compare.r)),T('p.agree.p',pT(k.compare.p))]);
 return o;
}
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 pushState setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
//#use pickWith pickPos pickText choosePick
//#use _rc pickAt bindCanvas
//#use statsHtml
const STEP=new Set(['page_kind','grove_kind']);
let voteT=0,voteK=3,voteWas=3;
function exploreMore(tg){
 swapStep(tg);const k=X.scene,st=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);},g=X.stage;
 if(k==='organ'&&X.tab==='years'){
 const s=X.store;tg.organ_age=X.age;tg.organ_store=s?D3.store[s]:D3.store.puberty;tg.organ_tags=s||ctlValue('organ',ctlOf('organ','view'))!=='open'?0:1;if(s)tg.organ_open=1;
 if(X.kind&&X.kind!=='cyst')tg['organ_kind_'+X.kind]=1;
 }else if(k==='organ'){tg.organ_age=25;tg.organ_open=X.look==='whole'?0:1;tg.organ_tube=X.look==='whole'?1:0;tg.organ_ripe=g<=2?g/2:Math.max(0,1-(g-2));}
 else if(k==='room'){tg.room_thin=st(2.2,2.7,g);tg.room_tear=st(2.6,3,g);tg.room_out=.8*st(2.6,3.3,g);const v=viewNow('room');if(v!==roomV){roomV=v;if(!SWAP.on)flyTo(view('room',v));}}
 else if(k==='mark'){tg.mark_gold=st(3.5,4,g);tg.mark_white=st(4.1,5,g);tg.mark_diary=st(4.6,5,g);}
 else if(k==='page'&&X.kind){tg.page_kind=KINDS5.indexOf(X.kind);if(!tg.page_paint&&!tg.page_net&&!tg.page_solid)tg.page_rings=1;}
 else if(k==='grove'){const t=(performance.now()-voteT)/1000;const u=t-.9;tg.grove_kind=u<0?voteWas:voteK;tg.grove_in=clamp(u/2.4,0,1);tg.grove_beads=smooth(clamp((u-1.6)/4.2,0,1));tg.grove_path=4*clamp((u-4.4)/4.8,0,1);tg.grove_climb=clamp((u-9.2)/1.9,0,1);tg.grove_vote=clamp((u-10.7)/2.8,0,1);}
}
const SWAP={on:false,a:SET_ORDER.map(k=>[k,k+'_a'])};
function openScene(k,fly=true){
 if(!GL.sets[k]||!SCENES.some(s=>s[0]===k))return;
 const same=X.scene===k;X.scene=k;X.t0=performance.now();if(fly&&!same){SWAP.on=true;sfxAct('whoosh',k,null,{dur:.8});}renderAll();
}
let roomV='';
const viewNow=k=>(k==='room'?(X.stage>2.6?'tear':'default'):k==='grove'?'square':k==='egg'?'all':k==='organ'&&X.tab==='month'&&X.look==='whole'?'whole':k==='organ'&&X.tab==='month'?'default':k==='mark'?'all':viewCam(k)||'default');
function swapStep(tg){
 let busy=false;for(let i=0;i<SWAP.a.length;i++){const[k,a]=SWAP.a[i];if(k===X.scene||!(XS[a]>0))continue;if(XS[a]<.06)XS[a]=0;else busy=true;}
 if(busy){tg[X.scene+'_a']=0;return;}if(!SWAP.on)return;
 const vn=viewNow(X.scene),v=view(X.scene,vn),f=fitShift(X.scene,vn);SWAP.on=false;const near=X.scene==='grove'? .3:1;
 orbit.cur=[v[0]-7*near,v[1],v[2]*(1+.13*near),v[3],v[4],v[5]];flyTo(v,2.2);for(let i=0;i<3;i++)EXV[7+i]=f[i];GL.nf=narrowOf(X.scene,vn);
}
const CAM_VIEW={organ:{open:'default',closed:'closed',whole:'whole'}};
function pickKind(k){X.kind=k;sfxAct(k?'pick':'step',X.scene,null);renderAll();}
function pickStore(s){X.store=s;if(s)X.age=s==='menopause'?51:D3.facts.age0;if(X.scene!=='organ')openScene('organ');sfxAct('step','organ',null);renderAll();}
function monthScene(fly){const g=X.stage,k=X.look==='egg'?'egg':X.look==='in'?'room':X.look==='whole'?'organ':g<2.15?'organ':g<3.45?'room':'mark';if(X.scene!==k)openScene(k,fly);}
function lookFrom(k){X.look=k;if(k==='in'&&(X.stage<2||X.stage>3))X.stage=2;if(k==='whole'&&X.stage>2)X.stage=2;const was=X.scene;monthScene(true);if(was===X.scene){flyTo(view(X.scene,viewNow(X.scene)));sfxAct('step',X.scene,null);}renderAll();}
function tabPicked(k){if(k==='years')openScene('organ');else if(k==='month')monthScene(true);else openScene('page');}
function exploreFrom(){
 const a=k=>XS[k+'_a']||0,on=SET_ORDER.reduce((b,k)=>(a(k)>a(b)?k:b),X.scene),has=SCENES.some(s=>s[0]===on);
 X.store='';X.kind='';X.look='';let tab='years',fly=!has;
 if(on==='organ'){X.age=clamp(GL.sets.organ.api().age(),D3.facts.age0,D3.facts.age1);if(XS.organ_ripe>.05){tab='month';X.stage=Math.round(40*XS.organ_ripe)/20;if(XS.organ_open<.5)X.look='whole';}}
 else if(on==='egg'){tab='month';X.stage=2;X.look='egg';}
 else if(on==='room'){tab='month';X.stage=XS.room_tear>.3?3:2;}
 else if(on==='mark'){tab='month';X.stage=XS.mark_white>.4||XS.mark_diary>.4?5:4;flyTo(view('mark','all'),2.6);}
 else if(on==='page'||on==='grove'||on==='bench')tab='page';
 roomV=viewNow('room');showTab(tab);if(fly){X.scene=on;tabPicked(tab);}renderAll();
}
const SWAY={grove:.35,page:.5,room:.5};
function exploreStep(dt,now){
 const tg=exploreTargets(now),k=1-Math.exp(-dt*3.5);
 if(!DEFK.length)for(const n in DEF)DEFK.push(n);
 for(let i=0;i<DEFK.length;i++){const n=DEFK[i];XS[n]=STEP.has(n)?tg[n]:LOG.has(n)?logMix(XS[n],tg[n],k):Math.abs(tg[n]-XS[n])<1e-6?tg[n]:XS[n]+(tg[n]-XS[n])*k;}
 if(X.turn==='on'&&!orbit.to&&!orbit.held&&!GL.still&&!HOST.room.placing()){X.sway=(X.sway||0)+dt;orbit.cur[0]+=dt*6*(SWAY[X.scene]||1)*Math.cos(X.sway*0.25);}
 return XS;
}
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSign dropSprite hideLabelXR placeLabelXR xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
const{at:XR_AT,big:XR_BIG,most:XR_MOST}=OVARY3D_DATA.place.xr,OV_HOME=[0,0,0,0,0];
function ovHome(only){
 const H=OV_HOME,L=GL.sets.egg&&GL.sets.egg.group.visible&&GL.sets.egg.xr;let w=0;H.fill(0);
 for(const k of SET_ORDER){const S=GL.sets[k];if(!S||S.back||(only?k!==only:!S.group.visible))continue;const a=S.uA.value+1e-4,x=L&&L.last&&k==='organ'?L:S.xr,p=(x&&x.at)||XR_AT;w+=a;H[0]+=a*p[0];H[1]+=a*p[1];H[2]+=a*p[2];H[3]+=a*((x&&x.big)||XR_BIG);H[4]+=a*((x&&x.most)||XR_MOST);}
 if(w)for(let i=0;i<5;i++)H[i]/=w;else{H[0]=XR_AT[0];H[1]=XR_AT[1];H[2]=XR_AT[2];H[3]=XR_BIG;H[4]=XR_MOST;}
 return H;
}
function xrLabelH(sp){return 0.021*Math.max(1,sp.position.distanceTo(XR.camLocal)*XR.R)/XR.R;}
function labelSprite(L){
 if(L.sprite)return L.sprite;
 const t=labelTex(L),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t.tex,transparent:true,depthTest:false,depthWrite:false}));
 sp.renderOrder=t.tip?49.5:49;sp.userData.aspect=t.aspect;sp.center.set(-0.35/t.aspect,0.5);GL.world.add(compileLate(sp));
 return(L.sprite=sp);
}
const xrSize=d=>Math.pow(Math.pow(OV_HOME[3]*XR.baseR*clamp(Math.pow(3.6/d,0.85),0.12,10),-6)+Math.pow(OV_HOME[4],-6),-1/6);
const XR_APART=['organ page','page organ','page people','people organ'],XAP={wp:null,list:[],k:'',was:'',C:new THREE.Matrix4(),W:new THREE.Matrix4(),V:new THREE.Matrix4()};
function xrPair(t){
 if(XAP.wp!==ST.wp){
 XAP.wp=ST.wp;XAP.list=[];const of=w=>{let k='';for(const y of ST.yaw)if(y.t0<=w[0]+1e-6)k=y.k;return k;};
 for(let i=1;i<ST.wp.length;i++){const a=ST.wp[i-1],b=ST.wp[i],k=[of(a),of(b)];if(XR_APART.includes(k.join(' ')))XAP.list.push({t0:a[0]-(k.includes('people')?4:0),t:a[0],b:b[0],t1:b[0]+1,k,v:[a.slice(1,7),b.slice(1,7)]});}
 }
 for(const p of XAP.list)if(t>=p.t0&&t<=p.t1)return p;return null;
}
function xrApart(on){
 const k=on?XAP.k:'';if(XAP.was&&XAP.was!==k){GL.sets[XAP.was].group.matrixAutoUpdate=true;XAP.was='';}
 if(k){const g=GL.sets[k].group;g.updateMatrix();g.matrix.premultiply(XAP.C);g.matrixAutoUpdate=false;g.matrixWorldNeedsUpdate=true;XAP.was=k;}
}
function xrAlone(k,v,M){
 const S=GL.sets[k],x=S.xr,W=GL.world;xrPlaceOne(v,k);XR.inW=x&&x.seat?1:0;if(XR.inW){XR_IN=x.unit;xrStandIn(S.cam[x.seat]);}
 return M.compose(W.position,W.quaternion,W.scale);
}
function xrPlaceLife(v){
 const P=APP.mode==='story'?xrPair(storyT(APP.t)):null;XAP.k='';
 if(P&&GL.sets[P.k[0]]&&GL.sets[P.k[1]]){
 const i=GL.sets[P.k[1]].uA.value>GL.sets[P.k[0]].uA.value?1:0,t=storyT(APP.t),w=[t<P.t?v:P.v[0],t>P.b?v:P.v[1]];xrAlone(P.k[1-i],w[1-i],XAP.C);XAP.C.premultiply(XAP.V.copy(xrAlone(P.k[i],w[i],XAP.W)).invert());XAP.k=P.k[1-i];
 if(P.k[0]==='people'){const e=(i?XAP.V.copy(XAP.C).invert():XAP.C).elements;GL.sets.people.api().to(e[12],e[13],e[14],Math.hypot(e[0],e[1],e[2]));}
 return true;
 }
 xrPlaceOne(v);const vi=xrStand();if(vi)xrStandIn(vi);
 return true;
}
function xrPlaceOne(v,only){
 const H=ovHome(only),d=Math.max(v[2],0.05),gx=H[0]+XR.globeOff.x,gy=H[1]+XR.globeOff.y,gz=H[2]+XR.globeOff.z;
 _xq.setFromAxisAngle(_xX,clamp(v[1],-85,85)*D2R).multiply(_xq2.setFromAxisAngle(_xY,-v[0]*D2R));
 XR.hitR=1.15*d/3.6;XR.target.set(v[3],v[4],v[5]);XR.globeBase.set(H[0],H[1],H[2]);
 xrFace(_xq2,gx,gy,gz);GL.world.quaternion.copy(_xq2).multiply(_xq);
 XR.R=xrSize(d)*XR.size;GL.world.scale.setScalar(XR.R);
 _xb.copy(XR.target).applyQuaternion(GL.world.quaternion).multiplyScalar(XR.R);GL.world.position.set(gx-_xb.x,gy-_xb.y,gz-_xb.z);
}
//#use xrStandIn
let XR_IN=1.6;
function xrStand(){
 let best=null,a=0,all=0;for(const k of SET_ORDER){const S=GL.sets[k];if(!S||S.back||!S.group.visible)continue;const x=S.uA.value;all+=x;if(S.xr&&S.xr.seat&&x>a){a=x;best=S;}}
 const w=best?Math.max(a/Math.max(all,.01),a*(best.xr.over||0)):0;XR.inW=w*w*(3-2*w)*(best&&best.xr.in!==undefined?best.xr.in:1);if(!(XR.inW>.001))return null;XR_IN=best.xr.unit;return best.cam[best.xr.seat];
}
function xrPanelLow(){
 const H=XR.panelHome;if(!H)return;H.p.set(-0.74,-0.27,-0.87);H.yaw=Math.atan2(0.74,0.87);
 XR.panelGroup.position.copy(H.p);XR.panelGroup.rotation.y=H.yaw;XR.panelGroup.scale.setScalar(0.86);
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
//#use STY storyOpacity FADEB drawStoryEl
//#use drawExplorePane
//#use drawTabPane drawPane flow head~2 vSlider stats
//#use sigFoot drawFoot drawFootX
//#use numRow
function partsOf(it){
 if(it.parts)return it.parts;const G=it.parts=[];let g=null;
 for(const c of[...it.sec.children].slice(1)){const els=it.els.filter(e=>c===e.el||c.contains(e.el)),l=els[0]&&els[0].el.dataset.line;if(!g||!l||!PART.test(l))G.push(g={kids:[],els:[],gone:false,h:null});g.kids.push(c);g.els.push(...els);}
 G.forEach((q,i)=>{const n=G[i+1],at=n&&Math.min(...n.els.map(e=>e.at));if(n&&isFinite(at))for(const e of q.els)e.out=Math.min(e.out,at-0.4);});
 return G;
}
let PARTS_AT='';
function drawStoryPane(ctx,P,x,y,W){
 const it=ST.items.find(i=>i.ch===curCh)||ST.items[0],G=partsOf(it),key=it.ch.key+LANG+XR.fontOK,n=P.regions.length;P.fb=[];
 {const b=FADEB={y0:y,y1:y,d:[]};y=drawStoryEl(ctx,P,it.sec.children[0],x,y,W,1);b.y1=y;P.fb.push(b);}
 if(PARTS_AT!==key){FADEB=null;for(const g of G)g.h=g.kids.reduce((q,el)=>{q.push(drawStoryEl(ctx,P,el,x,q[q.length-1],W,0));return q;},[y]);P.regions.length=n;PARTS_AT=key;}
 for(const g of G){const b=FADEB={y0:g.h[0],y1:g.h[g.h.length-1],d:[]},on=g.els.reduce((m,e)=>Math.max(m,storyOpacity(e.el)),0);FADEB=null;if(on>0||!g.els.length)g.kids.forEach((el,i)=>drawStoryEl(ctx,P,el,x,g.h[i],W,1));P.fb.push(b);}
 ctx.globalAlpha=1;
}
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
//#use frameLife pageIdle LOAD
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
 if(xr)xrPlace(v,dt);else{applyCamera(v);keepCamera(S,ts);}
 updateStoryDOM(ts);cardFit(ST.items.find(x=>x.ch===curCh),ts);
 updateTimeline(APP.t,APP.playing);if(!xr)namesFit();
 }else{
 if(CARD.on)cardFit();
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
 xrApart(xr);
 if(NEXT.length){const fs=NEXT.splice(0);if(APP.mode==='explore')for(const f of fs)f();}
 if(xr)xrUpdate(S);
 lookFrame(tSet,xr,S,dt);
 if(xr||!LENS.draw(GL.renderer,GL.scene,GL.camera,tSet,dt))GL.renderer.render(GL.scene,GL.camera);
 if(!xr){
 GL.world.updateMatrixWorld(true);
 if(APP.mode==='story')placeLabels(LBL.storyAll,L=>(L.kind==='story'?fadeVal(ts,L.tIn,L.tOut,0.5)*(S[L.set+'_a']>0.5?1:0):setLabelAlpha(L,S)));
 else placeLabels(LBL.exploreAll(),L=>(L.kind==='set'?setLabelAlpha(L,S):1));
 }
 window.__frames=(window.__frames||0)+1;
}
function pageCss(){return`
#top, #panel, #bar, #tip { --panel: rgba(9, 14, 24, 0.7); --panel-solid: #0c1420; --ink: #e8eef7; --muted: #a4b3c7; --faint: #76869c; --line: rgba(160, 178, 202, 0.2); --chip: rgba(160, 178, 202, 0.12);
  --cyan: #46d9ff; --magenta: #ff5ad9; --violet: #b3a4ff; --teal: #38e6c7; --amber: #ffb43b; --red: #ff6a5b; --green: #3ee08f; --focus: #46d9ff; color: var(--ink); color-scheme: dark; }
#panel { backdrop-filter: blur(22px) saturate(1.15); -webkit-backdrop-filter: blur(22px) saturate(1.15); }
#panel, #top .btn, #play { box-shadow: inset 0 0 0 1px rgba(160, 178, 202, 0.1); }
#top .btn, #play { border-color: transparent; }
#story p { text-wrap: pretty; } #story h2 { text-wrap: balance; }
@media (min-width: 900px) {
  body:not(.focus) #panel { width: clamp(330px, 29vw, 412px); padding: 20px 22px 20px; font-size: 15.5px; line-height: 1.5; }
  body:not(.focus):not(.arr-ed) #panel { bottom: auto; max-height: calc(100dvh - 150px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px)); }
  body:not(.focus):not(.exploring) #panel { transition: height 0.55s cubic-bezier(0.3, 0, 0.2, 1), opacity 0.6s; }
  body:not(.focus) #panel[data-card] { overflow: hidden; overflow: clip; }   /* (clip: nothing can scroll it; hidden for an old browser) */
  body:not(.focus) #panel[data-card] #story { scrollbar-width: none; } body:not(.focus) #panel[data-card="low"] #story { overflow-y: auto; -webkit-mask-image: linear-gradient(to bottom, transparent, #000 22px); mask-image: linear-gradient(to bottom, transparent, #000 22px); }
  body:not(.focus) #panel[data-card] #slides { position: absolute; left: 22px; right: 22px; bottom: 14px; margin: 0; padding: 0; border: 0; }
  #story h1 { font-size: 40px; margin: 4px 0 12px; } #story h2 { font-size: 28px; margin: 0 0 12px; } #story .lede { font-size: 18px; margin-bottom: 14px; }
  #story .credits { font-size: 12px; margin: 0; }
  #btnSlides { background: none; border-color: transparent; padding: 4px 0; opacity: 0.8; } #btnSlides:hover, #btnSlides:focus-visible { opacity: 1; color: var(--ink); }
}
@media (min-width: 900px) and (max-height: 730px) {
  body:not(.focus) #panel { padding: 15px 18px 14px; font-size: 14px; line-height: 1.42; }
  body:not(.focus) #panel[data-card] #slides { left: 18px; right: 18px; bottom: 8px; }
  #story h1 { font-size: 34px; } #story h2 { font-size: 24px; margin-bottom: 8px; } #story .lede { font-size: 16px; } #story p { margin-bottom: 9px; }
}
@media (prefers-reduced-motion: reduce) { #panel { transition: none !important; } }
#track .name { transform: none; transition: opacity 0.25s; }
`;}
function pageLook(){
 const el=document.createElement('div'),css=document.createElement('style');css.textContent=pageCss();
 el.style.cssText='position: absolute; inset: 0; background: linear-gradient(to top, rgba(3, 3, 9, 0.86), rgba(3, 3, 9, 0.70) 44px, rgba(3, 3, 9, 0.28) 92px, rgba(3, 3, 9, 0) 150px), linear-gradient(to bottom, rgba(3, 3, 9, 0.6), rgba(3, 3, 9, 0.32) 40px, rgba(3, 3, 9, 0) 90px)';
 $('#labels').prepend(css,el);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{NAMES.at='';CARD.n=-1;PAGE.wake=1;});
}
function namesFit(){
 const tr=$('#track'),W=tr.clientWidth,cur=(CH.find(c=>APP.t>=c.na&&APP.t<c.nb)||CH[CH.length-1]).key;
 if(cur===NAMES.k&&NAMES.at===W+LANG&&NAMES.els&&NAMES.els[0].isConnected)return;
 if(!W)return;
 if(NAMES.at!==W+LANG||!NAMES.els||!NAMES.els[0].isConnected){NAMES.els=[...tr.querySelectorAll('.name')];NAMES.w=NAMES.els.map(e=>e.offsetWidth*1.06+2);}
 NAMES.k=cur;NAMES.at=W+LANG;
 const E=NAMES.els,w=NAMES.w,x=E.map(e=>parseFloat(e.style.left)/100*W),at=x.map(v=>v+4),on=E.map(()=>true),gap=9;
 for(let i=E.length-1,end=W;i>=0;i--){at[i]=Math.max(x[i]-w[i]*0.72,Math.min(at[i],end-w[i]));end=at[i]-gap;}
 const now=E.findIndex(e=>e.dataset.k===cur);
 for(let i=0,end=-1e9;i<E.length;i++){on[i]=i===now||(at[i]>=end-1&&!(now>i&&at[i]+w[i]+gap>at[now]+1));if(on[i])end=at[i]+w[i]+gap;}
 E.forEach((e,i)=>{e.style.transform=`translateX(${(at[i]-x[i]).toFixed(1)}px)`;e.style.opacity=on[i]?'':0;});
}
function cardFit(it,t){
 if(it&&APP.mode==='story')for(const g of partsOf(it)){let gone=g.els.length>0;for(const e of g.els)if(e.o>0||t<e.out)gone=false;if(gone!==g.gone){g.gone=gone;for(const k of g.kids)k.style.display=gone?'none':'';CARD.n=-1;}}
 const p=$('#panel'),on=APP.mode==='story'&&GL.wide&&!GL.bare&&!document.body.classList.contains('arr-ed'),C=CARD;
 if(!on){if(C.on){C.on=false;C.n=-1;delete p.dataset.card;p.style.height=p.style.opacity=$('#story').style.height='';}return;}
 const leap=Math.abs(t-C.t)>0.6;C.t=t;
 const due=e=>e.o>0||(t>e.at-0.5&&t<e.at);
 let n=0;
 for(const e of it.els)if(due(e))n++;
 const row=$('#slides'),s=(row&&row.dataset.s)||'',w=window.innerWidth,h=window.innerHeight;
 if(C.on&&C.ch===it&&C.n===n&&C.w===w&&C.h===h&&C.s===s)return;
 const first=!C.on||leap;Object.assign(C,{on:true,ch:it,n,w,h,s});
 p.dataset.card='';
 const cs=getComputedStyle(p),most=parseFloat(cs.maxHeight)||1e9,foot=parseFloat(cs.paddingBottom)+(row&&!row.hidden?row.offsetHeight+10:0),end=el=>{const b=el.closest('ul')||el;return b.offsetTop+b.offsetHeight;};
 let to=0;
 for(const e of it.els)if(due(e))to=Math.max(to,end(e.el));
 const box=$('#story'),over=Math.max(0,Math.ceil(to+foot-most));p.dataset.card=over?'low':'';box.style.height=over?Math.floor(most-foot-parseFloat(cs.paddingTop))+'px':'';
 if(over)box.scrollTo({top:over,behavior:first?'instant':'smooth'});else box.scrollTop=0;
 if(first)p.style.transition='none';
 if(to)p.style.height=Math.round(Math.min(to+foot,most))+'px';
 p.style.opacity=to?1:0;
 if(first){void p.offsetHeight;p.style.transition='';}
}
function applyTheme(){
 if(!GL.renderer)return;
 if(XR.on&&!XR.clear)GL.renderer.setClearColor(0x000000,0);else GL.renderer.setClearColor(0x030309,1);
}
function init(){
 const S=LOAD.steps,n=SET_ORDER.length,light='Setting up the light';
 S.push(['Setting up the scene',function*(){MODELS.get('shaders');yield;buildScene($('#gl'));yield LOAD_REST;for(const f of FILES){MODELS.get(f);yield;}},true],
 ['Setting up the scene',function*(){while(!MODELS.done('shaders'))yield LOAD_WAIT;yield*askTexts();},true,2],
 [light,function*(){while(!FX.prep(loadPaced()?3:12))yield LOAD_WAIT;},true,4],[light,function*(){lookStage();yield*loadSend(LOOK.back);},true,1,true]);
 SET_ORDER.forEach((k,i)=>{const l=`Building the scenes: ${i+1} of ${n}`;S.push([l,function*(){if(SETS[k].prep)while(!SETS[k].prep(loadPaced()?3:12))yield LOAD_WAIT;},true,2],[l,()=>loadSet(k),true,6],[l,()=>loadSend(GL.sets[k].group),true,3,true]);});
 S.push(['Putting the scenes together',sceneJoin,true],
 ['Setting up the camera',()=>(HOST.session?false:LENS.warm(GL.renderer)===true),true],
 ['Writing the story',()=>{resize();window.addEventListener('resize',resize);buildDefaults();Object.assign(XS,DEF);for(const k of SET_ORDER)GL.sets[k].setAlpha(0);}],
 ['Writing the story',()=>{buildStory();}],['Writing the story',()=>{buildSetLabels();}],
 ['Writing the story',()=>{buildTimeline();arrLoad();}],
 ['Setting up explore mode',()=>{buildExplore();bindCanvas();const go=APP.enterExplore;APP.enterExplore=function(){const was=this.mode;go.call(this);if(was!=='explore')exploreFrom();};}],
 ['Sampling the scene for the headset',()=>typeof xrLoadPrep==='function'&&xrLoadPrep()],
 ['Making the headset panels',()=>{audioInit();xrSetup();xrPanelLow();btnHold();}],
 ['Making the headset panels',()=>{const r=GL.renderer,go=r.compile;r.compile=()=>{};try{xrWarm();}finally{r.compile=go;}}],
 ['Making the headset panels',()=>loadSend(loadKinds()),true,1,true],
 ['Making the headset panels',()=>{pageLook();}],['Making the headset panels',loadPanels,true,2,true],['Making the headset panels',loadLabels,true,2,true],
 ['Preparing the graphics',loadFirst,true,40],['Preparing the graphics',loadThrough,true,4,true],['Preparing the graphics',loadOnce,true,1,true],
 ['Opening the diary',function*(){yield LOAD_REST;LOAD.done=true;btnHold(true);initEnd();loadEnd();}]);
 loadSay();
 if(HOST.session)loadNext();else loadStep();
}
function loadEnd(){if(XR.last&&XR.on)[XR.main,XR.foot].forEach((P,i)=>{P.last=XR.last[i];});}
});
