//# allFunctionsCalledOnLoad
// Written by packages/inside/src/build.mjs from src/wings/muscle.mjs and packages/muscle/src, whose sets it takes as they are: never edited by hand
document.dispatchEvent(new CustomEvent('inside-wing', { detail: { name: 'muscle', make: (function* (O) {
'use strict';
const { FX, GL, HOST, KEY, NETDATA, NETKIT, NETMAP, PORTER, T, TEXT, THREE, TURN, createImageBitmap, fetch, inSlices, inTurn, late, late8, netSmallSet } = O;
yield;const SETS = {};
const pkgUrl = f => HOST.pkgUrl('muscle', f);
yield;const wayPath=Object.assign(function(keys,o={}){
 const sm=x=>(x<=0?0:x>=1?1:x*x*(3-2*x)),add=(a,b)=>a.map((v,i)=>v+b[i]),rampIn=(a,b,x)=>(a===b?1:sm((a-x)/(a-b))),rampOut=(c,d,x)=>(c===d?1:sm((x-d)/(c-d)));
 keys.forEach((k,i)=>{const no=!(k[1]&&k[1].length>2)?'what is looked at, a place in metres [x, y, z]':!(k[2]>0)?'the metres a view unit':!(k[3]&&k[3].length>3)?'the turn, [x, y, z, w]':'';if(no)throw Error('the way of the view: its place '+(i+1)+', at '+k[0]+' s, lacks '+no+'. Give WAY({ ... }) every name the script\'s way uses (src/sets/world.js; src/sets/way.js says which)');});
 const SOFT=o.soft||1,M=o.steps||32,JUMP=o.jump?o.jump.by:[0,0,0],FROM=o.jump?o.jump.at:Infinity,ALL=[9,9,-12,-12];
 const N=keys.length,KEYS=keys.map(k=>({t:k[0],f:k[0]>=FROM?add(k[1],JUMP):k[1],lw:Math.log10(k[2]),q:k[3]})),END=KEYS[N-1].t;
 for(let i=1;i<N;i++){const a=KEYS[i-1].q,b=KEYS[i].q;if(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0)KEYS[i].q=b.map(v=>-v);}
 const left=(u,d)=>{if(Math.abs(d)<1e-3)return 1-u;const e=Math.pow(10,d);return d<0?(Math.pow(10,d*u)-e)/(1-e):1-(Math.pow(10,-d*(1-u))-1/e)/(1-1/e);};
 const raw={f:new Float64Array(3),lw:0,q:new Float64Array(4)};
 function rawAt(t){
 t=t<0?0:t>END?END:t;let i=0,j=N-1;while(j-i>1){const m=(i+j)>>1;if(KEYS[m].t<=t)i=m;else j=m;}
 const a=KEYS[i],b=KEYS[j],u=(t-a.t)/(b.t-a.t),lw=a.lw+(b.lw-a.lw)*u,g=left(u,b.lw-a.lw);raw.lw=lw;
 for(let c=0;c<3;c++)raw.f[c]=b.f[c]+(a.f[c]-b.f[c])*g;
 for(let c=0;c<4;c++)raw.q[c]=a.q[c]+(b.q[c]-a.q[c])*u;
 const l=Math.hypot(raw.q[0],raw.q[1],raw.q[2],raw.q[3]);for(let c=0;c<4;c++)raw.q[c]/=l;
 return raw;
 }
 const P={at:NaN,f:new Float64Array(3),h:new Float64Array(3),lw:0,w:1,q:new Float64Array(4)},own={u:0,n:0,f:[0,0,0],lw:0,q:[0,0,0,1]};let ownN=0;
 function pose(t){
 if(P.at===t&&ownN===own.n)return P;
 P.at=t;ownN=own.n;const J=t>=FROM;
 if(own.u>0){P.lw=own.lw;P.w=Math.pow(10,P.lw);for(let c=0;c<3;c++){P.h[c]=own.f[c];P.f[c]=own.f[c]+(J?JUMP[c]:0);}for(let c=0;c<4;c++)P.q[c]=own.q[c];return P;}
 let s=0,lw=0,sw=0;P.f.fill(0);P.q.fill(0);
 for(let i=-M;i<=M;i++){
 const x=i/M*2.4,k=Math.exp(-x*x/2);rawAt(t+x*SOFT);s+=k;lw+=k*raw.lw;
 const v=k*Math.pow(10,-raw.lw);sw+=v;for(let c=0;c<3;c++)P.f[c]+=v*raw.f[c];for(let c=0;c<4;c++)P.q[c]+=k*raw.q[c];
 }
 P.lw=lw/s;P.w=Math.pow(10,P.lw);for(let c=0;c<3;c++){P.f[c]/=sw;P.h[c]=P.f[c]-(J?JUMP[c]:0);}
 const l=Math.hypot(P.q[0],P.q[1],P.q[2],P.q[3]);for(let c=0;c<4;c++)P.q[c]/=l;
 return P;
 }
 const{turn,back}=wayPath;
 const placeOf=(L,p)=>(L.first&&p.at<L.first.to?L.first.at:o.jump&&(L.both||(!L.away&&p.at>=FROM))?L.at2||(L.at2=add(L.at,JUMP)):L.at||(L.at=[0,0,0]));
 function share(L,p){
 if(o.not&&o.not(L,p))return 0;
 const lw=L.lw||ALL;let s=Math.min(rampIn(lw[0],lw[1],p.lw),rampOut(lw[2],lw[3],p.lw));
 if(s&&L.near){const A=placeOf(L,p),r=Math.hypot(p.f[0]-A[0],p.f[1]-A[1],p.f[2]-A[2]);if(r>L.near+(L.far||o.far||0)*p.w)s=0;}
 if(s&&L.when){let m=0;for(let i=0;i<L.when.length;i++){const[x,y,a,b]=L.when[i];if(p.at>=x&&p.at<=y)m=Math.max(m,Math.min(a?sm((p.at-x)/a):1,b?sm((y-p.at)/b):1));}s*=m;}
 return s;
 }
 function level(set,l){
 const g=new THREE.Group(),v=new Float64Array(3),d=new Float64Array(3),e=new Float64Array(3),Q=l.q?new THREE.Quaternion(l.q[0],l.q[1],l.q[2],l.q[3]):null;set.group.add(g);
 for(const[k,v]of Object.entries({params:{},anchors:{origin:[0,0,0]},labels:[],controls:[],cam:{default:[0,0,3.6,0,0,0]},explore:()=>({}),update(S){L.put(S);}}))if(set[k]===undefined)set[k]=v;
 if(!l.at)l.at=[0,0,0];if(!l.unit)l.unit=1;
 const L={g,o:l,set,k:1,w:1,lw:0,share:0,on:false,first:false,put(S){
 const p=pose(S.trip_at||0);L.w=p.w;L.lw=p.lw;L.k=l.unit/p.w;L.share=share(l,p);L.on=L.share>0;g.visible=L.on;if(!L.on)return false;
 if(set.fx){set.fx.uMelt.value=L.share;if(set.fx.uZoom)set.fx.uZoom.value=Math.log2(p.w/l.unit);}else if(set.setAlpha)set.setAlpha(L.share);
 {const A=placeOf(l,p);L.first=!!l.first&&A===l.first.at;for(let c=0;c<3;c++){const x=A[c]-p.f[c];d[c]=Math.abs(x)<1e-8&&Math.abs(A[c])>1e4?0:x/p.w;}}
 if(l.late)L.late(l.late);turn(p.q,d,v);g.position.set(v[0],v[1],v[2]);g.scale.setScalar(L.k);g.quaternion.set(p.q[0],p.q[1],p.q[2],p.q[3]);if(Q)g.quaternion.multiply(Q);return true;
 },
 eye(out){const p=P;e[0]=0;e[1]=0;e[2]=3.6;back(p.q,e,out);const A=placeOf(l,p);for(let c=0;c<3;c++)out[c]=(out[c]*p.w+p.f[c]-A[c])/l.unit;return out;},
 focus(out){const A=placeOf(l,P);for(let c=0;c<3;c++)out[c]=(P.f[c]-A[c])/l.unit;return out;},
 late(n,parts){for(const m of g.children)if(!parts||parts.includes(m.name)){const was=m.userData.late||0;if(was!==n){m.renderOrder+=n-was;m.userData.late=n;}}},
 win:(a,b,c=-99,f=-99)=>Math.min(rampIn(a,b,L.lw),c===f?(L.lw>c?1:0):rampOut(c,f,L.lw))};
 set.level=L;return L;
 }
 function names(L,list){
 const anchors={origin:[0,0,0]},v=new THREE.Vector3(),has=k=>Object.prototype.hasOwnProperty.call(TEXT.strings,k),labels=list.map(([k,at,a,b],i)=>{const id='n'+i,q=[0,0,0];anchors[id]=()=>{const p=typeof at==='function'?at():at;v.set(p[0],p[1],p[2]).multiplyScalar(L.g.scale.x).applyQuaternion(L.g.quaternion).add(L.g.position);q[0]=v.x;q[1]=v.y;q[2]=v.z;return q;};
 return{text:typeof k==='function'?k:()=>(has('lbl.'+k+'.is')?[T('lbl.'+k),T('lbl.'+k+'.is')]:[T('lbl.'+k)]),at:id,alpha:S=>{const t=S.trip_at||0,e=W.wide;return L.on&&e>=0?sm((t-a+e)/.6)*(1-sm((t-b-e+.6)/.6)):0;}};});
 return{anchors,labels};
 }
 function drive(S){const p=pose(S.trip_at||0);S.trip_a=1;for(const k in SETS){const l=SETS[k].world;if(l)S[k+'_a']=share(l,p)>0?1:0;}}
 const W={KEYS,END,last:P,own,wide:0,room:{on:0,k:1,x:0,y:0,ry:0,hide:0,set:false},ladder:0,ladderOn:0,pose,rawAt,left,names,level,drive,share,turn,back};
 return W;
},(()=>{
 const turn=(q,v,o)=>{const[x,y,z,w]=q,tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);o[0]=v[0]+w*tx+y*tz-z*ty;o[1]=v[1]+w*ty+z*tx-x*tz;o[2]=v[2]+w*tz+x*ty-y*tx;return o;};
 const c=new Float64Array(4),back=(q,v,o)=>{c[0]=-q[0];c[1]=-q[1];c[2]=-q[2];c[3]=q[3];return turn(c,v,o);};
 const ground=(pitch,yaw=0)=>{const D=Math.PI/180,a=pitch*D/2,b=yaw*D/2,x=Math.sin(a),k=Math.cos(a),y=Math.sin(b),d=Math.cos(b);return[x*d,k*y,x*y,k*d];};
 return{turn,back,ground};
})());
yield;const MODELS=(()=>{
 const files={},geos={},texs={},TYPE={u8:Uint8Array,s8:Int8Array,u16:Uint16Array,s16:Int16Array,u32:Uint32Array,f32:Float32Array};
 const ATTR={position:[3,true],aN:[2,true],aCol:[4,true],aBake:[4,true],aKind:[4,false],aUv:[2,true]};
 const unzip=b=>{const h=new Uint8Array(b,0,2);return h[0]===0x1f&&h[1]===0x8b?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;};
 function get(name){
 if(files[name])return files[name];
 return byHand(name,files[name]={ready:false,error:null});
 }
 function byHand(name,f){
 const ask=again=>fetch(pkgUrl('data/'+name+'.bin')).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();}).then(unzip).catch(e=>(again?ask(false):Promise.reject(e)));
 ask(true).then(ab=>{
 const d=new DataView(ab),u=new Uint8Array(ab,0,4);if(String.fromCharCode(...u)!=='FUT1')throw new Error('not a model file');
 const n=d.getUint32(4,true);f.head=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n)));f.base=Math.ceil((8+n)/4)*4;f.ab=ab;f.pics={};
 return Promise.all(Object.entries(AW.give&&!AW.pics.includes(name)?{}:f.head.images).map(([k,[o,len,mime]])=>createImageBitmap(new Blob([new Uint8Array(ab,f.base+o,len)],{type:mime}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(b=>{f.pics[k]=b;})));
 }).then(()=>{f.ready=true;},e=>{f.error=new Error(`the models of '${name}' could not be read: ${e.message}`);});
 return f;
 }
 function prep(names){let all=true;for(const n of names.split(' ')){const f=get(n);if(f.error)throw f.error;if(!f.ready)all=false;}return all&&(AW.fx||typeof FX==='undefined'||FX.prep());}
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
 const AW={crew:new Set(),got:new Map(),no:{},due:new Map(),fx:false,give:null,pics:[],made:new Map(),sender:null,asker:null};
 function worker(before,work,arg,got,lost){
 if(typeof Worker==='undefined'||typeof Blob==='undefined'||typeof URL==='undefined'||!URL.createObjectURL)return null;
 let w=null,url='',t=0,quiet=0;
 const end=()=>{clearTimeout(t);AW.crew.delete(end);if(w)w.terminate();w=null;if(url)URL.revokeObjectURL(url);url='';},fail=why=>{if(AW.crew.has(end)){end();lost(why);}};
 const look=()=>{if(++quiet>3)fail('it went silent');else t=setTimeout(look,5000);};
 try{
 url=URL.createObjectURL(new Blob([`postMessage(0); setInterval(() => postMessage(0), 2000);\n`,...before,`\nPromise.resolve().then(() => (${work})(${JSON.stringify(arg)}, (v, own) => postMessage([v], own || []), f => { onmessage = e => f(e.data); })).catch(e => postMessage(String(e && e.message || e)));`],{type:'text/javascript'}));
 w=new Worker(url);
 }catch(e){if(url)URL.revokeObjectURL(url);return null;}
 AW.crew.add(end);t=setTimeout(look,5000);
 w.onmessage=e=>{const m=e.data;if(!AW.crew.has(end))return;quiet=0;if(Array.isArray(m))got(m[0],end);else if(m!==0)fail(m);};
 w.onerror=e=>{if(e&&e.preventDefault)e.preventDefault();fail(e&&e.message||'an error');};w.onmessageerror=()=>fail('a message it could not read');
 return v=>{if(w)w.postMessage(v);};
 }
 async function reader(list,give){
 await Promise.all(list.map(async([name,url])=>{
 try{
 const ask=async()=>{const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();};
 let ab=await ask().catch(ask);const z=new Uint8Array(ab,0,2);if(z[0]===0x1f&&z[1]===0x8b)ab=await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const d=new DataView(ab),n=d.getUint32(4,true);if(d.getUint32(0,true)!==0x31545546)throw new Error('not a model file');
 const head=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n))),base=Math.ceil((8+n)/4)*4,pics={};
 await Promise.all(Object.entries(head.images).map(async([k,[o,len,mime]])=>{pics[k]=await createImageBitmap(new Blob([new Uint8Array(ab,base+o,len)],{type:mime}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});}));
 give({name,ab,head,base,pics},[ab,...Object.values(pics)]);
 }catch(e){give({name,err:String(e&&e.message||e)});}
 }));
 }
 const whole=f=>new URL(pkgUrl(f),document.baseURI).href;
 function open(names){
 const left=new Set(names.filter(n=>!files[n])),here=()=>{for(const n of left)byHand(n,files[n]);left.clear();};for(const n of left)files[n]={ready:false,error:null};
 if(!worker([],reader,[...left].map(n=>[n,whole('data/'+n+'.bin')]),(v,end)=>{
 const f=files[v.name];if(!left.delete(v.name)||!f)return;if(v.err)byHand(v.name,f);else{f.ab=v.ab;f.head=v.head;f.base=v.base;f.pics=v.pics;f.ready=true;}if(!left.size)end();
 },here))here();
 }
 const PLAIN=['wrapS','wrapT','wrapR','minFilter','magFilter','anisotropy','format','type','generateMipmaps','premultiplyAlpha','flipY','unpackAlignment','colorSpace','name'];
 function pack(v,own,seen=new Map()){
 if(v===null||typeof v!=='object'){if(typeof v==='function')throw new Error('a function');return v;}
 if(seen.has(v))return seen.get(v);const put=o=>{seen.set(v,o);return o;},on=x=>pack(x,own,seen);
 if(ArrayBuffer.isView(v)){const c=v.slice();own.push(c.buffer);return put(c);}
 if(Array.isArray(v)){const o=[],more=Object.keys(v).filter(k=>!/^\d+$/.test(k)),box=put(more.length?{_:'list',v:o,and:{}}:o);for(const x of v)o.push(on(x));for(const k of more)box.and[k]=on(v[k]);return box;}
 if(v instanceof Map||v instanceof Set)return put({_:v instanceof Map?'Map':'Set',v:[...v].map(on)});
 if(v.isBufferGeometry){const o=put({_:'geo',at:{},box:null});o.name=v.name;o.user=on(v.userData);o.inst=v.isInstancedBufferGeometry?v.instanceCount:-1;if(v.index)o.ix=on(v.index);for(const k in v.attributes)o.at[k]=on(v.attributes[k]);o.box=on(v.boundingBox);o.ball=on(v.boundingSphere);o.from=v.drawRange.start;o.count=v.drawRange.count===Infinity?-1:v.drawRange.count;if(v.groups.length)throw new Error('groups');return o;}
 if(v.isBufferAttribute)return put({_:'at',v:on(v.array),n:v.itemSize,norm:v.normalized,per:v.isInstancedBufferAttribute?v.meshPerAttribute:0});
 if(v.isTexture){
 const o=put({_:v.isCubeTexture?'CubeTexture':v.isData3DTexture?'Data3DTexture':v.isDataArrayTexture?'DataArrayTexture':v.isDataTexture?'DataTexture':''});if(!o._)throw new Error('a picture');
 for(const k of PLAIN)o[k]=v[k];const im=i=>on(i.isTexture?i:{data:i.data,width:i.width,height:i.height,depth:i.depth});o.im=Array.isArray(v.image)?v.image.map(im):im(v.image);o.mips=v.mipmaps.map(m=>(Array.isArray(m.image)?{image:m.image.map(im)}:im(m)));return o;
 }
 if(v.toArray&&v.constructor!==Object){const k=['Vector2','Vector3','Vector4','Quaternion','Color','Matrix3','Matrix4','Euler'].find(k=>v.constructor===THREE[k]);if(k)return put({_:k,v:v.toArray()});}
 if(v.isBox3)return put({_:'Box3',a:v.min.toArray(),b:v.max.toArray()});if(v.isSphere)return put({_:'Sphere',a:v.center.toArray(),r:v.radius});
 if(v.constructor!==Object)throw new Error('a '+(v.constructor&&v.constructor.name));const o=put({});for(const k in v)o[k]=on(v[k]);return o;
 }
 function unpack(o,seen=new Map()){
 if(o===null||typeof o!=='object'||ArrayBuffer.isView(o))return o;if(seen.has(o))return seen.get(o);
 const put=v=>{seen.set(o,v);return v;},off=x=>unpack(x,seen),T=THREE;
 if(Array.isArray(o)){put(o);for(let i=0;i<o.length;i++)if(typeof o[i]==='object')o[i]=off(o[i]);return o;}
 switch(o._){
 case undefined:put(o);for(const k in o)if(typeof o[k]==='object')o[k]=off(o[k]);return o;
 case'list':{const v=put(off(o.v));for(const k in o.and)v[k]=off(o.and[k]);return v;}
 case'Map':return put(new Map(o.v.map(off)));case'Set':return put(new Set(o.v.map(off)));
 case'geo':{const g=put(o.inst<0?new T.BufferGeometry():new T.InstancedBufferGeometry());if(o.inst>=0)g.instanceCount=o.inst;g.name=o.name;g.userData=off(o.user);if(o.ix)g.setIndex(off(o.ix));for(const k in o.at)g.setAttribute(k,off(o.at[k]));g.boundingBox=off(o.box);g.boundingSphere=off(o.ball);g.setDrawRange(o.from,o.count<0?Infinity:o.count);return g;}
 case'at':return put(o.per?new T.InstancedBufferAttribute(o.v,o.n,o.norm,o.per):new T.BufferAttribute(o.v,o.n,o.norm));
 case'Box3':return put(new T.Box3(new T.Vector3(...o.a),new T.Vector3(...o.b)));case'Sphere':return put(new T.Sphere(new T.Vector3(...o.a),o.r));
 case'CubeTexture':case'DataTexture':case'DataArrayTexture':case'Data3DTexture':{
 const im=off(o.im),t=put(o._==='CubeTexture'?new T.CubeTexture(im):new T[o._](im.data,im.width,im.height,im.depth));for(const k of PLAIN)t[k]=o[k];t.mipmaps=off(o.mips);t.needsUpdate=true;return t;
 }
 default:{const v=put(new T[o._]());v.fromArray(o.v);return v;}
 }
 }
 function away(name,make){
 return function*(){
 if(AW.give){if(!AW.made.has(name)){const v=yield*make();AW.made.set(name,v);AW.give(name,v);}return AW.made.get(name);}
 if(AW.got.has(name)){const v=AW.got.get(name);AW.got.delete(name);return unpack(v);}return yield*make();
 };
 }
 async function twin(A,give,hear){
 self.window=self;self.matchMedia=()=>({matches:false,addEventListener(){}});self.document={createElement:t=>(t==='canvas'?new OffscreenCanvas(1,1):{}),documentElement:{},addEventListener(){}};
 const jobs=[];let on=null,t=0;hear(j=>{jobs.push(j);if(on)on();});
 importScripts(...A.three);const{SETS,MODELS,FX}=STORY({pkgUrl:(k,f)=>A.base+f+(A.tag[f]||''),register(){}}),rest=ms=>new Promise(r=>{t=setTimeout(r,ms);});
 let env=false;const light=()=>{const v=FX.u.uEnv.value;if(v&&!env){env=true;if(v.isTexture)MODELS.gift('fx/env',v);give({done:'env'});}};
 MODELS.beTwin(A.pics,(name,v)=>{const own=[];let p=null,no='';try{p=MODELS.pack(v,own);}catch(e){no=String(e.message||e);}give(no?{name,no}:{name,v:p},no?[]:own);});
 give({here:1});
 for(;;){
 if(!jobs.length){await new Promise(r=>{on=r;});on=null;continue;}
 const sets=jobs.shift();
 for(const k of sets){try{while(!(k==='fx'?FX.prep():SETS[k].prep(40))){if(k==='fx')light();await rest(2);}if(k==='fx'){light();MODELS.gift('fx/grain',FX.u.uGrain.value);}give({done:k});}catch(e){give({done:k,no:String(e&&e.message||e)});}}
 give({free:1});
 }
 }
 function*twins(text,jobs,n,pics=[]){
 const queue=jobs.slice(),arg={three:[...document.scripts].map(s=>s.src).filter(s=>/\/three[\w.-]*\.js/.test(s)),base:'',tag:{},pics},at=pkgUrl('data/net.bin').indexOf('data/net.bin');arg.base=new URL(pkgUrl('data/net.bin').slice(0,at),document.baseURI).href;
 const all=(typeof pkgMeta==='function'&&pkgMeta()&&pkgMeta().files)||{};for(const f in all)arg.tag[f]=pkgUrl(f).split(f)[1]||'';
 for(const j of jobs)for(const k of j){AW.due.set(k,true);if(k==='fx')AW.due.set('env',true);}
 const gone=j=>{for(const k of j){AW.due.delete(k);if(k==='fx')AW.due.delete('env');}};
 for(let i=0;i<n;i++){
 let mine=null;const next=()=>{mine=queue.shift()||null;if(mine)tell(mine);else end();};let end=()=>{};
 const tell=worker(text,twin,arg,(v,stop)=>{
 end=stop;if(MODELS.log)MODELS.log.push([Math.round(performance.now()),i,v.here?'here':v.free?'free':v.done?'done '+v.done:'got '+v.name]);if(v.here||v.free)next();else if(v.done){AW.due.delete(v.done);if(v.no)AW.no[v.done]=v.no;}else if(v.no)AW.no[v.name]=v.no;else{if(v.name.startsWith('fx/'))FX.u[v.name==='fx/env'?'uEnv':'uGrain'].value=unpack(v.v);else AW.got.set(v.name,v.v);}
 },why=>{console.warn(KEY+': a twin was lost ('+why+'); its work is done on the page');gone(mine||[]);if(!--on)queue.splice(0).forEach(gone);});
 if(tell)on++;yield;
 }
 if(!on)AW.due.clear();
 }
 let on=0;
 const due=k=>AW.due.has(k);
 return{hand:(n,v)=>{AW.got.set(n,v);},open:names=>{for(const n of names)if(!files[n])files[n]=PORTER.read(pkgUrl('data/'+n+'.bin'),`the models of '${n}'`,true);},twins,get twin(){return!!AW.give;},refused:AW.no,due,away,pack,unpack,end:()=>{for(const f of[...AW.crew])f();AW.got.clear();AW.due.clear();},beTwin:(pics,give)=>{AW.pics=pics;AW.give=give;AW.fx=true;},gift:(name,v)=>AW.give(name,v),
 lazyFX:v=>{AW.fx=v;},set sender(f){AW.sender=f;},set asker(f){AW.asker=f;},ask:(o,m)=>!AW.asker||AW.asker(o,m),send:(t,r)=>{if(!t)return true;if(AW.sender)return AW.sender(t);r.initTexture(t);return true;},
 get,prep,geo,tex,levels:(n,m)=>(file(n).head.meshes[m]||[]).length,names:n=>Object.keys(file(n).head.meshes),has:(n,m)=>!!file(n).head.meshes[m],arr:(n,a)=>{const f=file(n),v=f.head.arrays[a];if(!v)throw new Error(`MODELS: ${n} has no array ${a}`);return view(f,v);},meta:n=>file(n).head.meta,free:n=>{const f=files[n];if(f)f.ab=null;},
 dispose(){MODELS.end();for(const k in texs){const b=texs[k].image;texs[k].dispose();if(b&&b.close)b.close();delete texs[k];}for(const k in geos){geos[k].dispose();delete geos[k];}for(const k in files)delete files[k];}};
})();
yield;const TRIP = wayPath([[0, [0, 0, 0], 1, wayPath.ground(0)], [1, [0, 0, 0], 1, wayPath.ground(0)]], { far: 40 });
yield;const MUSCLE_DATA=(()=>{
 const FRONT=[0.866,0,0.5],SIDE=[-0.5,0,0.866];
 const join={
 front:FRONT,side:SIDE,
 neck:{at:[-0.21,0.80,-0.34],r:0.26,out:[-0.12,-0.32,0.94],view:[10,36,1.05,-0.21,0.78,-0.32]},
 end:{at:[0.02,-0.065,0.20],s:0.25,from:[-0.62,0.95,0.10],view:[14,16,0.86,0.02,-0.05,0.20]},
 fibre:{at:[0.26,-0.17,0.20],axis:[1,0,0],r:0.105,half:0.30,view:[30,12,0.86,0.26,-0.17,0.20]},
 thread:{at:[0,0.28,0],axis:[1,0,0],half:1.05,r:0.035,view:[6,8,2.9,0,0.05,0]},
 stripes:{at:[0,0,0],axis:[1,0,0],r:0.30,half:1.0,pitch:0.2,view:[8,10,3.3,0,0,0]},
 home:{at:[0.0,0.16,-0.32],s:0.19,yaw:60,view:[4,8,3.5,0,0.16,0],fit:[0,0,0.55,0.05,0,0]},
 disc:{at:[0,0,0],r:0.86,normal:[0,0,1],view:[0,6,3.3,0,0,0],fit:[0,0,0.35,0,0,0]},
 rope:{at:[0,0,0],axis:[1,0,0],half:0.95,r:0.13,twist:2.2,inner:4,view:[0,8,3.0,0,0,0],fit:[0,0,1.1,0,0,0]},
 part:{muscle:{a:[-0.40,0.44,0.44],b:[-0.38,-0.30,0.46],r:0.075},heart:{a:[0.03,0.42,0.02],b:[0.01,-0.10,0.06],r:0.055},view:[2,6,3.2,-0.06,0.12,0],fit:[0,0,0.55,0.05,0,0]},
 biceps:{a:[-0.35,0.36,0.10],b:[-0.34,-0.26,0.10],r:0.085},
 heart:{a:[0.02,0.26,-0.30],b:[0.0,0.04,-0.30],r:0.10},
 };
 return{join,colours:{titin:'#f2b84b',nerve:'#cfe9ff',messenger:'#8ef0c0',calcium:'#b9a2ff',muscle:'#e0564a',heart:'#e0564a',walker:'#fff3dc',places:['#8fd3ff','#8fd3ff','#8fd3ff','#e0564a','#e0564a']},prep:()=>true};
})();
yield;const FLESH=(()=>{
 const D=Math.PI/180,smooth=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x);};
 const B={c:0,w:0,a:0,v:0,s:0,p:0};
 const heart=t=>(SETS.heart&&SETS.heart.curves?SETS.heart.curves(B,t,62):B);
 const arm=t=>{const x=(t/3.2)%1;return smooth(x/.16)*(1-smooth((x-.34)/.34));};
 const quat=(x,y,z,w)=>[x,y,z,w],about=(ax,deg)=>{const a=deg*D/2,s=Math.sin(a);return[ax[0]*s,ax[1]*s,ax[2]*s,Math.cos(a)];};
 const times=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
 const _i=typeof THREE!=='undefined'?new THREE.Matrix4():null;
 const fitTo=(wrap,want,inner)=>{wrap.matrixAutoUpdate=false;wrap.matrix.multiplyMatrices(want,_i.copy(inner).invert());wrap.matrixWorldNeedsUpdate=true;};
 const U1=.042;
 function oneText(M){
 const cut=t=>{const u=t.indexOf('uniform vec3 uPal['),h=t.lastIndexOf('#ifdef attribute',u),e=t.indexOf('#endif',u),n=parseInt(t.slice(u+18));return u<0||h<0?null:{a:t.slice(0,h),n,head:t.slice(t.indexOf(';',u)+1,e).trim(),b:t.slice(e+6)};};
 const mats=[...new Set(M.map(m=>m.material))],T=mats.map(m=>{const c=cut(m.vertexShader),b=c&&c.b,has=w=>{const i=b.indexOf(w);return i<0?-1e9:i;},p=b?has('int pal = '):-1,i=b?has('vTx = vec3(0.0); ')+17:-1,j=b?has(' vQt = q;'):-1,k=b?has('vSpot = spotAt(p); }')+20:-1;return p>0&&i>p&&j>i&&k>j?Object.assign(c,{up:b.slice(0,p),on:b.slice(b.indexOf(';',p)+1,i),place:b.slice(i,j),mid:b.slice(j,k),tail:b.slice(k)}):null;});
 if(T.length<2||T.includes(null))return null;const t0=T[0],end=T.map(t=>t.tail),low=Math.min(...end.map(s=>s.length));let e=0;while(e<low&&end.every(s=>s[s.length-1-e]===end[0][end[0].length-1-e]))e++;e=end[0].length-(end[0].indexOf('\n',end[0].length-e)+1||end[0].length);
 const most=Math.max(...T.map(t=>t.n)),own=s=>s.split('vec3 bd;').join(''),heads=[...new Set(T.map(t=>t.head))].join('\n'),all={};for(const m of mats)for(const k in m.uniforms)if(!all[k])all[k]=m.uniforms[k];
 const one=`${t0.a}#ifdef attribute\nattribute vec4 aKind; uniform vec3 uPal[${most}]; uniform float uOne;\n${heads}\n#endif${t0.up}int pal = int(aKind.x + 0.5);${t0.on}vec3 bd = vec3(0.0); `+T.map((t,i)=>`${i?'else ':''}if (uOne < ${i}.5) { ${own(t.place)} }`).join(' ')+t0.mid+T.map((t,i)=>[i,t.tail.slice(0,t.tail.length-e).trim()]).filter(x=>x[1]).map(([i,s])=>` if (uOne > ${(i-.5).toFixed(1)} && uOne < ${i}.5) { ${s} }`).join('')+'\n'+t0.tail.slice(t0.tail.length-e),f=cut(mats[0].fragmentShader),g=f?f.a+f.b:mats[0].fragmentShader;
 mats.forEach((m,i)=>{m.vertexShader=one;m.fragmentShader=g;for(const k in all)if(!m.uniforms[k])m.uniforms[k]=all[k];m.uniforms.uOne={value:i};const p=m.uniforms.uPal.value;while(p.length<most)p.push(p[0].clone());m.needsUpdate=true;});return mats.length;
 }
 const pull=x=>{x-=Math.floor(x);const p=x<.10? .25+.27*x/.10:x<.54? .52+.03*(x-.10)/.44:x<.88? .55+.45*(x-.54)/.34:(x-.88)/.12*.25;return 1+Math.min(p,.9999);},PULL=8.4;
 const spring=x=>(x<=0?0:x>=1?1:1-Math.exp(-5.2*x)*(Math.cos(6.2*x)+.55*Math.sin(6.2*x))*(1-smooth(3*x-2))),slide=n=>{const p=n-Math.floor(n);return PULL*spring((p-.25)/.3)*(1-smooth((p-.68)/.26));};
 const softs={},soft=(file,mesh,level,ms=1e9)=>{const k=[file,mesh,level].join(),u=softs[k]||(softs[k]={job:FLESH.beside('flesh/soft '+k,()=>softly(file,mesh,level)),got:null});if(u.got)return u.got;const r=u.job(ms);if(!r)return null;
 const G=MODELS.geo(file,mesh,level),g=new THREE.BufferGeometry();for(const k in G.attributes)g.setAttribute(k,G.attributes[k]);g.setAttribute('position',new THREE.BufferAttribute(r.pos,3,true));g.setAttribute('aN',new THREE.BufferAttribute(r.nor,2,true));g.setIndex(G.index);g.userData=G.userData;g.boundingSphere=G.boundingSphere;return u.got=g;};
 function*softly(file,mesh,level){
 const G=MODELS.geo(file,mesh,level),A=G.attributes,I=G.index.array,n=A.position.count,p0=A.position.array,key=new Map(),id=new Int32Array(n),P=[];for(let i=0;i<n;i++){if(i%1500===1499)yield;const k=p0[3*i]+','+p0[3*i+1]+','+p0[3*i+2];if(!key.has(k)){key.set(k,P.length/3);P.push(p0[3*i],p0[3*i+1],p0[3*i+2]);}id[i]=key.get(k);}yield;
 const m=P.length/3,by=Array.from({length:m},()=>new Set()),box=G.userData.box;for(let t=0;t<I.length;t+=3)for(let k=0;k<3;k++){if(k===0&&t%4500===0)yield;const a=id[I[t+k]],b=id[I[t+(k+1)%3]];if(a!==b){by[a].add(b);by[b].add(a);}}let Q=Float64Array.from(P);
 for(let r=0;r<7;r++){const W=new Float64Array(Q.length),f=r%2?-.40:.55;for(let i=0;i<m;i++)for(let c=0;c<3;c++){let s=0;for(const j of by[i])s+=Q[3*j+c];W[3*i+c]=Q[3*i+c]+f*((by[i].size?s/by[i].size:Q[3*i+c])-Q[3*i+c]);}Q=W;yield;}
 const N=new Float64Array(3*m),real=i=>[0,1,2].map(c=>Q[3*i+c]*box[1][c]);for(let t=0;t<I.length;t+=3){if(t%4500===0)yield;const[a,b,c]=[0,1,2].map(k=>id[I[t+k]]),A0=real(a),B0=real(b),C0=real(c),u=B0.map((v,i)=>v-A0[i]),w=C0.map((v,i)=>v-A0[i]),q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const k of[a,b,c])for(let i=0;i<3;i++)N[3*k+i]+=q[i];}
 const pos=p0.slice(),nor=A.aN.array.slice(),top=nor instanceof Int8Array?127:32767;for(let i=0;i<n;i++){const k=id[i];for(let c=0;c<3;c++)pos[3*i+c]=Math.max(0,Math.min(65535,Math.round(Q[3*k+c])));let[a,b,c]=[N[3*k],N[3*k+1],N[3*k+2]];const l=Math.abs(a)+Math.abs(b)+Math.abs(c)||1;a/=l;b/=l;if(c<0){const q=(1-Math.abs(b))*(a>=0?1:-1);b=(1-Math.abs(a))*(b>=0?1:-1);a=q;}nor[2*i]=Math.round(top*a);nor[2*i+1]=Math.round(top*b);}
 return{pos,nor};
 }
 let corded=null;const cord=(ms=1e9)=>{if(!corded)corded={job:FLESH.beside('flesh/cord',cordly),got:null};return corded.got||(corded.got=corded.job(ms));};
 function*cordly(){
 const G=MODELS.geo('head','cord',0),A=G.attributes,I=G.index.array,n=A.position.count,kind=A.aKind,names=['aCol','aBake','aDir','aKind'],box=G.userData.box,p0=A.position.array,mine=i=>kind.array[kind.itemSize*i]<2,more=[],id=[],weld=new Map(),P=[],halves=new Map();
 for(let i=0;i<n;i++){if(!mine(i)){id.push(-1);continue;}const k=p0[3*i]+','+p0[3*i+1]+','+p0[3*i+2];if(!weld.has(k)){weld.set(k,P.length/3);P.push(p0[3*i],p0[3*i+1],p0[3*i+2]);}id.push(weld.get(k));}yield;
 const half=(a,b)=>{if(a>b)[a,b]=[b,a];const k=a*n+b;let m=halves.get(k);if(m===undefined){m=n+more.length;more.push([a,b]);halves.set(k,m);let[u,v]=[id[a],id[b]];if(u>v)[u,v]=[v,u];const w='m'+u+','+v;if(!weld.has(w)){weld.set(w,P.length/3);for(let c=0;c<3;c++)P.push((P[3*u+c]+P[3*v+c])/2);}id.push(weld.get(w));}return m;},T=[],rest=[];
 for(let t=0;t<I.length;t+=3){const[a,b,c]=[I[t],I[t+1],I[t+2]];if(!mine(a)){rest.push(a,b,c);continue;}const x=half(a,b),y=half(b,c),z=half(c,a);T.push(a,x,z,x,b,y,z,y,c,x,y,z);}yield;
 const m=P.length/3,by=Array.from({length:m},()=>new Set());for(let t=0;t<T.length;t+=3)for(let k=0;k<3;k++){const a=id[T[t+k]],b=id[T[t+(k+1)%3]];if(a!==b){by[a].add(b);by[b].add(a);}}yield;
 const at=new Uint32Array(m+1),to=[];by.forEach((q,i)=>{to.push(...q);at[i+1]=to.length;});let Q=Float64Array.from(P),W=new Float64Array(Q.length);
 for(let r=0;r<44;r++){const f=r%2?-.53:.50;for(let i=0;i<m;i++){const d=at[i+1]-at[i];for(let c=0;c<3;c++){let q=0;for(let j=at[i];j<at[i+1];j++)q+=Q[3*to[j]+c];W[3*i+c]=d?Q[3*i+c]+f*(q/d-Q[3*i+c]):Q[3*i+c];}}[Q,W]=[W,Q];if(r%8===7)yield;}
 const N=new Float64Array(3*m);for(let t=0;t<T.length;t+=3){const q=[0,1,2].map(k=>id[T[t+k]]),v=(k,c)=>(Q[3*q[k]+c]-Q[3*q[0]+c])*box[1][c],[ux,uy,uz]=[0,1,2].map(c=>v(1,c)),[wx,wy,wz]=[0,1,2].map(c=>v(2,c));for(const k of q){N[3*k]+=uy*wz-uz*wy;N[3*k+1]+=uz*wx-ux*wz;N[3*k+2]+=ux*wy-uy*wx;}}yield;
 const all=n+more.length,out={index:Uint16Array.from(rest.concat(T))},top=A.aN.array instanceof Int8Array?127:32767,pos=out.position=new Uint16Array(3*all),nor=out.aN=new A.aN.array.constructor(2*all);pos.set(p0);nor.set(A.aN.array);
 for(const k of names){const a=k==='aDir'?MODELS.arr('head','dir_cord_0'):A[k].array,w=k==='aDir'?4:A[k].itemSize,o=out[k]=new a.constructor(w*all);o.set(a);more.forEach(([x,y],j)=>{for(let c=0;c<w;c++)o[w*(n+j)+c]=k==='aKind'?a[w*x+c]:Math.round((a[w*x+c]+a[w*y+c])/2);});}
 for(let i=0;i<all;i++){const k=id[i];if(k<0)continue;for(let c=0;c<3;c++)pos[3*i+c]=Math.max(0,Math.min(65535,Math.round(Q[3*k+c])));let[a,b,c]=[N[3*k],N[3*k+1],N[3*k+2]];const l=Math.abs(a)+Math.abs(b)+Math.abs(c)||1;a/=l;b/=l;if(c<0){const q=(1-Math.abs(b))*(a>=0?1:-1);b=(1-Math.abs(a))*(b>=0?1:-1);a=q;}nor[2*i]=Math.round(top*a);nor[2*i+1]=Math.round(top*b);}
 return out;
 }
 const motor=inSlices(function*(K,set,name,mood,turns){
 const{THREE}=K;if(late())yield;const was=set.update;if(late())yield;const kids=[...set.group.children];if(late())yield;const root=kids[0];if(late())yield;set.key=name;if(late())yield;set.params={trip_at:0};if(late())yield;set.labels=[];if(late())yield;set.controls=[];if(late())yield;set.anchors={origin:[0,0,0]};if(late())yield;set.explore=()=>({});if(late())yield;set.cam={default:[0,0,3.6,0,0,0]};if(late())yield;set.mood=mood;if(late())yield;delete set.stop;if(late())yield;
 const L=TRIP.level(set,SETS[name].world);if(late())yield;const wrap=new THREE.Group();if(late())yield;const inner=new THREE.Matrix4();if(late())yield;const v=new THREE.Vector3();if(late())yield;const S0={head_a:1,head_turns:.1,head_all:0,head_far:0,head_mark:0,head_near:0,head_round:0};if(late())yield;const hide=[];if(late())yield;const pts=new Set();if(late())yield;const U={};if(late())yield;L.g.add(wrap);if(late())yield;for(const k of kids){if(late())yield;wrap.add(k);}if(late())yield;
 let necks=0;if(late())yield;let hero=null;if(late())yield;root.traverse(m=>{
 const u=m.material&&m.material.uniforms,g=m.geometry&&m.geometry.attributes;if(!u)return;for(const k of['uHaze','uSpot','uSpotR','uGlowH','uTone','uHero'])if(u[k])U[k]=u[k];if(u.uPt)pts.add(u.uPt);
 if(m.isPoints||u.uLt||(u.uLine&&!g.iB)||g.iQ0||g.iR2||g.iS2||(g.iN0&&necks++))hide.push(m);if(m.at&&m.max&&!g.iN0)hide.push(m);if(u.uHero&&u.uBone&&!g.iN0)hero=m;
 if(u.uPal)for(const c of u.uPal.value)if(c.x>2.6*c.z&&c.y>.45*c.x&&c.x>c.y*1.2)c.set(...FX.lin('#6b4a36').map(x=>2*x));
 if(u.uFil&&u.uPal){const two=u.uPal.value.length<3;u.uPal.value.forEach((c,i)=>(two?c.set(.80*(i? .84:1.06),1.08*(i? .84:1.06),1.50*(i? .84:1.06)):i<2?c.set(1.16,.95,.58):c.set(.62,.50,.66)));}
 });if(late())yield;
 root.traverse(m=>{const g=m.geometry;if(!g||!g.attributes.aKind||!g.attributes.iA||g.instanceCount!==2)return;const c=cord();for(const k in c){if(k==='index')g.setIndex(new THREE.BufferAttribute(c.index,1));else{const a=g.attributes[k];g.setAttribute(k,new THREE.BufferAttribute(c[k],a.itemSize,a.normalized));}}});if(late())yield;
 for(const m of hide){if(late())yield;if(m.parent)m.parent.remove(m);}if(late())yield;
 {const P=[];if(late())yield;root.traverse(m=>{if(m.material&&m.material.uniforms&&m.material.uniforms.uPal&&!P.includes(m))P.push(m);});if(late())yield;oneText(P);}if(late())yield;
 const haze=U.uHaze||{value:new THREE.Vector4()};if(late())yield;const spot=U.uSpot||{value:new THREE.Vector4()};if(late())yield;
 set.update=(S,t)=>{
 if(!L.put(S))return;L.g.visible=!S.aside;if(S.aside)return;set.mood=air(mood);const near=smooth((-7.15-L.lw)/.4),n9=turns(t);S0.head_turns=n9;S0.head_mark=smooth((-7.3-L.lw)/.25);was(S0,t);{const k=smooth((-7.10-L.lw)/.25);if(U.uTone)U.uTone.value.w=k;if(U.uHero)U.uHero.value=.6+1.3*k;}
 if(U.uGlowH)U.uGlowH.value=0;haze.value.z=60;haze.value.w=61;haze.value.x=9;spot.value.w=.60-.45*near;
 root.updateMatrix();inner.copy(root.matrix);fitTo(wrap,_one,inner);const k1=1e-9/L.w/U1;
 for(const u of pts)for(const p of u.value){v.set(p.x,p.y,p.z).applyMatrix4(wrap.matrix);v.multiplyScalar(L.k).applyQuaternion(L.g.quaternion).add(L.g.position);p.x=v.x;p.y=v.y;p.z=v.z;p.w/=k1*k1;}
 };if(late())yield;
 return set;
 });
 const dark=()=>({p:new Float32Array(3),s:new Uint8Array(4),go:new Float32Array(1),stay:1,back:0});
 const LOW='uniform vec4 uPress;\n',LOWED='{ float h9 = vP.z - 0.25; if (h9 > 0.0) vP.z -= uPress.x * (h9 - 0.55 * (1.0 - exp(-h9 / 0.55))); vOn *= 1.0 - uPress.y * smoothstep(uPress.z, uPress.w, length(vP.xy)); } ';
 const _one=_i?new THREE.Matrix4():null;
 const PLAIN={top:'#0e121b',low:'#090a0f',pool:'#2b3448'},AIR=new Map();let _bk=null;
 function air(m){
 const T=typeof GL!=='undefined'&&GL.sets&&GL.sets.trip;if(!T||T.mood||T.uA.value<.01)return m;let n=0;for(const k in GL.sets){const s=GL.sets[k];if(s.mood&&s.group.visible)n+=s.uA.value;}
 n=Math.max(.3,Math.round(n*20)/20);let a=AIR.get(m);if(!a)AIR.set(m,a={});if(a[n])return a[n];
 const back=_bk||(_bk=(()=>{const u=v=>{v=Math.min(v,.985);const a=6.2*(1-v),b=.5-1.7*v;return(-b+Math.sqrt(b*b+.24*a*v))/(2*a);};return h=>[1,3,5].map(i=>u(parseInt(h.slice(i,i+2),16)/255));})()),show=c=>{c=Math.max(c,0);const q=6.2*c;return c*(q+.5)/(c*(q+1.7)+.06);};
 const of=q=>{const t=back(q.top),l=back(q.low),p=back(q.pool);return[t,l,p.map((v,i)=>Math.max(0,v-.5*(t[i]+l[i])))];},A=of(m),B=of(PLAIN),X=A.map((c,j)=>c.map((v,i)=>Math.max(0,v+(v-B[j][i])/n)));
 return a[n]=Object.assign({},m,{top:X[0].map(show),low:X[1].map(show),pool:X[2].map((v,i)=>show(v+.5*(X[0][i]+X[1][i])))});
 }
 const FUR='vec4 flFur(sampler2D t, vec2 q, float px) { float o = log2(max(px, 1e-7) * 240.0), f = floor(o), e = o - f; return mix(textureLod(t, q * exp2(-f), 1.1 + e), textureLod(t, q * exp2(-f - 1.0) + 0.37, 0.1 + e), e); }\n';
 const whole=(set,m,lines)=>{
 const f=lines.reduce((f,l)=>{const a=f.split(l);if(a.length<2)throw new Error('FLESH.whole: not in the shader: '+l.slice(0,60));return a.join('');},m.fragmentShader),n=new THREE.ShaderMaterial({name:m.name,defines:m.defines,uniforms:m.uniforms,vertexShader:m.vertexShader,fragmentShader:f});
 for(const k of['transparent','blending','blendSrc','blendDst','blendEquation','blendSrcAlpha','blendDstAlpha','blendEquationAlpha','depthWrite','depthTest','toneMapped','side'])Object.defineProperty(n,k,{configurable:true,enumerable:true,get:()=>m[k],set(){}});
 if(set.mats)set.mats.push(n);return n;
 };
 const part=(g,index,from,many)=>{const h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(index);h.setDrawRange(3*from,3*many);h.boundingSphere=g.boundingSphere;h.name=g.name;h.userData=g.userData;return h;};
 const rgb=(...v)=>`vec3(${v.map(x=>x.toFixed(3)).join(', ')})`,INK={dark:rgb(.265,.056,.074),mid:rgb(.375,.110,.130),pale:rgb(.560,.355,.368),disc:rgb(.062,.014,.080),line:rgb(.130,.020,.062),tie:rgb(.330,.105,.200),thick:rgb(.270,.028,.040),thin:rgb(.420,.560,.780),cord:rgb(.640,.470,.180),store:rgb(.225,.290,.232),tube:rgb(.500,.420,.300),power:[rgb(.092,.046,.042),rgb(.188,.102,.080)],fold:rgb(.350,.225,.165),head:[rgb(.300,.112,.066),rgb(.350,.142,.082),rgb(.330,.225,.150)]};
 return{pull,slide,INK,FUR,D,smooth,heart,arm,quat,about,times,fitTo,motor,soft,cord,dark,air,whole,part,LOW,LOWED};
})();
yield;const HT=(()=>{
 const roll=17.797,deep=2.6e-3,open=[-20.5,-2.25,27,7.9],slant=.11,mline=-20,fall=[mline-.28,-2.9,5.6],c=Math.cos(roll*FLESH.D),s=Math.sin(roll*FLESH.D);
 const place=(x,y,z)=>[(x*c-y*s)*1e-6,(x*s+y*c)*1e-6,z*1e-6-deep];
 const TEAR=`highp float htTear(highp vec2 p, highp vec4 o) { highp vec2 q = p - o.xy; q.y -= ${slant.toFixed(3)} * q.x; highp float r = length(q / o.zw), h = max(1.8, 0.16 * o.w); if ((r - 1.145) * o.w > h) return (r - 1.145) * o.w; if ((0.855 - r) * o.w > h) return (r - 0.855) * o.w; highp float a = atan(q.y / o.w, q.x / o.z), e = 1.0 + 0.07 * sin(a * 5.0 + 1.3) + 0.05 * sin(a * 11.0 + 0.4) + 0.025 * sin(a * 23.0 + 2.0); return (r - e) * o.w; }
`;
 const wave={on:0,from:0,pull(t){const B=NETMAP.BEAT,x=(Math.max(0,t-wave.from)/B.every%1)*B.every;return FLESH.smooth((x-B.pull[0])/.5)*(1-FLESH.smooth((x-B.pull[1])/1.1));}};
 const beat=(t,lw=-9)=>{const c=(FLESH.heart(t).c*(1-wave.on)+(wave.on>0?wave.pull(t)*wave.on:0))*(1-API.still),g=FLESH.smooth((-3.5-lw)/.7),s=FLESH.smooth((-5.1-lw)/.4),c2=(c*(1-s)+slow(t)*(1-API.still)*s)*(1-FLESH.smooth((-6.25-lw)/.5)),x=(1-.07*c)*(1-g)+(1.1-.2*c2)*g;return[x,1/Math.sqrt(x)];},mood={top:'#241012',low:'#1a0a0d',pool:'#46221f',size:1.5,up:.04};
 let t0=null;const T0=60/62,start=()=>{if(t0!==null)return t0;let b=0,was=FLESH.heart(0).c;t0=0;for(let i=1;i<=200;i++){const c=FLESH.heart(i/200*T0).c;if(c-was>b){b=c-was;t0=i/200*T0;}was=c;}t0-=.06;return t0;};
 const slow=t=>{let x=(t-start())/(4*T0)+400;x-=Math.floor(x);return FLESH.smooth(x/.28)*(1-FLESH.smooth((x-.50)/.32));};
 const turns=t=>FLESH.pull((t-start())/(4*T0)+400),glide=t=>FLESH.slide(turns(t)),act=t=>FLESH.heart(t).c;
 const night={top:'#140a13',low:'#0e070e',pool:'#2c1626',size:1.4,up:.04};
 const cave={top:'#1d0b10',low:'#160810',pool:'#2e111b',size:1.5,up:.04};
 const SEAM=[-7.6,-22.6,4.75],seam={at:place(...SEAM),q:FLESH.about([0,0,1],roll),lie:SEAM};
 const API={cave,roll,deep,open,fall,mline,place,TEAR,beat,mood,night,turns,glide,act,wave,seam,still:0};return API;
})();
yield;const MU=(()=>{
 const fall=[2.2511,2.8543,-7.6771],axis=[-.0005,1,-.0015],out=[0,.0015,1],sarc=.0026,mood={top:'#1d1a1f',low:'#141216',pool:'#443840',size:1.5,up:.05},cave={top:'#12161b',low:'#0c0f13',pool:'#28323a',size:1.5,up:.04},night={top:'#0c1217',low:'#080c10',pool:'#1d2b34',size:1.4,up:.04};
 const beat=(t,lw=-9)=>{const c=FLESH.arm(t),x=1-c*(.03+.11*FLESH.smooth((-2.2-lw)/1.0))*(1-FLESH.smooth((-6.25-lw)/.5));return[x,1/Math.sqrt(x)];};
 const X=axis,Z=out,Y=[Z[1]*X[2]-Z[2]*X[1],Z[2]*X[0]-Z[0]*X[2],Z[0]*X[1]-Z[1]*X[0]],w=Math.sqrt(Math.max(0,1+X[0]+Y[1]+Z[2]))/2,q=[(Y[2]-Z[1])/(4*w),(Z[0]-X[2])/(4*w),(X[1]-Y[0])/(4*w),w];
 const place=(x,y,z)=>{const a=x-HT.fall[0],b=y-HT.fall[1],c=z-HT.fall[2]-1.75;return[0,1,2].map(i=>fall[i]*1e-3+(X[i]*a+Y[i]*b+Z[i]*c)*1e-6);};
 const turns=t=>FLESH.pull(t/3.2+400),glide=t=>FLESH.slide(turns(t)),act=t=>FLESH.arm(t);
 const SKIN=`
void muFibre(vec2 at, float px, float chance, float close, vec3 N, vec3 T, vec3 ax, vec3 V, inout vec3 col, inout vec3 n, inout float rough) {
chance = floor(chance * 255.0 + 0.5) / 255.0; vec4 t = texture2D(uTile, at * 3.0 + chance), t2 = texture2D(uTile, vec2(at.y * 1.1 + chance, at.x * 9.0)), t3 = px < 0.0045 && px > 0.00005 ? texture2D(uTile, vec2(at.y * 13.0 + chance, at.x * 37.0)) : vec4(0.5); float k2 = smoothstep(0.00005, 0.00012, px) - smoothstep(0.0004, 0.0020, px), k1 = 1.0 - smoothstep(0.0012, 0.0060, px), r9 = 1.0 - clamp(dot(N, V), 0.0, 1.0);
vec3 c = mix(vec3(0.215, 0.023, 0.023), vec3(0.445, 0.080, 0.066), clamp(chance * 0.75 + 0.30 * t.a, 0.0, 1.0)) * (0.93 + 0.14 * smoothstep(0.3, 0.7, t2.b)); c = mix(c, vec3(0.500, 0.140, 0.112), 0.34 * smoothstep(0.62, 0.90, fract(chance * 7.3)));
c += vec3(0.190, 0.056, 0.050) * r9 * r9;

float s = at.y / ${sarc.toFixed(4)} + 0.55 * (t.a - 0.5) + 0.22 * (t2.b - 0.5), on9 = 1.0 - smoothstep(0.0006, 0.0013, px), f = abs(fract(s) - 0.5) * 2.0, a9 = clamp(px / ${sarc.toFixed(4)} * 2.0, 0.12, 0.5), dark = smoothstep(0.40 - a9, 0.40 + a9, 1.0 - f);
col = c * mix(vec3(1.0), mix(vec3(1.26, 1.72, 1.78), vec3(0.84, 0.74, 0.76), dark), on9 * mix(0.66, 0.44, close)); n = N + T * ((t2.b - 0.5) * 0.24 * k1 + (t3.b - 0.5) * 0.10 * k2) + ax * ((t.b - 0.5) * 0.10 * k2); rough = 0.34;
col = mix(col, vec3(0.52, 0.29, 0.24), 0.10 * smoothstep(0.55, 0.80, t2.a));

if (px < 0.0045) { vec2 g = vec2(at.y / 0.040, at.x / 0.028 + chance * 13.0), i9 = floor(g), h = fract(sin(vec2(dot(i9, vec2(12.71, 31.17)), dot(i9, vec2(26.95, 18.33))) + chance * 40.0) * 4375.85), h2 = fract(h * 57.31); g = (fract(g) - 0.5 - (h - 0.5) * vec2(0.55, 0.60)) * vec2(0.040, 0.028); float w = (h2.x - 0.5) * 0.7; g = vec2(g.x * cos(w) + g.y * sin(w), g.y * cos(w) - g.x * sin(w)); vec2 e = g / (vec2(0.0055, 0.0018) * (0.9 + 0.25 * h2.y)); float d = length(e), b = max(px * 260.0, 0.22), in9 = step(h2.y, 0.76) * (1.0 - smoothstep(1.0 - b, 1.0 + b, d));
col = mix(col, mix(vec3(0.110, 0.030, 0.105), vec3(0.150, 0.052, 0.140), t3.a), in9 * 0.86); n += (ax * e.x * 0.10 + T * e.y * 0.30) * (step(h2.y, 0.76) * smoothstep(1.7, 0.7, d) * k1); }
n = normalize(mix(n, N, 0.85 * (1.0 - smoothstep(0.10, 0.50, dot(N, V)))));
}
`;
 const gap={at:[64,0,0],r:30},gapAt=()=>{const[a,b,c]=gap.at;return place(HT.fall[0]+a,HT.fall[1]+b,HT.fall[2]+1.75+c);},h=Math.SQRT1_2,gapQ=FLESH.times(q,[h,0,0,h]);
 const open=lw=>FLESH.smooth((-3.54-lw)/.50);
 const MINE=['m.col * vec3(1.9, 1.8, 1.4) + vec3(0.30, 0.125, 0.035) * GLOW','0.60'];
 const skin={at:place(HT.fall[0]+8,HT.fall[1]-28.4,HT.fall[2]+1.75-15.3),q:FLESH.times(q,FLESH.about([1,0,0],-36.6)),out:36.6};
 const lay=-2.35,laid=[[.03087,.11965],[.001,2.03277+lay]];
 return{lay,laid,fall,axis,out,sarc,mood,cave,night,open,beat,q,place,turns,glide,act,gap,gapAt,gapQ,skin,SKIN,MINE};
})();
yield;FLESH.file=(()=>{
 const all={},TYPE={u8:Uint8Array,s8:Int8Array,u16:Uint16Array,s16:Int16Array,u32:Uint32Array,f32:Float32Array},ATTR={position:[3,true],aN:[2,true],aCol:[4,true],aBake:[4,true],aKind:[4,false],aUv:[2,true]};
 const open=name=>Object.assign(PORTER.read(HOST.pkgUrl?HOST.pkgUrl('inside',`data/${name}.bin`):`/packages/inside/data/${name}.bin`,`the models of '${name}'`),{geos:{},pics:null});
 return name=>{
 const f=all[name]||(all[name]=open(name)),view=([o,len,t])=>new TYPE[t](f.ab,f.base+o,len);
 return f.api||(f.api={
 prep(){if(f.error)throw f.error;return f.ready&&(typeof FX==='undefined'||FX.prep());},
 arr:k=>view(f.head.arrays[k]),get meta(){return f.head.meta;},
 pic(k){
 if(f.error)throw f.error;const p=f.pics||(f.pics={});if(p[k]!==undefined)return p[k];p[k]=null;const[o,len,mime]=f.head.images[k];
 createImageBitmap(new Blob([new Uint8Array(f.ab,f.base+o,len)],{type:mime}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(b=>{
 const t=new THREE.Texture(b);t.flipY=false;t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;t.name=name+'/'+k;p[k]=t;
 }).catch(e=>{f.error=new Error(`the picture '${k}' of '${name}' could not be read: ${e.message}`);});return null;
 },
 pics(L){const next=L.find(k=>!f.pics||f.pics[k]===undefined);if(next){this.pic(next);return false;}return L.every(k=>!!this.pic(k));},
 geo(mesh){
 if(f.geos[mesh])return f.geos[mesh];const l=f.head.meshes[mesh][0],g=f.geos[mesh]=new THREE.BufferGeometry(),[a,b]=l.box;g.name=name+'/'+mesh;
 for(const at in l.arrays){const v=view(l.arrays[at]);if(at==='index')g.setIndex(new THREE.BufferAttribute(v,1));else if(ATTR[at])g.setAttribute(at,new THREE.BufferAttribute(v,ATTR[at][0],ATTR[at][1]&&!(v instanceof Float32Array)));}
 g.userData={box:l.box,thickMax:l.thickMax,tris:l.tris};g.boundingBox=new THREE.Box3(new THREE.Vector3(...a),new THREE.Vector3(a[0]+b[0],a[1]+b[1],a[2]+b[2]));g.boundingSphere=g.boundingBox.getBoundingSphere(new THREE.Sphere());return g;
 },
 });
 };
})();
FLESH.each=L=>{let i=0;return ms=>{if(!L[i](ms||8)||++i<L.length)return false;i=0;return true;};};
FLESH.finer=(g,far,ms=1e9)=>{const u=g.userData;if(u.finer)return u.finer;const t0=performance.now(),job=u.job||(u.job=FLESH.halve(g,far));do{const r=job.next();if(r.done){u.job=null;return u.finer=r.value;}}while(performance.now()-t0<ms);return null;};
FLESH.halve=function*(g,far){
 const at=g.attributes,names=Object.keys(at),[a,b]=g.userData.box,k=at.position.array instanceof Float32Array?null:1/65535,A={},have=new Map();let I=Array.from(g.index.array),n=at.position.count,more=true;for(const q of names)A[q]=Array.from(at[q].array);
 const to=(i,c)=>{const v=A.position[3*i+c];return k?a[c]+b[c]*v*k:v;};
 const mid=(i,j)=>{const key=i<j?i*4194304+j:j*4194304+i,h=have.get(key);if(h!==undefined)return h;let m=-1;if(Math.hypot(to(i,0)-to(j,0),to(i,1)-to(j,1),to(i,2)-to(j,2))>far((to(i,0)+to(j,0))/2)){m=n++;for(const q of names){const s=at[q].itemSize,whole=!(at[q].array instanceof Float32Array);for(let c=0;c<s;c++){const v=(A[q][s*i+c]+A[q][s*j+c])/2;A[q].push(whole?Math.round(v):v);}}}have.set(key,m);return m;};
 for(let turn=0;more&&turn<12;turn++){
 more=false;const O=[];
 for(let i=0;i<I.length;i+=3){
 if(i%768===0)yield 0;let[u,v,w]=[I[i],I[i+1],I[i+2]],p=mid(u,v),q=mid(v,w),r=mid(w,u);const cut=(p>=0)+(q>=0)+(r>=0);if(!cut){O.push(u,v,w);continue;}more=true;
 if(cut===3){O.push(u,p,r,p,v,q,r,q,w,p,q,r);continue;}
 while(cut===1?p<0:r>=0){[u,v,w]=[v,w,u];[p,q,r]=[q,r,p];}
 if(cut===1)O.push(u,p,w,p,v,w);else O.push(p,v,q,u,p,q,u,q,w);
 }
 I=O;
 }
 const f=new THREE.BufferGeometry();f.name=g.name;f.userData={box:g.userData.box,thickMax:g.userData.thickMax,tris:I.length/3};f.boundingBox=g.boundingBox;f.boundingSphere=g.boundingSphere;for(const q of names)f.setAttribute(q,new THREE.BufferAttribute(new at[q].array.constructor(A[q]),at[q].itemSize,at[q].normalized));f.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(I):new Uint16Array(I),1));return f;
};
FLESH.order=inSlices(function*(v){
 const n=v.length;if(late())yield;let a=new Uint32Array(n);if(late())yield;let b=new Uint32Array(n);if(late())yield;for(let i=0;i<n;i++){if(late())yield;a[i]=i;}if(late())yield;
 for(let w=1;w<n;w*=2){if(late())yield;for(let i=0;i<n;i+=2*w){if(late8())yield;const m=Math.min(n,i+w),e=Math.min(n,i+2*w);let p=i,q=m;for(let o=i;o<e;o++){if(late8())yield;b[o]=p<m&&(q>=e||v[a[p]]<=v[a[q]])?a[p++]:a[q++];}}const c=a;a=b;b=c;}if(late())yield;
 return Array.from(a);
});
FLESH.beside=(name,make)=>{const away=MODELS.away(name,make);let got=null,job=null;return(ms=1e9)=>{const t0=performance.now();if(!got&&ms<1e9&&t0>TURN.end)return null;if(!got)job=job||away();while(!got&&performance.now()-t0<ms){const r=job.next();if(r.done)got=r.value;if(got&&ms<1e9&&performance.now()-t0>1)return null;}return got;};};
yield;FLESH.tile=(()=>{
 let tex=null;
 function*make(){
 const N=512,d=new Uint8Array(4*N*N),sat=x=>(x<0?0:x>1?1:x),sm=x=>{x=sat(x);return x*x*(3-2*x);};
 const hash=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1442695041)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
 const vn=(x,y,px,py,s)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,f=a*a*(3-2*a),g=b*b*(3-2*b),i0=(i%px+px)%px,j0=(j%py+py)%py,i1=(i0+1)%px,j1=(j0+1)%py,q=hash(i0,j0,s),r=hash(i1,j0,s),t=hash(i0,j1,s),w=hash(i1,j1,s);return q+(r-q)*f+(t-q)*g+(q-r-t+w)*f*g;};
 for(let y=0,k=0;y<N;y++){if(y%4===0)yield 0;for(let x=0;x<N;x++,k+=4){
 const X=x/N,Y=y/N,wx=.012*(vn(X*9,Y*9,9,9,5)-.5)*4,wy=.012*(vn(X*9,Y*9,9,9,6)-.5)*4;let a=9,b=9;const cx=(X+wx)*18,cy=(Y+wy)*15,i=Math.floor(cx),j=Math.floor(cy);
 for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const ci=((i+u)%18+18)%18,cj=((j+v)%15+15)%15,q=Math.hypot(i+u+.5+.85*(hash(ci,cj,3)-.5)-cx,j+v+.5+.85*(hash(ci,cj,8)-.5)-cy);if(q<a){b=a;a=q;}else if(q<b)b=q;}
 const z=Math.min(X*2%1,1-X*2%1),wide=.16+.16*sm(1-z/.07)+.10*sm(1-Math.abs(z-.5)/.05);d[k]=255*sm(1.25-(b-a)/wide);
 const warp=2.6*vn(X*5,Y*5,5,5,21)+.8*vn(X*14,Y*14,14,14,22),fork=Math.atan2(vn(X*7,Y*7,7,7,23)-.5,vn(X*7,Y*7,7,7,24)-.5);d[k+1]=255*(.5+.5*Math.sin(2*Math.PI*(50*Y+warp*1.1)+fork));
 d[k+2]=255*sat(.5+1.1*(.5*vn(X*10,Y*90,10,90,31)+.3*vn(X*16,Y*180,16,180,32)+.2*vn(X*5,Y*40,5,40,33)-.5));d[k+3]=255*(.55*vn(X*6,Y*6,6,6,41)+.3*vn(X*17,Y*17,17,17,42)+.15*vn(X*40,Y*40,40,40,43));
 }}
 tex=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;tex.name='ht_cell tile';return tex;
 }
 return FLESH.beside('flesh/ht_cell tile',make);
})();
yield;FLESH.store=(()=>{
 const all={};
 function*make(arm){
 const N=512,S=arm?2.6:2.0,H=1.5,px=S/N,py=H/N,h=new Float32Array(N*N),d=new Uint8Array(4*N*N);let seed=arm?77:31;const rnd=()=>{seed=Math.imul(seed^seed>>>15,2246822519)+40503|0;return((seed^seed>>>13)>>>0)/4294967296;},w=i=>((i%N)+N)%N;
 const ball=(x,y,r,z=0,flat=1)=>{const i0=Math.ceil((x-r)/px),i1=Math.floor((x+r)/px),j0=Math.ceil((y-r)/py),j1=Math.floor((y+r)/py);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const a=i*px-x,b=j*py-y,q=r*r-a*a-b*b;if(q>0){const k=w(j)*N+w(i),v=z+flat*Math.sqrt(q);if(v>h[k])h[k]=v;}}};
 const way=(P,r0,r1,wob=0,z=0)=>{for(let n=0;n+1<P.length;n++){const[a,b]=P[n],[c,e]=P[n+1],l=Math.hypot(c-a,e-b),m=Math.max(1,Math.ceil(l/(.3*Math.min(r0,r1))));for(let i=0;i<=m;i++){const s=i/m,u=(n+s)/(P.length-1);ball(a+(c-a)*s,b+(e-b)*s,(r0+(r1-r0)*u)*(1+wob*Math.sin(u*23+b*40)),z);}}};
 const lines=Math.round(H/(arm? .100:.125)),at=(n,x)=>{const k=((n%lines)+lines)%lines;return(n+.5+.34*Math.sin(x*5.1+k*2.4)+.22*Math.sin(x*11.0+k*4.1)+.30*(((k*7919)%13)/13-.5))*H/lines;},half=S/2,tub=arm? .0125:.0145,cuff=arm? .125:.115,T=arm?[half-.80,half+.80]:[0];
 const run=(n,x0,x1,r)=>{const P=[],m=Math.max(3,Math.ceil((x1-x0)/.035));for(let i=0;i<=m;i++){const x=x0+(x1-x0)*i/m;P.push([x,at(n,x)]);}way(P,r,r,.14);};
 for(let n=0;n<lines;n++){
 yield 0;const r=tub*(.85+.35*rnd());
 if(arm){run(n,T[0]+.09,half-cuff+.03,r);run(n,half+cuff-.03,T[1]-.09,r);run(n,-(S-T[1])+.09,T[0]-.09,r*.95);}
 else{if(rnd()<.86)run(n,.10,half-cuff+.03,r);if(rnd()<.86)run(n,half+cuff-.03,S-.10,r);if(rnd()<.35)run(n,-.12,.12,r);}
 for(const[a,b]of arm?[[T[0]+.12,half-cuff],[half+cuff,T[1]-.12],[-.42,.42]]:[[.14,half-cuff],[half+cuff,S-.14]])for(let q=0;q<1;q++)if(rnd()<.55){const x=a+(b-a)*rnd(),e=x+(rnd()<.5?-1:1)*(.05+.07*rnd()),u=e-x,y0=at(n,x),y1=at(n+1,e);way([[x-.3*u,at(n,x-.3*u)],[x+.12*u,y0+.16*(y1-y0)],[x+.5*u,(y0+y1)/2],[x+.88*u,y1-.16*(y1-y0)],[e+.3*u,at(n+1,e+.3*u)]],tub*.85,tub*.85);}
 }
 {const R=4,C=Math.round(H/.112),hole=[];for(let i=0;i<R;i++)for(let j=0;j<C;j++)hole.push([half+((i+.5)/R-.5)*2*cuff+.034*(rnd()-.5),(j+(i%2)*.5+.46*(rnd()-.5))*H/C,.016+.012*rnd()]);
 const e0=y=>.020*Math.sin(y/H*6*Math.PI)+.014*Math.sin(y/H*22*Math.PI+1);
 for(let j=0;j<N;j++){if(j%8===0)yield 0;const y=j*py,a=half-cuff+e0(y),b=half+cuff+e0(H-y);for(let i=Math.floor((half-cuff-.05)/px);i<(half+cuff+.05)/px;i++){const x=i*px;let e=Math.min(x-a,b-x);if(e<=0)continue;for(const q of hole){let dy=Math.abs(y-q[1]);dy=Math.min(dy,H-dy);if(dy<.06)e=Math.min(e,Math.hypot(x-q[0],dy)-q[2]);}if(e>0){const s=Math.min(1,e/.016),v=.026*Math.sqrt(s*(2-s)),k=j*N+w(i);if(v>h[k])h[k]=v;}}}}
 for(const t of T){
 yield 0;const rT=arm? .019:.044,off=rT+(arm? .032:.030),wig=y=>.012*Math.sin(y/H*4*Math.PI)+.008*Math.sin(y/H*14*Math.PI+2);for(let y=0;y<H;y+=.006)ball(t+wig(y),y,rT*(1+.16*Math.sin(y/H*26*Math.PI)),.012);
 for(const e of[-1,1]){let y=rnd()*.1;const end=y+H;while(y<end-.05){const l=Math.min((arm? .20:.26)*(.6+.8*rnd()),end-y),r=arm? .031:.029,on=arm?rnd()<.97:rnd()<.82;if(on)for(let s=r*.8;s<l-r*.8;s+=.008)ball(t+e*off+wig(y+s),y+s,r*(.94+.10*Math.sin(s*60)),.004);y+=l+(arm? .006:.05*rnd());}}
 }
 const m=new Float32Array(N*N),f=new Float32Array(N*N);for(let k=0;k<N*N;k++)m[k]=h[k]>0?1:0;const blur=(a,b,st,n)=>{for(let j=0;j<N;j++){let s=0;const q=(i)=>(st===1?j*N+w(i):w(i)*N+j);for(let i=-n;i<=n;i++)s+=a[q(i)];for(let i=0;i<N;i++){b[q(i)]=s/(2*n+1);s+=a[q(i+n+1)]-a[q(i-n)];}}};
 blur(m,f,1,7);yield 0;blur(f,m,2,9);yield 0;const by=v=>Math.max(0,Math.min(255,v));
 for(let j=0;j<N;j++){if(j%16===0)yield 0;for(let i=0;i<N;i++){const k=j*N+i,v=h[k],a=(h[j*N+w(i-1)]-h[j*N+w(i+1)])/(2*px),b=(h[w(j-1)*N+i]-h[w(j+1)*N+i])/(2*py);d[4*k]=by(127.5+80*a);d[4*k+1]=by(127.5+80*b);d[4*k+2]=v>0?by(255*v/.024):0;d[4*k+3]=by(v>0?170+85*Math.min(1,v/.045):255*(1-.95*m[k]));}}
 const tex=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;tex.name='calcium store '+(arm?'arm':'heart');return tex;
 }
 const get=arm=>all[arm?1:0]||(all[arm?1:0]=FLESH.beside('flesh/calcium store '+(arm?'arm':'heart'),()=>make(arm)));return(arm,ms)=>get(arm)(ms);
})();
yield;FLESH.fur=(()=>{
 let tex=null;
 function*make(){
 const N=512,C=34,d=new Uint8Array(4*N*N),h=new Float32Array(N*N),l=new Float32Array(N*N),rnd=(i,j,s)=>{let v=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,1442695041)|0;v=Math.imul(v^v>>>13,1274126177);return((v^v>>>16)>>>0)/4294967296;},w=(i,n)=>((i%n)+n)%n;
 const vn=(x,y,n,s)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,f=a*a*(3-2*a),g=b*b*(3-2*b),q=rnd(w(i,n),w(j,n),s),r=rnd(w(i+1,n),w(j,n),s),t=rnd(w(i,n),w(j+1,n),s),u=rnd(w(i+1,n),w(j+1,n),s);return q+(r-q)*f+(t-q)*g+(q-r-t+u)*f*g;};
 for(let y=0;y<N;y++){if(y%4===0)yield 0;for(let x=0;x<N;x++){
 const X=x/N*C,Y=y/N*C,i=Math.floor(X),j=Math.floor(Y);let best=0;
 for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const p=w(i+u,C),q=w(j+v,C),r=.30+.55*rnd(p,q,9)**1.6,dx=i+u+.5+.8*(rnd(p,q,3)-.5)-X,dy=j+v+.5+.8*(rnd(p,q,8)-.5)-Y,e=1-(dx*dx+dy*dy)/(r*r);if(e>0)best=Math.max(best,Math.sqrt(e)*r);}
 const lump=.6*vn(X/C*5,Y/C*5,5,21)+.4*vn(X/C*13,Y/C*13,13,22);l[y*N+x]=lump;h[y*N+x]=best+.9*lump+.12*vn(X*3,Y*3,3*C,23);
 }}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=4*(y*N+x),q=v=>Math.max(0,Math.min(255,127.5+420*v));d[k]=q(h[y*N+w(x+N-1,N)]-h[y*N+w(x+1,N)]);d[k+1]=q(h[w(y+N-1,N)*N+x]-h[w(y+1,N)*N+x]);d[k+2]=255*Math.min(1,h[y*N+x]/1.5);d[k+3]=255*l[y*N+x];}
 tex=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;tex.name='skins from near';return tex;
 }
 return FLESH.beside('flesh/skins from near',make);
})();
yield;FLESH.lobes=(()=>{
 const B=[[.10,.10,.62],[.52,-.28,.42],[.34,.46,.40],[-.55,-.12,.38]];
 const at=(x,y,k=0)=>{let g=-9,sum=0,tx=0,ty=0,hh=0;B.forEach(([a,b,c],i)=>{const dx=x-a,dy=.82*(y-b),r=c*(.94+.12*((k*13+i*.37)%1)),q=1-(dx*dx+dy*dy)/(r*r);g=Math.max(g,q);if(q<=0)return;const w=r*Math.sqrt(q),w3=w*w*w;tx+=w3*dx/r;ty+=w3*dy/r;hh+=w3*Math.sqrt(q);sum+=w3;});return sum?[g,tx/sum,ty/sum,hh/sum]:[g,0,0,0];};
 const edge=n=>Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI,c=Math.cos(a),s=Math.sin(a);let r=1.1;while(r>.1&&at(.04+r*c,.04+r*s)[0]<0)r-=.01;return[.04+r*1.02*c,.04+r*1.02*s];});
 return{B,at,edge};
})();
yield;FLESH.ropes=(()=>{
 let tex=null;
 function*make(){
 const N=512,d=new Uint8Array(4*N*N),Q=128,h1=n=>{const x=Math.sin(n*12.9898)*43758.5453;return x-Math.floor(x);},sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},by=v=>Math.max(0,Math.min(255,255*v)),st=Math.PI/9;
 for(let j=0;j<N;j++){if(j%4===0)yield 0;for(let i=0;i<N;i++){
 const k=4*(j*N+i);let r=.5,g=.5,b=.5,a=.5;
 if(j<Q){
 const x=(i+.5)/N*171.6,w=Math.asin((j+.5)/Q*2-1);let best=0,tx=0,ty=0;
 for(let q=-1;q<2;q++){const R0=Math.floor(x/14.3)+q,a0=R0*st,c1=Math.round((w-a0)/(3*st)),key=((R0%12)+12)%12*3.7+(((R0+3*c1)%18)+18)%18*17.3,dx=(x-(R0+.5+(h1(key)-.5)*.35)*14.3)/7.4,dy=(w-c1*3*st-a0)*11/5.2,e=1-dx*dx-dy*dy;if(e>best){best=e;tx=dx;ty=dy;}}
 const knob=sm(0,.35,best);r+=.5*tx*knob;g+=.5*ty*knob;b=(.62+.75*best)/2;
 }else if(j<2*Q){
 const s=(i+.5)/N*26,v=(j-Q+.5)/Q*2-1,two=v-.42*Math.sin(s/13*Math.PI),up=two>0?1:-1,dx=((s+(up>0?0:.5))%1-.5)*2,dy=(Math.abs(two)-.45)*2.1,q=dx*dx+dy*dy,wide=.5+.5*Math.cos(s/13*2*Math.PI);
 r+=.5*Math.max(-1,Math.min(1,dx));g+=.5*Math.max(-1,Math.min(1,dy*up));b=(1.12-.62*sm(.35,1.25,q))*(.74+.36*wide)/2;
 }else{
 const two=i>=256?1:0,x=((i%256)+.5-128)/128/.976,y=(j-256+.5-128)/128/.976,[,tx,ty,hh]=FLESH.lobes.at(x,y,two*.37+.1),bx=Math.sin(x*13+3*Math.sin(y*7+two*9)),bz=Math.sin(y*14+3*Math.sin(x*8+two*5));
 r+=.5*(tx+.13*bx);g+=.5*(ty+.13*bz);b=hh;a=(.86+.20*hh+.05*(bx+bz))/1.25;
 }
 d[k]=by(r);d[k+1]=by(g);d[k+2]=by(b);d[k+3]=by(a);
 }}
 tex=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);tex.wrapS=THREE.RepeatWrapping;tex.wrapT=THREE.ClampToEdgeWrapping;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=2;tex.needsUpdate=true;tex.name='threads and motors';return tex;
 }
 return FLESH.beside('flesh/threads and motors',make);
})();
yield;FLESH.meat=(()=>{
 let tex=null;
 function*make(){
 const N=512,C=20,d=new Uint8Array(4*N*N),h=new Float32Array(N*N),rnd=(i,j,s)=>{let v=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,1442695041)|0;v=Math.imul(v^v>>>13,1274126177);return((v^v>>>16)>>>0)/4294967296;},w=i=>((i%C)+C)%C;
 for(let y=0;y<N;y++){if(y%4===0)yield 0;for(let x=0;x<N;x++){
 const X=x/N*C,Y=y/N*C,i=Math.floor(X),j=Math.floor(Y);let a=9,bx=0,by=0,bs=0,ci=0,cj=0;const P=[];
 for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){const p=w(i+u),q=w(j+v),dx=i+u+.5+.5*(q&1)-.25+.62*(rnd(p,q,3)-.5)-X,dy=j+v+.5+.62*(rnd(p,q,8)-.5)-Y,r=dx*dx+dy*dy,s=.20*(rnd(p,q,11)-.5)+.16*(rnd(w(p>>2),w(q>>2),12)-.5);P.push([dx,dy,s]);if(r-s<a){a=r-s;bx=dx;by=dy;bs=s;ci=p;cj=q;}}
 let e=9;for(const[px,py,ps]of P){const lx=px-bx,ly=py-by,l=Math.hypot(lx,ly);if(l>1e-6)e=Math.min(e,((bx+px)*.5*lx+(by+py)*.5*ly+.5*(bs-ps))/l);}
 const k=4*(y*N+x),s=Math.min(1,Math.max(0,(e-.012)/.075)),t=Math.min(1,Math.max(0,(rnd(ci,cj,5)<.45? .70:.30)+.5*(rnd(ci,cj,9)-.5)));h[y*N+x]=s*s*(3-2*s)*(1+.5*t)+.55*(rnd(ci,cj,6)-.5)*bx+.55*(rnd(ci,cj,7)-.5)*by;d[k+2]=255*s*s*(3-2*s);d[k+3]=255*t;
 }}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=4*(y*N+x),q=v=>Math.max(0,Math.min(255,127.5+150*v));d[k]=q(h[y*N+(x+N-1)%N]-h[y*N+(x+1)%N]);d[k+1]=q(h[(y+N-1)%N*N+x]-h[(y+1)%N*N+x]);}
 tex=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;tex.name='mu_cut fibres';return tex;
 }
 return FLESH.beside('flesh/mu_cut fibres',make);
})();
yield;FLESH.unit=(()=>{
 const all={},OF={ht_cell:{H:1,rest:2200,thin:1000,k:.953},mu_cell:{H:1.3,rest:2600,thin:1240,k:1}},sm=FLESH.smooth;
 const hs=(...v)=>{const a=[12.9898,78.233,37.719,9.151],x=(Math.sin(v.reduce((s,q,i)=>s+q*a[i],0)+4.1)*43758.5453)%1;return x<0?x+1:x;};
 const HERO=[-26,0],SIX=[[26,0],[13,22.5],[13,-22.5],[-13,22.5],[-13,-22.5],[-26,0]],WALL=108,TOP=72,furrow=y=>-112+230*sm((Math.abs(y+26)-92)/200);
 function*make(file,{H,rest,thin,k}){
 const G0=file.geo('cell'),[lo,size]=G0.userData.box,at=G0.attributes,P0=at.position.array,K0=at.aKind.array,I0=G0.index.array,n0=P0.length/3,[Fx,Fy,Fz]=file.meta.fall,M=file.meta.mline,FN=1000*(Fx-M);
 const X=i=>lo[0]+size[0]*P0[3*i]/65535-M,Y=i=>lo[1]+size[1]*P0[3*i+1]/65535-Fy,Z=i=>lo[2]+size[2]*P0[3*i+2]/65535-Fz;
 const has=new Map();for(let i=0;i<n0;i++)if(K0[4*i]===0&&K0[4*i+3]>200){const c=K0[4*i+2];has.set(c,(has.get(c)||0)+1);}const own=[...has].sort((a,b)=>b[1]-a[1])[0][0];
 const ours=i=>K0[4*i]===0&&K0[4*i+2]===own&&Math.hypot(Y(i),Z(i))<2.2;yield;
 const NB=48,ends=[[],[]];let cy=0,cz=0;for(let i=0;i<n0;i++)if(ours(i)&&K0[4*i+3]<200&&K0[4*i+1]<60){const x=X(i),e=Math.abs(x)-H;if(e>-.02&&e<.5)ends[x>0?1:0].push([Y(i),Z(i)]);}
 {const q=ends[0].concat(ends[1]),a=q.map(p=>p[0]),b=q.map(p=>p[1]);cy=(Math.min(...a)+Math.max(...a))/2;cz=(Math.min(...b)+Math.max(...b))/2;}
 const rim=q=>{const r=new Array(NB).fill(0);for(const[y,z]of q){const t=Math.atan2(z-cz,y-cy)/(2*Math.PI)*NB,d=Math.hypot(y-cy,z-cz);for(let j=Math.floor(t);j<Math.floor(t)+2;j++){const b=(j+2*NB)%NB;r[b]=Math.max(r[b],d);}}
 const o=r.slice();for(let b=0;b<NB;b++)if(!o[b]){let a=1,c=1;while(!r[(b-a+NB)%NB]&&a<NB)a++;while(!r[(b+c)%NB]&&c<NB)c++;o[b]=(r[(b-a+NB)%NB]*c+r[(b+c)%NB]*a)/(a+c);}return o;};
 const even=r=>r.map((v,b)=>(r[(b+NB-1)%NB]+2*v+r[(b+1)%NB])/4),A=even(rim(ends[0])),B=even(rim(ends[1])),mid=A.map((v,b)=>(v+B[b])/2),of=(r,t)=>{const u=((t/(2*Math.PI)*NB)%NB+NB)%NB,i=Math.floor(u),f=u-i;return r[i%NB]*(1-f)+r[(i+1)%NB]*f;};
 const Cy=1000*k*cy,Cz=1000*k*cz,deepR=(y,z)=>{const t=Math.atan2(z-Cz,y-Cy);return Math.min(1000*k*of(mid,t)-Math.hypot(y-Cy,z-Cz),TOP-z);},deepL=(y,z)=>Math.min(deepR(y,z),furrow(y)-z);yield;
 const p=[],nn=[],kd=[],bake=[],idx=[],add=(x,y,z,a,b,c,kind,open,side=0)=>{p.push(x,y,z);nn.push(a,b,c);kd.push(kind,side,own,0);bake.push(open,open,0,0);return n0+p.length/3-1;};
 const Pn=Uint16Array.from(P0),px=x=>Math.round(65535*(x+M-lo[0])/size[0]),In=[],Out=[[],[],[],[],[]],Plain=[],reach9=[6,9.2,12],brush9=I0.length-3*(file.meta.brush||0),far9=file.meta.far||0,F9=FN/1000;{const moved=new Uint8Array(n0),who=new Uint8Array(n0);for(let i=0;i<n0;i++)if(ours(i))who[i]=Math.abs(X(i))<H-.02?2:1;yield;
 for(let t=0;t<I0.length;t+=3){const a=I0[t],b=I0[t+1],c=I0[t+2],p9=who[a],q9=who[b],r9=who[c];if(far9&&K0[4*a]!==1)Plain.push(a,b,c);if(p9&&q9&&r9){if(p9+q9+r9===6)continue;if(p9>1)moved[a]=1;if(q9>1)moved[b]=1;if(r9>1)moved[c]=1;}{const r=Math.hypot(X(a)-F9,Y(a),Z(a));(r<4.6?In:Out[r<reach9[0]?0:r<reach9[1]?1:r<reach9[2]?2:(far9?r<far9:t<brush9)?3:4]).push(a,b,c);}if(t%24000===0)yield;}for(let i=0;i<n0;i++)if(moved[i])Pn[3*i]=px(X(i)<0?-H-.03:H+.03);}yield;
 {const NX=25,NA=44,DEEP=66,f=(x,y,z)=>(x<WALL/1000?deepL:deepR)(1000*k*y,1000*k*z),rows=[];const xs=[];for(let i=0;i<=NX;i++)xs.push(-H+.02+(2*H-.04)*i/NX);for(const x of[WALL/1000-.002,WALL/1000+.012]){let j=0;while(xs[j]<x)j++;xs.splice(j,0,x);}
 for(const x of xs){const r=[];for(let j=0;j<=NA;j++){const t=Math.PI*(-.22+1.44*j/NA),c=Math.cos(t),s=Math.sin(t);let q=0,e=.9;for(let g=0;g<14;g++){const m=(q+e)/2;if(f(x,cy+c*m,cz+s*m)>DEEP)q=m;else e=m;}r.push([x,cy+c*q,cz+s*q]);}rows.push(r);if(rows.length%2===0)yield;}
 const V=rows.map((r,i)=>r.map((v,j)=>{const a=rows[Math.min(i+1,rows.length-1)][j],b=rows[Math.max(i-1,0)][j],c=r[Math.min(j+1,NA)],d=r[Math.max(j-1,0)],u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],w=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;return add(...v,n[0]/l,n[1]/l,n[2]/l,6,105);}));
 for(let i=0;i+1<V.length;i++)for(let j=0;j<NA;j++)idx.push(V[i][j],V[i][j+1],V[i+1][j],V[i][j+1],V[i+1][j+1],V[i+1][j]);}
 yield;
 const ring=(r,x,kind,open,side=0,nx=0)=>{const o=[];for(let b=0;b<NB;b++){const t=2*Math.PI*b/NB,c=Math.cos(t),s=Math.sin(t);o.push(add(x,cy+c*r[b],cz+s*r[b],nx,nx?0:c,nx?0:s,kind,open,side));}return o;};
 [[A,-1],[B,1]].forEach(([r,e])=>{const w=.034,o=r.map((v,b)=>{const s=Math.sin(2*Math.PI*b/NB),m=(TOP+10)/1000/k-cz;return Math.min(v-.006,s>.05?m/s:9);}),a=ring(o,e*H-w,7,235),b=ring(o,e*H+w,7,235);for(let i=0;i<NB;i++){const j=(i+1)%NB;idx.push(a[i],a[j],b[i],a[j],b[j],b[i]);}
 for(const g of[-1,1]){const x=e*H+g*w,f=ring(o,x,7,235,255,g),c=add(x,cy,cz,g,0,0,7,235,255);for(let i=0;i<NB;i++){const j=(i+1)%NB;idx.push(...(g<0?[c,f[j],f[i]]:[c,f[i],f[j]]));}}});
 const m=p.length/3,n=n0+m,G=new THREE.BufferGeometry(),wide=(a,k9,T,put)=>{const o=new T(k9*n);o.set(a);put(o,k9*n0);return o;};G.name=G0.name;G.userData=G0.userData;G.boundingBox=G0.boundingBox;G.boundingSphere=G0.boundingSphere;
 G.setAttribute('position',new THREE.BufferAttribute(wide(Pn,3,Uint16Array,(o,j)=>{for(let i=0;i<m;i++){o[j+3*i]=px(p[3*i]);o[j+3*i+1]=Math.round(65535*(p[3*i+1]+Fy-lo[1])/size[1]);o[j+3*i+2]=Math.round(65535*(p[3*i+2]+Fz-lo[2])/size[2]);}}),3,true));
 G.setAttribute('aN',new THREE.BufferAttribute(wide(at.aN.array,2,Int16Array,(o,j)=>{for(let i=0;i<m;i++){const a=nn[3*i],b=nn[3*i+1],c=nn[3*i+2],l=Math.abs(a)+Math.abs(b)+Math.abs(c);let u=a/l,v=b/l;if(c<0){const q=(1-Math.abs(v))*(u>=0?1:-1);v=(1-Math.abs(u))*(v>=0?1:-1);u=q;}o[j+2*i]=Math.round(32767*u);o[j+2*i+1]=Math.round(32767*v);}}),2,true));
 G.setAttribute('aCol',new THREE.BufferAttribute(wide(at.aCol.array,4,Uint8Array,(o,j)=>o.fill(128,j)),4,true));G.setAttribute('aBake',new THREE.BufferAttribute(wide(at.aBake.array,4,Uint8Array,(o,j)=>o.set(bake,j)),4,true));G.setAttribute('aKind',new THREE.BufferAttribute(wide(K0,4,Uint8Array,(o,j)=>o.set(kd,j)),4,false));G.setAttribute('aUv',new THREE.BufferAttribute(wide(at.aUv.array,2,Uint16Array,()=>{}),2,true));
 const Far=[].concat(...Out);{let c=idx.length+In.length;G.userData.tail=far9?0:Out[4].length;G.userData.rings=[[4.6,c]];Out.forEach((o,i)=>{c+=o.length;if(i<3)G.userData.rings.push([reach9[i]-.4,c]);else if(i===3&&far9)G.userData.rings.push([far9-.4,c]);});}G.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(idx.concat(In,Far,Plain)):new Uint16Array(idx.concat(In,Far,Plain)),1));G.userData.near9=idx.length+In.length;G.userData.all=G.userData.near9+Far.length;G.userData.plain=Plain.length;yield;
 const L={thick:[],thin:[],tie:[]},half=.5*rest,SHOW=66,shade=d=>Math.round(255*Math.min(1,.10+.90*Math.exp(-Math.max(d-12,0)/34)));
 const put=(to,an,a,b,kind,id,dl,dr,cut=0)=>{const c=an*half-FN,x0=a[0]+c,x1=b[0]+c,d=Math.hypot(Math.min(x0,x1)>0?Math.min(x0,x1):Math.max(x0,x1)<0?Math.max(x0,x1):0,(a[1]+b[1])/2,.6*(a[2]+b[2])/2);to.push([d,a[0],a[1],a[2],an,b[0],b[1],b[2],kind,Math.round(255*id),shade(dl),shade(dr),cut]);};
 const lit=(y,z)=>Math.sin(Math.atan2(z-Cz,y-Cy))>-.30,thick=[],thins=new Map(),key=(y,z)=>Math.round(2*y)+','+Math.round(2*z),six=new Set(SIX.map(([u,v])=>key(HERO[0]+u,HERO[1]+v)));
 for(let b=-34;b<60;b++)for(let a=-32;a<=32;a++){if(a===-32&&b%5===0)yield;if((a+b)%2===0){const y=HERO[0]+39*a,z=-22.5*b;if(deepR(y,z)>9)thick.push([y,z]);for(const[u,v]of SIX)if(deepR(y+u,z+v)>17)thins.set(key(y+u,z+v),[y+u,z+v]);}}
 for(const[y,z]of thick){
 if(y===HERO[0]&&z===HERO[1]||!lit(y,z))continue;const dl=deepL(y,z),dr=deepR(y,z),id=hs(y,z),left=dl>7;if(left?Math.min(dl,dr)>SHOW:false)continue;
 if(left)put(L.thick,0,[-800,y,z],[dr>SHOW?60:800,y,z],0,id,dl,dr);else put(L.thick,0,[WALL,y,z],[dr>SHOW?300:800,y,z],0,id,dl,dr,1);
 }yield;
 for(const[q,[y,z]]of thins){
 if(!lit(y,z))continue;const dl=deepL(y,z),dr=deepR(y,z),id=hs(y,z),mine=six.has(q),left=dl>15||mine;
 if(y===0&&z===0){put(L.thin,-1,[0,y,z],[thin,y,z],1,id,0,0,4);put(L.thin,-1,[0,y,z],[thin,y,z],1,id,0,0,5);}
 else if(left&&(Math.min(dl,dr)<SHOW||mine))put(L.thin,-1,[0,y,z],[mine&&z>1?thin-610:thin,y,z],1,id,mine?0:Math.max(dl,0),dr,mine&&z>1?2:0);
 if(dr<SHOW||!left||mine)put(L.thin,1,[-thin,y,z],[dr<SHOW?0:200-thin,y,z],1,id,mine?0:Math.max(dl,0),dr);
 }yield;
 for(const e of[-1,1])for(const[q,inn]of[[0,0],[1,15],[2,30]]){
 const arc=[];let s=0,was=null;for(let i=0;i<=720;i++){const t=Math.PI*(-.16+1.32*i/720),r=Math.min(1000*k*of(e<0?A:B,t)-4,Math.sin(t)>.05?(TOP+8-Cz)/Math.sin(t):9e9)-inn,y=Cy+r*Math.cos(t),z=Cz+r*Math.sin(t);if(was)s+=Math.hypot(y-was[0],z-was[1]);was=[y,z];if(s>=arc.length*17+(q%2)*8.5)arc.push([y,z]);}
 for(let i=0;i+1<arc.length;i++)for(const w of[-34,0,34]){const g=(i+q)%2?1:-1;put(L.tie,e,[w+g*15,...arc[i]],[w-g*15,...arc[i+1]],2,hs(i,w,e),inn+6,inn+6);}
 yield;
 }
 {const on=new Map(thick.filter(([y,z])=>lit(y,z)&&deepL(y,z)>7&&deepL(y,z)<50||y===HERO[0]&&z===HERO[1]).map(v=>[key(...v),v]));for(const[y,z]of on.values())for(const[u,v]of[[78,0],[39,22.5],[39,-22.5],[0,45]]){const o=on.get(key(y+u,z+v));if(!o||u===78&&on.has(key(y+39,z+22.5)))continue;const l=Math.hypot(u,v),a=7/l;for(const w of[-44,-22,0,22,44])put(L.tie,0,[w,y+u*a,z+v*a],[w,y+u*(1-a),z+v*(1-a)],3,hs(y,z,w),Math.max(6,deepL(y+u/2,z+v/2)),20);}}
 yield;
 const RING=[0];for(let i=0;i<12;i++)RING.push(150*1.6**i);const step=d=>{let i=12;while(i&&reach9[i]>d)i--;return i;};
 const pack=Q=>{const s=Q.map(q=>step(q[0])),O=Q.map((q,i)=>i).sort((i,j)=>s[i]-s[j]||Q[j][3]-Q[i][3]),k=O.length,r={A:new Int16Array(4*k),B:new Int16Array(4*k),C:new Uint8Array(4*k),D:new Int16Array(k)};O.forEach((i,n)=>{const q=Q[i];for(let j=0;j<4;j++){r.A[4*n+j]=Math.round(q[1+j]);r.B[4*n+j]=Math.round(q[5+j]);r.C[4*n+j]=q[9+j];}r.D[n]=reach9[s[i]];});return r;};
 const o={G};for(const q in L){o[q]=pack(L[q]);yield;}o.info={own,cy,cz,thick:L.thick.length,thin:L.thin.length,tie:L.tie.length,dropped:(I0.length-In.length-Far.length)/3};return o;
 }
 const get=(name,ms=1e9)=>(all[name]||(all[name]=FLESH.beside('flesh/unit '+name,()=>make(FLESH.file(name),OF[name]))))(ms);
 return Object.assign(get,{HERO,SIX,WALL,OF,hs,furrow});
})();
FLESH.cell=inSlices(function*(K,name,o){
 const{THREE}=K;if(late())yield;const INK=FLESH.INK;if(late())yield;const set=K.newSet(name);if(late())yield;const fx=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS[name].world);if(late())yield;const G=o.geo||FLESH.unit(o.model).G;if(late())yield;const val=v=>({value:v});if(late())yield;
 set.mood=o.mood;if(late())yield;
 const uBeat=val(new THREE.Vector4(1,1,0,0));if(late())yield;const uSink=val(0);if(late())yield;const uOpen=val(1);if(late())yield;const uGrow=val(1);if(late())yield;const uEdge=val(o.soft?1:0);if(late())yield;const uFall=val(new THREE.Vector3(HT.mline,HT.fall[1],HT.fall[2]));if(late())yield;const uPress=val(new THREE.Vector4(1,1,2.4,3.8));if(late())yield;
 const LIE='if (aKind.x > 0.5 && aKind.x < 1.5) p.z -= 0.9 * (1.0 - uGrow); if (aKind.x > 4.5 && aKind.x < 5.5) { float y8 = p.y - uFall.y, m8 = 0.35 + 0.05 * (p.x + 21.0); p.x = -21.0 + (p.x + 21.0) * (0.30 + 0.70 * uOpen); p.y = uFall.y + m8 + (y8 - m8) * uOpen; float y7 = p.y - uFall.y; p.z += (y8 * y8 - y7 * y7) / 56.0; if (uOpen < 0.02) on = 0.0; } { vec2 d9 = p.xy - uFall.xy; float y9 = clamp(d9.y, -14.0, 16.0), w9 = max(smoothstep(1.3, 4.5, abs(d9.y)), smoothstep(6.0, 12.0, abs(d9.x))); p.z += w9 * (-0.08 + 0.0500 * y9 + 0.00436 * y9 * y9); n = normalize(n - vec3(0.0, w9 * (0.0500 + 0.0087 * y9) * n.z, 0.0)); if (aKind.x < 4.5 && w9 > 0.0) p.z -= 0.8 * w9 * smoothstep(-0.25, 0.9, htTear(vRest.xy, vec4(-21.0, -2.6, 33.0, 13.2))); } ';if(late())yield;
 const m=FX.solid(set,{geo:G,uv:true,rough:.45,wrap:.18,thin:.5,uniforms:{uBeat,uFall,uSink,uOpen,uGrow,uEdge,uPress,uTile:val(FLESH.tile()),uFur:val(FLESH.fur()),uStore:val(FLESH.store(!!o.arm,1e9))},
 head:`#ifdef attribute
attribute vec4 aKind;
${o.arm?HT.TEAR.replace('0.110','0.050'):''}
#endif
${FLESH.LOW}uniform float uOpen, uGrow; uniform vec4 uBeat; uniform vec3 uFall; flat varying vec3 vAx; varying float vSunk; varying highp float vPx; varying highp vec4 vKn; varying highp vec3 vRest;
`,fhead:`uniform sampler2D uTile, uFur, uStore; uniform float uSink, uEdge;
${FLESH.FUR}float bandAt(highp float x, highp float w, float a) { return clamp((w - abs(x)) / a + 0.5, 0.0, 1.0); }
`,move:'vKn = aKind; vRest = p; vSunk = aKind.w / 255.0; '+(o.lie||(o.arm?LIE:''))+'p = uFall + (p - uFall) * vec3(uBeat.x, uBeat.y, uBeat.y); n = normalize(n / vec3(uBeat.x, uBeat.y, uBeat.y));',last:'vAx = normalize(A[0]); vPx = length(eye - vP) / (uPx * projectionMatrix[1][1] * length(A[0])); '+FLESH.LOWED,
 body:`
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(N, vAx)); float nV = dot(N, V), px = vPx * 0.7 * sqrt(1.0 + 1.0 / max(nV * nV, 0.06)), chance = vKn.z / 255.0, cut = smoothstep(90.0, 200.0, vKn.y), close = 1.0 - smoothstep(0.0032, 0.0085, px); vec3 an = abs(N); vec2 on = an.z > max(an.x, an.y) ? vRest.xy : an.y > an.x ? vRest.xz : vRest.yz; float across = an.z > an.y ? vRest.y : vRest.z; cut *= vKn.x > 0.5 ? smoothstep(0.15, 0.45, N.z) : smoothstep(0.40, 0.65, abs(dot(N, vAx)));

if (vKn.x < 0.5) {


float ph = vUv.x * 64.0, f = fract(ph), n9 = floor(ph), L = uBeat.z, z = min(f, 1.0 - f) * L, mid = 0.5 * L - z, v = across, a = max(px, 0.008), fine = 1.0 - smoothstep(0.007, 0.018, px), grow = 1.0 - smoothstep(0.014, 0.034, px);
${o.arm?`
float far9 = smoothstep(0.006, 0.028, px); vec4 t = px < 0.016 ? mix(texture2D(uTile, vec2(ph * 1.1, v * 0.55)), vec4(0.5), smoothstep(0.010, 0.016, px)) : vec4(0.5), t9 = texture2D(uTile, vec2(ph * 0.27 + chance * 5.0, v * 0.095 + chance * 3.0)); float jag = (t.b - 0.5) * 0.10 * fine + (t9.b - 0.5) * 0.095 + (t.a - 0.5) * 0.030, ae = max(px, 0.010) + 0.050 + 0.070 * far9;
float A = bandAt(mid, 0.80 + jag, ae), Z = bandAt(z + 0.18 * jag, 0.036 + 0.05 * abs(jag), a + 0.012) * min(1.0, 0.085 / a), M = bandAt(mid + 0.2 * jag, 0.030, a + 0.016) * min(1.0, 0.060 / a), H = bandAt(mid, max(0.5 * L - 1.24 + 0.5 * jag, 0.05), ae); A = A * A * (3.0 - 2.0 * A); H *= A;
float own9 = fract(chance * 37.7); vec3 dk = mix(vec3(0.250, 0.040, 0.048), vec3(0.315, 0.066, 0.060), own9), pl = mix(vec3(0.480, 0.240, 0.205), vec3(0.545, 0.305, 0.258), fract(chance * 91.3)); pl = mix(dk, pl, 0.60 - 0.24 * far9);
vec3 c = mix(pl, dk, A); c = mix(c, vec3(0.345, 0.098, 0.100), H * (0.7 - 0.4 * far9)); c = mix(c, vec3(0.150, 0.026, 0.050), M * (0.6 - 0.5 * far9)); c = mix(c, vec3(0.088, 0.016, 0.034), Z * (0.92 - 0.20 * far9)); vec3 band = c;
c *= 0.80 + 0.40 * t9.b;
if (fine > 0.0) { float w9 = 0.005 * (t.g - 0.5), l9 = 0.5 + 0.5 * cos((v + w9) * 161.0), l8 = 0.5 + 0.5 * cos((v + w9) * 322.0); c *= mix(1.0, mix(0.62 + 0.62 * l8, 0.55 + 0.80 * l9, A) + 0.10, fine * (1.0 - 0.7 * Z)); m.n = normalize(N + T * (sin((v + w9) * 161.0) * 0.36 * fine * A)); }
c *= (0.90 + 0.20 * t.b) * (0.76 + 0.46 * fract(chance * 53.1)) * mix(1.0, 0.72 + 0.32 * smoothstep(0.15, 0.90, dot(N, V)), far9); m.open = mix(m.open, 1.0, 0.30);
m.coat = 0.16; m.rough = 0.56; if (far9 < 1.0) { float s9 = sign(f - 0.5), e9 = (mid - 0.80 - jag) / (0.05 + 0.6 * px), e8 = z / (0.035 + 0.6 * px); m.n = normalize(m.n + vAx * (s9 * (0.13 * exp(-e9 * e9) - 0.45 * exp(-(e8 - 1.0) * (e8 - 1.0) * 2.0)) * (1.0 - far9) * (1.0 - cut)) + T * ((t9.b - 0.5) * 0.35 * (1.0 - far9))); }
`:`  vec4 t = texture2D(uTile, vec2(ph * 1.1, v * 0.55)); float jag = (t.a - 0.5) * 0.024;
float A = bandAt(mid, 0.80 + jag, a + 0.010), Z = bandAt(z + 0.5 * jag, 0.045, a) * min(1.0, 0.11 / a), M = bandAt(mid, 0.030, a) * min(1.0, 0.060 / a), H = bandAt(mid, max(0.5 * L - ${o.arm?'1.24':'1.0'}, 0.05), a + 0.012) * A;
vec3 c = mix(${INK.pale}, ${INK.dark}, A); c = mix(c, ${INK.mid}, H * 0.85); c = mix(c, ${INK.line}, M * 0.80); c = mix(c, mix(vec3(0.150, 0.058, 0.172), ${INK.disc}, smoothstep(0.0003, 0.0016, px)), Z * 0.96); vec3 band = c;

if (fine > 0.0) { float w9 = 0.005 * (t.g - 0.5), l9 = 0.5 + 0.5 * cos((v + w9) * 161.0), l8 = 0.5 + 0.5 * cos((v + w9) * 322.0); c *= mix(1.0, mix(0.62 + 0.62 * l8, 0.55 + 0.80 * l9, A) + 0.10, fine * (1.0 - 0.7 * Z)); m.n = normalize(N + T * (sin((v + w9) * 161.0) * 0.36 * fine * A)); }
c *= (0.90 + 0.20 * t.b) * (0.93 + 0.14 * chance); m.coat = 0.16; m.rough = 0.56; m.n = normalize(m.n + vAx * ((Z * sign(f - 0.5)) * -0.30 * (1.0 - fine)));
`}  float store = 0.0, tube9 = 0.0, shade = 1.0, lace = 0.0; ${o.arm?'if (uBeat.w > 0.0) ':''}{ float bare9 = ${o.bare||`step(abs(vRest.x + 20.0 - (f - 0.5) * ${o.sar.toFixed(1)}), ${(o.sar*1.2).toFixed(2)}) * step(242.5, chance * 255.0)`};
${o.arm?`    lace = smoothstep(0.0, 0.16, textureLod(uTile, vec2(ph * 0.050 + chance * 3.1, v * 0.03 + chance * 7.7), 1.0).a - 0.83 + 0.42 * uBeat.w) * (1.0 - bare9) * (1.0 - cut) * (1.0 - step(0.5, vSunk)) * (1.0 - smoothstep(0.030, 0.060, px));`:o.calm?`    lace = smoothstep(0.0, 0.34, textureLod(uTile, vec2(ph * 0.060 + chance * 3.1, v * 0.05 + chance * 7.7), 1.0).a - 0.33) * (1.0 - bare9) * (1.0 - cut) * (1.0 - step(0.5, vSunk)) * smoothstep(0.0, 0.5, uBeat.w) * (1.0 - smoothstep(0.030, 0.060, px));`:`lace = step(${o.arm?'0.47':'0.44'}, fract(sin(n9 * 2.17 + chance * 91.7) * 437.58) * 0.45 + 0.55 * textureLod(uTile, vec2(n9 * 0.043 + chance * 0.31, chance * 0.77), 0.0).a) * (1.0 - bare9) * (1.0 - cut) * (1.0 - step(0.5, vSunk)) * smoothstep(0.0, 0.5, uBeat.w * 1.5 - fract(chance * 17.3 + n9 * 0.618)) * (1.0 - smoothstep(0.030, 0.060, px));`} } vec2 lean = vec2(0.0), q = vec2(ph, (vUv.y - 0.5) * 5.333), qx = dFdx(q), qy = dFdy(q);
if (lace > 0.01) {
float nv = max(nV, 0.25); vec2 up9 = vec2(dot(V, vAx) / L, dot(V, T) / 1.5) / nv; q.y += chance * 7.0 + n9 * 0.37;
float h9 = textureGrad(uStore, q, qx, qy).b; vec4 s9 = textureGrad(uStore, q - up9 * (1.0 - h9) * 0.020, qx, qy); ${o.arm||o.calm?'float th9 = mix(1.10, 0.10, lace); store = smoothstep(th9, th9 + 0.16, s9.b); shade = mix(1.0, 0.45 + 0.55 * s9.a, lace * lace);':'store = smoothstep(0.10, 0.26, s9.b) * lace; shade = mix(1.0, 0.50 + 0.50 * s9.a, lace);'} lean = (s9.rg - 0.498) * (3.0 * lace * smoothstep(0.02, 0.45, nv - 0.24)); tube9 = ${o.arm?'bandAt(abs(z - (0.5 * L - 0.80)), 0.024, a)':'bandAt(z, 0.060, a)'};
}

if (cut > 0.0) { float d9 = 0.5 + 0.5 * cos(vRest.y * 80.55) * cos(vRest.z * 139.6), d8 = 1.0 - smoothstep(0.003, 0.010, px); vec3 e = ${o.arm?'mix(vec3(0.150, 0.028, 0.030), vec3(0.285, 0.086, 0.074), clamp(0.5 + 1.6 * (texture2D(uTile, vRest.yz * 0.9 + chance).b - 0.5) + 0.8 * (texture2D(uTile, vRest.yz * 3.1).a - 0.5) + 0.4 * d9 * d8, 0.0, 1.0))':`mix(vec3(0.300, 0.110, 0.125), mix(vec3(0.380, 0.170, 0.180), ${INK.dark}, smoothstep(0.52, 0.72, d9)), d8)`} * (0.90 + 0.20 * t.a); c = mix(c, e, cut); }
{ vec3 s8 = mix(${o.arm?'vec3(0.345, 0.250, 0.180)':INK.store}, ${o.arm?'vec3(0.440, 0.325, 0.205)':INK.tube}, tube9) * (0.78 + 0.34 * shade); c = mix(c * shade, s8, store); m.n = normalize(mix(m.n, normalize(N + vAx * lean.x + T * lean.y), store)); m.open *= mix(1.0, 0.65 + 0.35 * shade, lace); m.coat = mix(m.coat, 0.10, store); }
m.col = c;
} else if (vKn.x < 1.5) {

vec2 q = vec2(vRest.x + 0.30 * vRest.z, vRest.y - 0.62 * vRest.z); float w = 1.5708 + (chance - 0.5) * 1.1, wide = 0.27 + 0.09 * fract(chance * 7.3); vec2 d = vec2(cos(w), sin(w)), qf = vec2(dot(q, d), dot(q, vec2(-d.y, d.x))) * wide + chance * 3.7; vec4 t = vec4(0.5), g1 = texture2D(uTile, q * 0.23 + chance), g2 = texture2D(uTile, q * 1.1 + chance);
float fine = 1.0 - smoothstep(0.003, 0.008, px), lit9 = smoothstep(0.42, 0.62, N.z), cut9 = smoothstep(0.30, 0.42, vKn.y / 255.0) * lit9, near9 = 1.0 - smoothstep(${o.calm?'0.009, 0.024':'0.016, 0.040'}, px); if (cut9 > 0.0) { float a8 = textureLod(uTile, qf * 0.80, 1.0).a, b8 = textureLod(uTile, qf.yx * 0.80 + 0.37, 1.0).a, c8 = textureLod(uTile, qf * 2.1 + 0.21, 1.0).a; t.g = 0.5 + 0.5 * sin(6.2832 * (${o.arm?'74.0 * qf.y + 5.5 * a8 + 1.6 * c8':o.calm?'92.0 * qf.y + 3.4 * a8 + 0.9 * c8':'50.0 * qf.y + 4.2 * a8 + 1.1 * c8'}) + atan(a8 - 0.5, b8 - 0.5)); }
vec3 skin = ${o.arm?'mix(vec3(0.120, 0.046, 0.042), vec3(0.232, 0.100, 0.074), 0.20 + 0.70 * chance)':`mix(${INK.power[0]}, ${INK.power[1]}, 0.30 + 0.50 * chance)`} * (0.72 + 0.42 * g1.a);
float wall9 = ${o.calm?'smoothstep(0.30, 1.0, t.g)':'smoothstep(0.42, 0.72, t.g)'}, there = smoothstep(0.26, 0.40, g1.b * 0.6 + g1.a * 0.4), e8 = vKn.y / 255.0, rim = 1.0 - smoothstep(0.52, 0.64, e8), slit = smoothstep(0.58, 0.64, e8) * (1.0 - smoothstep(0.68, 0.76, e8));
vec3 dark9 = ${INK.power[0]} * (0.62 + 0.30 * g2.a), fold = mix(mix(dark9, ${INK.fold}, 0.42), mix(dark9, ${INK.fold}, wall9 * mix(${o.calm?'0.26, 0.40':'0.36, 0.62'}, there)), near9); fold = mix(fold, ${INK.power[0]} * 0.55, slit * 0.7 * near9); fold = mix(fold, ${INK.fold} * 1.05, rim * 0.9);
m.col = mix(skin, fold, cut9); m.n = normalize(N + T * ((g1.a - 0.5) * 0.25 * (1.0 - cut9)) + cut9 * vec3(d.y, -d.x, 0.0) * (cos(6.2832 * clamp(t.g, 0.0, 1.0)) * 0.10 * near9)); m.coat = 0.14 * (1.0 - cut9); m.thin = max(m.thin, 0.4); m.rough = 0.62;
} else if (vKn.x < 2.5) {
vec2 q = vRest.xy; vec4 t = texture2D(uTile, q * 0.17), g = texture2D(uTile, q * 0.06 + 0.4); float dx = texture2D(uTile, q * 0.17 + vec2(0.004, 0.0)).a - t.a, dy = texture2D(uTile, q * 0.17 + vec2(0.0, 0.004)).a - t.a;
m.col = mix(vec3(0.090, 0.040, 0.120), vec3(0.175, 0.088, 0.200), g.a) * (0.62 + 0.76 * smoothstep(0.25, 0.75, t.a)); m.n = normalize(N - vec3(dx, dy, 0.0) * 1.6); m.rough = 0.40;
} else if (vKn.x < 3.5) {
vec4 t = texture2D(uTile, vRest.yz * 0.8), t2 = texture2D(uTile, vRest.xz * 0.8); float side = smoothstep(0.55, 0.80, abs(dot(N, vAx)));
m.col = mix(mix(vec3(0.17, 0.16, 0.22), vec3(0.30, 0.29, 0.37), t2.r), mix(vec3(0.30, 0.13, 0.13), vec3(0.44, 0.23, 0.21), t.b), side); m.rough = 0.55; m.coat *= 0.3;
} else if (vKn.x > 5.5) {

if (vKn.x < 6.5) { float x9 = abs(vRest.x - uFall.x), a9 = 1.0 - smoothstep(0.76, 0.88, x9), m9 = 1.0 - smoothstep(0.02, 0.07, x9); vec4 t = texture2D(uTile, vec2(vRest.x * 0.12, vRest.y * 1.7)); m.col = mix(mix(vec3(0.115, 0.135, 0.200), vec3(0.070, 0.010, 0.017), a9), vec3(0.050, 0.014, 0.060), m9) * (0.55 + 0.90 * t.b); { float w9 = smoothstep(0.007, 0.022, px); m.col = mix(m.col, mix(mix(${o.arm?'vec3(0.420, 0.190, 0.170), vec3(0.275, 0.050, 0.054)':`${INK.pale}, ${INK.dark}`}, a9), ${INK.line}, ${o.arm?'0.4':'0.8'} * m9) * (0.88 + 0.24 * t.b), w9); m.open = mix(m.open, 0.80, w9); m.sun = mix(m.sun, 0.70, w9); } m.rough = 0.95; m.coat = 0.0; }
else { float fine = 1.0 - smoothstep(0.006, 0.016, px), g9 = cos(vRest.y * 161.0) * cos(vRest.z * 140.0), side9 = smoothstep(0.5, 0.8, abs(dot(N, vAx))); vec4 t = texture2D(uTile, vRest.yz * 0.31); m.col = mix(${INK.disc} * 1.25, mix(vec3(0.150, 0.052, 0.165), ${INK.disc} * 0.55, 0.5 + 0.5 * mix(0.0, g9, fine)), side9) * (0.80 + 0.40 * t.a); m.n = normalize(N + T * ((t.b - 0.5) * 0.4)); m.rough = 0.62; m.coat *= 0.4; }
} else if (vKn.x > 4.5) {

vec4 t = texture2D(uTile, vRest.xy * 0.35), t2 = texture2D(uTile, vRest.xy * 1.6); m.col = mix(${o.torn?o.torn:o.arm?'vec3(0.230, 0.034, 0.030), vec3(0.420, 0.150, 0.118)':'vec3(0.360, 0.085, 0.066), vec3(0.560, 0.255, 0.205)'}, ${o.torn?'clamp(0.85 * smoothstep(0.15, 0.9, vKn.y / 255.0) + 0.5 * (t.a - 0.5) + 0.3 * (texture2D(uTile, vRest.xz * 3.1).b - 0.5), 0.0, 1.0)':'smoothstep(0.25, 0.75, 0.5 * t.a + 0.5 * t2.b)'}); m.n = normalize(N + vec3(t2.a - 0.5, t2.b - 0.5, 0.0) * 0.5); m.rough = 0.60; m.coat *= 0.4; ${o.lip||''}
} else {
vec4 t = texture2D(uTile, vRest.xy * 0.6); m.col = mix(vec3(0.250, 0.085, 0.078), vec3(0.420, 0.185, 0.160), t.a); m.coat *= 0.4; m.rough = 0.55; m.n = normalize(N + vec3(t.a - 0.5, t.b - 0.5, 0.0) * 0.25);
}
if (close > 0.0 && (vKn.x > 0.5 || vSunk < 0.2 && cut < 0.5)) { vec4 f = flFur(uFur, vKn.x < 0.5 ? on * vec2(an.x > max(an.y, an.z) ? 1.0 : 0.13, 1.0) : on, px); vec3 lean = an.z > max(an.x, an.y) ? vec3(f.rg - 0.5, 0.0) : an.y > an.x ? vec3(f.r - 0.5, 0.0, f.g - 0.5) : vec3(0.0, f.rg - 0.5); float k9 = close * (vKn.x < 0.5 ? 0.22 : vKn.x < 1.5 ? 0.45 * (1.0 - 0.6 * cut) : 1.0 - 0.5 * cut); m.n = normalize(m.n + (k9 * 1.5 * smoothstep(0.05, 0.60, nV)) * lean); m.col *= mix(1.0, (0.60 + 0.62 * f.b) * (0.80 + 0.40 * f.a), k9); m.open *= mix(1.0, 0.55 + 0.6 * f.b, k9); }
{ float e9 = uEdge * (1.0 - smoothstep(0.12, 0.80, nV)); m.coat *= 1.0 - e9; m.rough = mix(m.rough, 0.98, e9); } m.n = normalize(m.n + Ng); m.coat *= smoothstep(0.1, 0.7, m.open); { float w9 = smoothstep(0.012, 0.036, px); if (vKn.x < 0.5) m.col *= mix(1.0, ${o.arm?'0.86 + 0.14':'0.72 + 0.28'} * smoothstep(0.10, 0.60, nV), w9 * (1.0 - cut)); m.emi += vBk * (0.75 * (1.0 - 0.75 * w9) * (1.0 - smoothstep(0.0, 0.45, m.open))); }

`});if(late())yield;
 FX.half(m,'vRest vPx vKn chance on across ph f n9 v q qx qy qf d9 k9 on9');if(late())yield;
 const e=new THREE.Mesh(G,(late()?(yield):0,m));if(late())yield;e.frustumCulled=false;if(late())yield;L.g.add(e);if(late())yield;
 set.update=(S,t)=>{
 if(!L.put(S))return;L.g.visible=!S.aside;if(S.aside)return;set.mood=FLESH.air(o.mood);const b=o.beat(t,L.lw);if(o.open)uOpen.value=o.open(L.lw);else if(o.arm){uOpen.value=MU.open(L.lw);if(MU.shut)L.g.translateZ(-2.4*MU.shut*L.k);}uBeat.value.set(b[0],b[1],o.sar*b[0],FLESH.smooth((-5.28-L.lw)/.42));{const f=FLESH.smooth((-5.7-L.lw)/(o.arm? .36:.5));uPress.value.set(1,1,4.6-1.3*f,9.5-3.2*f);}let near=1e9;if(o.arm&&G.userData.rings){const far=uPress.value.w*Math.pow(10,L.lw+6)+1.2;let n=1e9;for(const[r,c]of G.userData.rings)if(r>=far){n=c;break;}near=L.lw<-5.7?n:1e9;}if(o.arm)uGrow.value=FLESH.smooth((-4.72-L.lw)/.23);if(o.arm&&G.userData.plain&&L.lw>-4.72)G.setDrawRange(G.userData.all,G.userData.plain);else G.setDrawRange(0,near<1e9?near:L.lw<-6.3&&G.userData.near9?G.userData.near9:G.userData.tail&&L.lw>-4.74?G.userData.all-G.userData.tail:G.userData.all||1e9);
 uSink.value=FLESH.smooth((-5.5-L.lw)/.25);const far=FLESH.smooth((L.lw+5.0)/.7);fx.gain(1.12+.45*far,1.05+.15*far,.8-.35*far).fog(4.0,.20*FLESH.smooth((-4.6-L.lw)/.7));
 };if(late())yield;
 return set;
});
yield;FLESH.near=(()=>{
 const TIP=[[5.4,11.07,-2.53],[-9.89,10.01,-2.41]],ROOT=11,BACK=7,all={};
 const LOD=[1,2,4,0,0,1],NET=[1.12,1.45,0,0,0,.60],made=(l,ms=1e9)=>(all[l]||(all[l]=FLESH.beside('flesh/heads '+l,()=>make(l))))(ms);
 function*make(l){
 const pal=[],base=[],out=[[],[]],nor=[[],[]],I=[],ties=[];
 if(l>2&&l<5){
 const fine=l>3,W=fine?6:5,D=[[[-1.5,3.3,.5],[-6.5,14.5,2.7]],[[3.0,2.6,.1],[11.6,13.2,2.2]]],T=fine?[.13,.38,.66,.90]:[.27,.75],NK=fine?4:3;
 const frame=([p,q])=>{const d=p.map((v,i)=>q[i]-v),h=Math.hypot(...d),e=d.map(v=>v/h),k=e[0],u=[1-k*k,-k*e[1],-k*e[2]],m=Math.hypot(...u),a=u.map(v=>v/m);return{p,h,e,u:a,v:[a[1]*e[2]-a[2]*e[1],a[2]*e[0]-a[0]*e[2],a[0]*e[1]-a[1]*e[0]]};},X=D.map(frame);
 const egg=(t,a,k,b)=>{pal.push(k);base.push(b);X.forEach((f,s)=>{const c=Math.cos(a),d=Math.sin(a),z=2*t-1,q=Math.sqrt(Math.max(1-z*z,0))*(1+.16*z),n=[c*q/3.75,z/(f.h/2),d*q/3.15],m=Math.hypot(...n);for(let i=0;i<3;i++){out[s].push(f.p[i]+f.e[i]*f.h*t+f.u[i]*3.75*q*c+f.v[i]*3.15*q*d);nor[s].push((f.u[i]*n[0]+f.e[i]*n[1]+f.v[i]*n[2])/m);}});return pal.length-1;};
 const neck=(t,a,r,b)=>{pal.push(1);base.push(b);X.forEach((f,s)=>{const c=Math.cos(a),d=Math.sin(a);for(let i=0;i<3;i++){const o=t<0?0:(f.p[i]+f.e[i]*f.h*.16)*t-(i===1? .9*Math.sin(Math.PI*t):0);out[s].push(o+r*(f.u[i]*c+f.v[i]*d));nor[s].push(f.u[i]*c+f.v[i]*d);}});return pal.length-1;};
 const ring=(n,f)=>Array.from({length:n},(_,j)=>f(j)),band=(p,q)=>p.forEach((_,j)=>{const k=(j+1)%p.length;I.push(p[j],q[j],p[k],p[k],q[j],q[k]);});
 if(!fine){const o=neck(0,0,0,120),r=ring(3,j=>neck(1,j*2.0944,1.9,170));r.forEach((_,j)=>I.push(o,r[j],r[(j+1)%3]));}
 {const lo=egg(0,0,0,185),hi=egg(1,0,0,255),R=T.map((t,i)=>ring(W,j=>egg(t,(j+i/2)/W*2*Math.PI,0,Math.round(200+55*Math.min(1,t*1.3))))),z=R[R.length-1];R[0].forEach((_,j)=>I.push(lo,R[0][j],R[0][(j+1)%W]));for(let i=0;i+1<R.length;i++)band(R[i],R[i+1]);z.forEach((_,j)=>I.push(z[j],hi,z[(j+1)%W]));}
 {const R=(fine?[0,.5,1]:[0,1]).map(t=>ring(NK,j=>neck(t,j/NK*2*Math.PI,fine?1.35+.5*t:1.2+.7*t,Math.round(125+65*t))));for(let i=0;i+1<R.length;i++)band(R[i],R[i+1]);}
 }else{
 const G=MODELS.geo('head','head',LOD[l]),M=MODELS.meta('head'),[lo,sz]=G.userData.box,A=G.attributes,P=A.position.array,N=A.aN.array,K=A.aKind.array,top=P instanceof Uint16Array?65535:1,one=N instanceof Int8Array?127:32767,n=A.position.count,S=[M.pose.primed,M.pose.rigor],o=[[],[]],q0=[[],[]],pl=[],bs=[];
 const turn=(q,x,y,z)=>{const[a,b,c,w]=q,u=2*(b*z-c*y),v=2*(c*x-a*z),s=2*(a*y-b*x);return[x+w*u+b*s-c*v,y+w*v+c*u-a*s,z+w*s+a*v-b*u];},bone=(T,p,dir)=>{const r=turn(T,...p);return dir?r:[r[0]+T[4],r[1]+T[5],r[2]+T[6]];};
 for(let i=0;i<n;i++){
 if(i%300===299)yield;const p=[0,1,2].map(c=>lo[c]+sz[c]*P[3*i+c]/top);let u=N[2*i]/one,v=N[2*i+1]/one,w=1-Math.abs(u)-Math.abs(v);if(w<0){const a=(1-Math.abs(v))*(u>=0?1:-1);v=(1-Math.abs(u))*(v>=0?1:-1);u=a;}const d=Math.hypot(u,v,w),q=[u/d,v/d,w/d];
 const k=K[4*i+3]/255;pl.push(K[4*i]?1:0);bs.push(A.aBake?A.aBake.array[4*i]:255);S.forEach((T,s)=>{const a=bone(T[K[4*i+1]],p),b=bone(T[K[4*i+2]],p),e=bone(T[K[4*i+1]],q,1),f=bone(T[K[4*i+2]],q,1);for(let c=0;c<3;c++){o[s].push(a[c]+(b[c]-a[c])*k+(c===1?26:0)-TIP[s][c]);q0[s].push(e[c]+(f[c]-e[c])*k);}});
 }
 const J=G.index.array,of=[],old=l===5?yield*tie(o,n):null;let sum=null;if(NET[l]){const cell=new Map();sum=[];for(let i=0;i<n;i++){if(i%600===0)yield;const k=[0,1,2].map(c=>Math.floor(o[0][3*i+c]/NET[l])).join();let j=cell.get(k);if(j===undefined){cell.set(k,j=sum.length);sum.push({n:0,v:new Float64Array(12),k:pl[i],b:0,i});}const s=sum[j];s.n++;s.b+=bs[i];for(let c=0;c<3;c++){s.v[c]+=o[0][3*i+c];s.v[3+c]+=o[1][3*i+c];s.v[6+c]+=q0[0][3*i+c];s.v[9+c]+=q0[1][3*i+c];}of.push(j);}}
 for(let t=0;t<J.length;t+=3){const[a,b,c]=[0,1,2].map(k=>(sum?of[J[t+k]]:J[t+k]));if(a!==b&&b!==c&&c!==a)I.push(a,b,c);}yield;
 if(sum)for(const s of sum){const u=1/s.n,p=Array.from(s.v,x=>x*u);out[0].push(...p.slice(0,3));out[1].push(...p.slice(3,6));for(const e of[0,1]){const m=p.slice(6+3*e,9+3*e),q=Math.hypot(...m)||1;nor[e].push(...m.map(x=>x/q));}pal.push(s.k);base.push(Math.round(s.b*u));if(old)ties.push(old[s.i]);}
 else{for(const s of[0,1]){for(const x of o[s])out[s].push(x);for(const x of q0[s])nor[s].push(x);}pal.push(...pl);base.push(...bs);}
 const few=l>1&&l<5,W=few?4:8,H=few?4:16,m=pal.length;for(let i=0;i<=H;i++)for(let j=0;j<W;j++){const s=i/H,a=j/W*2*Math.PI,c=Math.cos(a),d=Math.sin(a),tw=9*s,r=1.15*(few?1:.72+.42*Math.abs(Math.cos(a-tw)));pal.push(2);base.push(Math.round(235-70*s));for(const k of[0,1]){out[k].push(-1.2+27*s,.5-3.4*Math.min(1,s/.38)*(2-Math.min(1,s/.38))-2.6*Math.max(0,(s-.72)/.28)**2+r*c,r*d);nor[k].push(0,c,d);}if(i<H){const o9=m+i*W,p=o9+j,q=o9+(j+1)%W;I.push(p,q,p+W,q,q+W,p+W);}}
 }
 const u={P:out.map(a=>new Float32Array(a)),N:nor.map(a=>new Float32Array(a)),K:Uint8Array.from(pal.flatMap((k,i)=>[k,base[i]])),I:pal.length>65535?new Uint32Array(I):new Uint16Array(I)};
 if(l===5){const c=made(0),lay=(A,B)=>{const v=new Float32Array(A.length);for(let i=0;i<A.length/3;i++)for(let k=0;k<3;k++)v[3*i+k]=i<ties.length?B[3*ties[i]+k]:A[3*i+k];return v;};u.P0=u.P.map((a,s)=>lay(a,c.P[s]));u.N0=u.N.map((a,s)=>lay(a,c.N[s]));}
 return u;
 }
 function*tie(o,n){const cell=new Map(),t=new Uint16Array(n);for(let i=0;i<n;i++){if(i%600===599)yield;const k=[0,1,2].map(c=>Math.floor(o[0][3*i+c]/NET[0])).join();let j=cell.get(k);if(j===undefined)cell.set(k,j=cell.size);t[i]=j;}return t;}
 const build=inSlices(function*(K,set,L,o){
 const{THREE}=K;if(late())yield;const C=FLESH.INK;if(late())yield;const{F,uB,uG,uH,uPress,thick}=o;if(late())yield;const[Y0,Z0]=FLESH.unit.HERO;if(late())yield;const uAct=o.uAct;if(late())yield;const hs=FLESH.unit.hs;if(late())yield;
 const DUSK=`{ vec3 q9 = at9 - vec3(uH.y, -13.0, 4.0); float l9 = length(q9 * vec3(0.62, 1.0, 1.0)), far9 = uG.w * max(LOW9, 1.0 - exp2(-max(l9 - 17.0, 0.0) / 40.0)), nv9 = 1.0 - clamp(dot(normalize(vN), V), 0.0, 1.0); m.col = mix(m.col, vec3(dot(m.col, vec3(0.45, 0.5, 0.05))) * vec3(0.72, 0.86, 1.06), COOL9 * far9); m.emi += vec3(0.020, 0.036, 0.062) * (far9 * nv9 * nv9 * nv9) + m.col * (0.05 * far9); m.open *= 1.0 - 0.25 * far9; m.sun *= 1.0 - 0.40 * far9; m.col *= 1.0 - ALONE9 * uG.z; }`;if(late())yield;
 const GRAIN=`{ float px = vPx9, k9 = 1.0 - smoothstep(0.10, 0.45, px); if (k9 > 0.0) { vec3 a = at9 * 3.1 + id9 * 40.0, b = a.yzx * 1.9 + 2.0; vec3 g9 = cos(a) * sin(a.yzx) + 0.6 * cos(b) * sin(b.zxy); m.n = normalize(m.n + 0.40 * k9 * (g9 - m.n * dot(g9, m.n))); m.col *= 1.0 + 0.20 * k9 * (sin(a.x) * sin(a.y) + sin(b.y) * sin(b.z)); } }`;if(late())yield;const PX='vPx9 = length(eye - vP) / (uPx * projectionMatrix[1][1] * length(A[0])); ';if(late())yield;
 const ROPE=`float roR(float x) { float X = abs(x), far = mix(8.5, mix(15.0, 5.0, smoothstep(640.0, 800.0, X)), smoothstep(68.0, 98.0, X)), near = mix(${BACK}.0, 3.2, smoothstep(640.0, 800.0, X)); return mix(far, near, uAct.y); }
vec2 roAt(float x, float w) { float st = w * 2.8648 + x * 0.030, b = fract(st) - 0.5; return vec2(b, floor(st)); }
`;if(late())yield;const tube=inSlices(function*(xs,W){const P=[];if(late())yield;const I=[];if(late())yield;yield*inTurn(xs,function*(x,i){for(let j=0;j<=W;j++){if(late8())yield;P.push(x,j/W*2*Math.PI,0);if(i&&j<W){const a=(i-1)*(W+1)+j,b=a+W+1;I.push(a,a+1,b,a+1,b+1,b);}}});const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>(i%3===2?1:0)),3));if(late())yield;g.setIndex(I);if(late())yield;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);if(late())yield;return g;});if(late())yield;
 const row=(a,b,d)=>Array.from({length:Math.round((b-a)/d)+1},(_,i)=>a+(b-a)*i/Math.round((b-a)/d));if(late())yield;const gR=[(yield*tube.bits(row(F-60,F+50,3),90)),(yield*tube.bits([-804,-800,...row(-790,F-60,14)],28)),(yield*tube.bits(row(F+50,180,9),28)),(yield*tube.bits([-804,-800,-640,-98,-70,70,98,180],12))];if(late())yield;
 const mR=FX.solid(set,{geo:gR[0],rough:.92,wrap:.34,uniforms:{uB,uG,uH,uPress,uAct},head:FLESH.LOW+'uniform vec4 uB, uG, uH; uniform vec2 uAct; varying vec3 vRo; varying float vPx9; flat varying vec3 vAx;\n'+ROPE,move:`float w = p.y, x = p.x, R = roR(x) * step(-802.0, x); vec2 b = roAt(x, w); vRo = vec3(x, w, R); n = vec3(0.0, cos(w), sin(w)); float r = R - 0.45 + 0.45 * sqrt(max(1.0 - 3.6 * b.x * b.x, 0.0)); p = vec3(x, ${Y0.toFixed(1)} + r * n.y, ${Z0.toFixed(1)} + r * n.z); vCol.rgb = ${C.thick}; vBake = vec4(0.60 + 0.40 * clamp(n.z * 0.8 + 0.5, 0.0, 1.0), 1.0, 0.0, 0.0);`,last:'vAx = normalize(A[0]); '+PX+FLESH.LOWED,
 body:`{ float x = vRo.x, w = vRo.y, id9 = 0.3; vec2 b = roAt(x, w); vec3 er = vec3(0.0, cos(w), sin(w)); float px = vPx9 * 1.6, near9 = 1.0 - smoothstep(0.8, 2.6, px), tw = sin((x + b.x * 5.0) * 1.15 + b.y * 2.1), fine = 1.0 - smoothstep(0.35, 1.1, px);
vec3 N = normalize(vN), T = normalize(cross(vAx, N)); m.n = normalize(N + near9 * (1.0 - 0.45 * uG.z) * (T * b.x * 0.95 + vAx * tw * 0.16 * fine)); m.col *= mix(1.0, (1.12 - 1.5 * b.x * b.x) * (0.95 + 0.10 * fract(b.y * 0.618)) * (1.0 + 0.07 * tw * fine), near9); m.open *= mix(1.0, 1.0 - 1.1 * b.x * b.x, near9); m.col *= 1.0 + 0.25 * (1.0 - smoothstep(70.0, 95.0, abs(x))) + 0.30 * uAct.y * (1.0 - uG.w); const float LOW9 = 0.30, COOL9 = 0.30, ALONE9 = 0.52; vec3 at9 = vec3(x, ${Y0.toFixed(1)} + vRo.z * er.y, ${Z0.toFixed(1)} + vRo.z * er.z); ${GRAIN} ${DUSK} }`});if(late())yield;
 const ro=gR.map(g=>new THREE.Mesh(g,mR));if(late())yield;
 const H=[[],[],[],[],[],[]];if(late())yield;const crown=(y,z,c,lit)=>{const x=F+14.3*c,X=Math.abs(x),own=y===Y0&&z===Z0,tw=own?0:Math.floor(9*hs(y,z))*40;if(X>772||X<96)return;const half=x<0?-1:1,near=Math.abs(x-F);for(let j=0;j<3;j++){const a=(40*c+120*j+tw)*Math.PI/180;if(own?Math.sin(a)<-.62&&near>30:Math.sin(a)<-.18)continue;const g=hs(c+y,j,z),hold=c%3===0||Math.abs(c%3)===1&&g>.55;
 for(const b of[0,1]){const h=hs(c+7*b,j+y,b+z),ours=own&&c===0&&j===0&&!b,held=ours||!b&&hold;H[own?near<36?0:near<80?1:near<180?2:3:3].push(own&&c===0&&j===0&&b?x+TIP[1][0]:x,a,held?0:(b?1:-1)*(.50+.45*h),h,half,held?0:-.05-.30*h,held?1:0,ours?1:b?2:0,y,z,own?0:lit);}}};if(late())yield;
 for(let c=-40;c<60;c++){if(late())yield;if(F+14.3*c<190)crown(Y0,Z0,c);}if(late())yield;
 {const T=[];if(late())yield;for(let i=0;i<thick.A.length/4;i++){if(late())yield;if(thick.A[4*i]===-800&&thick.C[4*i+1]>110){const y=thick.A[4*i+1],z=thick.A[4*i+2],d=Math.hypot(y-Y0,z-Z0);if(d<420&&d>1)T.push([y,z,thick.C[4*i+1]/255]);}}if(late())yield;for(let k=0;k<80;k++){if(late())yield;const c=(k%2?-1:1)*Math.ceil(k/2),x=F+14.3*c;if(x<-90)for(const[y,z,lit]of T){if(late8())yield;crown(y,z,c,lit);}}}if(late())yield;
 {const q=H[3];if(late())yield;const a=[];if(late())yield;const by=(y,z)=>Math.hypot(y-Y0,z-Z0)<138||y>Y0&&y<Y0+290&&z>Z0-90;if(late())yield;for(let i=0;i<q.length;i+=11){if(late())yield;a.push(q.slice(i,i+11));}if(late())yield;a.sort((u,v)=>Math.abs(u[0]-F)-Math.abs(v[0]-F));if(late())yield;H[3]=a.flat();if(late())yield;H[4]=a.filter(u=>by(u[8],u[9])).flat();if(late())yield;for(let i=0;i<H[3].length;i+=11){if(late())yield;if(by(H[3][i+8],H[3][i+9]))H[3][i+4]*=2;}if(late())yield;H[5]=H[0];}if(late())yield;
 let mat=null;if(late())yield;const upTo=[3,4].map(k=>H[k].filter((_,i)=>i%11===0).map(x=>Math.abs(x-F)));if(late())yield;const he=[];if(late())yield;for(let i=0;i<H.length;i++){if(late())yield;
 const q=H[i],s=made(i),n=q.length/11,g=new THREE.InstancedBufferGeometry();g.instanceCount=n;const own9=a=>(i===5?a.slice():a);g.setAttribute('position',new THREE.BufferAttribute(own9(s.P[0]),3));g.setAttribute('normal',new THREE.BufferAttribute(own9(s.N[0]),3));g.setAttribute('aP2',new THREE.BufferAttribute(own9(s.P[1]),3));g.setAttribute('aN2',new THREE.BufferAttribute(own9(s.N[1]),3));g.setAttribute('aK',new THREE.BufferAttribute(s.K,2));g.setIndex(new THREE.BufferAttribute(s.I,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);
 yield*inTurn([['iP',0,4],['iQ',4,4],['iT',8,3]],function*([k,a,w]){const v=new Float32Array(w*n);for(let j=0;j<n;j++){if(late8())yield;for(let c=0;c<w;c++){if(late8())yield;v[w*j+c]=q[11*j+a+c];}}g.setAttribute(k,new THREE.InstancedBufferAttribute(v,w));});
 mat=mat||FX.solid(set,{geo:g,rough:.72,wrap:.36,uniforms:{uB,uG,uH,uPress,uAct},head:FLESH.LOW+`uniform vec4 uB, uG, uH; uniform vec2 uAct; varying vec3 vAt; varying float vId, vPx9;
#ifdef attribute
attribute vec3 aP2, aN2, iT; attribute vec2 aK; attribute vec4 iP, iQ;
#endif
${ROPE}`,move:`float rod = step(1.5, aK.x), ours = step(0.5, iQ.w) * step(iQ.w, 1.5), held = iQ.z, free = 1.0 - held; if (ours > 0.5 && uH.x > 8.0 || rod > 0.5 && iQ.w > 0.5 || abs(iQ.x) > 1.5 && abs(iP.x - uH.y) < uH.w) on = 0.0; p = mix(p, aP2, held); n = normalize(mix(n, aN2, held)); vec3 wb = vec3(sin(uT * 1.9 + iP.w * 40.0), sin(uT * 1.6 + iP.w * 90.0), sin(uT * 2.3 + iP.w * 70.0));
if (rod < 0.5) { float tl = iQ.y + free * (0.07 * wb.x + 0.16 * uAct.x), yw = free * (0.7 * (iP.w - 0.5) + 0.08 * wb.y), rl = iP.z + free * 0.05 * wb.z, c1 = cos(tl), s1 = sin(tl), c2 = cos(yw), s2 = sin(yw), c3 = cos(rl), s3 = sin(rl);
p.xy = vec2(c1 * p.x - s1 * p.y, s1 * p.x + c1 * p.y); n.xy = vec2(c1 * n.x - s1 * n.y, s1 * n.x + c1 * n.y); p.xz = vec2(c2 * p.x - s2 * p.z, s2 * p.x + c2 * p.z); n.xz = vec2(c2 * n.x - s2 * n.z, s2 * n.x + c2 * n.z); p.yz = vec2(c3 * p.y - s3 * p.z, s3 * p.y + c3 * p.z); n.yz = vec2(c3 * n.y - s3 * n.z, s3 * n.y + c3 * n.z); }
p *= uAct.y * (1.0 - uG.z * smoothstep(0.02, 0.22, sin(iP.y) + 2.0 * step(0.01, iT.z) * step(0.0, iT.y - 8.0))); if (ours > 0.5) p += vec3(${TIP[1][0].toFixed(2)}, 0.0, ${TIP[1][2].toFixed(2)}); p.y += mix(roR(iP.x), ${ROOT}.0 - ${BACK}.0 + roR(iP.x), uAct.y);

if (iQ.x > 0.0) { p.xz = -p.xz; n.xz = -n.xz; } float ca = cos(iP.y), sa = sin(iP.y); p.yz = vec2(ca * p.y - sa * p.z, sa * p.y + ca * p.z); n.yz = vec2(ca * n.y - sa * n.z, sa * n.y + ca * n.z); float out9 = smoothstep(8.0, 22.0, length(p.yz)); p += vec3(iP.x, iT.xy); vAt = p; vId = iP.w;
float other = step(0.01, iT.z); vec3 lit9 = aK.x < 0.5 ? vec3(0.640, 0.205, 0.060) : aK.x < 1.5 ? vec3(0.620, 0.430, 0.250) : vec3(0.520, 0.190, 0.130), quiet = aK.x < 0.5 ? mix(${C.head[0]}, ${C.head[1]}, iP.w) : aK.x < 1.5 ? ${C.head[2]} : vec3(0.420, 0.170, 0.120); vCol.rgb = mix(lit9, quiet, max(uG.w, other)) * (0.88 + 0.24 * iP.w) * (1.0 - 0.22 * other); float ao = aK.y / 255.0 * mix(1.0, 0.30 + 0.70 * iT.z, other); vBake = vec4(ao * (0.45 + 0.55 * out9), ao * (0.5 + 0.5 * out9), 0.0, 0.0);`,last:PX+FLESH.LOWED,body:`{ const float LOW9 = 0.62, COOL9 = 0.55, ALONE9 = 0.50; vec3 at9 = vAt; float id9 = vId; ${GRAIN} ${DUSK} }`});
 he.push(new THREE.Mesh(g,(late()?(yield):0,mat)));
 }if(late())yield;
 const ms=[...ro,...he];if(late())yield;const soft=he[5].geometry;if(late())yield;const f5=made(5);if(late())yield;let was5=0;if(late())yield;for(const e of ms){if(late())yield;e.frustumCulled=false;e.renderOrder=-3;}if(late())yield;L.g.add(...ms);if(late())yield;
 return{update(S,t,lw,nm){const far=lw>-5.95,on=uAct.value.y>0;ro[0].visible=!far;ro[1].visible=ro[2].visible=nm>14&&!far;ro[3].visible=far;for(const e of he)e.visible=on;{const to=(l,r)=>{const a=upTo[l];let k=0;while(k<a.length&&a[k]<r)k++;return k;},near=uH.value.w;he[3].geometry.instanceCount=to(0,(lw>-6.6?3.0:2.2)*nm);he[4].geometry.instanceCount=to(1,Math.min(near,4.6*nm));he[4].visible=on&&near>0;{const g=he[3].geometry,a=lw>-6.83?0:9,c=lw>-6.83?69:78;if(g.drawRange.count!==c)g.setDrawRange(a,c);}}
 {const k=FLESH.smooth((-7.54-lw)/.30);he[5].visible=on&&k>0;he[0].visible=on&&k<=0;if(k>0&&k!==was5){was5=k;[['position',f5.P0[0],f5.P[0]],['aP2',f5.P0[1],f5.P[1]],['normal',f5.N0[0],f5.N[0]],['aN2',f5.N0[1],f5.N[1]]].forEach(([n,a,b])=>{const A=soft.attributes[n],v=A.array;for(let i=0;i<v.length;i++)v[i]=a[i]+(b[i]-a[i])*k;A.needsUpdate=true;});}}}};
 });
 build.prep=ms=>MODELS.prep('head',ms)&&[0,1,2,3,4,5].every(l=>!!made(l,ms));
 return build;
})();
FLESH.rods=inSlices(function*(K,name,o){
 const{THREE}=K;if(late())yield;const set=K.newSet(name);if(late())yield;const fx=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS[name].world);if(late())yield;const val=v=>({value:v});if(late())yield;const F=o.at*1000;if(late())yield;const U9=FLESH.unit(o.model);if(late())yield;const C=FLESH.INK;if(late())yield;
 set.mood=o.mood;if(late())yield;const upTo=(a,v)=>{let i=0,j=a.length;while(i<j){const m=i+j>>1;if(a[m]<v)i=m+1;else j=m;}return i;};if(late())yield;
 const uB=val(new THREE.Vector4());if(late())yield;const uG=val(new THREE.Vector4());if(late())yield;const uH=val(new THREE.Vector4());if(late())yield;const uPress=val(new THREE.Vector4());if(late())yield;const uRope=val(FLESH.ropes());if(late())yield;const uTile=val(FLESH.tile());if(late())yield;const uAct=val(new THREE.Vector2(0,0));if(late())yield;
 const strip=(at,near,caps)=>{
 const P=[],E=[],I=[],n=at.length-1,v=(i,y,e,k)=>(P.push(at[i],y,near[i]),E.push(e,k,i?1:-1),P.length/3-1);for(let i=0;i<=n;i++){v(i,-1,0,0);v(i,1,0,0);if(i){const a=2*i-2;I.push(a,a+2,a+1,a+1,a+2,a+3);}}
 if(caps)for(const s of[0,n])for(const k of[1,2]){const a=[0,1,2,3,4].map(j=>v(s,Math.cos(j*Math.PI/4),Math.sin(j*Math.PI/4),k));I.push(a[0],a[1],a[2],a[0],a[2],a[3],a[0],a[3],a[4]);}
 return[P,E,I];
 };if(late())yield;
 const NEAR=[-1,-.6,-.38,-.24,-.14,-.07,0,.07,.14,.24,.38,.6,.8,1];if(late())yield;const AT=[-800,-745,-640,-450,-350,-280,-210,-98,-70,70,98,640,745,800];if(late())yield;const EVEN=NEAR.map(v=>.5+.5*v);if(late())yield;
 const geo=inSlices(function*([P,E,I],T){const g=new THREE.InstancedBufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(E,3));if(late())yield;g.setIndex(I);if(late())yield;g.setAttribute('iA',new THREE.InstancedBufferAttribute(T.A,4));if(late())yield;g.setAttribute('iB',new THREE.InstancedBufferAttribute(T.B,4));if(late())yield;g.setAttribute('iC',new THREE.InstancedBufferAttribute(T.C,4));if(late())yield;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);if(late())yield;return g;});if(late())yield;
 const G=[(yield*geo.bits(strip(AT,NEAR,true),U9.thick)),(yield*geo.bits(strip([0,3,5,6,7,8,10,13].map(i=>EVEN[i]),[0,3,5,6,7,8,10,13].map(i=>NEAR[i]),true),U9.thin)),(yield*geo.bits(strip([0,1],[-1,1],false),U9.tie))];if(late())yield;const D=[U9.thick.D,U9.thin.D,U9.tie.D];if(late())yield;
 const slim=(at,near,g)=>{const[P,E,I]=strip(at,near,false),o=new THREE.InstancedBufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(E,3));o.setIndex(I);for(const q of['iA','iB','iC'])o.setAttribute(q,g.attributes[q]);o.boundingSphere=g.boundingSphere;return o;};if(late())yield;
 const SLIM=[slim([-800,-640,-84,84,640,800],[-1,-.8,-.1,.1,.8,1],G[0]),slim([0,1],[-1,1],G[1]),G[2]];if(late())yield;
 const mat=FX.solid(set,{geo:G[0],rough:.58,wrap:.30,side:THREE.DoubleSide,uniforms:{uB,uG,uH,uPress,uAct,uRope,uTile},head:FLESH.LOW+`uniform vec4 uB, uG, uH; uniform vec2 uAct; varying vec4 vR, vI; varying vec3 vSide, vFace; varying vec2 vCap, vPl;
#ifdef attribute
attribute vec4 iA, iB, iC; vec4 vEnd;
#endif
`,
 move:`vI.w = 0.0; float kd = iB.w, an = iA.w * 0.5 * uB.x, id = iC.x / 255.0; vec3 a9 = iA.xyz, b9 = iB.xyz; a9.x += an; b9.x += an; if (iC.w > 4.5) a9.x = max(a9.x, uH.y + uH.x); else if (iC.w > 3.5) b9.x = min(b9.x, uH.y - uH.x);
bool tie = kd > 1.5; float s = p.x, along; if (tie) along = mix(a9.x, b9.x, s); else { along = kd < 0.5 && uG.x < 0.5 ? s : uH.y + uG.y * p.z; along = clamp(along, a9.x, b9.x); } if (abs(b9.x - a9.x) + (tie ? 9.0 : 0.0) < 4.0 || !tie && b9.x < a9.x) on = 0.0;
float X9 = abs(along), r = kd < 0.5 ? mix(8.5, mix(13.0, 4.5, smoothstep(640.0, 800.0, X9)), smoothstep(68.0, 98.0, X9)) : kd < 1.5 ? 4.1 : kd < 2.5 ? 5.6 : 2.6; if (kd < 0.5 && iC.w > 0.5 && n.z < 0.0) r = 13.0; if (kd < 0.5) { r *= mix(1.20, 1.0, uB.y); float d8 = length(a9.yz - vec2(-26.0, 0.0)), own8 = uAct.y * step(d8, 420.0) * step(0.433, iC.y / 255.0) * (1.0 - smoothstep(-96.0, -84.0, along)); r = mix(r, mix(7.0, 3.2, smoothstep(640.0, 800.0, X9)), own8); vI.w = own8; }
if (iC.w > 3.5 && uH.x > 1.0) r *= smoothstep(0.0, 11.0, iC.w > 4.5 ? along - uH.y - uH.x : uH.y - uH.x - along);
vec3 h9 = tie ? mix(a9, b9, s) : vec3(along, a9.yz); vR = vec4(along - an, p.y, r, kd); vI.xyz = vec3(along, id, tie ? s : 0.0); vPl = h9.yz; vEnd = vec4(n.z, n.x, n.y, 0.0); vCap = vec2(0.0);
float side = smoothstep(uH.z - 12.0, uH.z + 8.0, along); vBake.x = mix(iC.y, iC.z, side) / 255.0; vBake.y = vBake.x * vBake.x; vBake.z = 0.0; vBake.w = 0.0;
vCol.rgb = kd < 0.5 ? ${C.thick} * (0.84 + 0.32 * id) : kd < 1.5 ? ${C.thin} * (0.86 + 0.28 * id) : kd < 2.5 ? ${C.disc} * ((0.85 + 0.30 * id) * (1.0 + 1.7 * min(1.0, 2.2 * uB.y))) : ${C.tie}; if (kd > 0.5 && kd < 1.5) vCol.rgb *= mix(mix(mix(0.10, 0.30, smoothstep(110.0, 125.0, X9)), 1.0, smoothstep(765.0, 825.0, X9)), 1.0, 0.7 * uB.y); p = h9;`,
 last:`vec3 a0 = tie ? normalize(A * (b9 - a9)) : normalize(A[0]), te = normalize(eye - vP); vSide = normalize(cross(a0, te)); vFace = cross(vSide, a0); if (dot(vFace, te) < 0.0) vFace = -vFace; float k = length(A[0]), c = dot(a0, te) * vEnd.x, ac = min(abs(c), 0.9), r9 = max(vR.z, 0.80 * length(eye - vP) / (uPx * projectionMatrix[1][1] * k)), ext = r9 * ac / sqrt(1.0 - ac * ac);
if (vEnd.y > 0.0) { if (c > 0.0) { vCap = vec2(1.0, vEnd.z > 1.5 ? -vEnd.y : vEnd.y); vP += (a0 * (vEnd.x * vCap.y * ext) + te * (0.5 * r9)) * k; } else if (vEnd.z < 1.5) vP += a0 * (vEnd.x * vEnd.y * ext * k); } else if (vEnd.z > 0.5 && c > 0.0) vCap.x = 1.0;
vP += vSide * (vR.y * r9 * k); `+FLESH.LOWED,
 fhead:'uniform sampler2D uRope, uTile;\n',
 body:`
float kd = vR.w, r = vR.z, v = clamp(vR.y, -1.0, 1.0), x = vR.x, X = abs(vI.x); vec3 ax = normalize(cross(vFace, vSide)), n0 = normalize(vSide * v + vFace * sqrt(max(1.0 - v * v, 0.02))); m.n = n0; float id = vI.y * 71.0;
if (kd < 0.5) {
float bare = 1.0 - smoothstep(72.0, 90.0, X), tip = max(smoothstep(700.0, 790.0, X), vI.w); vec4 q = texture2D(uRope, vec2(x / 171.6 + floor(vI.y * 12.0) / 12.0, 0.125 + 0.119 * v)); float some = (1.0 - bare) * (1.0 - tip);
m.n = normalize(n0 + (ax * (q.r - 0.5) + vSide * (q.g - 0.5)) * (1.5 * some)); m.col *= mix(1.15, 2.1 * q.b, some);
{ float k8 = max(uB.y, vI.w); if (k8 > 0.0) { float w = asin(v), st = (w * r + x * 0.14) / 2.4 + id, bulge = fract(st) - 0.5, tw = sin((x + bulge * 6.0) * 1.1 + floor(st) * 2.1); m.n = normalize(m.n + k8 * (vSide * bulge * 0.9 + ax * tw * 0.12)); m.col *= mix(1.0, (1.10 - 1.5 * bulge * bulge) * (1.0 + 0.08 * tw), k8); } m.col *= 1.0 - 0.30 * uAct.y; m.rough = mix(m.rough, 0.9, k8); }
} else if (kd < 1.5) {
float s0 = x - uB.z; vec4 q = texture2D(uRope, vec2(s0 / 145.08 + vI.y * 11.3, 0.375 + 0.119 * v)); vec3 c = m.col * 2.0 * q.b, n1 = normalize(n0 + (ax * (q.r - 0.5) + vSide * (q.g - 0.5)) * 1.5);
float w = asin(v), s = s0 / 5.58, tw = s * 0.24166 + id, px = fwidth(vI.x) + fwidth(vR.y) * r * 0.7;
if (uB.y > 0.0) { float two = v - 0.42 * sin(tw), s8 = fract(s) - 0.5, s7 = fract(s + 0.5) - 0.5; vec2 da = vec2(s8 * 2.0, (two - 0.46) * 1.75), db = vec2(s7 * 2.0, (two + 0.46) * 1.75), dc = vec2((s8 > 0.0 ? s8 - 1.0 : s8 + 1.0) * 2.0, da.y), dd = vec2((s7 > 0.0 ? s7 - 1.0 : s7 + 1.0) * 2.0, db.y), d = da; float qa = dot(da, da), qb = dot(db, db), q1 = min(qa, qb), q2 = min(max(qa, qb), min(dot(dc, dc), dot(dd, dd))), gap9; if (qb < qa) d = db; gap9 = 1.0 - smoothstep(0.02, 0.42, sqrt(q2) - sqrt(q1)); float who9 = fract(sin(floor(s + (qb < qa ? 0.5 : 0.0)) * 12.99 + (qb < qa ? 3.7 : 0.0) + id) * 437.58); vec3 n2 = normalize(n0 + 0.85 * (ax * d.x + vSide * d.y)), c2 = m.col * ((qb < qa ? 0.90 : 1.06) + 0.16 * (who9 - 0.5)) * (1.0 - 0.72 * gap9) * (1.06 - 0.30 * smoothstep(0.35, 1.30, q1)); c = mix(c, c2, uB.y); n1 = normalize(mix(n1, n2, uB.y)); m.open *= 1.0 - 0.62 * uB.y * gap9;
float g8 = uB.y * (1.0 - smoothstep(0.12, 0.45, px)); if (g8 > 0.0) { vec3 a = vec3(x, w * r, id) * 3.1, b = a.yzx * 1.9 + 2.0; float e8 = cos(a.x) * sin(a.y), f8 = cos(a.y) * sin(b.x) + 0.6 * cos(b.z) * sin(b.x); n1 = normalize(n1 + (0.34 * g8) * (ax * e8 + vSide * f8)); c *= 1.0 + 0.24 * g8 * (sin(a.x) * sin(a.y) + 0.6 * sin(b.y) * sin(b.x)); } }
{ float fine = 1.0 - smoothstep(0.9, 2.2, px), g = abs(sin(0.5 * (w - 2.0 * tw) + 0.6)), cord = 1.0 - smoothstep(0.16, 0.26, g), kn = 1.0 - smoothstep(5.0, 7.0, abs(fract(s0 / 38.5 + vI.y * 7.0) - 0.5) * 38.5 + 5.0 * v * v); c = mix(c, ${C.cord}, fine * max(cord * 0.85, kn * 0.8)); n1 = normalize(n1 + fine * cord * vSide * cos(0.5 * (w - 2.0 * tw) + 0.6) * 0.4); }
m.col = c * (1.0 - 0.32 * uG.w * uB.y); m.n = n1;
} else m.n = normalize(n0 + ax * sin(vI.z * 9.0 + id) * 0.25);
if (vCap.x > 0.5) { m.n = normalize(ax * sign(dot(ax, V)) + n0 * 0.25 * abs(vCap.y)); m.col = kd < 0.5 ? ${C.thick} * 1.9 : ${C.thin} * mix(0.30, 1.15, uB.y); m.open = max(m.open, 0.55); m.sun = max(m.sun, 0.45); }
m.open *= 0.62 + 0.38 * clamp(m.n.z * 0.7 + 0.3, 0.0, 1.0);
if (uG.w > 0.0) { vec2 d9 = vec2(0.45 * (vI.x - uH.y), length((vPl - vec2(-13.0, 4.0)) * vec2(0.9, 1.0))); float far9 = uG.w * (1.0 - exp2(-max(length(d9) - 15.0, 0.0) / 34.0)), r9 = v * v; m.col = mix(m.col, vec3(dot(m.col, vec3(0.3, 0.6, 0.1))) * vec3(0.62, 0.84, 1.12), 0.42 * far9); m.emi += vec3(0.020, 0.036, 0.062) * (far9 * r9 * r9) + m.col * (0.05 * far9); m.open *= 1.0 - 0.27 * far9; m.sun *= 1.0 - 0.42 * far9; m.col *= 1.0 - 0.66 * uG.z; m.emi *= 1.0 - 0.7 * uG.z; m.rough = mix(m.rough, 0.9, uG.z); }
`});if(late())yield;
 const M=G.map(g=>new THREE.Mesh(g,mat));if(late())yield;for(const e of M){if(late())yield;e.frustumCulled=false;e.renderOrder=-2;}if(late())yield;L.g.add(...M);if(late())yield;
 const near=yield*FLESH.near.bits(K,set,L,{F,uB,uG,uH,uPress,uAct,thick:U9.thick});if(late())yield;
 set.update=(S,t)=>{
 if(!L.put(S))return;L.g.visible=!S.aside;if(S.aside)return;set.mood=FLESH.air(o.mood);const lw=L.lw,b=o.beat(t,lw),nm=L.w*1e9,sm=FLESH.smooth;
 uB.value.set(o.sar*b[0],sm((-6.45-lw)/.4),o.glide(t)%145.08,t);uPress.value.set(1,1,2.9,5.0);uG.value.set(lw<-7.1?1:0,lw<-7.1?9*nm:Math.max(9*nm,2000),sm((-7.3-lw)/.5),sm((-6.7-lw)/.5));uH.value.set(96*sm((-6.76-lw)/.12),F,FLESH.unit.WALL,250*sm((-6.92-lw)/.42));
 uAct.value.set(o.act(t),sm((-5.74-lw)/.29));const far=Math.max(5.2*nm,260);M.forEach((e,i)=>{const g=lw>-5.95?SLIM[i]:G[i];if(e.geometry!==g)e.geometry=g;g.instanceCount=upTo(D[i],far);});near.update(S,t,lw,nm);fx.gain(1.25,1.05,.8).fog(3.75+4.5*sm((-6.95-lw)/.5),.42-.16*sm((-6.95-lw)/.5));
 };if(late())yield;
 return set;
});
MU.wide=lw=>FLESH.smooth((-.74-lw)/.90);MU.broad=(w,lw)=>(w==='m'?1+.26*(1-FLESH.smooth((-1.22-lw)/.48)):1);
MU.lift=lw=>FLESH.smooth((-1.27-lw)/.32);
MU.OPEN='vec3 muOpen(vec3 p, float up, float k, float sd) { return vec3(p.x, p.y + up * k * 60.0 * (1.0 - smoothstep(0.0, 140.0, p.y)) + sd * k * 1.9 * exp(-abs(p.y) / 3.4), p.z); }\n';
SETS.mu_arm=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('mu_arm');if(late())yield;const fx=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS.mu_arm.world);if(late())yield;const file=FLESH.file('mu_arm');if(late())yield;const D=file.meta;if(late())yield;const val=v=>({value:v});if(late())yield;const sm=FLESH.smooth;if(late())yield;const V3=a=>new THREE.Vector3(...a);if(late())yield;set.mood=MU.mood;if(late())yield;
 const uFall=val(V3(MU.fall));if(late())yield;const uAxis=val(V3(MU.axis));if(late())yield;const uPull=val(new THREE.Vector4(0,1,1,0));if(late())yield;const uPress=val(new THREE.Vector4(1,1,6,9));if(late())yield;const uTile=val(FLESH.tile());if(late())yield;const uSho=val(new THREE.Vector3());if(late())yield;const uElb=val(new THREE.Vector3());if(late())yield;const uFor=val(new THREE.Vector3());if(late())yield;const uHinge=val(new THREE.Vector3());if(late())yield;const uGo=val(new THREE.Vector2(1,1));if(late())yield;const uWide=val(0);if(late())yield;const uThin=val(1);if(late())yield;const uTube=val(40);if(late())yield;const kept={};if(late())yield;const home={};if(late())yield;
 const make=inSlices(function*(G,tag){
 const m=FX.solid(set,{geo:G,uv:true,rough:.5,coat:.3,wrap:.22,thin:.45,uniforms:{uFall,uAxis,uPull,uPress,uTile,uSho,uElb,uFor,uHinge,uGo,uWide,uThin,uTube},head:`#ifdef attribute
attribute vec4 aKind;
${MU.OPEN}vec3 maTurn(vec3 v, vec3 r) { float a = length(r); if (a < 1e-5) return v; vec3 k = r / a; return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
#endif
${FLESH.LOW}uniform vec3 uFall, uAxis, uSho, uElb, uFor, uHinge; uniform vec4 uPull; uniform vec2 uGo; uniform float uWide, uThin, uTube; varying vec4 vKn; varying vec3 vRest;
`,fhead:'uniform sampler2D uTile;\n',move:`vKn = aKind; vRest = p; float fa9 = smoothstep(-15.0, 45.0, dot(p - uElb, uFor)), bi = step(6.5, aKind.x);
float y9 = abs(p.y), go9 = aKind.x > 6.5 && aKind.x < 7.5 ? 1.0 : 0.0; p = muOpen(p, go9, uPull.x, bi * (aKind.x > 7.5 ? -1.0 : 1.0));
{ vec3 d9 = p - uFall; float a9 = dot(d9, uAxis), w9 = bi * (1.0 - smoothstep(60.0, 112.0, y9)); p = mix(p, uFall + (d9 - uAxis * a9) * uPull.z + uAxis * (a9 * uPull.y), w9); p.xz *= mix(1.0, uThin, bi * (1.0 - smoothstep(24.0, 74.0, y9))); }

{ vec3 b9 = uSho + (uElb - uSho) * clamp(dot(p - uSho, uElb - uSho) / dot(uElb - uSho, uElb - uSho), 0.0, 1.0); vec3 r9 = p - b9; float o9 = max(length(r9) - uTube, 0.0); r9 *= mix(0.90, 1.0, uGo.x) * (1.0 - uGo.x * o9 / (o9 + uTube)); p = mix(p, b9 + r9, 1.0 - fa9); float w8 = smoothstep(-40.0, 40.0, dot(p - uElb, uFor)) * (uGo.y - 1.0); p = uElb + maTurn(p - uElb, uHinge * w8); n = maTurn(n, uHinge * w8); }`,
 last:FLESH.LOWED,
 body:`
vec3 N = normalize(vN), Ng = m.n - N, dx9 = dFdx(vP), dy9 = dFdy(vP); vec2 q = (vUv - vec2(0.5, 0.2)) * vec2(${D.uv.map(x=>x.toFixed(1)).join(', ')}); vec3 T = normalize((cross(dy9, N) * dFdx(q.x) + cross(N, dx9) * dFdy(q.x)) * sign(dot(dx9, cross(dy9, N))) + 1e-9), Bn = cross(N, T);
float px = length(fwidth(vRest)) * 0.6, kd = vKn.x, red = vKn.y / 255.0, ch = vKn.z / 255.0, near9 = 1.0 - smoothstep(0.05, 0.22, px), e9 = smoothstep(0.10, 0.80, dot(N, V)), hem = (vKn.w - 128.0) / 6.0;
if (kd < 0.5 || kd > 6.5) {

vec4 g = texture2D(uTile, vec2(q.y * 0.0090 + ch, q.x * 0.055)), g2 = texture2D(uTile, vec2(q.y * 0.026 + ch, q.x * 0.21)), g3 = texture2D(uTile, vec2(q.y * 0.075, q.x * 0.80 + ch)), t = texture2D(uTile, q * vec2(0.021, 0.013) + ch), t2 = texture2D(uTile, q * vec2(0.090, 0.050) + 0.4 + ch);
float str = 0.5 * g.b + 0.5 * g2.b, fine = 0.6 * g2.b + 0.4 * g3.b, r9 = smoothstep(0.34, 0.66, red + 0.70 * (str - 0.5)), veil = smoothstep(0.50, 0.78, t.a + 0.35 * (t2.a - 0.5));
vec3 c = mix(vec3(0.140, 0.017, 0.016), vec3(0.325, 0.062, 0.047), clamp(0.20 + 0.52 * smoothstep(0.22, 0.78, str) + 0.18 * smoothstep(0.3, 0.7, g3.b) + 0.70 * (t.a - 0.5) + 0.25 * (ch - 0.5), 0.0, 1.0));
c = mix(c, vec3(0.450, 0.210, 0.165), 0.42 * smoothstep(0.38, 0.20, g2.b) * smoothstep(0.35, 0.60, t2.a) + 0.26 * veil * smoothstep(0.35, 0.75, g3.b)); if (kd > 6.5) c *= 1.10;
vec3 s = mix(vec3(0.520, 0.430, 0.340), vec3(0.830, 0.770, 0.660), smoothstep(0.25, 0.72, fine)) * (0.84 + 0.26 * g.b);
m.col = mix(s, c, r9); m.n = normalize(N + T * ((g.b - 0.5) * 0.85 + (g2.b - 0.5) * 0.70 + (g3.b - 0.5) * 0.35 * near9) + Bn * (t2.a - 0.5) * 0.10); m.rough = mix(0.36, 0.50 + 0.10 * veil, r9); m.coat *= mix(0.45, 0.30 + 0.35 * veil, r9);

hem += 0.7 * (t2.a - 0.5); float w9 = uGo.x * (1.0 - clamp(hem / max(fwidth(hem), 0.25) + 0.5, 0.0, 1.0)); vec4 f1 = texture2D(uTile, vRest.xy * vec2(0.11, 0.30) + vRest.z * 0.13), f2 = texture2D(uTile, vRest.yx * vec2(0.09, 0.27) + 0.3 - vRest.z * 0.10);
if (w9 > 0.0) { float lip = 1.0 - smoothstep(0.0, 0.9, -hem); vec3 fs = mix(vec3(0.500, 0.215, 0.165), vec3(0.830, 0.640, 0.520), clamp(0.36 + 0.26 * smoothstep(0.30, 0.70, 0.5 * (f1.b + f2.b) + 0.5 * (g2.b - 0.5)) + 0.4 * lip, 0.0, 1.0)); m.col = mix(m.col * 1.25, fs, w9 * clamp(0.40 + 0.75 * smoothstep(0.30, 0.72, 0.6 * t.a + 0.4 * g.b) + 0.40 * lip, 0.0, 0.96)); m.n = normalize(mix(m.n, normalize(N + T * (f1.b - 0.5) * 0.16 + Bn * (f2.b - 0.5) * 0.16), w9)); m.rough = mix(m.rough, 0.50, w9); m.coat = mix(m.coat, 0.05, w9); float lit9 = clamp(m.sun * max(dot(m.n, uKey), 0.0) * 1.8, 0.0, 1.0); m.col *= mix(vec3(1.0), vec3(0.92, 0.62, 0.52), w9 * (1.0 - lit9)); }
m.open *= 1.0 - uGo.x * 0.45 * (1.0 - smoothstep(0.0, 1.3, hem)) * (1.0 - w9);
} else if (kd < 2.5) { vec4 t = texture2D(uTile, q * vec2(0.05, 0.022)), t2 = texture2D(uTile, q * vec2(0.33, 0.11)); m.col = mix(vec3(0.520, 0.400, 0.290), vec3(0.760, 0.670, 0.530), 0.35 * t2.a + 0.65 * smoothstep(0.3, 0.7, t.a)); m.n = normalize(N + T * (t2.b - 0.5) * 0.30 + Bn * (t2.a - 0.5) * 0.2); m.rough = 0.46; m.coat *= 0.6;
} else if (kd < 3.5) { vec4 t = texture2D(uTile, q * vec2(0.20, 0.06) + ch); m.col = mix(vec3(0.330, 0.050, 0.038), vec3(0.500, 0.165, 0.120), smoothstep(0.35, 0.75, t.a)); m.n = normalize(N + T * (t.b - 0.5) * 0.25); m.rough = 0.32;
} else if (kd < 4.5) { vec4 t = texture2D(uTile, q * vec2(0.20, 0.06) + ch), t2 = texture2D(uTile, q * vec2(0.05, 0.02) + ch); m.col = mix(vec3(0.085, 0.045, 0.095), vec3(0.240, 0.125, 0.180), 0.6 * smoothstep(0.35, 0.75, t.a) + 0.4 * t2.a); m.n = normalize(N + T * (t.b - 0.5) * 0.25); m.rough = 0.40; m.coat *= 0.45;
} else { vec4 g = texture2D(uTile, vec2(q.y * 0.030, q.x * 0.50 + ch)), g2 = texture2D(uTile, vec2(q.y * 0.10, q.x * 1.3 + ch)); m.col = mix(vec3(0.560, 0.420, 0.220), vec3(0.860, 0.760, 0.520), smoothstep(0.25, 0.70, 0.6 * g.b + 0.4 * g2.b)); m.n = normalize(N + T * ((g.b - 0.5) * 0.7 + (g2.b - 0.5) * 0.4)); m.rough = 0.34; }
{ float in9 = mix(1.0, smoothstep(-6.0, 5.0, hem), uGo.x * (1.0 - uWide)); m.open *= 0.62 + 0.38 * in9; m.sun *= 0.45 + 0.55 * in9; }
m.n = normalize(m.n + Ng); m.coat *= smoothstep(0.10, 0.60, m.open) * e9 * e9; m.rough = mix(0.96, m.rough, e9);
`});if(late())yield;
 const e=new THREE.Mesh(G,(late()?(yield):0,m));if(late())yield;e.frustumCulled=false;if(late())yield;e.renderOrder=-1;if(late())yield;e.name=tag;if(late())yield;L.g.add(e);if(late())yield;return e;
 });if(late())yield;
 const his=()=>{const G=file.geo('arm'),H=new THREE.BufferGeometry(),k=G.attributes.aKind.array.slice(),w=file.arr('win_m');for(let i=0;i<w.length;i++)k[4*i+3]=w[i];for(const a in G.attributes)H.setAttribute(a,G.attributes[a]);H.setAttribute('position',new THREE.BufferAttribute(file.arr('arm_m'),3,true));H.setAttribute('aKind',new THREE.BufferAttribute(k,4));H.setIndex(G.index);H.userData={...G.userData,box:D.box_m};H.boundingSphere=G.boundingSphere;H.name='arm_m';return H;};if(late())yield;
 const uSink=val(0);if(late())yield;const m9=new THREE.Matrix4();if(late())yield;
 const shoulder=(w,col)=>{
 const G=file.geo('cape_'+w),m=FX.solid(set,{geo:G,col,soft:true,rough:.64,coat:.07,wrap:.15,grain:{tile:2,scale:.062,bump:.34,col:.07,rough:.16},uniforms:{uSho,uElb,uWide,uSink},head:`#ifdef attribute
attribute vec4 aKind; uniform float uWide, uSink;
vec3 maTurn(vec3 v, vec3 r) { float a = length(r); if (a < 1e-5) return v; vec3 k = r / a; return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
#endif
uniform vec3 uSho, uElb; varying vec4 vRest;
`,move:`vCol = vec4(uCol, uRM.x); vRest = vec4((p - uElb) * 0.1, (127.0 - aKind.w) / 6.0); vec3 a = uElb - uSho, u = normalize(a), r = p - uSho; float s = dot(r, u); r -= u * s; s /= length(a); vec3 e = normalize(cross(u, vec3(1.0, 0.0, 0.0))), f = cross(u, e); float w = atan(dot(r, f), dot(r, e)) - 0.54, b = abs(w); w = sign(w) * 1.13 * uWide * (b < 0.87 ? b / 0.87 : (3.1416 - b) / 2.2716) * smoothstep(0.08, 0.34, s) * (1.0 - smoothstep(0.74, 1.0, s)); p = p - r + maTurn(r, u * w) * (1.0 + 0.30 * abs(w)); n = maTurn(n, u * w); p -= n * uSink;`,
 body:`fxCov *= fxEdge(vRest.w); vec3 e9 = vRest.xyz; float w1 = sin(e9.y * 1.30 + 1.7 * sin(e9.x * 1.10 + e9.z * 0.70)) * sin(e9.x * 1.70 + 1.3 * sin(e9.y * 0.90 + 2.0)), w2 = sin(e9.y * 3.70 + 1.9 * sin(e9.x * 2.90 + e9.z * 2.10 + 1.0)) * sin(e9.z * 3.10 + e9.x * 2.3 + 1.6 * sin(e9.y * 2.60)), lit9 = clamp(max(dot(m.n, uKey), 0.0) * 1.6, 0.0, 1.0);
m.col *= (vec3(1.0, 0.945, 0.915) + vec3(0.045, -0.050, -0.055) * w1 + vec3(0.020, -0.030, -0.030) * w2) * mix(vec3(1.10, 0.86, 0.73), vec3(1.0), smoothstep(0.0, 0.7, lit9)); m.emi += m.col * vec3(0.050, 0.022, 0.014) * (1.0 - lit9); { float g9 = smoothstep(0.10, 0.70, dot(m.n, V)); m.coat *= g9; m.rough = mix(1.0, m.rough, g9); m.open *= 0.62 + 0.38 * g9; }
`}),e=new THREE.Mesh(G,m);e.name='shoulder '+w;e.frustumCulled=false;L.g.add(e);return e;
 };if(late())yield;const cape={w:shoulder('w','#ecd3c1'),m:shoulder('m','#e3c6b1')};if(late())yield;
 home.w=(yield*make.bits(file.geo('arm'),'arm w'));if(late())yield;home.m=(yield*make.bits(his(),'arm m'));if(late())yield;
 const figure=w=>{if(!kept[w]){const s=GL.sets.shell;if(s)s.group.traverse(o=>{const u=o.userData;if(u&&u.flesh&&u.move&&u.mesh)kept[u.mesh.name.slice(-1)]=u;});}return kept[w]||null;};if(late())yield;
 const aside=(w,on)=>{const u=figure(w);if(!u)return;const r=u.flesh,G=r.geometry;if(r.userData.all===undefined)r.userData.all=G.drawRange.count;const c=on?0:r.userData.all;if(G.drawRange.count!==c)G.setDrawRange(0,c);};if(late())yield;
 set.update=(S,t)=>{
 const on=L.put(S),who=S.who==='m'?'m':'w',R=figure(who),body9=GL.sets.shell&&GL.sets.shell.group.visible,av=R&&body9?R.move.value.y:1,here=on&&(!R||!body9||R.flesh.visible);for(const w of['w','m']){const mine=here&&w===who;aside(w,mine);home[w].visible=mine&&!(S.mu_alone>.5);cape[w].visible=mine&&!R&&L.lw<(w==='m'?-.92:-.88)&&L.lw>-1.74;if(cape[w].visible){const e=cape[w],s=R&&R.apart||1;e.matrixAutoUpdate=false;e.matrix.identity();if(s>1){L.g.updateMatrix();e.matrix.copy(L.g.matrix).invert().multiply(m9.makeScale(s,s,1)).multiply(L.g.matrix);}e.matrixWorldNeedsUpdate=true;}if(mine)home[w].geometry.setDrawRange(0,R&&R.clears?Infinity:3*D.seen);}if(!on)return;
 set.mood=FLESH.air(MU.mood);const lw=L.lw,b=MU.beat(t,lw),J=D[who];uWide.value=MU.wide(lw);uSink.value=who==='m'?9*(1-sm((-.95-lw)/.045)):3*(1-sm((-.89-lw)/.04));uTube.value=who==='m'?42+6*sm((-.80-lw)/.16):40;uThin.value=who==='m'?MU.broad(who,lw)/D.broad:1;const far=sm((lw+1.9)/.4);uPull.value.set(MU.lift(lw),b[0],b[1],0);uSho.value.set(...J.S);uElb.value.set(...J.E);uFor.value.set(...J.f);uHinge.value.set(...J.hinge);{const g9=R&&R.clears?sm((-.98-lw)/.24):0;uGo.value.set(Math.max(sm(av*1.3),g9),Math.max(av,g9));}
 const net=sm((-1.4-lw)/.4);uPress.value.set(net,sm((-1.7-lw)/.4),4.2+1.8*(1-net),7.5+1.3*(1-net));
 fx.gain(1.30-.38*far,1.10-.26*far,.7-.1*far).fog(4.2,.30*sm((-2.6-lw)/.7));
 };if(late())yield;
 return set;
});
SETS.mu_arm.world={unit:1e-3,at:[0,0,0],q:[0,0,0,1],lw:[-.26,-.27,-2.62,-2.8]};
SETS.mu_arm.prep=ms=>FLESH.file('mu_arm').prep()&&!!FLESH.tile(ms||8);
MU.field=(file,ms=1e9)=>{const u=MU.field;if(u.got)return u.got;const t0=performance.now(),job=u.job||(u.job=MU.fields(file));do{const r=job.next();if(r.done){u.job=null;return u.got=r.value;}}while(performance.now()-t0<ms);return null;};
MU.fields=function*(file,only){
 const P=file.arr('field_p'),R0=file.arr('field_r'),[lo,sz,fibres0]=file.meta.field,n=only?only.length:P.length/3,fibres=only?n:fibres0,NEAR=only?9:1.3,W=10,DEEP=.034,c=file.meta.bundle,hash=(i,j)=>{const s=Math.sin(i*12.9898+j*78.233)*43758.5453;return s-Math.floor(s);},of=i=>(only?only[i]:i),own=i=>only&&typeof only[i]!=='number',X=(i,j)=>(own(i)?only[i][j]/1000:lo[j]+P[3*of(i)+j]/65535*sz[j])+(only&&j===1? .0035:0);
 const R=(i,k)=>(!own(i)?R0[W*of(i)+k]:k>7?only[i][k===9?3:4]:only[i][5]/90*255*(.84+.32*hash(i+.7,k))),far=i=>Math.hypot(X(i,0)-c[0],X(i,2)-c[1]),rings=i=>(i>=fibres||far(i)<NEAR?3:2),sides=r=>(r===3?8:6),pad=.4,box=only?[[c[0]-3.6,-1,c[1]-3.6],[7.2,2,7.2]]:[lo.map(v=>v-pad),sz.map(v=>v+2*pad)];
 let nv=0,nt=0;for(let i=0;i<n;i++){const r=rings(i),s=sides(r);nv+=s*r+1;nt+=2*s*(r-1)+s;}yield;
 const pos=new Uint16Array(3*nv),nor=new Int16Array(2*nv),bake=new Uint8Array(4*nv),kind=new Uint8Array(4*nv),uv=new Uint16Array(2*nv).fill(32768),col=new Uint8Array(4*nv).fill(128),I=new Uint32Array(3*nt);let v=0,t=0;
 const put=(x,y,z,a,b,d,ao,key,k,tone)=>{const q=[x,y,z],l=Math.abs(a)+Math.abs(b)+Math.abs(d)||1;for(let j=0;j<3;j++)pos[3*v+j]=Math.max(0,Math.min(65535,(q[j]-box[0][j])/box[1][j]*65535));a/=l;b/=l;if(d<0){const e=(1-Math.abs(b))*(a>=0?1:-1);b=(1-Math.abs(a))*(b>=0?1:-1);a=e;}nor[2*v]=Math.round(a*32767);nor[2*v+1]=Math.round(b*32767);bake.set([255*ao,255*key,60,0],4*v);kind.set([k,254,tone,only?102:0],4*v);return v++;};
 for(let i=0;i<n;i++){
 if(i%60===59)yield;const x=X(i,0),y=X(i,1),z=X(i,2),turn=R(i,9)/255*.8,tone=R(i,8),fat=i>=fibres,m=rings(i),S=sides(m),tx=(hash(of(i),1)-.5)*.30,tz=(hash(of(i),2)-.5)*.30;
 const reach=k=>{if(S===8)return R(i,k)/255*.09;const q=k*8/S,a=Math.floor(q),f=q-a;return(R(i,a%8)*(1-f)+R(i,(a+1)%8)*f)/255*.09;};
 const L=fat?[[-.75,.72,-.5,.35,.4],[0,1,.1,.7,.8],[.62,.74,.7,1,1]]:m===3?[[-DEEP,1,.15,.42,.50],[-.0030,.998,.60,.88,.92],[0,.955,.97,1,1]]:[[-DEEP,1,.25,.42,.50],[0,.97,.95,.97,1]],b0=v;let mean=0;for(let k=0;k<8;k++)mean+=R(i,k)/255*.09/8;
 for(const[d,w,up,ao,key]of L)for(let k=0;k<S;k++){const a=turn+k*2*Math.PI/S,r=reach(k),cs=Math.cos(a),sn=Math.sin(a),s=Math.sqrt(1-Math.min(1,up*up));if(!fat&&d<-.003){uv[2*v]=(k*mean*.785/8+.5)*65535;uv[2*v+1]=((d-3)/8+.5)*65535;}put(x+r*w*cs,y+(fat?d*r:d+(d>-.02?r*w*(tx*cs+tz*sn):0)),z+r*w*sn,s*cs-(fat?0:up*tx),up,s*sn-(fat?0:up*tz),ao,key,fat?1:7,tone);if(!fat&&d<-.02)kind[4*v-3]=0;}
 const top=put(x,y+(fat?mean:.05*mean),z,fat?0:-tx,1,fat?0:-tz,1,1,fat?1:7,tone);
 for(let q=0;q<m-1;q++)for(let k=0;k<S;k++){const a=b0+S*q+k,b=b0+S*q+(k+1)%S;I.set([a,a+S,b,b,a+S,b+S],3*t);t+=2;}
 for(let k=0;k<S;k++){I.set([b0+S*(m-1)+k,top,b0+S*(m-1)+(k+1)%S],3*t);t++;}
 }
 const g=new THREE.BufferGeometry(),at=(k,a,s,one=true)=>g.setAttribute(k,new THREE.BufferAttribute(a,s,one));at('position',pos,3);at('aN',nor,2);at('aCol',col,4);at('aBake',bake,4);at('aKind',kind,4,false);at('aUv',uv,2);g.setIndex(new THREE.BufferAttribute(I,1));g.name=only?'mu_cut/tips':'mu_cut/ends';g.userData={box,tris:t};g.boundingBox=new THREE.Box3(new THREE.Vector3(...box[0]),new THREE.Vector3(...box[0].map((q,j)=>q+box[1][j])));g.boundingSphere=g.boundingBox.getBoundingSphere(new THREE.Sphere());return g;
};
MU.held=file=>{if(!MU.held.got){const job=MU.fields(file,NETDATA.unit.tips);let r;do r=job.next();while(!r.done);MU.held.got=r.value;}return MU.held.got;};
SETS.mu_cut=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('mu_cut');if(late())yield;const fx=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS.mu_cut.world);if(late())yield;const file=FLESH.file('mu_cut');if(late())yield;const val=v=>({value:v});if(late())yield;const sm=FLESH.smooth;if(late())yield;
 set.mood=MU.mood;if(late())yield;
 const uFall=val(new THREE.Vector3(...MU.fall));if(late())yield;const uAxis=val(new THREE.Vector3(...MU.axis));if(late())yield;const uPull=val(new THREE.Vector4(0,1,1,0));if(late())yield;const uPress=val(new THREE.Vector4(1,1,4.2,7.5));if(late())yield;const uSkin=val(0);if(late())yield;const uDim=val(0);if(late())yield;const uLay=val(1);if(late())yield;const uHeld=val(0);if(late())yield;const uFlat=val(0);if(late())yield;const uTile=val(FLESH.tile());if(late())yield;const uMeat=val(FLESH.meat());if(late())yield;const D=file.meta;if(late())yield;
 const n1=x=>(Number.isInteger(x)?x+'.0':String(x));if(late())yield;const[LIFT,FREE,BULGE,SWELL,AX,AZ,EDGE,ROUND,SINK]=D.open;if(late())yield;
 const WOUND=`vec3 muWound(vec3 p, float sd, float k) { float q = p.x * p.x / ${n1(AX*AX)} + (p.z + ${n1(AZ)}) * (p.z + ${n1(AZ)}) / ${n1(AZ*AZ)}, e = clamp(1.0 - q, 0.0, 1.0), s = clamp((sqrt(q) - ${n1(1-ROUND)}) / ${n1(ROUND)}, 0.0, 1.0); return vec3(0.0, k * (-sd * ${n1(BULGE)} * e * exp(-abs(p.y) / ${n1(SWELL)}) + sd * ${n1(EDGE)} * (1.0 - sqrt(1.0 - s * s)) * exp(-abs(p.y) / ${n1(SINK)}) + max(sd, 0.0) * ${n1(LIFT)} * (1.0 - smoothstep(0.0, ${n1(FREE)}, p.y))), 0.0); }
`;if(late())yield;
 const PULLED='{ vec3 d9 = p - uFall; float a9 = dot(d9, uAxis); p = uFall + (d9 - uAxis * a9) * uPull.z + uAxis * (a9 * uPull.y); }';if(late())yield;
 const make=(name,scale,sink)=>{
 const G=name==='tips'?MU.held(file):sink<0?MU.field(file):file.geo(name),m=FX.solid(set,{geo:G,uv:true,rough:.38,wrap:.16,thin:.5,uniforms:{uFall,uAxis,uPull,uPress,uSkin,uTile,uMeat,uFur:val(FLESH.fur()),uDim,uOwn:val(new THREE.Vector2(scale,sink)),uLay:name==='tips'?uFlat:uLay,uHeld},head:`#ifdef attribute
attribute vec4 aKind;
${WOUND}#endif
${FLESH.LOW}uniform vec3 uFall, uAxis; uniform vec4 uPull; uniform vec2 uOwn; uniform float uSkin, uDim, uLay; varying vec4 vKn; varying vec3 vRest; flat varying vec3 vAx;
`,fhead:'uniform sampler2D uTile, uMeat, uFur; uniform float uHeld;\n'+FLESH.FUR+MU.SKIN,move:`vKn = aKind; if (mod(aKind.y, 2.0) > 0.5) p.xz = vec2(0.0, ${n1(-AZ)}) + (p.xz - vec2(0.0, ${n1(-AZ)})) * (1.0 - 0.014 * uPull.x); p += muWound(p, mod(aKind.y, 2.0) > 0.5 ? 1.0 : -1.0, uPull.x); vRest = p; if (uOwn.y < -0.5) p.y -= uLay; p -= n * (uSkin * max(uOwn.y, 0.0) + (uOwn.x < 9.0 ? 0.0045 * uDim : 0.0)); ${PULLED}`,
 last:'vAx = normalize(A[0] * uAxis.x + A[1] * uAxis.y + A[2] * uAxis.z); '+FLESH.LOWED,
 body:`
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(vAx, N) + 1e-4), Bn = cross(N, T); float px = length(fwidth(vRest)) * 0.6, kd = vKn.x, cut = vKn.y / 255.0, chance = vKn.z / 255.0; vec2 q = (vUv - 0.5) * uOwn.x;
bool face = cut > 0.5; if (kd > 6.5 && kd < 7.5 && !face) { N = normalize(N - vAx * (dot(N, vAx) * 0.92)); T = normalize(cross(vAx, N)); Bn = cross(N, T); Ng = vec3(0.0); }
m.coat = 0.70;
if (kd < 0.5 || (kd > 7.5 && kd < 8.5)) {

vec4 t2 = texture2D(uTile, q * 0.043 + chance), t3 = t2.bgar;
if (face) {
vec4 t = texture2D(uMeat, q / 1.28 + chance); float fine = 1.0 - smoothstep(0.016, 0.055, px), near8 = 1.0 - smoothstep(0.0018, 0.0070, px), dots = near8 > 0.0 ? texture2D(uTile, q * 11.0 + chance).a - 0.5 : 0.0; vec2 e = (t.rg - 0.5) * 2.0;
m.col = mix(vec3(0.150, 0.010, 0.011), vec3(0.400, 0.044, 0.034), clamp(0.26 * chance + 0.16 * t2.a + 0.24 + 1.05 * fine * (t.a - 0.5) + 0.5 * near8 * dots, 0.0, 1.0)); m.col = mix(m.col, vec3(0.470, 0.215, 0.170), (1.0 - t.b) * mix(0.34, 0.56, near8) * fine + 0.06 * (1.0 - fine)); { float f8 = smoothstep(0.80, 0.94, abs(dot(N, vAx))); N = normalize(mix(N, vAx * sign(dot(N, vAx)), 0.92 * f8)); m.open = mix(m.open, 0.96, 0.88 * f8); m.sun = mix(m.sun, 0.92, 0.80 * f8); } m.n = normalize(N + (fine * 0.34) * (T * e.x + Bn * e.y) + near8 * dots * 0.4 * T + 0.18 * (T * (t3.a - 0.5) + Bn * (t3.b - 0.5)) + 0.14 * (T * (t2.a - 0.5) + Bn * (t2.b - 0.5))); m.open *= mix(1.0, 0.92 + 0.08 * t.b, fine); m.rough = 0.60 + 0.14 * t3.a; { float e8 = smoothstep(0.20, 0.90, dot(N, V)); m.coat *= 0.06 + 0.12 * e8; }
} else {
vec4 g = texture2D(uTile, vec2(q.y * 0.011 + chance, q.x * 0.105)), g2 = texture2D(uTile, vec2(q.y * 0.030, q.x * 0.37 + chance)); float film = smoothstep(0.38, 0.66, t2.a + 0.25 * (g.b - 0.5)) * smoothstep(0.6, 5.0, -q.y * sign(1.0));
m.col = mix(vec3(0.170, 0.012, 0.013), vec3(0.380, 0.046, 0.036), 0.25 * chance + 0.75 * smoothstep(0.25, 0.75, g.b)); m.col = mix(m.col, vec3(0.560, 0.330, 0.285), film * (0.22 + 0.38 * smoothstep(0.45, 0.75, g2.b))); float calm = 1.0 - 0.75 * smoothstep(0.012, 0.070, px); m.n = normalize(N + T * ((g.b - 0.5) * 0.9 * calm + (g2.b - 0.5) * 0.7 * calm)); m.rough = mix(0.52, 0.30, calm) + 0.12 * film; m.coat *= (0.85 + 0.5 * film) * mix(0.35, 1.0, calm);
}
} else if (kd < 1.5) {

vec4 t = texture2D(uTile, vRest.xy * 0.16 + chance), t2 = texture2D(uTile, vRest.xz * 2.3 + vRest.yy * 1.7); m.col = mix(vec3(0.520, 0.310, 0.085), vec3(0.720, 0.500, 0.200), 0.5 * chance + 0.5 * t.a); m.col = mix(m.col, vec3(0.50, 0.17, 0.10), 0.30 * smoothstep(0.45, 0.75, t2.r)); m.n = normalize(N + 0.5 * vec3(t.a - 0.5, t2.a - 0.5, t.b - 0.5)); m.thin = max(m.thin, 0.7); m.rough = 0.36;
} else if (kd < 2.5) {

vec4 t = texture2D(uTile, q * 0.30), t2 = texture2D(uTile, q * 1.1 + 0.3); m.col = mix(vec3(0.420, 0.130, 0.100), vec3(0.760, 0.560, 0.460), smoothstep(0.30, 0.75, 0.6 * t.a + 0.4 * t2.b)); m.col = mix(vec3(0.300, 0.030, 0.026), m.col, smoothstep(0.03, 0.22, uPull.x));
m.n = normalize(N + 0.4 * (T * (t2.a - 0.5) + Bn * (t2.b - 0.5))); m.rough = 0.48; m.coat *= 0.4;
} else if (kd < 3.5) {


vec2 a1 = vec2(q.x * 0.91 + q.y * 0.42, q.y * 0.91 - q.x * 0.42), a2 = vec2(q.x * 0.64 - q.y * 0.77, q.y * 0.64 + q.x * 0.77); vec4 w0 = texture2D(uTile, q * 0.33), t = texture2D(uTile, vec2(a1.x * 0.30 + w0.a * 0.30, a1.y * 1.9 + w0.b * 0.10)), t2 = texture2D(uTile, vec2(a2.x * 0.34 + w0.b * 0.25, a2.y * 2.3) + 0.3), t3 = px < 0.014 ? texture2D(uTile, vec2(q.y * 1.1 + w0.a * 0.4, q.x * 7.0)) : vec4(0.5); float k2 = 1.0 - smoothstep(0.010, 0.050, px), k3 = 1.0 - smoothstep(0.003, 0.014, px), over = smoothstep(-0.10, 0.10, t.b - t2.b + 0.3 * (w0.a - 0.5)), hi = mix(t2.b, t.b, over), st = clamp(0.55 + 0.85 * k2 * (hi - 0.5) + 0.35 * k3 * (t3.b - 0.5) + 0.5 * (w0.a - 0.5), 0.0, 1.0), fat = vKn.w / 255.0;
m.col = mix(mix(vec3(0.270, 0.070, 0.055), vec3(0.540, 0.265, 0.205), smoothstep(0.10, 0.75, st)), mix(vec3(0.400, 0.165, 0.125), vec3(0.720, 0.520, 0.410), smoothstep(0.10, 0.75, st)), smoothstep(0.10, 0.85, chance)); m.n = normalize(N + (T * mix(t2.r - 0.5, t.g - 0.5, over) + Bn * mix(t2.g - 0.5, t.r - 0.5, over)) * 0.5 * k2 + T * (t3.b - 0.5) * 0.25 * k3 + 0.35 * (T * (w0.a - 0.5) + Bn * (w0.b - 0.5))); m.open *= 0.60 + 0.40 * smoothstep(0.1, 0.6, st); m.rough = 0.62; m.coat *= 0.18;
if (fat > 0.02) { vec4 f = textureLod(uFur, q * 0.42, 1.0); float f9 = smoothstep(0.30, 0.62, fat + 0.5 * (f.b - 0.45) + 0.25 * (w0.a - 0.5)); m.col = mix(m.col, mix(vec3(0.470, 0.240, 0.080), vec3(0.800, 0.575, 0.265), smoothstep(0.15, 0.65, f.b)), f9); m.n = normalize(mix(m.n, normalize(N + (T * (f.r - 0.5) + Bn * (f.g - 0.5)) * 1.5 * (1.0 - smoothstep(0.010, 0.040, px))), f9)); m.rough = mix(m.rough, 0.34, f9); m.thin = max(m.thin, 0.6 * f9); }
} else if (kd < 5.5) {

bool art = kd < 4.5; vec4 t = texture2D(uTile, q * 0.7 + chance), t2 = texture2D(uTile, q * 3.1 + chance); float in9 = smoothstep(0.25, 0.75, vKn.w / 255.0);
m.col = art ? mix(vec3(0.560, 0.200, 0.155), vec3(0.760, 0.440, 0.350), 0.5 * t.a + 0.5 * t2.b) : mix(vec3(0.290, 0.120, 0.145), vec3(0.470, 0.255, 0.270), 0.5 * t.a + 0.5 * t2.b); m.col = mix(m.col, art ? vec3(0.150, 0.007, 0.007) : vec3(0.075, 0.006, 0.014), in9); m.n = normalize(N + (0.4 - 0.25 * in9) * (T * (t.a - 0.5) + Bn * (t.b - 0.5))); m.rough = mix(0.40, 0.16, in9);
} else if (kd < 6.5) {

float w = vKn.w / 255.0, f = min(w / 0.9, 1.0), sh = smoothstep(0.93, 0.97, w), ring = smoothstep(0.80, 0.87, f) * (1.0 - smoothstep(0.95, 1.0, f)), rim = smoothstep(0.93, 1.0, f), fine = 1.0 - smoothstep(0.006, 0.030, px); vec4 t = texture2D(uMeat, q * 5.2 + chance), t2 = texture2D(uTile, q * 0.9 + chance), w0 = texture2D(uTile, q * 0.33), s1 = texture2D(uTile, vec2((q.x * 0.91 + q.y * 0.42) * 0.8 + w0.a * 0.5, (q.y * 0.91 - q.x * 0.42) * 4.0 + w0.b * 0.3)), s2 = texture2D(uTile, vec2((q.x * 0.64 - q.y * 0.77) * 0.9 + w0.b * 0.5, (q.y * 0.64 + q.x * 0.77) * 4.6) + 0.3);
vec3 cord = mix(vec3(0.440, 0.245, 0.105), vec3(0.760, 0.540, 0.285), clamp(0.50 + 0.9 * (t2.a - 0.5) + fine * 1.1 * (t.a - 0.5) - fine * 0.5 * (1.0 - t.b), 0.0, 1.0)); m.col = mix(cord, vec3(0.760, 0.640, 0.490), 0.85 * ring); m.col *= 1.0 - 0.55 * rim * (1.0 - sh);
float st = 0.5 * (s1.b + s2.b); m.col = mix(m.col, mix(vec3(0.340, 0.160, 0.105), vec3(0.700, 0.500, 0.365), smoothstep(0.28, 0.72, st + 0.4 * (w0.a - 0.5))), sh);
m.n = normalize(N + (1.0 - sh) * 0.45 * (T * (t.r - 0.5) + Bn * (t.g - 0.5)) * fine + 0.3 * (T * (t2.a - 0.5) + Bn * (t2.b - 0.5)) + sh * 0.8 * (T * (s1.g - 0.5) + Bn * (s2.g - 0.5))); m.rough = mix(0.46, 0.62, sh); m.coat *= mix(0.35, 0.12, sh);
} else if (kd < 7.5) {

vec4 t = texture2D(uTile, vRest.xz * 3.0 + chance), t2 = texture2D(uTile, vRest.xz * 14.0 + chance); vec3 c = mix(vec3(0.175, 0.012, 0.012), vec3(0.420, 0.054, 0.040), chance * 0.65 + 0.35 * t.a);
if (face) { float r1 = 1.0 - smoothstep(0.0010, 0.0040, px); m.col = mix(c, vec3(0.470, 0.150, 0.118), 0.08) * (0.90 + 0.35 * t2.a) * mix(1.0, 0.66 + 0.62 * t2.r, r1); m.n = normalize(N + (T * (t2.a - 0.5) + Bn * (t2.b - 0.5)) * 0.9 + (T * (t.a - 0.5) + Bn * (t.b - 0.5)) * 0.5); m.rough = 0.52; m.coat *= 0.30; }
else {
muFibre(q, px * 0.8, chance, 0.0, N, T, vAx, V, m.col, m.n, m.rough);
}

if (!face) m.col = mix(m.col, vKn.w > 127.0 ? m.col * vec3(1.26, 1.20, 1.16) : mix(m.col * 0.66, vec3(0.040, 0.026, 0.040), 0.14), uDim);

float mine = uHeld * step(90.0, vKn.w); if (mine > 0.0) { m.col = mix(m.col, ${MU.MINE[0].replace('GLOW','1.0')}, mine); m.emi += m.col * (${MU.MINE[1]} * mine); }
} else if (kd < 9.5) { vec4 t = texture2D(uTile, q * vec2(0.35, 0.60)), f1 = flFur(uFur, vec2(q.y * 0.8 + q.x * 0.45, q.x), px * 1.2), f2 = flFur(uFur, vec2(q.y * 0.6 - q.x * 0.8, q.x * 0.7) + 0.4, px * 1.2); float hi = max(f1.b, f2.b * 0.96 + 0.3 * (t.b - 0.5)); m.col = mix(vec3(0.400, 0.140, 0.108), vec3(0.690, 0.440, 0.345), smoothstep(0.25, 0.85, hi + 0.16 * (t.a - 0.5))); m.n = normalize(N + T * ((f1.g - 0.5) * 0.7 + (f2.r - 0.5) * 0.4) + Bn * ((f1.r - 0.5) * 0.3 + (f2.g - 0.5) * 0.6)); m.rough = 0.38; { float e8 = smoothstep(0.15, 0.85, dot(N, V)); m.coat *= 0.9 * e8 * e8; m.rough = mix(0.95, m.rough, e8); } m.col = mix(mix(vec3(0.330, 0.045, 0.036), vec3(0.560, 0.220, 0.170), 0.5 * t.a + 0.5 * hi), m.col, clamp(vKn.w / 255.0 * 1.2 - 0.10 + 0.8 * (hi - 0.55), 0.0, 1.0));
}
if (!face && (kd < 0.5 || (kd > 6.5 && kd < 8.5))) { float e9 = smoothstep(0.12, 0.85, dot(N, V)); m.coat *= (kd < 0.5 ? 0.40 : 0.75) * e9 * e9; m.rough = mix(0.98, max(m.rough, kd < 0.5 ? 0.44 : 0.0), e9); }
if (face && vAx.y * dot(N, vAx) < 0.0) { m.coat *= 0.30; m.rough = max(m.rough, 0.62); m.emi += m.col * vec3(0.30, 0.16, 0.13) * m.open; }
m.n = normalize(m.n + Ng); m.rough = mix(m.rough, 0.24, 0.75 * m.coat * smoothstep(0.12, 0.65, m.open)); if (kd > 6.5 && kd < 7.5) m.sun = mix(m.sun, 0.72, 0.88);
`});
 const e=new THREE.Mesh(G,m);e.frustumCulled=false;L.g.add(e);return e;
 };if(late())yield;
 const cut=make('cut',192,0);if(late())yield;const whole=make('whole',192,1);if(late())yield;const fib=make('fibres',8,0);if(late())yield;const ends=make('ends',8,-1);if(late())yield;const tips=make('tips',8,-1);if(late())yield;tips.renderOrder=-5;if(late())yield;fib.renderOrder=-4;if(late())yield;ends.renderOrder=whole.renderOrder=-3;if(late())yield;cut.renderOrder=-2;if(late())yield;
 set.update=(S,t)=>{
 if(!L.put(S))return;set.mood=FLESH.air(MU.mood);const lw=L.lw,b=MU.beat(t,lw),net=sm((-1.4-lw)/.4),far=sm((lw+1.9)/.4),go=MU.lift(lw);{const G=cut.geometry,U=D.upto;if(!G.all)G.all=G.index.count;let k=0;while(k<U.length&&U[k][0]<9e3*L.w)k++;G.setDrawRange(0,k<U.length?3*U[k][1]:G.all);}{const k=MU.broad(S.who,lw);for(const e of[cut,whole,fib,ends])e.scale.set(k,1,k);}cut.visible=go>0;uPull.value.set(go,b[0],b[1],L.w*1e3);
 uSkin.value=.10*sm((-2.15-lw)/.30);whole.visible=go>0&&lw>-2.46;fib.visible=lw<-2.0&&lw>-3.56;fib.geometry.setDrawRange(0,lw<-2.99?3*D.fib:1e9);
 uHeld.value=S.mu_held||0;tips.visible=uHeld.value>.003&&lw<-2.0&&lw>-3.5;
 ends.visible=lw<-2.42&&lw>-3.36;uLay.value=.05*(1-sm((-2.42-lw)/.22));uDim.value=sm((-2.5-lw)/.6);uPress.value.set(net,1,4.2+1.8*(1-net),7.5+1.3*(1-net));fx.gain(1.30-.38*far,1.10-.26*far,.7-.1*far).fog(4.2,.30*sm((-2.6-lw)/.7));
 };if(late())yield;
 return set;
});
SETS.mu_cut.world={unit:1e-3,at:[0,0,0],q:[0,0,0,1],lw:[-1.0,-1.02,-3.86,-3.98]};
SETS.mu_cut.prep=ms=>FLESH.file('mu_cut').prep()&&!!MU.field(FLESH.file('mu_cut'),ms||8)&&!!MU.held(FLESH.file('mu_cut'))&&!!FLESH.tile(ms||8)&&!!FLESH.meat(ms||8)&&!!FLESH.fur(ms||8);
FLESH.FINE=x=>Math.max(5.5,.5*Math.abs(x));
SETS.mu_fibre=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('mu_fibre');if(late())yield;const fx=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS.mu_fibre.world);if(late())yield;const file=FLESH.file('mu_fibre');if(late())yield;const val=v=>({value:v});if(late())yield;const sm=FLESH.smooth;if(late())yield;
 set.mood=MU.mood;if(late())yield;fx.uDeep.value=1;if(late())yield;
 const uPull=val(new THREE.Vector4(1,1,0,0));if(late())yield;const uPress=val(new THREE.Vector4(1,0,4.0,7.0));if(late())yield;const uDusk=val(new THREE.Vector3(6.0,10.0,10.0));if(late())yield;const uOpen=val(1);if(late())yield;const uFar=val(0);if(late())yield;const uSpread=val(new THREE.Vector2());if(late())yield;const uHeld=val(new THREE.Vector2(0,1));if(late())yield;
 const make=(name,hero)=>{const G=hero?FLESH.finer(file.geo(name),FLESH.FINE):file.geo(name),m=FX.solid(set,{geo:G,uv:true,soft:hero||undefined,flat:hero?undefined:true,rough:.38,wrap:.16,thin:.5,uniforms:{uPull,uPress,uOpen,uFar,uSpread,uDusk,uTile:val(FLESH.tile()),uHeld},head:`#ifdef attribute
attribute vec4 aKind;
#endif
${FLESH.LOW}uniform vec4 uPull;${name!=='hero'?' uniform vec2 uSpread;':''} varying highp vec4 vKn; varying highp vec3 vRest; varying highp float vPx, vFar; flat varying vec3 vAx;
`,fhead:'uniform sampler2D uTile; uniform float uOpen, uFar; uniform vec3 uDusk; uniform vec2 uHeld;\n'+HT.TEAR.replace('0.110','0.050')+MU.SKIN,move:'vKn = aKind; vRest = p;'+(name==='hero'?'':' if (aKind.x < 4.5) p -= n * uSpread.y;')+' p *= vec3(uPull.x, uPull.y, uPull.y);'+(name==='fibres'?' p.y += uSpread.x * clamp(p.y / 26.0, -1.0, 1.0);':''),last:'vAx = normalize(A[0]); vPx = length(eye - vP) / (uPx * projectionMatrix[1][1] * length(A[0])); vFar = length(vP - eye); '+FLESH.LOWED,
 body:`
m.coat = 0.60;
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(vAx, N) + 1e-4); float nV = dot(N, V), px = vPx * 0.0006 * sqrt(1.0 + 1.0 / max(nV * nV, 0.06)), kd = vKn.x, chance = floor(vKn.z + 0.5) / 255.0, more = vKn.w / 255.0; vec2 q = vec2(vUv.x * 2.4, vUv.y * 3.2 - ${(-MU.lay).toFixed(2)});
if (kd > 6.5 && kd < 8.5 && vKn.y < 127.5) { N = normalize(N - vAx * (dot(N, vAx) * 0.92)); T = normalize(cross(vAx, N)); nV = dot(N, V); Ng = vec3(0.0); }
if (kd > 6.5 && kd < 8.5) {
${hero?`{ float e9 = htTear(vRest.xy + vec2(${HT.fall[0].toFixed(3)}, ${HT.fall[1].toFixed(3)}), vec4(-21.0, -2.6, 33.0 * (0.30 + 0.70 * uOpen), 0.01 + 13.19 * uOpen)); if (vRest.z > -8.0 && uOpen > 0.004) { if (e9 < -1.8) discard; fxCov *= clamp(e9 / max(fwidth(e9), 1e-4) + 0.5, 0.0, 1.0); m.open *= 0.75 + 0.25 * smoothstep(0.0, 1.5, e9); } }`:''}
if (vKn.y > 127.0) { vec4 t = texture2D(uTile, vRest.yz * 0.012 + chance), t2 = texture2D(uTile, vRest.yz * 0.09 + chance), t3 = texture2D(uTile, vRest.yz * 0.31); m.col = mix(mix(vec3(0.175, 0.012, 0.012), vec3(0.420, 0.054, 0.040), chance * 0.65 + 0.35 * t.a), vec3(0.470, 0.150, 0.118), 0.08) * (0.80 + 0.28 * t2.a + 0.28 * t3.r); m.n = normalize(N + 0.8 * vec3(0.0, t3.a - 0.5, t3.b - 0.5) + 0.6 * vec3(0.0, t2.a - 0.5, t2.b - 0.5)); m.rough = 0.42; }
else { float k9 = 1.0 - smoothstep(0.00006, 0.00030, px); muFibre(q, px, chance, k9, N, T, vAx, V, m.col, m.n, m.rough); m.thin = max(m.thin, 0.4); if (k9 > 0.0) { vec4 a = texture2D(uTile, vRest.xy * 0.075); m.n = normalize(m.n + k9 * vec3((a.a - 0.5) * 0.20, (a.b - 0.5) * 0.20, 0.0)); m.col *= mix(1.0, 0.94 + 0.14 * a.a, k9); } }
} else if (kd < 4.5) {

float s9 = q.y * 92.0 + chance * 7.0 - uPull.w, i9 = floor(s9), h9 = fract(sin(i9 * 12.99 + chance * 40.0) * 437.58), g9 = fract(i9 * 0.382 + chance), aa = fwidth(s9), c9 = dot(N, V), lat = sqrt(max(1.0 - c9 * c9, 0.0)), u9 = (s9 - i9 - 0.5 - 0.20 * (h9 - 0.5)) * 2.0 + 0.34 * lat * lat * (g9 > 0.5 ? 1.0 : 0.6), l9 = 0.78 + 0.20 * g9, d9 = max(abs(u9) / l9, 1e-3), r9 = sqrt(d9 * d9 + 1.02 * lat * lat), on9 = step(0.24, h9) * (1.0 - smoothstep(0.97 - 2.0 * aa, 0.99 + 2.0 * aa, r9)), dent = 1.0 - smoothstep(0.0, 0.60, r9), nr9 = 1.0 - smoothstep(0.00003, 0.00012, px); vec4 t2 = texture2D(uTile, vRest.xy * 0.17), t8 = texture2D(uTile, vec2(q.y * 210.0, vRest.z * 0.55 + chance));
m.col = mix(vec3(0.270, 0.058, 0.046), vec3(0.400, 0.150, 0.118), smoothstep(0.55, 0.98, lat)) * (0.88 + 0.24 * t2.a) * mix(1.0, 0.80 + 0.42 * t8.a, nr9); m.col = mix(m.col, mix(vec3(0.200, 0.012, 0.014), vec3(0.285, 0.026, 0.024), dent) * (1.0 - 0.40 * smoothstep(0.80, 0.97, r9)) * mix(1.0, 0.88 + 0.24 * t8.b, nr9), on9 * 0.90);
m.col = mix(m.col, vec3(0.170, 0.060, 0.130), 0.70 * smoothstep(0.35, 0.8, more)); m.n = normalize(N + 0.15 * vec3(t2.a - 0.5, t2.b - 0.5, 0.0) + vAx * (0.22 * u9 / l9 * on9)); m.rough = 0.28;
} else { vec4 t2 = texture2D(uTile, vec2(q.y * 9.0 + chance, vRest.z * 0.5 + vRest.y * 0.3)); m.col = mix(vec3(0.440, 0.230, 0.180), vec3(0.660, 0.470, 0.370), 0.6 * chance + 0.4 * t2.b); m.n = normalize(N + 0.6 * T * (t2.b - 0.5)); m.rough = 0.50; m.coat *= 0.5; }
if (kd > 6.5 && kd < 8.5) { float e9 = smoothstep(0.25, 0.95, dot(N, V)); m.coat *= 0.42 * e9 * e9; m.rough = mix(0.98, max(m.rough, 0.46), e9); }
if (kd < 4.5) { float e9 = smoothstep(0.15, 0.70, nV); m.coat *= 0.7 * e9; m.rough = mix(0.9, m.rough, e9); }
m.n = normalize(m.n + Ng); if (kd > 6.5) m.sun = mix(m.sun, 0.72, 0.88);${hero?' if (kd > 6.5) m.open = mix(m.open, 0.84, 0.70);':''}
float mine = kd > 6.5 && kd < 8.5 ? uHeld.x * step(90.0, vKn.w) : 0.0;
m.rough = mix(m.rough, 0.24, 0.75 * m.coat * smoothstep(0.12, 0.65, m.open)); m.col *= mix(vec3(1.0), ${hero?'vec3(1.26, 1.20, 1.16)':'vec3(kd > 6.5 ? 0.66 : 0.95)'}, uPull.z);${hero?'':' if (kd > 6.5) m.col = mix(m.col, vec3(0.040, 0.026, 0.040), 0.14 * uPull.z);'} if (mine > 0.0) { m.col = mix(m.col, ${hero?'m.col * 1.15':MU.MINE[0].replace('GLOW','uHeld.y')}, mine); m.emi += m.col * (${hero?'0.55':MU.MINE[1]} * mine); }
{ float d9 = ${name==='fibres'?'max(smoothstep(uDusk.x, uDusk.y, vFar) * 0.86, smoothstep(uDusk.z, 1.3 * uDusk.z, vFar))':'smoothstep(uDusk.x, uDusk.y, vFar) * 0.86'}, k9 = ${name==='fibres'?'max(d9, 1.0 - (1.0 - uFar) * (1.0 - uFar) * (1.0 - uFar))':'d9'}; if (k9 > 0.0) { m.col *= 1.0 - k9; m.rough = mix(m.rough, 1.0, k9); m.sun *= 1.0 - k9; m.emi = mix(m.emi, vBk * ${name==='fibres'?'mix(vec3(0.80, 0.40, 0.40), vec3(1.0), smoothstep(0.6, 1.0, uFar))':'vec3(0.80, 0.40, 0.40)'}, k9); } }
`}),e=new THREE.Mesh(G,FX.half(m,'vRest vPx vKn vFar px chance q at s s9 i9 e9 p g h h2 f'));e.frustumCulled=false;e.renderOrder=hero?-7:-6;
 L.g.add(e);return e;};if(late())yield;
 const hero=make('hero',true).geometry;if(late())yield;let whole9=hero.index.count;if(late())yield;let round9=whole9;if(late())yield;{
 const I=hero.index.array;if(late())yield;const P=hero.attributes.position;if(late())yield;const[lo,size]=hero.userData.box;if(late())yield;const k=P.array instanceof Float32Array?0:1/65535;if(late())yield;const v=(i,c)=>k?lo[c]+size[c]*P.array[3*i+c]*k:P.array[3*i+c];if(late())yield;const on=new Uint8Array(P.count);if(late())yield;yield*(function*(){for(let i=0;i<P.count;i++){if(late())yield;const x=v(i,0)+HT.fall[0]+21,y=v(i,1)+HT.fall[1]+2.6-.05*x;on[i]=v(i,2)>-8&&Math.hypot(x/33,y/13.2)<.685?1:0;}})();if(late())yield;
 const out=[];if(late())yield;const inn=[];if(late())yield;yield*(function*(){for(let t=0;t<I.length;t+=3){if(late())yield;(on[I[t]]&&on[I[t+1]]&&on[I[t+2]]?inn:out).push(I[t],I[t+1],I[t+2]);}})();if(late())yield;round9=out.length;if(late())yield;hero.index.array.set(out.concat(inn));if(late())yield;hero.index.needsUpdate=true;}if(late())yield;
 const rest=make('fibres',false);if(late())yield;const mate=make('mate',false);if(late())yield;
 set.update=(S,t)=>{if(!L.put(S))return;if(S.aside){L.g.visible=false;return;}
 set.mood=FLESH.air(MU.mood);const b=MU.beat(t,L.lw);uOpen.value=MU.open(L.lw);hero.setDrawRange(0,uOpen.value>.9999?round9:whole9);uFar.value=L.o.lw[3]<-6?sm((-4.22-L.lw)/.18):sm((-4.04-L.lw)/.17);uHeld.value.set(S.mu_held||0,1-.74*sm((-3.02-L.lw)/.28));uSpread.value.set(75*uFar.value*uFar.value*uFar.value,3.2*(1-sm((-2.98-L.lw)/.16)));
 uDusk.value.z=10-5.6*sm((-3.78-L.lw)/.40);rest.visible=uFar.value<1;if(L.lw<-3.4){const D=file.meta.deep,d=1.03e6*uDusk.value.z*Math.pow(10,L.lw);let k=0;while(k<D.length-1&&D[k][0]<d)k++;rest.geometry.setDrawRange(0,3*D[k][1]);}else rest.geometry.setDrawRange(0,1e9);
 mate.visible=L.lw>L.o.lw[3]+.02;{const on=L.o.lw[3]<-6,f=sm((-5.75-L.lw)/.5),g=sm((-5.92-L.lw)/.26);uPress.value.set(1,on?sm((-5.50-L.lw)/.30):0,on?4.6-1.3*f-1.8*g:4,on?9.5-3.2*f-3.0*g:7);}
 uPull.value.set(b[0],b[1],sm((-2.5-L.lw)/.6),t*.7);{const k=sm((-2.99-L.lw)/.40);fx.gain(1.18+.12*k,1.01+.09*k,.66+.04*k).fog(4.2,.17-.11*k);}};if(late())yield;
 return set;
});
SETS.mu_fibre.world={unit:1e-6,at:MU.fall.map(x=>x*1e-3),q:MU.q,lw:[-2.985,-2.995,-5.5,-5.65]};
SETS.mu_fibre.prep=ms=>FLESH.file('mu_fibre').prep()&&!!FLESH.finer(FLESH.file('mu_fibre').geo('hero'),FLESH.FINE,ms||8)&&!!FLESH.tile(ms||8)&&!!FLESH.fur(ms||8);
SETS.mu_cell=inSlices(function*(K){return yield*FLESH.cell.bits(K,'mu_cell',{model:'mu_cell',sar:2.6,beat:MU.beat,mood:MU.cave,soft:true,arm:true});});
SETS.mu_cell.world={unit:1e-6,at:MU.place(0,0,0),q:MU.q,lw:[-3.54,-3.6,-6.58,-6.78]};
SETS.mu_cell.prep=ms=>FLESH.file('mu_cell').prep()&&!!FLESH.unit('mu_cell',ms||8)&&!!FLESH.tile(ms||8)&&!!FLESH.fur(ms||8)&&!!FLESH.store(true,ms||8);
SETS.mu_rods=inSlices(function*(K){
 return yield*FLESH.rods.bits(K,'mu_rods',{model:'mu_cell',at:HT.fall[0]-HT.mline,sar:2600,rest:2600,beat:MU.beat,glide:MU.glide,act:MU.act,mood:MU.night,low:.34});
});
SETS.mu_rods.world={unit:1e-9,at:MU.place(HT.mline,HT.fall[1],HT.fall[2]),q:MU.q,lw:[-5.3,-5.5,-12,-12.1]};
SETS.mu_rods.prep=ms=>FLESH.file('mu_cell').prep()&&!!FLESH.unit('mu_cell',ms||8)&&!!FLESH.tile(ms||8)&&!!FLESH.ropes(ms||8)&&MODELS.prep('head',ms)&&FLESH.near.prep(ms||8);
SETS.head=inSlices(function*(K){
 const{THREE,clamp,lerp}=K;if(late())yield;const set=K.newSet('head');if(late())yield;const D=MUSCLE_DATA;if(late())yield;const J=D.join;if(late())yield;const TH=J.thread;if(late())yield;const M=MODELS.meta('head');if(late())yield;const fx=FX.of(set);if(late())yield;const R=K.rng(41);if(late())yield;const PI=Math.PI;if(late())yield;const TAU=2*PI;if(late())yield;const D2R=PI/180;if(late())yield;
 const arr=n=>MODELS.arr('head',n);if(late())yield;const geo=(n,l)=>MODELS.geo('head',n,l);if(late())yield;const s01=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};if(late())yield;const step=(a,b,x)=>s01((x-a)/(b-a));if(late())yield;
 const root=new THREE.Group();if(late())yield;set.group.add(root);if(late())yield;fx.gain(1.56,.76,.42,1.02);if(late())yield;
 const U1=.042;if(late())yield;const TY=TH.at[1];if(late())yield;const TW=M.tw*D2R;if(late())yield;const RISE=M.rise;if(late())yield;const PER=13*RISE;if(late())yield;const LAT=26;if(late())yield;const SWING=8.4;if(late())yield;
 const T7=()=>{const t=new Float64Array(7);t[3]=1;return t;};if(late())yield;const from=a=>Float64Array.from(a);if(late())yield;
 const V=new Float64Array(3);if(late())yield;const W=new Float64Array(3);if(late())yield;
 const rot=(q,x,y,z,o)=>{const a=q[0],b=q[1],c=q[2],w=q[3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);o[0]=x+w*tx+b*tz-c*ty;o[1]=y+w*ty+c*tx-a*tz;o[2]=z+w*tz+a*ty-b*tx;return o;};if(late())yield;
 const at=(T,x,y,z,o)=>{rot(T,x,y,z,o);o[0]+=T[4];o[1]+=T[5];o[2]+=T[6];return o;};if(late())yield;
 const comp=(B,A,o)=>{const x=B[0]*A[3]+B[3]*A[0]+B[1]*A[2]-B[2]*A[1],y=B[1]*A[3]+B[3]*A[1]+B[2]*A[0]-B[0]*A[2],z=B[2]*A[3]+B[3]*A[2]+B[0]*A[1]-B[1]*A[0],w=B[3]*A[3]-B[0]*A[0]-B[1]*A[1]-B[2]*A[2];at(B,A[4],A[5],A[6],W);o[0]=x;o[1]=y;o[2]=z;o[3]=w;o[4]=W[0];o[5]=W[1];o[6]=W[2];return o;};if(late())yield;
 const inv=(A,o)=>{const x=-A[0],y=-A[1],z=-A[2],w=A[3],p=A[4],q=A[5],r=A[6];o[0]=x;o[1]=y;o[2]=z;o[3]=w;rot(o,p,q,r,W);o[4]=-W[0];o[5]=-W[1];o[6]=-W[2];return o;};if(late())yield;
 const between=(A,B,k,h,o)=>{const s=A[0]*B[0]+A[1]*B[1]+A[2]*B[2]+A[3]*B[3]<0?-k:k;at(A,h[0],h[1],h[2],V);const ax=V[0],ay=V[1],az=V[2];at(B,h[0],h[1],h[2],V);const bx=V[0],by=V[1],bz=V[2];let l=0;for(let i=0;i<4;i++){o[i]=A[i]*(1-k)+B[i]*s;l+=o[i]*o[i];}l=1/Math.sqrt(l);for(let i=0;i<4;i++)o[i]*=l;rot(o,h[0],h[1],h[2],V);o[4]=ax+(bx-ax)*k-V[0];o[5]=ay+(by-ay)*k-V[1];o[6]=az+(bz-az)*k-V[2];return o;};if(late())yield;
 const wave=(a,b,t)=>Math.sin(a+1.7*t)*.5+Math.sin(b+2.9*t)*.3+Math.sin(a*1.7+b+4.7*t)*.2;if(late())yield;
 const NR=2;if(late())yield;const NB=5;if(late())yield;const v4=n=>Array.from({length:n},()=>new THREE.Vector4(0,0,0,1));if(late())yield;const uRoot={value:new THREE.Vector4(0,0,0,1)};if(late())yield;const uRod={value:v4(NR)};if(late())yield;const uBall={value:v4(NB)};if(late())yield;const uT={value:0};if(late())yield;const uHaze={value:new THREE.Vector4(.14,2.5,1.0,1.5)};if(late())yield;const uLit={value:1};if(late())yield;const uFat={value:1};if(late())yield;const uSpot={value:new THREE.Vector4(0,-10,0,.05)};if(late())yield;const uSpotR={value:new THREE.Vector4(.03,.03,.05,1)};if(late())yield;const uPt={value:v4(2)};if(late())yield;const uPtC={value:[0,1].map(()=>new THREE.Vector3())};if(late())yield;const LIGHTS={uPt,uPtC,uSpot,uSpotR,uFat};if(late())yield;
 const uRim={value:new THREE.Vector4(.80,.30,-.52,1.1)};if(late())yield;const room=k=>{const{pitch,parts}=M.atlas,size=[M.atlas.size[0],M.atlas.size[1],SETS.head.deep()],r=parts[k];return r.axes.map((e,i)=>new THREE.Vector4(e[0]/pitch/size[i],e[1]/pitch/size[i],e[2]/pitch/size[i],(-r.lo[i]/pitch+1+r.at[i])/size[i]));};if(late())yield;
 const uSkin={uAtoms:{value:SETS.head.atoms()},uAtomN:{value:new THREE.Vector3(M.atlas.size[0],M.atlas.size[1],SETS.head.deep())},uTile:{value:SETS.head.tile()},uRim};if(late())yield;
 const COMMON=`
varying vec3 vTx; varying vec4 vQt; varying float vFine, vSpot, vHot;
vec3 turnBy(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
vec4 qMul(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
#ifdef attribute
attribute vec4 aDir; uniform vec4 uRod[${NR}], uBall[${NB}], uHaze, uRoot; uniform float uT8, uLit; uniform float uFat; uniform vec4 uSpot, uSpotR;

float spotAt(vec3 p) { vec3 d = (p - uSpot.xyz) * uSpotR.xyz; return mix(uSpot.w, 1.0, exp2(-dot(d, d))); }
vec4 qX(float a) { return vec4(sin(a * 0.5), 0.0, 0.0, cos(a * 0.5)); }
vec3 roomAt(vec4 r[3], vec3 p) { vec4 q = vec4(p, 1.0); return vec3(dot(r[0], q), dot(r[1], q), dot(r[2], q)); }

vec2 sway(float x, float f) { return vec2(0.22 * sin(x * 0.045 + uT8 * 1.9 + f * 2.1) + 0.10 * sin(x * 0.13 - uT8 * 3.1 + f * 5.3), 0.20 * sin(x * 0.05 - uT8 * 1.6 + f * 3.7) + 0.09 * sin(x * 0.12 + uT8 * 2.7 + f * 1.3)); }

float fromThick(vec2 yz) { vec2 u = vec2((yz.x + 26.0) / 78.0, yz.y / 45.0), a = (u - floor(u + 0.5)) * vec2(78.0, 45.0), b = (u - floor(u) - 0.5) * vec2(78.0, 45.0); return sqrt(min(dot(a, a), dot(b, b))); }
vec2 about(vec3 p, vec3 n, float ownRod, float ownBall) {
float open = 1.0, sun = 1.0; vec2 L2 = normalize(uKey.yz); float kl = length(uKey.yz);
for (int i = 0; i < ${NR}; i++) { vec4 r = uRod[i]; if (r.z <= 0.0 || abs(float(i) - ownRod) < 0.5) continue; vec2 d = r.xy - p.yz; float l = length(d), h = max(l / r.z, 1.0), c = dot(n.yz, d) / max(l, 1e-3); open *= 1.0 - 0.62 * clamp(c * 0.75 + 0.25, 0.0, 1.0) / (h * h);
float t = dot(d, L2), m = abs(d.x * L2.y - d.y * L2.x), s = 0.7 + 0.16 * max(t, 0.0); sun *= mix(1.0, 0.42 + 0.58 * smoothstep(r.z * 0.86 - s, r.z * 0.86 + s, m), smoothstep(-0.2 * r.z, 0.7 * r.z, t) * r.w); }
if (ownBall < 0.5) for (int i = 0; i < ${NB}; i++) { vec4 b = uBall[i]; if (b.w <= 0.0) continue; vec3 d = b.xyz - p; float l = length(d), h = max(l / b.w, 1.0), c = dot(n, d) / max(l, 1e-3); open *= 1.0 - 0.80 * clamp(c * 0.8 + 0.2, 0.0, 1.0) / (h * h);
float t = dot(d, uKey), m = length(d - uKey * t), s = 0.6 + 0.14 * max(t, 0.0); sun *= mix(1.0, 0.25 + 0.75 * smoothstep(b.w * 0.85 - s, b.w * 0.85 + s, m), smoothstep(-0.2 * b.w, 0.7 * b.w, t)); }
return vec2(open, sun);
}

float hazed(vec3 P, vec3 eye) { float l = length(eye); vec3 f = -eye / l; float d = dot(P, f), s = length((P - f * d) * vec3(0.92, 1.0, 0.92)); return uAR > 0.5 ? 1.0 : exp2(-pow(max(d - uHaze.x, 0.0) * uHaze.y, 1.25)) * (1.0 - smoothstep(uHaze.z, uHaze.w, s)); }

float stays(vec3 p) { if (uAR < 0.5) return uFat; vec3 P = uRoot.xyz + uRoot.w * p; float e = uHaze.w / 1.4; return (1.0 - smoothstep(1.02 * e, 1.22 * e, length(P.xy * vec2(0.92, 1.0)))) * (1.0 - smoothstep(0.46, 0.70, uRoot.z - P.z)); }
#endif
`;if(late())yield;
 const SKIN=`{ bool tl = vFine > 1.5; float px = length(fwidth(vTx * (tl ? vec3(uTile.w) : uAtomN))), w0 = (1.0 - smoothstep(1.2, 3.4, px)) * min(vFine, 1.0); vec4 b = vec4(0.5, 0.5, 0.5, 1.0); if (w0 > 0.0) b = textureLod(uAtoms, tl ? (uTile.xyz + fract(vTx) * uTile.w) / uAtomN : vTx, 0.0); vec4 qt = normalize(vQt); vec3 nl = normalize(m.n), d = b.xyz * 2.0 - 1.0;
m.col = max(m.col, vec3(0.0)); m.open = clamp(m.open, 0.0, 1.0); m.sun = clamp(m.sun, 0.0, 1.0); m.thin = max(m.thin, 0.0);
float l = length(d), w = smoothstep(0.12, 0.34, l) * w0; vec3 dw = turnBy(qt, d / max(l, 1e-3)); if (tl) { dw = turnBy(qt, d); dw = normalize(dw - nl * dot(dw, nl) + nl * 0.46); w = w0; } d = mix(nl, nl + (dw - nl) * mix(0.56, 0.80, smoothstep(0.12, 0.40, px)), w); float up = dot(normalize(d), nl); if (up < 0.05 && w > 0.0) d += nl * (0.05 - up); m.n = normalize(d);
float c = mix(1.0, mix(tl ? 0.84 : 0.44, 1.0, b.a), w); m.open = (0.10 + 0.90 * m.open) * c; m.sun *= mix(1.0, c, 0.6); m.col *= mix(1.0, 0.72 + 0.28 * b.a, w);
float nv = dot(m.n, V); if (nv < 0.08) { m.n = normalize(m.n + V * (0.08 - nv)); nv = 0.08; } m.rough = mix(0.92, m.rough, smoothstep(0.12, 0.55, nv)); float e = 1.0 - nv; m.emi += (m.col * 0.8 + 0.02) * vec3(0.55, 0.78, 1.0) * (uRim.w * vSpot * e * e * clamp(dot(m.n, uRim.xyz) * 1.3 - 0.1, 0.0, 1.0) * (0.2 + 0.8 * m.open)); m.open *= vSpot; m.sun *= vSpot; m.emi += vec3(1.0, 0.33, 0.15) * (vHot * (0.25 + 0.75 * nv * nv));
for (int i = 0; i < 2; i++) { vec3 d = uPt[i].xyz - vP; float q = dot(d, d); m.emi += (m.col + 0.03) * uPtC[i] * (exp2(-q * uPt[i].w) * (0.35 + 0.65 * max(dot(m.n, d) * inversesqrt(max(q, 1e-8)), 0.0))); } }`;if(late())yield;
 function protein(g,o){
 const n=o.pal.length,uPal={value:o.pal.map(c=>new THREE.Vector3(...FX.lin(c).map(x=>2*x)))};
 const m=FX.solid(set,{geo:g,wrap:o.wrap||.30,thin:.10,rough:o.rough||.7,uniforms:Object.assign({uRod,uBall,uT8:uT,uHaze,uRoot,uLit,uPal},LIGHTS,uSkin,o.uniforms),head:COMMON+`#ifdef attribute\n${o.kinds?'attribute vec4 aKind;':''} uniform vec3 uPal[${n}];\n${o.head||''}\n#endif\n`,fhead:'uniform highp sampler3D uAtoms; uniform vec3 uAtomN, uPtC[2]; uniform vec4 uRim, uTile, uPt[2];',
 move:`float rod = -1.0, own = 0.0, litBy = 1.0, sh = 1.0; int pal = ${o.kinds?'int(aKind.x + 0.5)':'0'}; vec3 pal3 = vec3(1.0); vHot = 0.0; q = vec4(0.0, 0.0, 0.0, 1.0); vFine = 0.0; vTx = vec3(0.0); ${o.place} vQt = q; tint.rgb = uPal[pal] * pal3; { vec4 dq = vec4(-q.xyz, q.w); vec3 kl = turnBy(dq, uKey); float s = clamp((aDir.x + dot(aDir.yzw, kl)) * 1.6, 0.0, 1.0); vec2 ab = about(p, n, rod, own); vBake.x *= mix(1.0, ab.x, sh); vBake.y = s * mix(1.0, ab.y, sh); vSpot = spotAt(p); } ${o.after||''}`,
 last:'vOn = uA * hazed(vP, eye) * litBy * uLit; if (vOn < 0.004 && uAR < 0.5) vOn = 0.0;',body:SKIN});
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;root.add(e);return e;
 }
 const model=(name,l)=>{const g=geo(name,l),o=new THREE.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setAttribute('aDir',new THREE.BufferAttribute(arr(`dir_${name}_${l}`),4,true));o.setIndex(g.index);o.userData=g.userData;return o;};if(late())yield;
 const copies=(name,l,n,attrs)=>{const g=model(name,l),o=new THREE.InstancedBufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(g.index);o.userData=g.userData;o.instanceCount=n;for(const[k,w,A]of attrs){const a=new THREE.InstancedBufferAttribute(A||new Float32Array(n*w),w,A instanceof Uint8Array);if(!A)a.setUsage(THREE.DynamicDrawUsage);o.setAttribute(k,a);}return o;};if(late())yield;
 const ROW=39;if(late())yield;const GAP=22.5;if(late())yield;const thick=(a,b)=>[-LAT+ROW*a,-GAP*b];if(late())yield;const MID=450;if(late())yield;const SARC=2200;if(late())yield;
 const INK={act:['#5f7086','#74859a'],tm:['#46586f','#3f5167'],tn:['#54657c','#4d5f78','#5c6c82'],head:['#a25a4c','#b88a66','#a5988a','#80636f'],hero:['#c9603f','#e3a26e','#e6cba6','#d59a74'],tail:'#5f3532',titin:'#c68c3c',bpc:'#6b4438',neck:['#a06a56','#8c5749']};if(late())yield;
 const uFil={value:new THREE.Vector4()};if(late())yield;const uFil2={value:new THREE.Vector4()};if(late())yield;const uHold={value:new THREE.Vector4()};if(late())yield;const uTone={value:new THREE.Vector4(1,1,1,0)};if(late())yield;const FIL='uniform vec4 uFil, uFil2, uHold, uTone, uRoom[3]; attribute float iA;';if(late())yield;const TWs=TW.toFixed(8);if(late())yield;const A0=2*TW-TAU;if(late())yield;const B0=-(SWING-2*RISE);if(late())yield;const A0s=A0.toFixed(8);if(late())yield;
 const MIDA=(yield*(function*(){const g=geo('actin',0);if(late())yield;const P=g.attributes.position;if(late())yield;const[a,b]=g.userData.box;if(late())yield;const m=[0,0,0];if(late())yield;const top=P.array instanceof Uint16Array?65535:32767;if(late())yield;yield*(function*(){for(let i=0;i<P.count;i++){if(late())yield;for(let k=0;k<3;k++){if(late8())yield;m[k]+=(a[k]+(b[k]-a[k])*P.array[P.itemSize*i+k]/top)/P.count;}}})();if(late())yield;return m;})());if(late())yield;const bead=v=>`vec3(${v.map(x=>x.toFixed(3)).join(', ')})`;if(late())yield;const ALONE=['#a9c1e2','#7d9dca'].map(c=>bead(FX.lin(c).map(x=>2*x)));if(late())yield;
 const actin=(l,n)=>protein(copies('actin',l,n,[['iA',1]]),{pal:INK.act,uniforms:{uFil,uFil2,uHold,uTone,uRoom:{value:room('actin')}},head:FIL,place:`rod = 0.0; vec3 bd; { vec3 mb = normalize(p - ${bead(MIDA)}); n = normalize(mix(n, mb, 0.50 * uTone.w)); bd = mb; float i = iA, id = uFil2.y + iA - uFil2.x, ours = 1.0 - min(abs(id - uFil2.z), 1.0); vTx = roomAt(uRoom, p); vFine = 1.0; pal = int(mod(id, 2.0) + 0.5); vec3 h = fract(vec3(0.1031, 0.1130, 0.1377) * (id + 113.0)); h = fract(h * (h.yzx + 33.33) * 17.7); pal3 = vec3(0.93 + 0.14 * h.x) * (1.0 + 0.05 * (h.yzx - 0.5)) * mix(vec3(1.0), (pal == 0 ? ${ALONE[0]} : ${ALONE[1]}) / uPal[pal], uTone.w) * mix(vec3(1.0), vec3(2.3, 2.05, 1.75), ours * uFil2.w) * mix(vec3(1.0), vec3(1.5, 1.6, 1.65), uHold.w * (1.0 - min(abs(i - uHold.z), 1.0))); vHot = 0.04 * uHold.y * (1.0 - min(abs(i - uHold.x), 1.0)); vec3 j = 0.045 * sin(h * 40.0 + uT8 * (2.2 + 2.0 * h.zxy)); q = qMul(vec4(j.yzx * 0.5, 1.0), qX(${TWs} * i + ${A0s})); q /= length(q); float x = uFil.z + ${RISE} * i, st = stays(vec3(x, uFil.xy)); if (st < 0.02) on = 0.0; p = turnBy(q, p) * st + vec3(x, uFil.xy + sway(x, 0.0)) + j; n = turnBy(q, n); bd = turnBy(q, bd); }`,
 after:'if (uTone.w > 0.0) { vec3 ev = normalize((fxEye() - uRoot.xyz) / uRoot.w - p); float c = clamp(dot(bd, ev), 0.0, 1.0); c = 0.13 + 0.87 * c * c * (3.0 - 2.0 * c); vBake.x = mix(vBake.x, c, 0.85 * uTone.w); vBake.y = mix(vBake.y, c * (0.35 + 0.65 * vBake.y), uTone.w); }'});if(late())yield;
 const NEAR=16;if(late())yield;const actA=actin(0,NEAR);if(late())yield;const actB=actin(1,60);if(late())yield;
 const cordOf=(l,n)=>protein(copies('cord',l,n,[['iA',1]]),{pal:[...INK.tm,...INK.tn],kinds:true,uniforms:{uFil,uFil2,uHold,uTone,uRoom:{value:room('tn')}},head:FIL,place:`rod = 0.0; { vFine = pal > 1 ? 1.0 : 2.0; vTx = pal > 1 ? roomAt(uRoom, p) : p * 0.25; if (pal < 2) { float e9 = 1.7 * (smoothstep(17.0, 25.0, p.x) - smoothstep(-7.0, -14.0, p.x)); q = qX(0.0866 * e9); p = turnBy(q, p); n = turnBy(q, n); p.x += e9; } q = qX(${TWs} * iA + ${A0s} - 0.28); p = turnBy(q, p); p.x += uFil.z + ${RISE} * iA; float st = stays(vec3(p.x, uFil.xy)); if (st < 0.02) on = 0.0; p.yz = p.yz * st + uFil.xy + sway(p.x, 0.0); n = turnBy(q, n); }`});if(late())yield;
 const cordA=cordOf(0,2);if(late())yield;const cordB=cordOf(1,10);if(late())yield;
 const RIG=[['iB',4],['iB2',4]];if(late())yield;const rigid=(name,l,n,pal,rough)=>{const g=copies(name,l,n,RIG),e=protein(g,{pal,kinds:true,rough,head:'attribute vec4 iB, iB2;',place:'rod = iB2.w; litBy = iB2.x; pal3 = vec3(iB2.y); vFine = 2.0; vTx = p * 0.25; q = qX(iB.y); p = turnBy(q, p); p.x += iB.x; float st = stays(vec3(p.x, iB.zw)); if (st < 0.02) on = 0.0; p.yz = p.yz * st + iB.zw + sway(p.x, iB.z * 0.31 + iB.w * 0.17) * iB2.z; n = turnBy(q, n);'});e.at=RIG.map(([k])=>g.attributes[k]);e.max=n;e.n=0;return e;};if(late())yield;
 const PT=[INK.tail,INK.titin,INK.bpc];if(late())yield;const PF=[INK.act[0],INK.act[1],INK.tm[0],INK.tn[0]];if(late())yield;
 const threads14=(l,n)=>{const g=copies('thread',l,n,RIG),e=protein(g,{pal:PF,kinds:true,rough:.7,head:'attribute vec4 iB, iB2;',
 place:`rod = iB2.w; litBy = iB2.x; { int k = pal; float i = aKind.y; vFine = 2.0; vTx = p * 0.25; pal = k == 0 ? int(mod(i, 2.0) + 0.5) : k + 1; vec2 h = fract(vec2(0.1031, 0.1130) * (i * 7.0 + 131.0 * iB.y + iB.z)); pal3 = vec3(iB2.y * (k == 0 ? 0.92 + 0.16 * fract((h.x + h.y) * 17.7) : 1.0)); } q = qX(iB.y); p = turnBy(q, p); p.x += iB.x; float st = stays(vec3(p.x, iB.zw)); if (st < 0.02) on = 0.0; p.yz = p.yz * st + iB.zw + sway(p.x, iB.z * 0.31 + iB.w * 0.17) * iB2.z; n = turnBy(q, n);`});e.at=RIG.map(([k])=>g.attributes[k]);e.max=n;e.n=0;return e;};if(late())yield;
 const WRAPS=(yield*(function*(){const{w,h}=M.wrap;if(late())yield;const pic=k=>{const t=new THREE.DataTexture(arr('wrap_'+k),w,h,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return{value:t};};if(late())yield;return{uWrapA:pic('a'),uWrapB:pic('b'),uTint:{value:PT.map(c=>new THREE.Vector3(...FX.lin(c).map(v=>2*v)))}};})());if(late())yield;
 const trunks=n=>{
 const{r0,r1}=M.wrap,NX=9,NA=15,P=[],S=[],I=[];for(let i=0;i<=NX;i++)for(let j=0;j<=NA;j++){P.push(i/NX,TAU*j/NA,0);S.push(0,0,1);if(i<NX&&j<NA){const a=i*(NA+1)+j,b=a+NA+1;I.push(a,a+1,b,a+1,b+1,b);}}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(S,3));g.setIndex(I);for(const[k,c]of RIG){const a=new THREE.InstancedBufferAttribute(new Float32Array(n*c),c);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);}
 const m=FX.solid(set,{geo:g,rough:.74,wrap:.3,uniforms:Object.assign({uHaze,uRoot,uLit,uRod,uBall,uT8:uT,uRim},LIGHTS,WRAPS,uSkin),head:'varying vec4 vR; uniform sampler2D uWrapA, uWrapB;\n'+COMMON+'#ifdef attribute\nattribute vec4 iB, iB2;\n#endif\n',fhead:'uniform vec3 uTint[3]; uniform highp sampler3D uAtoms; uniform vec3 uAtomN, uPtC[2]; uniform vec4 uRim, uTile, uPt[2];\n',
 move:`{ float th = p.y; vec2 uv = vec2(p.x, th * ${(3/TAU).toFixed(6)}); vec4 a = textureLod(uWrapA, uv, 3.0); float r = ${r0.toFixed(1)} + ${(r1-r0).toFixed(1)} * a.z; vR = vec4(uv, th + iB.y, iB2.y); p = vec3(-20.5 + ${M.period.toFixed(1)} * p.x, r * cos(th + iB.y), r * sin(th + iB.y)); n = vec3(0.0, cos(th + iB.y), sin(th + iB.y)); p.x += iB.x; float st = stays(vec3(p.x, iB.zw)); if (st < 0.02) on = 0.0; p.yz = p.yz * st + iB.zw; vec2 ab = about(p, n, iB2.w, 0.0); vBake.xy = ab; vSpot = spotAt(p); tint.rgb = vec3(1.0); on *= step(0.004, iB2.x); vTx = vec3(p.x - iB.x, r * cos(th), r * sin(th)) * 0.25; vQt = qX(iB.y); vFine = 2.0; vHot = 0.0; }`,
 last:'vOn = uA * hazed(vP, eye) * uLit; if (vOn < 0.004 && uAR < 0.5) vOn = 0.0;',
 body:`{ vec4 a = texture2D(uWrapA, vR.xy), b = texture2D(uWrapB, vR.xy); vec2 t = a.xy * 2.0 - 1.0; vec3 er = vec3(0.0, cos(vR.z), sin(vR.z)), et = vec3(0.0, -er.z, er.y); float k = sqrt(max(1.0 - dot(t, t), 0.05)); m.n = normalize(vec3(1.0, 0.0, 0.0) * t.x + et * t.y + er * k); float nv = dot(m.n, V); if (nv < 0.08) m.n = normalize(m.n + V * (0.08 - nv)); m.col = mix(mix(uTint[0], uTint[1], b.x), uTint[2], b.y) * b.z * b.z * vR.w; m.open = clamp(vBake.x, 0.0, 1.0) * a.w; m.sun = clamp(vBake.y, 0.0, 1.0) * smoothstep(0.06, 0.45, a.w); }
${SKIN}`});
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;root.add(e);e.at=RIG.map(([k])=>g.attributes[k]);e.max=n;e.n=0;return e;
 };if(late())yield;
 const backA=rigid('back',0,2,PT,.72);if(late())yield;const backB=rigid('back',1,9,PT,.72);if(late())yield;const thrA=threads14(0,40);if(late())yield;const thrB=threads14(1,80);if(late())yield;const truA=trunks(60);if(late())yield;const RIGID=[backA,backB,thrA,thrB,truA];if(late())yield;
 const lay=(e,x,turn,y,z,light,tone,swing,rod)=>{if(e.n>=e.max)return;const i=4*e.n++,A=e.at[0].array,B=e.at[1].array;A[i]=x;A[i+1]=turn;A[i+2]=y;A[i+3]=z;B[i]=light;B[i+1]=tone;B[i+2]=swing;B[i+3]=rod;};if(late())yield;
 const upto=(e,n)=>{e.geometry.instanceCount=n;e.visible=n>0;};if(late())yield;
 const XK=3.4;if(late())yield;const SPIN=6*D2R;if(late())yield;
 const THICKS=[[0,0],[1,1],[-1,1],[0,2],[2,0],[2,2],[1,3],[-1,3],[-2,2]].map(([a,b],i)=>{const[y,z]=thick(a,b),h=Math.sin(a*12.9+b*78.2)*43758.5;return{y,z,turn:i?TAU*(h-Math.floor(h)):SPIN,x:i?XK+M.period*((h*7.7)-Math.floor(h*7.7)):XK,lev:i?(b<2?1:2):0};});if(late())yield;
 const THINS=[];if(late())yield;{const seen={};if(late())yield;yield*(function*(){for(const[a,b]of[[0,0],[1,1],[-1,1],[0,2],[2,0],[2,2],[1,3],[-1,3],[-2,2],[-2,0],[3,1]]){if(late())yield;const[y,z]=thick(a,b);for(const[dy,dz]of[[LAT,0],[LAT/2,GAP],[LAT/2,-GAP],[-LAT/2,GAP],[-LAT/2,-GAP],[-LAT,0]]){if(late8())yield;const Y=y+dy,Z=z+dz,k=Math.round(Y)+','+Math.round(Z);if(seen[k]||Z>1||Z<-92||Math.abs(Y)>93)continue;seen[k]=1;const h=Math.sin(Y*3.17+Z*1.31)*9341.7,f=h-Math.floor(h);THINS.push({y:Y,z:Z,turn:Y*Y+Z*Z<1?A0:TAU*f,x:Y*Y+Z*Z<1?B0:36*((f*13.7)%1),lev:Z>-23?1:2,f:Y*.31+Z*.17});}}})();if(late())yield;THINS.sort((p,q)=>q.z-p.z||Math.abs(p.y)-Math.abs(q.y));}if(late())yield;
 const SEAT=['primed','adp','rigor'].map(s=>M.pose[s].map(from));if(late())yield;const HG=M.hinge;if(late())yield;const C0=[-2.0,-6.8,-.3];if(late())yield;const TIP=HG.tip;if(late())yield;
 const REL=SEAT.map(s=>[comp(inv(s[3],T7()),s[4],T7()),comp(inv(s[4],T7()),s[5],T7())]);if(late())yield;
 const _a=T7();if(late())yield;const _b=T7();if(late())yield;const O3=[0,0,0];if(late())yield;
 function bones(l,c,B){
 const i=l<1?0:1,k=l-i,A=SEAT[i],E=SEAT[i+1];
 between(A[0],E[0],k,HG.n,B[0]);between(SEAT[0][1],SEAT[2][1],c,O3,B[1]);between(A[2],E[2],k,C0,B[2]);between(A[3],E[3],k,HG.conv,B[3]);
 between(REL[i][0],REL[i+1][0],k,HG.lev,_a);comp(B[3],_a,B[4]);between(REL[i][1],REL[i+1][1],k,HG.end,_b);comp(B[4],_b,B[5]);
 }
 const LT=Array.from({length:65},(_,i)=>{const B=Array.from({length:6},T7);bones(i/32,1,B);const p=new Float64Array(3);at(B[5],TIP[0],TIP[1],TIP[2],p);return{lev:B[4],end:B[5],tip:p};});if(late())yield;
 const uHero={value:1};if(late())yield;const uBone={value:v4(12)};if(late())yield;const HB=Array.from({length:6},T7);if(late())yield;const HW=Array.from({length:6},T7);if(late())yield;const hero=protein(model('head',0),{pal:INK.hero,kinds:true,wrap:.36,uniforms:{uHero,uBone,uRoomM:{value:room('motor')},uRoomL:{value:room('lever')}},head:'uniform vec4 uBone[12], uRoomM[3], uRoomL[3]; uniform float uHero;',
 place:'own = 1.0; pal3 = vec3(pal == 0 ? uHero : 1.35 * uHero - 0.35); vFine = 1.0; vTx = pal == 0 ? roomAt(uRoomM, p) : roomAt(uRoomL, p); { int a = int(aKind.y + 0.5), b = int(aKind.z + 0.5); float w = aKind.w / 255.0; vec4 qa = uBone[2 * a], qb = uBone[2 * b]; if (dot(qa, qb) < 0.0) qb = -qb; vec3 pa = uBone[2 * a + 1].xyz + turnBy(qa, p), pb = uBone[2 * b + 1].xyz + turnBy(qb, p); q = normalize(mix(qa, qb, w)); p = mix(pa, pb, w); n = turnBy(q, n); }'});if(late())yield;
 const SPREAD=75;if(late())yield;const uPatch={value:new THREE.Vector2(-1e3,0)};if(late())yield;const uGlowH={value:0};if(late())yield;const BONES3=[['iQ0',4],['iP0',4],['iQ1',4],['iP1',4],['iQ2',4],['iP2',4]];if(late())yield;const heads=(l,n)=>{const g=copies('head',l,n,BONES3),e=protein(g,{pal:INK.head,kinds:true,wrap:.34,uniforms:{uPatch,uGlowH,uRoomM:{value:room('motor')},uRoomL:{value:room('lever')},uSoft:{value:l>2?1:0}},head:'uniform float uSoft, uGlowH; attribute vec4 iQ0, iP0, iQ1, iP1, iQ2, iP2; uniform vec4 uRoomM[3], uRoomL[3]; uniform vec2 uPatch;',
 place:`rod = 1.0; litBy = iP0.w; pal3 = vec3(iP1.w) * mix(vec3(1.0), vec3(0.80, 0.94, 1.0), iP2.w); vFine = 1.0 + uSoft; vTx = uSoft > 0.5 ? p * 0.25 : pal == 0 ? roomAt(uRoomM, p) : roomAt(uRoomL, p); { float b = aKind.y < 2.5 ? 0.0 : aKind.y < 4.5 ? 1.0 : 2.0, c = aKind.z < 2.5 ? 0.0 : aKind.z < 4.5 ? 1.0 : 2.0; float w = aKind.w / 255.0; vec4 qa = b < 0.5 ? iQ0 : b < 1.5 ? iQ1 : iQ2, qb = c < 0.5 ? iQ0 : c < 1.5 ? iQ1 : iQ2; if (dot(qa, qb) < 0.0) qb = -qb; vec3 pa = (b < 0.5 ? iP0 : b < 1.5 ? iP1 : iP2).xyz + turnBy(qa, p), pb = (c < 0.5 ? iP0 : c < 1.5 ? iP1 : iP2).xyz + turnBy(qb, p); q = normalize(mix(qa, qb, w)); p = mix(pa, pb, w); n = turnBy(q, n);
vec3 J = iP2.xyz + turnBy(iQ2, vec3(${TIP.map(v=>v.toFixed(2)).join(', ')})); p += 0.05 * sin(uT8 * vec3(5.1, 4.3, 6.2) + J.yzx * 3.0 + J.x); float s = smoothstep(uPatch.x + ${SPREAD}.0 * iP2.w - 6.0, uPatch.x + ${SPREAD}.0 * iP2.w + 14.0, abs(J.x)) * (1.0 - smoothstep(110.0 - 50.0 * iP2.w * uPatch.y, 122.0 - 50.0 * iP2.w * uPatch.y, abs(J.x))) * stays(J); if (uAR > 0.5) { s *= litBy; litBy = 1.0; } if (s < 0.02) on = 0.0; p = J + (p - J) * s; if (s < 0.01) litBy = 0.0; vHot = pal == 0 ? uGlowH * (0.35 + 0.65 * iP2.w) * litBy : 0.0; vBake.x *= mix(0.42, 1.0, smoothstep(7.0, 17.0, fromThick(p.yz))); }`});e.at=BONES3.map(([k])=>g.attributes[k]);e.max=n;return e;};if(late())yield;
 const CAP=[[1,10],[2,34],[3,130],[4,260]];if(late())yield;const HEADS=CAP.map(([l,n])=>heads(l,n));if(late())yield;
 const setHead=(e,i,a,b,c,light,tone,warm)=>{for(let k=0;k<3;k++){const Q=e.at[2*k].array,P=e.at[2*k+1].array,T=k===0?a:k===1?b:c;for(let j=0;j<4;j++)Q[4*i+j]=T[j];for(let j=0;j<3;j++)P[4*i+j]=T[4+j];}e.at[1].array[4*i+3]=light;e.at[3].array[4*i+3]=tone;e.at[5].array[4*i+3]=warm;};if(late())yield;
 const NK=[['iN0',4],['iN1',4],['iN2',4],['iN3',4],['iN4',4]];if(late())yield;const LONG=M.neck.long;if(late())yield;const necks=(l,n)=>{const g=copies('neck',l,n,NK),e=protein(g,{pal:INK.neck,kinds:true,head:'attribute vec4 iN0, iN1, iN2, iN3, iN4;',
 place:`litBy = iN0.w; rod = iN1.w; pal3 = vec3(iN2.w); vFine = 2.0; vTx = p * 0.25; { vec3 P[7]; P[1] = iN0.xyz; P[2] = iN1.xyz; P[3] = iN2.xyz; P[4] = iN3.xyz; P[5] = iN4.xyz; P[0] = 2.0 * P[1] - P[2]; P[6] = 2.0 * P[5] - P[4]; float s = clamp(p.x / ${LONG.toFixed(3)}, -0.04, 1.04) * 4.0, e = floor(clamp(s, 0.0, 3.0)), t = s - e; int i = int(e); vec3 a = P[i], b = P[i + 1], c = P[i + 2], d = P[i + 3], c1 = 0.5 * (c - a), c2 = a - 2.5 * b + 2.0 * c - 0.5 * d, c3 = 0.5 * (d - a) + 1.5 * (b - c), g = b + t * (c1 + t * (c2 + t * c3)), T = normalize(c1 + t * (2.0 * c2 + 3.0 * t * c3)), u = vec3(0.0, g.yz - vec2(iN3.w, iN4.w)); u = normalize(u - T * dot(u, T)); vec3 w = cross(T, u); vec2 y = p.yz * stays(g); if (uAR > 0.5) { y *= litBy; litBy = 1.0; } if (dot(y, y) < 1e-5) on = 0.0; p = g + u * y.x + w * y.y; n = normalize(T * n.x + u * n.y + w * n.z); }`});e.at=NK.map(([k])=>g.attributes[k]);e.max=n;return e;};if(late())yield;
 const neckA=necks(0,1);if(late())yield;const neckB=necks(1,24);if(late())yield;const neckC=necks(2,200);if(late())yield;
 const setNeck=(e,i,P,light,K0,tone)=>{for(let k=0;k<5;k++){const a=e.at[k].array;a[4*i]=P[k][0];a[4*i+1]=P[k][1];a[4*i+2]=P[k][2];}e.at[0].array[4*i+3]=light;e.at[1].array[4*i+3]=K0.lev===0?1:-1;e.at[2].array[4*i+3]=tone;e.at[3].array[4*i+3]=K0.y;e.at[4].array[4*i+3]=K0.z;};if(late())yield;
 const MOLS=[];if(late())yield;const F1=[1,.60,.26,.07,0];if(late())yield;
 yield*inTurn(THICKS,function*(k0,ki){const nx=3;for(let n=-nx;n<=nx;n++){if(late8())yield;for(let j=0;j<3;j++){if(late8())yield;const T=T7(),a=k0.turn+j*TAU/3;T[0]=Math.sin(a/2);T[3]=Math.cos(a/2);T[4]=k0.x+n*M.period;T[5]=k0.y;T[6]=k0.z;for(let p=0;p<3;p++){if(late8())yield;
 const kn=M.neck.rest[p][0],x=T[4]+kn[0];if(Math.abs(x)>104)continue;const o=new Float64Array(3);at(T,kn[0],kn[1],kn[2],o);const az=Math.atan2(o[2]-k0.z,o[1]-k0.y);if(ki&&(Math.sin(az)<-.5||(k0.z<-40&&Math.cos(az)<-.3)))continue;
 const m={K:k0,ki,x,az,ours:!ki&&!n&&!j&&p===1,neck:M.neck.rest[p].map(v=>{const q=new Float64Array(3);at(T,v[0],v[1],v[2],q);return q;}),fold:M.folded[p].map(h=>h.bones.map(b=>comp(T,from(b),T7()))),r:[R(),R(),R(),R(),R(),R()],th:null,i0:0,X0:0,aS:0,dir:az};
 let best=.72;for(const f of THINS){if(late8())yield;const dy=f.y-k0.y,dz=f.z-k0.z;if(Math.abs(Math.hypot(dy,dz)-LAT)>1.5)continue;let d=Math.atan2(dz,dy)-az;d-=TAU*Math.round(d/TAU);if(Math.abs(d)<best){best=Math.abs(d);m.th=f;m.dir=Math.atan2(dz,dy);}}
 if(m.th){let e=9;for(let i=0;i<13;i++){if(late8())yield;let d=TW*i+m.th.turn-m.dir;d-=TAU*Math.round(d/TAU);if(Math.abs(d)<e){e=Math.abs(d);m.i0=i;}}m.aS=TW*m.i0+m.th.turn;m.X0=x-4-m.th.x-RISE*m.i0;}
 const rr=12.4,mid=az+(m.dir-az-TAU*Math.round((m.dir-az)/TAU))*.5;m.rest=[x,k0.y+rr*Math.cos(mid),k0.z+rr*Math.sin(mid)];m.idle=m.r[5]<.16&&!m.ours;m.w0=.55*m.r[4];m.d=Math.hypot(x*.7,m.rest[1]+13,m.rest[2]*1.9)+(m.rest[2]<k0.z-3?14:0);if(m.ours)m.d=-1;MOLS.push(m);
 }}}});MOLS.sort((p,q)=>p.d-q.d);if(late())yield;
 const OURS=MOLS[0];if(late())yield;
 const SM=M.small;if(late())yield;const FREE=0;if(late())yield;const NG=4+2*FREE;if(late())yield;const uGp={value:v4(NG)};if(late())yield;const uGq={value:v4(NG)};if(late())yield;const mid3=L=>[0,1,2].map(k=>L.reduce((q,a)=>q+a[k],0)/L.length);if(late())yield;const CA=mid3(SM.adp);if(late())yield;const CP=SM.pi.find(a=>a[3]===3);if(late())yield;const PB=SM.adp.filter(a=>a[3]===3).sort((a,b)=>Math.hypot(a[0]-CP[0],a[1]-CP[1],a[2]-CP[2])-Math.hypot(b[0]-CP[0],b[1]-CP[1],b[2]-CP[2]))[0];if(late())yield;const TOW=(yield*(function*(){const d=[0,1,2].map(k=>PB[k]-CP[k]);if(late())yield;const l=Math.hypot(...d);if(late())yield;return d.map(v=>v*(1-.30/l));})());if(late())yield;
 const EL=['#c9bda2','#6f8fbd','#c65a40','#f5a53a','#8ab07a'].map(FX.hex);if(late())yield;const ER=[.17,.165,.16,.215,.16];if(late())yield;const NS=(SM.adp.length+SM.pi.length)*(2+FREE);if(late())yield;const small=FX.beads(set,NS,{split:false,rough:.5,wrap:.3,minPx:.5,uniforms:{uGp,uGq,uHaze,uLit},head:`uniform vec4 uGp[${NG}], uGq[${NG}], uHaze; uniform float uLit;`,
 move:'int g = int(iAux.z * 255.0 + 0.5); vec4 gp = uGp[g]; P = gp.xyz + fxTurn(uGq[g], P * gp.w); r *= gp.w; if (r < 0.01) on = 0.0;',last:'{ float l = length(eye); vec3 f = -eye / l; float d = dot(vP, f), s = length((vP - f * d) * vec3(0.92, 1.0, 0.92)); vOn = uLit * uA * (uAR > 0.5 ? 1.0 - step(1.0, s) : exp2(-pow(max(d - uHaze.x, 0.0) * uHaze.y, 1.25)) * (1.0 - smoothstep(uHaze.z, uHaze.w, s))); }'});if(late())yield;root.add(small);if(late())yield;
 {const A=small.at;if(late())yield;let i=0;if(late())yield;const add=(L,c,g,by)=>{for(const[x,y,z,e]of L){A.iPos.set([x-c[0],y-c[1],z-c[2],1.28*ER[e]],4*i);A.iCol.set([...EL[e].map(v=>Math.round(255*v)),e===3?130:26],4*i);A.iAux.set([245,235,g,0],4*i);i++;}void by;};if(late())yield;yield*(function*(){for(let g=0;g<2+FREE;g++){if(late())yield;add(SM.adp,CA,2*g);add(SM.pi,CP,2*g+1);}})();if(late())yield;small.sent();}if(late())yield;
 const G7=T7();if(late())yield;const putG=(g,T,c,size)=>{at(T,c[0],c[1],c[2],V);uGp.value[g].set(V[0],V[1],V[2],size);uGq.value[g].set(T[0],T[1],T[2],T[3]);};if(late())yield;
 const REST=PER-3*SWING;if(late())yield;const spring=x=>(x<=0?0:x>=1?1:1-Math.exp(-5.2*x)*(Math.cos(6.2*x)+.55*Math.sin(6.2*x))*(1-s01(3*x-2)));if(late())yield;
 const slid=turns=>SWING+FLESH.slide(turns);if(late())yield;
 const G=T7();if(late())yield;const _g=T7();if(late())yield;const _h=T7();if(late())yield;const Jp=new Float64Array(3);if(late())yield;const Js=new Float64Array(3);if(late())yield;const NECK=Array.from({length:5},()=>new Float64Array(3));if(late())yield;const NECK0=NECK.map(v=>v.slice());if(late())yield;const ANCH={head:[0,0,0],thin:[0,0,0],thick:[0,0,0],fuel:[0,0,0],step:[0,0,0],stars:[-.16,.50,-.1]};if(late())yield;
 const swayY=(x,f,t)=>.22*Math.sin(x*.045+t*1.9+f*2.1)+.10*Math.sin(x*.13-t*3.1+f*5.3);if(late())yield;const swayZ=(x,f,t)=>.20*Math.sin(x*.05-t*1.6+f*3.7)+.09*Math.sin(x*.12+t*2.7+f*1.3);if(late())yield;
 const turnX=(a,o)=>{o[0]=Math.sin(a/2);o[1]=o[2]=0;o[3]=Math.cos(a/2);return o;};if(late())yield;
 const onSite=(i,x,t,o)=>{turnX(TW*i+A0,o);o[4]=x+RISE*i;o[5]=swayY(o[4],0,t);o[6]=swayZ(o[4],0,t);return o;};if(late())yield;
 const adrift=(a,y,z,p,J,o)=>{turnX(a,o);const q=1/Math.sqrt(1+.25*(y*y+z*z));_g[0]=0;_g[1]=.5*y*q;_g[2]=.5*z*q;_g[3]=q;_g[4]=_g[5]=_g[6]=0;o[4]=o[5]=o[6]=0;comp(o,_g,o);rot(o,p[0],p[1],p[2],V);o[4]=J[0]-V[0];o[5]=J[1]-V[1];o[6]=J[2]-V[2];return o;};if(late())yield;
 const HA=T7();if(late())yield;const HC=T7();if(late())yield;const HF=T7();if(late())yield;const JA=new Float64Array(3);if(late())yield;const JC=new Float64Array(3);if(late())yield;const JF=new Float64Array(3);if(late())yield;const Bt=Array.from({length:6},T7);if(late())yield;const POCK=T7();if(late())yield;
 const OFF=.55;if(late())yield;const state={X:0,x:0,w:0,p:0,site:0,next:0,tip:Jp};if(late())yield;
 function run(turns,t,all,mark){
 const n=Math.floor(turns),p=turns-n,m=Math.floor(n/3),odd=n-3*m,last=odd>1,X=lerp(slid(turns),PER/3*turns,all),c=p+odd;
 const w=Math.floor(X/PER),x=X-PER*w+B0;state.X=X;state.x=x;state.w=w;state.p=p;
 const site=-13*m-2*odd+13*w,next=site,idle=all*step(.58,.95,c)*(1-step(2.62,3,c));state.site=site;state.next=next;
 const free=step(.55,.66,p)*(1-step(.90,1,p)),l0=p<OFF?spring((p-.25)/.3)+step(.38,.46,p):2*(1-step(.68,.87,p)),l1=p<OFF?2*step(.02,.5,p):l0,l=lerp(l0,odd?0:l1,all),cleft=p<OFF?1-all*(odd?1:0):1-step(.55,.61,p)+(1-all*(last?0:1))*step(.985,1,p);
 const trem=lerp(.045,.012,step(0,.1,p))+.05*free,L=clamp(l+trem*wave(1.3,4.1,2.3*t),0,2);bones(L,clamp(cleft,0,1),HB);at(HB[5],TIP[0],TIP[1],TIP[2],Js);
 if(p<OFF)onSite(site,x,t,G);
 else{
 const k=step(.67,.985,p);onSite(site,x,t,HA);onSite(next,x,t,HC);at(HA,LT[64].tip[0],LT[64].tip[1],LT[64].tip[2],JA);at(HC,LT[0].tip[0],LT[0].tip[1],LT[0].tip[2],JC);
 const a0=TW*site+A0,d=TW*(next-site),dd=d-TAU*Math.round(d/TAU),lean=-.66*free*(1-.25*k);
 for(let e=0;e<3;e++)Jp[e]=lerp(JA[e],JC[e],k)+(e===1?-4.6:e===0? .6:1.2)*free*(1+.35*wave(e*2.1+1,e*1.3+4,1.1*t));
 adrift(a0+dd*k+lean+.10*free*wave(.4,2.2,.9*t),.16*free*wave(2.1,.7,.8*t),free*(.10*wave(5.1,3.3,.7*t)+.12),Js,Jp,G);
 }
 if(idle>0){for(let e=0;e<3;e++)JF[e]=OURS.rest[e]+(e? .5:1.2)*wave(e*2+1,e+5,.9*t);adrift(-.62+.22*wave(.4,2.2,.8*t),.25*wave(2.1,.7,.7*t),-.18+.2*wave(5.1,3.3,.6*t),Js,JF,HF);between(G,HF,idle,Js,_h);G.set(_h);}
 for(let b=0;b<6;b++)comp(G,HB[b],HW[b]);
 at(HW[5],TIP[0],TIP[1],TIP[2],Jp);
 {const T=HW[0],pi=step(.235,.36,p),ad=step(.31,.445,p),come=1-step(.42,.54,p),split=step(.80,.835,p),late=(1-spring((p-.25)/.3))*SWING*(1-all),away=(g,L,C,dx,dy,dz,k,spin,size,tow)=>{const e=k*k*(1.4-.4*k);POCK.set(T);POCK[4]=POCK[5]=POCK[6]=0;turnX(spin*e,_g);_g[4]=_g[5]=_g[6]=0;comp(_g,POCK,G7);at(T,C[0]+tow*TOW[0],C[1]+tow*TOW[1],C[2]+tow*TOW[2],V);G7[4]=V[0]+e*(dx+late)+.5*k*wave(g+1,2,1.3*t);G7[5]=V[1]+e*dy+.5*k*wave(g+3,1,1.2*t);G7[6]=V[2]+e*dz;putG(g,G7,O3,size*(1+.45*s01(3*k)));};
 away(0,SM.adp,CA,-.6,-.8,1.3,ad,.3,p<.39?1-.999*step(.31,.39,p):0,0);away(1,SM.pi,CP,-1.2,.5,.8,pi,.3,p<.31?1-.999*step(.24,.31,p):0,0);
 away(2,SM.adp,CA,5.2,-2.8,8,come,-2.6,1.25*step(.255,.33,p)*(1-all*.2)*(1-s01(3*mark-2)),0);const tow=1-split;if(come>0){G7[4]=G7[5]=G7[6]=0;const s=uGp.value[2].w;rot(G7,s*(CP[0]+TOW[0]-CA[0]),s*(CP[1]+TOW[1]-CA[1]),s*(CP[2]+TOW[2]-CA[2]),V);const P2=uGp.value[2];uGp.value[3].set(P2.x+V[0],P2.y+V[1],P2.z+V[2],s);uGq.value[3].copy(uGq.value[2]);}else away(3,SM.pi,CP,0,0,0,0,0,p>.5?1:0,tow);}
 for(let b=0;b<6;b++){const T=HW[b];uBone.value[2*b].set(T[0],T[1],T[2],T[3]);uBone.value[2*b+1].set(T[4],T[5],T[6],0);}
 at(HW[2],-2.6,-6.2,.6,V);uBall.value[0].set(V[0],V[1],V[2],2.9);at(HW[0],-1.6,-8.2,-1.0,V);uBall.value[1].set(V[0],V[1],V[2],2.2);at(HW[4],-6.4,-11,-3,V);uBall.value[2].set(V[0],V[1],V[2],1.7);at(HW[5],-9,-14,-3,V);uBall.value[3].set(V[0],V[1],V[2],1.8);uBall.value[4].w=0;
 }
 const HO=[0,1].map(()=>[T7(),T7(),T7()]);if(late())yield;const GS=T7();if(late())yield;const FR=T7();if(late())yield;const GB=[T7(),T7()];if(late())yield;
 function work(m,X,t,w){
 const r=m.r,sl=.7+.6*r[3];let turn=0,f=25,kb=0,ka=0;const th=m.th&&!m.idle?m.th:null;
 if(th){const u=(X-m.X0)/PER,n=Math.floor(u);f=(u-n)*PER;turn=n-2*Math.floor(n/2);kb=1-step(12.5,19,f);ka=step(28,PER,f);}
 for(let e=0;e<3;e++)JF[e]=m.rest[e]+(e? .7:1.3)*wave(6*r[e]+e,5*r[e+1],sl*t);
 const lb=f<14?2*step(0,12,f):2*(1-step(16,25,f)),sw=th?th.y+swayY(m.x,th.f,t):0,sz=th?th.z+swayZ(m.x,th.f,t):0;
 for(let e=0;e<2;e++){
 const h=e?1-turn:turn,k=e?ka:kb,l=e?0:lb,S=LT[Math.round(32*clamp(l+.03*wave(r[0]*9+h,2,2*t),0,2))],side=(h?-1:1)*(r[1]<.5?1:-1),o=GB[h];
 if(th){turnX(m.aS,GS);GS[4]=m.x-4+f-(e?PER:0);GS[5]=sw;GS[6]=sz;if(k>0){at(GS,S.tip[0],S.tip[1],S.tip[2],JA);for(let c=0;c<3;c++)JF[c]=lerp(JF[c],JA[c],k*(e?1-kb:1));}}
 adrift(m.dir+side*(.50+.62*r[2])+.22*wave(7*r[1]+h,3*r[2],sl*t),(r[3]-.5)*1.3+.25*wave(r[4]*8,h+2,.8*sl*t),side*.35*(r[0]-.3)+.2*wave(r[2]*7,h*3,.7*sl*t),S.tip,JF,FR);
 if(k>0)between(FR,GS,k,S.tip,o);else o.set(FR);
 const B=HO[h];B[0].set(o);comp(o,S.lev,B[1]);comp(o,S.end,B[2]);
 }
 if(w<1)for(let h=0;h<2;h++){const B=HO[h],D0=m.fold[h];for(let b=0;b<3;b++){between(D0[b],B[b],w,b===0?C0:b===1?HG.lev:TIP,_h);B[b].set(_h);}}
 if(w<1)for(let c=0;c<3;c++)JF[c]=lerp(m.neck[0][c],JF[c],w);
 }
 const uZoom={value:new THREE.Vector4(0,0,0,0)};if(late())yield;const uFar={value:new THREE.Vector4(0,0,0,1)};if(late())yield;
 const FB=SETS.head.FB;if(late())yield;const BEND=`
vec2 bendOf(float x) { return vec2(${FB.bend[0].toFixed(1)} * (cos(x / ${FB.bend[1].toFixed(1)} + 0.75) - 0.7317), ${FB.bend[2].toFixed(1)} * (cos(x / ${FB.bend[3].toFixed(1)} - 0.4) - 0.9211)); }
float ends(float x) { return x < 0.0 ? 1.0 - smoothstep(0.75, 1.0, x / ${FB.from.toFixed(1)}) : 1.0 - smoothstep(0.10, 0.85, x / ${FB.to.toFixed(1)}); }
float roundOff(float y) { float d = min(abs(y + ${LAT}.0), 490.0); return 500.0 - sqrt(250000.0 - d * d); }`;if(late())yield;
 const chance=(y,z)=>{const h=Math.sin(Math.round(y)*3.17+Math.round(z)*1.31)*9341.7;return Math.floor(64*(h-Math.floor(h)))/64;};if(late())yield;const spread=(y,z)=>SPREAD*(chance(y,z)*41%1);if(late())yield;
 const rods=(yield*(function*(){
 const N=8;if(late())yield;const P=[];if(late())yield;const S=[];if(late())yield;const I=[];if(late())yield;yield*(function*(){for(let i=0;i<6;i++){if(late())yield;for(let j=0;j<N;j++){if(late8())yield;const a=TAU*j/N;P.push(i,Math.cos(a),Math.sin(a));S.push(0,Math.cos(a),Math.sin(a));if(i<5){const b=i*N+j,c=i*N+(j+1)%N;I.push(b,c,b+N,c,c+N,b+N);}}}})();if(late())yield;
 const L=[];if(late())yield;yield*(function*(){for(let b=0;b<2;b++){if(late())yield;for(let a=-13;a<=13;a++){if(late8())yield;if((a+b)%2)continue;const[y,z]=thick(a,b),here=THICKS.some(k=>Math.hypot(k.y-y,k.z-z)<1);for(const s of[0,-1]){if(late8())yield;const x0=MID+SARC*s;if(s)L.push([x0-800,x0+800,y,z,0]);else if(here)L.push([x0-800,-2,y,z,0],[-3,3,y,z,0],[2,x0+800,y,z,0]);else L.push([x0-800,x0+800,y,z,0]);}for(const[dy,dz]of[[LAT/2,-GAP],[-LAT/2,-GAP],...(b?[]:[[LAT,0],[-LAT,0]])]){if(late8())yield;const Y=y+dy,Z=z+dz+(b?0:0);if(dz&&(a+b)%2)continue;const is=THINS.some(k=>Math.hypot(k.y-Y,k.z-Z)<1);if(is)L.push([MID-SARC/2,-2,Y,Z,1],[-3,3,Y,Z,1],[2,MID-100,Y,Z,1]);else L.push([MID-SARC/2,MID-100,Y,Z,1]);L.push([MID+100,MID+SARC/2,Y,Z,1],[MID-SARC+100,MID-SARC/2,Y,Z,1]);}}}})();if(late())yield;
 const back=l=>(l[3]<-40&&Math.abs(l[2])<96?0:1);if(late())yield;L.sort((p,q)=>back(p)-back(q)||Math.abs(p[2]+LAT)-Math.abs(q[2]+LAT));if(late())yield;const n=L.length;if(late())yield;const g=new THREE.InstancedBufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(S,3));if(late())yield;g.setIndex(I);if(late())yield;g.instanceCount=n;if(late())yield;g.setAttribute('iR',new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l=>l.slice(0,4))),4));if(late())yield;g.setAttribute('iR2',new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l=>[l[4],chance(l[2],l[3])])),2));if(late())yield;
 const m=FX.solid(set,{geo:g,rough:.74,wrap:.3,uniforms:Object.assign({uZoom,uHaze,uRoot,uFar},LIGHTS,WRAPS),head:'varying vec4 vR; varying float vSpot; uniform vec4 uZoom, uHaze, uRoot, uFar; uniform sampler2D uWrapA, uWrapB;\n#ifdef attribute\nattribute vec4 iR; attribute vec2 iR2; uniform vec4 uSpot, uSpotR;\n#endif\n'+BEND,fhead:'uniform vec3 uTint[3];\nfloat hash1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }\n',
 move:`{ float a = iR.x, b = iR.y, e = p.x, end0 = 104.0 - 45.0 * fract(iR2.y * 23.0), half0 = iR.w < -40.0 ? end0 + 1.0 : min(uZoom.x + ${SPREAD}.0 * fract(iR2.y * 41.0), end0 + 1.0), joined = smoothstep(end0 - 16.0, end0, half0); bool ina = abs(a) < 3.5, inb = abs(b) < 3.5, mids = ina && inb; if (mids) { a = -half0; b = half0; } else if (ina) a = end0; else if (inb) b = -end0;
float mid = -uRoot.x / uRoot.w, wide = 2.7 / uRoot.w, lit = 0.85 / uRoot.w; bool past = a > mid + wide || b < mid - wide; a = max(a, mid - wide); b = min(b, mid + wide); float len = b - a, r = (iR2.x < 0.5 ? 11.0 : 4.4) * uFar.w, a1 = min(a + 14.0, a + 0.5 * len), b1 = max(b - 14.0, a + 0.5 * len), x = e < 0.5 ? a : e < 1.5 ? a1 : e < 2.5 ? clamp(mid - lit, a1, b1) : e < 3.5 ? clamp(mid + lit, a1, b1) : e < 4.5 ? b1 : b; bool inner = e < 0.5 ? ina : inb; float k = e < 0.5 || e > 4.5 ? (inner ? mix(0.25, 1.0, joined) : 0.25) : 1.0; vR = vec4(x, iR2.x, iR2.y, atan(p.z, p.y)); p = vec3(x, iR.z + r * k * p.y, iR.w + r * k * p.z - uFar.x * roundOff(iR.z)); { vec3 ds = (vec3(x, iR.zw) - uSpot.xyz) * uSpotR.xyz; vSpot = mix(uSpot.w, 1.0, exp2(-dot(ds, ds))); } n = normalize(vec3(e < 0.5 ? -0.6 : e > 4.5 ? 0.6 : 0.0, n.yz)); vBake.x = 0.5 + 0.5 * clamp(0.5 + 0.5 * n.z + 0.2 * n.y, 0.0, 1.0); vBake.y = clamp(0.35 + n.z + 0.5 * n.y, 0.1, 1.0); if (len < 8.0 || past || (uZoom.y < -0.5 && iR.w > -10.0 && iR.z > 14.0) || (uZoom.y < -1.5 && iR.w > -40.0)) on = 0.0; if (uAR > 0.5) { float w = 1.25 / uRoot.w, c = -uRoot.x / uRoot.w; p.x = clamp(p.x, c - w, c + w); vR.x = p.x; if (abs(uRoot.y + uRoot.w * iR.z) > 1.1 || (iR.x > c + w && iR.x > 2.0) || (iR.y < c - w && iR.y < -2.0)) on = 0.0; } }`,
 last:'{ float l = length(eye); vec3 f = -eye / l; float d = dot(vP, f), s = length((vP - f * d) * vec3(0.92, 1.0, 0.92)); vOn = uA * uZoom.z * (uAR > 0.5 ? 1.0 : exp2(-pow(max(d - uHaze.x, 0.0) * uHaze.y, 1.25)) * (1.0 - smoothstep(uHaze.z, uHaze.w, s))); }',
 body:`{ float X = abs(vR.x - ${MID}.0), px = fwidth(vR.x), w = atan(m.n.z, m.n.y), id = floor(vR.z * 64.0 + 0.5) * 1.37; vec3 e1 = vec3(0.0, -m.n.z, m.n.y), n0 = m.n; bool fat = vR.y < 0.5;

vec2 g = fat ? vec2(7.15, 0.8976) : vec2(5.58, 3.1416), r2 = vec2(1.0, fat ? 12.5 : 4.4); float row = floor(vR.x / g.x), best = 9.0; vec2 to = vec2(0.0); float who = 0.0;
for (int k = -1; k <= 1; k++) { float R0 = row + float(k), a0 = fat ? R0 * 0.349 : R0 * 0.48, c = (w - a0) / g.y, j = floor(c); for (int e = 0; e < 2; e++) { float J = j + float(e), h = hash1(R0 * 3.7 + J * 17.3 + id), h2 = hash1(R0 * 9.1 + J * 5.3 + id); vec2 at = vec2((R0 + 0.5 + (fat ? (h - 0.5) * 0.7 : 0.25 * (mod(J, 2.0) * 2.0 - 1.0))) * g.x, (J + 0.5 + (fat ? (h2 - 0.5) * 0.5 : 0.0)) * g.y + a0), d = (vec2(vR.x, w + 0.5 * g.y) - at) * r2; float l = length(d) * (fat ? 0.9 + 0.35 * h2 : 1.0); if (l < best) { best = l; to = d; who = h; } } }
float R1 = fat ? 4.5 : 3.8, near = 1.0 - smoothstep(0.25 * g.x, 0.62 * g.x, px), bare = fat ? 1.0 - smoothstep(66.0, 86.0, X) : 0.0, u = clamp(best / R1, 0.0, 1.0), knob = (1.0 - bare) * near * (1.0 - smoothstep(0.92, 1.0, u));
vec3 thinC = mix(vec3(${FX.lin('#64748a').map(v=>v.toFixed(4)).join(',')}), vec3(${FX.lin('#64748a').map(v=>v.toFixed(4)).join(',')}), 0.0), headC = mix(vec3(${FX.lin('#a25a4c').map(v=>v.toFixed(4)).join(',')}), who > 0.66 ? vec3(${FX.lin('#a5988a').map(v=>v.toFixed(4)).join(',')}) : vec3(${FX.lin('#80636f').map(v=>v.toFixed(4)).join(',')}), step(0.55, who) * 0.55) * (0.42 + 0.26 * fract(who * 5.7)), tailC = vec3(${FX.lin('#5f3532').map(v=>v.toFixed(4)).join(',')}), meanC = mix(vec3(${FX.lin('#9c4b40').map(v=>v.toFixed(4)).join(',')}), tailC * 1.4, bare);
float full = fat ? step(0.30, fract(who * 7.31)) : 1.0; knob *= full; vec2 uv = vec2((vR.x + 20.5) / 43.0, (w + 3.1416) * 0.477465 + vR.z); vec4 ta = texture2D(uWrapA, uv), tb = texture2D(uWrapB, uv); vec3 backC = mix(mix(uTint[0], uTint[1], tb.x), uTint[2], tb.y) * tb.z * tb.z; vec2 tn = (ta.xy * 2.0 - 1.0) * (fat ? 1.0 - knob : 0.0);
float cord = fat ? 0.0 : near * smoothstep(0.80, 0.93, cos(w - vR.x * 0.0866 + id)); vec3 thinNow = mix(thinC * mix(1.0, 0.80 + 0.26 * who, near), thinC * 0.45, cord);
m.col = fat ? mix(meanC, mix(backC, headC, knob), near) : thinNow; m.col *= 0.84 + 0.2 * vR.z; m.n = normalize(n0 + near * (vec3(1.0, 0.0, 0.0) * tn.x + e1 * tn.y) + knob * u * 1.25 * (vec3(1.0, 0.0, 0.0) * to.x + e1 * to.y) / max(best, 0.2)); m.open *= mix(fat ? 0.8 : 1.0, fat ? mix(ta.w, 1.0 - 0.35 * u * u, knob) : 1.0 - 0.5 * u * u, near); m.sun *= mix(1.0, fat ? mix(smoothstep(0.12, 0.6, ta.w), 1.0, knob) : 1.0, near); m.open *= vSpot; m.sun *= vSpot; }`});if(late())yield;
 const e=new THREE.Mesh(g,(late()?(yield):0,m));if(late())yield;e.frustumCulled=false;if(late())yield;root.add(e);if(late())yield;e.rows=L.map(l=>Math.abs(l[2]+LAT));if(late())yield;e.back=L.filter(l=>!back(l)).length;if(late())yield;return e;
 })());if(late())yield;
 const vec=c=>`vec3(${(typeof c==='string'?FX.lin(c):c).map(v=>v.toFixed(4)).join(', ')})`;if(late())yield;
 const NSTR=2*FB.J+1;if(late())yield;const uLen={value:new THREE.Vector4(1,1,0,0)};if(late())yield;const strands=(yield*(function*(){
 const NX=56;if(late())yield;const NA=5;if(late())yield;const P=[];if(late())yield;const N=[];if(late())yield;const I=[];if(late())yield;yield*(function*(){for(let i=0;i<=NX;i++){if(late())yield;for(let j=0;j<=NA;j++){if(late8())yield;P.push(2*i/NX-1,2*j/NA-1,0);N.push(0,0,1);if(i<NX&&j<NA){const a=i*(NA+1)+j,b=a+NA+1;I.push(a,b,a+1,a+1,b,b+1);}}}})();if(late())yield;
 const g=new THREE.InstancedBufferGeometry();if(late())yield;const A=[];if(late())yield;const C=[];if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(late())yield;g.setIndex(I);if(late())yield;
 yield*(function*(){for(let k=0;k<NSTR;k++){if(late())yield;const s=FB.strand((k+1>>1)*(k%2?1:-1));A.push(s.y,s.z,s.j?s.r:440,s.h);C.push(s.a,s.j?1:0);}})();if(late())yield;g.setAttribute('iS',new THREE.InstancedBufferAttribute(new Float32Array(A),4));if(late())yield;g.setAttribute('iS2',new THREE.InstancedBufferAttribute(new Float32Array(C),2));if(late())yield;g.instanceCount=NSTR;if(late())yield;
 const m=FX.solid(set,{geo:g,rough:.62,wrap:.3,uniforms:{uZoom,uFar,uLen},head:'varying vec4 vR; varying vec3 vE; uniform vec4 uZoom, uFar, uLen;\n#ifdef attribute\nattribute vec4 iS; attribute vec2 iS2;\n#endif\n'+BEND+FB.glsl,
 move:`{ float t = p.x, e = pow(abs(t), mix(1.7, 1.25, uFar.y)), x = t < 0.0 ? -uLen.x * e : uLen.y * e, a = iS2.x + p.y * 1.75, r = iS.z * (1.0 - smoothstep(0.93, 1.0, e)); vec2 c = iS.xy + iS2.y * wobble(x, iS.w); vec3 nr = vec3(0.0, sin(a), cos(a)); vR = vec4(x, r * p.y * 1.75, iS.w, iS2.x); p = vec3(x, c + r * nr.yz) ; p.yz += uFar.y * bendOf(x); n = nr;
float up = cos(p.y * 0.0 + a - iS2.x), lit = clouds(x, iS2.x, 0.0); vE = vec3(lit, up, ends(x)); vBake.x = 0.18 + 0.82 * smoothstep(0.1, 1.0, up); vBake.y = smoothstep(0.25, 0.95, up); }`,
 last:'vOn = uA * uZoom.w * mix(1.0, vE.z, uFar.y * (1.0 - uAR));',
 body:`{ float px = max(fwidth(vR.x), 1.0), X = abs(mod(vR.x - ${MID}.0 + 1100.0 + 260.0 * (vR.z - 0.5), 2200.0) - 1100.0), far = smoothstep(500.0, 1500.0, px), A = mix(1.0 - smoothstep(800.0 - px, 800.0 + px, X), 0.72, max(far, 0.62 * uFar.y)), bare = (1.0 - smoothstep(80.0 - px, 90.0 + px, X)) * (1.0 - far), z = smoothstep(1070.0 - px, 1090.0, X) * (1.0 - far);
float ln = vR.y / 39.0 + 0.5, lw = max(fwidth(ln), 1e-3), near = 1.0 - smoothstep(0.25, 0.7, lw), f = fract(ln) - 0.5; vec3 et = normalize(cross(vec3(1.0, 0.0, 0.0), m.n));
m.col = mix(${vec('#33272f')}, ${vec('#4a1d18')}, mix(A, 0.6 + 0.4 * A, far)) * (1.0 - 0.45 * bare) * (1.0 - 0.6 * z) * (0.75 + 0.5 * vR.z) * mix(1.0, 0.45 + 0.75 * cos(3.1416 * f), near); m.n = normalize(m.n + et * (f * -1.1 * near)); m.open *= uLen.w; m.sun *= uLen.w;
{ float g = uLen.z; m.col *= 1.0 - 1.6 * g; m.emi = mix(vec3(1.0, 0.20, 0.10), vec3(1.0, 0.60, 0.43), min(vE.x, 1.0)) * (g * mix(1.0, A, 0.55) * (1.0 - 0.4 * bare) * vE.x * vE.x * (0.45 + 0.55 * smoothstep(0.15, 0.9, vE.y)) * vE.z); } }`});if(late())yield;
 const e=new THREE.Mesh(g,(late()?(yield):0,m));if(late())yield;e.frustumCulled=false;if(late())yield;root.add(e);if(late())yield;return e;
 })());if(late())yield;
 const uLt={value:new THREE.Vector4(0,6,1,1)};if(late())yield;const lights=(yield*(function*(){
 const L=SETS.head.lights();if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.BufferAttribute(L.p,3));if(late())yield;g.setAttribute('aS',new THREE.BufferAttribute(L.s,4,true));if(late())yield;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);if(late())yield;
 const m=FX.add(FX.solid(set,{geo:g,uniforms:{uFar,uLt}}));if(late())yield;const v=m.vertexShader;if(late())yield;m.name='fx-glow';if(late())yield;
 m.vertexShader=v.slice(0,v.indexOf('varying vec3 vP'))+`attribute vec4 aS; varying vec4 vC; uniform vec4 uFar, uLt;\n`+BEND+`
void main() {
vec3 p = position; float ours = step(abs(p.y + ${LAT}.0), 515.0); p.z -= ours * uFar.x * roundOff(p.y); p.yz += uFar.y * bendOf(p.x);
mat4 M = uSI * modelMatrix; vec3 P = (M * vec4(p, 1.0)).xyz, eye = fxEye(), E = eye - P; float d = length(E); P += E * (0.004 / d); vec4 c = fxClip(P); float px = fxWide(c), s = length(M[0].xyz), off = aS.x <= 0.0 ? ${Math.log(FB.END).toFixed(4)} : ${FB.lo.toFixed(4)} + aS.x * ${FB.span.toFixed(4)};
float on = (aS.x <= 0.0 ? 1.0 : smoothstep(off - 0.12, off + 0.22, uLt.x)) * (1.0 - smoothstep(1.55, 1.95, min(uLt.x, ${FB.full.toFixed(4)}) - off)), k = aS.z, star = pow(k, mix(26.0, 120.0, uFar.y)), m = k * k * k, want = max(uLt.y * s * (0.75 + 0.5 * k), 0.00064 * d * uLt.z * (0.85 + 0.35 * m + 1.9 * star)), r = max(want, 0.8 * px);
float tw = sin(uT * (1.1 + 2.6 * aS.w) + 40.0 * aS.w + 17.0 * k), b = on * uA * uLt.w * (want * want) / (r * r) * (mix(0.20 + 0.55 * m, 0.17 + 0.50 * m * m, uFar.y) + 3.4 * star) * (0.45 + 0.75 * aS.y) * (0.72 + 0.28 * tw) * mix(1.0, ends(p.x) * pow(min(3.2 / d, 1.0), 1.5), uFar.y); vec3 hot = mix(vec3(1.0, 0.26, 0.10), vec3(1.0, 0.70, 0.46), smoothstep(0.15, 1.05, 0.45 * k + 0.6 * aS.y)); hot = mix(hot, vec3(0.86, 0.92, 1.0), smoothstep(0.80, 1.0, fract(aS.w * 7.0)) * 0.85);
vC = vec4(hot * b * uGain.w, 5.0 + 5.0 * star); gl_PointSize = 2.0 * r / px * (2.0 + star); gl_Position = b > 0.003 ? c : vec4(2.0, 2.0, 2.0, 1.0);
}`;if(late())yield;
 m.fragmentShader=`uniform highp float uFin, uAR; varying vec4 vC;
vec3 fin(vec3 c) { vec3 q = 6.2 * c; return uFin > 0.5 ? c * (q + 0.5) / (c * (q + 1.7) + 0.06) : c; }
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; float e = 1.0 - r; vec3 o = fin(vC.rgb * (e * e * (0.07 + 1.3 * exp2(-r * vC.w)))); gl_FragColor = vec4(o, uAR * 0.6 * max(o.r, max(o.g, o.b))); }`;if(late())yield;
 const e=new THREE.Points(g,m);if(late())yield;e.frustumCulled=false;if(late())yield;e.renderOrder=63;if(late())yield;e.name='lights';if(late())yield;root.add(e);if(late())yield;e.go=L.go;if(late())yield;e.stay=L.stay;if(late())yield;e.back=L.back;if(late())yield;return e;
 })());if(late())yield;
 const LIGHT=Math.PI*FB.R*FB.R*1e-6*.8*570*600/2200*(FB.to-FB.from)/(lights.stay-lights.back)/2/1e6;if(late())yield;
 const NAIR=9;if(late())yield;const air=FX.glow(set,NAIR,{light:1,fall:2.2,order:58});if(late())yield;root.add(air);if(late())yield;yield*(function*(){for(let i=0;i<NAIR;i++){if(late())yield;const x=FB.from*.5+(FB.to*.62-FB.from*.5)*Math.pow(i/(NAIR-1),1.35),y=FB.bend[0]*(Math.cos(x/FB.bend[1]+.75)-.7317),z=FB.bend[2]*(Math.cos(x/FB.bend[3]-.4)-.9211);air.at.iPos.set([x,y,z-FB.R-6000,58000],4*i);air.at.iCol.set([255,150,105,255],4*i);}})();if(late())yield;air.sent();if(late())yield;
 const spark=FX.glow(set,2,{light:.22,fall:5,order:60});if(late())yield;root.add(spark);if(late())yield;spark.at.iCol.set([255,196,140,0,255,206,120,0],0);if(late())yield;
 const MARK=0;if(late())yield;const TICK=[2.4,7.4];if(late())yield;const HZ=1.2;if(late())yield;const NLINE=5;if(late())yield;const HOLD=[-1.0,-3.6,1.6];if(late())yield;const lines=FX.links(set,NLINE,{minPx:1.6,maxPx:8,light:.9,hot:.2,order:61});if(late())yield;root.add(lines);if(late())yield;yield*(function*(){for(let i=0;i<NLINE;i++){if(late())yield;lines.at.iCol.set([240,250,255,0],4*i);}})();if(late())yield;
 const line=(i,x0,y0,x1,y1,w,light)=>{const A=lines.at.iA,E=lines.at.iB,k=4*i;A[k]=x0;A[k+1]=y0;E[k]=x1;E[k+1]=y1;A[k+2]=E[k+2]=HZ;A[k+3]=E[k+3]=w;lines.at.iCol[k+3]=255*clamp(light,0,1);};if(late())yield;
 function drawLines(mark,hold){
 const m=mark,x0=2*RISE+RISE*(MARK-2),y=TICK[1]-1.1,e=x0+SWING-.25;lines.visible=m>.003;if(m<=.003)return 0;
 line(0,x0,TICK[0],x0,TICK[1],.22,m);line(1,x0+SWING,TICK[0],x0+SWING,TICK[1],.22,m);line(2,x0+.25,y,e,y,.18,.9*m);line(3,e,y,e-.9,y+.6,.18,.9*m);line(4,e,y,e-.9,y-.6,.18,.9*m);lines.sent();return m;
 }
 uRod.value[0].set(0,0,4.3,1);if(late())yield;uRod.value[1].set(-LAT,0,8.2,1);if(late())yield;
 const MANY=.37;if(late())yield;const UN=FB.END;if(late())yield;const RANGE=Math.log(U1*MANY/UN);if(late())yield;const even=y=>.5-Math.sin(Math.asin(1-2*clamp(y,0,1))/3);if(late())yield;const zoomed=far=>{const x=even(far),a=.26,b=.30,v=1/(1-.5*a-.5*b);return x<a?v*x*x/(2*a):x<1-b?v*(x-.5*a):1-v*(1-x)*(1-x)/(2*b);};if(late())yield;
 const CLOSE=2.0;if(late())yield;const NONE=[0,0,0,0];if(late())yield;const
 HOME=new THREE.Vector3(TH.at[0],TY,TH.at[2]);if(late())yield;const SOME=new THREE.Vector3(0,.16,0);if(late())yield;const LAST=new THREE.Vector3(...FB.place);if(late())yield;const TURN=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,FB.yaw*D2R,FB.roll*D2R,'ZYX'));if(late())yield;const STRAIGHT=new THREE.Quaternion();if(late())yield;const ln=Math.log;if(late())yield;const FOCUS=new THREE.Vector3();if(late())yield;
 const upTo=v=>{let i=lights.stay,j=lights.go.length;while(i<j){const k=i+j>>1;if(lights.go[k]<v)i=k+1;else j=k;}return i;};if(late())yield;
 function update(S,t){
 const a=S.head_a===undefined?1:S.head_a,all=clamp(S.head_all,0,1),far0=clamp(S.head_far,0,1),far=zoomed(far0),wide=far>0,grown=s01(a),mark=clamp(S.head_mark,0,1),solo=1-s01(all*1.6);uT.value=t;uTone.value.w=solo;uHero.value=lerp(1,1.9,solo);
 const close=s01(S.head_near||0)*solo,U=U1*Math.exp(ln(.60)*(1-grown)+ln(MANY)*s01(all)-RANGE*far+ln(CLOSE)*close),lu=ln(U),rp=root.position,turned=s01((far-.52)/.46);
 rp.copy(HOME).lerp(SOME,s01(all)).lerp(LAST,s01(far*1.15));root.scale.setScalar(U);root.quaternion.copy(STRAIGHT).slerp(TURN,turned);uRoot.value.set(rp.x,rp.y,rp.z,U);
 fx.gain(lerp(2.1,1.0,far),lerp(.42,.8,far),lerp(.42,.5,far),1.02);
 {const w=lerp(3.2,1,s01((a-.35)/.6))*lerp(1,1.5,s01(all))*lerp(1,2.1,close)*Math.min(U1/U,400);uSpot.value.set(2*(1-all),-10*(1-all),3,lerp(.05,.16,s01(all)));uSpotR.value.set(1/(24*w),1/(20*w),1/(15*w),1);uFat.value=lerp(.35,1,s01((a-.15)/.7));}
 const k5=s01(far0*5);uHaze.value.w=lerp(Math.min(1.7,92*Math.max(U,.0155)),3.2,Math.max(k5,close));uHaze.value.z=lerp(uHaze.value.w*.62,2.1,k5);
 const inner=wide?lerp(-SPREAD,118,clamp((ln(.0140)-lu)/ln(.0140/.0052),0,1)):-1e3,mols=inner<116,patch=104;uPatch.value.set(inner,wide?s01(far0*6):0);uGlowH.value=1.5*s01((ln(.030)-lu)/1.3);
 uZoom.value.set(inner,wide?0:-2,(wide?s01((ln(.0155)-lu)/.25):1)*lerp(1,.34,s01((ln(.006)-lu)/1.6)),s01((ln(.0058)-lu)/.9));uFar.value.set(s01((ln(.0050)-lu)/1.3),s01((ln(.00045)-lu)/2.2),1,1-s01((ln(.00095)-lu)/.6));
 rods.visible=wide&&lu<ln(.0155)&&uFar.value.w>.01;if(rods.visible){let n=rods.back;const top=1.9/U;while(n<rods.rows.length&&rods.rows[n]<top)n++;rods.geometry.instanceCount=n;}else if(!wide&&45*U<lerp(.90,1.22,clamp((U-.034)/.007,0,1))&&all>.02){rods.visible=true;rods.geometry.instanceCount=rods.back;}
 strands.visible=uZoom.value.w>0;if(strands.visible){strands.geometry.instanceCount=Math.min(S.head_round>.5?NSTR:73,2*Math.ceil(2.1/U/1080)+3);uLen.value.set(Math.min(4/U,-FB.from),lerp(Math.min(4/U,FB.to),FB.to,uFar.value.y),.25*s01((ln(.00012)-lu)/2.0),lerp(.6,.34,far));}
 lights.visible=lu<ln(.0125);if(lights.visible){uLt.value.set(lu,3.2,1+.5*s01((ln(.004)-lu)/1.2)*(1-.30*uFar.value.y),lerp(.42,2.45,s01((ln(.004)-lu)/3.6))*s01((ln(.0125)-lu)/1.3));const i=upTo(lu+.12),low=Math.min(lu,FB.full)-1.95;const i0=low>ln(UN)?upTo(low):S.head_round>.5?0:lights.back;
 lights.geometry.setDrawRange(i0,i-i0);}
 air.visible=far>.7;if(air.visible)air.material.uniforms.uLine.value.x=.050*s01((far-.7)/.3);
 const fine=U>.0335||a<.999,deep=lerp(.90,1.22,clamp((U-.034)/.007,0,1));run(S.head_turns,t,all,mark);if(close>0){at(HW[0],CA[0],CA[1],CA[2],V);rp.x=lerp(rp.x,-U*(.85*V[0]+1.2),close);rp.y=lerp(rp.y,-U*(.6*V[1]-3.6),close);rp.z=lerp(rp.z,-.30,close);uRoot.value.set(rp.x,rp.y,rp.z,U);}at(HW[1],C0[0]+6.4,C0[1]+1.6,C0[2]+1.5,V);
 const lit=drawLines(mark,(1-s01((far0-.1)/.2))*(1-s01(all*3)));hero.visible=mols&&fine;small.visible=mols&&U>.0125;uFil2.value.w=0;
 ANCH.head[0]=rp.x+U*V[0];ANCH.head[1]=rp.y+U*V[1];ANCH.head[2]=rp.z+U*V[2];ANCH.thin[0]=rp.x+U*13;ANCH.thin[1]=rp.y+U*5;ANCH.thin[2]=rp.z;ANCH.thick[0]=rp.x+U*21;ANCH.thick[1]=rp.y-U*21.5;ANCH.thick[2]=rp.z+U*4;
 {const g=uGp.value[2],k=step(.42,.54,state.p);ANCH.fuel[0]=rp.x+U*(g.x+lerp(-1.6,4.4,k));ANCH.fuel[1]=rp.y+U*(g.y+lerp(3.0,-1.2,k));ANCH.fuel[2]=rp.z+U*g.z;const x1=state.x-SWING*spring((state.p-.25)/.3)+RISE*(state.site+MARK)+.20*SWING;ANCH.step[0]=rp.x+U*x1;ANCH.step[1]=rp.y+U*8.3;ANCH.step[2]=rp.z+U*HZ;}
 FOCUS.set(ANCH.head[0]-U*6,ANCH.head[1],ANCH.head[2]+U*lerp(3,5.5,mark)).lerp(rp,s01(far0*6));set.stop=lerp(lerp(1.9,1.2,mark),.2,s01(far0*7+all*.3));
 {const p=state.p,grip=(p<OFF?1-step(.0,.24,p)*.6:step(.94,1,p))*(p<OFF?1-step(.50,.57,p):1)*(1-all),dock=step(.47,.54,p)*(1-step(.62,.80,p))*(1-all);uHold.value.set(p<OFF?state.site:state.next,grip,state.next,step(.68,.80,p)*(1-step(.95,1,p))*(1-all));V[0]=0;V[1]=0;V[2]=0;at(G,HOLD[0],HOLD[1],HOLD[2],V);uPt.value[0].set(rp.x+U*V[0],rp.y+U*V[1],rp.z+U*V[2],1/(1.9*1.9*U*U));uPtC.value[0].set(1.5*grip,.85*grip,.45*grip);const g=uGp.value[2],fuel=g.w/1.25*(1-step(.52,.60,p))*(1-all);spark.visible=grip>.01||fuel>.01;if(spark.visible){const P=spark.at.iPos;P[0]=V[0];P[1]=V[1]+.8;P[2]=V[2]+2.2;P[3]=3.8;spark.at.iCol[3]=120*Math.min(1,grip);P[4]=g.x;P[5]=g.y;P[6]=g.z-.8;P[7]=3.6;spark.at.iCol[7]=lerp(110,60,close)*fuel;spark.sent();}uPt.value[1].set(rp.x+U*g.x,rp.y+U*g.y,rp.z+U*g.z,1/(1.5*1.5*U*U));uPtC.value[1].set(6.0*dock,3.6*dock,1.2*dock);}
 if(!mols){actA.visible=actB.visible=cordA.visible=cordB.visible=neckA.visible=neckB.visible=neckC.visible=false;for(const e of RIGID)e.visible=false;for(const e of HEADS)e.visible=false;return;}
 const x=state.x,w=state.w,seg=14*RISE,k0=Math.round((-x+RISE*13*0)/seg-.5),base=14*(k0-1),i0=Math.round(-x/RISE)-NEAR/2;uFil.value.set(0,0,x,0);uFil2.value.set(base,((base-13*w)%4096+4096)%4096,0,0);uFil2.value.z=uFil2.value.y+state.site+MARK-base;uFil2.value.w=lit;
 const cs=((13*w+6)%14+14)%14,c0=Math.round((-x/RISE-cs)/14-.5)*14+cs;
 const mine=spread(0,0);{let na=0,nb=0;const A=actA.geometry.attributes.iA,B=actB.geometry.attributes.iA;const L0=fine?1:0;for(let i=c0-28*L0;i<c0+14+28*L0;i++){if(Math.abs(x+RISE*i)>patch||Math.abs(x+RISE*i)<inner+mine-4)continue;if(fine&&i>=i0&&i<i0+NEAR)A.array[na++]=i;else B.array[nb++]=i;}A.needsUpdate=B.needsUpdate=true;upto(actA,na);upto(actB,nb);
 let ca=0,cb=0;const C=cordA.geometry.attributes.iA,E=cordB.geometry.attributes.iA;for(let k=-2*L0;k<=2*L0;k++)for(let j=0;j<2;j++)if(fine&&!k)C.array[ca++]=c0+j;else E.array[cb++]=c0+14*k+j;C.needsUpdate=E.needsUpdate=true;upto(cordA,ca);upto(cordB,cb);}
 const calm=lerp(.18,1,s01(all*1.3)),late=s01((a-.45)/.5)*lerp(1,.11,solo);
 for(const e of RIGID)e.n=0;const wideX=Math.min(patch,uHaze.value.w/U)+21,X=state.X,big=U/.0155,near=42*big*big;
 for(const f of THINS){if(Math.abs(f.y)*U>uHaze.value.w||-f.z*U>deep||f.z<-40&&!fine)continue;const own=inner+spread(f.y,f.z);const ours=f.f===0,X1=ours?x+RISE*c0:f.x+X,k1=ours?0:Math.round(-X1/seg-.5);for(let k=-4;k<=4;k++){if(ours&&Math.abs(k)<=(fine?1:0))continue;const xx=X1+seg*(k+k1);if(Math.abs(xx+seg/2)>wideX||Math.abs(xx+seg/2)+19<own)continue;lay((ours&&Math.abs(k)<2)||(Math.hypot(xx+20,1.6*f.y,1.6*f.z)<near&&-f.z*U<.62&&thrA.n<26)||fine?thrA:thrB,xx,ours?TW*(c0+14*k)+A0:f.turn+TW*14*(k+k1),f.y,f.z,ours?1:late,.84+.2*((f.y*.37+9)%1),1,ours?0:-1);}}
 for(const k of THICKS){if(Math.abs(k.y)*U>uHaze.value.w+12*U||-k.z*U>deep)continue;const own=inner+spread(k.y,k.z);for(let n=-3;n<=3;n++){const xx=k.x+M.period*n;if(Math.abs(xx+1)>wideX||Math.abs(xx+1)+21<own)continue;if(!k.lev&&fine&&Math.abs(n)<2)for(let j=0;j<3;j++)lay(U>.038&&!n&&j!==1?backA:backB,xx,k.turn+j*TAU/3,k.y,k.z,1,calm,0,1);else lay(truA,xx,k.turn,k.y,k.z,late,(all<1?lerp(.7,1,all):1)*.8+.3*((k.turn*3.1)%1),0,k.lev?-1:1);}}
 for(const e of RIGID){for(const b of e.at)b.needsUpdate=true;upto(e,e.n);}
 const room3=FX.u.uAR.value>.5;
 let ih=0,il=0,nb=0,nc=0;for(const e of HEADS)e.n=0;const most=a<.1?NONE:fine?[0,15,6,0]:[Math.round(3*s01((big-.55)/.4)),Math.round(clamp(10*big,0,16)),Math.round(clamp(32*big,0,60)),130],reach=uHaze.value.w/U+4;
 for(let i=0;i<MOLS.length;i++){
 const m=MOLS[i],off0=Math.abs(m.x)+12<inner+SPREAD*m.r[0],off1=Math.abs(m.x)+12<inner+SPREAD*m.r[1];if(off0&&off1||Math.abs(m.x)>Math.min(reach,patch+8)||Math.abs(m.x)>126-50*uPatch.value.y*Math.min(m.r[0],m.r[1])||Math.abs(m.rest[1])*U>uHaze.value.w+.1||-m.K.z*U>deep)continue;
 const seen=(room3?1-step(.44,.66,-m.K.z*U):1)*(m.ki?s01(all*2.5):m.ours?lerp(1,.5,solo):lerp(1,.35,solo));if(seen<=0)continue;const wake=m.ours?1:m.idle?0:s01((all-m.w0)/.45),tone=m.ours?lerp(.26,.72,all):lerp(.15,.60,all)*(1+.3*(m.r[3]-.5));
 if(wake>0)work(m,state.X,t,wake);const P=m.neck;
 if(m.ours){for(let c=0;c<3;c++)JF[c]=Jp[c]+(c===2?-1.6:c===0? .8:0);const S0=LT[Math.round(2+2*wave(1,2,t))];adrift(-2.0+.14*wave(3,1,.8*t),.5+.16*wave(2,4,.7*t),.35+.16*wave(1,6,.9*t),S0.tip,JF,FR);HO[1][0].set(FR);comp(FR,S0.lev,HO[1][1]);comp(FR,S0.end,HO[1][2]);}
 if((il===3||fine&&il===2)&&ih>=most[il])continue;while(il<3&&ih>=most[il]){ih=0;il++;}
 if(m.ours&&!fine){const e=HEADS[0];setHead(e,e.n++,HW[2],HW[4],HW[5],1,1.06,0);}
 for(let h=m.ours?1:0;h<(il===3&&m.K.z<-40?1:2);h++){const B=wake>0?HO[h]:m.fold[h],e=HEADS[il];if(e.n<e.max&&!(h?off1:off0))setHead(e,e.n++,B[0],B[1],B[2],seen,tone,m.r[h]);}ih++;
 if(m.ours){for(let k=0;k<5;k++)for(let c=0;c<3;c++)NECK[k][c]=P[k][c]+(Jp[c]-P[0][c])*F1[k];setNeck(neckA,0,NECK,1,m.K,lerp(1,.55,solo));for(let k=0;k<5;k++)NECK0[k].set(NECK[k]);}
 else{let Q=P;if(wake>0){for(let k=0;k<5;k++)for(let c=0;c<3;c++)NECK[k][c]=P[k][c]+(JF[c]-P[0][c])*F1[k];Q=NECK;}if(m.ki===0&&nb<(fine?20:8))setNeck(neckB,nb++,Q,seen,m.K,tone);else if(!fine&&nc<neckC.max&&m.K.z>-23)setNeck(neckC,nc++,Q,seen,m.K,tone);}
 }
 for(const e of HEADS){upto(e,e.n);if(e.n)for(const b of e.at)b.needsUpdate=true;}upto(neckA,fine?1:0);if(!fine)setNeck(neckB,nb++,NECK0,1,OURS.K,1);upto(neckB,nb);upto(neckC,nc);for(const e of[neckA,neckB,neckC])for(const b of e.at)b.needsUpdate=true;
 }
 const STAGED=[[0,0],[.10,.25],[.22,.43],[.27,.43],[.42,.55],[.52,.67],[.60,.67],[.88,1],[1,1]];if(late())yield;const staged=u=>{const n=Math.floor(u),f=u-n;let i=0;while(f>STAGED[i+1][0])i++;const[a,x]=STAGED[i],[b,y]=STAGED[i+1];return n+lerp(x,y,s01((f-a)/(b-a)));};if(late())yield;
 return Object.assign(set,{
 params:{head_turns:0,head_all:0,head_far:0,head_mark:0,head_near:0,head_round:0},mood:{top:'#080c12',low:'#040609',pool:'#111b25',size:.8,up:.02},update,stop:1.9,
 focus(eye,at){at.copy(FOCUS);},
 cam:{default:TH.view,meet:TH.view,one:[4,4,2.25,.04,.05,0],hero:[4,3,2.05,.03,.085,0],swing:[-3,3,2.0,.06,.09,0],step:[2,4,1.9,.24,.18,0],near:[-8,4,1.95,0,0,0],many:[10,10,2.7,0,0,0],stars:[0,9,3.0,0,0,0],back:[0,9,3.0,0,0,0]},
 anchors:{head:()=>ANCH.head,thin:()=>ANCH.thin,thick:()=>ANCH.thick,fuel:()=>ANCH.fuel,step:()=>ANCH.step,stars:()=>ANCH.stars},
 labels:[{text:()=>[T('lbl.head'),''],at:'head',alpha:S=>(1-s01(3*(S.head_near||0)))*(1-s01(5*S.head_all))*(1-s01(3*S.head_mark-1.5))},{text:()=>[T('lbl.thin'),''],at:'thin',cls:'cyn',alpha:S=>(1-s01(5*S.head_all))*(1-s01(3*S.head_mark-1.5)),minor:true},{text:()=>[T('lbl.thick'),''],at:'thick',alpha:S=>1-s01(5*S.head_all),minor:true},
 {text:()=>[T('lbl.fuel'),''],at:'fuel',cls:'amb',alpha:S=>{const p=S.head_turns-Math.floor(S.head_turns);return step(.27,.33,p)*(1-step(.66,.74,p))*(1-s01(60*S.head_all))*(1-s01(3*S.head_mark-2));}},{text:()=>[T('lbl.step',SWING.toFixed(0)),''],at:'step',alpha:S=>s01(3*S.head_mark-2)*step(.34,.42,S.head_turns-Math.floor(S.head_turns))},
 {text:()=>[T('lbl.stars',LIGHT.toFixed(0)),''],at:'stars',alpha:S=>s01(12*S.head_far-11)}],
 controls:[{key:'view',label:T('ctl.view'),options:[['one',T('ctl.head.one')],['near',T('ctl.head.near')],['many',T('ctl.head.many')],['back',T('ctl.head.back')]]},{key:'pace',label:T('ctl.head.pace'),options:[['slow',T('ctl.head.slow')],['quick',T('ctl.head.quick')],['still',T('ctl.head.still')]]}],
 explore(c){const one=c.view!=='back'&&c.view!=='many',u=c.t*.2;return{head_turns:c.pace==='still'?one? .47:.1:c.pace==='quick'?c.t*.8:one?staged(u):u,head_all:one?0:1,head_far:c.view==='back'?1:0,head_mark:one&&c.view!=='near'? .4:0,head_near:c.view==='near'?1:0,head_round:1};},
 });
});
SETS.head.fit={many:[0,0,0.1,0,0,0]};
SETS.head.narrow={one:1.3,hero:1.4,swing:1.35,step:1.5,near:1.35,many:1.15};
{
 const REACH=.36,TILE=32,atomsOf=function*(){
 const{pitch,size:[W,H,D0],parts}=MODELS.meta('head').atlas,D=D0+TILE+2,n3=W*H*D,r=Math.ceil(REACH/pitch),r0=r,out=new Uint8Array(4*n3);for(let i=0;i<n3;i++){out[4*i]=out[4*i+1]=out[4*i+2]=128;if(i%400000===0)yield 0;}const one=new Float32Array(n3).fill(9);yield 0;const two=new Float32Array(n3).fill(9);yield 0;
 for(const g in parts){
 const{axes:E,lo,at,n}=parts[g],S=MODELS.arr('head','skin_'+g);let x=0,y=0,z=0;
 for(let i=0;i<S.length;i+=3){
 x+=S[i]/100;y+=S[i+1]/100;z+=S[i+2]/100;const c=[0,1,2].map(k=>(E[k][0]*x+E[k][1]*y+E[k][2]*z-lo[k])/pitch+1),a=c.map(v=>Math.ceil(v-r-.5)),b=c.map(v=>Math.floor(v+r-.5));
 for(let k=Math.max(0,a[2]);k<=Math.min(n[2]-1,b[2]);k++)for(let j=Math.max(0,a[1]);j<=Math.min(n[1]-1,b[1]);j++)for(let e=Math.max(0,a[0]);e<=Math.min(n[0]-1,b[0]);e++){
 const u=(e+.5-c[0])*pitch,v=(j+.5-c[1])*pitch,w=(k+.5-c[2])*pitch,d=Math.sqrt(u*u+v*v+w*w);if(d>REACH)continue;const o=at[0]+e+W*(at[1]+j+H*(at[2]+k));if(d<one[o]){two[o]=one[o];one[o]=d;const q=4*o,s=127/REACH;out[q]=128+s*(E[0][0]*u+E[1][0]*v+E[2][0]*w);out[q+1]=128+s*(E[0][1]*u+E[1][1]*v+E[2][1]*w);out[q+2]=128+s*(E[0][2]*u+E[1][2]*v+E[2][2]*w);}else if(d<two[o])two[o]=d;
 }
 if(i%180===0)yield 0;
 }
 }
 {const L=TILE*pitch,C=13,cell=Array.from({length:C*C*C},()=>[]),q=L/C;let s=91,n=0;const r=()=>{s=(Math.imul(s,1103515245)+12345)&0x7fffffff;return s/0x7fffffff;};
 for(let k=0;k<26000&&n<1500;k++){const p=[r()*L,r()*L,r()*L],c=p.map(v=>Math.min(C-1,Math.floor(v/q)));let ok=true;for(let e=0;ok&&e<27;e++){const w=[e%3-1,(e/3|0)%3-1,(e/9|0)-1].map((v,i)=>(c[i]+v+C)%C);for(const o of cell[w[0]+C*(w[1]+C*w[2])]){let d=0;for(let i=0;i<3;i++){let u=Math.abs(o[i]-p[i]);u=Math.min(u,L-u);d+=u*u;}if(d<.29*.29){ok=false;break;}}}if(ok){cell[c[0]+C*(c[1]+C*c[2])].push(p);n++;}if(k%800===0)yield 0;}
 const all=cell.flat(),z0=D0;yield 0;let nth=0;for(const p of all){if(++nth%50===0)yield 0;for(let e=0;e<27;e++){const c=p.map((v,i)=>(v+L*([e%3,(e/3|0)%3,e/9|0][i]-1))/pitch+1);if(c.some(v=>v<-r0||v>TILE+2+r0))continue;const a=c.map(v=>Math.max(0,Math.ceil(v-r0-.5))),b=c.map(v=>Math.min(TILE+1,Math.floor(v+r0-.5)));for(let k=a[2];k<=b[2];k++)for(let j=a[1];j<=b[1];j++)for(let i=a[0];i<=b[0];i++){const u=(i+.5-c[0])*pitch,v=(j+.5-c[1])*pitch,w=(k+.5-c[2])*pitch,d=Math.sqrt(u*u+v*v+w*w);if(d>REACH)continue;const o=i+W*(j+H*(z0+k));if(d<one[o]){two[o]=one[o];one[o]=d;const g=4*o,s=127/REACH;out[g]=128+s*u;out[g+1]=128+s*v;out[g+2]=128+s*w;}else if(d<two[o])two[o]=d;}}}
 yield 0;}
 for(let i=0;i<one.length;i++){out[4*i+3]=255*Math.min(1,(two[i]-one[i])/.20);if(i%200000===0)yield 0;}
 const t=new THREE.Data3DTexture(out,W,H,D);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;t.name='head atoms';return t;
 };
 SETS.head.FB=(()=>{
 const R=25000,STEP=1080,J=71,f=x=>x-Math.floor(x),h=j=>f(Math.sin(j*12.9898+4.1)*43758.5453),lo=Math.log(9e-6),span=Math.log(.0145)-lo;
 const strand=j=>{const a=j*STEP/(R-500),q=h(j),r=j?535+40*q:500,c=R-500-(j?90*h(j+71):0);return{j,a,h:q,r,y:-26+c*Math.sin(a),z:c*Math.cos(a)-R};};
 const clouds=(x,a)=>{const u=x/1000,p=u*.041+3.1*a+1.3*Math.sin(u*.017+5.1*a)+.9,q=u*.113-7.3*a+1.9*Math.sin(u*.031+.6),r=u*.29+13.7*a+1.7*Math.sin(q),v=u*.71-29*a+1.9*Math.sin(r),k=.50+.30*Math.sin(p)+.22*Math.sin(q)+.15*Math.sin(r)+.09*Math.sin(v),w=(a-.06-.16*Math.sin(u*.021+.8)-.035*Math.sin(r))/.085;return Math.max(.04,k)*(.62+.90*Math.exp(-(u-85)*(u-85)/7000))*(1-.80*Math.exp(-w*w)*(.62+.38*Math.sin(u*.05+2+.8*Math.sin(v))));};
 const wobble=(x,q,o)=>{o[0]=100*(Math.sin(x/9000+6.283*q)-Math.sin(6.283*q))+36*Math.sin(x/3100+17*q);o[1]=120*Math.sin(x/7000+11*q);return o;};
 const glsl=`
float clouds(float x, float a, float f) { float u = x / 1000.0, p = u * 0.041 + 3.1 * a + 1.3 * sin(u * 0.017 + 5.1 * a) + 0.9, q = u * 0.113 - 7.3 * a + 1.9 * sin(u * 0.031 + 0.6), r = u * 0.29 + 13.7 * a + 1.7 * sin(q), v = u * 0.71 - 29.0 * a + 1.9 * sin(r), k = 0.50 + 0.30 * sin(p) + 0.22 * sin(q) + f * (0.15 * sin(r) + 0.09 * sin(v)), w = (a - 0.06 - 0.16 * sin(u * 0.021 + 0.8) - f * 0.035 * sin(r)) / 0.085; return max(0.04, k) * (0.62 + 0.90 * exp(-(u - 85.0) * (u - 85.0) / 7000.0)) * (1.0 - 0.80 * exp(-w * w) * (0.62 + 0.38 * sin(u * 0.05 + 2.0 + 0.8 * f * sin(v)))); }
vec2 wobble(float x, float q) { return vec2(100.0 * (sin(x / 9000.0 + 6.283 * q) - sin(6.283 * q)) + 36.0 * sin(x / 3100.0 + 17.0 * q), 120.0 * sin(x / 7000.0 + 11.0 * q)); }
`;
 return{R,J,strand,clouds,wobble,glsl,lo,span,bend:[26000,300000,9000,250000],from:-150000,to:900000,END:1.45e-5,place:[-.10,-.20,0],yaw:57,roll:13,stay:80000,full:Math.log(.00102)};
 })();
 const lightsOf=function*(){
 const F=SETS.head.FB,rnd=(()=>{let s=77;return()=>{s=Math.imul(s,48271)%2147483647;return(s&0xffffff)/16777216;};})(),P=[],G=[],Q=[],o=[0,0],ST={};const strand=j=>ST[j]||(ST[j]=F.strand(j));
 const put=(x0,s0,off,calm)=>{
 const k=Math.round((x0-450)/2200),u=rnd(),X=(80+720*u)*(rnd()<.5?-1:1),j=Math.round(s0/1080),S=strand(Math.max(-F.J,Math.min(F.J,j)));let x=450+2200*k+14.3*Math.round(X/14.3),y,z;if(!calm&&rnd()>F.clouds(x,S.a)*1.15)return;
 const t=(s0/1080-j)*2,lean=(rnd()-.5)*2.2;if(!j){const r=Math.round(t*12.4);y=-26+39*r+17*Math.sin(lean);z=15*Math.cos(lean);}else{const a=S.a+Math.round(t*1.45/.078)*.078,w=F.wobble(x,S.h,o);y=S.y+w[0]+(S.r+12)*Math.sin(a)+14*Math.sin(lean);z=S.z+w[1]+(S.r+12)*Math.cos(a);}
 P.push(x,y,z);const m=rnd(),c=rnd();G.push(off);Q.push(m,c,Math.min(1,F.clouds(x,S.a)));
 };
 const lat=3/(14.3*39),most=U=>5200+13000*Math.pow(Math.max(0,Math.log(2.4e-4/U))/Math.log(2.4e-4/F.END),2),dens=U=>Math.min(lat,most(U)*U*U),goes=d=>{let a=Math.log(F.END),b=Math.log(.0145);if(d<=dens(F.END))return 0;if(d>=lat*.999)return b;for(let i=0;i<24;i++){const m=(a+b)/2;if(dens(Math.exp(m))>d)b=m;else a=m;}return b;};
 for(let i=0,n=0;n<4*F.stay&&i<F.stay;n++){const x=F.from+(F.to-F.from)*Math.pow(rnd(),1.45),s=Math.asin(2*rnd()-1)*24500*.97,a=P.length;put(x,s,0,false);if(P.length>a)i++;if(n%500===0)yield 0;}
 const front=G.length;for(let n=0;n<.8*F.stay;n++){put(F.from+(F.to-F.from)*Math.pow(rnd(),1.45),(rnd()<.5?-1:1)*24500*(Math.PI-Math.asin(rnd())*.97),0,false);if(n%500===0)yield 0;}const back=G.length-front,rank=e=>(e>=front&&e<front+back?-200:G[e]||-99);
 let X0=0,S0=0;for(let U=.0135;U>F.END;U*=.9){const X1=2.0/U,S1=Math.min(1.05/U,36000),d=dens(U),n=Math.round(4*(X1*S1-X0*S0)*d);for(let i=0;i<n;i++){let x=0,s=0;for(let e=0;e<40;e++){x=(2*rnd()-1)*X1;s=(2*rnd()-1)*S1;if(Math.abs(x)>X0||Math.abs(s)>S0)break;}const q=goes(rnd()*d);if(q)put(x,s,q,Math.abs(x)<6000&&Math.abs(s)<2500);if(i%500===0)yield 0;}X0=X1;S0=S1;}
 const N=G.length,ix=Array.from({length:N},(_,i)=>i).sort((a,b)=>rank(a)-rank(b));yield 0;const p=new Float32Array(3*N),s=new Uint8Array(4*N),go=new Float32Array(N);let stay=0;
 for(let i=0;i<N;i++){const e=ix[i];p[3*i]=P[3*e];p[3*i+1]=P[3*e+1];p[3*i+2]=P[3*e+2];if(!G[e])stay++;s[4*i]=G[e]?Math.max(1,Math.min(255,Math.round(255*(G[e]-F.lo)/F.span))):0;s[4*i+1]=255*Q[3*e+2];s[4*i+2]=255*Q[3*e];s[4*i+3]=255*Q[3*e+1];go[i]=rank(e);if(i%4000===0)yield 0;}
 return{p,s,go,stay,back};
 },litJob=MODELS.away('head/lights',lightsOf);
 const atomJob=MODELS.away('head/atoms',atomsOf),got={},jobs={},made=(k,make,ms)=>{if(got[k])return got[k];jobs[k]=jobs[k]||make();const t0=performance.now();while(performance.now()-t0<ms){const r=jobs[k].next();if(r.done){got[k]=r.value;return got[k];}}return null;};
 SETS.head.atoms=()=>{let r;while(!(r=made('atoms',atomJob,50)));return r;};SETS.head.lights=()=>{let r;while(!(r=made('lights',litJob,50)));return r;};SETS.head.heavy=true;
 SETS.head.deep=()=>MODELS.meta('head').atlas.size[2]+TILE+2;SETS.head.tile=()=>new THREE.Vector4(1,1,MODELS.meta('head').atlas.size[2]+1,TILE);
 SETS.head.prep=ms=>MODELS.prep('head',ms)&&!!made('atoms',atomJob,(ms||8));
}
SETS.mu_motor=inSlices(function*(K){
 const lit=SETS.head.lights;if(late())yield;SETS.head.lights=FLESH.dark;if(late())yield;const set=(yield*SETS.head.bits(K));if(late())yield;SETS.head.lights=lit;if(late())yield;
 return yield*FLESH.motor.bits(K,set,'mu_motor',MU.night,MU.turns);
});
SETS.mu_motor.world={unit:1e-9,at:MU.place(...HT.fall),q:MU.q,lw:[-6.72,-6.74,-12,-12.1]};
SETS.mu_motor.prep=ms=>SETS.head.prep(ms)&&!!FLESH.soft('head','head',1,ms||8)&&!!FLESH.cord(ms||8);
SETS.mu_motor.heavy=true;
yield;const MUE=(()=>{
 const LAID=28;
 const D=Math.PI/180,sm=x=>(x<=0?0:x>=1?1:x*x*(3-2*x)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const X=MU.axis,Y=MU.out,Z=cross(X,Y),O=[64,0,1.39834];
 const at=MU.place(HT.fall[0]+O[0],HT.fall[1]+O[1],HT.fall[2]+1.75+O[2]);
 const quat=(a,b,c)=>{const t=a[0]+b[1]+c[2];let q;if(t>0){const s=2*Math.sqrt(1+t);q=[(c[1]-b[2])/s,(a[2]-c[0])/s,(b[0]-a[1])/s,s/4];}else if(a[0]>b[1]&&a[0]>c[2]){const s=2*Math.sqrt(1+a[0]-b[1]-c[2]);q=[s/4,(b[0]+a[1])/s,(a[2]+c[0])/s,(c[1]-b[2])/s];}else if(b[1]>c[2]){const s=2*Math.sqrt(1+b[1]-a[0]-c[2]);q=[(b[0]+a[1])/s,s/4,(c[1]+b[2])/s,(a[2]-c[0])/s];}else{const s=2*Math.sqrt(1+c[2]-a[0]-b[1]);q=[(a[2]+c[0])/s,(c[1]+b[2])/s,s/4,(b[0]-a[1])/s];}return q;};
 const col=(a,b,c,i)=>[a[i],b[i],c[i]];
 const view=(up,side)=>{const cu=Math.cos(up*D),su=Math.sin(up*D),ca=Math.cos(side*D),sa=Math.sin(side*D),w=[0,1,2].map(i=>cu*(ca*Z[i]+sa*X[i])+su*Y[i]),r=[0,1,2].map(i=>ca*X[i]-sa*Z[i]),u=cross(w,r),a=Math.cos(LAID*D),b=Math.sin(LAID*D);return quat(r.map((v,i)=>a*v-b*w[i]),u,w.map((v,i)=>b*r[i]+a*v));};
 const q=quat(col(X,Y,Z,0),col(X,Y,Z,1),col(X,Y,Z,2));
 const inv=a=>[-a[0],-a[1],-a[2],a[3]],mix=(a,b,t)=>{const d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=d<0?-1:1,w=Math.acos(Math.min(1,Math.abs(d))),k=Math.sin(w),u=k<1e-6?1-t:Math.sin((1-t)*w)/k,v=(k<1e-6?t:Math.sin(t*w)/k)*s;return a.map((e,i)=>u*e+v*b[i]);};
 const KEY=[[-4.9,50,-14],[-5.35,30,-14],[-5.8,19,-12],[-6.6,17,-11],[-7.2,21,-14],[-8,25,-20]],TURN=[-3.62,-4.9];
 const told=(lw,i)=>{let k=0;while(k<KEY.length-1&&lw<KEY[k+1][0])k++;if(lw>=KEY[0][0])return KEY[0][i];if(k===KEY.length-1)return KEY[k][i];const n=KEY.length,p=j=>KEY[Math.max(0,Math.min(n-1,j))],a=p(k),b=p(k+1),h=b[0]-a[0],u=(lw-a[0])/h,m=j=>{const c=p(j-1),d=p(j+1),e=p(j);if(j<=0||j>=n-1)return 0;const s0=(e[i]-c[i])/(e[0]-c[0]),s1=(d[i]-e[i])/(d[0]-e[0]);return s0*s1<=0?0:2*s0*s1/(s0+s1);};const u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a[i]+(u3-2*u2+u)*h*m(k)+(3*u2-2*u3)*b[i]+(u3-u2)*h*m(k+1);};
 const from=(up,over)=>{const a=Math.sin(up*D)*Math.cos(over*D),b=Math.sin(over*D),c=Math.cos(up*D)*Math.cos(over*D),n=[0,1,2].map(i=>X[i]*a-Z[i]*b+Y[i]*c);return wayPath.ground(Math.atan2(n[1],Math.hypot(n[0],n[2]))/D,-Math.atan2(n[0],n[2])/D);};
 const base=from(4,-30),back=inv(base),one=[0,0,0,1];
 const turn=lw=>{const s=sm((TURN[0]-lw)/(TURN[0]-TURN[1]));if(s<=0)return one;return FLESH.times(back,mix(base,view(told(lw,1),told(lw,2)),s));};
 let last=-1;const roll=(own,lw)=>{if(own.n===last)return;last=own.n;const r=FLESH.times(own.q,turn(lw));for(let i=0;i<4;i++)own.q[i]=r[i];};
 const beat=MU.beat,MUE={over:-4.87,still:0,O,at,q,view,turn,told,roll,KEY};MU.shut=0;const open=MU.open;MU.open=lw=>open(lw)*(1-MU.shut);MU.beat=(t,lw)=>{const b=beat(t,lw),x=1+(b[0]-1)*(1-MUE.still);return MUE.still?[x,1/Math.sqrt(x)]:b;};
 return MUE;
})();
SETS.mu_gap=inSlices(function*(K){const g=SETS.mu_gap.bits(K);if(late())yield;let r;if(late())yield;do r=g.next();while(!r.done);if(late())yield;return r.value;});
SETS.mu_gap.world={unit:1e-6,at:MUE.at,q:MUE.q,lw:[-3.3,-3.5,-12,-12.1]};
SETS.mu_gap.prep=ms=>{const f=FLESH.file('mu_end');return f.prep()&&!!FLESH.tile(ms||8)&&(MODELS.twin||f.pics(['rods','sole']))&&!!SETS.mu_gap.parts(ms||8);};
SETS.mu_gap.BAG={R:22.4,D:27,E:28.2,FAT:4.6,x:36.2,y:54.3,way:g=>[36.2+g*64+14*Math.sin(g*5),54.3+g*330,-g*150]};
SETS.mu_gap.parts=FLESH.beside('flesh/mu_gap',function*(){
 const F=FLESH.file('mu_end'),A=F.arr,M=F.meta,[gx0,gx1,gs0,gs1,nx,ns]=M.grid,h=A('h'),hs=A('hs'),B=SETS.mu_gap.BAG,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=FLESH.smooth,r=(()=>{let s=7;return()=>{s=(s*16807)%2147483647;return s/2147483647;};})(),geo=(o,index)=>{const g=new THREE.BufferGeometry();for(const[k,[a,n,norm]]of Object.entries(o))g.setAttribute(k,new THREE.BufferAttribute(a,n,!!norm));if(index)g.setIndex(new THREE.BufferAttribute(index,1));return g;};
 const at=(x,s,a,c,w,k,b)=>{const u=clamp((x-gx0)/(gx1-gx0),0,1)*(nx-1),v=clamp((s-gs0)/(gs1-gs0),0,1)*(ns-1),i=Math.min(nx-2,Math.floor(u)),j=Math.min(ns-2,Math.floor(v)),p=u-i,q=v-j,g=(i,j)=>a[(i*ns+j)*w+c];return((g(i,j)*(1-p)+g(i+1,j)*p)*(1-q)+(g(i,j+1)*(1-p)+g(i+1,j+1)*p)*q)/k-b;},H=(x,s,c=0)=>at(x,s,h,c,2,12000,1),L8=(x,s,c)=>at(x,s,hs,c,4,1,0);
 const half=THREE.DataUtils.toHalfFloat,tex=(d,w,hh,f)=>{const t=new THREE.DataTexture(d,w,hh,f,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.generateMipmaps=false;t.unpackAlignment=1;t.needsUpdate=true;return t;};
 const dh=new Uint16Array(h.length);for(let i=0;i<h.length;i++){dh[i]=half(h[i]/12000-1);if(i%4096===4095)yield;}const bs=A('base'),db=new Uint16Array(2*bs.length);for(let i=0;i<bs.length;i++)db[2*i]=half(bs[i]/1500-M.R0);yield;
 const o={tH:tex(dh,ns,nx,THREE.RGFormat),tB:tex(db,M.base[3],M.base[2],THREE.RGFormat)};
 const steps=(a,b,st)=>{const o=[a];while(o[o.length-1]<b)o.push(Math.min(b,o[o.length-1]+st(o[o.length-1])));if(o.length>2&&b-o[o.length-2]<.3*st(b))o.splice(o.length-2,1);return o;};
 const sheet=function*(xs,ss,c,off){
 const n=xs.length*ss.length,P=new Float32Array(3*n),N=new Int8Array(4*n),S=new Uint8Array(4*n),O=new Float32Array(3*n),I=[],e=.12;let k=0;
 for(let i=0;i<xs.length;i++){for(let j=0;j<ss.length;j++,k++){const x=xs[i],s=ss[j],g=!off,y=g?H(x,s,c):0,a=g?(H(x-e,s,c)-H(x+e,s,c))/(2*e):0,b=g?(H(x,s-e,c)-H(x,s+e,c))/(2*e):0,l=127/Math.hypot(a,b,1);P.set([x,s,y],3*k);N.set([a*l,l,b*l],4*k);if(g)S.set([L8(x,s,0),L8(x,s,1),L8(x,s,2),L8(x,s,3)],4*k);else{S.set([200,200,0,0],4*k);O.set(off,3*k);}
 if(i&&j){const q=k-ss.length;if(c&&[k,k-1,q,q-1].every(v=>P[3*v+2]<H(P[3*v],P[3*v+1])-.02))continue;I.push(q-1,q,k-1,q,k,k-1);}}if(i%3===2)yield;}
 const g=geo({position:[P,3],normal:[N,4,true],aSk:[S,4,true],aOff:[O,3]},new Uint32Array(I));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));return g;};
 const far=c=>q=>{const d=Math.abs(q)-c;return d<0? .27:.27+.13*d;},xs=[...steps(0,175,far(16.5)).slice(1).map(v=>-v).reverse(),0,...steps(0,175,far(14.5)).slice(1)],ss=[...steps(0,62,q=>(q<15.5? .27:.27+.16*(q-15.5))).slice(1).map(v=>-v).reverse(),0,...steps(0,58,q=>(q<6? .27:.27+.16*(q-6))).slice(1)];
 o.skin=yield*sheet(xs,ss,0);yield;
 {const p=o.skin.attributes.position.array,I=o.skin.index.array,lot=[[],[],[],[],[]];for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2];const s0=Math.min(p[3*a+1],p[3*b+1],p[3*c+1]),x0=Math.min(Math.abs(p[3*a]),Math.abs(p[3*b]),Math.abs(p[3*c]));lot[s0>.05?(x0<18.2&&s0<6.6?0:4):x0<18.2&&s0>-16.6?1:x0>33?3:2].push(a,b,c);if(i%6144===0)yield;}let k=0;for(const l of lot){I.set(l,k);k+=l.length;yield;}o.skinLots=lot.map((l,i)=>lot.slice(0,i+1).reduce((n,q)=>n+q.length,0));}yield;o.cap=yield*sheet(steps(-17.6,14.4,()=>.25),steps(-14.6,3.4,()=>.25),1);yield;
 {const G=[];for(const w of[[-34,-62,1],[20,-94,2],[82,-104,3],[-36,-126,4]]){G.push(yield*sheet(steps(-190,190,()=>13),steps(-52,52,()=>5.5),0,w));yield;}const n=G.reduce((s,g)=>s+g.attributes.position.count,0),q={position:[new Float32Array(3*n),3],normal:[new Int8Array(4*n),4,true],aSk:[new Uint8Array(4*n),4,true],aOff:[new Float32Array(3*n),3]},I=[];let v=0;for(const g of G){for(const k in q)q[k][0].set(g.attributes[k].array,v*q[k][1]);for(const i of g.index.array)I.push(i+v);v+=g.attributes.position.count;}o.walls=geo(q,new Uint16Array(I));}yield;
 let faceP=null;{const P=[],I=[],XE=M.edge,side=[XE-.03,...steps(XE,60,q=>.4+.14*(q-XE)).slice(1)];for(const[cols,in_]of[[side.map(v=>-v).reverse(),0],[steps(-XE,XE,()=>.35),1],[side,0]]){const at=P.length/3,m=15;for(let i=0;i<cols.length;i++)for(let j=0;j<m;j++){P.push(cols[i],j/(m-1),in_?9:-9);if(i&&j){const k=at+i*m+j;I.push(k-m,k-1,k-m-1,k-m,k,k-1);}}}o.flesh=geo({position:[faceP=new Float32Array(P),3]},new Uint16Array(I));o.flesh.setAttribute('normal',o.flesh.attributes.position);}yield;
 const line=Float32Array.from(A('line'),v=>v/8000),ln=Float32Array.from(A('ln'),v=>v/32767),ls=Float32Array.from(A('ls'),v=>v/2000),deep=Float32Array.from(A('deep'),v=>v/20000),under=Float32Array.from(A('under'),v=>v/8000),nl=ls.length;yield;
 const byX=Array.from({length:nl},(_,i)=>i).sort((a,b)=>line[2*a]-line[2*b]),topAt=x=>{let a=0,b=nl-1;while(b-a>1){const m=(a+b)>>1;if(line[2*byX[m]]<=x)a=m;else b=m;}return under[byX[a]];};for(let i=0;i<faceP.length;i+=3)if(faceP[i+2]>0)faceP[i+2]=20+topAt(faceP[i]);yield;
 {const fp=A('fp'),fd=A('fd'),n=fd.length,P=new Float32Array(3*n),D=new Float32Array(2*n);for(let i=0;i<n;i++){P[3*i]=fp[2*i]/8000;P[3*i+1]=fp[2*i+1]/8000;P[3*i+2]=0;D[2*i]=fd[i]/1020;D[2*i+1]=topAt(P[3*i]);if(i%1024===1023)yield;}o.pillars=geo({position:[P,3],aD:[D,2]},new Uint16Array(A('fi')));o.pillars.setAttribute('normal',o.pillars.attributes.position);}yield;
 const bow=(x,z)=>.055*(Math.sin(z*2.4+x*1.7)-Math.sin(x*1.7))+.02*(Math.sin(z*6.1+x*3.1)-Math.sin(x*3.1)),low=(x,z)=>.825-.85*Math.pow(Math.max(1e-6,1-Math.pow(Math.pow(Math.abs(x/2.65),2.7)+Math.pow(Math.abs(z/1.6),2.5),3/2.6)),1/3);
 const rows=function*(n,m,f,turn,shut,skip){const P=new Float32Array(3*n*m),N=new Int8Array(4*n*m),S=new Float32Array(4*n*m),C=new Uint8Array(4*n*m),I=[];for(let i=0,k=0;i<n;i++){for(let j=0;j<m;j++,k++){const[p,q,s,c]=f(i,j);P.set(p,3*k);N.set(q.map(v=>v*127),4*k);S.set(s,4*k);C.set(c,4*k);if(j&&(i||shut)&&!(skip&&skip(i))){const b=i?k-m:k+(n-1)*m;if(turn)I.push(b-1,b,k-1,b,k,k-1);else I.push(b-1,k-1,b,b,k-1,k);}}if(i%48===47)yield;}return geo({position:[P,3],normal:[N,4,true],aS:[S,4],aMat:[C,4,true]},new Uint32Array(I));};
 {const zr=M.zr,m=zr.length,sk=A('skin');o.crests=yield*rows(nl,m,(i,j)=>{const x=line[2*i],y=line[2*i+1],z=-zr[j],k=2*(i*m+j),e=Math.abs(x)<2.6?low(x,z)-low(x,0):0;return[[x+bow(x,z),y+e,z],[ln[2*i],ln[2*i+1],0],[ls[i],z,deep[i],0],[110,0,sk[k],sk[k+1]]];},false,false,i=>Math.abs(line[2*i])>3.0);
 {const p=o.crests.attributes.position.array,I=o.crests.index.array;o.crestNear=[.62,1.0].map(w=>{let a=-1,b=0;for(let i=0;i<I.length;i+=3)if(Math.abs(p[3*I[i]]-.05)<w){if(a<0)a=i;b=i+3;}return[Math.max(a,0),b-Math.max(a,0)];});}}yield;
 const oo=Float32Array.from(A('out'),v=>v/8000),on=Float32Array.from(A('on'),v=>v/32767),os=Float32Array.from(A('os'),v=>v/4000),no=os.length,cy=M.mid;
 {const zb=M.zb,sr=M.sr,m=zb.length,sk=A('back'),hx=B.x/1e3,hr=(B.E-.4)/1e3;o.back=yield*rows(no,m,(i,j)=>{let x=oo[2*i]*sr[j],y=cy+(oo[2*i+1]-cy)*sr[j],z=-zb[j];const k=2*(i*m+j),low9=oo[2*i+1]<.06,d=low9?Math.hypot(x-hx,z):9;if(d<hr){const f=hr/Math.max(d,1e-4);x=hx+(x-hx)*f;z*=f;if(d<1e-4)x=hx+hr;}
 const a=Math.pow(Math.max(0,zb[j]/M.c0),1.7);let nx_=-on[2*i]*(1-a),ny=-on[2*i+1]*(1-a),nz=.15+a;const l=Math.hypot(nx_,ny,nz);return[[x,y,z],[nx_/l,ny/l,nz/l],[os[i],z,d<hr?1:0,0],[120,0,sk[k],sk[k+1]]];},false,true);
 const zl=Array.from({length:18},(_,i)=>1.55*Math.sin(i/17*Math.PI/2)),idx=Array.from({length:no},(_,i)=>i).filter(i=>i%2===0);o.lid=yield*rows(idx.length,zl.length,(i,j)=>[[oo[2*idx[i]],oo[2*idx[i]+1]-cy,zl[j]],[on[2*idx[i]],on[2*idx[i]+1],0],[os[idx[i]],0,0,0],[112,0,235,225]],false,true);}yield;
 {const P=[],N=[],S=[],I=[],seg=(n,f,close,skip)=>{const at=P.length/3;for(let i=0;i<n;i++){const[x,y,a,b,s,k,d]=f(i);for(const e of[0,1]){P.push(x,y,d||0);N.push(a,b,e);S.push(s*1e3,Math.atan2(a,b),k);}if((i||close)&&!(skip&&skip(i))){const q=at+2*i,p=i?q-2:at+2*(n-1);I.push(p,q,p+1,p+1,q,q+1);}}};
 const one=M.one;const one9=one[0]/1e3,by9=i=>{const d=line[2*i]-one9;return Math.abs(d)<.0043&&Math.abs(line[2*i+1]-one[1]/1e3)<.006?one9+(d<0?-.0043:.0043):line[2*i];};seg(nl,i=>[by9(i),line[2*i+1],-ln[2*i],-ln[2*i+1],ls[i],0,deep[i]],false,i=>i>0&&Math.abs(line[2*i+1]-one[1]/1e3)<.006&&Math.abs(by9(i)+by9(i-1)-2*one9)<.001);yield;const door=i=>oo[2*i+1]<.06&&Math.abs(oo[2*i]-B.x/1e3)<B.E/1e3-.001;const ox=i=>{const n=(i+1)%no,p=(i+no-1)%no;return!door(i)&&(door(n)||door(p))?(B.x+(oo[2*i]*1e3>B.x?B.E:-B.E))/1e3:oo[2*i];};seg(no,i=>[ox(i),oo[2*i+1],-on[2*i],-on[2*i+1],os[i],1],true,i=>door(i)||door((i+no-1)%no));yield;for(let i=0;i<no;i++){const p=(i+no-1)%no;if(door(i)||door(p)){const at=P.length/3;for(const j of[p,i])for(const e of[0,1]){P.push(ox(j),oo[2*j+1],0);N.push(-on[2*j],-on[2*j+1],e);S.push(os[j]*1e3,0,2);}I.push(at,at+2,at+1,at+1,at+2,at+3);}}
 const xc=steps(-4.6,4.6,()=>.07),yc=x=>H(x,0,1)-M.up;seg(xc.length,i=>{const x=xc[i],a=(yc(x-.05)-yc(x+.05))/.1,l=Math.hypot(a,1);return[x,yc(x),-a/l,-1/l,x,3];});const top=Array.from({length:no},(_,i)=>i).filter(i=>oo[2*i+1]>.80).sort((a,b)=>oo[2*a]-oo[2*b]);seg(top.length,i=>{const k=top[i];return[oo[2*k]+on[2*k]*.020,oo[2*k+1]+on[2*k+1]*.020,on[2*k],on[2*k+1],os[k],4];});yield;
 o.lines=geo({position:[new Float32Array(P),3],normal:[new Float32Array(N),3],aS:[new Float32Array(S),3]},new Uint16Array(I));
 const Q=[],J=[],T=[];const lowC=x=>{let b=-9;for(let i=1;i<top.length;i++){const p=top[i-1],q=top[i],x0=oo[2*p]+on[2*p]*.02,x1=oo[2*q]+on[2*q]*.02;if(x>=x0&&x<=x1){b=oo[2*p+1]+.02+(oo[2*q+1]-oo[2*p+1])*(x-x0)/Math.max(1e-6,x1-x0);break;}}return Math.max(b,H(x,0)-M.up+.015);};const xg=steps(-4.6,4.6,()=>.06);xg.forEach((x,i)=>{const a=lowC(x),b=Math.max(a,yc(x));for(let j=0;j<4;j++){Q.push(x,a+(b-a)*j/3,Math.min(j,3-j)/3*(b-a));T.push(0,(b-a)*j/3,0);if(i&&j){const k=4*i+j;J.push(k-5,k-1,k-4,k-4,k-1,k);}}});o.glia=geo({position:[new Float32Array(Q),3]},new Uint16Array(J));o.glia.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(T),3));const p=o.lines.attributes.position.array,w=o.lines.attributes.aS.array;for(let i=0;i<p.length;i+=3)if(w[i+2]===3)p[i+2]=Math.max(0,p[i+1]-lowC(p[i]));}yield;
 {const b=A('bag'),sh=A('bs'),n=sh.length,whole=[],cut=[],way=[];for(let g=.10;g<=1;g+=.04)way.push(B.way(g).map(v=>v/1e3));for(let i=0;i<n;i++){const p=[b[3*i]/1e4,b[3*i+1]/1e4,b[3*i+2]/1e4,sh[i]/255];if(Math.abs(p[0]-B.x/1e3)<.002&&Math.abs(p[1]-B.y/1e3)<.003&&p[2]>-.01)continue;if(way.some(q=>(q[0]-p[0])**2+(q[1]-p[1])**2+(q[2]-p[2])**2<.0018))continue;(p[2]>-.0205||(Math.abs(p[0])<.07&&p[1]<.075&&p[2]>-.24)?cut:whole).push(p);}yield;
 const near=q=>Math.hypot(q[0]-.03,Math.max(0,q[1]-.1));whole.sort((p,q)=>q[2]-p[2]);cut.sort((p,q)=>near(p)-near(q));yield;const w=whole.length,P=new Float32Array(4*w),C=new Uint8Array(4*w),X=new Uint8Array(4*w),col=[152,170,218],put=(k,p)=>{const v=.9+.2*r();P.set([p[0],p[1],p[2],.0247],4*k);C.set([...col.map(c=>clamp(c*v,0,255)),0],4*k);X.set([255*p[3],0,0,0],4*k);};
 const a=whole.filter(p=>near(p)<.30&&p[2]>-.19),z=whole.filter(p=>!(near(p)<.30&&p[2]>-.19));a.forEach((p,i)=>put(i,p));yield;for(let i=0;i<z.length;i++){put(a.length+i,z[i]);if(i%512===511)yield;}o.bags={near:a.length,pos:P,col:C,aux:X};o.cut={d:cut.map(near),near:cut.filter(p=>near(p)<.22).length,pos:new Float32Array(cut.flatMap(p=>[p[0]*1e3,p[1]*1e3,Math.min(p[2]*1e3,.5),1]))};
 const Y=[];cut.filter(p=>near(p)<.30&&p[2]>-.0205).forEach((p,i)=>{const m=i<9?170:90;for(let k=0,g=0;k<m&&g<4000;g++){const u=[r()*2-1,r()*2-1,r()*2-1],l=Math.hypot(...u),z=p[2]*1e3+u[2]*18.4;if(l>1||z>-.7||z<p[2]*1e3-17||z<-15)continue;k++;Y.push(p[0]*1e3+u[0]*18.4,p[1]*1e3+u[1]*18.4,z,.8);}});o.stored=new Float32Array(Y);}yield;
 const bowl=(nw,nt,outer)=>{const P=[],I=[],sheet=(nu,nv,f)=>{const at=P.length/4;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){P.push(...f(i/nu,j/nv));if(i&&j){const k=at+j*(nu+1)+i;I.push(k-nu-2,k-nu-1,k-1,k-nu-1,k,k-1);}}};if(outer)sheet(nw,nt,(a,b)=>[b,a*2*Math.PI,2.3,0]);sheet(nw,nt,(a,b)=>[b,a*2*Math.PI,-2.3,0]);for(const w of[0,Math.PI])sheet(1,nt*2,(a,b)=>[b,w,a*4.6-2.3,1]);const n=P.length/4,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3*n),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(3*n),3));g.setAttribute('aT',new THREE.BufferAttribute(new Float32Array(P),4));g.setIndex(I);return g;};
 o.bowl=bowl(10,5,false);o.bowlMid=bowl(14,8,true);o.bowlNear=bowl(36,20,true);yield;o.bowlOpen=bowl(56,44,true);yield;
 {const P=[],I=[];for(const d of[2.3,-2.3]){const at=P.length/4;for(let j=0;j<=26;j++)for(let i=0;i<=40;i++){P.push(Math.pow(j/26,1.3),Math.PI*(1+i/40),d,2);if(i&&j){const k=at+j*41+i;I.push(k-42,k-41,k-1,k-41,k,k-1);}}}for(const w of[Math.PI,0]){const at=P.length/4;for(let j=0;j<=40;j++)for(let i=0;i<=1;i++){P.push(Math.pow(j/40,1.3),w,i*4.6-2.3,3);if(i&&j){const k=at+j*2+i;I.push(k-3,k-2,k-1,k-2,k,k-1);}}}
 const g=o.bowlOpen,n0=g.attributes.aT.count,n=P.length/4,T=new Float32Array(4*(n0+n));T.set(g.attributes.aT.array);T.set(P,4*n0);g.setAttribute('aT',new THREE.BufferAttribute(T,4));for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(3*(n0+n)),3));g.setIndex([...g.index.array,...I.map(v=>v+n0)]);}yield;
 {const rp=A('rope'),rn=A('rn'),rr=A('rr'),rt=A('rt'),P=[],N=[],C=[],T=[],I=[];for(let i=0,p0=0;i<rn.length;p0+=rn[i++]){const n=rn[i],R=rr[i]/51*(rt[i]<40? .7:1),sd=R>2?5:3,at=P.length/3;let u=[0,0,1];for(let k=0;k<n;k++){const p=j=>[0,1,2].map(c=>rp[3*(p0+clamp(j,0,n-1))+c]/60),a=p(k-1),b=p(k+1),q=p(k),d=b.map((v,c)=>v-a[c]),l=Math.hypot(...d)||1;for(let c=0;c<3;c++)d[c]/=l;let e=u[0]*d[0]+u[1]*d[1]+u[2]*d[2];u=u.map((v,c)=>v-e*d[c]);e=Math.hypot(...u);if(e<.05){u=[1,0,0];e=1;}u=u.map(v=>v/e);const w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],th=k===0||k===n-1? .25:1;for(let j=0;j<sd;j++){const g=j/sd*2*Math.PI,m=u.map((v,c)=>v*Math.cos(g)+w[c]*Math.sin(g));P.push(...q.map((v,c)=>v+m[c]*R*th));N.push(m[0]*127,m[1]*127,m[2]*127,0);T.push(rt[i]/25.5);if(k){const o=at+(k-1)*sd,j2=(j+1)%sd;I.push(o+j,o+j2,o+sd+j,o+j2,o+sd+j2,o+sd+j);}}}if(i%16===15)yield;}
 o.ropes=geo({position:[new Float32Array(P),3],normal:[new Int8Array(N),4,true],aTone:[new Float32Array(T),1]},new Uint32Array(I));}yield;
 {const rc=A('rec'),n=rc.length/8,L=[];for(let i=0;i<n;i++){const q=rc.subarray(8*i,8*i+8);L.push([q[0]/60,q[1]/60,q[2]/60,q[3]/5000,q[4]/5000,q[5]/1000,q[6]/1000,q[7]/1000]);}const one=L.find(q=>q[5]>.5),d=q=>Math.hypot(q[0]-one[0],(q[2]-one[2])*1.5);L.sort((p,q)=>d(p)-d(q));yield;one[2]+=3.2;o.one=one;o.recFar=L.slice(84).map(d);o.rec=[[0,15],[15,84],[84,n],[0,n]].map(([a,b],k)=>{const l=k===2?L.slice(a,b):L.slice(a,b).sort((p,q)=>q[2]-p[2]),P=new Float32Array(4*l.length),Q=new Float32Array(4*l.length),T=new Uint8Array(4*l.length);l.forEach((q,i)=>{const nx=-Math.sin(q[3]),ny=Math.cos(q[3]),c=Math.cos(q[3]/2),s=Math.sin(q[3]/2),a=Math.cos(q[4]/2),b=Math.sin(q[4]/2);P.set([q[0]+nx*.3,q[1]+ny*.3,q[2]-(q[5]>.5?0:2.2),1],4*i);Q.set([-s*b,c*b,s*a,c*a],4*i);const v=.92+.16*r();T.set([255*v,250*v,245*v,255*r()].map(e=>clamp(e,0,255)),4*i);});return{pos:P,quat:Q,tint:T};});}yield;
 {const pb=A('pb'),pr=A('pr'),pk=A('pk'),ps=A('ps'),n=pr.length,KIND=[[[201,132,116],[180,112,128],[214,160,120],[168,98,104]],[[224,158,88],[206,132,84]],[[122,138,196],[146,126,190],[104,142,188],[150,160,206]],[[146,98,178],[118,80,160]],[[168,190,120],[190,200,130]]],ix=Array.from({length:n},(_,i)=>i).sort((a,b)=>pb[3*b+2]-pb[3*a+2]);yield;const P=new Float32Array(4*n),C=new Uint8Array(4*n),X=new Uint8Array(4*n);for(let k=0;k<n;k++){const i=ix[k],v=pk[i]/51,kd=Math.min(4,Math.floor(v)),L=KIND[kd],c=L[Math.floor((v-kd)*.999*L.length)]||L[0],e=.9+.2*r();P.set([pb[3*i]/70,pb[3*i+1]/70,pb[3*i+2]/70,pr[i]/51],4*k);C.set([...c.map(q=>clamp(q*e,0,255)),0],4*k);X.set([ps[i],kd*40,0,0],4*k);if(k%1024===1023)yield;}o.crowd={pos:P,col:C,aux:X};}
 return o;
});
SETS.mu_gap.bits=function*(K){
 const{THREE}=K,set=K.newSet('mu_gap'),fx=FX.of(set),L=TRIP.level(set,SETS.mu_gap.world),F=FLESH.file('mu_end'),M=F.meta,Q=SETS.mu_gap.parts(1e9),B=SETS.mu_gap.BAG,val=v=>({value:v}),sm=FLESH.smooth,lin=FX.lin,f=v=>v.toFixed(5),v3=(h,k=1)=>`vec3(${lin(h).map(v=>(v*k).toFixed(4)).join(', ')})`,RT=f(M.R0),CC=f(M.R0+M.up+M.b0);
 set.mood=MU.mood;fx.uDeep.value=1;
 const uCut=val(new THREE.Vector4(60,0,0,0)),uK=val(1),uFire=val(new THREE.Vector4()),uBagAt=val(new THREE.Vector3(0,900,0)),uFace=val(new THREE.Matrix3()),uTile=val(FLESH.tile()),uFar=val(0),show=[],nm=new THREE.Group();nm.scale.setScalar(1e-3);L.g.add(nm);
 const add=(g,m,a,b,o={})=>{const e=g.isObject3D?g:new THREE.Mesh(g,m);e.frustumCulled=false;if(o.order)e.renderOrder=o.order;(o.nm?nm:L.g).add(e);show.push([e,a,b]);return e;};
 const PX='(2.8 / (uPx * projectionMatrix[1][1] * uK))',[nB,nT]=[M.base[2],M.base[3]],G=M.grid;
 const HASH='highp float h1(highp vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }\n';
 const FAT=`${HASH}float fat9(highp vec2 p, vec3 t, vec3 b, inout vec3 n, float see) { highp vec2 w9 = fwidth(p); see *= 1.0 - smoothstep(0.22, 0.48, max(w9.x, w9.y)); if (see < 0.01) return 0.86; highp vec2 c = vec2(0.98, 0.86), g = p / c, D = vec2(0.0); highp float best = 0.0; for (int k = 0; k < 2; k++) { highp float y = floor(g.y - 0.5) + float(k), o = 0.5 * mod(y, 2.0), x = floor(g.x - o); highp vec2 e = (vec2(x + 0.5 + o + 0.16 * (h1(vec2(x, y)) - 0.5), y + 0.5 + 0.16 * (h1(vec2(y, x)) - 0.5)) - g) * c; highp float q = 0.31 - dot(e, e); if (q > best) { best = q; D = -e; } } float h_ = sqrt(best); n = normalize(mix(n, normalize(t * D.x + b * D.y + n * (h_ + 0.12)), see)); return mix(0.86, (0.42 + 0.85 * h_ / 0.56) * (0.92 + 0.16 * h1(floor(g))), see); }
float edge9(highp float a, highp float d, float w, vec3 t, vec3 o, vec3 z, inout vec3 n, float see, out float tail) { highp float e = d / w; float best = 0.0; vec2 D = vec2(0.0); for (int k = 0; k < 2; k++) { highp float x = floor(a / 0.95) , y = k == 0 ? 0.55 : w - 0.55; x = (x + 0.5) * 0.95; vec2 q9 = vec2(a - x, d - y); float q = 0.30 - dot(q9, q9); if (q > best) { best = q; D = q9; } } float h_ = sqrt(best); tail = best > 0.0 ? 0.0 : 1.0; highp float x = a / 0.46 + 0.32 * sin(d * 3.1 + 4.0 * h1(vec2(floor(a / 0.92), 3.0))), f = fract(x) * 2.0 - 1.0; float q = sqrt(max(1.0 - f * f, 0.0)); vec3 nh = t * D.x + o * D.y + z * (h_ + 0.10), nt = t * f * 0.8 + z * (0.35 + q); n = normalize(mix(z, normalize(mix(nh, nt, tail)), see)); return mix(0.80, mix(0.45 + 0.85 * h_ / 0.55, (0.30 + 0.60 * q) * (0.55 + 0.45 * smoothstep(0.0, 0.9, abs(d - 0.5 * w))), tail), see); }\n`;
 const ROUND=`uniform highp vec4 uCut;
#ifdef attribute
attribute vec4 aSk; attribute vec3 aOff; uniform highp sampler2D tH, tB;
highp float bare9(highp float x, highp float th) { return ${RT} + texture2D(tB, vec2((th / 6.2831853 + 0.5) * ${f((nT-1)/nT)} + ${f(.5/nT)}, clamp((x + 190.0) / 380.0, 0.0, 1.0) * ${f((nB-1)/nB)} + ${f(.5/nB)})).r; }
highp vec2 lift9(highp float x, highp float s) { return texture2D(tH, vec2(clamp((s - ${f(G[2])}) / ${f(G[3]-G[2])}, 0.0, 1.0) * ${f((G[5]-1)/G[5])} + ${f(.5/G[5])}, clamp((x - ${f(G[0])}) / ${f(G[1]-G[0])}, 0.0, 1.0) * ${f((G[4]-1)/G[4])} + ${f(.5/G[4])})).rg; }
highp float knife9(highp float x) { highp float s = ${RT} * asin(clamp(uCut.x / 31.0, 0.0, 1.0)); for (int i = 0; i < 3; i++) s = ${RT} * asin(clamp(uCut.x / (bare9(x, s / ${RT}) + lift9(x, s).r), -1.0, 1.0)); return s; }
#endif
varying highp vec3 vM; varying vec4 vSk; varying highp float vPx, vTh; varying float vWho; flat varying vec3 vAx;
`,LASTPX='vPx = length(eye - vP) / (uPx * projectionMatrix[1][1] * length(A[0])); ';
 const uFoot=val(.998),FOOT=(x,s)=>`float ft9 = length(vec2((${x} + 1.2) / 18.5, (${s} + 5.0) / 12.6)); ft9 += 0.020 * sin(5.0 * atan(${s} + 5.0, ${x} + 1.2) + 1.0);`;
 const skinM=(walls,geo,foot)=>FX.solid(set,{geo,flat:true,...(foot?{soft:true,part:uFoot}:{}),rough:.38,coat:.55,wrap:.16,thin:.5,uniforms:{uCut,uTile,tH:val(Q.tH),tB:val(Q.tB),uFar},head:ROUND,fhead:'uniform sampler2D uTile; uniform float uFar;\n'+MU.SKIN,move:`
{ highp float x = p.x, s = p.y, r9, th; vWho = aOff.z; vSk = aSk;
${walls?`th = s / ${RT}; r9 = ${RT}; vTh = th; p = vec3(x, r9 * cos(th) + aOff.x, r9 * sin(th) + aOff.y); n = vec3(0.0, cos(th), sin(th));`:`if (uCut.x < 33.0) s = min(s, knife9(x)); th = s / ${RT}; vTh = th; highp vec2 h9 = lift9(x, s); highp vec2 o9 = vec2((x + 1.2) / 18.5, (s + 5.0) / 12.6); float in9 = smoothstep(1.16, 1.06, length(o9));
r9 = bare9(x, th) + h9.r + mix(mix(-2.5, 0.10, in9), 0.0, uCut.z); float pit9 = step(uCut.x, 1.12) * step(pow(abs(x) / 2.86, 6.0) + pow(abs(s) / 1.0, 4.0), 1.0); r9 -= 2.4 * pit9;
p = vec3(x, r9 * cos(th) - ${CC}, r9 * sin(th) - 0.45 * pit9); n = vec3(n.x, n.y * cos(th) - n.z * sin(th), n.y * sin(th) + n.z * cos(th));`} vM = p; }`,
 last:LASTPX+'vAx = normalize(A[0]);'+(foot?' { highp float o8 = length(vec2((vM.x + 1.2) / 18.5, (vTh * '+RT+' + 5.0) / 12.6)); vP += normalize(eye - vP) * (0.7 * smoothstep(0.70, 0.90, o8) * length(A[0])); }':''),body:`
${foot?`{ ${FOOT('vM.x',`vTh * ${RT}`)} float a9 = 1.0 - smoothstep(0.80, 1.0, ft9); if (a9 < 0.004) discard; fxCov *= a9; }`:''}
vec3 N = normalize(vN), T = normalize(cross(vAx, N) + 1e-4); float nV = dot(N, V), px = vPx * 0.0006 * sqrt(1.0 + 1.0 / max(nV * nV, 0.06)), k9 = 1.0 - smoothstep(0.00006, 0.00030, px); vec2 q = vec2(${f(MU.laid[0][0])} * vTh + ${f(MU.laid[0][1])}, ${MU.laid[1][0].toFixed(8)} * vM.x + ${f(MU.laid[1][1])}) + vWho * vec2(0.0371, 0.213);
muFibre(q, px, fract(${f(223/255)} + 0.31 * vWho), k9, N, T, vAx, V, m.col, m.n, m.rough); m.thin = 0.4;
if (k9 > 0.0) { vec2 z9 = vec2(vM.x, vTh * ${RT}); vec4 a = texture2D(uTile, z9 * 0.043), a2 = texture2D(uTile, z9 * 0.19); m.n = normalize(m.n + k9 * (vAx * ((a.a - 0.5) * 0.16 + (a2.a - 0.5) * 0.10) + T * ((a.b - 0.5) * 0.16 + (a2.b - 0.5) * 0.10))); m.col *= mix(1.0, 0.90 + 0.14 * a.a + 0.08 * a2.r, k9); }
float e9 = smoothstep(0.25, 0.95, nV); m.coat *= 0.42 * e9 * e9; m.rough = mix(0.98, max(m.rough, 0.46), e9); m.sun = 0.72; m.open = 0.80; m.col *= 1.30;
${walls?'float d9 = smoothstep(uFar * 6.0 + 1.0, uFar * 26.0 + 4.0, length(vV)); m.col *= 0.62; d9 = max(0.42 * d9 + 0.0, 1.0 - uFar); m.col *= 1.0 - d9; m.coat *= 1.0 - d9; m.sun *= 1.0 - d9; m.emi = vBk * vec3(0.85, 0.5, 0.5) * d9;':`{ float up = vSk.w, nu = vSk.z * 2.0 - 1.0, in9 = smoothstep(0.05, 0.30, nu), rim = smoothstep(0.02, 0.08, nu) * (1.0 - smoothstep(0.14, 0.34, nu)); vec3 pale = vec3(0.520, 0.150, 0.118); m.col = mix(m.col, pale, 0.55 * up); m.n = normalize(mix(m.n, N, 0.55 * up)); m.col = mix(m.col, vec3(0.340, 0.120, 0.300), 0.72 * in9); m.col = mix(m.col, vec3(0.200, 0.060, 0.170), 0.45 * rim); m.open = mix(m.open, vSk.x, max(up, 0.75)); m.sun = mix(m.sun, vSk.y, max(up, 0.6)); m.coat *= smoothstep(0.2, 0.8, m.open); }`}
`});
 const nerve=F.geo('nerve'),bareEnd=(()=>{const I=nerve.index.array,k=nerve.attributes.aKind.array,w=nerve.attributes.aKind.itemSize;let i=0;while(i<I.length&&k[w*I[i]]<.5)i+=3;return i;})();
 const foot=add(Q.skin,skinM(false,Q.skin,true),-3.3,MUE.over-1e-9,{order:7});foot.name='foot';add(Q.skin,skinM(false,Q.skin),MUE.over,-6.6,{order:7});add(Q.walls,skinM(true,Q.walls),-4.7,-6.0,{order:10});yield;
 const BLUE=`mix(${v3('#7f9fd6')}, ${v3('#a9bfe6')}, clamp(0.1 + t.a, 0.0, 1.0))`;
 const nerveBody=`vec3 lay9(vec3 col, vec3 N, float up) { return mix(col, col * vec3(0.72, 0.76, 0.90), 0.5 * (1.0 - up)); }\n`;
 add(F.geo('nerve'),FX.solid(set,{geo:F.geo('nerve'),side:THREE.DoubleSide,rough:.46,coat:.18,wrap:.28,thin:.25,uniforms:{uCut,uFace,uTile},head:`#ifdef attribute\nattribute vec4 aKind;\n#endif\nuniform highp vec4 uCut; varying highp vec3 vM; varying float vKd;`,fhead:'uniform mat3 uFace; uniform sampler2D uTile;',move:'vM = p; vKd = aKind.x;',body:`
if (vM.z > uCut.x) discard; vec4 t = texture2D(uTile, vM.xz * 0.11), t2 = texture2D(uTile, vM.xy * 0.21 + vM.z * 0.13);
if (!gl_FrontFacing) { m.n = uFace[2]; m.col = vKd < 0.5 ? ${v3('#8f9cc4',.55)} * (0.8 + 0.4 * t2.a) : ${v3('#cdbfa4',.6)}; m.open = 0.6; m.sun = 0.6; m.coat = 0.0; }
else if (vKd < 0.5) { m.col *= 0.76 + 0.22 * t.a; m.n = normalize(m.n + 0.10 * vec3(t.a - 0.5, t.b - 0.5, t2.a - 0.5)); }
else if (vKd < 1.5) { const vec3 D9 = vec3(-0.62, 0.26, -0.74), E9 = vec3(-0.766, 0.0, 0.642), F9 = vec3(0.167, 0.965, 0.199); float l9 = dot(vM, D9); vec2 w9 = abs(vec2(dot(normalize(vN), uFace * F9), dot(normalize(vN), uFace * E9))); w9 /= w9.x + w9.y; vec4 f9 = texture2D(uTile, vec2(l9 * 0.021, dot(vM, E9) * 0.33)) * w9.x + texture2D(uTile, vec2(l9 * 0.021 + 0.37, dot(vM, F9) * 0.33)) * w9.y;
m.col *= (0.90 + 0.20 * f9.a) * (0.95 + 0.10 * t2.a); m.n = normalize(m.n + uFace * (E9 * (f9.b - 0.5) + F9 * (f9.a - 0.5)) * 0.22); m.rough = 0.62; m.coat = 0.06; }
else if (vKd > 2.5) { m.col = ${BLUE} * (0.90 + 0.22 * t.a); m.n = normalize(m.n + 0.10 * vec3(t.a - 0.5, t.b - 0.5, 0.0)); m.open = 0.55 + 0.40 * smoothstep(0.2, 1.4, vM.y); m.sun = m.open; }
else { m.coat = 0.15; }`}),-3.3,-6.4);yield;
 const SWELL=`highp float z9 = min(p.z, uCut.x), k9 = pow(max(1e-9, 1.0 - pow(z9 / ${f(M.c0)}, 2.5)), 1.0 / 2.6);`;
 const lid=add(Q.lid,FX.solid(set,{geo:Q.lid,flat:true,side:THREE.DoubleSide,rough:.46,coat:.18,wrap:.28,thin:.25,uniforms:{uCut,uTile},head:'uniform highp vec4 uCut; varying highp vec3 vM;',fhead:'uniform sampler2D uTile;',move:`{ ${SWELL} float a9 = pow(z9 / ${f(M.c0)}, 1.7); n = normalize(vec3(n.xy * (1.0 - a9), 0.02 + a9)); p = vec3(p.x * k9, ${f(M.mid)} + p.y * k9, z9); vM = p; }`,body:`vec4 t = texture2D(uTile, vM.xz * 0.11); m.col = ${BLUE} * (0.90 + 0.22 * t.a); m.n = normalize(m.n + 0.10 * vec3(t.a - 0.5, t.b - 0.5, 0.0)); m.open = 0.55 + 0.40 * smoothstep(0.2, 1.4, vM.y); m.sun = m.open;`}),-3.3,-5.6);
 const uCap=val(1),cap=add(Q.cap,FX.glass(set,{geo:Q.cap,col:'#dfe4f2',cover:.11,edge:0,shine:.03,rough:.42,part:uCap,uniforms:{uCut,tH:val(Q.tH),tB:val(Q.tB)},head:ROUND,move:`{ highp float x = p.x, s = p.y; if (uCut.x < 33.0) s = min(s, knife9(x)); highp vec2 h9 = lift9(x, s); highp float th = s / ${RT}, r9 = bare9(x, th) + h9.g + 0.10; n = normalize(mix(vec3(0.0, 1.0, 0.0), n, smoothstep(0.15, 0.75, h9.g + 0.10 - h9.r))); vSk = aSk; vTh = smoothstep(0.12, 0.95, h9.g + 0.10 - h9.r) * smoothstep(1.0, 4.2, length(vec2(x + 13.4, s + 11.5))); vWho = 0.0; p = vec3(x, r9 * cos(th) - ${CC}, r9 * sin(th)); n = vec3(n.x, n.y * cos(th) - n.z * sin(th), n.y * sin(th) + n.z * cos(th)); vM = p; }`,last:LASTPX+'vAx = vec3(1.0); vOn *= vTh;'}),-3.3,-6.4,{order:30});yield;
 const rods=F.pic('rods'),sole=F.pic('sole');rods.wrapT=THREE.RepeatWrapping;
 const MEAT=`uniform sampler2D uSole, uRods, uTile; uniform mat3 uFace;
vec3 meat9(highp vec2 p, float deep, inout float open) { vec3 a = texture2D(uRods, vec2(p.x / ${f(M.tile[0])}, p.y / ${f(M.tile[1])})).rgb, b = texture2D(uSole, vec2((p.x + 8.0) / 16.0, (0.9 - p.y) / 8.0)).rgb; float w = smoothstep(8.0, 6.6, abs(p.x)) * smoothstep(-7.05, -5.6, p.y) * (1.0 - smoothstep(0.2, 2.0, uCut.x)); vec4 t = texture2D(uTile, p * 0.31), t2 = texture2D(uTile, p * 1.7); vec3 sap = vec3(0.330, 0.098, 0.086) * (0.65 + 0.7 * t.a); a = mix(a * a, sap, (1.0 - smoothstep(0.15, 0.75, deep + 0.3 * (t.a - 0.5)))); a = mix(a, b * b, w); return a; }\n`;
 const FACE='m.n = normalize(uFace[2] + 0.05 * (uFace[0] * (t9.a - 0.5) + uFace[1] * (t9.b - 0.5)));';
 add(Q.flesh,FX.solid(set,{geo:Q.flesh,flat:true,rough:.55,wrap:.3,uniforms:{uCut,uTile,uFace,uSole:val(sole),uRods:val(rods),tH:val(Q.tH),tB:val(Q.tB)},head:ROUND.replace('attribute vec4 aSk; attribute vec3 aOff; ','')+'varying float vDp;',fhead:MEAT,move:`{ highp float x = p.x, in9 = p.z, s = knife9(x), th = s / ${RT}, r9 = bare9(x, th) + lift9(x, s).r, top = r9 * cos(th) - ${CC}, low = max(-${CC} - r9 * cos(th), top - 58.0), top0 = top; if (in9 > 0.0) { highp float c9 = in9 - 20.0, q9 = pow(pow(abs(x) / 2.62, 2.7) + pow(min(uCut.x, 3.0) / 1.57, 2.5), 1.1538); if (q9 < 1.0) top = min(top, ${f(M.mid)} - 0.82 * pow(1.0 - q9, 0.3333)); top = mix(top, c9 - (c9 + 1.75) * uCut.y + min(0.07, 1.7 * uCut.y), smoothstep(0.4, 0.0, uCut.x)); } p = vec3(x, mix(top, low, p.y * p.y), uCut.x); vDp = top0 - p.y; n = vec3(0.0, 0.0, 1.0); vM = p; vSk = vec4(0.0); vTh = 0.0; vWho = 0.0; }`,last:LASTPX+'vAx = vec3(1.0);',
 body:`vec4 t9 = texture2D(uTile, vM.xy * 0.9); m.col = meat9(vM.xy, vDp, m.open) * 1.25; ${FACE} m.open = 0.9; m.sun = 0.85; m.rough = 1.0; m.col *= 1.0 - 0.55 * smoothstep(8.0, 40.0, vDp);`}),-4.94,-7.3);
 add(Q.pillars,FX.solid(set,{geo:Q.pillars,flat:true,rough:.55,wrap:.3,uniforms:{uCut,uTile,uFace,uSole:val(sole),uRods:val(rods)},head:'#ifdef attribute\nattribute vec2 aD;\n#endif\nuniform highp vec4 uCut; varying highp vec3 vM; varying float vDp, vDe;',fhead:MEAT+HASH,move:`vDp = aD.x; vDe = aD.y - p.y; p.y = aD.y - vDe * uCut.y; p.z = -0.075 * uCut.w * smoothstep(0.75, 0.55, abs(p.x)) * smoothstep(0.0, 0.03, aD.x) * smoothstep(1.45, 1.0, vDe); vM = p; n = vec3(0.0, 0.0, 1.0);`,
 body:`vec4 t9 = texture2D(uTile, vM.xy * 2.3), t8 = texture2D(uTile, vM.xy * 9.0); m.col = meat9(vM.xy, 9.0, m.open) * 1.25; ${FACE} float c9 = smoothstep(0.42, 0.06, vDe), e9 = smoothstep(0.070, 0.012, vDp); m.col = mix(m.col, vec3(0.200, 0.040, 0.060) * (0.7 + 0.6 * t9.a), 0.75 * c9 * e9); m.col = mix(m.col, vec3(0.300, 0.105, 0.095) * (0.72 + 0.56 * t8.a), 0.75 * uCut.w * smoothstep(1.65, 0.85, vDe)); m.open = 0.35 + 0.55 * smoothstep(0.0, 0.10, vDp) + 0.1; m.sun = 0.8; m.rough = mix(1.0, 0.7, smoothstep(0.35, 0.75, dot(uFace[2], V)));`}),-5.3,-99);yield;
 const CREAM=v3('#f0d3bd'),SKY=v3('#c3d2f2'),REC=v3('#3fae9f'),uIn={uCut,uK,uFace};
 const RISE='(1.0 - smoothstep(0.0, 0.35, uCut.y))';
 const SH='#ifdef attribute\nattribute vec4 aS;\n#endif\nuniform highp vec4 uCut; varying highp vec4 vS; varying highp vec3 vM; varying highp float vPx;';
 const crests=add(Q.crests,FX.solid(set,{geo:Q.crests,flat:true,side:THREE.DoubleSide,rough:.5,wrap:.35,uniforms:{...uIn,uTile},head:SH,fhead:'uniform mat3 uFace; uniform sampler2D uTile;\n'+FAT,move:'vS = aS; p.y += aS.z * (1.0 - uCut.y); vM = p;',last:LASTPX,body:`
if (dot(m.n, V) < 0.0) m.n = -m.n; float see = smoothstep(0.42, 0.16, vPx * 1e3), top = smoothstep(0.34, 0.16, vS.z), far = smoothstep(5.0, 2.0, vPx * 1e3); vec3 z = uFace[2], t = normalize(cross(m.n, z) + 1e-4); vec4 a = texture2D(uTile, vec2(vS.x, vS.y) * 1.9);
highp vec2 g = vec2(vS.x, vS.y) * 1e3 / 11.5, i9 = floor(g + vec2(0.5 * mod(floor(g.y), 2.0), 0.0)); vec2 e = fract(g + vec2(0.5 * mod(floor(g.y), 2.0), 0.0)) - 0.5 + 0.2 * (h1(i9) - 0.5); float d9 = smoothstep(0.16, 0.08, dot(e, e)) * step(0.12, h1(i9 + 7.0));
m.col = ${CREAM} * (0.80 + 0.25 * a.a); float in9 = 1.0 - smoothstep(2.25, 2.55, abs(vM.x)); m.col = mix(m.col, ${REC}, in9 * top * (1.0 - uCut.w) * mix(0.62, 0.95 * d9, far)); m.col = mix(m.col, vec3(0.560, 0.180, 0.140), (1.0 - in9) * top); float s_ = fat9(vec2(vS.x, vS.y) * 1e3, t, z, m.n, see); m.col *= s_; m.col = mix(m.col, vec3(0.30, 0.11, 0.10), 0.55 * smoothstep(0.1, 0.9, vS.z)); m.open = max(m.open, 0.20); m.sun = max(m.sun, 0.15); { float d9 = 1.0 - uCut.w * 0.88 * smoothstep(0.02, 0.42, -vM.z); m.col *= d9; m.open *= mix(1.0, d9, 0.5); }`}),-5.3,-99,{order:8});
 add(Q.back,FX.solid(set,{geo:Q.back,flat:true,side:THREE.DoubleSide,rough:.5,wrap:.4,uniforms:{...uIn,uTile},head:SH,fhead:'uniform mat3 uFace; uniform sampler2D uTile;\n'+FAT,move:`vS = aS; { vec4 c9 = vec4(0.0); if (uCut.x > 1e9) p += c9.xyz; } vM = p;`,last:LASTPX,body:`
if (dot(m.n, V) < 0.0) m.n = -m.n; vec4 t = texture2D(uTile, vM.xz * 0.11), a = texture2D(uTile, vM.xy * 2.1); if (!gl_FrontFacing) { float up9 = smoothstep(0.15, 0.9, vM.y), see = smoothstep(0.42, 0.16, vPx * 1e3) * (1.0 - up9); m.col = ${BLUE} * (0.90 + 0.22 * t.a) * mix(0.62, 1.0, up9); m.col = mix(m.col, ${SKY} * (0.36 + 0.55 * texture2D(uTile, vM.xz * 9.0).a), (1.0 - up9) * uCut.w); vec3 z = uFace[2]; m.col *= fat9(vec2(vS.x, vS.y) * 1e3, normalize(cross(m.n, z) + 1e-4), z, m.n, see); m.n = normalize(mix(m.n, V + 0.6 * uFace[1], 0.8 * (1.0 - up9))); m.open = mix(0.75, 0.95, up9); m.sun = m.open; m.rough = mix(0.95, 0.5, up9);  float d9 = 1.0 - uCut.w * 0.88 * smoothstep(0.02, 0.42, -vM.z); m.col *= d9; m.open *= mix(1.0, d9, 0.5); }
else { float see = smoothstep(0.42, 0.16, vPx * 1e3); vec3 z = uFace[2], x9 = normalize(cross(m.n, z) + 1e-4); m.col = ${v3('#8ea3d2')} * (0.78 + 0.34 * a.a); m.rough = mix(m.rough, 0.95, uCut.w); m.col = mix(m.col, ${SKY} * (0.40 + 0.30 * a.a), uCut.w); m.col *= fat9(vec2(vS.x, vS.y) * 1e3, x9, z, m.n, see); m.open = max(m.open, 0.25); m.sun = max(m.sun, 0.2); }`}),-3.3,-99,{order:9});yield;
 add(Q.lines,FX.solid(set,{geo:Q.lines,flat:true,side:THREE.DoubleSide,rough:.5,coat:.1,wrap:.4,uniforms:{...uIn,uFire},head:'#ifdef attribute\nattribute vec3 aS;\n#endif\nuniform highp vec4 uCut, uFire; uniform highp float uK; varying highp vec3 vS; varying highp float vD, vW, vPx;',fhead:'uniform mat3 uFace;\n'+FAT,move:`{ highp float px9 = ${PX}, w9 = mix(0.0075, 0.0056, uCut.w), e9 = n.z; vS = aS; if (aS.z < 0.5) { p.y += p.z * (1.0 - uCut.y); w9 = max(w9, 2.0 * px9) * smoothstep(0.02, 0.0, uCut.x); } else { w9 = max(w9, 2.2 * px9); if (aS.z > 2.5) w9 = max(0.007, 1.3 * px9); if (aS.z < 2.5) { ${SWELL.replace('min(p.z, uCut.x)','min(uCut.x, 1.549)')} p.x *= k9; p.y = ${f(M.mid)} + (p.y - ${f(M.mid)}) * k9; } else { w9 *= smoothstep(0.1, 0.0, uCut.x); if (aS.z < 3.5) p.y -= p.z * ${RISE}; } if (aS.z > 1.5 && aS.z < 2.5) w9 *= step(uCut.w, 0.5); w9 *= smoothstep(1.55, 1.2, uCut.x); }
p.xy += n.xy * (w9 * e9); p.z = min(uCut.x, 1.5) + 0.25 * px9; vD = e9 * w9 * 1e3; vW = w9 * 1e3; n = vec3(0.0, 0.0, 1.0); }`,last:LASTPX,body:`
float see = smoothstep(0.42, 0.16, vPx * 1e3), tl, own = vS.z < 0.5 ? 1.0 : 0.0; vec3 t = uFace[0] * cos(vS.y) - uFace[1] * sin(vS.y), o = uFace[0] * sin(vS.y) + uFace[1] * cos(vS.y); float s_ = edge9(vS.x, vD, vW, t, o, uFace[2], m.n, see, tl);
m.col = own > 0.5 ? ${v3('#ffe6cc')} : vS.z < 2.5 ? ${v3('#d6e2ff')} : ${v3('#c9cbe6',.8)}; m.col *= s_; m.col = mix(m.col, m.col * (own > 0.5 ? vec3(0.74, 0.60, 0.48) : vec3(0.62, 0.68, 0.86)), tl * see); m.open = 0.95; m.sun = 0.9; if (vS.z > 2.5) m.open = 0.7;`}),-5.2,-99,{order:2});
 add(Q.glia,FX.solid(set,{geo:Q.glia,flat:true,side:THREE.DoubleSide,rough:.6,wrap:.4,uniforms:{...uIn,uTile},head:'uniform highp vec4 uCut; varying highp vec3 vM; varying float vE;',fhead:'uniform mat3 uFace; uniform sampler2D uTile;',move:`vE = p.z; p.y -= n.y * ${RISE}; p.z = -0.001; vM = p; n = vec3(0.0, 0.0, 1.0);`,body:`vec4 a = texture2D(uTile, vM.xy * 1.3), b = texture2D(uTile, vec2(vM.x * 0.6, vM.y * 3.4)); m.n = normalize(uFace[2] + 0.08 * (uFace[0] * (a.a - 0.5) + uFace[1] * (a.b - 0.5))); m.col = mix(${v3('#5d6288')}, ${v3('#8f93b8')}, clamp(0.3 + 0.9 * (a.a - 0.35) + 0.5 * (b.a - 0.5), 0.0, 1.0)); m.open = 0.55 + 0.4 * smoothstep(0.0, 0.10, vE); m.sun = 0.7;`}),-5.42,-6.9);yield;
 add(F.geo('inside'),FX.solid(set,{geo:F.geo('inside'),uv:true,rough:.5,coat:.2,wrap:.3,thin:.2,uniforms:{...uIn,uTile},head:'#ifdef attribute\nattribute vec4 aKind;\n#endif\nuniform highp vec4 uCut; varying highp vec3 vM; varying vec2 vKd; varying highp float vPx;',fhead:'uniform mat3 uFace; uniform sampler2D uTile;',move:'vM = p; vKd = aKind.xy;',last:LASTPX,body:`
vec4 a = texture2D(uTile, vM.xy * 2.7); if (vKd.x > 0.5 && vKd.x < 1.5) { float hw = vKd.y / 1000.0, y = (vUv.y - 0.5) / 2.0, x = vUv.x * 4.0, e = hw - abs(y), k = 1.0 - smoothstep(0.006, 0.020, vPx); vec4 w = texture2D(uTile, vec2(x * 1.6, y * 0.7)); float c = abs(fract(x / 0.052 + 0.9 * (w.a - 0.5) + 0.25 * sin(y * 30.0)) - 0.5) * 2.0, open = smoothstep(0.35, 0.62, w.b + 0.25 * sin(x * 17.0) + 0.2), ridge = smoothstep(0.52, 0.80, c) * open * smoothstep(0.016, 0.030, e); vec3 sap = ${v3('#6b3f33')}, line = ${v3('#e3b58a')}; m.col = sap * (0.75 + 0.5 * a.a); m.col = mix(m.col, line, ridge * mix(0.5, 1.0, k)); float o = max(smoothstep(0.004, 0.001, abs(e - 0.004)), smoothstep(0.004, 0.001, abs(e - 0.020))); m.col = mix(m.col, line * 1.1, mix(0.6 * smoothstep(0.03, 0.0, e), o, k)); m.n = normalize(uFace[2] + 0.15 * uFace[0] * (c - 0.5)); m.open = 0.9; m.sun = 0.85; m.coat = 0.05; }
else if (vKd.x < 0.5) { m.col = ${v3('#8d5a46')} * (0.8 + 0.4 * a.a); } else { m.col = vKd.x < 2.5 ? ${v3('#9fb0dd')} : ${v3('#7787b8')}; }`}),-5.25,-6.78);yield;
 const beads=(d,n,o,a,b,put,nm9,ord)=>{const e=FX.beads(set,n,o);put(e);add(e,null,a,b,{nm:nm9,order:ord});return e;},U0={uCut,uK,uFace,uFire,uBagAt};
 const ball=`float see = smoothstep(55.0, 130.0, vPxr); m.col *= 0.90; if (see > 0.01) { m.col /= 0.90; vec3 u9 = normalize(N * uFace); highp float th = acos(clamp(u9.y, -1.0, 1.0)), ph = atan(u9.z, u9.x), dt = 0.036, best = 0.0; vec3 D = vec3(0.0); for (int k = 0; k < 2; k++) { highp float w = floor(th / dt - 0.5) + float(k), tc = (w + 0.5) * dt, n9 = max(1.0, floor(6.28318 * sin(clamp(tc, 0.0, 3.14159)) / 0.040)), dp = 6.28318 / n9, o = h1(vec2(w, 1.0)), pc = (floor(ph / dp + o) + 0.5 - o) * dp; highp vec3 e = (vec3(sin(tc) * cos(pc), cos(tc), sin(tc) * sin(pc)) - u9) * 24.7; highp float q = 0.36 - dot(e, e); if (q > best) { best = q; D = -e; } } float h_ = sqrt(best); m.n = normalize(mix(m.n, normalize(uFace * (D + u9 * (h_ + 0.12))), see)); m.col *= mix(0.90, 0.46 + 0.85 * h_ / 0.6, see); }`;
 {const D=Q.bags,n0=D.near,n1=D.pos.length/4-n0,o={rough:.40,wrap:.35,minPx:.7},put=(a,b)=>e=>{e.at.iPos.set(D.pos.subarray(4*a,4*b));e.at.iCol.set(D.col.subarray(4*a,4*b));e.at.iAux.set(D.aux.subarray(4*a,4*b));};beads(D,n1,o,-5.2,-99,put(n0,n0+n1),false,3);yield;beads(D,n0,{...o,uniforms:{uFace},head:'uniform mat3 uFace;\n'+HASH,body:ball},-5.2,-99,put(0,n0),false,3);}yield;
 const RHO=[3.0,7.5],OM=`const highp float R_ = ${f(B.R)}, D_ = ${f(B.D)}, E_ = ${f(B.E)};
highp vec4 om(highp float t, float door, highp float d, highp float o) { highp float rho = mix(${f(RHO[0])}, ${f(RHO[1])}, clamp(o - 1.0, 0.0, 1.0)), y = D_ - rho, xc = sqrt((R_ + rho) * (R_ + rho) - y * y), b = atan(y, xc), lb = rho * b + R_ * (1.5708 + b), ld = rho * 1.5708 + E_ - xc, l, a; highp vec2 p, n, p0, n0;
if (door < 0.5) { l = t * lb; if (l < rho * b) { a = l / rho; n = vec2(cos(a), -sin(a)); p = vec2(xc, -y) - rho * n; } else { a = 1.5708 - b + (l - rho * b) / R_; n = vec2(sin(a), -cos(a)); p = R_ * n; } a = t * 3.14159; n0 = vec2(sin(a), -cos(a)); p0 = R_ * n0; }
else { l = t * ld; a = min(l / rho, 1.5708); n = vec2(cos(a), sin(a)); p = vec2(xc, -y) - rho * n + vec2(max(l - rho * 1.5708, 0.0), 0.0); n0 = vec2(0.0, 1.0); p0 = vec2(E_ * t, -D_); }
highp float k = clamp(o, 0.0, 1.0), k2 = clamp(o - 2.0, 0.0, 1.0); n = mix(n0, n, k); p = mix(p0, p, k); if (k2 > 0.0) { highp float u9 = door < 0.5 ? (1.0 - t) * lb / (lb + ld) : (lb + t * ld) / (lb + ld), s9 = door < 0.5 ? -1.0 : 1.0; p = mix(p, vec2(E_ * u9, -D_), k2); n = mix(n, vec2(0.0, 1.0), k2 * k2); } n = normalize(n + 1e-4); p += n * d; return vec4(max(p.x, 0.0), p.y, n); }\n`;
 const BOWL=open=>({side:THREE.DoubleSide,rough:.5,wrap:.35,uniforms:U0,head:`#ifdef attribute\nattribute vec4 aT;\n${open?OM:''}#endif\nuniform highp vec4 uCut, uFire; uniform highp float uK; uniform highp vec3 uBagAt; varying highp vec4 vS; varying highp vec3 vM; varying highp vec2 vO; varying highp float vPx;`,fhead:'uniform mat3 uFace;\n'+FAT,move:`{ highp float px9 = 1e3 * ${PX}, d9 = aT.z, w = aT.y, e9 = aT.w; if (abs(e9 - 1.0) < 0.5 || e9 > 2.5) d9 = sign(aT.z) * max(2.8, 1.0 * px9);
${open?`float door = e9 > 1.5 ? 1.0 : 0.0, ring = (e9 > 0.5 && e9 < 1.5) || e9 > 2.5 ? 1.0 : 0.0; if (ring < 0.5 && door < 0.5) w = 3.14159 + 0.5 * w; highp vec4 q9 = om(aT.x, door, d9, uFire.x); float c9 = cos(w), s9 = ring > 0.5 ? 0.0 : sin(w); vO = vec2(q9.z * c9, q9.w); n = ring > 0.5 ? vec3(0.0, 0.0, 1.0) : vec3(q9.z * c9, q9.w, q9.z * s9) * sign(aT.z); p = vec3(q9.x * c9, q9.y, q9.x * s9 + (ring > 0.5 ? 0.3 * px9 : 0.0)); vS = vec4(aT.x * (door > 0.5 ? E_ : 60.0), d9, ring, door); vM = p; p += door > 0.5 ? vec3(${f(B.x)}, ${f(B.y)}, 0.0) : uBagAt; if (door > 0.5) vM = p;`
 :`float ring = e9; highp float R = ${f(B.R)} + d9, zc = -iPos.z, th = ring > 0.5 ? aT.x * 3.14159 : aT.x * acos(clamp(-zc / R, -1.0, 1.0)); vec3 u = ring > 0.5 ? vec3(sin(th) * cos(w), -cos(th), 0.0) : vec3(sin(th) * cos(w), sin(th) * sin(w), -cos(th)); if (ring > 0.5) { p = vec3(u.xy * sqrt(max(R * R - zc * zc, 0.0)), zc + 0.3 * px9); n = vec3(0.0, 0.0, 1.0); } else { p = u * R; n = u * sign(aT.z); } vO = u.xy; vS = vec4(th * ${f(B.R)}, d9, ring, 0.0); vM = p;`} }`,last:LASTPX.replace('length(A[0])','length(A[0]) * 1.0'),
 body:`if (dot(m.n, V) < 0.0) m.n = -m.n; float see = smoothstep(0.42, 0.16, vPx), tl = 0.0; vec3 o9 = normalize(uFace * vec3(vO, 0.0) + 1e-4), t9 = normalize(cross(o9, uFace[2])); m.col = ${v3('#b9c6ec')};
if (vS.z > 0.5) { float s_ = edge9(vS.x, vS.y + 2.8, 5.6, t9, o9, uFace[2], m.n, see, tl); m.col = mix(${v3('#d6e2ff')}, ${v3('#8fa0cc')}, tl * see) * s_; m.open = 0.95; m.sun = 0.9; }
else { float in9 = vS.y < 0.0 ? 1.0 : 0.0; vec3 z = uFace[2]; m.col = in9 > 0.5 ? ${v3('#7a83b0')} : ${v3('#a9b9e4')}; if (vS.w > 0.5) m.col = ${v3('#b9c6ec')}; m.col *= fat9(vec2(vS.x, ${open?'atan(vM.z, vM.x)':'atan(vM.y, vM.x)'} * 20.0), t9, z, m.n, see); m.open = in9 > 0.5 ? 0.45 : 0.7; m.sun = in9 > 0.5 ? 0.4 : 0.7; if (vS.w > 0.5) { m.col *= 0.72; m.n = normalize(mix(m.n, V + 0.6 * uFace[1], 0.8)); m.open = m.sun = 0.75; } }`});
 let far=null;{const C=Q.cut,n=C.pos.length/4,n0=C.near,of=(geo,a,b,lo,hi)=>{const g=FX.inst(geo,b-a);g.attributes.iPos.array.set(C.pos.subarray(4*a,4*b));return add(g,FX.solid(set,{...BOWL(false),geo:g}),lo,hi,{nm:true,order:2});};far=of(Q.bowl,n0,n,-5.25,-99);of(Q.bowlMid,8,n0,-5.25,-99);of(Q.bowlMid,0,8,-5.25,-6.85);of(Q.bowlNear,0,8,-6.85,-99);}yield;
 const bag=add(Q.bowlOpen,FX.solid(set,{...BOWL(true),geo:Q.bowlOpen}),-6.4,-99,{nm:true,order:2});yield;
 add(Q.ropes,FX.solid(set,{geo:Q.ropes,flat:true,rough:.6,wrap:.4,uniforms:{uCut},head:'#ifdef attribute\nattribute float aTone;\n#endif\nvarying float vT; varying highp vec3 vM;',move:'vT = aTone; vM = p;',body:`m.col = vT < 1.5 ? mix(${v3('#a98e62')}, ${v3('#d9c493')}, vT) : vT < 3.5 ? mix(${v3('#7f86b4')}, ${v3('#a7a9d2')}, vT - 2.0) : vT < 5.5 ? ${v3('#a8574e')} : ${v3('#c27a62')}; m.open = 0.62; m.sun = 0.7; m.col *= 1.0 - 0.6 * smoothstep(-30.0, -150.0, vM.z);`}),-6.25,-99,{nm:true,order:4});
 beads(null,Q.crowd.pos.length/4,{rough:.5,wrap:.35,thin:.2,minPx:.6},-6.25,-99,e=>{e.at.iPos.set(Q.crowd.pos);e.at.iCol.set(Q.crowd.col);e.at.iAux.set(Q.crowd.aux);},true,5);yield;
 const TONES=[['#2fd0bd','#8ff0e0','#59c3e6','#2fd0bd','#bdf5d6'],['#2f8c82','#4fa79b','#3f8ea6','#2f8c82','#69b59c']],CHAN=(own,geo)=>({geo,rough:.45,...(own?{coat:.3,thin:.15}:{}),wrap:.3,uniforms:{uFire},head:'#ifdef attribute\nattribute vec4 aKind;\n#endif\nuniform highp vec4 uFire; varying highp vec3 vR; varying highp float vZ;',move:`vR = p; vZ = at.z; p += (aKind.xyz - 128.0) * (${own?'uFire.z':'0.0'} / 120.0);`,body:`float a5 = fract((atan(vR.z, vR.x) * 57.29578 + 24.0) / 360.0) * 5.0, i5 = floor(a5), e5 = abs(fract(a5) - 0.5) * 2.0; vec3 c5 = i5 < 0.5 ? ${v3(TONES[+!own][0])} : i5 < 1.5 ? ${v3(TONES[+!own][1])} : i5 < 2.5 ? ${v3(TONES[+!own][2])} : i5 < 3.5 ? ${v3(TONES[+!own][3])} : ${v3(TONES[+!own][4])}; m.col = c5 * (1.0 - 0.45 * smoothstep(0.78, 1.0, e5)); ${own?'m.open = mix(m.open, 1.0, 0.25); m.sun = mix(m.sun, 1.0, 0.25); m.emi = m.col * 0.05;':'m.col *= 0.85 * (1.0 - 0.6 * smoothstep(-20.0, -160.0, vZ));'}`});
 let rest=null;const inst=(name,R,own,a,z=-99)=>{const g=FX.inst(F.geo(name),R.pos.length/4);g.attributes.iPos.array.set(R.pos);g.attributes.iQuat.array.set(R.quat);g.attributes.iTint.array.set(R.tint);return add(g,FX.solid(set,CHAN(own,g)),a,z,{nm:true,order:2});};
 {const R=Q.rec[0],pick=own=>{const at=[];for(let i=0;i<R.pos.length/4;i++)if((Math.hypot(R.pos[4*i]-Q.one[0],R.pos[4*i+2]-Q.one[2])<1)===own)at.push(i);const o={pos:new Float32Array(4*at.length),quat:new Float32Array(4*at.length),tint:new Uint8Array(4*at.length).fill(255)};at.forEach((i,k)=>{for(const q of['pos','quat','tint'])o[q].set(R[q].subarray(4*i,4*i+4),4*k);});return o;};inst('rec1',pick(false),false,-6.92,-7.25);inst('rec0',pick(false),false,-7.25);inst('hero',pick(true),true,-6.92);inst('rec2',Q.rec[1],false,-6.92,-7.25);inst('rec1',Q.rec[1],false,-7.25);rest=inst('rec2',Q.rec[2],false,-6.92);inst('rec2',Q.rec[3],false,-6.6,-6.92);yield;
 const A=Q.rec[3],n=A.pos.length/4;beads(null,n,{rough:.45,wrap:.3,thin:.15,minPx:.5},-6.05,-6.6,e=>{for(let i=0;i<n;i++){const qx=A.quat[4*i],qy=A.quat[4*i+1],qz=A.quat[4*i+2],qw=A.quat[4*i+3],ux=2*(qx*qy-qw*qz),uy=1-2*(qx*qx+qz*qz),v=A.tint[4*i]/255*(1-.5*sm((-A.pos[4*i+2]-20)/140));e.at.iPos.set([A.pos[4*i]+ux*3.2,A.pos[4*i+1]+uy*3.2,A.pos[4*i+2],4.3],4*i);e.at.iCol.set([72*v,176*v,164*v,0],4*i);e.at.iAux.set([215,0,0,0],4*i);}},true,2);}yield;
 beads(null,Q.stored.length/4,{rough:.4,glow:.7,minPx:.7},-6.1,-99,e=>{const n=Q.stored.length/4;e.at.iPos.set(Q.stored);for(let i=0;i<n;i++){const v=.85+.3*((i*.618)%1);e.at.iCol.set([243*v,176*v,76*v,40].map(c=>Math.min(255,c)),4*i);e.at.iAux.set([150,0,0,0],4*i);}},true,6);
 {
 const N=420,SALT=60,r=K.rng(12),one=Q.one,at9=[[2.619,2.917,-1.125],[-2.437,2.942,-1.047]],dock=at9.map(q=>[one[0]+q[0]*1.12,one[1]+q[1]+.3,one[2]+q[2]+.6]);
 const e=FX.beads(set,N+SALT,{rough:.4,glow:.9,minPx:1.0,uniforms:U0,head:'#ifdef attribute\nattribute vec4 aGo;\n#endif\nuniform highp vec4 uFire; uniform highp vec3 uBagAt;',move:`{ highp float a = iAux.x * 6.2832, b = iAux.y * 6.2832; highp vec3 jig = vec3(sin(uT * 2.1 + a * 3.0), sin(uT * 1.7 + b * 2.0), sin(uT * 2.6 + a + b));
if (aGo.w < 1.5) { highp float rest = step(0.5, aGo.w), t = uFire.y - iAux.z * mix(2.6, 0.5, rest), a1 = smoothstep(0.0, 0.7, t), a2 = smoothstep(0.5, 1.0, t), a3 = mix(1.0 - exp(-0.85 * max(t - 0.9, 0.0)), smoothstep(0.8, 1.9, t), rest); highp vec3 bag = P + uBagAt, neck = vec3(${f(B.x)} + P.x * 0.22, ${f(B.y-21)}, P.z * 0.22), low = vec3(${f(B.x)} + P.x * 0.26, ${f(B.y-33)}, P.z * 0.26); P = mix(mix(mix(bag, neck, a1), low, a2), aGo.xyz, a3) + jig * mix(mix(0.4, 2.4, a3), 0.05, rest * a3); r *= mix(1.0 - smoothstep(3.4, 5.4, t), 1.0 - smoothstep(5.6, 6.2, uFire.y), rest); lit *= 1.0 + rest * a3; }
else { highp float s = fract(iAux.x * 7.31 + iAux.y * 3.77), f = fract(uT * (0.20 + 0.16 * s) + iAux.z), g1 = smoothstep(0.0, 0.36, f), g2 = clamp((f - 0.36) / 0.20, 0.0, 1.0), g3 = clamp((f - 0.56) / 0.44, 0.0, 1.0); highp vec3 c = aGo.xyz; P = f < 0.36 ? c + vec3(cos(a) * 11.0 * (1.0 - g1), mix(17.0 + 5.0 * sin(b), 6.4, g1), abs(sin(a)) * 9.0 * (1.0 - g1)) : f < 0.56 ? c + vec3(0.0, mix(6.4, -10.4, g2), 0.0) : c + vec3(cos(a) * (0.20 + 0.80 * iAux.y) * 17.0 * pow(g3, 0.62), -10.4 - (7.0 + 12.0 * s) * pow(g3, 0.62), abs(sin(a)) * 10.0 * g3); P += jig * (0.10 + 0.9 * g3); r *= uFire.z * smoothstep(0.0, 0.08, f) * smoothstep(1.0, 0.45, g3); }
shade = 1.0; if (r < 0.03) on = 0.0; }`}),go=new THREE.InstancedBufferAttribute(new Float32Array(4*(N+SALT)),4);e.geometry.setAttribute('aGo',go);
 for(let i=0;i<N;i++){const u=K.unit(r),q=17.6*Math.cbrt(r()),rest=i<2,w=r()*6.2832,d=10+105*Math.sqrt(r()),v=.85+.3*r();e.at.iPos.set([u[0]*q,u[1]*q,-Math.abs(u[2]*q)-.5,rest? .62:.8],4*i);e.at.iCol.set([243*v,176*v,76*v,60].map(c=>Math.min(255,c)),4*i);e.at.iAux.set([r()*255,r()*255,r()*255,255],4*i);go.array.set(rest?[...dock[i],1]:[B.x+d*Math.cos(w),(r()-.5)*44,-Math.abs(d*Math.sin(w))*.7+1,0],4*i);}
 for(let i=N;i<N+SALT;i++){e.at.iPos.set([0,0,0,.5],4*i);e.at.iCol.set([222,240,255,150],4*i);e.at.iAux.set([r()*255,r()*255,r()*255,255],4*i);go.array.set([one[0],one[1]+.3,one[2],2],4*i);}
 add(e,null,-6.1,-99,{nm:true,order:6});
 }
 const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),off=new THREE.Vector3(),CYC=18;
 return Object.assign(set,{spot:null,update(S,t){
 if(!L.put(S))return;const lw=L.lw,b=MU.beat(t,lw),O=MUE.O;set.mood=FLESH.air(MU.mood);
 off.set(O[0]*(b[0]-1),(O[2]+1.75)*(b[1]-1),0).multiplyScalar(L.k).applyQuaternion(L.g.quaternion);L.g.position.add(off);L.g.scale.set(L.k*b[0],L.k*b[1],L.k*b[1]);
 const whole=lw<MUE.over,k=clampK((lw+5.44)/(-4.95+5.44)),near=sm((-6.2-lw)/.4);uK.value=L.k;uCut.value.set(k>=1?60:34*Math.pow(k,2.2),sm((-5.42-lw)/.2),whole?1:0,near);uFar.value=sm((-4.72-lw)/.3);uCap.value=1-sm((-4.94-lw)/.2);
 uFace.value.setFromMatrix4(m4.makeRotationFromQuaternion(L.g.quaternion));
 for(const[e,a,z]of show)e.visible=lw<a&&lw>z&&(a>-5.19||a<-5.31||uCut.value.x<1.56);lid.visible=lid.visible&&uCut.value.x>.001;cap.visible=cap.visible&&uCap.value>.002;crests.visible=crests.visible&&uCut.value.x<=1.12;
 {const w=Math.pow(10,lw+9);if(far&&far.visible){const d=Q.cut.d;let k=Q.cut.near;while(k<d.length&&d[k]<.0062*w)k++;far.geometry.instanceCount=k-Q.cut.near;far.visible=k>Q.cut.near;}
 const c=uCut.value.x<=.001,L3=Q.skinLots;if(!whole)Q.skin.setDrawRange(0,L3[1]);else if(c)Q.skin.setDrawRange(L3[0],L3[lw<-5.78?2:3]-L3[0]);else Q.skin.setDrawRange(0,L3[4]);nerve.setDrawRange(0,lw<-5.95?bareEnd:Infinity);Q.crests.setDrawRange(...(lw<-6.95?Q.crestNear[0]:lw<-6.6?Q.crestNear[1]:[0,Infinity]));if(rest){const f=Q.recFar;let k=f.length;if(lw<-7.0){k=0;while(k<f.length&&f[k]<(4.9+3.5*sm((-7.15-lw)/.5))*w)k++;}rest.geometry.instanceCount=k;}}
 fx.gain(1.30-.15*near,1.10+.35*near,.7+.1*near).fog(4.2+6*near,.06*(1-near));
 const c=SETS.mu_gap.now>=0?SETS.mu_gap.now:t%CYC,a=sm(c/6.8),g=1-a;uBagAt.value.set(...B.way(g));uFire.value.set(sm((c-8.2)/1.0)+sm((c-9.1)/1.7)+sm((c-12.4)/2.6),Math.max(0,c-9.7),sm((c-11.6)/.6)*(1-sm((c-16.0)/.8)),t);
 }});
 function clampK(x){return x<0?0:x>1?1:x;}
};
SETS.mu_skin=inSlices(function*(K){const g=SETS.mu_skin.bits(K);if(late())yield;let r;if(late())yield;do r=g.next();while(!r.done);if(late())yield;return r.value;});
SETS.mu_skin.world={unit:1e-6,at:MU.skin.at,q:MU.skin.q,lw:[-4.5,-4.62,-12,-12.1]};
SETS.mu_skin.prep=ms=>FLESH.file('mu_skin').prep()&&!!FLESH.tile(ms||8)&&!!FLESH.fur(ms||8)&&!!FLESH.store(true,ms||8);
SETS.mu_skin.bits=function*(K){
 const{THREE}=K,F=FLESH.file('mu_skin'),M=F.meta,sm=FLESH.smooth,val=v=>({value:v}),f=v=>v.toFixed(5),[wx,wz,hx,hz]=M.win,ROUND=M.round,open=lw=>sm((-4.78-lw)/.37),BACK=z=>`(${z} * ${z} * ${f(.5/ROUND)})`;
 const set=yield*FLESH.cell.bits(K,'mu_skin',{geo:F.geo('cell'),sar:M.sar,arm:true,torn:'vec3(0.470, 0.088, 0.080), vec3(0.610, 0.330, 0.250)',beat:()=>[1,1],mood:MU.cave,open,bare:`step(abs(vRest.y - 0.60), 0.52) * step(abs(vRest.x - (f - 0.5) * ${f(M.sar)}), ${f(M.sar*.75)})`,lie:`if (aKind.x > 4.5 && aKind.x < 5.5) { float z8 = p.z; p.xz = vec2(${f(wx)}, ${f(wz)}) + (p.xz - vec2(${f(wx)}, ${f(wz)})) * uOpen; p.y += ${BACK('p.z')} - ${BACK('z8')} + 0.3 * (1.0 - uOpen); if (uOpen < 0.02) on = 0.0; } `}),L=set.level,own=set.update,cells=L.g.children[0];cells.renderOrder=2;const uPress=cells.material.uniforms.uPress;yield;
 const rnd=(()=>{let s=9;return()=>(s=(s*16807)%2147483647)/2147483647;})(),jit=a=>(rnd()-.5)*2*a,uOpen=val(0),uHole=val(1),uDeep9=val(0),uCord=val(0),uGrow=val(0),uFore={value:new THREE.Vector2(0,1)};
 {const n=140,P=[wx,0,wz],I=[],edge=a=>1+.07*Math.sin(a*5+1.3)+.05*Math.sin(a*11+.4)+.025*Math.sin(a*23+2);for(let i=0;i<n;i++){const a=i/n*2*Math.PI,e=edge(a)*1.012;P.push(wx+hx*e*Math.cos(a),0,wz+hz*e*Math.sin(a));I.push(0,1+(i+1)%n,1+i);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',g.attributes.position);g.setIndex(I);
 const m=FX.solid(set,{geo:g,flat:true,side:THREE.DoubleSide,rough:.9,uniforms:{uOpen,uHole,uPress,uDeep9},head:FLESH.LOW+'uniform float uOpen, uHole, uDeep9;',last:FLESH.LOWED+'vOn *= 1.0 - uDeep9;',move:`p.xz = vec2(${f(wx)}, ${f(wz)}) + (p.xz - vec2(${f(wx)}, ${f(wz)})) * uOpen * mix(0.80, 1.0, uHole); p.y = ${BACK('p.z')} - 0.20 * (1.0 - uHole); n = vec3(0.0, -1.0, 0.0); if (uOpen < 0.02) on = 0.0;`,body:'m.col = vec3(0.060, 0.022, 0.028); m.coat = 0.0; m.open = 0.35; m.sun = 0.15;'});m.vertexShader=m.vertexShader.replace(/}\s*$/,'if (uHole > 0.5) gl_Position.z = gl_Position.w * 0.99999; }');m.depthFunc=THREE.AlwaysDepth;const m0=m.clone();m0.uniforms=Object.assign({},m.uniforms,{uHole:val(0)});if(set.mats)set.mats.push(m0);set.holes=[[m0,-6],[m,1]].map(([q,r])=>{const e=new THREE.Mesh(g,q);e.frustumCulled=false;e.renderOrder=r;L.g.add(e);return e;});}yield;
 const hump=(d,w)=>(Math.abs(d)<w?Math.cos(Math.PI*d/2/w)**2:0),Y=x=>-.205*hump(x-1.42,.70)-.180*hump(x+1.24,.62)+.0022*Math.sin(x*41)*sm(Math.abs(x)/.1)+.010*Math.sin(x*5.3)*sm((Math.abs(x)-.3)/.4),slope=x=>(Y(x+.003)-Y(x-.003))/.006,rim=(x,z)=>Math.hypot(x/hx,(z-wz)/hz),face=(x,z)=>{const r=rim(x,z);return Y(x)*(1-sm((r-.72)/.22))+z*z*.5/ROUND+.010*Math.sin(x*7+z*9)*Math.sin(z*6)*sm(-z/.4)+.12*sm((r-.985)/.08);};
 const X=[],END=hx*1.0;for(let x=-END;x<=END;x+=Math.abs(x)<.34? .010:.030)X.push(x);{const near=[];for(let x=-.0066;x<=.00661;x+=.0004)near.push(x);const i=X.findIndex(x=>x>-.0066);let j=i;while(X[j]<.0066)j++;X.splice(i,j-i,...near);}const under=x=>.14*sm((Math.abs(x)-2.42)/.22);
 const P=[],N=[],A=[],Z=[],I=[],vert=(x,y,z,a,b,c,s,d,k,o,g=0,h=0)=>{P.push(x,y,z);N.push(a,b,c);A.push(s,d,k,o);Z.push(g,h);return P.length/3-1;};
 const BODY={z:.0018,y:-.00035},BAY={x:-.0006,r:.0052},bay=x=>{const u=x-BAY.x,b=Math.sqrt(Math.max(0,BAY.r*BAY.r-u*u));return{z:.0015-b,s:b?BAY.x+BAY.r*Math.asin(u/BAY.r)*(1+.0001):x,n:b?[-u/BAY.r,0,.35+b/BAY.r]:[0,0,1],o:b?1-.5*Math.sqrt(b/BAY.r):1};};
 const strip=(cols,make,turn)=>{let was=null;for(const x of X){const row=[];for(let j=0;j<cols;j++)row.push(make(x,j));if(was)for(let j=1;j<cols;j++){if(turn)I.push(was[j-1],row[j-1],was[j],was[j],row[j-1],row[j]);else I.push(was[j-1],was[j],row[j-1],row[j-1],was[j],row[j]);}was=row;}};
 strip(5,(x,j)=>{const y0=Y(x)+.0036+under(x),y1=.150,y=j===4?y1:y0+Math.min([0,.014,.035,.126][j],(y1-y0)*[0,.2,.45,.88][j]);return vert(x,y,-.004,0,0,1,x,y-y0,0,.85);},true);
 strip(2,(x,j)=>{const b=bay(x);return vert(x,Y(x)+under(x)-.0038+.0076*j,b.z,...b.n,b.s,j,1,b.o);},true);
 strip(3,(x,j)=>vert(x,Y(x)+under(x)-.0165-[0,.020,.040][j]-.004*Math.sin(x*23)*(j?1:0),-.0025,0,0,1,x,j/2,3,1),false);
 {const zs=[.0015,-.03,-.08,-.16,-.28,-.45,-.68,-.95,-1.25,-1.6,-2.0];strip(zs.length,(x,j)=>{const z=j?zs[j]:bay(x).z,e=.004;return vert(x,face(x,z)-.0038,z,slope(x),-1,z/ROUND,x,z,2,1);},false);}yield;
 const tube=(pts,r,n,k,o={})=>{let was=null,s=0;const ch=o.ch===undefined?rnd():o.ch;for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],d=[0,1,2].map(c=>b[c]-a[c]),l=Math.hypot(...d)||1,D=d.map(v=>v/l),up=Math.abs(D[2])>.9?[1,0,0]:[0,0,1],u=[D[1]*up[2]-D[2]*up[1],D[2]*up[0]-D[0]*up[2],D[0]*up[1]-D[1]*up[0]],m=Math.hypot(...u),U=u.map(v=>v/m),V=[U[1]*D[2]-U[2]*D[1],U[2]*D[0]-U[0]*D[2],U[0]*D[1]-U[1]*D[0]];if(i)s+=Math.hypot(...[0,1,2].map(c=>pts[i][c]-pts[i-1][c]));
 const R=(o.thick?o.thick(i,s):r)*(o.ends!==0&&(i===0||i===pts.length-1)? .25:1),row=[];for(let j=0;j<n;j++){const g=j/n*2*Math.PI,c=Math.cos(g),q=Math.sin(g),w=[0,1,2].map(h=>U[h]*c+V[h]*q);row.push(vert(pts[i][0]+w[0]*R,pts[i][1]+w[1]*R,pts[i][2]+w[2]*R,...w,s,R,k,o.open||1,j/n,ch));}if(was)for(let j=0;j<n;j++){const h=(j+1)%n;I.push(was[j],was[h],row[j],row[j],was[h],row[h]);}was=row;}};
 const way=(Q,step)=>{const c=new THREE.CatmullRomCurve3(Q.map(q=>new THREE.Vector3(...q)),false,'centripetal'),n=Math.max(3,Math.ceil(c.getLength()/step));return c.getSpacedPoints(n).map(p=>[p.x,p.y,p.z]);};
 const lump=(x,y,z,r,k,ch=rnd(),sq=[1,1,1],fine=0)=>{const b=lump[fine]||(lump[fine]=new THREE.IcosahedronGeometry(1,fine?7:2)),q=b.attributes.position,o=P.length/3;for(let i=0;i<q.count;i++){const v=[q.getX(i),q.getY(i),q.getZ(i)],w=1+.16*Math.sin(v[0]*4+ch*20)*Math.sin(v[1]*5+ch*9)+.10*Math.sin(v[2]*8+ch*30);vert(x+v[0]*r*w*sq[0],y+v[1]*r*w*sq[1],z+v[2]*r*w*sq[2],...v,0,r,k,1,.5+.5*v[2],ch);}for(let i=0;i<q.count;i+=3)I.push(o+i,o+i+1,o+i+2);};
 const SITS=[[0,1],[-.206,1],[.262,1],[-.335,-1],[.405,-1],[.62,1],[-.56,1]];
 for(const[x,e]of SITS){const z=x?jit(.002):.0075,y=Y(x),z0=x? .001:BODY.z;tube(way([[x+e*.0012,y+.0072,z0+.0008],[x+e*.0040,y+.0092,(z0+z)/2+.0005],[x+e*.0100,y+.0112,z],[x+e*.022,y+.0128,z+.001],[x+e*.060,Y(x+e*.06)+.0135+(x?jit(.003):.001),z],[x+e*.100,Y(x+e*.1)+.0155,z],[x+e*.116,Y(x+e*.116)+.0175,z]],x? .00115:.00046),.002,x?6:12,4,{thick:(i,s)=>(i?1:3.2)*(.00165+.00070*Math.sin(s/.0046*3.1416)**2+(s>.108? .0008:0)),ch:x?rnd():.5});}yield;
 const ACT=[[[.012,.150,.003],[.045,.098,.006],[.085,.040,.0075],[.118,.0245,.0078],[.17,.021,.007],[.27,.024,.004],[.40,.022,.001]],[[-.42,.030,-.001],[-.30,.024,.001],[-.18,.030,.001],[-.10,.046,.002],[-.045,.090,.002],[-.02,.150,.001]],[[-.62,.024,-.001],[-.46,.042,.001],[-.33,.040,.002],[-.22,.052,.001],[-.12,.100,.001],[-.05,.150,0]],[[.05,.150,0],[.13,.105,.002],[.24,.058,.002],[.36,.044,.001],[.55,.026,.001],[.8,.010,-.001]],[[.40,.110,-.001],[.52,.070,.001],[.70,.030,.002],[.85,-.01,.001]]];
 for(const q of ACT)tube(way(q,.010),.0035,7,5,{ends:0,ch:q===ACT[0]? .5:rnd()});yield;
 const DES=[[[-.004,.152,.008],[-.030,.128,.011],[-.066,.098,.012],[-.084,.078,.012],[-.082,.046,.011],[-.075,.030,.010]],[[-.02,.152,.002],[-.09,.125,.004],[-.17,.095,.005],[-.26,.080,.004],[-.40,.090,.003],[-.60,.078,.002],[-.9,.02,0]],[[.03,.152,.001],[.12,.128,.003],[.22,.112,.003],[.36,.088,.004],[.50,.098,.003],[.75,.07,0]],[[.02,.152,.012],[.07,.122,.013],[.16,.084,.010],[.215,.050,.008],[.222,.030,.007]]];
 for(const q of DES)tube(way(q,.012),.005,7,6,{ends:q[q.length-1][1]<.04&&Math.abs(q[q.length-1][0])<.3?1:0});
 for(const[x,y,z]of[[-.075,.032,.010],[.222,.032,.007]])for(const[dx,dy]of[[-.022,-.017],[-.006,-.020],[.012,-.018],[.024,-.013]])tube(way([[x+dx*.15,y+.010,z+.003],[x+dx*.5,y+dy*.30,z+.004],[x+dx,Y(x+dx)+.0085,z-.002]],.004),.0013,5,7);yield;
 for(const[x,e]of SITS){const q=x?0:1,y=Y(x),z=q? .008:.003;tube(way([[x-e*.0012,y+.0058,q?BODY.z:.001],[x-e*.0050,y+.0090,z-.002],[x-e*.0100,y+.0122,z],[x-e*.0140,y+.0150,z]],q? .0006:.0012),.0010,q?16:5,4,{ends:0,thick:(i,s)=>.00095+.00018*Math.sin(s/.0024*3.1416)});lump(x-e*.0140,y+.0150,z,.0030,11,.2,undefined,q);lump(x-e*.0184,y+.0186,z+.0006,.0028,11,.7,undefined,q);if(q||rnd()<.5){lump(x-e*.0236,y+.0230,z+.001,.0044,12,.3,undefined,q);lump(x-e*.0298,y+.0288,z+.002,.0044,12,.8,undefined,q);}}yield;
 const arm=(a,b,bow,balls,ch)=>{const m=[0,1,2].map(c=>(a[c]+b[c])/2+bow[c]),q=way([a,m,b],.0022);tube(q,.0017,6,8,{ch});balls.forEach(([t,r])=>{const p=q[Math.round(t*(q.length-1))];lump(p[0],p[1],p[2],r,8,ch);});};
 const cross=(foot,mid,spin,z,ch,fine)=>{const d=Math.atan2(mid[1]-foot[1],mid[0]-foot[0]),out=g=>[mid[0]+Math.cos(d+g)*.036,mid[1]+Math.sin(d+g)*.036,z+jit(.006)],bow=s=>[jit(s),jit(s),0];const a=[foot[0],foot[1],z],c=[mid[0],mid[1],z];tube(way([a,[(a[0]+c[0])/2+.006,(a[1]+c[1])/2+.004,z],c],.0026),.0021,6,8,{ch,thick:(i,s)=>.0019+.0004*Math.sin(s*900)});for(const[x,y]of[[0,0],[.0052,-.0014],[-.0040,-.0046],[.0060,-.0066],[.0006,-.0088]])lump(foot[0]+x,foot[1]+y,z+jit(.001),.0026,8,ch,undefined,fine?1:0);lump(...c,.0032,8,ch);for(const g of[spin,spin-1.35,spin+1.25])arm(c,out(g),bow(.004),fine?[[1,.0030],[.55,.0024]]:[[1,.0030]],ch);};
 cross([.0035,Y(.004)-.0225],[.0300,-.0980],.35,.0070,.5,true);
 for(const[a,b,c]of[[[-.0010,-.0158,.0027],[.0006,-.0196,.0054],[.0020,-.0212,.0072]],[[.0002,-.0150,.0034],[.0030,-.0186,.0062],[.0056,-.0228,.0074]],[[-.0016,-.0146,.0025],[-.0024,-.0200,.0048],[-.0014,-.0256,.0066]]])tube(way([a,b,c],.0005),.00036,6,13,{ch:.5,thick:(i,s)=>.00030+.00016*Math.sin(s/.0011*3.1416)**2});
 for(const[x,y,g]of[[-.206,-.090,.1],[.262,-.095,.6],[-.335,-.080,-.4],[.405,-.088,.3],[.62,-.10,0],[-.56,-.10,.5]])cross([x+.003,Y(x)-.0225],[x+jit(.05),Y(x)+y,0],g,jit(.003),rnd(),false);yield;
 for(let i=0;i<240;i++){const x=jit(.62),y=-.020-.066*rnd(),a=jit(1.2),l=.05+.09*rnd(),z=-.004-.10*rnd()**1.5,b=jit(.018);tube(way([[x-Math.cos(a)*l/2,Y(x)+Math.max(-.095,y-Math.sin(a)*l*.35),z],[x+b*.5,Y(x)+y+b,z+jit(.01)],[x+Math.cos(a)*l/2,Y(x)+Math.max(-.095,Math.min(-.013,y+Math.sin(a)*l*.35)),z+jit(.02)]],.018),.0009+.0007*rnd(),4,9);if(i%40===39)yield;}
 for(let i=0;i<30;i++){const near=i<9,a=near?jit(.10):i%5===4?(rnd()<.5?-1:1)*(.55+.5*rnd()):jit(.34),r=.0125+.0135*rnd()**1.3,l=Math.min(hx*1.0,(1.0+1.9*rnd())*(near?1.25:1)),x0=jit(hx*.8),y0=near?-.142-.016*i-.01*rnd():-.17-.62*rnd()**1.4,z0=near?-.03-.10*rnd():-.05-.55*rnd()**1.2,p=rnd()*6.3,w=(.012+.022*rnd())*(Math.abs(a)>.5?2.6:1),q=[],e0=Math.max(-hx*.985,x0-l),e1=Math.min(hx*.985,x0+l),n=Math.ceil((e1-e0)/.075);
 for(let k=0;k<=n;k++){const x=e0+(e1-e0)*k/n,u=x-x0,out=Math.min(0,.9*Y(x))-.128-r,y=y0+.9*Math.min(0,Y(x))*Math.exp(-3*(-.14-y0))+Math.tan(a)*u*(Math.abs(a)>.5? .75:1)+w*Math.sin(x*2.6+p)+.006*Math.sin(x*9+p);q.push([x,out-Math.log(1+Math.exp((out-y)/.03))*.03,z0-.10*Math.abs(a)*Math.abs(u)+.03*Math.sin(x*2.1+2*p)]);}
 tube(q,r,8,near?10:10.2,{ch:(i*.382)%1,thick:k=>r*(.05+.95*sm(Math.min(q[k][0]-e0,e1-q[k][0])/.40))});if(i%10===9)yield;}yield;
 const g=new THREE.BufferGeometry(),nv=P.length/3;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));yield;g.setAttribute('normal',new THREE.BufferAttribute(Int8Array.from(N,v=>Math.max(-127,Math.min(127,v*127))),3,true));g.setAttribute('aA',new THREE.BufferAttribute(new Float32Array(A),4));g.setAttribute('aZ',new THREE.BufferAttribute(new Float32Array(Z),2));g.setIndex(new THREE.BufferAttribute(nv>65535?new Uint32Array(I):new Uint16Array(I),1));yield;
 const INK=FLESH.INK,m=FX.solid(set,{geo:g,flat:true,side:THREE.DoubleSide,rough:.5,wrap:.25,last:FLESH.LOWED,uniforms:{uTile:val(FLESH.tile()),uCord,uPress,uFore},head:`#ifdef attribute
attribute vec4 aA; attribute vec2 aZ;
#endif
${FLESH.LOW}uniform float uCord; uniform highp vec2 uFore; varying vec4 vA; varying vec2 vZ; varying highp vec3 vM;`,fhead:'uniform sampler2D uTile;',move:'if (aA.z < 0.5 && aA.y > 0.03 && aA.y < 0.136) p.z += 0.0060 * uFore.x; vA = aA; vZ = aZ; vM = p; if (aA.z > 9.5 && aA.z < 10.5) { float c9 = clamp(aA.z > 10.1 ? uCord - 1.0 : uCord, 0.0, 1.0); p -= n * aA.y * (1.0 - c9); if (c9 < 0.02) on = 0.0; }',body:`
float k = vA.z, s = vA.x, d = vA.y, px = length(fwidth(vM)) * 0.6, round9 = vZ.x * 6.2832, chance = vZ.y; vec4 t = texture2D(uTile, vM.xy * 3.1), t2 = texture2D(uTile, vM.xy * 14.0); m.open = vA.w; m.sun = vA.w; m.coat = 0.08;
if (k < 0.5) {

float near9 = 1.0 - smoothstep(0.00008, 0.00030, px); vec4 t3 = texture2D(uTile, vM.xy * vec2(9.0, 27.0)), t5 = texture2D(uTile, vec2(0.79 * vM.x - 0.61 * vM.y, 0.61 * vM.x + 0.79 * vM.y) * 61.0), t6 = texture2D(uTile, vec2(0.37 * vM.x + 0.93 * vM.y, 0.37 * vM.y - 0.93 * vM.x) * 173.0); float g9 = mix(0.74 + 0.36 * t2.b + 0.26 * (t3.a - 0.4), 0.93 + 0.20 * (t5.a - 0.5) + 0.18 * (t6.a - 0.5), near9); vec3 c = mix(vec3(0.150, 0.075, 0.100), vec3(0.250, 0.130, 0.140), smoothstep(0.02, 0.10, d + 0.03 * (mix(t2.a, 0.5, near9) - 0.5))) * g9;

float y9 = vM.y + 0.030 * (t2.b - 0.5) + 0.016 * (t3.a - 0.5), k8 = smoothstep(0.056, 0.116, y9), x9 = abs(vM.x + 0.021 + 0.010 * (t3.b - 0.5) * (1.0 - k8)) + 0.022 * (t3.a - 0.5) * (1.0 - 0.7 * k8), band9 = k8 * (1.0 - smoothstep(mix(0.002, 0.012, k8), mix(0.036, 0.031, k8), x9)) * uFore.x * (1.0 - uFore.y);
c *= mix(vec3(1.0), vec3(0.29, 0.09, 0.17) * mix(0.45, 1.25, smoothstep(-0.036, 0.036, vM.x)), band9);
m.col = c * mix(1.0, 0.62, smoothstep(0.014, 0.0, d)) * (1.0 + 0.035 * (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5));
m.rough = 0.72; m.n = normalize(m.n + vec3(t2.a - 0.5, t2.b - 0.5, 0.0) * 0.25 * (1.0 - near9));
} else if (k < 1.5) {
float see = 1.0 - smoothstep(0.0009, 0.0024, px), near9 = 1.0 - smoothstep(0.00012, 0.00034, px), e = abs(d - 0.5) * 2.0, up9 = step(0.5, d), i9 = s / 0.00092 + 0.5 * up9, id9 = floor(i9), r9 = fract(sin(id9 * 12.9 + up9 * 4.1) * 437.5), q9 = 0.0; vec2 h2 = vec2(fract(i9) - 0.5, (e * 0.0038 - 0.00318 + 0.00028 * (r9 - 0.5)) / 0.00092) * 2.05; float hd = dot(h2, h2), h9 = near9 * (1.0 - smoothstep(0.80, 1.0, hd)); float tail = 0.5 + 0.5 * cos(6.2832 * (2.0 * i9) + 2.2 * sin(e * 7.0 + r9 * 6.0) * (1.0 - e)); vec3 far9 = vec3(0.560, 0.330, 0.240), edge = mix(vec3(0.660, 0.520, 0.400) * (1.0 - 0.28 * near9 * tail), mix(vec3(0.440, 0.168, 0.138), mix(vec3(0.140, 0.040, 0.040), vec3(0.610, 0.265, 0.200) * (0.80 + 0.40 * r9), h9), near9), smoothstep(0.58, 0.74, e)); m.col = mix(far9, edge, see); m.rough = 0.5; if (h9 > 0.01) m.n = normalize(m.n + h9 * vec3(h2.x, (d - 0.5) > 0.0 ? h2.y : -h2.y, 0.0) * 1.1);
} else if (k < 2.5) {
vec4 b = texture2D(uTile, vec2(s, d) * 2.3), b2 = texture2D(uTile, vec2(s, d) * 9.0), b3 = texture2D(uTile, vec2(s, d) * 41.0); m.col = mix(vec3(0.330, 0.150, 0.130), vec3(0.470, 0.255, 0.205), b.a) * (0.78 + 0.28 * b2.b + 0.14 * b3.a); m.n = normalize(m.n + vec3(b2.a - 0.5, 0.0, b2.b - 0.5) * 0.35); m.coat = 0.22; m.rough = 0.40; m.thin = 0.4;
} else if (k < 3.5) {
vec4 t3 = texture2D(uTile, vM.xy * vec2(21.0, 60.0)); float in9 = smoothstep(0.0, 0.22, d) * (1.0 - smoothstep(0.70, 1.0, d + 0.4 * (t2.a - 0.5))); m.col = mix(vec3(0.085, 0.060, 0.060), mix(vec3(0.270, 0.205, 0.140), vec3(0.470, 0.375, 0.240), t3.a), in9 * (0.55 + 0.45 * t2.b)); m.rough = 0.8;
} else if (k < 4.5) { float b9 = 0.5 - 0.5 * cos(6.2832 * s / 0.0046); m.col = mix(vec3(0.115, 0.270, 0.470), vec3(0.250, 0.470, 0.690), b9) * (0.86 + 0.24 * t2.a); m.rough = 0.40; m.thin = 0.25; }
else if (k < 5.5) {
float w9 = 1.0 - smoothstep(0.0012, 0.0032, px), g9 = cos(round9 - 6.2832 * s / 0.072 * 1.0), b9 = cos(6.2832 * s / 0.0055 + 2.0 * step(0.0, g9)); m.col = mix(vec3(0.560, 0.240, 0.190), vec3(0.620, 0.270, 0.205) * (0.80 + 0.22 * abs(g9) + 0.14 * b9), w9); m.n = normalize(m.n * (1.0 + 0.0 * w9) + vec3(0.30 * w9 * sin(6.2832 * s / 0.0055 + 2.0 * step(0.0, g9)), 0.0, 0.0)); m.rough = 0.42; m.thin = 0.25;
} else if (k < 6.5) { float w9 = 0.5 + 0.5 * cos(4.0 * round9 - 6.2832 * s / 0.045); m.col = vec3(0.330, 0.300, 0.560) * (0.76 + 0.30 * w9); m.rough = 0.42; m.thin = 0.3; }
else if (k < 7.5) { m.col = vec3(0.420, 0.380, 0.620); m.rough = 0.4; m.thin = 0.4; }
else if (k < 8.5) { vec4 t4 = texture2D(uTile, vM.xy * 61.0 + vM.z * 37.0); float n9 = 1.0 - smoothstep(0.0002, 0.0007, px); m.col = mix(vec3(0.640, 0.420, 0.110), vec3(0.760, 0.560, 0.210), chance) * (0.84 + 0.26 * t2.a) * mix(1.0, 0.70 + 0.56 * t4.a, n9); m.n = normalize(m.n + n9 * 0.9 * vec3(t4.b - 0.5, t4.a - 0.5, t4.b - t4.a)); m.rough = 0.55; m.coat = 0.02; m.thin = 0.35; }
else if (k < 9.5) { m.col = mix(vec3(0.340, 0.250, 0.150), vec3(0.500, 0.390, 0.250), chance) * (1.0 - 0.55 * smoothstep(-0.02, -0.12, vM.z)); m.rough = 0.6; m.thin = 0.5; }
else if (k < 10.5) {
float b9 = fract(s / 0.067 + chance), a9 = clamp(px / 0.067, 0.10, 0.5), band = smoothstep(0.26 - a9, 0.26 + a9, abs(b9 - 0.5)), see = 1.0 - smoothstep(0.008, 0.022, px), l9 = 0.5 + 0.5 * cos(round9 * 5.0 + 4.0 * t.a + s * 9.0), deep9 = exp(3.2 * min(vM.z + 0.06, 0.0)) * (1.0 - 0.55 * smoothstep(-0.30, -0.80, vM.y)); t2 = texture2D(uTile, vec2(s * 2.3 + chance, vZ.x + 3.0 * chance)); m.col = vec3(0.760, 0.500, 0.315) * mix(0.80, 1.10, chance) * (1.0 - see * (0.17 * band)) * (0.93 + 0.08 * l9) * (0.80 + 0.36 * t2.b) * deep9; m.emi += vBk * (1.0 - deep9); m.n = normalize(m.n + vec3(see * 0.16 * sin(6.2832 * b9), 0.0, 0.0)); m.rough = 0.62; m.coat = 0.03; m.thin = 0.3; m.open *= deep9; m.sun *= deep9;
} else if (k > 12.5) { m.col = vec3(0.820, 0.700, 0.420); m.rough = 0.5; m.coat = 0.0; m.thin = 0.4; } else if (k < 11.5) { m.col = vec3(0.110, 0.420, 0.440) * (0.80 + 0.4 * t2.a); m.rough = 0.4; }
else { m.col = vec3(0.130, 0.430, 0.290) * (0.80 + 0.4 * t2.a); m.rough = 0.4; }
`});
 const near=new THREE.Mesh(g,m);near.frustumCulled=false;near.renderOrder=2;L.g.add(near);yield;
 const spots=[[],[],[]];SITS.forEach(([x,e])=>spots[0].push([x,Y(x)+BODY.y,x? .001:BODY.z,e>0?0:Math.PI,slope(x),0]));
 {const far=(x,z,r)=>spots.every(L=>L.every(q=>Math.hypot(q[0]-x,q[2]-z)>r));for(let i=0;i<2600;i++){const z=-.018-1.7*rnd()**1.4,x=jit(hx*.98),band=Math.min(1,Math.abs(((x/M.sar+.5)%1+1)%1-.5)*M.sar/.34),a=z>-.34&&Math.abs(x)<.62?1:2;if(rnd()<.74*band||!far(x,z,a===1? .042:.060)||spots[a].length>=[0,46,330][a])continue;spots[a].push([x,face(x,z)+BODY.y,z,(rnd()<.5?0:Math.PI)+jit(.5),slope(x),z/ROUND]);}}yield;
 const TINT={A:[.800,.500,.135],B:[.830,.310,.100],a:[.500,.235,.420],b:[.400,.260,.560],g:[.470,.330,.640],d:[.560,.300,.520],n:[.660,.470,.420],D:[.170,.390,.620],V:[.105,.420,.430]},tints=Object.keys(M.centre).map(c=>new THREE.Vector3(...TINT[c]));
 ['body','body1','body2'].forEach((k,i)=>{const b=F.geo(k),q=new THREE.InstancedBufferGeometry();for(const a in b.attributes)q.setAttribute(a,b.attributes[a]);q.setIndex(b.index);q.userData=b.userData;const n=spots[i].length,p4=new Float32Array(4*n),w3=new Float32Array(3*n);spots[i].forEach((s,j)=>{p4.set(s.slice(0,4),4*j);w3.set([s[4],s[5],rnd()],3*j);});q.setAttribute('iP',new THREE.InstancedBufferAttribute(p4,4));q.setAttribute('iW',new THREE.InstancedBufferAttribute(w3,3));q.instanceCount=n;q.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);
 const mb=FX.solid(set,{geo:q,flat:true,rough:.44,wrap:.22,thin:.3,last:FLESH.LOWED,uniforms:{uTint:val(tints),uPress,uGrow},head:`#ifdef attribute
attribute vec4 aKind, iP; attribute vec3 iW;
#endif
${FLESH.LOW}uniform vec3 uTint[9]; uniform float uGrow; varying vec3 vTint, vAt; varying vec2 vSky;`,move:`vAt = p; vTint = uTint[int(aKind.x + 0.5)]; vSky = vec2(aKind.y / 255.0, iW.z); { float c9 = cos(iP.w), s9 = sin(iP.w); vec3 o9 = normalize(vec3(iW.x, -1.0, iW.y)), a9 = normalize(vec3(1.0, iW.x, 0.0)), b9 = cross(a9, o9); mat3 m9 = mat3(a9 * c9 + b9 * s9, o9, b9 * c9 - a9 * s9); p = iP.xyz + m9 * p * 0.001 * uGrow; n = normalize(m9 * n); }`,body:'float n9 = 1.0 - smoothstep(0.06, 0.24, length(fwidth(vAt))); vec3 q1 = vec3(dot(vAt, vec3(0.80, 0.36, -0.48)), dot(vAt, vec3(-0.60, 0.48, -0.64)), dot(vAt, vec3(0.0, 0.80, 0.60))) * 6.1, q2 = vAt.yzx * 8.3 + 1.3 * sin(q1.zxy * 0.31), s1 = sin(q1), c1 = cos(q1), s2 = sin(q2); float a9 = 0.5 + 0.28 * (s1.x * s1.y + s1.y * s1.z + s1.z * s1.x) * 0.66 + 0.16 * s2.x * s2.y * s2.z; m.n = normalize(m.n + n9 * 0.34 * vec3(c1.x * (s1.y + s1.z), c1.y * (s1.x + s1.z), c1.z * (s1.x + s1.y))); m.col = vTint * (0.42 + 0.66 * vSky.x) * (0.90 + 0.20 * vSky.y) * mix(1.0, 0.66 + 0.68 * a9, n9); m.open = vSky.x; m.sun = 0.35 + 0.65 * vSky.x; m.coat = 0.10; m.rough = 0.44;'});
 const e=new THREE.Mesh(q,mb);e.frustumCulled=false;e.renderOrder=2;e.name=k;L.g.add(e);(set.bodies=set.bodies||[]).push(e);});yield;
 set.update=(S,t)=>{own(S,t);const lw=L.lw;if(!L.g.visible)return;uOpen.value=open(lw);uDeep9.value=sm((-5.80-lw)/.40);uCord.value=sm((-5.60-lw)/.40)+sm((-6.02-lw)/.36);uGrow.value=sm((-6.22-lw)/.20);uFore.value.set(sm((-5.90-lw)/.20),sm((-7.1-lw)/.5));for(const e of set.holes)e.visible=lw>-6.24;near.visible=lw<-5.0;for(const e of set.bodies)e.visible=lw<-6.25;};
 return set;
};
SETS.net_unit=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('net_unit');if(late())yield;const L=TRIP.level(set,SETS.net_unit.world);if(late())yield;const D=NETDATA.unit;if(late())yield;const U=NETKIT.uni();if(late())yield;const rnd=NETKIT.dice(41);if(late())yield;const n=D.at.length;if(late())yield;const pos=new Float32Array(3*n);if(late())yield;const mm=p=>p.map(v=>v/1000);if(late())yield;
 const P=D.at.map(mm);if(late())yield;const root=mm(D.root);if(late())yield;const add=(a,b,k)=>a.map((v,i)=>v+b[i]*k);if(late())yield;yield*inTurn(P,function*(p,i){pos.set(p,3*i)});
 const line=([c,x,y,z,...d])=>{const Q=[[x,y,z]];for(let i=0;i<d.length;i+=3){const q=Q[Q.length-1];Q.push([q[0]+d[i],q[1]+d[i+1],q[2]+d[i+2]]);}return[c,Q.map(mm)];};if(late())yield;const tree=D.tree.map(line);if(late())yield;const flank=D.flank.map(line);if(late())yield;const wide=c=>.0066*Math.pow(c,.40);if(late())yield;
 const uFall={value:new THREE.Vector3(...MU.fall)};if(late())yield;const uAxis={value:new THREE.Vector3(...MU.axis)};if(late())yield;const uPull={value:new THREE.Vector3(1,1,0)};if(late())yield;const uStay={value:new THREE.Vector2(1,.05)};if(late())yield;const more={uFall,uAxis,uPull,uStay};if(late())yield;
 const HEAD='uniform vec3 uFall, uAxis, uPull; uniform vec2 uStay; vec3 nuPull(vec3 p) { vec3 d = p - uFall; float a = dot(d, uAxis); return uFall + (d - uAxis * a) * uPull.y + uAxis * (a * uPull.x); }';if(late())yield;
 const SILK={sub:3,sheen:.45,base:.42,lit:.6,head:HEAD,move:'A = nuPull(A); B = nuPull(B); light = min(1.0, light + 0.55 * uPull.z);',last:'D = P + V * (uStay.y * sc);'};if(late())yield;
 const way=new Map();if(late())yield;const key=p=>p.map(v=>Math.round(v*1000)).join();if(late())yield;const long=Q=>Q.reduce((s,q,i)=>(i?s+Math.hypot(q[0]-Q[i-1][0],q[1]-Q[i-1][1],q[2]-Q[i-1][2]):0),0);if(late())yield;const ends=[];if(late())yield;way.set(key(root),0);if(late())yield;let far=1;if(late())yield;
 {const open=tree.concat(flank.slice(0,1));if(late())yield;for(let go=0;go<60&&open.some(q=>q);go++){if(late())yield;yield*inTurn(open,function*(q,i){if(!q||!way.has(key(q[1][0])))return;const e=way.get(key(q[1][0]))+long(q[1]);far=Math.max(far,e);way.set(key(q[1][q[1].length-1]),e);open[i]=null;});}}if(late())yield;
 const when=q=>.02+.42*(way.get(key(q))===undefined?far*.5:way.get(key(q)))/far;if(late())yield;const GOLD=['#ffc67c','#f7b066','#ffd9a0'];if(late())yield;const all=tree.concat(flank);if(late())yield;const pads=[];if(late())yield;
 for(const[c,Q]of all){if(late())yield;const e=Q[Q.length-1],b=Q[Q.length-2];if(c>1)continue;const up=flank.some(q=>q[1]===Q),d=[e[0]-b[0],0,e[2]-b[2]],l=Math.hypot(d[0],d[2])||1,t=up?MU.axis:[-d[2]/l,0,d[0]/l];pads.push([add(e,t,-.019),e,add(e,t,.019),when(e),up]);ends.push(e);}if(late())yield;
 const th=NETKIT.silk(set,all.reduce((s,q)=>s+q[1].length-1,0)+4*pads.length,U,Object.assign({uniforms:more,order:45},SILK));if(late())yield;let at=0;if(late())yield;
 yield*inTurn(all,function*([c,Q],i){at=NETKIT.lay(th,at,{pts:Q,w:Q===flank[0][1]?[wide(c),wide(c)*.32]:c>1?wide(c):[wide(1)*1.15,wide(1)*.85],col:FX.lin(c>9?'#ffc67c':GOLD[i%3]),light:.42+.16*rnd(),when:when(Q[0]),seed:0});});
 for(const[a,b,c,w,up]of pads){if(late())yield;at=NETKIT.lay(th,at,{pts:[a,b,c],w:[.0060,.0060,.0100],col:FX.lin('#ff7a3c'),light:.5,when:w+.05,seed:0});at=NETKIT.lay(th,at,{pts:[add(a,up?MU.out:[0,1,0],.003),add(b,up?MU.out:[0,1,0],.004),add(c,up?MU.out:[0,1,0],.003)],w:[.0022,.0022,.0044],col:FX.lin('#fff1cc'),light:.8,when:w+.07,seed:0});}if(late())yield;
 const pe=NETKIT.pearls(set,n,U,{uniforms:more,head:HEAD,key:1,shine:.5,lit:.8,move:'P = nuPull(P); lit = min(1.0, lit + 0.6 * uPull.z); r *= uNetB.y * uStay.x * (1.0 + 0.22 * uPull.z);',last:'D += F * (1.7 * length(W[0].xyz));'});if(late())yield;{const w=P.map(p=>{let b=.4,d=.01;for(const e of ends){const q=(e[0]-p[0])**2+(e[2]-p[2])**2;if(q<d){d=q;b=when(e);}}return b;});if(late())yield;for(let i=0;i<n;i++){if(late())yield;NETKIT.pearl(pe,i,pos.subarray(3*i,3*i+3),.034,FX.lin('#ffcf8c'),.35,w[i]+.05);}}if(late())yield;
 const E9=D.near;if(late())yield;const _q=new THREE.Quaternion(...MU.q);if(late())yield;const _w=new THREE.Vector3();if(late())yield;const here=p=>{_w.set(p[0],p[1],p[2]).multiplyScalar(1e-3).applyQuaternion(_q);return[_w.x+MU.fall[0],_w.y+MU.fall[1],_w.z+MU.fall[2]];};if(late())yield;const U2=NETKIT.uni();if(late())yield;const TWIGS=[];if(late())yield;
 const oval=(a,b,n9,turn=0)=>Array.from({length:n9+1},(_,j)=>{const w=turn+6.2832*j/n9;return[a*Math.cos(w),b*Math.sin(w)];});if(late())yield;
 yield*inTurn(E9.ends,function*([c,m,R9],k){
 const nx=m,dot9=nx[0],ax=[1-nx[0]*dot9,-nx[1]*dot9,-nx[2]*dot9],al=Math.hypot(...ax),t=ax.map(v=>v/al),s=[nx[1]*t[2]-nx[2]*t[1],nx[2]*t[0]-nx[0]*t[2],nx[0]*t[1]-nx[1]*t[0]],slim=Math.min(1,R9/30),on=(a,b,h)=>{const g=b*slim/R9;return here([0,1,2].map(i=>c[i]+t[i]*a+s[i]*R9*Math.sin(g)+nx[i]*(R9*Math.cos(g)-R9+h)));},wob=()=>1+.22*(rnd()-.5),put=(Q,w,col,light,h,when)=>TWIGS.push({pts:Q.map(q=>on(q[0],q[1],h)),w:w*1e-3,col,light,when,seed:0});
 for(const[b,l]of[[-8.5,15],[0,21],[8.5,15]]){if(late8())yield;put([[-l,b*.8],[-l*.4,b*1.05],[l*.4,b*1.05],[l,b*.8]],[3.4,3.4,6.2],'#ff7a3c',.45,1.0,.50);}
 put(oval(17*wob(),11.5*wob(),12,.4),1.45,'#fff1cc',.8,2.6,.52);put(oval(8,6.5*wob(),9,1).map(q=>[q[0]-8,q[1]-2]),1.35,'#fff1cc',.8,2.9,.54);put(oval(7.5*wob(),6,9,2).map(q=>[q[0]+7,q[1]+2.5]),1.35,'#fff1cc',.8,2.9,.56);
 const w9=E9.ways[k],e=w9[w9.length-1],from=[e[0]-c[0],e[1]-c[1],e[2]-c[2]],fa=from[0]*t[0]+from[1]*t[1]+from[2]*t[2],fb=(from[0]*s[0]+from[1]*s[1]+from[2]*s[2])/slim;for(const[a,b]of[[-13,-9],[-15,5],[1,-1]]){if(late8())yield;put([[fa,fb],[(fa+a)/2-1,(fb*.6+b)/1.7],[a,b]],[2.0,1.4],'#ffe2a6',.7,3.2,.48);}put([[1,-1],[8,1],[16,-3]],1.4,'#fff1cc',.8,3.0,.56);
 for(const[a,b,w]of[[0,6,[.5e-3,3.0e-3]],[5,w9.length,[3.0e-3,2.1e-3]]]){if(late8())yield;TWIGS.push({pts:w9.slice(a,b).map(here),w,col:['#ffc67c','#ffd9a0','#f7b066','#ffd08a','#ffc27a'][k],light:.55,when:.04+.05*k,seed:0});}
 });
 const th2=NETKIT.silk(set,TWIGS.reduce((s,q)=>s+q.pts.length-1,0),U2,Object.assign({uniforms:more,order:45.5},SILK));if(late())yield;{let k=0;if(late())yield;for(const q of TWIGS){if(late())yield;k=NETKIT.lay(th2,k,q);}}if(late())yield;
 const near=P.slice(D.here).filter(p=>p[0]>D.mid[0]/1000).reduce((b,p)=>(b&&b[2]>p[2]?b:p),null);if(late())yield;const own=P.slice(0,D.here);if(late())yield;const edge=own.reduce((b,p)=>(p[0]>b[0]?p:b),own[0]);if(late())yield;const trunk=tree.reduce((b,q)=>(q[0]>b[0]||(q[0]===b[0]&&q[1].length>b[1].length)?q:b),tree[0])[1];if(late())yield;const SAID=[['one bundle',`${D.here} of its fibres lie here`,edge,.05],['one fibre',`one of ${n} it drives`,near,.05],['the nerve\'s branch','from the spinal cord',trunk[Math.floor(trunk.length/2)],.06]];if(late())yield;const mat=new THREE.Matrix4();if(late())yield;const _p=new THREE.Vector3();if(late())yield;const _f=uFall.value;if(late())yield;const _x=uAxis.value;if(late())yield;let m1=null;if(late())yield;
 const NIGH=[['end plate','where nerve meets fibre',here(E9.ends[2][0]),.020],['the nerve\'s branch','from the spinal cord',here(E9.hold),.008],['one fibre','pulls when it fires',here(E9.mid[1]),.012]];if(late())yield;const lead=FX.lin('#ffcf8c');if(late())yield;const plates={key:'unit',mode:undefined,n:3,all:3+n,a:0,dt:0,name:i=>(close?NIGH:SAID)[i][0],what:i=>(close?NIGH:SAID)[i][1],col:()=>lead,at(i,to){const S9=close?NIGH:SAID,q=i<3?S9[i][2]:close?here(E9.ends[(i-3)%5][0]):P[i-3];_p.set(q[0],q[1],q[2]).sub(_f);const a=_p.dot(_x),b=uPull.value;_p.addScaledVector(_x,-a).multiplyScalar(b.y).addScaledVector(_x,a*b.x).add(_f).applyMatrix4(m1);to[0]=_p.x;to[1]=_p.y;to[2]=_p.z;to[3]=(i<3?S9[i][3]:.03)*m1.size;}};if(late())yield;let close=false;if(late())yield;
 L.g.add(th,pe,th2);if(late())yield;FX.of(set).fog(4.5,.03);if(late())yield;
 return Object.assign(set,{
 params:{net_unit:0,net_node:0,net_link:0,net_sel:'',net_xr:0},U,pos,n,pe,th,facts:{fibres:n,here:D.here},nameOf:i=>'unit:'+i,
 shown:()=>!close,
 update(S,t,dt){const a=S.net_unit||0,lw=L.lw,sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};close=lw<-3.04;uStay.value.x=1-sm((-2.42-lw)/.30);pe.visible=uStay.value.x>.01;th.visible=lw>-3.66;plates.key=close?'unit.near':'unit';plates.mode=close?'near':undefined;plates.all=close?8:3+n;plates.lone=close;
 if(!L.put(S)||a<=0){L.g.visible=false;return;}FX.of(set).uMelt.value=a;const u=U.uNet.value,b=MU.beat(t,lw),w=Math.pow(10,lw+3.3)/8;u.x=S.net_node;u.y=S.net_link;U2.uNet.value.copy(u);uPull.value.set(b[0],b[1],MU.act(t));U.uNetB.value.x=Math.max(.30,Math.min(1.8,Math.pow(w,.62)));U.uNetB.value.y=Math.max(.50,Math.min(1.9,Math.pow(w,.55)));U2.uNetB.value.x=Math.max(1,Math.min(5,Math.pow(10,.8*(lw+3.1))));m1=NETKIT.say.from(L.g,mat);plates.a=a*S.net_link*(close?sm((-3.04-lw)/.08):w<3?sm((lw+3.02)/.10):0);plates.dt=Math.min(.1,dt||.016);NETKIT.say.show(plates);},
 });
});
SETS.net_unit.world={unit:1e-3,at:[0,0,0],q:[0,0,0,1],lw:[-1.9,-2.0,-4.1,-4.25]};
SETS.net_unit.prep=ms=>SETS.mu_cut.prep(ms);
SETS.net_small=inSlices(function*(K){return netSmallSet(K,SETS.net_small.with());});
SETS.net_small.with=()=>({TRIP,net:'arm',front:90,world:SETS.net_small.world,bands:[{x:[-1355,-1245],y:[-480,480],z:100,col:'#c3b8ff',a:.38,m:1},{x:[-45,45],y:[-480,480],z:100,col:'#7fe0b4',a:.34}],pull:(t,lw)=>1300*(1-MU.beat(t,lw)[0])});
SETS.net_small.bits=function*(K){return yield*netSmallSet.bits(K,SETS.net_small.with());};
SETS.net_small.world=Object.assign({},SETS.mu_rods.world,{lw:[-5.65,-5.72,-6.9,-7.0]});
SETS.net_end=inSlices(function*(K){return netSmallSet(K,SETS.net_end.with());});
SETS.net_end.bits=function*(K){return yield*netSmallSet.bits(K,SETS.net_end.with());};
SETS.net_end.with=()=>{const C=140,over=y=>(y>100?100+.35*(y-100):y);
 return{TRIP,name:'net_end',net:'ending',front:60,world:SETS.net_end.world,bend:(x,y,z)=>[x+40,y,z],fill:[.4,4],draw:p=>[p[0]<-60?-60+.5*(p[0]+60):p[0],over(p[1]),p[2]],eye:[[1,0,0],[0,.94,-.34]],
 bands:[{x:[-200,230],y:[0,over(C)],col:'#79dfb6',a:.30}]};};
SETS.net_end.world={unit:1e-9,at:MUE.at.map((v,i)=>v-57e-9*MU.out[i]),q:MUE.q,lw:[-5.88,-6.0,-7.45,-7.6]};
SETS.net_end.prep=ms=>SETS.mu_gap.prep(ms);
SETS.net_skin=inSlices(function*(K){return netSmallSet(K,SETS.net_skin.with());});
SETS.net_skin.bits=function*(K){return yield*netSmallSet.bits(K,SETS.net_skin.with());};
SETS.net_skin.with=()=>({TRIP,name:'net_skin',net:'skin',front:26,big:1.3,hold:[.24,.26],whole:true,rest:.75,fine:.33,all:true,eye:[[0,-1,0],[1,0,0]],world:SETS.net_skin.world});
SETS.net_skin.world={unit:1e-9,at:MU.skin.at,q:MU.skin.q,lw:[-6.1,-6.2,-7.85,-8.0]};
SETS.net_skin.prep=ms=>SETS.mu_skin.prep(ms);
yield;const WING_D = { sets: {"mu_arm":{"lw":[-0.26,-0.27,-2.62,-2.8]},"mu_cut":{"lw":[-1,-1.02,-3.86,-3.98]},"mu_fibre":{"lw":[-2.985,-2.995,-6.22,-6.23]},"mu_cell":{"lw":[-3.54,-3.6,-6.58,-6.78]},"mu_rods":{"lw":[-5.3,-5.5,-99,-100]},"mu_motor":{"lw":[-6.72,-6.74,-99,-100]},"mu_gap":{"lw":[-3.3,-3.5,-99,-100],"fork":"nerve"},"mu_skin":{"lw":[-4.7,-4.76,-99,-100],"fork":"skin"},"net_unit":{"lw":[-1.9,-2,-4.1,-4.25],"net":true},"net_small":{"lw":[-5.65,-5.72,-6.9,-7],"net":true},"net_end":{"lw":[-5.88,-6,-7.45,-7.6],"fork":"nerve","net":true},"net_skin":{"lw":[-6.1,-6.2,-7.85,-8],"fork":"skin","net":true}}, tracks: {"head_all":[0,[172,1.8,0,1]],"head_turns":[0,[156.5,0.1,0.86,0.86],[158.6,0.85,0.86,1],[159.55,0.5,1,1.25],[160.05,0.6,1.25,1.42],[160.65,0.6,1.42,1.55],[161.25,0.5,1.55,1.67],[161.95,1.2,1.67,2],[163.6,3.3,2,3],[167.4,1.2,3,3.25],[169,1,3.25,3.45],[172,8.7,3.45,5.4]]}, site: [0,0,0], turn: [0,0,0,1], unit: 1, params: function (S, V, k) { const skin = V.fork === 'skin', l = SETS.mu_fibre.world.lw; l[2] = skin ? -6.22 : -5.5; l[3] = skin ? -6.23 : -5.65; MUE.still = V.fork === 'nerve' ? FLESH.smooth((-3.6 - V.lw) / .7) : skin ? FLESH.smooth((-3.9 - V.lw) / .6) : 0; MU.shut = V.fork === 'nerve' ? FLESH.smooth((-4.38 - V.lw) / .38) : 0; if (V.fork === 'nerve') MUE.roll(TRIP.own, V.lw); if (k === 'mu_fibre' || k === 'mu_cut') S.mu_held = V.nets ? (V.nets.net_unit || 0) * (V.nets.net_link || 0) : 0; if (k === 'mu_arm') S.mu_alone = V.nets && V.lw < -2.3 ? V.nets.net_unit || 0 : 0; if (k === 'mu_cut' || k === 'mu_arm') S.who = V.who; if (k === 'mu_fibre') S.aside = V.fork === 'nerve' && V.lw < MUE.over; if (k === 'mu_cell' || k === 'mu_rods' || k === 'mu_motor') S.aside = (V.fork === 'nerve' && V.lw < -4.80) || (skin && V.lw < (k === 'mu_cell' ? -5.30 : 0)); } };
yield;const WING=yield*(function*(){
 const{sets,tracks,site,turn,unit,params}=WING_D,order=Object.keys(sets),S={},on={},own=TRIP.own,un=Math.log10(unit),v=[0,0,0],d=[0,0,0],names=Object.keys(tracks),was={};
 for(const k of order){
 if(!SETS[k])throw Error(`a wing's description names the set ${k}, and none of its files gives it`);
 const D=sets[k],w=SETS[k].world=SETS[k].world||{};w.lw=D.lw;w.when=null;for(const f of['near','far'])if(D[f]!==undefined)w[f]=D[f];S[k]={trip_at:0};on[k]=0;
 }
 const ease=x=>(x<=0?0:x>=1?1:x*x*(3-2*x)),track=(T,t)=>{let r=T[0];for(let i=1;i<T.length;i++){const e=T[i];if(t<e[0])break;r=e[2]+(e[3]-e[2])*ease((t-e[0])/(e[1]||1e-9));}return r;};
 const second=(a,lw)=>{if(!Array.isArray(a))return a||0;if(lw>=a[0][0])return a[0][1];for(let i=1;i<a.length;i++)if(lw>=a[i][0]){const p=a[i-1],q=a[i];return p[1]+(q[1]-p[1])*(p[0]-lw)/(p[0]-q[0]);}return a[a.length-1][1];};
 const lay=(k,V)=>{const s=S[k],t=second(sets[k].at,V.lw);if(was[k]!==t){was[k]=s.trip_at=t;}for(let i=0;i<names.length;i++)s[names[i]]=track(tracks[names[i]],t);if(sets[k].net){if(V.nets)Object.assign(s,V.nets);}else if(params)params(s,V,k);return s;};
 yield;for(const k of order)lay(k,{lw:0,who:'w',organ:'',fork:'',look:'closed',net:false,netOn:0,xr:false,t:0,dt:0});
 return{
 order,S,on,SETS,models:typeof MODELS==='object'?MODELS:null,
 drive(V){
 for(let c=0;c<3;c++)d[c]=V.f[c]/unit;wayPath.back(turn,d,v);const[ax,ay,az,aw]=V.q,[bx,by,bz,bw]=turn;
 own.u=1;own.n++;for(let c=0;c<3;c++)own.f[c]=site[c]+v[c];own.lw=V.lw-un;own.q[0]=aw*bx+ax*bw+ay*bz-az*by;own.q[1]=aw*by-ax*bz+ay*bw+az*bx;own.q[2]=aw*bz+ax*by-ay*bx+az*bw;own.q[3]=aw*bw-ax*bx-ay*by-az*bz;
 for(const k of order){const l=sets[k].lw;if(V.lw>=l[0]||V.lw<=l[3]||(sets[k].fork&&sets[k].fork!==V.fork)){on[k]=0;continue;}const s=lay(k,V);on[k]=TRIP.share(SETS[k].world,TRIP.pose(s.trip_at))>0?1:0;}
 },
 };
})();
yield;
return WING;
}) } }));
