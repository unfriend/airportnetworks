//# allFunctionsCalledOnLoad
// Written by packages/inside/src/build.mjs from src/wings/heart.mjs and packages/muscle/src, whose sets it takes as they are: never edited by hand
document.dispatchEvent(new CustomEvent('inside-wing', { detail: { name: 'heart', make: (function* (O) {
'use strict';
const { FX, GL, HOST, KEY, LOOK, NETKIT, NETMAP, PORTER, T, TEXT, THREE, TURN, VIEW, createImageBitmap, fetch, inSlices, inTurn, late, late8, netSmallSet } = O;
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
const fmt=n=>Math.round(n).toLocaleString('en-US');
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
SETS.heart=inSlices(function*(K){
 const{THREE,clamp,lerp}=K;if(late())yield;const set=K.newSet('heart');if(late())yield;const fx=FX.of(set);if(late())yield;const M=MUSCLE_DATA;if(late())yield;const J=M.join;if(late())yield;const ST=J.stripes;if(late())yield;const G=SETS.heart.got;if(late())yield;const D=MODELS.meta('heart');if(late())yield;const W=D.view;if(late())yield;const F0=D.focus;if(late())yield;const PIT=SETS.heart.pit;if(late())yield;
 const s01=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};if(late())yield;const V3=a=>new THREE.Vector3(a[0],a[1],a[2]);if(late())yield;
 const root=new THREE.Group();if(late())yield;const hrt=new THREE.Group();if(late())yield;const tis=new THREE.Group();if(late())yield;set.group.add(root,tis);if(late())yield;root.add(hrt);if(late())yield;hrt.matrixAutoUpdate=tis.matrixAutoUpdate=false;if(late())yield;
 const pic=(n,one)=>{const t=MODELS.tex('heart',n);if(one)t.format=THREE.RedFormat;t.anisotropy=8;return t;};if(late())yield;
 const val_=v=>({value:v});if(late())yield;const uB=val_(new THREE.Vector4());if(late())yield;const uV=val_(new THREE.Vector2());if(late())yield;const uCut=val_(199);if(late())yield;const uPit=val_(new THREE.Vector4());if(late())yield;const uTear=val_(new THREE.Vector4());if(late())yield;const uMid=val_(new THREE.Vector3());if(late())yield;const uK=val_(new THREE.Vector4(0,1,0,0));if(late())yield;const uShow=val_(1);if(late())yield;const uFib=val_(new THREE.Vector2());if(late())yield;const uE1=val_(new THREE.Vector3(1,0,0));if(late())yield;const uE2=val_(new THREE.Vector3(0,1,0));if(late())yield;const uE3=val_(1);if(late())yield;const uPort=val_(0);if(late())yield;
 const REST=`position * ${D.q.toFixed(4)} + vec3(${D.p0.map(x=>x.toFixed(3)).join(', ')})`;if(late())yield;
 const HEAD=`#ifdef attribute
attribute vec4 aU, aA, aNN, aBk; uniform vec4 uB; uniform vec2 uV; uniform vec3 uF, uAl, uAc, uOu;
#ifdef VALVE
attribute vec4 aD;
#endif
void beat(inout vec3 p, inout vec3 n, float open) {
vec3 r = ${REST}; n = normalize(mix(fxOct(aNN.xy), fxOct(aNN.zw), open));
p = r + aU.xyz * (uB.x / 500.0);
#ifdef VALVE
p += aD.xyz * (open / 500.0);
#endif
float w = -aU.w * uB.y / 1000.0, c = cos(w), s = sin(w); mat2 T = mat2(c, s, -s, c); p.xy = T * p.xy; n.xy = T * n.xy; p += aA.xyz * (uB.z / 1000.0);
}
#endif
uniform float uPort; varying vec4 vR, vW;
`;if(late())yield;const PORT='vOn *= uShow * (1.0 - uPort * uAR * max(smoothstep(1.7, 2.3, length(vP.xy)), smoothstep(1.3, 1.8, vP.z)));';if(late())yield;
 const TORN=`float hsh(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
vec3 torn(vec2 q, vec4 h, float j, float thin, float aa) {
float w = h.w, s = h.z, wv = smoothstep(0.12, 0.30, j); q.y += w * 0.45 * sin(q.x / w * 0.21 + s * 3.0); float i = floor(q.y / w), f = q.y / w - i - 0.5, v = (i + 0.5) * w, o = s * 17.0 + (q.x < 0.0 ? 91.0 : 0.0), r2 = hsh(i * 2.11 + o + 5.0), r1 = mix(hsh(floor(i * 0.29 + 3.0 * hsh(floor(i * 0.11) + o)) * 3.7 + o), hsh(i * 1.37 + o), 0.38);
float y = abs(v) / (h.y * (1.0 + 0.14 * wv * sin(q.x / h.x * 2.3 + s * 5.0 + (v < 0.0 ? 2.0 : 0.0)))), e = y < 1.0 ? abs(q.x) - h.x * (1.0 + wv * (0.11 * sin(v / h.y * 2.6 + s * 3.0) + 0.05 * sin(v / h.y * 7.0 + s))) * pow(max(1.0 - y * y * y, 1e-3), 0.4) + j * (1.5 * r1 * r1 * r1 + 0.22 * r2 - 0.35) : 99.0;
float k = clamp(e / (w * thin * (0.33 + r2)), 0.0, 1.0), x = clamp(e / (w * 0.8), 0.0, 1.0); f += (r2 - 0.5) * 0.08 * thin * (1.0 - k) * (1.0 - k); return vec3(e < 0.0 ? 0.0 : mix(clamp(((0.30 + 0.80 * k) * sqrt(x * (2.0 - x)) - abs(f)) * w / aa + 0.5, 0.0, 1.0), clamp(1.5 * e / aa, 0.0, 1.0), smoothstep(0.3, 0.9, aa / w)), f, e);
}
`;if(late())yield;const RBOX='uniform vec4 uPit, uTear, uK; uniform vec3 uMid; uniform float uCut;\n';if(late())yield;
 const SKIN=`uniform sampler2D tCol, tHgt;
vec3 relief(vec3 N, vec2 uv, float up, out float h0) { vec2 a = dFdx(uv), b = dFdy(uv); h0 = texture2D(tHgt, uv).r; float hx = texture2D(tHgt, uv + a).r - h0, hy = texture2D(tHgt, uv + b).r - h0; vec3 x = dFdx(vP), y = dFdy(vP), r1 = cross(y, N), r2 = cross(N, x); float d = dot(x, r1); return normalize(abs(d) * N - sign(d) * up * (hx * r1 + hy * r2)); }
`;if(late())yield;
 const al=V3(F0.along).normalize();if(late())yield;const ou=V3(F0.out).normalize();if(late())yield;al.addScaledVector(ou,-al.dot(ou)).normalize();if(late())yield;const ac=new THREE.Vector3().crossVectors(ou,al);if(late())yield;const F=V3(F0.at);if(late())yield;const FP=F.clone().addScaledVector(ou,-PIT.deep);if(late())yield;
 const U=(col,hgt)=>({uB,uV,uK,uCut,uPit,uTear,uMid,uShow,uPort,tCol:{value:col},tHgt:{value:hgt},uF:{value:F},uAl:{value:al},uAc:{value:ac},uOu:{value:ou}});if(late())yield;const add=(g,m,to)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;(to||hrt).add(e);return e;};if(late())yield;
 const WET=`
{ float h0; vec3 N = normalize(vN); vec3 t = texture2D(tCol, vUv).rgb; float fp = length(fwidth(vUv)) * 1448.0; m.n = relief(N, vUv, uK.x * smoothstep(0.08, 0.42, fp), h0);
float pale = smoothstep(0.50, 0.74, t.g / max(t.r, 0.01)), meat = 1.0 - pale, blood = 1.0 - smoothstep(0.10, 0.22, t.r); m.col = t * t; m.open *= 1.0 - 0.8 * blood; m.coat *= (1.0 - blood) * smoothstep(0.10, 0.75, m.open);
m.rough = mix(0.46, 0.50, pale) + 0.4 * blood + 0.10 * smoothstep(0.8, 3.0, fp); m.wrap = mix(0.10, 0.30, pale); m.coat *= mix(1.0, 0.55, pale);
{ vec3 R = reflect(-V, m.n); float e = 1.0 - clamp(dot(m.n, V), 0.0, 1.0), wet = (0.35 + 0.65 * meat) * m.sun * (1.0 - blood) * smoothstep(3.2, 0.6, fp); float g1 = exp2(-420.0 * (1.0 - dot(R, uKey))), g2 = exp2(-700.0 * (1.0 - dot(R, normalize(vec3(0.30, 0.80, 0.52))))); m.emi += vec3(1.0, 0.97, 0.92) * ((g1 * 2.2 + g2 * 1.3) * wet * (0.5 + 2.0 * e * e)); }
m.emi += uTint * (pow(1.0 - clamp(dot(m.n, V), 0.0, 1.0), 3.0) * m.open);
MORE
}`;if(late())yield;
 const Z=D.zoom;if(late())yield;const uDeep=val_(pic('deep'));if(late())yield;const uWeave=val_(pic('weave'));if(late())yield;const uTint=val_(new THREE.Vector3());if(late())yield;uDeep.value.wrapS=THREE.RepeatWrapping;if(late())yield;uWeave.value.wrapS=uWeave.value.wrapT=THREE.RepeatWrapping;if(late())yield;
 const DEEPS=`uniform sampler2D tDeep;
vec3 deep(vec2 q, float px) { float r = max(length(q), 1e-4); vec3 c = textureLod(tDeep, vec2(atan(q.y, q.x) * 0.1591549, (log(r) - ${Math.log(Z.r0).toFixed(5)}) * ${(1/Math.log(Z.r1/Z.r0)).toFixed(6)}), max(log2(px * ${(Z.across/(2*Math.PI)).toFixed(2)} / r), 0.0)).rgb; return c * c; }
`;if(late())yield;const POOL=`float pool(vec2 q) { float r = length(q) * uK.y / 3.3; r *= r; return 0.10 + 0.90 / (1.0 + r * r); }
`;if(late())yield;const SHOW='gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0);';if(late())yield;
 const face=(o,more)=>Object.assign({uv:true,rough:0.4,coat:0.6,wrap:0.1},o,more);if(late())yield;
 const CAP=`if (vR.w > uCut) discard; if (!gl_FrontFacing) { vec3 c = CAPC; ${SHOW} return; }
`;if(late())yield;const CAPC='vec3(0.225, 0.040, 0.031) * (0.62 + 0.95 * texture2D(tWeave, vW.xy * mat2(0.050, 0.031, -0.022, 0.036)).r)';if(late())yield;
 const BARED='{ float l = exp2(-max(uCut - vR.w, 0.0) * 0.045); l *= smoothstep(0.0, 4.0, vR.w); m.col = max(m.col, vec3(0.105, 0.016, 0.012) * min(1.0, 3.0 * l)); m.open = max(m.open, 0.62 * l); m.sun = max(m.sun, 0.30 * l); m.coat = max(m.coat, 0.25 * l); }';if(late())yield;
 const start=(m,s)=>{m.fragmentShader=m.fragmentShader.replace('vec3 V = normalize(vV); Mat m;',s+'vec3 V = normalize(vV); Mat m;');return m;};if(late())yield;
 const EXT={beat:'beat(p, n, uB.x); p += n * (uB.w * aBk.z * 0.55); vBake.xy = aBk.xy; { vec3 r0 = '+REST+', q = r0 - uF; vR = vec4(dot(q, uAl), dot(q, uAc), dot(q, uOu), r0.y); vW = vec4(p.xz, 0.0, 0.0); }'};if(late())yield;
 const uExt=Object.assign(U(pic('extCol'),pic('extHgt',1)),{tWeave:uWeave,uTint,uFib});if(late())yield;const HOLE=`float cov = 1.0; vec3 tk = vec3(1.0, 0.0, 99.0); vec2 tq = vec2(0.0); if (uTear.z > 0.0 && dot(vR.xyz, vR.xyz) < 420.0) { tq = vR.xy * uTear.z - uMid.xy; tq = vec2(tq.x * uTear.x + tq.y * uTear.y, tq.y * uTear.x - tq.x * uTear.y); vec2 fw = fwidth(tq); tk = torn(tq, uPit, uTear.w, uMid.z, max(length(fw), 1e-5)); cov = tk.x; if (cov < 0.03) discard; }
if (!gl_FrontFacing) { vec3 b = vec3(0.060, 0.008, 0.005) * uGain.w; gl_FragColor = uAR > 0.5 ? vec4(fxFin(b) * vOn, vOn) * cov : vec4(fxFin(mix(vBk, b, vOn)), cov); return; }
`;if(late())yield;
 const RIM='if (tk.z < 90.0 && uTear.z > 0.0) { float w = uPit.w, g = exp2(-tk.z / (w * 2.2)); m.col = mix(m.col, vec3(0.56, 0.24, 0.15), 0.55 * g); m.emi += vec3(0.10, 0.045, 0.032) * g * (1.0 - uK.z); m.open *= 1.0 - 0.6 * g * abs(tk.y) * 2.0; m.sun *= 1.0 - 0.5 * exp2(-tk.z / (w * 5.0)) * abs(tk.y) * 2.0; } float nr = max(uK.z, 0.85 * exp2(-max(tk.z, 0.0) / 2.2) * step(tk.z, 90.0) * step(0.001, uTear.z)); if (nr > 0.01 && uTear.z > 0.0) { vec3 w = texture2D(tWeave, tq / 7.0).rgb; m.col = mix(m.col, m.col * (0.35 + 0.65 * w * w / vec3(0.188, 0.029, 0.022)), nr); float k = mix(1.0, pool(vR.xy), uK.z); m.open *= k; m.sun *= k; m.coat *= k; m.emi *= k; }';if(late())yield;
 const extA=add(G.ext,FX.solid(set,face({geo:G.ext,uniforms:uExt,last:PORT,head:'uniform float uShow;\n'+HEAD,fhead:'uniform vec3 uTint; uniform vec4 uK; uniform vec2 uFib;\n'+SKIN,body:WET.replace('MORE','m.col *= mix(vec3(1.0), vec3(0.62, 0.50, 0.46), uFib.x);'),move:EXT.beat})));if(late())yield;
 const extB=add(G.ext,start(FX.solid(set,face({geo:G.ext,side:THREE.DoubleSide,uniforms:uExt,last:PORT,head:'uniform float uShow;\n'+HEAD,fhead:'uniform vec3 uTint; uniform sampler2D tWeave;\n'+RBOX+SKIN,body:WET.replace('MORE','m.emi += vec3(0.9, 0.62, 0.5) * exp2(-(uCut - vR.w) * 3.0);'),move:EXT.beat})),CAP.replace('CAPC',CAPC)));if(late())yield;
 const share=m=>{const f=m.fragmentShader,a=f.lastIndexOf('gl_FragColor = ');m.fragmentShader=f.slice(0,a)+'gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) * cov : vec4(fxFin(mix(vBk, c, vOn)), cov);\n}\n';m.alphaToCoverage=true;return m;};if(late())yield;
 const extC=add(G.ext,share(start(FX.solid(set,face({geo:G.ext,side:THREE.DoubleSide,uniforms:uExt,last:PORT,head:'uniform float uShow;\n'+HEAD,fhead:'uniform vec3 uTint; uniform sampler2D tWeave;\n'+RBOX+SKIN+POOL+TORN,body:WET.replace('MORE',RIM),move:EXT.beat})),HOLE)));if(late())yield;
 const room=new THREE.DataTexture(G.room,SETS.heart.room.w,SETS.heart.room.h,THREE.RedFormat);if(late())yield;room.magFilter=room.minFilter=THREE.LinearFilter;if(late())yield;room.needsUpdate=true;if(late())yield;
 const uMark=val_(0);if(late())yield;const uIn=Object.assign(U(pic('intCol'),pic('intHgt',1)),{uTint,uMark,tRoom:val_(room),tWeave:uWeave});if(late())yield;const INM={move:'beat(p, n, uB.x); vBake.xy = aBk.xy; { vec3 r0 = '+REST+'; vR = vec4(0.0, 0.0, 0.0, r0.y); vW = vec4(p.xz, aBk.z, 0.0); }'};if(late())yield;
 const GROWN=`if (uMark > 0.0 && vW.z > 0.5) { float g = texture2D(tRoom, (vW.xy - vec2(${SETS.heart.room.x0.toFixed(1)}, ${SETS.heart.room.y0.toFixed(1)})) / vec2(${(SETS.heart.room.w*SETS.heart.room.d).toFixed(1)}, ${(SETS.heart.room.h*SETS.heart.room.d).toFixed(1)})).r; m.col = mix(m.col, vec3(0.62, 0.17, 0.115), 0.8 * g * uMark); m.emi += vec3(0.42, 0.115, 0.070) * (g * uMark); }`;if(late())yield;
 const innA=add(G.int,FX.solid(set,face({geo:G.int,uniforms:uIn,last:PORT,head:'uniform float uShow;\n'+HEAD,fhead:'uniform vec3 uTint; uniform vec4 uK; uniform float uMark; uniform sampler2D tRoom;\n'+SKIN,body:WET.replace('MORE',GROWN),move:INM.move})));if(late())yield;
 const innB=add(G.int,start(FX.solid(set,face({geo:G.int,side:THREE.DoubleSide,uniforms:uIn,last:PORT,head:'uniform float uShow;\n'+HEAD,fhead:'uniform vec3 uTint; uniform sampler2D tWeave;\n'+RBOX+SKIN,body:WET.replace('MORE',BARED),move:INM.move})),CAP.replace('CAPC',CAPC)));if(late())yield;
 const val=add(G.val,start(FX.solid(set,{geo:G.val,rough:0.42,coat:0.6,wrap:0.35,thin:0.25,side:THREE.DoubleSide,defines:{VALVE:1},uniforms:U(null,null),last:PORT,head:'uniform float uShow;\n'+HEAD,fhead:'uniform float uCut;\n',move:'float o = aD.w > 0.5 ? uV.y : uV.x; beat(p, n, o); vBake = vec4(aBk.w, 0.35 + 0.65 * aBk.w, 0.6, 0.0); vCol.rgb = aBk.rgb * aBk.rgb; vR = vec4(0.0, 0.0, 0.0, ('+REST+').y); vW = vec4(0.0);'}),'if (vR.w > uCut) discard;\n  '));if(late())yield;
 const own=(m,body)=>{m.fragmentShader=m.fragmentShader.slice(0,m.fragmentShader.lastIndexOf('void main() {'))+body;return m;};if(late())yield;const uGhost=val_(0);if(late())yield;const shell=(yield*(function*(){
 const g=new THREE.BufferGeometry();if(late())yield;g.setIndex(G.ext.index);if(late())yield;yield*(function*(){for(const k in G.ext.attributes){if(late())yield;g.setAttribute(k,G.ext.attributes[k]);}})();if(late())yield;g.setDrawRange(3*D.ext.frontTris,Infinity);if(late())yield;g.boundingSphere=G.ext.boundingSphere;if(late())yield;
 const m=FX.over(FX.solid(set,{geo:g,side:THREE.BackSide,uniforms:Object.assign(U(null,null),{uB:val_(new THREE.Vector4()),uGhost}),last:PORT,head:'uniform float uShow, uGhost;\n'+HEAD,move:'beat(p, n, 0.0); p += n * 0.9; vR = vec4(p, 0.0); vW = vec4(0.0);'}));if(late())yield;
 own(m,`void main() { float e = 1.0 - abs(dot(normalize(vN), normalize(vV))), a = (0.07 + 0.50 * e * e * e + 0.34 * smoothstep(-2.6, 0.0, vR.y)) * uGhost * vOn; gl_FragColor = vec4(fxFin(vec3(0.62, 0.86, 0.82)) * a, a * 0.75); }
`);if(late())yield;const e=add(g,m);if(late())yield;e.renderOrder=41;if(late())yield;return e;
 })());if(late())yield;
 const bands=add(G.bands,FX.solid(set,{geo:G.bands,rough:0.50,coat:0.12,wrap:0.18,side:THREE.DoubleSide,uniforms:Object.assign(U(null,null),{uFib}),head:'#ifdef attribute\nattribute vec4 aT; uniform vec4 uK;\n#endif\nuniform float uShow; uniform vec2 uFib;\n'+HEAD,move:`beat(p, n, uB.x); { float w = -aU.w * uB.y / 1000.0, c = cos(w), s = sin(w); vec3 t = normalize(vec3(mat2(c, s, -s, c) * aT.xy, aT.z)), b = normalize(cross(n, t)); float wd = 3.5 * aBk.x * smoothstep(0.0, 0.16, uFib.x * 1.16 - aBk.z);
p += b * (aA.w * wd) + n * (0.35 + 0.35 * aBk.x); vR = vec4(aA.w, aBk.y, aBk.z, wd); vW = vec4(b, 0.0); }`,last:PORT+' vW.xyz = normalize(mat3(uSI) * mat3(modelMatrix) * vW.xyz); vP += vV / d * (1.7 * uK.x); on = vR.w > 0.02 ? 1.0 : 0.0;',
 body:`{ float q = clamp(vR.x, -1.0, 1.0), w = vR.w * q, k = fwidth(w), s = sin(w * 6.3 + vR.y * 40.0 + 0.8 * sin(vR.z * 9.0 + vR.y * 9.0)) * (1.0 - smoothstep(0.25, 0.7, k)), r = smoothstep(0.72, 1.0, abs(q)); m.n = normalize(normalize(vN) * sqrt(max(1.0 - 0.62 * q * q, 0.1)) + vW.xyz * (0.78 * q + 0.13 * s)); float s2 = sin(w * 14.7 + 3.0 * sin(vR.z * 21.0 + vR.y * 31.0)) * (1.0 - smoothstep(0.12, 0.35, k)); m.col = mix(vec3(0.36, 0.055, 0.038), vec3(0.66, 0.21, 0.145), clamp(0.45 + 0.34 * s + 0.24 * s2, 0.0, 1.0)) * (0.82 + 0.36 * vR.y) * (1.0 - 0.55 * r); m.open = 0.92 - 0.45 * r; m.sun = 1.0 - 0.3 * r; m.emi = m.col * 0.08; }`}));if(late())yield;
 const FLATS='varying vec3 vHa; flat varying vec4 vH0, vH1; flat varying vec3 vHj;\n';if(late())yield;
 const holeM=FX.solid(set,{geo:G.pit,uv:true,uniforms:Object.assign(U(null,null),{tDeep:uDeep,tWeave:uWeave}),head:'uniform float uShow;\n'+FLATS+HEAD,move:'beat(p, n, uB.x); vBake = aBk; vR = vec4(aPit, 0.0); vW = vec4(0.0); vHa = aHa; vH0 = aH0; vH1 = aH1; vHj = aHj;',last:PORT+' vW.x = d / (uPx * projectionMatrix[1][1] * max(uK.y, 1e-3));',fhead:'uniform vec4 uK; uniform sampler2D tWeave;\n'+DEEPS+POOL+TORN});if(late())yield;
 holeM.vertexShader=holeM.vertexShader.replace('varying vec4 vR, vW;','varying vec4 vR, vW; attribute vec3 aPit, aHa; attribute vec4 aH0, aH1; attribute vec3 aHj; uniform vec4 uK;');if(late())yield;
 own(holeM,`void main() {
vec3 V = normalize(vV), N = normalize(vN), c; float cov = 1.0, sh = 1.0, T = vHa.z; vec2 fw = fwidth(vUv); float aa = max(length(fw), 1e-5);
if (T > 0.0) { vec2 q = abs(vHa.xy) / vH1.xy; float r = pow(q.x * q.x * q.x + q.y * q.y * q.y + 1e-4, 0.3333), o = (1.0 - r) * min(vH1.x, vH1.y); sh = mix(vBake.w > 0.7 && T < 0.5 ? 0.30 : 0.13, 1.0, smoothstep(-0.7 * T, 1.7 * T, o)); }
if (vBake.w < 0.25) { vec2 q = abs(vR.xy) / vec2(1.5, 1.15); c = mix(deep(vR.xy, vW.x), vec3(0.020, 0.003, 0.002), smoothstep(0.90, 0.99, max(q.x, q.y))) * sh; }
else if (vBake.w < 0.6) c = vec3(0.030, 0.004, 0.003) * vBake.x;
else {
vec3 k = torn(vUv, vH0, vHj.x, vHj.z, aa); cov = k.x; if (cov < 0.03) discard; float w = vH0.w, g = exp2(-max(k.z, 0.0) / (w * 7.0)), g1 = exp2(-max(k.z, 0.0) / (w * 1.6)), f = clamp(k.y, -0.5, 0.5) * smoothstep(0.7, 0.2, aa / w);
vec3 t = texture2D(tWeave, vUv * vec2(0.143, 0.143) + vH0.z).rgb; c = t * t * vec3(1.40, 0.92, 0.84); c = mix(c, vec3(0.52, 0.215, 0.125) * (0.25 + 0.9 * t.r), vBake.z); { float r = hsh(floor(vUv.y / w + 0.3) * 1.9 + vH0.z); c *= mix(1.0, 0.72 + 0.56 * r, smoothstep(1.0, 0.3, aa / w)); f *= 0.55 + 0.45 * r; } c = mix(c, c * 1.15 + vec3(0.045, 0.014, 0.009), g1);
float nk = max(dot(N, uKey), 0.0), nv = clamp(dot(N, V), 0.0, 1.0), li = clamp(nk * 0.95 + f * vHj.y * (0.5 + 1.5 * g), 0.02, 1.6), dip = 1.0 - (0.45 + 0.45 * g) * 4.0 * f * f, wet = mix(1.7, 0.6, uK.z);
c *= (0.34 * dip + 1.0 * li * dip) * sh * vBake.x + vec3(0.62, 0.075, 0.030) * ((1.0 - vBake.y) * (0.10 + 0.55 * g + 0.5 * g1) * (0.4 + t.r));
{ vec3 H = normalize(uKey + V); float s = max(dot(N, H), 0.0), a = f - 0.32 * vHj.y; s *= s; s *= s; s *= s; s *= s; c += vec3(0.75, 0.62, 0.55) * (s * exp2(-26.0 * a * a) * (0.03 + 0.05 * g + 0.46 * t.r * t.r) * sh * vBake.x); }
{ vec3 w1 = texture2D(tWeave, vUv * vec2(0.031, 0.075) + vH0.z * 0.7).rgb; float lie = w1.r - 0.45, s; vec3 M = normalize(N + (V - N) * 0.35 + vec3(lie * 0.5, lie * 1.6, 0.0)); s = max(dot(M, normalize(uKey + V)), 0.0); s *= s; s *= s; s *= s; s *= s; s *= s; s *= s; s *= s; c = c * (0.80 + 0.45 * w1.r) + vec3(0.85, 0.74, 0.68) * (s * wet * smoothstep(0.25, 0.7, w1.g * 2.2) * (0.35 + 0.65 * dip) * sh * vBake.x); }
c += min(textureLod(uEnv, 2.0 * nv * N - V, 1.4).rgb, vec3(0.8)) * ((0.03 + 0.10 * t.r * dip) * sh * vBake.x * step(0.7, vBake.w));
}
c *= mix(1.0, pool(vR.xy), uK.z) * uGain.w * mix(1.35, 1.0, uK.z); gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) * cov : vec4(fxFin(mix(vBk, c, vOn)), cov);
}
`);if(late())yield;holeM.alphaToCoverage=true;if(late())yield;
 const pit=add(G.pit,holeM);if(late())yield;const lay=add(G.lay,holeM);if(late())yield;pit.renderOrder=lay.renderOrder=-1;if(late())yield;
 const uFar=val_(0);if(late())yield;const uEng=val_(new THREE.Vector4());if(late())yield;const hx=h=>{const l=FX.lin(h);return`vec3(${l.map(x=>x.toFixed(4)).join(', ')})`;};if(late())yield;const FT=5;if(late())yield;
 const engM_=FX.solid(set,{geo:G.eng,rough:0.55,wrap:0.2,uniforms:{uEng,uShow,uPort,uFar,uRope:{value:null}},head:`#ifdef attribute
attribute vec4 aE, aF;
#endif
uniform vec4 uEng; uniform float uShow, uPort, uFar; varying vec3 vSide, vTan, vFace; varying vec4 vQ, vZ; varying float vC;
#ifdef attribute
vec2 bend(vec2 a, float X) { float g = fract(sin(a.x * 713.1 + a.y * 331.7) * 437.5), h = fract(sin(a.x * 271.3 - a.y * 917.9) * 437.5); return vec2(0.0100 * sin(X * 2.4 + g * 40.0) + 0.0050 * sin(X * 6.1 + h * 31.0) + 0.0020 * sin(uEng.w * 2.1 + g * 50.0 + X * 2.0), 0.0090 * sin(X * 2.0 + h * 47.0) + 0.0020 * sin(uEng.w * 2.6 + h * 50.0 + X * 2.4)); }
vec3 spring(vec3 a, float u, float k) { float I = uEng.x - 0.80; vec3 q; if (u < 0.0) { float w = u * 31.416 + a.y * 9.0; q = vec3(-uEng.x + 0.55 * u, a.yz + vec2(0.034 * sin(w), 0.017 * cos(w))); } else if (u < 1.0) { float g = min(sqrt(2.0 * max(1.5625 / (I * I) - 1.0, 0.0)) * I * 0.0318, 0.055) * mix(0.62, 1.22, k) * smoothstep(0.0, 0.07, u) * smoothstep(1.0, 0.93, u), w = u * 31.416 + a.y * 9.0; q = vec3(-uEng.x + I * u, a.yz + vec2(g * sin(w), 0.22 * g * cos(w) + 0.036 * k)); } else { float w = u * 40.0; q = vec3(-0.80 + 0.78 * (u - 1.0), a.yz + vec2(0.012 * sin(w), 0.052 + 0.03 * k * smoothstep(1.0, 1.06, u))); } q.yz += bend(a.yz, q.x); return q; }
#endif
`,move:'vZ = vec4(aE.x, 0.0, aF.y, aF.x);',last:PORT+` {
vec3 c = p, t = vec3(1.0, 0.0, 0.0); float K1 = length(W[1].xyz), X = p.x, r = aE.w, kind = aE.x, gold = uEng.z, light = 1.0; vQ = vec4(aE.y, aE.z, 1.0, 0.0);
if (kind < 0.5) { X = aF.z > 0.0 ? min(uEng.x - p.x, 0.22) : p.x - uEng.x; c = vec3(X, p.yz + bend(p.yz + aF.z, p.x * aF.z) * smoothstep(0.0, 0.4, abs(p.x))); vQ.y = p.x * ${(12.98701/FT).toFixed(4)} + aF.x * 3.9; }
else if (kind < 1.5) { c.yz += bend(p.yz, X); vQ.y = X * ${(1000/FT).toFixed(1)}; }
else if (kind > 2.5 && kind < 3.5) { float u = p.x; c = spring(vec3(0.0, p.yz), u, aF.y); t = spring(vec3(0.0, p.yz), u + 0.004, aF.y) - c; X = c.x; vQ.y = aE.z; }
else if (kind > 3.5) { X = -uEng.x + p.x; c = vec3(X, p.yz); }
float under = max(sqrt(max(0.80 - p.y * p.y, 0.0)) - p.z - 0.05, 0.0), lit = mix(1.0, 0.30, smoothstep(0.0, -0.10, X + uEng.x + 0.06)) * (kind > 3.5 ? 1.15 : 1.0); vC = length(vec2(X * 0.965, p.y)) * ${PIT.lens.engine.k}; vZ.y = lit * exp(-under * (kind > 3.5 ? 2.2 : 4.6)) * mix(1.0, kind > 3.5 ? 0.6 : mix(0.42, 1.0, aF.y), gold);
if (kind > 1.5 && kind < 2.5) {
float dir = sign(aF.z), h = step(1.5, mod(aE.w, 4.0)), neck = step(3.5, aE.w), tm = uEng.w, ch = aF.x, ph = fract(tm * (0.42 + 0.20 * ch) + ch * 37.0), wake = smoothstep(0.0, 1.0, clamp(uEng.y * 1.6 - 0.6 * fract(ch * 53.0), 0.0, 1.0)), F = ${FT.toFixed(1)}, foot = 0.0076 * F;
float hold = smoothstep(0.02, 0.10, ph) * (1.0 - smoothstep(0.40, 0.48, ph)), swing = smoothstep(0.10, 0.30, ph) * (1.0 - smoothstep(0.52, 0.85, ph)), reach = F * mix(0.0150, 0.0186, hold) + 0.0010 * F * sin(tm * 2.6 + ch * 60.0), dx = dir * F * mix(0.0080, -0.0040, swing), al = aF.w, be = al + (h - 0.5) * 1.0, rest = al + (h - 0.5) * 0.95;
vec2 a0 = vec2(cos(al), sin(al)), ar = vec2(cos(rest), sin(rest)), md = normalize(a0 + vec2(cos(be), sin(be)) * 1.4 + ar * 0.3); vec3 F0 = vec3(p.x + dir * 0.004 * F, a0 * foot), tipR = vec3(p.x - dir * (0.0125 - 0.004 * h) * F, ar * 0.0118 * F), tipW = vec3(p.x + dx, md * reach), midR = vec3(p.x - dir * (0.0040 - 0.004 * h) * F, ar * 0.0112 * F), midW = mix(F0, tipW, 0.68);
vec3 cc = mix(midR, midW, wake), ax = normalize(mix(tipR - midR, tipW - F0, wake)); float L = 0.0066 * F, Rr = 0.0038 * F; if (neck > 0.5) { vec3 e1 = cc - ax * L * 0.7; ax = e1 - F0 * vec3(1.0, 0.75, 0.75); cc = 0.5 * (e1 + F0 * vec3(1.0, 0.75, 0.75)); L = max(0.62 * length(ax), 0.002 * F); Rr = 0.0019 * F; ax = normalize(ax); }
c = vec3(cc.x, p.yz + bend(p.yz, cc.x) + cc.yz); L *= K1; Rr *= K1; vec3 P = (W * vec4(c, 1.0)).xyz, Av = normalize(mat3(W) * ax), Fv = normalize(eye - P); float px = fxWide(fxClip(P)), least = 0.7 * px, cv = min(1.0, Rr / least); Rr = max(Rr, least); L = max(L, least * 1.2);
vec3 n1 = normalize(cross(Av, Fv) + vec3(1e-6, 0.0, 0.0)), u1 = cross(Fv, n1), mm = cross(Av, n1); float af = dot(Av, Fv), Lp = sqrt(L * L * (1.0 - af * af) + Rr * Rr * af * af); if (dot(u1, Av) < 0.0) { u1 = -u1; n1 = -n1; mm = -mm; }
vec3 fh = normalize(vec3(af / L, 0.0, dot(mm, Fv) / Rr)), e2 = vec3(0.0, 1.0, 0.0), e1 = cross(e2, fh); if (dot(Av * e1.x * L + mm * e1.z * Rr, u1) < 0.0) e1 = -e1;
vTan = Av * e1.x + mm * e1.z * (L / Rr); vSide = n1 * (L / Rr); vFace = Av * fh.x + mm * fh.z * (L / Rr); vQ = vec4(aE.yz, cv, wake * hold); vP = P + u1 * aE.z * Lp + n1 * aE.y * Rr; vZ.w = neck > 0.5 ? -1.0 : ch;
} else if (kind > 3.5) { vec3 P = (W * vec4(c, 1.0)).xyz; vP = P; vSide = normalize(mat3(W) * vec3(aF.z, aF.x, aF.w)); vTan = normalize(abs(aF.z) > 0.72 ? W[1].xyz : cross(W[0].xyz, vSide)); vFace = normalize(cross(vTan, vSide)); }
else { vec3 P = (W * vec4(c, 1.0)).xyz, E = eye - P; vTan = normalize(mat3(W) * t); vSide = normalize(cross(E, vTan)); vFace = normalize(cross(vTan, vSide)); if (dot(vFace, E) < 0.0) vFace = -vFace; float px = fxWide(fxClip(P)), w0 = r * K1, big = max(w0, 0.75 * px); vQ.z = w0 / big; vP = P + vSide * (big * aE.y); if (kind > 2.5) vP += vFace * (big * 0.8); }
vV = eye - vP; vBk = fxBack(normalize(mat3(uS) * -vV)); }`,fhead:'uniform sampler2D uRope;'});if(late())yield;
 own(engM_,`void main() {
vec3 V = normalize(vV), n, c, em = vec3(0.0); float kind = vZ.x, cov = vQ.z, open = 1.0, lit = vZ.y, q = vQ.x, gold = uEng.z, soft = 0.2;
if (kind < 0.5) { vec4 r = texture2D(uRope, vec2(vQ.y, q * 0.5 + 0.5)); vec2 e = r.rg * 2.0 - 1.0; cov *= r.a; n = vSide * e.x + vTan * e.y + vFace * sqrt(max(1.0 - dot(e, e), 0.04)); c = mix(${hx('#2c4a63')}, ${hx('#86aeca')}, r.b) * (0.86 + 0.28 * vZ.w); open = 0.55 + 0.45 * r.b; }
else if (kind < 1.5) { float z = sqrt(max(1.0 - q * q, 0.0)), th = asin(clamp(q, -1.0, 1.0)), g = (1.0 - smoothstep(4.0, 11.0, fwidth(vQ.y))) * sin(th * 5.0 + vQ.y * 0.21 + vZ.w * 40.0); n = vSide * (q + 0.38 * g * z) + vFace * z; c = mix(${hx('#6d2720')}, ${hx('#8d4034')}, 0.5 + 0.5 * g); open = 0.75 + 0.25 * g; }
else if (kind < 2.5) { float s = dot(vQ.xy, vQ.xy), w = fwidth(length(vQ.xy)); cov *= clamp((1.0 - sqrt(s)) / max(w, 1e-3) + 0.5, 0.0, 1.0); n = vTan * vQ.y + vSide * vQ.x + vFace * sqrt(max(1.0 - s, 0.0)); float tip = 0.5 + 0.5 * vQ.y; c = vZ.w < 0.0 ? ${hx('#8a3a2f')} : mix(mix(${hx('#98402f')}, ${hx('#d0704f')}, 0.30 * vZ.w + 0.70 * tip), ${hx('#e8946c')}, 0.45 * vQ.w); soft = 0.25; em = c * (0.30 * uEng.y * (1.0 - gold)); }
else if (kind < 3.5) { float b = sin(vQ.y * 3.14159), rr = 0.66 + 0.34 * abs(b), e = q / rr, w = fwidth(q); cov *= clamp((rr - abs(q)) / max(w, 1e-3) + 0.5, 0.0, 1.0); n = vSide * e + vFace * sqrt(max(1.0 - e * e, 0.0)) + vTan * (0.55 * cos(vQ.y * 3.14159) * sign(b)); float on = vZ.z * gold; c = (1.0 - 0.30 * on) * mix(${hx('#6b4a26')}, ${hx(MUSCLE_DATA.colours.titin)}, on); open = 0.55 + 0.45 * abs(b); em = c * (on * (0.18 + uFar)); lit = mix(lit * 0.8, 1.0, on); soft = 0.35; }
else { vec2 a = mat2(0.94, 0.34, -0.34, 0.94) * vQ.xy / 0.030; float w = fwidth(a.x) + fwidth(a.y), on = 1.0 - smoothstep(0.6, 1.8, w), x = sin(a.x), y = sin(a.y), ov = step(0.0, x * y), h = mix(abs(x), abs(y), ov); vec2 g = mix(vec2(cos(a.x) * sign(x), 0.0), vec2(0.0, cos(a.y) * sign(y)), ov) * on; n = vSide - (vTan * (g.x * 0.94 - g.y * 0.34) + vFace * (g.x * 0.34 + g.y * 0.94)) * 0.55; c = mix(${hx('#4d5148')}, ${hx('#b9b99c')}, mix(0.62, 0.15 + 0.95 * h, on)); open = mix(1.0, 0.35 + 0.65 * h, on); }
if (cov < 0.03 || vC > 0.95) discard; n = normalize(n);
float nk = dot(n, uKey), e = 1.0 - clamp(dot(n, V), 0.0, 1.0), s = max(dot(n, normalize(V + uKey)), 0.0); s *= s; s *= s; s *= s; s *= s; vec4 n4 = vec4(n, 1.0); vec3 kc = clamp((vec3(nk) + soft * vec3(1.0, 0.45, 0.3)) / (1.0 + soft * vec3(1.0, 0.45, 0.3)), 0.0, 1.0), all = max(vec3(dot(uShR, n4), dot(uShG, n4), dot(uShB, n4)), 0.0);
c = ((c * (uKeyC * kc * uGain.x * 1.35 + all * (open * uGain.y * 1.2)) + uKeyC * (0.16 * s * uGain.x) + all * (0.10 * e * e * e * open)) * lit * open + em * mix(lit, 1.0, vZ.z)) * uGain.w * 1.2;
gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) * cov : vec4(fxFin(mix(vBk, c, vOn)), cov);
}
`);if(late())yield;engM_.alphaToCoverage=true;if(late())yield;engM_.side=THREE.DoubleSide;if(late())yield;const lens=new THREE.Group();if(late())yield;root.add(lens);if(late())yield;const eng=add(G.eng,engM_,lens);if(late())yield;const eng2=add(G.eng,engM_,lens);if(late())yield;
 const NEAR=0.79;if(late())yield;const uC=val_(new THREE.Vector4());if(late())yield;const uRun=val_(0);if(late())yield;const uCl=val_(new THREE.Vector3());if(late())yield;const uCd=val_(new THREE.Vector3());if(late())yield;const uLife=val_(new THREE.Vector4());if(late())yield;const uHaze=val_(0);if(late())yield;const uWave=val_(new THREE.Vector4(0,1,0,0));if(late())yield;const uSeam=val_(V3(D.cel.own[2]));if(late())yield;const CL0=[0.66,0.29,0.205];if(late())yield;const CL1=[0.415,0.122,0.084];if(late())yield;const CL2=[0.41,0.108,0.084];if(late())yield;const CD0=[0.27,0.030,0.024];if(late())yield;const CD1=[0.200,0.030,0.024];if(late())yield;const CD2=[0.235,0.030,0.031];if(late())yield;
 const skin=new THREE.DataTexture(G.skin,256,512,THREE.RGBAFormat);if(late())yield;skin.wrapS=skin.wrapT=THREE.RepeatWrapping;if(late())yield;skin.magFilter=THREE.LinearFilter;if(late())yield;skin.minFilter=THREE.LinearMipmapLinearFilter;if(late())yield;skin.generateMipmaps=true;if(late())yield;skin.anisotropy=4;if(late())yield;skin.needsUpdate=true;if(late())yield;
 const near_={uC,uRun,uK,uCl,uCd,uE1,uE2,uE3,uShow,uPort,uLife,uWave,uHaze,uSeam,tSkin:{value:skin},tDeep:uDeep};if(late())yield;
 const STRIPE='s = abs(fract(ph + 0.5) - 0.5) * 2.0, keep = 1.0 - smoothstep(0.35, 0.8, aa), z = smoothstep(0.90 - aa, 0.97, s) * keep, dark = 1.0 - smoothstep(uC.z - 1.6 * aa, uC.z + 1.6 * aa, s);';if(late())yield;
 const WAVE=`float lc(float x) { x = abs(x); return x + log(1.0 + exp(-2.0 * x)) - 0.6931; }
float wsum(float h) { float f = fract(h); return floor(h) * 0.32 + 0.5 * (0.035 * lc((f - 0.10) / 0.035) - 0.05 * lc((f - 0.42) / 0.05)); }
float wnow(float f) { return 0.5 * (tanh((f - 0.10) / 0.035) - tanh((f - 0.42) / 0.05)); }
`;if(late())yield;
 const cells=(uniforms,defines)=>{const celM=FX.solid(set,{geo:G.cel,rough:0.42,uniforms,defines,head:`#ifdef attribute
attribute vec4 aNN, aS, aBk; uniform vec4 uC, uK, uWave; uniform vec3 uE1, uE2, uSeam; uniform float uE3, uShow, uPort, uHaze;
${WAVE}#endif
uniform vec4 uLife; varying vec4 vS, vT, vL; varying vec3 vAmb, vX; varying vec4 vG;`,move:`p = position * ${D.q.toFixed(4)}; n = normalize(aNN.xyz); vS = vec4(aS.xyz * ${D.q.toFixed(4)}, aS.w < 0.0 ? -1.0 : 0.80 + 0.42 * fract(aS.w * 0.073)); vec2 uw = (aBk.xy - 0.5) * 2.5; vT = vec4(p.x / 64.0 + aS.w * 0.37, (uw.x * 9.0 + uw.y * 5.0) / 32.0 + aS.w * 0.31, uw);
float rim = 1.0 - smoothstep(0.60, 0.94, length(p.xy / vec2(326.0, 212.0))); vec2 b = abs(p.xy) - vec2(326.0, 210.0); vec2 q2 = p.xy * 0.001; float deep_ = p.z;

float other = abs(aNN.w) * 127.0 - 1.0, mine = 1.0 - step(0.5, abs(aS.w - 66.0)), his = 1.0 - step(0.5, abs(other - 66.0)), ph = uWave.x - p.x * uWave.y, f = fract(ph), now = wnow(f) * uWave.w, told = max(uLife.y, max(uLife.z, uLife.w)), arm = smoothstep(16.0, 44.0, p.x), hold = exp2(-dot(p - uSeam, p - uSeam) * 0.0019) * uLife.w;
vec2 lit = vec2(vS.w, 0.80 + 0.42 * fract(other * 0.073)), my = vec2(mine, his); lit *= mix(vec2(1.0), 0.34 + (0.92 - 0.30 * uLife.w) * my + 0.95 * hold, told); vX = vec3(lit, aNN.w); if (vS.w > 0.0) vS.w = lit.x; else vS.w = -mix(1.0, 0.45, told);
vG = vec4(uWave.w * smoothstep(0.0, 0.07, f) * exp2(-7.0 * f) * (1.0 - told) + mine * (0.26 * uLife.y + arm * (0.85 * uLife.z * smoothstep(0.0, 1.0, uLife.z * 1.9 - (p.x - 16.0) / 52.0) + 0.12 * uLife.w)) + 0.30 * hold, uLife.x * 0.045 + 0.35 * uWave.w * smoothstep(0.0, 0.05, f) * exp2(-9.0 * f) * (1.0 - told) + 2.6 * hold * hold, uLife.x * smoothstep(-8.0, -58.0, p.z) * 0.80, (uw.x * 9.0 + uw.y * 5.0) * 0.19635 + (vS.x - vS.y) * 0.37);
p.x += (wsum(ph) - wsum(uWave.x)) / uWave.y * uWave.z * uWave.w; p.yz += uw * vec2(11.0, 10.0) * (0.55 * uWave.z * now * step(0.0, aS.w));
p.z = mix(-14.0, p.z, uC.x) - 27.0 * smoothstep(-70.0, -4.0, max(b.x + 38.0 * (0.5 + 0.5 * sin(p.y * 0.19 + sign(p.x)) * sin(p.y * 0.071 + 2.0 * p.x / (abs(p.x) + 1.0))), b.y)); p = uE1 * p.x + uE2 * p.y + vec3(0.0, 0.0, p.z * uE3);
#ifdef LENS
{ const vec2 C0 = vec2(${PIT.lens.cell.at.map(x=>x.toFixed(1)).join(', ')}); vec2 o = p.xy - C0; float r = length(o); p.xy = C0 + o * min(1.0, ${(PIT.lens.cell.r*0.985).toFixed(2)} / max(r, 1e-3)); p.z = max(p.z, ${(-0.56*PIT.lens.cell.r).toFixed(1)}); }
#endif
`,
 last:`vOn *= mix(1.0, rim, uC.y) * (1.0 - uHaze * smoothstep(150.0, 262.0, length(q2 * vec2(820.0, 1150.0)))) * (1.0 - uPort * uAR * max(smoothstep(1.7, 2.3, length(vP.xy)), smoothstep(1.3, 1.8, vP.z))); { vec4 n1 = vec4(vN, 1.0); float op = 0.06 + 0.94 * aBk.z * aBk.z, r = length(q2) * uK.y / 3.3; r *= r; vAmb = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0) * (op / (1.0 - 0.85 * (1.0 - op) * vec3(0.28, 0.07, 0.05)) * uGain.y); vL = vec4(0.45 * d / (uPx * projectionMatrix[1][1] * length(A[0])) + 0.02, aBk.w, op, (0.10 + 0.90 / (1.0 + r * r)) * uK.w * uGain.w); }`,
 fhead:'uniform float uRun; uniform vec4 uC; uniform vec3 uCl, uCd; uniform sampler2D tSkin;'});
 own(celM,`void main() {
vec3 V = normalize(vV), N = normalize(vN); vec4 k = texture2D(tSkin, vT.xy); float aa = vL.x, bar = 0.0; mediump vec3 c; vec3 n;
if (vS.w > 0.0) {
float ph = vS.x * 0.5 + (k.r - 0.5) * 1.5 * uC.w, ${STRIPE}
vec2 e = vec2(vS.z / 8.2, (vT.z - 0.10) / 0.36), f = vec2(e.x * 0.5, e.y); float up = smoothstep(0.35, 0.70, vT.w), ee = dot(e, e), nu = (1.0 - smoothstep(0.30, 1.05, ee)) * up, po = dot(f, f), pol = max(nu, 0.6 * up * max(0.0, 1.0 - 0.55 * po * po));
float zig = 2.0 * sin(4.7 * vG.w) + 1.6 * sin(8.3 * vG.w + 2.0) + 0.9 * sin(2.1 * vG.w), big = 2.1 * uLife.x, dd = vS.y + (k.b - 0.5) * 10.0 * (1.0 - uLife.x) + big * clamp(zig, -1.0, 1.0), sl = abs(zig) < 1.0 ? big * 0.16 * (9.4 * cos(4.7 * vG.w) + 13.3 * cos(8.3 * vG.w + 2.0)) : 0.0, tone = dd * vX.z >= 0.0 ? vX.x : vX.y; dd = sign(dd) * max(abs(dd) * inversesqrt(1.0 + sl * sl), uLife.x * (abs(vS.y) - big)); bar = 1.0 - smoothstep(0.70 - 0.40 * uLife.x, 0.85 - 0.20 * uLife.x + 1.6 * aa, abs(dd));
z *= 1.0 - pol; dark = mix(uC.z * 0.92, dark, keep * (1.0 - 0.8 * pol));
c = mix(uCl, uCd, dark) * ((1.0 - 0.40 * z) * k.g * 1.4 * tone); c = mix(c, mix(vec3(0.30, 0.125, 0.165), vec3(0.150, 0.040, 0.105), uLife.x) * ((0.55 + 0.8 * k.g) * tone), nu * mix(0.85, 0.66, uLife.x));
c = mix(c, mix(vec3(0.055, 0.008, 0.014), vec3(0.50, 0.195, 0.145) * tone, uLife.x), bar * mix(0.88, 0.70, uLife.x)); float rim = (1.0 - smoothstep(0.9, 1.6, ee)) * up * uLife.x; n = N + vec3((0.20 * keep * (abs(fract(ph + 0.25) - 0.5) * 4.0 - 1.0) * (nu - 1.0) - 0.9 * clamp(dd, -1.0, 1.0) * bar) + 0.42 * e.x * rim, vec2(-N.z, N.y) * ((k.a - 0.5) * mix(0.55, 0.95, uLife.x)) + vec2(0.36 * e.y * rim, 0.0));
} else {
float q = vS.x / 8.2 - uRun * 1.1, i = floor(q), f = abs(q - i - 0.5) * 2.0, w = 0.62 + 0.30 * fract(i * 0.618), r = 1.0 - smoothstep(w - 0.16, w + 0.10, f);
c = mix(vec3(0.225, 0.052, 0.040), vec3(0.165, 0.010, 0.010), r); c = mix(c, mix(vec3(0.130, 0.024, 0.032), vec3(0.32, 0.018, 0.022), r), uLife.x) * -vS.w; n = N + vec3(0.45 * r * (q - i - 0.5) * smoothstep(0.2, 0.9, f), 0.0, 0.0);
}
n = normalize(n); float nv = clamp(dot(n, V), 0.0, 1.0), e1 = 1.0 - nv, e2 = e1 * e1; const vec3 W = 0.22 * vec3(1.0, 0.45, 0.3); vec3 own = c;
c *= uKeyC * clamp((vec3(dot(n, uKey)) + W) / (1.0 + W), 0.0, 1.0) * (vL.y * uGain.x) + vAmb;
c += textureLod(uEnv, 2.0 * nv * n - V, 1.3).rgb * ((mix(0.05, 0.024, uLife.x) + 0.42 * e2 * e2 * e1) * clamp(vL.z * 1.25 - e1 * (1.0 - vL.z), 0.0, 1.0) * (0.55 + 0.45 * vL.y) * uGain.z);
c += (own * 1.25 + vec3(0.075, 0.021, 0.010)) * vG.x + vec3(1.0, 0.66, 0.50) * (bar * vG.y) + vec3(0.02, 0.12, 0.12) * (uLife.x * e2 * e1 * vL.z); c = mix(c, vec3(0.005, 0.026, 0.029), vG.z);
c *= vL.w; ${SHOW}
}
`);return celM;};if(late())yield;
 const cel=add(G.cel,cells(near_),tis);if(late())yield;cel.renderOrder=-1;if(late())yield;
 const LN=PIT.lens;if(late())yield;const uLens={value:Array.from({length:4},()=>new THREE.Matrix4())};if(late())yield;const uOpen=val_(new THREE.Vector2());if(late())yield;const LENS_='uniform highp mat4 uLens[4]; uniform highp vec2 uOpen;\n#ifdef attribute\nattribute float aW;\n#endif\n';if(late())yield;
 const near2=Object.assign({},near_,{uC:val_(new THREE.Vector4(1,0,0.62,1)),uK:val_(new THREE.Vector4(0,0,0,1)),uLife:val_(new THREE.Vector4(1,1,0,0)),uWave:val_(new THREE.Vector4(0,1,0,0)),uE1:val_(new THREE.Vector3(1,0,0)),uE2:val_(new THREE.Vector3(0,1,0)),uE3:val_(1),uCl:val_(V3(CL2)),uCd:val_(V3(CD2)),uShow,uPort:val_(0),uHaze:val_(0)});if(late())yield;
 const lcel=(yield*(function*(){const g=new THREE.BufferGeometry();if(late())yield;g.setIndex(new THREE.BufferAttribute(G.lens,1));if(late())yield;yield*(function*(){for(const k in G.cel.attributes){if(late())yield;g.setAttribute(k,G.cel.attributes[k]);}})();if(late())yield;g.boundingSphere=G.cel.boundingSphere;if(late())yield;return add(g,cells(near2,{LENS:1}),lens);})());if(late())yield;
 const rings=(yield*(function*(){
 const P=[];if(late())yield;const N=[];if(late())yield;const C=[];if(late())yield;const M=[];if(late())yield;const W_=[];if(late())yield;const I=[];if(late())yield;const n=64;if(late())yield;const black=[0.040,0.036,0.034];if(late())yield;const hue=FX.lin(MUSCLE_DATA.colours.places[4]);if(late())yield;const pr=[[0,-0.66,.6,.4],[0.86,-0.66,.6,.4],[1.03,-0.50,.55,.5],[1.05,-0.10,.5,.55],[1.105,-0.070,.42,.6],[1.120,-0.045,.40,.6],[1.120,0.012,.38,.6],[1.108,0.032,.34,.6],[1.080,0.040,.36,.6],[1.035,0.038,.36,.6],[1.018,0.028,.34,.6],[1.010,0.010,.4,.4,1],[0.997,-0.014,.5,.3,1],[0.995,-0.05,.6,.3],[0.990,-0.10,.7,0,2],[0.985,-0.34,.7,0,2],[0.94,-0.50,.7,0,2],[0.80,-0.59,.7,0,2],[0.45,-0.62,.7,0,2],[0,-0.62,.7,0,2]];if(late())yield;
 yield*(function*(){for(let w=0;w<2;w++){if(late())yield;const o=P.length/3;yield*inTurn(pr,function*([r,z,ro,me,k],j){const a=pr[Math.max(0,j-1)],b=pr[Math.min(pr.length-1,j+1)],l=Math.hypot(b[1]-a[1],b[0]-a[0])||1,c=k===1?hue.map(x=>0.5*x):k===2?(w?[0.040,0.012,0.012]:[0.006,0.034,0.037]).map(x=>x*(0.12+0.88*(1-r)**0.7)):black,op=k===2?0.08:1;
 for(let i=0;i<n;i++){if(late8())yield;const t=2*Math.PI*i/n;P.push(r*Math.cos(t),r*Math.sin(t),z);N.push((b[1]-a[1])/l*Math.cos(t),(b[1]-a[1])/l*Math.sin(t),-(b[0]-a[0])/l);C.push(...c);M.push(ro,me,op,k===2?0.25:1);W_.push(w);if(j+1<pr.length){const e=o+j*n+i,f=o+j*n+(i+1)%n;I.push(e,f,e+n,f,f+n,e+n);}}});}})();if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(late())yield;g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));if(late())yield;g.setAttribute('aMat',new THREE.Float32BufferAttribute(M,4));if(late())yield;g.setAttribute('aW',new THREE.Float32BufferAttribute(W_,1));if(late())yield;g.setIndex(I);if(late())yield;
 return add(g,FX.solid(set,{geo:g,uniforms:{uLens,uOpen},head:LENS_,move:'int w = int(aW + 0.5); mat4 L = uLens[w]; p = (L * vec4(p, 1.0)).xyz; n = normalize(mat3(L) * n); on = uOpen[w] > 0.01 ? 1.0 : 0.0;',body:'if (vBake.x < 0.5) { m.emi = m.col; m.rough = 1.0; }   // (the drum: dark, with a pool of light at its back)\n'}),lens);
 })());if(late())yield;
 const beam=(yield*(function*(){
 const P=[];if(late())yield;const W_=[];if(late())yield;const I=[];if(late())yield;const n=56;if(late())yield;const rows=[0,0.02,0.05,0.12,0.35,1];if(late())yield;yield*(function*(){for(let w=0;w<2;w++){if(late())yield;for(let q=0;q<rows.length;q++){if(late8())yield;for(let i=0;i<n;i++){if(late8())yield;const t=2*Math.PI*i/n,e=P.length/3,f=i+1<n?e+1:e+1-n;P.push(Math.cos(t),Math.sin(t),rows[q]);W_.push(w);if(q+1<rows.length)I.push(e,f,e+n,f,f+n,e+n);}}}})();if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('aW',new THREE.Float32BufferAttribute(W_,1));if(late())yield;g.setIndex(I);if(late())yield;
 const m=FX.over(FX.solid(set,{geo:g,side:THREE.DoubleSide,uniforms:{uLens,uOpen},head:LENS_+'varying vec3 vR, vIn;\n',move:'int w = int(aW + 0.5); mat4 L = uLens[w]; vec3 a = (uLens[w + 2] * vec4(p.xy, 0.0, 1.0)).xyz, b = (L * vec4(p.xy * 1.07, -0.07, 1.0)).xyz; vR = vec3(p.z, p.z * distance(a, b), uOpen[w]); p = mix(a, b, p.z); vIn = transpose(mat3(L)) * (p - L[3].xyz) / dot(L[0].xyz, L[0].xyz); on = uOpen[w] > 0.01 ? 1.0 : 0.0;'}));if(late())yield;
 own(m,`void main() { if (vIn.z > -0.70 && dot(vIn.xy, vIn.xy) < 1.1) discard;
vec3 V = normalize(vV), N = normalize(cross(dFdx(vP), dFdy(vP))); float e = 1.0 - abs(dot(N, V)), px = fwidth(vR.y), a = 0.040 + 0.26 * e * e * e, r = 1.0 - smoothstep(0.0045, 0.0045 + 1.5 * px + 0.001, vR.y); a = max(a, 0.95 * r) * smoothstep(0.0, 0.25, vR.z) * vOn; gl_FragColor = vec4(fxFin(vec3(0.78, 0.90, 0.88)) * a, a * mix(0.7, 1.0, r)); }
`);if(late())yield;const e=add(g,m,lens);if(late())yield;e.renderOrder=43;if(late())yield;return e;
 })());if(late())yield;
 const plate=(yield*(function*(){
 const P=[0,0,1];if(late())yield;const I=[];if(late())yield;const m=64;if(late())yield;const R=[[215,132,1],[300,184,0],[420,330,0],[560,540,0],[800,800,0],[1100,1100,0],[1500,1500,0],[1900,1900,0]];if(late())yield;
 yield*inTurn(R,function*([a,b,k],i){const sq=i<3?1:i===3?0.5:0;for(let j=0;j<m;j++){if(late8())yield;const t=2*Math.PI*(j+0.5)/m,c=Math.cos(t),s=Math.sin(t),l=Math.max(Math.abs(c),Math.abs(s)),f=lerp(1,1/l,sq);P.push(a*c*f,b*s*f,k);}});
 yield*(function*(){for(let j=0;j<m;j++){if(late())yield;const n=(j+1)%m;I.push(0,1+j,1+n);for(let i=0;i+1<R.length;i++){if(late8())yield;const a=1+i*m+j,b=1+i*m+n;I.push(a,a+m,b,b,a+m,b+m);}}})();if(late())yield;
 const pos=new Float32Array(P.length);if(late())yield;const dip=new Float32Array(P.length/3);if(late())yield;yield*(function*(){for(let i=0;i<dip.length;i++){if(late())yield;const x=P[3*i],y=P[3*i+1];pos[3*i]=x;pos[3*i+1]=y;pos[3*i+2]=1000*PIT.bend(F0.bend,x/1000,y/1000);dip[i]=P[3*i+2];}})();if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.BufferAttribute(pos,3));if(late())yield;g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(pos,(x,i)=>(i%3===2?1:0)),3));if(late())yield;g.setAttribute('aPit',new THREE.BufferAttribute(dip,1));if(late())yield;g.setIndex(I);if(late())yield;
 const e=FX.solid(set,{geo:g,uniforms:near_,head:'#ifdef attribute\nattribute float aPit; uniform vec4 uC, uK; uniform vec3 uE1, uE2; uniform float uShow, uPort, uHaze;\n#endif\nvarying vec4 vQ;',move:'on = uHaze > 0.98 ? 0.0 : 1.0; vQ = vec4(p.xy, 0.0, aPit * uC.x); p = uE1 * p.x + uE2 * p.y + vec3(0.0, 0.0, p.z - 60.0 * vQ.w);',last:PORT+' vOn *= 1.0 - uHaze; vQ.z = d / (uPx * projectionMatrix[1][1] * length(A[0]));',fhead:'uniform vec4 uC, uK, uLife; uniform vec3 uCl, uCd; uniform sampler2D tSkin;\n'+DEEPS+POOL});if(late())yield;
 own(e,`void main() {
vec2 q = vQ.xy * 0.001; vec3 c = deep(q, vQ.z * 0.001); float aa = 0.45 * vQ.z + 0.02, st = (1.0 - smoothstep(0.36, 0.52, length(q))) * (1.0 - smoothstep(0.35, 0.8, aa));
if (st > 0.0) { vec4 k = texture2D(tSkin, vQ.xy * vec2(0.015625, 0.028)); float ph = vQ.x * 0.5 + (k.r - 0.5) * 1.5 * uC.w, ${STRIPE} c *= mix(vec3(1.0), mix(uCl, uCd, dark) * ((1.0 - 0.40 * z) * k.g * 1.58) / (0.62 * uCd + 0.353 * uCl), st); }
c *= pool(q) * (1.0 - 0.96 * smoothstep(0.25, 1.0, vQ.w)) * uGain.w; ${SHOW}
}
`);if(late())yield;return add(g,e,tis);
 })());if(late())yield;
 const DEF='A = uE1 * A.x + uE2 * A.y + vec3(0.0, 0.0, A.z * uE3); B = uE1 * B.x + uE2 * B.y + vec3(0.0, 0.0, B.z * uE3);';if(late())yield;
 const col=(yield*FX.threads.bits(set,G.fib.map((pts,i)=>({pts,w:0.13+0.12*((i*7)%5)/5,col:'#d9b9a4',light:0.4+0.3*((i*3)%4)/4})),{light:0.5,minPx:0.4,move:DEF,head:'#ifdef attribute\nuniform vec3 uE1, uE2; uniform float uE3;\n#endif\n',uniforms:{uE1,uE2,uE3}}));if(late())yield;tis.add(col);if(late())yield;
 const Q=m=>{const a=new THREE.Matrix4();a.set(m[0][0],m[0][1],m[0][2],0,m[1][0],m[1][1],m[1][2],0,m[2][0],m[2][1],m[2][2],0,0,0,0,1);return new THREE.Quaternion().setFromRotationMatrix(a);};if(late())yield;const rx=a=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),a*Math.PI/180);if(late())yield;const rz=a=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),a*Math.PI/180);if(late())yield;
 const q0=Q(W.M0);if(late())yield;const q1=Q(W.M1);if(late())yield;const qf=Q([al.toArray(),ac.toArray(),ou.toArray()]);if(late())yield;const ry=a=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),a*Math.PI/180);if(late())yield;const qw=ry(-24).multiply(rx(-56)).multiply(rz(14)).multiply(q1);if(late())yield;const ql=new THREE.Quaternion().setFromUnitVectors(ou.clone().applyQuaternion(qw).normalize(),new THREE.Vector3(0.10,0.10,0.99).normalize()).multiply(qw);if(late())yield;
 const PV=new THREE.Vector3(8,6,52);if(late())yield;const at0=PV.clone().applyQuaternion(q0).sub(V3(W.centre)).multiplyScalar(W.k);if(late())yield;const K0=W.k;if(late())yield;const UM=0.0152;if(late())yield;const BIG=Math.log(UM*1000/K0);if(late())yield;const IN=Math.log(ST.pitch/(2*UM));if(late())yield;
 const P1={q:q1,at:new THREE.Vector3(0.0,-0.12,0.0),k:K0*1.10};if(late())yield;const P2={q:qw,at:new THREE.Vector3(-0.02,0.05,-0.1),k:K0*1.24};if(late())yield;const q3=ry(-10).multiply(q0);if(late())yield;const P3={q:q3,at:PV.clone().applyQuaternion(q3).sub(V3(W.centre)).multiplyScalar(K0*LN.heart.k).add(V3(LN.heart.at)),k:K0*LN.heart.k};if(late())yield;const P4={q:ql,at:new THREE.Vector3(0,0,0.1),k:K0*4.4};if(late())yield;
 const q=new THREE.Quaternion();if(late())yield;const p=new THREE.Vector3();if(late())yield;const w=new THREE.Vector3();if(late())yield;const pv=new THREE.Vector3();if(late())yield;const sc=new THREE.Vector3();if(late())yield;const a=new THREE.Vector3();if(late())yield;const one=new THREE.Vector3(1,1,1);if(late())yield;const e1_=new THREE.Vector3();if(late())yield;const e2_=new THREE.Vector3();if(late())yield;const aF=F.clone().sub(PV).applyQuaternion(q0).multiplyScalar(K0).add(at0);if(late())yield;
 const SPOT={heart:[0,0,0],cell:[0,0,0],seam:[0,0,0],wall:[0,0,0],layers:[0,0,0],tip:[0,0,0],lens0:[0,0,0],lens1:[0,0,0],thick:[0,0,0],thin:[0,0,0],spring:[0,0,0]};if(late())yield;const CV=SETS.heart.curves;if(late())yield;const B={c:0,w:0,a:0,v:0,s:0,p:0};if(late())yield;
 lens.matrixAutoUpdate=true;if(late())yield;yield*(function*(){for(const e of[lay,pit,eng,eng2,lcel]){if(late())yield;e.matrixAutoUpdate=false;}})();if(late())yield;const ONE_Q=new THREE.Quaternion();if(late())yield;const halo=FX.glow(set,1,{light:1,fall:7});if(late())yield;hrt.add(halo);if(late())yield;{const c=F.clone().addScaledVector(ou,1.5);if(late())yield;halo.at.iPos.set([c.x,c.y,c.z,19]);if(late())yield;halo.at.iCol.set([255,190,90,255]);}if(late())yield;
 const LM=uLens.value;if(late())yield;const lq=new THREE.Quaternion();if(late())yield;const le=new THREE.Euler(0,0,0,'YXZ');if(late())yield;const l0=new THREE.Vector3();if(late())yield;const l1=new THREE.Vector3();if(late())yield;const l2=new THREE.Vector3();if(late())yield;const lm=new THREE.Matrix4();if(late())yield;const UZ=new THREE.Vector3(0,0,1);if(late())yield;const CELL=new THREE.Matrix4().makeScale(1/LN.cell.r,1/LN.cell.r,1/LN.cell.r).multiply(new THREE.Matrix4().makeTranslation(-LN.cell.at[0],-LN.cell.at[1],0));if(late())yield;const ENG=new THREE.Matrix4().compose(new THREE.Vector3(0,0,LN.engine.z),ry(LN.engine.yaw).multiply(rx(LN.engine.pit)),new THREE.Vector3(LN.engine.k,LN.engine.k,LN.engine.k));if(late())yield;const MIRROR=new THREE.Matrix4().makeScale(-1,1,1);if(late())yield;
 function windows(v){
 spotIn(l0,go(w,F,G.atF));l2.copy(ou).applyQuaternion(q);lq.setFromUnitVectors(UZ,l2);LM[2].compose(l0.addScaledVector(l2,0.012),lq,sc.setScalar(LN.mark[0]));
 for(let i=0;i<2;i++){
 const e=i?s01((v-0.42)/0.58):s01(v/0.55),f=1-e,c=LN.at[i];if(i)l0.set(...LN.from).applyMatrix4(LM[0]);
 l1.set(f*f*l0.x+2*f*e*(0.5*(l0.x+c[0]))+e*e*c[0],f*f*l0.y+2*f*e*(0.3*l0.y+0.7*c[1])+e*e*c[1],f*f*l0.z+2*f*e*(c[2]+0.12)+e*e*c[2]);le.set(-0.7*Math.atan2(0.3-l1.y,3.5-l1.z),0.85*Math.atan2(0.25-l1.x,3.5-l1.z),0);lq.setFromEuler(le);
 LM[i].compose(l1,lq,sc.setScalar(LN.r[i]*Math.max(e,0.02)));if(i)LM[3].compose(l0,lq,sc.setScalar(LN.mark[1]));uOpen.value.setComponent(i,e);
 }
 lcel.matrix.multiplyMatrices(LM[0],CELL);eng.matrix.multiplyMatrices(LM[1],ENG);eng2.matrix.multiplyMatrices(eng.matrix,MIRROR);lcel.matrixWorldNeedsUpdate=eng.matrixWorldNeedsUpdate=eng2.matrixWorldNeedsUpdate=true;
 }
 const TIMES=[0,1].map(i=>{const x=1000*LN.r[i]/(i?1/LN.engine.k:LN.cell.r)/(K0*LN.heart.k),d=Math.pow(10,Math.floor(Math.log10(x)));return fmt(Math.round(x/d)*d);});if(late())yield;
 const MR=FX.moodOf(set.mood={top:'#030706',low:'#010302',pool:'#234a3e',size:1.12,up:0.04});if(late())yield;const M0_=MR.slice();if(late())yield;const M1_=FX.moodOf({top:'#04191d',low:'#01080a',pool:'#114c50',size:1.05,up:0.05}).slice();if(late())yield;
 function spot(o,x,y,z){a.set(x,y,z).applyMatrix4(hrt.matrix);o[0]=a.x*root.scale.x+root.position.x;o[1]=a.y*root.scale.x+root.position.y;o[2]=a.z*root.scale.x+root.position.z;}
 function spotIn(o,v){return o.copy(v).applyMatrix4(hrt.matrix);}
 function spotL(o,v){o[0]=v.x*root.scale.x+root.position.x;o[1]=v.y*root.scale.x+root.position.y;o[2]=v.z*root.scale.x+root.position.z;}
 function near(o,x,y,z){o[0]=tis.matrix.elements[0]*x;o[1]=tis.matrix.elements[0]*y;o[2]=tis.matrix.elements[0]*z+tis.matrix.elements[14];}
 const OUT=SETS.heart.out;if(late())yield;const SLOW=SETS.heart.slow;if(late())yield;
 function update(S,t){
 CV(B,t,S.heart_rate,SLOW(S.heart_slow));const cl0=clamp(S.heart_cells,0,1),cl=OUT(cl0),h=s01(S.heart_home),op=clamp(S.heart_cut,0,1),sh=S.heart_a===undefined?1:S.heart_a,life=clamp(S.heart_life,0,1),wr=s01(S.heart_wring),ln=s01(S.heart_in),ly=s01(S.heart_layers),wi=clamp(S.heart_window,0,1),tell=S.heart_tell;
 {const dim=1-0.62*life*s01((cl-0.76)/0.12);for(let i=0;i<11;i++)MR[i]=lerp(M0_[i],M1_[i],life*(1-h))*(i<9?dim:1);}
 uB.value.set(B.c,B.w*(1+1.0*wr),B.a,B.p);uV.value.set(B.v,B.s);
 const e1=s01(op/0.6),sweep=clamp((op-0.25)/0.75,0,1),cutting=sweep>0&&sweep<1;{const f=1-sweep;uCut.value=sweep>0?106*f*(0.55+0.45*f*f):199;}
 const near_k=Math.exp(BIG*cl),fr=s01(cl*2.2);
 q.slerpQuaternions(q0,q1,e1).slerp(qw,wr).slerp(q3,ln).slerp(ql,ly);p.copy(at0).lerp(P1.at,e1).lerp(P2.at,wr).lerp(P3.at,ln).lerp(P4.at,ly);pv.copy(PV).lerp(F,ly);if(ly>0)pv.add(go(w,F,G.atF).sub(F).multiplyScalar(0.7*ly));
 let k=Math.exp(lerp(lerp(lerp(lerp(Math.log(K0),Math.log(P1.k),e1),Math.log(P2.k),wr),Math.log(P3.k),ln),Math.log(P4.k),ly))*near_k;if(fr>0)q.slerp(qf,fr);
 if(cl>0){const f=1-s01(cl/0.5);go(w,FP,G.at);a.copy(FP);w.lerp(a,f);a.copy(aF).multiplyScalar(f);w.applyQuaternion(q).multiplyScalar(-k);p.copy(a).add(w);}else{w.copy(pv).applyQuaternion(q).multiplyScalar(k);p.sub(w);}
 const zo=s01((cl-0.55)/0.45)*lerp(-1.25,0.55,s01((sh-0.25)/0.4)),close=cl>=NEAR;p.z+=zo;
 hrt.matrix.compose(p,q,sc.setScalar(k));hrt.matrixWorldNeedsUpdate=true;
 root.visible=!close;root.scale.setScalar(lerp(1,J.home.s,h)*(h>0.5?lerp(0.84,1,sh):1));root.position.set(J.home.at[0]*h,J.home.at[1]*h,J.home.at[2]*h);{const e=s01((h-0.72)/0.28);root.rotation.y=Math.PI/180*(J.home.yaw*e-30*s01(h/0.7)*(1-e));}
 const size=k*root.scale.x;uShow.value=s01((sh-0.6)/0.4);uPort.value=Math.max(Math.min(1,cl*8),ly);uK.value.set(Math.min(size,0.05),cl>0.02?k:0,s01((Math.log(near_k)-1.5)/1.6),lerp(1,0.88,s01((0.90-cl)/0.09)));uTint.value.set(0.03,0.22,0.24).multiplyScalar(0.4*life*(1-h));
 const st=cl>0?s01((cl-0.03)/0.16):0,ho=Math.max(st,ly),hole=ho>0.01;{const H_=st>=ly?PIT.pit:PIT.lay,o=H_.holes[0];uPit.value.set(o[2],o[3],o[5],o[6]);uMid.value.set(o[0],o[1],H_.thin);uTear.value.set(Math.cos(o[4]*Math.PI/180),Math.sin(o[4]*Math.PI/180),hole?1/ho:0,o[7]);}
 pit.visible=st>0.01;lay.visible=ly>0.01&&!pit.visible;if(hole){const g=Math.max(0.02,ho),o=pit.visible?pit:lay;go(a,F,G.atF).multiplyScalar(1-g);o.matrix.compose(a,ONE_Q,sc.setScalar(g));o.matrixWorldNeedsUpdate=true;}
 extB.visible=cutting;extC.visible=hole&&!cutting;extA.visible=!hole&&!cutting;innA.visible=sweep>=1;innB.visible=cutting;val.visible=sweep>0;
 G.ext.setDrawRange(sweep>=1?3*D.ext.frontTris:0,Infinity);G.int.setDrawRange(sweep>=1?3*D.int.frontTris:0,Infinity);G.val.setDrawRange(sweep>=1?3*D.val.frontTris:0,Infinity);
 const gh=S.heart_ghost,open=s01((op-0.8)/0.2);uGhost.value=clamp(gh,0,1)*open;shell.visible=uGhost.value>0.004;uMark.value=clamp(gh-1,0,1)*open;
 const cd=clamp((S.heart_wring-0.45)/0.55,0,1)*(1-s01(ln*2.5));bands.visible=cd>0.01;uFib.value.set(cd,B.c);
 lens.visible=wi>0.004;if(lens.visible){
 const l=lerp(1.35,1.05,B.c),c=B.c;near2.uE1.value.set(1-0.13*c,0,0);near2.uE2.value.set(0,1+0.06*c,0);near2.uE3.value=1+0.06*c;near2.uC.value.z=0.62/(1-0.13*c);near2.uRun.value=t;windows(wi);lcel.visible=uOpen.value.x>0.01;eng.visible=eng2.visible=uOpen.value.y>0.01;uEng.value.set(l,s01(S.heart_motor),s01(S.heart_gold),t);uFar.value=0.6;
 for(let i=0;i<2;i++)spotL(SPOT['lens'+i],l1.set(i?-0.62:-0.95,i?-1.17:1.30,0).applyMatrix4(LM[i]));for(const[n,x,y,z]of LABS)spotL(SPOT[n],l1.set(x<-1?-l+0.12:x,y,z).applyMatrix4(eng.matrix));
 }
 halo.visible=h>0.004&&S.heart_gold>0.01;if(halo.visible)halo.material.uniforms.uLine.value.x=0.15*s01(S.heart_gold)*(1-0.45*B.c)*s01(3*h)*(1+3.2*h);
 tis.visible=close;if(close){
 const inw=Math.exp(IN*(1-s01((sh-0.15)/0.85))),s=UM*near_k/Math.exp(BIG)*inw,b=s01((cl-NEAR)/0.08),c=B.c,look=s01((sh-0.3)/0.6),one_=1-life;tis.matrix.makeScale(s,s,s);tis.matrix.elements[14]=zo;tis.matrixWorldNeedsUpdate=true;
 go(w,FP,G.at);go(e1_,FA,G.atA).sub(w).multiplyScalar(0.5).applyQuaternion(qf);go(e2_,FC,G.atC).sub(w).multiplyScalar(0.5).applyQuaternion(qf);uE1.value.copy(e1_).lerp(a.set(1-0.13*c*one_,0,0),b);uE2.value.copy(e2_).lerp(a.set(0,1+0.06*c*one_,0),b);uE3.value=1+0.06*c*(1-life*b);
 uWave.value.set((t*S.heart_rate/60)%1,1/1050,0.15,life*b);uLife.value.set(life,clamp(tell,0,1)*(1-clamp(tell-1,0,1)),clamp(tell-1,0,1)*(1-clamp(tell-2,0,1)),clamp(tell-2,0,1)*(1-clamp(tell-3,0,1)));
 uHaze.value=life*s01((cl-NEAR-0.005)/0.075);uC.value.set(s01((cl-NEAR-0.01)/0.08),1-s01((sh-0.6)/0.4),0.62/(1-0.13*c*b*one_),0.1+0.9*look);uCl.value.fromArray(CL0).lerp(a.fromArray(CL1),look).lerp(a.fromArray(CL2),life);uCd.value.fromArray(CD0).lerp(a.fromArray(CD1),look).lerp(a.fromArray(CD2),life);uRun.value=t;col.visible=cl>0.8;plate.visible=sh>0.6;
 near(SPOT.cell,0,-19,4);near(SPOT.seam,uSeam.value.x+3,uSeam.value.y-1,14);
 }
 fx.gain(1.12,1,0.72);spot(SPOT.heart,10,20,50);spot(SPOT.wall,-36,0,40);spot(SPOT.tip,-8,2,-4);SPOT.tip[0]+=0.06;SPOT.tip[1]-=0.14;if(ly>0)spot(SPOT.layers,F.x+ac.x*-17,F.y+ac.y*-17,F.z+ac.z*-17);
 }
 const LABS=[['thick',-0.42,0.30,0.86],['thin',-0.95,0.52,0.72],['spring',-2,-0.74,0.90]];if(late())yield;const FA=FP.clone().addScaledVector(al,2);if(late())yield;const FC=FP.clone().addScaledVector(ac,2);if(late())yield;
 function go(o,P,g){const x0=P.x+g[0]*B.c,y0=P.y+g[1]*B.c,r=-g[3]*Math.PI/180*uB.value.y,c=Math.cos(r),s=Math.sin(r);return o.set(x0*c-y0*s+g[4]*B.a,x0*s+y0*c+g[5]*B.a,P.z+g[2]*B.c+g[6]*B.a);}
 const lens_=i=>({text:()=>[T('lbl.lens'+i,TIMES[i]),''],at:'lens'+i,alpha:S=>s01(5*S.heart_window-(i?4:2))*(1-s01(4*S.heart_home))});if(late())yield;
 const lab=(key,at,alpha,minor)=>({text:()=>[T(key),''],at,alpha,minor:!!minor});if(late())yield;const VIEW={cells:{heart_cells:0.89,heart_life:1},wall:{heart_layers:1},open:{heart_cut:1,heart_ghost:2},twist:{heart_wring:1}};if(late())yield;
 return Object.assign(set,{
 params:{heart_cells:0,heart_rate:62,heart_cut:0,heart_ghost:0,heart_gold:0,heart_home:0,heart_life:0,heart_tell:0,heart_slow:0,heart_wring:0,heart_window:0,heart_in:0,heart_motor:0,heart_layers:0},update,
 cam:{default:[6,6,3.7,0,-0.09,0],cells:ST.view,net:[30,30,3.3,-0.24,0.02,0],wall:[16,14,3.5,0,0,0],heart:[6,6,3.7,0,-0.09,0],open:[4,6,3.7,0,-0.05,0],twist:[4,0,3.6,0,0,0],lens:[4,5,3.7,0,0,0],home:J.home.view},
 anchors:Object.fromEntries(Object.keys(SPOT).map(k=>[k,()=>SPOT[k]])),
 labels:[lab('lbl.heartcell','cell',S=>s01(10*S.heart_cells-7.8)*(1-s01(3*(S.heart_tell-1))),true),lab('lbl.wall','wall',S=>s01(3*S.heart_cut-2)*(1-S.heart_home)),lab('lbl.tip','tip',S=>s01(3*S.heart_wring-2)*(1-s01(3*S.heart_in)),true),lab('lbl.titin','spring',S=>s01(3*S.heart_gold-1)*s01(4*S.heart_window-3)),lens_(0),lens_(1),lab('lbl.layers','layers',S=>s01(3*S.heart_layers-2))],
 controls:[{key:'view',label:T('ctl.view'),options:[['heart',T('ctl.heart.heart')],['twist',T('ctl.heart.twist')],['open',T('ctl.heart.open')],['wall',T('ctl.heart.wall')],['cells',T('ctl.heart.cells')]]},{key:'rate',label:T('ctl.heart.rate'),options:[['rest',T('ctl.heart.rest')],['run',T('ctl.heart.run')],['sleep',T('ctl.heart.sleep')],['slow',T('ctl.heart.slow')]]},{key:'gold',label:T('lbl.titin'),options:[['off',T('ctl.off')],['on',T('ctl.on')]]}],
 explore(c){const g=c.gold==='on'&&c.view==='heart'?1:0;return Object.assign({heart_cells:0,heart_cut:0,heart_ghost:0,heart_wring:0,heart_life:1,heart_tell:0,heart_slow:0,heart_layers:0,heart_window:g,heart_in:g,heart_motor:g,heart_gold:g,heart_home:0,heart_rate:c.rate==='run'?130:c.rate==='sleep'?48:c.rate==='slow'?15:62},VIEW[c.view]);},
 });
});
(()=>{
 const smooth=(X,Y)=>{const n=X.length,d=[],m=[],o=new Float32Array(461);for(let i=0;i<n-1;i++)d.push((Y[i+1]-Y[i])/(X[i+1]-X[i]));for(let i=0;i<n;i++)m.push(i===0||i===n-1||d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]));for(let k=0,i=0;k<=460;k++){const x=2*k;while(i<n-2&&x>X[i+1])i++;const h=X[i+1]-X[i],t=Math.min(1,(x-X[i])/h),u=t*t,v=u*t;o[k]=(2*v-3*u+1)*Y[i]+(v-2*u+t)*h*m[i]+(3*u-2*v)*Y[i+1]+(v-u)*h*m[i+1];}return o;};
 const C=smooth([0,50,90,160,240,320,360,440,500,580,660,790,890,920],[0,0,0.10,0.55,0.85,0.99,1,1,0.62,0.28,0.20,0.17,0,0]),TW=smooth([0,50,100,200,300,360,400,440,520,620,920],[0,-0.08,0.12,0.65,0.97,1,0.80,0.52,0.14,0.02,0]);
 const AT=smooth([0,20,780,855,920],[0.12,0,0,1,0.12]),AV=smooth([0,30,440,500,560,660,770,840,905,920],[0.10,0,0,1,0.92,0.42,0.36,0.88,0.22,0.10]),SL=smooth([0,70,110,320,400,920],[0,0,1,0.85,0,0]),PU=smooth([0,90,250,420,920],[0.06,0,1,0.62,0.06]);
 const at=(c,x)=>{const i=Math.min(459,x|0),f=x-i;return c[i]+(c[i+1]-c[i])*f;},RATES=[48,62,130];
 const mono=(X,Y)=>{const n=X.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((Y[i+1]-Y[i])/(X[i+1]-X[i]));for(let i=0;i<n;i++)m.push(i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]));return x=>{let i=0;if(x<=X[0])return Y[0];if(x>=X[n-1])return Y[n-1];while(x>X[i+1])i++;const h=X[i+1]-X[i],t=(x-X[i])/h,u=t*t,v=u*t;return(2*v-3*u+1)*Y[i]+(v-2*u+t)*h*m[i]+(3*u-2*v)*Y[i+1]+(v-u)*h*m[i+1];};};
 const PIT=SETS.heart.pit={deep:2.6,bend:(b,u,v)=>b[0]*u*u+b[1]*u*v+b[2]*v*v+b[3]*u+b[4]*v,
 pit:{light:[-0.62,0.66],thin:9,holes:[[0.5,-0.3,10.4,7.6,-101,1.3,0.20,1.3,0,4,0.17],[-0.5,0.3,6.9,5.1,-76,4.1,0.20,1.5,0.85,3,0.15],[0.2,-0.15,3.4,2.5,-50,7.7,0.145,0.9,1.55,3,0.11],[0,0,1.36,0.97,-25,2.9,0.075,0.30,2.1,3,0.06]]},
 lay:{light:[-0.55,0.80],thin:1.5,holes:[[0,0,13.4,11.8,-101,3.3,0.16,0.12,0,4,0.30],[0,0,9.9,8.7,-64,6.1,0.16,0.12,2.2,4,0.30],[0,0,6.4,5.6,-27,9.7,0.16,0.12,4.5,4,0.30]],floor:[10,6.8]},
 lens:{at:[[-0.42,0.44,0.10],[0.42,-0.02,0.20]],r:[0.265,0.46],mark:[0.030,0.045*0.265],from:[0.34,0.02,0.20],cell:{at:[9,5],r:62},engine:{k:0.66,z:-0.42,yaw:20,pit:8},heart:{k:0.60,at:[-0.48,-0.40,-0.12]}}},ROOM=SETS.heart.room={w:160,h:152,d:0.8,x0:-64,y0:-4};
 const BANDS={most:20,apart:9.2,least:46};
 SETS.heart.out=mono([0,0.14,0.30,0.48,0.64,0.78,0.89,1],[0,0.10,0.28,0.39,0.52,0.74,0.89,1]);
 const T0=202.4,LEN=13.6,beatAt=mono([202.4,203.9,205.3,205.9,206.25,207.35,208.5,209.0,209.25,210.3,210.8,211.5,212.0,213.1,213.4,214.0,214.6,216],[T0*62/60,210,210.42,210.68,211,211.40,211.47,211.75,212,212.39,212.42,212.68,213,213.39,213.42,213.68,214,(T0+LEN)*62/60-8]);
 SETS.heart.slow=v=>{if(!(v>0))return 0;if(v>=1)return-8;const t=T0+LEN*(0.5-Math.sin(Math.asin(1-2*v)/3));return beatAt(t)-t*62/60;};
 SETS.heart.curves=(o,t,rate,off=0)=>{
 if(rate<40){t*=15/62;rate=62;}
 let r=RATES[0];for(let i=1;i<3;i++)if(Math.abs(RATES[i]-rate)<Math.abs(r-rate))r=RATES[i];if(Math.abs(r-rate)<0.5)r=rate;
 const T=60000/r,x=t*r/60+off,ms=(x-Math.floor(x))*T,sy=440*Math.sqrt(T/920),q=ms<sy?440*ms/sy:440+480*(ms-sy)/(T-sy),i=Math.min(460,Math.max(0,q/2));
 o.c=at(C,i);o.w=at(TW,i);o.a=at(AT,i);o.v=at(AV,i);o.s=at(SL,i);o.p=at(PU,i);return o;
 };
 const cols=(u,n,c,sum=true)=>{const r=new Int32Array(n*c);for(let k=0;k<c;k++){let v=0;const a=2*k*n,b=a+n;for(let i=0;i<n;i++){const z=u[a+i]|u[b+i]<<8,d=(z>>>1)^-(z&1);v=sum?v+d:d;r[i*c+k]=v;}}return r;};
 const index=(u,m)=>{const o=new Uint16Array(m);let h=0;for(let i=0;i<m;i++){const v=h-(u[i]|u[m+i]<<8);o[i]=v;if(v===h)h++;}return o;};
 const oct=(x,y,z,o,i)=>{const s=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=s;y/=s;if(z<0){const a=(1-Math.abs(y))*(x<0?-1:1),b=(1-Math.abs(x))*(y<0?-1:1);x=a;y=b;}o[i]=Math.round(32767*x);o[i+1]=Math.round(32767*y);};
 function*tile(out){
 const W=256,H=512,o=new Uint8Array(4*W*H),hsh=(i,j,s)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,1274126177);h=Math.imul(h^(h>>>13),1103515245);return((h^(h>>>16))>>>0)/4294967296;};
 const vno=(x,y,px,py,s)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const i1=(i+1)%px,j1=(j+1)%py,a=hsh(i%px,j%py,s),b=hsh(i1,j%py,s),c=hsh(i%px,j1,s),d=hsh(i1,j1,s);return(a+(b-a)*f)*(1-g)+(c+(d-c)*f)*g;};
 const hi=new Float32Array(W*H),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
 for(let j=0;j<H;j++){
 const v=(j+0.5)/H,step=Math.floor(vno(v*16,0.5,16,1,7)*6);
 for(let i=0;i<W;i++){
 const u=(i+0.5)/W,k=4*(j*W+i),my=vno(v*36,u*3,36,3,1),my2=vno(v*13,u*2,13,2,2),fine=vno(v*109,u*3,109,3,3),l=v*20+0.6*my2,ln=sm(0.30,0.46,Math.abs(l-Math.floor(l)-0.5));
 o[k]=255*(0.5+(0.13*(my-0.5)+1.3*(my2-0.5))/1.5);o[k+1]=255*(0.70+0.34*my+0.30*fine)*(1-0.38*ln)/1.4;o[k+2]=255*(0.5+(step-2.5)/5);hi[j*W+i]=0.6*my+0.35*fine-0.55*ln;
 }
 if((j&31)===31)yield;
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)o[4*(j*W+i)+3]=255*Math.min(1,Math.max(0,0.5+1.1*(hi[((j+1)%H)*W+i]-hi[((j+H-1)%H)*W+i])));
 out.skin=o;
 }
 function*make(){
 const A=n=>MODELS.arr('heart',n),D=MODELS.meta('heart'),out={},geo=(m,ix,at)=>{const g=new THREE.BufferGeometry();g.setIndex(new THREE.BufferAttribute(ix,1));for(const k in at)g.setAttribute(k,new THREE.BufferAttribute(at[k][0],at[k][1],!!at[k][2]));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);return g;};
 const[nx,ny,nz]=D.beat.dim,L=D.beat.lo,Q=Float32Array.from(cols(A('beat'),nx*ny*nz,7,false));yield;
 const sy=nz*7,sx=ny*sy;for(let i=7;i<Q.length;i++)if(i%sy>=7)Q[i]+=Q[i-7];yield;for(let i=sy;i<Q.length;i++)if(i%sx>=sy)Q[i]+=Q[i-sy];for(let i=sx;i<Q.length;i++)Q[i]+=Q[i-sx];yield;
 const wx=[0,0,0,0],wy=[0,0,0,0],wz=[0,0,0,0],ww=(w,f)=>{const g=1-f;w[0]=g*g*g/6;w[1]=2/3-f*f*(2-f)/2;w[2]=2/3-g*g*(2-g)/2;w[3]=f*f*f/6;},cl=(v,n)=>(v<0?0:v>=n?n-1:v);
 const look=(x,y,z,o)=>{x=(x-L[0])/D.beat.cell;y=(y-L[1])/D.beat.cell;z=(z-L[2])/D.beat.cell;const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);ww(wx,x-i);ww(wy,y-j);ww(wz,z-k);for(let c=0;c<7;c++)o[c]=0;
 for(let a=0;a<4;a++){const X=cl(i+a-1,nx)*sx;for(let b=0;b<4;b++){const Y=X+cl(j+b-1,ny)*sy,w2=wx[a]*wy[b];for(let d=0;d<4;d++){const q=Y+cl(k+d-1,nz)*7,w=w2*wz[d];for(let c=0;c<7;c++)o[c]+=w*Q[q+c];}}}for(let c=0;c<7;c++)o[c]*=D.beat.step;return o;};
 const o7=new Float64Array(7),len=a=>{const l=Math.hypot(...a);return a.map(x=>x/l);};let AX=null;{const o=len(D.focus.out),a0=len(D.focus.along),d=a0[0]*o[0]+a0[1]*o[1]+a0[2]*o[2],a=len(a0.map((x,i)=>x-d*o[i])),c=[o[1]*a[2]-o[2]*a[1],o[2]*a[0]-o[0]*a[2],o[0]*a[1]-o[1]*a[0]];const f=D.focus.at.map((x,i)=>x-o[i]*PIT.deep),at=(v,l)=>Array.from(look(...f.map((x,i)=>x+v[i]*l),o7));out.at=at(a,0);out.atA=at(a,2);out.atC=at(c,2);out.atF=at(o,PIT.deep);AX=[a,c,o];}yield;
 const normals=(P,ix,n,key)=>{const N=new Float32Array(3*n),to=new Int32Array(n),m=new Map();for(let i=0;i<n;i++){const k=key(i);if(k===null){to[i]=i;continue;}const j=m.get(k);if(j===undefined){m.set(k,i);to[i]=i;}else to[i]=j;}
 return{N,to,run:P=>{N.fill(0);for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],X=uy*vz-uz*vy,Y=uz*vx-ux*vz,Z=ux*vy-uy*vx;for(let q=0;q<3;q++){const e=to[ix[t+q]]*3;N[e]+=X;N[e+1]+=Y;N[e+2]+=Z;}}}};};
 const body=function*(name,uv,weld,more){
 const m=D[name],n=m.n,ip=cols(A(name+'_p'),n,3),ix=index(A(name+'_i'),3*m.tris),b=A(name+'_b'),pos=new Int16Array(4*n),U=new Int16Array(4*n),Aa=new Int16Array(4*n),NN=new Int16Array(4*n),P=new Float32Array(3*n),P1=new Float32Array(3*n);yield;
 for(let i=0;i<n;i++){for(let k=0;k<3;k++){pos[4*i+k]=ip[3*i+k];P[3*i+k]=ip[3*i+k]*D.q+D.p0[k];}look(P[3*i],P[3*i+1],P[3*i+2],o7);for(let k=0;k<3;k++){U[4*i+k]=Math.round(500*o7[k]);Aa[4*i+k]=Math.round(1000*o7[4+k]);P1[3*i+k]=P[3*i+k]+o7[k];}U[4*i+3]=Math.round(1000*o7[3]*Math.PI/180);Aa[4*i+3]=i<m.front?1:0;if((i&4095)===4095)yield;}
 const at={position:[pos,4],aNN:[NN,4,true]};Object.assign(at,{aU:[U,4],aA:[Aa,4]});if(more)more(at,P1,n,P);
 const N=normals(P,ix,n,i=>{const w=weld(i,b,n,m);return w===null?null:ip[3*i]+8192*ip[3*i+1]+67108864*ip[3*i+2]+549755813888*w;});yield;N.run(P);for(let i=0;i<n;i++){const e=3*N.to[i];oct(N.N[e],N.N[e+1],N.N[e+2],NN,4*i);}yield;if(name!=='gho'){N.run(P1);for(let i=0;i<n;i++){const e=3*N.to[i];oct(N.N[e],N.N[e+1],N.N[e+2],NN,4*i+2);}}yield;
 if(uv){const q=cols(A(name+'_uv'),n,2);at.aUv=[Uint16Array.from(q,v=>Math.round(v*65535/D.uvq)),2,true];}
 const c=m.cols,bk=new Uint8Array(4*n),v=(i,k)=>Math.round(b[k*n+i]*255/63);if(c<=3)for(let i=0;i<n;i++)for(let k=0;k<c;k++)bk[4*i+k]=v(i,k);else for(let i=0;i<n;i++){bk[4*i]=v(i,2);bk[4*i+1]=v(i,3);bk[4*i+2]=v(i,4);bk[4*i+3]=Math.round(0.5*(v(i,0)+v(i,1)));}
 at.aBk=[bk,4,true];out[name]=geo(name,ix,at);yield;
 };
 yield*body('ext',true,()=>0);yield*body('int',true,(i,b,n,m)=>(b[2*n+i]>31?(i<m.front?1:2):0));
 yield*body('val',false,()=>0,(at,P1,n,P)=>{const d=cols(A('val_d'),n,3),T=A('val_b'),a=new Int16Array(4*n);for(let i=0;i<n;i++){for(let k=0;k<3;k++){const v=d[3*i+k]*D.q;a[4*i+k]=Math.round(500*v);P1[3*i+k]=P[3*i+k]+v;}a[4*i+3]=T[5*n+i]>31?1:0;}at.aD=[a,4];});
 {const v=A('lines');let i=0;out.lines=D.lines.map(([k,n])=>{const pts=[];for(let j=0;j<n;j++,i+=2)pts.push([v[i]*D.q,0.35,v[i+1]*D.q]);pts.push(pts[0]);return[k,pts];});}
 {const m=D.cel,n=m.n,p=cols(A('cel_p'),n,3),q=cols(A('cel_n'),n,4),s=cols(A('cel_a'),n,4),b=A('cel_b'),P=new Int16Array(4*n),N=new Int8Array(4*n),bk=new Uint8Array(4*n);yield;for(let i=0;i<n;i++){for(let k=0;k<3;k++){P[4*i+k]=p[3*i+k];}for(let k=0;k<4;k++)N[4*i+k]=q[4*i+k];for(let k=0;k<4;k++)bk[4*i+k]=Math.round(b[k*n+i]*255/127);}
 out.cel=geo('cel',index(A('cel_i'),3*m.tris),{position:[P,4],aNN:[N,4,true],aS:[Int16Array.from(s),4],aBk:[bk,4,true]});yield;{const[x0,y0]=PIT.lens.cell.at,r=PIT.lens.cell.r,ix=out.cel.index.array,I=[];for(let t=0;t<ix.length;t+=3){let on=false,deep=0;for(let k=0;k<3;k++){const i=4*ix[t+k];if(Math.hypot(P[i]*D.q-x0,P[i+1]*D.q-y0)<1.06*r)on=true;deep=Math.max(deep,P[i+2]*D.q);}if(on&&(deep>-38||t===0))I.push(ix[t],ix[t+1],ix[t+2]);}out.lens=Uint16Array.from(I);}const v=A('cel_t'),[c,l]=m.threads;out.fib=Array.from({length:c},(e,i)=>Array.from({length:l},(e,j)=>[0,1,2].map(k=>v[3*(i*l+j)+k]*D.q))).filter(p=>p.every(q=>Math.abs(q[0])<300&&Math.abs(q[1])<185));}
 yield;
 const part=()=>{const P=[],N=[],X=[],I=[];return{P,N,X,I,put(p,n,x){P.push(p);N.push(n);X.push(x);return P.length-1;},quad(a,b,c,d){const u=P[a],v=P[b],w=P[c],e=[v[0]-u[0],v[1]-u[1],v[2]-u[2]],f=[w[0]-u[0],w[1]-u[1],w[2]-u[2]],n=N[a],s=(e[1]*f[2]-e[2]*f[1])*n[0]+(e[2]*f[0]-e[0]*f[2])*n[1]+(e[0]*f[1]-e[1]*f[0])*n[2];if(s>0)I.push(a,b,c,a,c,d);else I.push(a,c,b,a,d,c);}};};
 const pack=(name,g,more)=>{const n=g.P.length,p=new Int16Array(4*n),U=new Int16Array(4*n),A=new Int16Array(4*n),NN=new Int16Array(4*n);g.P.forEach((v,i)=>{look(v[0],v[1],v[2],o7);for(let k=0;k<3;k++){p[4*i+k]=Math.round((v[k]-D.p0[k])/D.q);U[4*i+k]=Math.round(500*o7[k]);A[4*i+k]=Math.round(1000*o7[4+k]);}U[4*i+3]=Math.round(1000*o7[3]*Math.PI/180);oct(...g.N[i],NN,4*i);oct(...g.N[i],NN,4*i+2);});out[name]=geo(name,Uint16Array.from(g.I),Object.assign({position:[p,4],aU:[U,4],aA:[A,4],aNN:[NN,4,true]},more?more(g,n):{}));};
 const[ax,ay,az]=AX,F=D.focus.at,B5=D.focus.bend,SK=37,HT=new Float32Array(SK*SK).fill(-99),HR=new Float32Array(SK*SK),skinAt=(x,y,H_=HT)=>{const u=Math.min(SK-1.001,Math.max(0,x+18)),v=Math.min(SK-1.001,Math.max(0,y+18)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;return(H_[j*SK+i]*(1-a)+H_[j*SK+i+1]*a)*(1-b)+(H_[(j+1)*SK+i]*(1-a)+H_[(j+1)*SK+i+1]*a)*b;};
 {const ip=out.ext.attributes.position.array,ix=out.ext.index.array,fl=i=>{const d=[0,1,2].map(k=>ip[4*i+k]*D.q+D.p0[k]-F[k]);return[ax,ay,az].map(e=>d[0]*e[0]+d[1]*e[1]+d[2]*e[2]);},at=new Map(),get=i=>{let v=at.get(i);if(!v)at.set(i,v=fl(i));return v;};
 for(let t=0;t<ix.length;t+=3){const a=get(ix[t]);if(Math.abs(a[0])>26||Math.abs(a[1])>26||Math.abs(a[2])>14)continue;const b=get(ix[t+1]),c=get(ix[t+2]),k=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(k<1e-6)continue;const lo=m=>Math.max(0,Math.ceil(Math.min(a[m],b[m],c[m])+18)),hi=m=>Math.min(SK-1,Math.floor(Math.max(a[m],b[m],c[m])+18));
 for(let j=lo(1);j<=hi(1);j++)for(let i=lo(0);i<=hi(0);i++){const x=i-18,y=j-18,u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/k,v=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/k;if(u>=0&&v>=0&&u+v<=1)HT[j*SK+i]=Math.max(HT[j*SK+i],a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]));}}
 for(let j=0;j<SK;j++)for(let i=0;i<SK;i++)if(HT[j*SK+i]<-50)HT[j*SK+i]=PIT.bend(B5,i-18,j-18);HR.set(HT);for(let q=0;q<4;q++){const O=HT.slice();for(let j=1;j<SK-1;j++)for(let i=1;i<SK-1;i++){let s=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)s+=O[(j+a)*SK+i+b];HT[j*SK+i]=Math.min(O[j*SK+i],s/9);}}}
 yield;const spot3=(x,y,d,up=0)=>{const b=PIT.bend(B5,x,y),h=b+(skinAt(x,y)-b)*up-d;return[0,1,2].map(k=>F[k]+ax[k]*x+ay[k]*y+az[k]*h);},dir=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return[0,1,2].map(k=>(ax[k]*x+ay[k]*y+az[k]*z)/l);};
 const holeAt=(g,n)=>{const bk=new Uint8Array(4*n),uv=new Float32Array(2*n),xy=new Float32Array(3*n);g.X.forEach((x,i)=>{for(let k=0;k<4;k++)bk[4*i+k]=Math.round(255*Math.min(1,Math.max(0,x[k])));uv[2*i]=x[4];uv[2*i+1]=x[5];const d=[0,1,2].map(k=>D.p0[k]+D.q*Math.round((g.P[i][k]-D.p0[k])/D.q)-F[k]);for(let k=0;k<3;k++){xy[3*i]+=d[k]*ax[k];xy[3*i+1]+=d[k]*ay[k];}});
 const fl=(a,b,c)=>{const o=new Float32Array(c*n);g.X.forEach((x,i)=>{for(let k=0;k<c;k++)o[c*i+k]=x[a+k];});return[o,c];};return{aBk:[bk,4,true],aUv:[uv,2],aPit:[xy,3],aHa:fl(6,0,3),aH0:fl(9,0,4),aH1:fl(13,0,4),aHj:fl(17,0,3)};};
 const RAD=Math.PI/180,n72=72,peel=(set_,deepest)=>{
 const g=part(),n=72,hs=set_.holes.map(o=>({c:o.slice(0,2),a:o[2],b:o[3],t:o[4]*RAD,s:o[5],w:o[6],j:o[7],d:o[8],n:o[9],p:o[10]})),L=set_.light,fr=(o,x,y)=>{const X=x-o.c[0],Y=y-o.c[1],c=Math.cos(o.t),s=Math.sin(o.t);return[X*c+Y*s,Y*c-X*s];},NO=[99,99,0,1];
 const rim=(o,t,m,add)=>{const c=Math.cos(t-o.t),s=Math.sin(t-o.t),r=Math.pow(Math.abs(c/o.a)**3+Math.abs(s/o.b)**3,-1/3)*m+add;return[o.c[0]+r*Math.cos(t),o.c[1]+r*Math.sin(t)];};
 const pt=(x,y,d,nrm,bk,own,up,T,lie=0)=>{const q=own?fr(own,x,y):[0,0],u=up?fr(up,x+0.95*L[0]*T,y+0.95*L[1]*T):[0,0],lv=own?-Math.sin(own.t)*L[0]+Math.cos(own.t)*L[1]:0;return g.put(spot3(x,y,d,lie),nrm,[...bk,...q,...u,up?T:0,...(own?[own.a,own.b,own.s,own.w]:NO),...(up?[up.a,up.b,0,1]:NO),own?own.j:0,lv,set_.thin]);};
 const band=rows=>{for(let q=0;q+1<rows.length;q++)for(let i=0;i<n;i++){const k=(i+1)%n;g.quad(rows[q][i],rows[q][k],rows[q+1][k],rows[q+1][i]);}},ring=f=>Array.from({length:n},(e,i)=>f(2*Math.PI*i/n));
 hs.forEach((o,k)=>{
 const m=set_===PIT.lay?1-0.07*k:1,inn=1;let up=k?hs[k-1]:null,T=k?o.d-up.d-(up.n-1)*up.p:0;
 for(let q=k?0:1;q<o.n;q++){const e=q?Object.assign({},o,{a:o.a-q*o.j*0.42,b:o.b-q*o.w*1.1,s:o.s+q*2*Math.PI,t:o.t+q*0.05}):o,d=o.d+q*o.p,U_=q?(q>1?Object.assign({},o,{a:o.a-(q-1)*o.j*0.42,b:o.b-(q-1)*o.w*1.1}):o):up,T_=q?o.p:T,bk=[m,inn,k?0:q===1?0.55:0.12,0.8],w_=q?0.5+o.j:0,lift=Math.min(0.30,0.10*o.a)*(q?0.5:1);
 const at=(f,dd,tilt)=>ring(t=>{const i=rim(e,t,0.80,-0.9*o.j),r=q?rim(o,t,1.0,w_):rim(hs[k-1],t,1.10,0.6+0.5*hs[k-1].j),x=i[0]+(r[0]-i[0])*f,y=i[1]+(r[1]-i[1])*f;return pt(x,y,d-dd,dir(tilt*Math.cos(t),tilt*Math.sin(t),1),bk,e,U_,T_,1-k/hs.length);});
 band([at(0,lift,0.10),at(0.28,lift*0.35,0.06),at(0.55,k?0:-0.12,0),at(1,k?0:-0.7,0)]);}
 if(!k)band([[5.5,-2.6],[1.8,-0.4],[0.55,0],[0.22,0.10],[-0.05,0.5],[-0.15,1]].map(([w,f],q)=>ring(t=>{const p=rim(o,t,1,w),top=Math.min(...[[0,0],[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>skinAt(p[0]+a,p[1]+b,HR)))-0.14,low=skinAt(p[0],p[1])-o.p*1.4,h=f<0?Math.min(top,low+0.05)+f:Math.max(top,low+0.05)*(1-f)+low*f;return g.put([0,1,2].map(v=>F[v]+ax[v]*p[0]+ay[v]*p[1]+az[v]*h),dir(-Math.cos(t),-Math.sin(t),0.5),[0.46*m,0.45,0,0.65,t*o.a,5+1.5*f+0.05*Math.sin(3*t+o.s)+0.03*Math.sin(7*t),99,99,0,0.001,0.001,o.s,o.w*0.8,99,99,0,1,0,0.15,1]);})));
 if(k===hs.length-1&&deepest){const T3=deepest-o.d-(o.n-1)*o.p,r=[1.25,0.9,0.6,0.3].map(f=>ring(t=>{const p=rim(o,t,f,f>1?o.j:0);return pt(p[0],p[1],deepest,dir(0,0,1),[1,1,0,0],null,o,T3);}));band(r);const c=pt(0,0,deepest,dir(0,0,1),[1,1,0,0],null,o,T3);for(let i=0;i<n;i++)g.quad(c,r[3][i],r[3][(i+1)%n],r[3][(i+1)%n]);}
 });
 return{g,hs,band,ring,rim,pt};
 };
 pack('pit',peel(PIT.pit,PIT.deep).g,holeAt);yield;
 {const{g,hs,band,ring,rim,pt}=peel(PIT.lay),o=hs[hs.length-1],[t0,d]=PIT.lay.floor,T_=d-o.d-(o.n-1)*o.p,own={c:[0,0],a:0.01,b:0.01,t:t0*RAD,s:12.3,w:0.16,j:0},bk=[0.80,1,0,0.8],up3=dir(0,0,1),rows=[1.2,0.85,0.5,0.2].map(f=>ring(t=>{const p=rim(o,t,f,0);return pt(p[0],p[1],d,up3,bk,own,o,T_);}));band(rows);const c=pt(0,0,d,up3,bk,own,o,T_);for(let i=0;i<n72;i++)g.quad(c,rows[3][i],rows[3][(i+1)%n72],rows[3][(i+1)%n72]);pack('lay',g,holeAt);yield;}
 {
 const{n:ns}=D.fib,n=ns.reduce((a,b)=>a+b,0),q=cols(A('fib_p'),n,3),m=cols(A('fib_n'),n,3),L=[];{let a=0;for(const k of ns){const P=[],N=[];for(let j=0;j<k;j++){P.push([0,1,2].map(x=>q[3*(a+j)+x]*D.q+D.p0[x]));N.push(len([0,1,2].map(x=>m[3*(a+j)+x])));}a+=k;const s=[0];for(let j=1;j<k;j++)s.push(s[j-1]+Math.hypot(...[0,1,2].map(x=>P[j][x]-P[j-1][x])));L.push({P,N,s});}}yield;
 L.sort((a,b)=>b.s[b.s.length-1]-a.s[a.s.length-1]);const got=[],pts=[];
 for(const l of L){
 if(got.length>=BANDS.most||l.s[l.s.length-1]<BANDS.least)break;const free=l.P.map(p=>{const r=BANDS.apart*(0.55+0.45*Math.min(1,Math.max(0,p[2]-4)/34));for(const v of pts){const x=v[0]-p[0],y=v[1]-p[1],z=v[2]-p[2];if(x*x+y*y+z*z<r*r)return 0;}return 1;});
 let best=[0,0],from=0;for(let j=0;j<=free.length;j++)if(j===free.length||!free[j]){if(j-1>from&&l.s[j-1]-l.s[from]>l.s[best[1]]-l.s[best[0]])best=[from,j-1];from=j+1;}if(l.s[best[1]]-l.s[best[0]]<BANDS.least)continue;
 const P=l.P.slice(best[0],best[1]+1),N=l.N.slice(best[0],best[1]+1);if(P[0][2]<P[P.length-1][2]){P.reverse();N.reverse();}for(let q=0;q<5;q++)for(const V of[P,N]){const O=V.map(v=>v.slice());for(let j=1;j+1<V.length;j++)for(let x=0;x<3;x++)V[j][x]=0.25*O[j-1][x]+0.5*O[j][x]+0.25*O[j+1][x];}for(const v of N){const n=len(v);v[0]=n[0];v[1]=n[1];v[2]=n[2];}got.push({P,N});for(const v of P)pts.push(v);if(got.length%4===0)yield;
 }
 const g=part(),T=[],B=[],S_=[];got.forEach(({P,N},i)=>{const k=P.length,s=[0];for(let j=1;j<k;j++)s.push(s[j-1]+Math.hypot(...[0,1,2].map(x=>P[j][x]-P[j-1][x])));for(let j=0;j<k;j++){const a=P[Math.max(0,j-1)],b=P[Math.min(k-1,j+1)],t=len([0,1,2].map(x=>b[x]-a[x])),e=Math.min(1,s[j]/26,(s[k-1]-s[j])/38),w=Math.pow(e*(2-e),0.8)*(0.55+0.45*Math.min(1,Math.max(0,P[j][2]-2)/30));for(const d of[-1,1]){g.put(P[j],N[j],0);T.push(...t.map(x=>Math.round(127*x)),0);B.push(Math.round(255*w),Math.round(255*((i*0.61803)%1)),Math.round(255*s[j]/s[k-1]),0);S_.push(d);}if(j){const c=g.P.length-2;g.I.push(c-2,c,c-1,c,c+1,c-1);}}});
 pack('bands',g,()=>({aT:[Int8Array.from(T),4,true],aBk:[Uint8Array.from(B),4,true]}));{const a=out.bands.attributes.aA.array;for(let i=0;i<S_.length;i++)a[4*i+3]=S_[i];}yield;
 }
 {const{w,h,d,x0,y0}=ROOM,o=new Float32Array(w*h),polys=out.lines.filter(l=>l[0]).map(l=>l[1]);for(let j=0;j<h;j++)for(const sub of[0.25,0.75]){const y=y0+(j+sub)*d;for(const P of polys){const X=[];for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1];if((a[2]<=y)!==(b[2]<=y))X.push(a[0]+(b[0]-a[0])*(y-a[2])/(b[2]-a[2]));}X.sort((a,b)=>a-b);for(let i=0;i+1<X.length;i+=2){const s=(X[i]-x0)/d,e=(X[i+1]-x0)/d;for(let c=Math.max(0,Math.floor(s));c<Math.min(w,Math.ceil(e));c++)o[j*w+c]+=0.5*Math.max(0,Math.min(c+1,e)-Math.max(c,s));}}}
 const u=out.room=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)s+=Math.min(1,o[Math.min(h-1,Math.max(0,j+a))*w+Math.min(w-1,Math.max(0,i+b))]);u[j*w+i]=Math.round(255*s/9);}yield;}
 {
 const P=[],E=[],X=[],I=[],hsh=i=>{const s=Math.sin(i*12.9898)*43758.5453;return s-Math.floor(s);},LAT=0.21,ROW=LAT*0.866,FT=5;let no=1;const put=(p,e,f)=>{P.push(...p);E.push(...e);X.push(...f);return P.length/3-1;},chance=()=>hsh(no++);
 const strip=(steps,y,z,kind,r,f)=>steps.forEach(([x,l,w=1],i)=>{const a=put([x,y,z],[kind,-1,l,r*w],f);put([x,y,z],[kind,1,l,r*w],f);if(i)I.push(a-2,a,a-1,a-1,a,a+1);});
 const RB=0.89,front=y=>Math.sqrt(Math.max(0,RB*RB-y*y)),thick=[],thin=[];for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){const y=(j+(i&1?0.5:0))*LAT-0.03,z=i*ROW;for(const[to,y1,z1]of[[thick,y,z],[thin,y+LAT/2,z-ROW/3],[thin,y,z-ROW*2/3]]){const d=front(y1)-z1;if(Math.hypot(y1,z1)<RB&&d<0.74)to.push([y1,z1,Math.floor(d/0.19),0]);}}
 for(const y of[-0.46,-0.03,0.40]){const far=a=>Math.abs(a[0]-y)+0.8*(front(a[0])-a[1]);thick.reduce((a,b)=>(far(b)<far(a)?b:a))[3]=1;}
 const line=(a,b,n)=>Array.from({length:n+1},(e,i)=>[a+(b-a)*i/n,0]);
 for(const[y,z,i,g]of thick){
 strip([-0.80,-0.785,-0.74,-0.62,-0.4,-0.2,-0.1,0].map(x=>[x,0,x<-0.7?0.45+0.55*Math.min(1,(x+0.8)/0.09):Math.abs(x)<0.1?0.86:1]),y,z,1,0.0086*FT,[chance(),g,0,0]);
 if(i<3){const n=g?90:i?36:50,m=g?40:0,st=[],k=g?1.0:0.85;if(i<2)strip(Array.from({length:21},(e,q)=>[-q/20,34*q/20]),y,z,3,0.0085,[chance(),0,0,0]);for(let q=0;q<=n;q++)st.push([q/n,k*40*q/n]);for(let q=1;q<=m;q++)st.push([1+q/m,40+26*q/m]);strip(st,y,z,3,g?0.0180:0.0090,[chance(),g,0,0]);}
 for(const dir of[-1])for(let k=0;k<=10;k++)for(let j=0;j<3;j++){const al=j*2*Math.PI/3+dir*k*40*Math.PI/180+y*31+z*17,ch=chance();if(Math.sin(al)<-0.6)continue;for(let h=0;h<2;h++)for(const neck of i<2?[0,4]:[0]){const x=dir*(0.102+0.0643*k)+(chance()-0.5)*0.006,f=[(ch+h*0.13)%1,g,dir,al+(hsh(no+h)-0.5)*0.18],a=P.length/3;for(const[u,v]of[[0,2],[-1.7320508,-1],[1.7320508,-1]])put([x,y,z],[2,u,v,neck+2*h],f);I.push(a,a+1,a+2);}}
 }
 for(const[y,z,i]of thin){const c=chance();strip([0,0.08,0.17,0.28,0.45,0.62,0.80,0.92,1.0,1.02,1.032].map((x,i)=>[x,0,i<9?1:i<10?0.72:0.2]),y,z,0,0.0062*FT,[c,0,-1,0]);if(i<2)strip(line(0,-0.45,4),y+0.03,z,0,0.0062*FT,[1-c,0,-1,0]);}
 {const T=0.034,R=0.965,ns=64,turn=(rows,face)=>{const at=rows.map(([x,r,nx,nr,v])=>Array.from({length:ns+1},(e,i)=>{const a=2*Math.PI*i/ns,c=Math.cos(a),s=Math.sin(a),w=1+0.006*Math.sin(5*a+1)+0.004*Math.sin(11*a);return put([x,r*w*c,r*w*s],face?[4,r*c,r*s,0]:[4,a*R,v,0],[nr*c,0,nx,nr*s]);}));for(let q=0;q+1<rows.length;q++)for(let i=0;i<ns;i++)I.push(at[q][i],at[q][i+1],at[q+1][i],at[q+1][i],at[q][i+1],at[q+1][i+1]);};
 for(const x of[T,-T])turn([[x,0.01,Math.sign(x),0],[x,0.5,Math.sign(x),0],[x,R-0.022,Math.sign(x),0]],true);turn([[T,R-0.022,0.75,0.66,0],[T*0.7,R-0.004,0.45,0.89,0.02],[0,R,0,1,0.045],[-T*0.7,R-0.004,-0.45,0.89,0.07],[-T,R-0.022,-0.75,0.66,0.09]],false);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(P),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(P,(x,i)=>(i%3===2?1:0)),3));g.setAttribute('aE',new THREE.BufferAttribute(Float32Array.from(E),4));g.setAttribute('aF',new THREE.BufferAttribute(Float32Array.from(X),4));g.setIndex(new THREE.BufferAttribute(Uint16Array.from(I),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);out.eng=g;yield;
 }
 yield*tile(out);
 return out;
 }
 let job=null;SETS.heart.got=null;
 SETS.heart.prep=ms=>{
 if(SETS.heart.got)return true;if(!MODELS.prep('heart',ms))return false;const t=performance.now(),most=(ms||8);job=job||MODELS.away('heart/geo',make)();
 while(performance.now()-t<most){const r=job.next();if(r.done){SETS.heart.got=r.value;job=null;return true;}}return false;
 };
 SETS.heart.heavy=true;SETS.heart.fit={heart:[0,0,0.3,0,0,0],lens:[0,0,0.35,0,0,0],open:[0,0,0.1,0,0,0],twist:[0,0,0.1,0,0,0],home:MUSCLE_DATA.join.home.fit};SETS.heart.narrow={heart:1.15,lens:1.35,open:1.1,twist:1.1,home:1.2};
})();
yield;HT.net=(()=>{
 const M=FLESH.file('ht_net');let done=false,got=null,upTo=null;const NEAR=[45,90,180,330,520,760],DEEP=28;
 const make=FLESH.beside('heart/net',function*(){
 const{q,corners:n,tris}=M.meta,g=new THREE.BufferGeometry(),cols=function*(a,c,o){for(let k=0;k<c;k++){let v=0;for(let i=0,j=k*n;i<n;i++,j++){v+=a[j];o[4*i+k]=v;}yield;}return o;};
 const P=yield*cols(M.arr('p'),3,new Int16Array(4*n)),S=yield*cols(M.arr('s'),4,new Int16Array(4*n)),N=yield*cols(M.arr('n'),4,new Int8Array(4*n)),B=yield*cols(M.arr('b'),4,new Uint8Array(4*n)),put_=(()=>{for(let i=0;i<4*n;i+=4){const x=P[i];S[i]+=x;S[i+1]=x-S[i+1];S[i+2]=x-S[i+2];}})(),h=M.arr('i'),I=n>65535?new Uint32Array(3*tris):new Uint16Array(3*tris);
 for(let i=0,top=0;i<3*tris;i++){const v=top-h[i];I[i]=v;if(v===top)top++;if((i&65535)===65535)yield;}
 const J=new I.constructor(3*tris),ring=new Uint8Array(tris),many=new Uint32Array((NEAR.length+2)*DEEP+1),O=HT.open,win=i=>{const v=4*I[i],x=P[v]*q-O[0],y=P[v+1]*q-O[1];return Math.abs(x)<1.2*O[2]+6&&Math.abs(y)<1.2*O[3]+10;},up=i=>P[4*I[i]+2]*q,at=i=>{const v=4*I[i],x=P[v]*q+20,y=P[v+1]*q;return Math.hypot(x,1.2*y);};for(let t=0;t<tris;t++){const r=Math.min(at(3*t),at(3*t+1),at(3*t+2));let c=0;while(c<NEAR.length&&r>NEAR[c])c++;const z=Math.max(up(3*t),up(3*t+1),up(3*t+2)),k=z>-5&&(win(3*t)||win(3*t+1)||win(3*t+2))?0:(c+1)*DEEP+Math.min(DEEP-1,Math.max(0,Math.floor((14-z)/5)));ring[t]=k;many[k+1]++;if((t&32767)===32767)yield;}
 for(let c=1;c<many.length;c++)many[c]+=many[c-1];const first=many.slice();for(let t=0;t<tris;t++){const k=3*first[ring[t]]++;J[k]=I[3*t];J[k+1]=I[3*t+1];J[k+2]=I[3*t+2];}yield;
 g.setIndex(new THREE.BufferAttribute(J,1));g.setAttribute('position',new THREE.BufferAttribute(P,4));g.setAttribute('aNN',new THREE.BufferAttribute(N,4,true));g.setAttribute('aS',new THREE.BufferAttribute(S,4));g.setAttribute('aBk',new THREE.BufferAttribute(B,4,true));yield;
 const[hx,hy]=M.meta.high,dh=M.arr('high'),high=new Uint8Array(hx*hy);for(let j=0,k=0;j<hy;j++)for(let i=0,v=0;i<hx;i++,k++){v+=dh[k];high[k]=v;}
 return{high,cel:g,upTo:Array.from({length:NEAR.length+1},(_,c)=>many[(c+2)*DEEP]),win:many[1]};
 });
 const net=(ms=8)=>{
 if(done)return true;if(!M.prep())return false;got=got||make(ms);if(!got)return false;if(MODELS.twin)return true;if(!(net.tex=M.pic('deep')))return false;net.tex.wrapS=net.tex.wrapT=THREE.MirroredRepeatWrapping;
 upTo=got.upTo;net.cel=got.cel;net.cel.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);net.cel.name='ht_net';net.win=got.win;net.high=got.high;got=null;return done=true;
 };
 net.meta=()=>M.meta;net.up=()=>{const[,,a,b]=M.meta.high;return[255/b,a];};net.unit=()=>`vec2(${(500/M.meta.tile[0]).toFixed(7)}, ${(500/M.meta.tile[1]).toFixed(7)})`;net.deep=()=>HT.skin.DEEP.replace('HT_TILE',net.unit());
 net.beat={uBeat:{value:new THREE.Vector4(-1,0,1,0)},tBeat:{value:new THREE.DataTexture(new Float32Array([1e6]),1,1,THREE.RedFormat,THREE.FloatType)},size:[1000,700],uRound:{value:new THREE.Vector4(0,0,1,1)}};net.beat.tBeat.value.needsUpdate=true;
 net.within=um=>{let c=0;while(c<NEAR.length&&um>NEAR[c])c++;return 3*upTo[c];};
 net.mesh=inSlices(function*(set,{uPress,uMark}){
 const v4=(...a)=>({value:new THREE.Vector4(...a)});if(late())yield;const k=M.meta.q.toFixed(5);if(late())yield;const[MX,MY]=M.meta.body;if(late())yield;const UP=net.up();if(late())yield;const FL=HT.pit.make().lit.map(v=>`vec3(${v.map(x=>x.toFixed(4)).join(', ')})`);if(late())yield;const HUMP=FLESH.file('ht_pit').meta.hump;if(late())yield;const G9=SETS.heart.got;if(late())yield;const uGo=v4(1,1,1,0);if(late())yield;const uC=v4(.62,1,1,0);if(late())yield;const uOurs={value:new THREE.Vector3()};if(late())yield;const uOpenK=v4(...HT.open);if(late())yield;const uLive={value:new THREE.Vector2(-9,-8)};if(late())yield;const BOW=FLESH.file('ht_pit').meta.bend.map(v=>(v*1e-3).toExponential(4));if(late())yield;
 const skin=new THREE.DataTexture(G9.skin,256,512,THREE.RGBAFormat);if(late())yield;skin.wrapS=skin.wrapT=THREE.RepeatWrapping;if(late())yield;skin.magFilter=THREE.LinearFilter;if(late())yield;skin.minFilter=THREE.LinearMipmapLinearFilter;if(late())yield;skin.generateMipmaps=true;if(late())yield;skin.anisotropy=4;if(late())yield;skin.needsUpdate=true;if(late())yield;
 const TORN='if (tear < 0.0) discard;';if(late())yield;const S=HT.skin;if(late())yield;const g=net.g=new THREE.Group();if(late())yield;g.matrixAutoUpdate=false;if(late())yield;
 const m=FX.solid(set,{geo:net.cel,rough:.42,uniforms:{uGo,uC,uOurs,uOpenK,uPress,uMark,uLive,uSoft:HT.pit.soft,tHigh:{value:HT.net.tHigh},tSkin:{value:skin},tDeep:{value:net.tex},uBeat:net.beat.uBeat,tBeat:net.beat.tBeat,uRound:net.beat.uRound,uTile:{value:FLESH.tile()},uFur:{value:FLESH.fur()}},head:`#ifdef attribute
attribute vec4 aNN, aS, aBk;
#endif
uniform vec4 uGo, uC; uniform vec3 uOurs; uniform vec2 uLive; varying vec4 vS, vT, vL, vHero; varying vec3 vAmb, vX, vTone; varying float vTurn; varying vec2 vOwn; varying float vLv; varying vec2 vGlow; float vHump, lv9; vec3 b9; uniform sampler2D uTile, tHigh; uniform highp sampler2D tBeat; uniform vec4 uBeat, uRound;
${S.TONE}${S.MARK}${FLESH.LOW}`,move:`p = position.xyz * ${k}; n = normalize(aNN.xyz); vHero = vec4(p, 1.0 - step(0.5, abs(aS.w - 66.0))); vec2 uw = (aBk.xy - 0.5) * 2.5; vGlow = vec2(0.0); if (uBeat.w > 0.0 && aS.w >= 0.0) { float n9 = 1.0 - smoothstep(0.80, 1.30, length((p.xy - uRound.xy) * uRound.zw)); vGlow.y = uBeat.w * n9 * (0.35 + 0.65 * aBk.z); float a9 = (uBeat.x - textureLod(tBeat, p.xy * vec2(${(.5/net.beat.size[0]).toFixed(7)}, ${(.5/net.beat.size[1]).toFixed(7)}) + 0.5, 0.0).r) / uBeat.z; if (a9 > 0.0) vGlow.x = uBeat.w * uBeat.y * aBk.z * (0.55 + 0.75 * n9) * (0.80 * smoothstep(0.0, 0.05, a9) + 1.5 * exp(-a9 * 5.0)); } float other = abs(aNN.w) * 127.0 - 1.0; vOwn = vec2(vHero.w, 1.0 - step(0.5, abs(other - 66.0))); vec2 q2 = p.xy * 0.001;
vT = vec4(p.x / 64.0 + aS.w * 0.37, (uw.x * 9.0 + uw.y * 5.0) / 32.0 + aS.w * 0.31, uw); vX = vec3(0.70 + 0.50 * fract(aS.w * 0.073), 0.70 + 0.50 * fract(other * 0.073), aNN.w); vS = vec4(aS.xyz * ${k}, aS.w); vTurn = (uw.x * 9.0 + uw.y * 5.0) * 0.19635 + (vS.x - vS.y) * 0.37;
{ vec2 e9 = abs(p.xy) * vec2(${(1/MX).toFixed(6)}, ${(1/MY).toFixed(6)}); float own9 = (1.0 - smoothstep(0.90, 0.99, max(e9.x, e9.y))) * uGo.z; lv9 = 1.0 - max(uGo.w, smoothstep(uLive.x, uLive.y, max(e9.x, e9.y))); vec2 c9 = q2 * ${net.unit()} + 0.5, h9 = vec2(0.0); if (lv9 < 0.999) h9 = vec2(textureLod(tHigh, c9 + vec2(0.030, 0.0) * ${net.unit()}, 0.0).r - textureLod(tHigh, c9 - vec2(0.030, 0.0) * ${net.unit()}, 0.0).r, textureLod(tHigh, c9 + vec2(0.0, 0.0175) * ${net.unit()}, 0.0).r - textureLod(tHigh, c9 - vec2(0.0, 0.0175) * ${net.unit()}, 0.0).r) * vec2(${(UP[0]/60).toFixed(4)}, ${(UP[0]/35).toFixed(4)}); b9 = vec3(-h9, 1.0); if (own9 < 0.999) p.z = mix(textureLod(tHigh, c9, 0.0).r * ${UP[0].toFixed(3)} - ${UP[1].toFixed(1)}, p.z, own9); p.z += dot(vec3(${BOW.join(', ')}), vec3(p.x * p.x, p.x * p.y, p.y * p.y)); float y9 = min(abs(q2.y), 0.985), s9 = 1.0 - pow(y9, ${HUMP[1].toFixed(3)}); p.z -= ${(HUMP[0]*1e3).toFixed(1)} * (1.0 - pow(s9, ${(1/HUMP[1]).toFixed(5)})); vHump = sign(q2.y) * ${HUMP[0].toFixed(4)} * pow(s9, ${(1/HUMP[1]-1).toFixed(5)}) * pow(y9, ${(HUMP[1]-1).toFixed(4)}); }
p *= vec3(uGo.x, uGo.y, uGo.y); vTone = htTone(vHero.xy * 0.001);
n = mix(normalize(b9), normalize(n / vec3(1.0, 1.0, max(uGo.z, 0.05))), lv9); n = normalize(vec3(n.x, n.y + vHump * n.z, n.z)); vLv = lv9;`,
 last:`{ vec4 n1 = vec4(vN, 1.0); float op = mix(0.08 + 0.92 * dot(vec3(1.0, q2), ${FL[0]}), 0.06 + 0.94 * aBk.z * aBk.z, lv9), r = uOurs.z * length(q2) * 4.606; vAmb = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0) * (op / (1.0 - 0.85 * (1.0 - op) * vec3(0.28, 0.07, 0.05)) * uGain.y); vL = vec4(0.45 * d / (uPx * projectionMatrix[1][1] * length(A[0])) + 0.02, mix(dot(vec3(1.0, q2), ${FL[1]}), aBk.w, lv9), op, (0.10 + 0.90 / (1.0 + r * r)) * uGain.w); } ${FLESH.LOWED}`,
 fhead:'uniform vec4 uOpenK; uniform vec2 uMark; uniform float uSoft; uniform sampler2D tSkin, tDeep, uFur;\n'+FLESH.FUR+net.deep()+S.WALL+HT.TEAR});if(late())yield;
 const f=m.fragmentShader;if(late())yield;m.fragmentShader=f.slice(0,f.lastIndexOf('void main() {'))+`void main() {
vec3 c, V = normalize(vV), N = normalize(vN), own8 = mix(vec3(1.0), mix(vec3(0.74, 0.71, 0.72), vec3(1.62, 1.76, 1.56), vOwn.x), uOurs.x); float mark = htMark(vHero.xy * 0.001, uMark), w9 = max(uGo.w, smoothstep(uLive.x, uLive.y, max(abs(vHero.x) * ${(1/MX).toFixed(6)}, abs(vHero.y) * ${(1/MY).toFixed(6)}))); if (w9 > 0.995) c = htWall(htDeep(vHero.xy * 0.001, uSoft) * vTone * own8, N, V, vAmb, vL.y, vL.z * (0.5 + 0.5 * vL.y)) * (vL.w / uGain.w * mark); else {
float cell = step(0.0, vS.w), tear = cell > 0.5 && vHero.z > (vHero.w > 0.99 ? 0.0 : -4.0) ? htTear(vHero.xy, uOpenK) : 9.0; ${TORN}
vec3 n; vec4 k = texture2D(tSkin, vT.xy); float aa = max(vL.x, 0.06), bar = 0.0, far = uC.z, own9 = vOwn.x;
if (cell > 0.5) {
float ph = vS.x * 0.5 + (k.r - 0.5) * 0.7, s = abs(fract(ph + 0.5) - 0.5) * 2.0, keep = 1.0 - smoothstep(0.35, 0.8, aa), z = smoothstep(0.90 - aa, 0.97, s) * keep, dark = 1.0 - smoothstep(uC.x - 1.6 * aa, uC.x + 1.6 * aa, s);
vec2 e = vec2(vS.z / 8.2, (vT.z - 0.10) / 0.36), g = vec2(e.x * 0.5, e.y); float up = smoothstep(0.35, 0.70, vT.w), ee = dot(e, e), nu = (1.0 - smoothstep(0.30, 1.05, ee)) * up, po = dot(g, g), pol = max(nu, 0.6 * up * max(0.0, 1.0 - 0.55 * po * po));
${S.STEPS} own9 = mix(vOwn.y, vOwn.x, side9);
z *= 1.0 - pol; dark = mix(uC.x * 0.92, dark, keep * (1.0 - 0.8 * pol)); ${S.BANDS}

float who = fract(mix(vX.y, vX.x, side9) * 37.0); c *= mix(vec3(1.0), mix(vec3(0.88, 0.80, 0.98), vec3(1.24, 1.04, 0.90), who), 0.35 + 0.65 * far);
${S.SEEN} ${S.DARK}
n = N + vec3(0.20 * keep * (abs(fract(ph + 0.25) - 0.5) * 4.0 - 1.0) * (nu - 1.0) - 0.9 * clamp(dd, -1.0, 1.0) * bar, vec2(-N.z, N.y) * ((k.a - 0.5) * 0.36));
} else if (vS.w > -1.5) { float q = vS.x / 8.2 - uOurs.y * 1.1, i = floor(q), w = 0.62 + 0.30 * fract(i * 0.618); ${S.FINE} c *= 1.0 + 0.45 * far; }
else {
float ar = step(-2.5, vS.w), ring = sin(vS.x * 0.95 + 1.7 * sin(vS.x * 0.21) + 1.2 * sin(vTurn * 0.7)) * 0.35; c = mix(vec3(0.200, 0.050, 0.105) * (0.86 + 0.28 * k.g), vec3(0.470, 0.165, 0.125) * (0.80 + 0.05 * ring + 0.30 * (k.g - 0.3)), ar); n = N; }
n = normalize(n); if (uC.w > 0.0) { vec2 u = vHero.xy; float px = length(fwidth(vHero.xyz)) * 0.6; vec4 a = texture2D(uTile, u * 0.13), l = flFur(uFur, u, px); c *= 1.0 + uC.w * (0.34 * (a.a - 0.5) + 0.22 * (l.b - 0.5)); n = mix(n, n + vec3(l.rg - 0.5, 0.0) * 0.45 + vec3(a.rg - 0.5, 0.0) * 0.30, uC.w); }
n = mix(n, N, (1.0 - smoothstep(0.10, 0.45, dot(N, V))) * min(uC.w * 4.0, 1.0)); n.xy *= 1.0 + 0.55 * (1.0 - uC.w); n = normalize(n);
float nv = clamp(dot(n, V), 0.0, 1.0), e1 = 1.0 - nv, e2 = e1 * e1, down = smoothstep(4.0, -80.0, vHero.z) * far; const vec3 W = 0.22 * vec3(1.0, 0.45, 0.3);
c *= uKeyC * clamp((vec3(dot(n, uKey)) + W) / (1.0 + W), 0.0, 1.0) * ((0.34 + 0.66 * vL.y) * uGain.x * 1.12) + vAmb * mix(vec3(0.80), vec3(0.80, 0.46, 0.42), e2);

c += textureLod(uEnv, 2.0 * nv * n - V, 2.8).rgb * ((0.0383 + 0.035 * e2 * e2 * e1) * (1.0 - 0.6 * e2) * clamp(vL.z * 1.25 - e1 * (1.0 - vL.z), 0.0, 1.0) * (0.55 + 0.45 * vL.y) * uGain.z * (1.0 - 0.6 * down));
c += vec3(0.045, 0.0153, 0.0090) * (e2 * e1 * vL.z); c *= mix(vec3(1.0), vec3(0.50, 0.38, 0.42), down) * mix(vec3(1.0), mix(vec3(0.58, 0.45, 0.47), vec3(1.62, 1.52, 1.40), smoothstep(-46.0, 20.0, vHero.z)), far); c = mix(c, vec3(0.034, 0.011, 0.008), 0.27 * smoothstep(-30.0, -85.0, vHero.z) * (1.0 - far));
c *= mix(vec3(1.0), mix(vec3(0.74, 0.71, 0.72), vec3(1.62, 1.76, 1.56), own9), uOurs.x) * vTone * vL.w; if (w9 > 0.0) c = mix(c, htWall(htDeep(vHero.xy * 0.001, uSoft) * vTone * own8, N, V, vAmb, vL.y, vL.z * (0.5 + 0.5 * vL.y)) * (vL.w / uGain.w), w9); c *= mark; }
c += (c * vec3(1.0, 0.62, 0.40) * (1.5 / (0.16 + vL.w)) + vec3(0.050, 0.0130, 0.0016)) * vGlow.x; { float e7 = 1.0 - clamp(dot(N, V), 0.0, 1.0); e7 *= e7; c += mix(vec3(0.030, 0.085, 0.130), vec3(0.200, 0.060, 0.012), min(vGlow.x, 1.0)) * (vGlow.y * e7); }
gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0);
}
`;if(late())yield;
 FX.half(m,'vS vT vX vHero vTurn ph s q i u px b9 s9 i9 f9 k9 o9 dd near9 away run9 p h i9');if(late())yield;
 const whole=FLESH.whole(set,m,[TORN]);if(late())yield;const add=(h,mat)=>{const e=new THREE.Mesh(h,mat);e.frustumCulled=false;e.renderOrder=-1;e.name='ht_net';g.add(e);return e;};if(late())yield;const mid=add(net.cel,whole);if(late())yield;const torn=add(FLESH.part(net.cel,net.cel.index,0,net.win),m);if(late())yield;
 return{g,uGo,uC,uOurs,uOpenK,uLive,mid,put(from,w){net.cel.setDrawRange(from,net.within(5.2e6*w+30*HT.still+150*FLESH.smooth((w-5e-6)/2e-5))-from);torn.visible=from>0;mid.renderOrder=torn.renderOrder=w<1.6e-5?1:-1;}};
 });
 return net;
})();
HT.pit=inSlices(function*(set,u){
 const file=FLESH.file('ht_pit');if(late())yield;const M=file.meta;if(late())yield;const P=HT.pit.make();if(late())yield;const S=HT.skin;if(late())yield;const pic=(k,wrap=THREE.ClampToEdgeWrapping,any=8)=>{const t=file.pic(k);t.wrapS=t.wrapT=wrap;t.anisotropy=any;return{value:t};};if(late())yield;const v3=a=>`vec3(${a.map(x=>x.toFixed(4)).join(', ')})`;if(late())yield;const ou=v3(M.axes.slice(6,9));if(late())yield;
 const pics=HT.pit.pics={tS:pic('skin'),tSR:pic('skinR'),tFat:pic('fat',THREE.RepeatWrapping),tGrain:pic('grain',THREE.RepeatWrapping)};if(late())yield;
 const one=(g,more,o)=>{const m=FX.solid(set,Object.assign({geo:g,rough:.4,wrap:.14,thin:.35,uniforms:Object.assign({},u,more),head:S.HEAD+'uniform vec4 uPress; varying vec3 vRest, vTx, vRn; varying vec4 vB4;\n'+(o.head||''),fhead:'uniform sampler2D tS, tSR, tFat, tGrain, uTile, uFur, tDeep;\n'+FLESH.FUR+HT.net.deep()+S.TONE+(o.fhead||''),move:`vRest = aRest; vB4 = aBk; vRn = vec3(0.0, 0.0, 1.0); ${o.move||''}${S.CUT}`,last:`vTx = A * uAl; vOn *= 1.0 - uPress.y * smoothstep(uPress.z, uPress.w, length(vP.xy));${o.last||''}`,body:o.body},o.with)),e=new THREE.Mesh(g,S.front(m));e.frustumCulled=false;return e;};if(late())yield;
 const TB='vec3 N = normalize(vN), T = normalize(vTx - N * dot(N, vTx)), B = cross(N, T);';if(late())yield;const look=S.look(M.look);if(late())yield;
 const NM=HT.net.meta();if(late())yield;const hi=NM.high;if(late())yield;const UP=HT.net.up();if(late())yield;const tHigh=new THREE.DataTexture(HT.net.high,hi[0],hi[1],THREE.RedFormat);if(late())yield;tHigh.wrapS=tHigh.wrapT=THREE.MirroredRepeatWrapping;if(late())yield;tHigh.magFilter=THREE.LinearFilter;if(late())yield;tHigh.minFilter=THREE.LinearMipmapLinearFilter;if(late())yield;tHigh.generateMipmaps=true;if(late())yield;tHigh.anisotropy=4;if(late())yield;tHigh.unpackAlignment=1;if(late())yield;tHigh.needsUpdate=true;if(late())yield;HT.net.tHigh=tHigh;if(late())yield;
 const cut=one(P.cut,{tFat:pics.tFat,tGrain:pics.tGrain,tHigh:{value:tHigh},uSoft:HT.pit.soft},{fhead:'uniform sampler2D tHigh; uniform vec2 uMark; uniform float uSoft; float htUp(vec2 a) { return texture2D(tHigh, a * '+HT.net.unit()+' + 0.5, 1.6).r * '+(UP[0]*1e-3).toFixed(5)+'; }\n'+S.MARK,move:`vRn = vec3(dot(aNo.xyz, uAl), dot(aNo.xyz, cross(${ou}, uAl)), dot(aNo.xyz, ${ou})); if (aBk.w < 0.06) p += ${ou} * (0.07 * (1.0 - smoothstep(0.0, 0.02, aBk.z))); `,body:`

${TB} float w = vB4.z * 6.0, fold = vB4.w; vec2 q = vRest.xy; vec4 t9 = texture2D(uTile, q * vec2(0.110, 0.137)); vec3 fw = fwidth(vRest); float px = length(fw) * 0.7;
if (fold > 0.45) {
float t = fold * 2.0 - 1.0; vec2 f = q * 0.150 + 0.3; vec4 a = texture2D(tFat, f); float e = 0.010, h = a.r, hx = texture2D(tFat, f + vec2(e, 0.0)).r - h, hy = texture2D(tFat, f + vec2(0.0, e)).r - h, thin = smoothstep(0.42, 0.92, t + 0.5 * (t9.a - 0.5) + 0.35 * (0.5 - h));
m.col = vec3(0.560, 0.345, 0.170) * (0.66 + 0.42 * a.g + 0.16 * h); m.col = mix(m.col, vec3(0.470, 0.235, 0.150), 0.55 * a.b); m.col = mix(m.col, vec3(0.470, 0.235, 0.190) * (0.86 + 0.3 * t9.b), thin); m.n = normalize(N - (T * hx + B * hy) * (3.4 * (1.0 - 0.8 * thin))); m.rough = mix(0.48, 0.40, thin); m.wrap = 0.32; m.thin = 0.5; m.emi += m.col * vec3(0.070, 0.040, 0.026);
} else if (fold > 0.06) {
float id = floor(fold * 8.0 + 0.5), th = id < 1.5 ? -1.0821 : id < 2.5 ? 0.0 : 1.0472, cs = cos(th), sn = sin(th); vec2 a = vec2(q.x * cs + q.y * sn, q.y * cs - q.x * sn), o9 = id < 1.5 ? vec2(1.7, 0.61) : id < 2.5 ? vec2(0.0) : vec2(0.9, 1.13); vec3 D = vec3(cs, sn, 0.0), S_ = vec3(-sn, cs, 0.0);
float end = smoothstep(0.50, 0.80, abs(dot(vRn, D)) + 0.16 * (t9.b - 0.5)), side = smoothstep(0.62, 0.86, abs(dot(vRn, S_))) * (1.0 - end), seam = w / 6.0; vec2 a1 = a + o9, a2 = vec2(a.x, vRest.z * 1.15) + o9 * 1.7;
vec3 c = htDeep(a1, uSoft); if (side > 0.0) c = mix(c, htDeep(a2, uSoft), side);
float e = 0.026, k9 = (1.0 - end) * smoothstep(0.060, 0.024, px);
vec2 b_ = mix(a1, a2, step(0.5, side)); vec3 R = N; if (k9 > 0.0) { float hy = (htUp(b_ + vec2(0.034, e)) + htUp(b_ + vec2(-0.034, e)) - htUp(b_ + vec2(0.034, -e)) - htUp(b_ - vec2(0.034, e))) / (4.0 * e); vec3 X = normalize(T * cs + B * sn), Y = cross(N, X); R = normalize(N - Y * (hy * 0.95 * k9)); }
if (end > 0.0) { vec3 g = texture2D(tGrain, vec2(a.y, vRest.z) * 0.41667).rgb; c = mix(c, g * g * vec3(1.05, 1.25, 1.20) + vec3(0.050, 0.012, 0.012), end); }
c *= (0.84 + 0.32 * t9.b) * (id < 1.5 ? vec3(1.06, 1.00, 0.92) : id < 2.5 ? vec3(1.0) : vec3(0.90, 0.84, 1.02));
float pale = smoothstep(0.30, 0.95, seam + 0.25 * (t9.a - 0.5)) * clamp(0.40 + 1.1 * (texture2D(uTile, a * vec2(0.075, 0.160) + 0.3).a - 0.5), 0.06, 0.72); c = mix(c, vec3(0.520, 0.300, 0.245) * (0.85 + 0.3 * t9.g), pale);
m.col = c; m.n = R; m.rough = mix(0.60, 0.62, pale); m.open *= 0.58; m.emi += c * vec3(0.05, 0.018, 0.012); m.wrap = mix(0.18, 0.30, pale); m.thin *= 0.4; m.emi += c * vec3(0.080, 0.042, 0.046) * (1.0 - 0.6 * m.sun); { float k = htMark(id > 1.5 && id < 2.5 ? a : vec2(0.0, 2.0), uMark); m.col *= k; m.emi *= k; }
} else {
float ws = w + 0.16 * (t9.b - 0.5); vec2 h = normalize(vRn.xy + 1e-5); float along = dot(q, vec2(-h.y, h.x)), ft = 0.12 + 0.52 * smoothstep(0.38, 0.72, texture2D(uTile, q * 0.043 + 0.21).a) + 0.12 * (t9.a - 0.5); vec4 f = texture2D(tFat, vec2(along, w * 1.2) * 0.310); float fat = 1.0 - smoothstep(ft - 0.05, ft + 0.03, w + 0.16 * (f.r - 0.5));
vec2 a = vec2(q.y * 0.4695 + q.x * 0.8829, w); vec3 g = texture2D(tGrain, a * 0.41667).rgb, g2 = texture2D(tGrain, a * 0.1130 + 0.37).rgb, c = (g * g * (0.80 + 2.2 * g2.r * g2.r) + vec3(0.030, 0.008, 0.008)) * vec3(1.02, 1.05, 1.0);
{ float up9 = smoothstep(0.40, 0.72, abs(vRn.z)); if (up9 > 0.0) { vec2 b9 = vec2(q.x * 0.4695 - q.y * 0.8829, q.y * 0.4695 + q.x * 0.8829) + vec2(1.7, 0.61); c = mix(c, htDeep(b9, uSoft) * (0.84 + 0.32 * t9.b) * vec3(1.06, 1.00, 0.92), up9); } }
vec3 fc = mix(vec3(0.600, 0.345, 0.145) * (0.60 + 0.50 * f.g + 0.30 * f.r), vec3(0.490, 0.250, 0.155), 0.5 * f.b); c = mix(c, fc, fat); float skin = 1.0 - smoothstep(0.035, 0.055 + px, w); c = mix(c, vec3(0.520, 0.275, 0.225), 0.75 * skin);
m.col = c; m.rough = mix(0.60, 0.42, fat); m.wrap = mix(0.18, 0.34, fat); m.open *= 0.66; float gx = texture2D(tGrain, vec2(a.x + 0.012, w) * 0.41667).r - g.r; m.n = normalize(N - (T * gx * 0.5 + B * (f.r - 0.5) * 0.35 * fat)); m.thin *= 0.35; m.emi += m.col * mix(vec3(0.070, 0.045, 0.050), vec3(0.190, 0.120, 0.066), fat) * (1.0 - 0.6 * m.sun); { float k = htMark(vec2(0.0, 2.0), uMark); m.col *= k; m.emi *= k; }
}
{ float e9 = clamp(dot(N, V), 0.0, 1.0); m.rough = mix(0.80, m.rough, smoothstep(0.05, 0.55, e9)); }
`});if(late())yield;
 const bed=(yield*(function*(){
 const m=FX.solid(set,{geo:P.bed,rough:.8,uniforms:Object.assign({},u,{}),head:S.HEAD+'uniform vec4 uPress; varying vec2 vQ; varying vec3 vAmb; varying vec4 vB4;\n',move:`vQ = aRest.xy; vB4 = aBk; n = normalize(aNo.xyz); p = htBeat(p, aU, vec3(0.0), n); { float w9 = uNigh.x * (1.0 - smoothstep(9.0, 19.0, length(vQ))); if (w9 > 0.0) p = mix(p, (uFit * vec4(aRest, 1.0)).xyz, w9); }`,
 last:'{ vec4 n1 = vec4(vN, 1.0); float op = 0.08 + 0.92 * aBk.x; vAmb = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0) * (op / (1.0 - 0.85 * (1.0 - op) * vec3(0.28, 0.07, 0.05)) * uGain.y); } vOn *= 1.0 - uPress.y * smoothstep(uPress.z, uPress.w, length(vP.xy));',fhead:'uniform vec2 uMark; uniform float uSoft; uniform sampler2D uTile, tDeep;\n'+HT.net.deep()+S.TONE+S.MARK+S.WALL});if(late())yield;
 m.uniforms.uSoft=HT.pit.soft;if(late())yield;const f=m.fragmentShader;if(late())yield;m.fragmentShader=f.slice(0,f.lastIndexOf('void main() {'))+`void main() { vec3 V = normalize(vV), N = normalize(vN); vec4 t9 = texture2D(uTile, vQ * vec2(0.110, 0.260)); float pale = smoothstep(0.30, 0.95, vB4.z + 0.25 * (t9.a - 0.5)) * clamp(0.40 + 1.1 * (texture2D(uTile, vQ * vec2(0.075, 0.160) + 0.3).a - 0.5), 0.06, 0.72); vec3 c = mix(htDeep(vQ, uSoft + 2.0 * pale) * htTone(vQ), vec3(0.520, 0.300, 0.245) * (0.85 + 0.3 * t9.g), pale);
c = htWall(c, N, V, vAmb, vB4.y, vB4.x * (0.5 + 0.5 * vB4.y)) * htMark(vQ, uMark);
gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0); }
`;if(late())yield;const e=new THREE.Mesh(P.bed,(late()?(yield):0,S.front(m)));if(late())yield;e.frustumCulled=false;if(late())yield;return e;})());if(late())yield;
 const skin=one(P.skin,pics,{move:'vLk = htLook(aRest); ',head:'varying vec2 vLk;\n#ifdef attribute\n'+look+'#endif\n',body:`${TB} ${HT.pit.front()}`});if(late())yield;
 const tube=one(P.tube,pics,{move:'p -= '+ou+' * (2.4 * uOld); ',body:`
${TB} vec4 t9 = texture2D(uTile, vec2(dot(vRest.xy, vec2(0.61, 0.79)) * 0.055, vRest.x * 0.160 + vRest.y * 0.043)), f9 = texture2D(uTile, vRest.xy * 0.31); float vein = vB4.z, foot = 1.0 - smoothstep(-0.05, 0.42, vB4.w * 2.0 - 1.0);
m.col = mix(vec3(0.560, 0.255, 0.180), vec3(0.150, 0.078, 0.112), vein) * (0.86 + 0.28 * t9.b + 0.08 * (f9.a - 0.5)); m.col = mix(m.col, vec3(0.580, 0.350, 0.170) * (0.7 + 0.4 * f9.b), 0.72 * foot * smoothstep(0.35, 0.65, t9.a + 0.35 * foot)); m.n = normalize(N + (T * (t9.b - 0.5) + B * (t9.a - 0.5)) * 0.10); m.rough = 0.42; m.wrap = 0.18; m.open *= 1.0 - 0.45 * foot; ${S.SIDE}
`});if(late())yield;
 return{cut,skin,tube,bed};
});
HT.pit.front=()=>`
vec4 c9 = texture2D(tS, vLk), r9 = texture2D(tSR, vLk); vec2 s9 = (0.5 - r9.rg) * 3.2; float fat9 = smoothstep(0.50, 0.68, c9.g / max(c9.r, 0.02)), steep = smoothstep(0.30, 0.80, length(s9)); m.col = c9.rgb * c9.rgb; m.sun *= mix(0.12 + 0.88 * r9.b, 0.35 + 0.65 * r9.b, fat9); m.emi += m.col * vec3(0.150, 0.096, 0.052) * (fat9 * (1.0 - 0.55 * r9.b)); m.open *= 1.0 - 0.28 * fat9; m.col *= mix(vec3(1.0), vec3(1.16, 0.86, 0.56), fat9 * (1.0 - r9.b));
if (uNigh.y > 0.0) { float k9 = uNigh.y, px = length(fwidth(vRest)) * 0.7; vec2 g9 = vRest.xy, h9 = vec2(g9.x * 0.4695 - g9.y * 0.8829, g9.y * 0.4695 + g9.x * 0.8829); float f1 = fat9 * k9, f0 = (1.0 - fat9) * k9;
if (f0 > 0.02) { vec4 t9 = texture2D(uTile, h9 * vec2(0.030, 0.210)), f9 = flFur(uFur, h9.yx * vec2(0.90, 0.075) + 0.31, px * 0.55), w9 = texture2D(uTile, g9 * 0.060 + 0.2); m.col *= 1.0 + f0 * (0.40 * (t9.b - 0.5) + 0.30 * (f9.b - 0.5)); m.col = mix(m.col, vec3(0.330, 0.085, 0.066), f0 * 0.42 * smoothstep(0.48, 0.80, w9.a)); s9 = mix(s9, s9 * 0.55 + vec2(w9.r - 0.5, w9.g - 0.5) * 0.10, f0); }
if (f1 > 0.02) { vec2 q9 = g9 * 0.190; float e = 0.006; vec3 l9 = texture2D(tFat, q9).rgb; float hx = texture2D(tFat, q9 + vec2(e, 0.0)).r - l9.r, hy = texture2D(tFat, q9 + vec2(0.0, e)).r - l9.r; vec2 l2 = texture2D(tFat, g9 * 0.510 + 0.3).rb; m.col = mix(m.col, vec3(0.520, 0.305, 0.128) * (0.55 + 1.7 * dot(m.col, vec3(0.35, 0.45, 0.2))), 0.50 * f1); m.col *= mix(1.0, (0.66 + 0.36 * l9.g + 0.28 * l9.r) * (0.82 + 0.34 * l2.x - 0.14 * l2.y), f1); m.col = mix(m.col, vec3(0.400, 0.175, 0.090), f1 * 0.38 * l9.b); s9 = s9 * (1.0 - 0.35 * f1) + vec2(hx, hy) * (3.0 * f1); } }
s9 *= min(1.0, 0.62 / max(length(s9), 0.001));
m.n = normalize(N - (T * s9.x + B * s9.y)); m.rough = mix(0.34, 0.42, fat9); m.rough = mix(m.rough + 0.08 * uNigh.y, 0.70, steep); m.wrap = mix(0.12, 0.30, fat9); m.thin *= 1.0 + fat9; ${HT.skin.SIDE}
`;
HT.pit.soft={value:1};
HT.pit.make=FLESH.beside('heart/pit',function*(){
 const F=FLESH.file('ht_pit'),M=F.meta,D=MODELS.meta('heart'),E=SETS.heart.got.ext,A=M.axes,AT=M.at,W=M.powers,C=F.arr('beat'),nw=W.length;
 const cols=(a,n,c,o,one)=>{for(let k=0,j=0;k<c;k++){let v=0;for(let i=0;i<n;i++,j++){v+=a[j];o[c*i+k]=one===2?v&255:one?(v<<24>>24):(v<<16>>16);}}return o;},turn=(x,y,z,k)=>A[k]*x+A[3+k]*y+A[6+k]*z;
 const pw=new Float64Array(24),field=(x,y,z,o)=>{x/=24;y/=24;z/=24;for(let i=0,a=1,b=1,c=1;i<8;i++){pw[i]=a;pw[8+i]=b;pw[16+i]=c;a*=x;b*=y;c*=z;}o[0]=o[1]=o[2]=o[3]=0;for(let i=0;i<nw;i++){const w=W[i],v=pw[w[0]]*pw[8+w[1]]*pw[16+w[2]];for(let k=0;k<4;k++)o[k]+=v*C[7*i+k];}};
 const out={},f4=new Float64Array(4),put=(g,L)=>{for(const[k,a,c,unit]of L)g.setAttribute(k,new THREE.BufferAttribute(a,c,!!unit));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(...AT),90);g.name='ht_pit';return g;};
 for(const name of['cut','skin','tube']){
 const{n,tris}=M[name],tube=name==='tube',q=tube? .002:.001,P=cols(F.arr(name+'_p'),n,3,new Int32Array(3*n)),G=cols(F.arr(name+'_g'),n,3,new Int32Array(3*n)),O=cols(F.arr(name+'_n'),n,2,new Int32Array(2*n),true),h=F.arr(name+'_i'),I=new Uint16Array(3*tris),pos=new Float32Array(3*n),rest=new Float32Array(3*n),N=new Int8Array(4*n),U=new Int16Array(4*n),S=new Int16Array(4*n),K=new Uint8Array(4*n);yield;
 for(let i=0,top=0;i<3*tris;i++){const v=top-h[i];I[i]=v;if(v===top)top++;}yield;
 const bk=name==='skin'?F.arr('skin_b'):null,B4=bk?null:cols(F.arr(name+'_b'),n,4,new Uint8Array(4*n),2),Q=tube?cols(F.arr('tube_q'),n,7,new Int32Array(7*n)):null;
 for(let i=0;i<n;i++){
 const x=P[3*i]*q,y=P[3*i+1]*q,z=P[3*i+2]*q,e=O[2*i]/127,f=O[2*i+1]/127;let a=e,b=f;const c=1-Math.abs(e)-Math.abs(f),t=Math.max(-c,0);a+=a<0?t:-t;b+=b<0?t:-t;const l=Math.hypot(a,b,c)||1;if(!Q)field(x,y,z,f4);
 for(let k=0;k<3;k++){pos[3*i+k]=AT[k]+turn(x,y,z,k);N[4*i+k]=Math.round(127*turn(a/l,b/l,c/l,k));U[4*i+k]=Q?Q[7*i+k]:Math.round(500*f4[k]);S[4*i+k]=Math.round(1000*turn(G[3*i]*.001,G[3*i+1]*.001,G[3*i+2]*.001,k));}U[4*i+3]=Q?Q[7*i+3]:Math.round(1000*f4[3]*Math.PI/180);
 rest[3*i]=x;rest[3*i+1]=y;rest[3*i+2]=z;K[4*i]=bk?bk[i]:B4[4*i];K[4*i+1]=bk?bk[n+i]:B4[4*i+1];if(!bk){K[4*i+2]=B4[4*i+2];K[4*i+3]=B4[4*i+3];}if((i&2047)===2047)yield;
 }
 const g=out[name]=put(new THREE.BufferGeometry(),[['position',pos,3],['aRest',rest,3],['aNo',N,4,true],['aU',U,4],['aShut',S,4],['aBk',K,4,true]]);g.setIndex(new THREE.BufferAttribute(I,1));yield;
 }
 {const[bw,bh,hx,m0,m1]=M.bed,ed=F.arr('edge'),dz=F.arr('bedz'),d8=F.arr('bed'),nb=bw*bh,zz=new Float32Array(nb),b8=new Uint8Array(3*nb);for(let j=0,k=0;j<bh;j++)for(let i=0,v=0;i<bw;i++,k++){v+=dz[k];zz[k]=v;}for(let c=0;c<3;c++)for(let j=0;j<bh;j++)for(let i=0,v=0;i<bw;i++){const k=c*nb+j*bw+i;v=(v+d8[k])&255;b8[k]=v;}yield;
 const NM=HT.net.meta(),[w9,h9,a9,s9]=NM.high,H=HT.net.high,[tx,ty]=NM.tile.map(v=>v/1000),B=M.bend,S1=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);},fold=(v,n)=>{v=Math.abs(((v%2)+2)%2);v=v>1?2-v:v;return Math.min(n-1.001,Math.max(0,v*n-.5));};
 const two=(A,o,w,x,y)=>{const i=Math.floor(x),j=Math.floor(y),k=o+j*w+i;x-=i;y-=j;return(A[k]*(1-x)+A[k+1]*x)*(1-y)+(A[k+w]*(1-x)+A[k+w+1]*x)*y;},strand=(x,y)=>two(H,0,w9,fold(x/(2*tx)+.5,w9),fold(y/(2*ty)+.5,h9))/s9-a9;
 const line=(a,b,fine,near,grow,t)=>{const go=(e,s)=>{const o=[];let v=0;while(v<e-1e-6){v=Math.min(e,v+fine*(1+Math.max(0,v-near)*grow));o.push(s*v);}return o;},o=go(-a,-1).reverse().concat([0],go(b,1));for(const e of[-t,t]){let j=0;for(let i=0;i<o.length;i++)if(Math.abs(o[i]-e)<Math.abs(o[j]-e))j=i;o[j]=e;}return o;};
 const X=line(-7.6,7.6,.060,.7,1.6,NM.body[0]/1000),Y=line(m0,m1,.0175,.98,2.6,NM.body[1]/1000),nx=X.length,ny=Y.length,n=nx*ny,pos=new Float32Array(3*n),rest=new Float32Array(3*n),N=new Int8Array(4*n),U=new Int16Array(4*n),K=new Uint8Array(4*n),I=[],J=[];
 for(let j=0,k=0;j<ny;j++){for(let i=0;i<nx;i++,k++){const x=X[i],f=Math.min(bw-1.001,Math.max(0,(x+hx)/(2*hx)*(bw-1))),i0=Math.floor(f),e0=ed[i0]+(ed[i0+1]-ed[i0])*(f-i0),e1=ed[bw+i0]+(ed[bw+i0+1]-ed[bw+i0])*(f-i0),y=Y[j]+(e0-m0)*S1((-1.05-Y[j])/(-1.05-m0))+(e1-m1)*S1((Y[j]-1.05)/(m1-1.05)),g=Math.min(bh-1.001,Math.max(0,(y-e0)/(e1-e0)*(bh-1))),sm=two(b8,0,bw,f,g);
 rest[3*k]=x;rest[3*k+1]=y;rest[3*k+2]=B[0]*x*x+B[1]*x*y+B[2]*y*y-M.deep-two(zz,0,bw,f,g)/1000+strand(x,y)*.001*(1-.8*sm/255)-(j<2||j>ny-3? .05:0);K[4*k]=two(b8,nb,bw,f,g);K[4*k+1]=two(b8,2*nb,bw,f,g);K[4*k+2]=sm;
 if(i<nx-1&&j<ny-1)(Math.abs(X[i]+X[i+1])<NM.body[0]/500&&Math.abs(Y[j]+Y[j+1])<NM.body[1]/500?J:I).push(k,k+1,k+nx+1,k,k+nx+1,k+nx);}if((j&7)===7)yield;}
 for(let j=0,k=0;j<ny;j++){for(let i=0;i<nx;i++,k++){const a=i?k-1:k,b=i<nx-1?k+1:k,c=j?k-nx:k,d=j<ny-1?k+nx:k,ux=rest[3*b]-rest[3*a],uy=rest[3*b+1]-rest[3*a+1],uz=rest[3*b+2]-rest[3*a+2],vx=rest[3*d]-rest[3*c],vy=rest[3*d+1]-rest[3*c+1],vz=rest[3*d+2]-rest[3*c+2],p=uy*vz-uz*vy,q=uz*vx-ux*vz,r=ux*vy-uy*vx,l=Math.hypot(p,q,r)||1;
 field(rest[3*k],rest[3*k+1],rest[3*k+2],f4);for(let c=0;c<3;c++){pos[3*k+c]=AT[c]+turn(rest[3*k],rest[3*k+1],rest[3*k+2],c);N[4*k+c]=Math.round(127*turn(p/l,q/l,r/l,c));U[4*k+c]=Math.round(500*f4[c]);}U[4*k+3]=Math.round(1000*f4[3]*Math.PI/180);}if((j&7)===7)yield;}
 const g=out.bed=put(new THREE.BufferGeometry(),[['position',pos,3],['aRest',rest,3],['aNo',N,4,true],['aU',U,4],['aBk',K,4,true]]);g.setIndex(new THREE.BufferAttribute((n>65535?Uint32Array:Uint16Array).from(I.concat(J)),1));out.round=[0,I.length];
 let best=0,d=1e9;for(let i=0;i<n;i++){const q=rest[3*i]**2+rest[3*i+1]**2+(rest[3*i+2]+HT.deep*1e3)**2;if(q<d){d=q;best=i;}}out.mid=Array.from(U.subarray(4*best,4*best+4));
 {const at=(c,x,y)=>two(b8,c*nb,bw,(x+hx)/(2*hx)*(bw-1),(y-m0)/(m1-m0)*(bh-1))/255;out.lit=[1,2].map(c=>{const a=at(c,-.8,0),b=at(c,.8,0),d=at(c,0,-.6),e=at(c,0,.6);return[(a+b+d+e)/4,(b-a)/1.6,(e-d)/1.2];});}}yield;
 {const p=E.attributes.position.array,o=E.attributes.aNN.array,ix=E.index.array,J=[],I=[],V=M.stands.w,l=Math.hypot(V[8],V[9],V[10]),R2=(M.out-1.3)**2,dir=[V[8]/l,V[9]/l,V[10]/l],n=E.attributes.position.count,at=new Uint8Array(n);
 for(let i=0;i<n;i++){const x=p[4*i]*D.q+D.p0[0]-AT[0],y=p[4*i+1]*D.q+D.p0[1]-AT[1],z=p[4*i+2]*D.q+D.p0[2]-AT[2],a=A[0]*x+A[1]*y+A[2]*z,b=A[3]*x+A[4]*y+A[5]*z,c=A[6]*x+A[7]*y+A[8]*z;let e=o[4*i]/32767,f=o[4*i+1]/32767;const g=1-Math.abs(e)-Math.abs(f),t=Math.max(-g,0);e+=e<0?t:-t;f+=f<0?t:-t;const m=Math.hypot(e,f,g);at[i]=(a*a+b*b<R2&&c>-16?1:0)|(Math.max(A[6]*e+A[7]*f+A[8]*g,dir[0]*e+dir[1]*f+dir[2]*g)<-.30*m?2:0);if((i&4095)===4095)yield;}
 {const gone=FLESH.file('ht_bag').arr('gone');for(let i=0;i<n;i++)if(gone[i>>3]>>(i&7)&1)at[i]|=4;}
 for(let i=0;i<ix.length;i+=3){const u=at[ix[i]],v=at[ix[i+1]],w=at[ix[i+2]],k=u&v&w;if(k&2||(u|v|w)&4)continue;(k&1?I:J).push(ix[i],ix[i+1],ix[i+2]);}out.outside=J.length;out.ext=Uint16Array.from(J.concat(I));}
 return out;
});
HT.pit.over=()=>{const V=FLESH.file('ht_pit').meta.stands.w,C=[0,1,2,3].map(k=>V[4+k]-.48*V[k]),f=(x,y,z)=>C[0]*x+C[1]*y+C[2]*z+C[3]-72;f.text=`(dot(p, vec3(${C.slice(0,3).map(x=>x.toFixed(6)).join(', ')})) + ${(C[3]-72).toFixed(4)})`;return f;};
HT.pit.frame=()=>{const M=FLESH.file('ht_pit').meta,v=i=>new THREE.Vector3(...M.axes.slice(3*i,3*i+3));return{at:new THREE.Vector3(...M.at),al:v(0),ac:v(1),ou:v(2),stands:M.stands};};
HT.great=inSlices(function*(set,u){
 const F=FLESH.file('ht_bag');if(late())yield;const uTop9={value:new THREE.Vector2(0,1)};if(late())yield;const uLow9={value:0};if(late())yield;const of={};if(late())yield;
 const make=k=>{
 const g=F.geo(k+'_vessels'),M=F.meta[k],C=M.heart,m=FX.solid(set,{geo:g,rough:.4,wrap:.24,thin:.5,uniforms:{uTop9,uLow9,uTile:{value:FLESH.tile()},uFur:{value:FLESH.fur()},tFat:HT.pit.pics.tFat,uFront:u.uFront,uOld:u.uOld},head:'uniform vec2 uTop9; uniform float uLow9, uFront, uOld; varying vec3 vQ, vM; varying float vK9;\n#ifdef attribute\nattribute vec4 aKind;\nvec4 htFront(vec4 a, vec4 b) { a.z = b.z / b.w * a.w; return a; }\n#endif\n',fhead:'uniform sampler2D uTile, uFur, tFat;\n'+FLESH.FUR,move:'vQ = p; vM = n; vK9 = aKind.y;',body:`

vec3 an = abs(normalize(vM)); vec2 q = an.x > an.z ? vQ.zy : vQ.xy; float px = length(fwidth(q)) * 0.7; vec4 t9 = texture2D(uTile, q * vec2(0.034, 0.016)), l9 = flFur(uFur, q * vec2(0.085, 0.030), px * 0.05); vec2 f = q * 0.062; vec4 a9 = texture2D(tFat, f);
float vein = step(26.5, vK9) * (1.0 - step(27.5, vK9)), low = 1.0 - smoothstep(0.0, 15.0, vQ.y - uLow9), fat = smoothstep(0.50, 0.66, 0.50 * low + 0.55 * t9.a + 0.12 * (a9.r - 0.5)) * (1.0 - vein);
float red = smoothstep(0.62, 0.74, texture2D(uTile, q * vec2(0.055, 0.023) + 0.31).b) * (1.0 - smoothstep(0.10, 0.45, px));
m.col *= 0.80 + 0.26 * t9.b + 0.20 * l9.b; m.col = mix(m.col, m.col * vec3(0.92, 0.48, 0.42), red * 0.42 * (1.0 - vein)); m.col = mix(m.col, vec3(0.560, 0.345, 0.150) * (0.62 + 0.46 * a9.g + 0.22 * a9.r), fat);
vec3 R9 = normalize(vN); m.n = normalize(R9 + (vec3(l9.rg - 0.5, 0.0) * 0.16 + vec3(t9.a - 0.5, t9.b - 0.5, 0.0) * 0.12) * (1.0 - 0.6 * uTop9.y) + vec3(a9.r - 0.5, a9.g - 0.5, 0.0) * (0.5 * fat)); m.rough = mix(0.40, 0.46, fat); float top = mix(1.0, uTop9.x, smoothstep(LINE, LINE2, vQ.y)); m.emi += m.col * vec3(0.060, 0.040, 0.034); m.col *= top; m.emi *= top; m.open *= top;
${HT.skin.SIDE}
`.replace('LINE,',(k==='w'?1300:1446).toFixed(1)+',').replace('LINE2,',(k==='w'?1326:1474).toFixed(1)+',')}),e=new THREE.Mesh(g,HT.skin.front(m));
 e.matrixAutoUpdate=false;e.matrix.set(C[0],C[1],C[2],C[3],C[4],C[5],C[6],C[7],C[8],C[9],C[10],C[11],0,0,0,1).invert();e.frustumCulled=false;e.visible=false;e.name='great vessels '+k;return e;
 };if(late())yield;
 for(const k of['w','m']){if(late())yield;of[k]=make(k);}if(late())yield;
 return{of,uTop:uTop9,uLow:uLow9,show(who,on){for(const k in of)of[k].visible=on&&k===who;uLow9.value=who==='m'?1398:1251;}};
});
HT.skin={
 HEAD:`uniform vec4 uNigh; uniform float uOld;
#ifdef attribute
attribute vec4 aNN, aU, aA, aBk, aNo, aShut; attribute vec3 aRest; uniform vec3 uB, uAl; uniform float uOpen, uFront; uniform mat4 uFit;
vec3 htBeat(vec3 p, vec4 u, vec3 a, inout vec3 n) { p += u.xyz * (uB.x / 500.0); float w = -u.w * uB.y / 1000.0, c = cos(w), s = sin(w); mat2 T = mat2(c, s, -s, c); p.xy = T * p.xy; n.xy = T * n.xy; return p + a * (uB.z / 1000.0); }
vec4 htFront(vec4 a, vec4 b) { a.z = b.z / b.w * a.w; return a; }
#endif
`,
 CUT:`n = normalize(aNo.xyz); p = htBeat(p, aU, vec3(0.0), n) + aShut.xyz * (uOpen / 1000.0); vBake.xy = aBk.xy; { float w9 = uNigh.x * (1.0 - smoothstep(9.0, 19.0, length(aRest.xy))); if (w9 > 0.0) p = mix(p, (uFit * vec4(aRest, 1.0)).xyz, w9); }`,
 look:L=>{const v=a=>`vec3(${a.map(x=>x.toFixed(5)).join(', ')})`;return`vec2 htLook(vec3 r) { vec3 d = normalize(r - ${v(L.from)}); float s = acos(clamp(dot(d, ${v(L.ahead)}), -1.0, 1.0)) * ${(1/L.wide).toFixed(6)}; vec2 q = vec2(dot(d, ${v(L.ex)}), dot(d, ${v(L.ey)})); return 0.5 + q * (${(.5*(1+L.fine)).toFixed(4)} * s / ((1.0 + ${L.fine.toFixed(4)} * s) * max(length(q), 1e-5))); }\n`;},
 SIDE:'{ float e9 = smoothstep(0.04, 0.62, dot(m.n, V)) * smoothstep(0.04, 0.50, dot(normalize(vN), V)); m.rough = mix(0.86, m.rough, e9); float g9_ = dot(normalize(vN), V); m.open *= (0.45 + 0.55 * smoothstep(-0.12, 0.40, dot(m.n, V))) * (0.30 + 0.70 * smoothstep(0.02, 0.50, g9_)); m.emi += m.col * vec3(0.20, 0.05, 0.03) * (1.0 - smoothstep(0.02, 0.45, g9_)); }',
 front:(m,k='1.0')=>{const end='gl_Position = on > 0.5 ? fxClip(vP)',s=m.vertexShader.replace(end,`gl_Position = on > 0.5 ? htFront(fxClip(vP), fxClip(vP + uFront * (${k}) * normalize(eye - vP)))`);if(s===m.vertexShader)throw new Error('HT.skin.front');m.vertexShader=s;return m;},
 TONE:'vec3 htTone(vec2 p) { vec4 a = textureLod(uTile, p * vec2(0.040, 0.310) + 0.37, 1.5), b = textureLod(uTile, p * vec2(0.017, 0.140) + 0.11, 1.5); float l = clamp(0.5 + 1.05 * (a.a - 0.5) + 0.75 * (b.g - 0.5), 0.0, 1.0); return mix(vec3(1.0), (0.66 + 0.66 * l) * mix(vec3(0.90, 0.86, 1.10), vec3(1.10, 1.02, 0.92), clamp(0.5 + 1.4 * (b.b - 0.5) + 0.6 * (l - 0.5), 0.0, 1.0)), smoothstep(0.08, 0.30, abs(p.y) + 0.15 * max(abs(p.x) - 0.6, 0.0))); }\n',
 MARK:'float htMark(vec2 p, vec2 k) { float s = p.y - 0.0194 * sin(p.x * 5.68), b = 1.0 - smoothstep(0.72, 1.30, abs(p.y)), t = 1.0 - smoothstep(0.070, 0.190, abs(s)); return mix(1.0, mix(0.50, 1.16, b), k.x) * mix(1.0, mix(0.54, 1.18, t * (1.0 - smoothstep(0.7, 1.6, abs(p.x)))), k.y); }\n',
 WALL:'vec3 htWall(vec3 c, vec3 N, vec3 V, vec3 amb, float sun, float wet) { const vec3 W = 0.24 * vec3(1.0, 0.45, 0.3); float nv = clamp(dot(N, V), 0.0, 1.0), e1 = 1.0 - nv, e2 = e1 * e1; vec3 o = c * (uKeyC * clamp((vec3(dot(N, uKey)) + W) / (1.0 + W), 0.0, 1.0) * (sun * uGain.x * 1.30) + amb * vec3(1.08, 0.88, 0.80)); return (o + textureLod(uEnv, 2.0 * nv * N - V, 3.0).rgb * vec3(1.0, 0.72, 0.62) * ((0.036 + 0.05 * e2 * e2 * e1) * wet * uGain.z)) * uGain.w; }\n',
 DEEP:'vec3 htDeep(vec2 p, float k) { const vec2 T = HT_TILE; vec2 h = p * T; vec3 c = texture2D(tDeep, h + 0.5, k).rgb; return c * c; }\n',
 STEPS:`float b9 = mix(3.4, 2.4, vHero.w), s9 = (vT.z * mix(12.0, 9.0, vHero.w) + 0.35 * (k.b - 0.5)) / b9, i9 = floor(s9), f9 = s9 - i9, k9 = floor((vX.x + vX.y) * 55.0 + 0.5) * 0.731; vec3 o9 = (2.0 * floor(vec3(fract(sin((i9 - 1.0) * 12.9898 + k9) * 43758.5453), fract(sin(i9 * 12.9898 + k9) * 43758.5453), fract(sin((i9 + 1.0) * 12.9898 + k9) * 43758.5453)) * 2.99) - 2.0) * mix(1.7, 1.0, vHero.w);
float dd = vS.y + o9.y, near9 = f9 < 0.5 ? o9.x : o9.z, away = (f9 < 0.5 ? f9 : 1.0 - f9) * b9, lo9 = min(near9, o9.y), hi9 = max(near9, o9.y), run9 = max(max(-vS.y - hi9, vS.y + lo9), 0.0), side9 = step(0.0, dd * vX.z), tone = mix(vX.y, vX.x, side9), w0 = 0.44 + 0.70 * far; dd = sign(dd) * min(abs(dd), length(vec2(away, run9))); bar = 1.0 - smoothstep(w0 * mix(1.0, 0.6, far), w0 * mix(1.5, 2.1, far) + 1.6 * aa, abs(dd));`,
 BANDS:'c = mix(vec3(0.420, 0.180, 0.180), vec3(0.180, 0.021, 0.021), dark) * ((1.0 - 0.52 * z) * mix(1.0, k.g * 1.4, 0.30) * tone);',
 SEEN:'c = mix(c, mix(vec3(0.150, 0.066, 0.150), vec3(0.560, 0.330, 0.330), far) * ((0.75 + 0.40 * k.g) * tone), nu * mix(0.52, 0.80, far));',
 DARK:'c = mix(c, mix(vec3(0.040, 0.006, 0.009), vec3(0.082, 0.013, 0.015), far), bar * mix(0.90, 0.84, far));',
 FINE:`float lat = sqrt(max(1.0 - dot(N, V) * dot(N, V), 0.0)), h9 = fract(sin(i * 12.9898) * 43758.5453), u9 = (q - i - 0.5) * 2.0 + 0.40 * lat * lat, R9 = h9 < 0.52 ? 9.0 : u9 * u9 * 1.9 + lat * lat * 1.55, on9 = 1.0 - smoothstep(0.55 - 2.0 * aa, 1.05 + 2.0 * aa, R9);
c = mix(vec3(0.330, 0.135, 0.108), vec3(0.440, 0.235, 0.190), smoothstep(0.55, 1.0, lat)) * (0.94 + 0.12 * k.g); c = mix(c, vec3(0.300, 0.036, 0.030), on9 * 0.62); n = N;`,
};
SETS.ht_wall=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('ht_wall');if(late())yield;const fx=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS.ht_wall.world);if(late())yield;const H=SETS.heart;if(late())yield;const D=MODELS.meta('heart');if(late())yield;const sm=FLESH.smooth;if(late())yield;const val=v=>({value:v});if(late())yield;const{at:AT,al,ac,ou,stands}=HT.pit.frame();if(late())yield;const P9=HT.pit.make();if(late())yield;const{cut,ext}=P9;if(late())yield;const deep=HT.deep*1e3;if(late())yield;
 const heart=new THREE.Group();if(late())yield;heart.matrixAutoUpdate=false;if(late())yield;L.g.add(heart);if(late())yield;
 const uPress=val(new THREE.Vector4(0,0,3.4,7));if(late())yield;const u={uB:val(new THREE.Vector3()),uAl:val(al),uOpen:val(1),uOld:val(1),uNigh:val(new THREE.Vector4()),uFront:val(0),uMark:val(new THREE.Vector2()),uFit:val(new THREE.Matrix4()),uPress,uTile:val(FLESH.tile()),uFur:val(FLESH.fur()),tDeep:val(HT.net.tex)};if(late())yield;
 const tex=(n,one)=>{const t=MODELS.tex('heart',n);if(one)t.format=THREE.RedFormat;t.anisotropy=one?2:4;return t;};if(late())yield;const whole=FLESH.part(H.got.ext,new THREE.BufferAttribute(ext,1),0,ext.length/3);if(late())yield;const v3=a=>`vec3(${a.map(x=>x.toFixed(3)).join(', ')})`;if(late())yield;
 const pit=yield*HT.pit.bits(set,u);if(late())yield;const great=yield*HT.great.bits(set,u);if(late())yield;const MP=FLESH.file('ht_pit').meta;if(late())yield;const over=HT.pit.over().text;if(late())yield;
 const outer=new THREE.Mesh(whole,(late()?(yield):0,HT.skin.front(FX.solid(set,{geo:whole,uv:true,rough:.4,wrap:.14,thin:.35,uniforms:Object.assign({},u,HT.pit.pics,{tC:val(tex('extCol')),tH:val(tex('extHgt',true))}),head:HT.skin.HEAD+'varying vec3 vRest, vTx; varying vec2 vLk; varying float vOver, vFace;\n#ifdef attribute\n'+HT.skin.look(MP.look)+'#endif\n',fhead:'uniform sampler2D tC, tH, tS, tSR, tFat, tGrain, uTile, uFur;\n'+FLESH.FUR,move:`n = normalize(mix(fxOct(aNN.xy), fxOct(aNN.zw), uB.x)); p = position.xyz * ${D.q.toFixed(4)} + ${v3(D.p0)}; vOver = ${over}; { vec3 r9 = p - ${v3(MP.at)}; vRest = vec3(dot(r9, ${v3(MP.axes.slice(0,3))}), dot(r9, ${v3(MP.axes.slice(3,6))}), dot(r9, ${v3(MP.axes.slice(6,9))})); vLk = htLook(vRest); p -= ${v3(MP.axes.slice(6,9))} * (7.0 * smoothstep(-4.0, 3.0, vOver) * (1.0 - uOld)); vFace = dot(n, normalize(p - ${v3([0,1,2].map(i=>MP.at[i]+MP.look.from[0]*MP.axes[i]+MP.look.from[1]*MP.axes[3+i]+MP.look.from[2]*MP.axes[6+i]))})); } { vec3 p0 = p; p = mix(htBeat(p, aU, aA.xyz, n), p0, 0.9 * smoothstep(-8.0, 2.0, vOver) * (1.0 - uOld)); } vBake.xy = aBk.xy;`,last:'vTx = A * uAl;',body:`
vec3 N = normalize(vN); float ves9 = max(smoothstep(-7.0, 2.0, vOver), smoothstep(46.0, 57.0, vRest.y + 0.35 * min(vRest.x + 20.0, 0.0))), old9 = max(max(uOld, ves9), 1.0 - smoothstep(0.24, 0.50, vFace)); vec3 c0 = vec3(0.0), n0 = N; float r0 = 0.5, w0 = 0.14;
if (old9 > 0.003) { vec3 t9 = texture2D(tC, vUv).rgb; float fat9 = smoothstep(0.42, 0.58, t9.g / max(t9.r, 0.02)), fp = length(fwidth(vUv)) * 1448.0, up9 = 0.030 * smoothstep(0.12, 0.44, fp);
if (up9 > 0.0) { vec2 a = dFdx(vUv), b = dFdy(vUv); float h0 = texture2D(tH, vUv).r, hx = texture2D(tH, vUv + a).r - h0, hy = texture2D(tH, vUv + b).r - h0; vec3 x = dFdx(vP), y = dFdy(vP), r1 = cross(y, N), r2 = cross(N, x); float d = dot(x, r1); n0 = normalize(abs(d) * N - sign(d) * up9 * (hx * r1 + hy * r2)); }
c0 = mix(t9 * t9, pow(t9, vec3(1.55, 1.75, 1.75)) * 1.15, uOld); float g9 = dot(c0, vec3(0.4, 0.4, 0.2)), blue9 = smoothstep(0.96, 1.12, t9.b / max(t9.g, 0.02)); c0 = mix(c0, g9 * mix(vec3(1.28, 0.94, 0.74), vec3(1.26, 0.90, 0.80), blue9), 0.62 * ves9 * (1.0 - uOld)); { float pad9 = ves9 * fat9 * (1.0 - blue9) * (1.0 - uOld); if (pad9 > 0.01) { vec3 l9 = texture2D(tFat, vRest.xy * 0.13 + vRest.z * 0.05).rgb; c0 = mix(c0, vec3(0.560, 0.345, 0.150) * (0.56 + 0.52 * l9.g + 0.30 * l9.r), 0.90 * pad9); } } r0 = mix(mix(0.34, 0.44, fat9), 0.62, uOld); w0 = mix(0.12, 0.30, fat9); }
if (old9 < 0.997) { vec3 T = normalize(vTx - N * dot(N, vTx)), B = cross(N, T); ${HT.pit.front()} m.col = mix(m.col, c0, old9); m.n = normalize(mix(m.n, n0, old9)); m.rough = mix(m.rough, r0, old9); m.wrap = mix(m.wrap, w0, old9); }
else { m.col = c0; m.n = n0; m.rough = r0; m.wrap = w0; ${HT.skin.SIDE} }
`}))));if(late())yield;
 outer.frustumCulled=false;if(late())yield;outer.name='heart';if(late())yield;yield*(function*(){for(const m of[outer,pit.cut,pit.skin,pit.tube,pit.bed,great.of.w,great.of.m]){if(late())yield;m.renderOrder=-2;heart.add(m);}})();if(late())yield;
 const net=yield*HT.net.mesh.bits(set,u);if(late())yield;L.g.add(net.g);if(late())yield;set.mood=HT.mood;if(late())yield;
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);if(late())yield;const roll=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),HT.roll*FLESH.D);if(late())yield;const wall=new THREE.Matrix4().makeRotationFromQuaternion(roll).multiply(new THREE.Matrix4().makeBasis(al,ac,ou).transpose());if(late())yield;const _m=new THREE.Matrix4();if(late())yield;const _q=new THREE.Quaternion();if(late())yield;const _v=V();if(late())yield;const _w=V();if(late())yield;const _s=V(1,1,1);if(late())yield;const zero=V(0,0,0);if(late())yield;
 const pose={};if(late())yield;yield*(function*(){for(const k of['w','m']){if(late())yield;const a=stands[k],m=new THREE.Matrix4().set(a[0],a[1],a[2],0,a[4],a[5],a[6],0,a[8],a[9],a[10],0,0,0,0,1),t=AT.clone().applyMatrix4(m).add(V(a[3],a[7],a[11])),x=V(a[0],a[4],a[8]).normalize(),y=V(a[1],a[5],a[9]);y.addScaledVector(x,-y.dot(x)).normalize();const z=V().crossVectors(x,y),q=new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(x,y,z)),left=new THREE.Matrix4().makeRotationFromQuaternion(q.clone().invert()).multiply(m);pose[k]={q,t,left:left.elements.slice()};}})();if(late())yield;
 const qw=new THREE.Quaternion().setFromRotationMatrix(wall);if(late())yield;const I16=new THREE.Matrix4().elements.slice();if(late())yield;const B={c:0,w:0,a:0,v:0,s:0,p:0};if(late())yield;const up=(a,b,x)=>sm((x-a)/(b-a));if(late())yield;const TW=D.twist===undefined?1:D.twist;if(late())yield;
 const mid=P9.mid;if(late())yield;const FP=AT.clone().addScaledVector(ou,-deep);if(late())yield;
 const go=(o,P,b)=>{const x=P.x+mid[0]*b.x/500,y=P.y+mid[1]*b.x/500,z=P.z+mid[2]*b.x/500,w=-mid[3]*b.y/1000,c=Math.cos(w),s=Math.sin(w);return o.set(c*x-s*y,s*x+c*y,z);};if(late())yield;
 const NET=-3.28;if(late())yield;
 const lit=back=>{for(const k of['organs','shell']){const f=GL.sets[k]&&GL.sets[k].fx,q=f&&f.uFogK.value;if(!f)continue;if(!f.htFog)f.htFog=[q.x,q.y];const[x,y]=back;f.uGain.value.w=1-(LOOK.o.ar? .996:.72)*x;q.x=f.htFog[0]*(1-y);q.y=f.htFog[1]+(.95-f.htFog[1])*y*y;}};if(late())yield;const NONE=[0,0];if(late())yield;const dim=[0,0];if(late())yield;const giveBack=()=>lit(NONE);if(late())yield;const shade=(x,y)=>{if(!x&&!y)return;dim[0]=x;dim[1]=y;lit(dim);VIEW.lent.add(giveBack);};if(late())yield;
 set.focus=(yield*(function*(){const v=new THREE.Vector3();if(late())yield;return(eye,at)=>{if(heart.visible&&u.uFront.value>0)at.addScaledVector(v.copy(eye).sub(at).normalize(),u.uFront.value);};})());if(late())yield;
 set.wallAt=(v,x,y,z)=>v.copy(AT).addScaledVector(al,x).addScaledVector(ac,y).addScaledVector(ou,z).applyMatrix4(heart.matrixWorld);if(late())yield;
 set.update=(S,t)=>{
 if(!L.put(S))return;const lw=L.lw,far=lw>-.965,who=S.who==='m'?'m':'w';heart.visible=!far&&lw>-3.95;net.g.visible=lw<NET;set.mood=FLESH.air(lw<-4.1?HT.cave:HT.mood);const ar=LOOK.o.ar,dusk=sm((-1.29-lw)/.17),gone=ar?sm((-1.476-lw)/.016):sm((-1.33-lw)/.16);shade(far?0:dusk,far?0:gone);if(far)return;
 const own=sm((-1.52-lw)/.22),q=(t*70/60)%1;H.curves(B,t,62);{const a=up(.16,.40,q)*(1-up(.46,.72,q)),e=up(0,.12,q)*(1-up(.16,.34,q));u.uB.value.set(a+(B.c-a)*own,a+(B.w*TW-a)*own,e+(B.a-e)*own);}
 const g=sm((-1.52-lw)/.42),p=pose[who],e=_m.elements;_q.copy(p.q).slerp(qw,g);for(let i=0;i<16;i++)e[i]=p.left[i]+(I16[i]-p.left[i])*g;heart.matrix.makeRotationFromQuaternion(_q).multiply(_m);_v.copy(AT).applyMatrix4(heart.matrix);_w.copy(p.t).multiplyScalar(1-g).sub(_v);
 {const f=g*(1-.35*(1-sm((-1.9-lw)/.5)));go(_v,FP,u.uB.value).sub(FP).multiplyScalar(-f);const x=_v.x,y=_v.y,z=_v.z,h=heart.matrix.elements;_w.x+=h[0]*x+h[4]*y+h[8]*z;_w.y+=h[1]*x+h[5]*y+h[9]*z;_w.z+=h[2]*x+h[6]*y+h[10]*z;}heart.matrix.setPosition(_w);heart.matrixWorldNeedsUpdate=true;
 u.uOld.value=1-sm((-1.10-lw)/.13);u.uFront.value=(.035+.30*sm((-1.37-lw)/.07))*(1-sm((-1.51-lw)/.12));u.uOpen.value=1-sm((-1.55-lw)/.42);const open=u.uOpen.value<.995,mine=lw<-1.47;pit.bed.visible=open;pit.cut.visible=open&&lw>-3.27;pit.skin.visible=mine&&lw>-2.95;pit.tube.visible=u.uOld.value<.97&&lw>-2.62;outer.visible=lw>-2.62;whole.setDrawRange(0,mine?P9.outside:Infinity);
 {const on=lw>-2.3;great.show(who,on);great.uTop.value.set(Math.max(sm((-1.37-lw)/.09),GL.sets.shell&&GL.sets.shell.glass?GL.sets.shell.glass[who]:0),u.uOld.value);if(on&&lw<-1.09&&GL.sets.organs){const e=GL.sets.organs.group.getObjectByName(`the heart's bag, vessels ${who}`);if(e)e.visible=false;}}
 const b=HT.beat(t,lw),h9=sm((-3.4-lw)/.4),T=HT.fall,n=net.uGo.value,on=sm((NET-lw)/.13),pic=lw>-3.34?1:0;{const k=sm((-3.34-lw)/.5);net.uLive.value.set(-.4+1.14*k,.99*k);}n.set(b[0],b[1],on,pic);net.g.matrix.makeRotationFromQuaternion(roll).scale(_s.setScalar(1e-3));_v.set(HT.mline*(1-b[0]),T[1]*(1-b[1]),T[2]*(1-b[1])).multiplyScalar(1e-3*h9).applyQuaternion(roll);_v.z-=deep;net.g.matrix.setPosition(_v);net.g.matrixWorldNeedsUpdate=true;
 {const near=sm((-2.1-lw)/.5),N=u.uNigh.value;N.set(near,sm((-1.75-lw)/.4),0,0);if(near>0){const f=u.uFit.value;f.makeRotationFromQuaternion(roll).multiply(_m.makeScale(b[0],b[1],b[1]));_w.set(0,0,deep).applyMatrix4(f);f.setPosition(_w.add(_v));f.premultiply(_m.copy(heart.matrix).invert());}}
 const close=sm((-4.2-lw)/.6);net.uC.value.set(.62/(1-.0715*B.c),1,sm((lw+4.4)/.8),close);net.uOurs.value.set(sm((-3.42-lw)/.20)*(1+.45*sm((-3.50-lw)/.15)*(1-sm((-3.95-lw)/.20)))*(1-sm((-3.95-lw)/.5)),t,sm((-3.55-lw)/.7)*(1-.85*HT.wave.on));{const o=net.uOpenK.value;o.z=Math.max(.02,HT.open[2]*sm((-3.98-lw)/.20));o.w=Math.max(.02,HT.open[3]*sm((-4.04-lw)/.20));}
 u.uMark.value.set(sm((-1.75-lw)/.5),sm((-2.75-lw)/.4));HT.pit.soft.value=(1.2+.7*sm((-2.4-lw)/.4))*(1-sm((-2.95-lw)/.55));P9.bed.setDrawRange(...(net.g.visible?P9.round:[0,Infinity]));if(net.g.visible)net.put(lw<-3.97?3*HT.net.win:0,L.w);uPress.value.set(sm((-1.5-lw)/.5),sm((-2.7-lw)/.4),3.4,7);
 const well=sm((-2.0-lw)/.4)*(1-sm((-3.15-lw)/.4));fx.gain(1.12+.62*well,1+1.1*well,.46+.26*sm((-2.5-lw)/.5));
 };if(late())yield;
 return set;
});
SETS.ht_wall.world={unit:1e-3,lw:[-.952,-.964,-5.9,-6.05]};
SETS.ht_wall.prep=FLESH.each([()=>FLESH.file('ht_net').prep()&&FLESH.file('ht_pit').prep()&&FLESH.file('ht_bag').prep(),ms=>SETS.heart.prep(ms),ms=>HT.net(ms),ms=>HT.pit.make(ms),()=>MODELS.twin||FLESH.file('ht_pit').pics(['skin','skinR','fat','grain']),ms=>FLESH.tile(ms),ms=>FLESH.fur(ms)]);
SETS.ht_wall.heavy=true;
SETS.ht_cell=inSlices(function*(K){const set=yield*FLESH.cell.bits(K,'ht_cell',{model:'ht_cell',sar:2,beat:HT.beat,mood:HT.cave});if(late())yield;const was=set.update;if(late())yield;const file=yield*HT.file.bits(K,set);if(late())yield;HT.plants(set.level.g.children[0].material);if(late())yield;set.update=(S,t)=>{was(S,t);file.update(t,set.level.lw);};if(late())yield;return set;});
HT.skin.BANDS='float soft8 = 1.0 - smoothstep(0.034, 0.070, vL.x); c = mix(mix(vec3(0.420, 0.180, 0.180), vec3(0.310, 0.100, 0.092), soft8), mix(vec3(0.180, 0.021, 0.021), vec3(0.232, 0.056, 0.054), soft8), dark) * ((1.0 - mix(0.52, 0.14, soft8) * z) * mix(1.0, k.g * 1.4, mix(0.45, 0.10, soft8)) * tone);';
HT.plants=m=>{
 const swap=(was,now)=>{const s=m.fragmentShader.replace(was,()=>now);if(s===m.fragmentShader)throw new Error('ht_cell: not found in flesh_cell.js: '+was);m.fragmentShader=s;};
 swap('A = bandAt(mid, 0.80 + jag, a + 0.010), Z = bandAt(z + 0.5 * jag, 0.045, a) * min(1.0, 0.11 / a), M = bandAt(mid, 0.030, a) * min(1.0, 0.060 / a)','A = smoothstep(0.86, 0.74, mid + jag * 1.6 + 0.020 * sin(v * 9.0 + chance * 40.0)), Z = smoothstep(0.075, 0.025, abs(z + 0.7 * jag) - 0.4 * a) * min(1.0, 0.10 / a) * 0.92, M = smoothstep(0.055, 0.012, abs(mid) - 0.3 * a) * min(1.0, 0.055 / a) * 0.8');
 swap(/vec3 c = mix\([^;]*;/,'vec3 c = mix(vec3(0.455, 0.262, 0.235), vec3(0.262, 0.058, 0.060), A);');
 swap('c *= (0.90 + 0.20 * t.b) * (0.93 + 0.14 * chance);','{ float g8 = t.b, g9 = texture2D(uTile, vec2(ph * 0.7, v * 1.35 + chance * 3.0)).b; c *= (0.66 + 0.46 * g8 + 0.26 * g9) * (0.86 + 0.24 * chance); m.n = normalize(m.n + T * ((g8 - 0.5) * 0.30 + (g9 - 0.5) * 0.22)); }');
 swap(/\} else if \(vKn\.x < 1\.5\) \{[^]*?\} else if \(vKn\.x < 2\.5\) \{/,`} else if (vKn.x < 1.5) {
vec2 q = vRest.xy; vec4 g1 = texture2D(uTile, q * 0.31 + chance), g2 = texture2D(uTile, q * 1.3 + chance), g3 = texture2D(uTile, vRest.xz * 0.8 + chance), g4; { float w4 = smoothstep(0.30, 0.75, abs(N.z)); g1 = mix(texture2D(uTile, vRest.xz * 0.31 + chance), g1, w4); g2 = mix(texture2D(uTile, vRest.xz * 1.3 + chance), g2, w4); g4 = mix(vec4(0.5), mix(texture2D(uTile, vRest.xz * 4.9 + chance), texture2D(uTile, q * 4.9 + chance), w4), 1.0 - smoothstep(0.010, 0.030, px)); }
vec3 skin = mix(vec3(0.120, 0.052, 0.040), vec3(0.205, 0.098, 0.068), 0.25 + 0.45 * chance + 0.35 * (g1.a - 0.5)) * (0.66 + 0.30 * g2.a + 0.18 * g3.a + 0.28 * g4.a); float cut9 = smoothstep(0.30, 0.42, vKn.y / 255.0) * smoothstep(0.42, 0.62, N.z); vec2 lean9 = vec2(0.0); vec3 open9 = skin;
if (cut9 > 0.0) {

vec2 a = dFdx(q), b = dFdy(q); float D9 = a.x * b.y - a.y * b.x, fx9 = dFdx(vUv.y), fy9 = dFdy(vUv.y); D9 = abs(D9) < 1e-12 ? 1e-12 : D9; float d = (1.0 - vUv.y) / max(length(vec2(b.y * fx9 - a.y * fy9, a.x * fy9 - b.x * fx9) / D9), 0.2);
float y = vKn.w / 127.5 - 1.0, half9 = 0.50, SP = 0.078 + 0.016 * fract(chance * 7.3), u = (vRest.x + (chance - 0.5) * 0.5 * y * half9 + (0.030 * sin(3.1 * y + chance * 40.0) + 0.016 * sin(8.3 * y + chance * 90.0)) * (1.0 + 0.5 * sin(vRest.x * 2.3 + chance * 9.0))) / SP, n0 = floor(u), best = 1e3;
for (int k = -1; k <= 1; k++) { float n = mod(n0 + float(k), 512.0), r1 = fract(sin(n * 12.71 + chance * 57.0) * 437.58), r2 = fract(sin(n * 21.67 + chance * 91.0) * 437.58), r3 = fract(sin(n * 29.23 + chance * 13.0) * 437.58), xc = n0 + float(k) + 0.5 + (r2 - 0.5) * 0.36, side = r3 > 0.5 ? 1.0 : -1.0, ln = mix(0.45, 1.80, pow(r1, 0.6)), dx = abs(u - xc) * SP;
best = min(best, min(length(vec2(dx, max(1.0 - ln - y * side, 0.0) * half9)) - 0.0125 - 0.005 * r3, length(vec2(dx, max(1.0 - max(1.68 - ln, 0.0) * (0.60 + 0.38 * r3) + y * side, 0.0) * half9)) - 0.0115)); }
float D = min(best, d - 0.038), aa = max(px * 0.8, 0.0012), far9 = smoothstep(0.012, 0.034, px), inn = 1.0 - smoothstep(0.0060 - aa, 0.0060 + aa, abs(D)), outr = 1.0 - smoothstep(0.0075 - aa, 0.0075 + aa, abs(d - 0.011)), room = 1.0 - smoothstep(-aa, aa, D);
inn *= min(1.0, 0.012 / aa + 0.25); outr *= min(1.0, 0.015 / aa + 0.35);
vec3 mat9 = mix(vec3(0.150, 0.066, 0.042), vec3(0.215, 0.105, 0.066), 0.5 * g1.a + 0.5 * chance) * (0.84 + 0.32 * g2.a), lum9 = vec3(0.440, 0.285, 0.195), ink9 = vec3(0.045, 0.016, 0.016); open9 = mix(mat9 * (D > 0.0 ? 0.66 + 0.34 * smoothstep(0.0, 0.05, D) : 1.0), lum9, room); open9 = mix(open9, ink9, 0.86 * inn); open9 = mix(open9, ink9, 0.90 * outr); open9 = mix(open9, mix(mat9 * 1.12, lum9 * 0.9, smoothstep(0.060, 0.040, d)), far9 * 0.75);
{ float h9 = smoothstep(0.010, -0.010, D), hx = dFdx(h9), hy = dFdy(h9); vec2 s9 = vec2(b.y * hx - a.y * hy, a.x * hy - b.x * hx) / D9; lean9 = clamp(s9 * 0.006, -0.6, 0.6) * (1.0 - smoothstep(0.004, 0.012, px)); }
}
m.col = mix(skin, open9, cut9); m.n = normalize(N + T * ((g1.a - 0.5) * 0.30 * (1.0 - cut9)) + vec3(g2.a - 0.5 + 0.9 * (g4.a - 0.5), g3.a - 0.5 + 0.9 * (g4.b - 0.5), 0.0) * (0.34 * (1.0 - cut9)) - vec3(lean9, 0.0) * cut9); m.coat = 0.06 * (1.0 - cut9); m.thin = max(m.thin, 0.3); m.rough = 0.72;
} else if (vKn.x < 2.5) {`);
};
SETS.ht_cell.world={unit:1e-6,at:HT.place(0,0,0),q:FLESH.about([0,0,1],HT.roll),lw:[-3.83,-3.95,-6.85,-7.05]};
SETS.ht_cell.prep=ms=>FLESH.file('ht_cell').prep()&&!!FLESH.unit('ht_cell',ms||8)&&!!FLESH.tile(ms||8)&&!!FLESH.fur(ms||8)&&!!FLESH.store(false,ms||8)&&!!HT.file.make(ms||8);
yield;HT.file=(()=>{
 const R1=3.0,R0=2.42,X0=-39,X1=11,O0=-34,O1=7,LOW9=.42,STEP=8.4,MANY=7,MID=.14,sm=FLESH.smooth,yOf=x=>8.75+.0725*x+.0004*x*x,zOf=x=>7.35+.057*x,hs=(a,b)=>{const v=Math.sin(a*12.9+b*78.2)*43758.5;return v-Math.floor(v);};
 const make=FLESH.beside('heart/file',function*(){
 const P=[],N=[],A=[],I=[],put=(x,y,z,a,b,c,kind,open,s=0,w=0)=>{P.push(x,y,z);N.push(a,b,c);A.push(kind,open,s,w);return P.length/3-1;},grid=(n,m,f)=>{const o=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)o.push(put(...f(i/n,j/m)));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=o[i*(m+1)+j],b=o[(i+1)*(m+1)+j],c=o[i*(m+1)+j+1],d=o[(i+1)*(m+1)+j+1];I.push(a,b,c,c,b,d);}};
 const cut=x=>{const u=Math.min(x-O0,O1-x);return u<=0?R1:R1-(R1-LOW9)*Math.pow(sm(u/8.5),.62)+.05*Math.sin(x*.8)*sm(u/9);},half=(x,r)=>Math.acos(Math.min(cut(x)/r,1)),nuc=(x,t)=>.78*Math.exp(-(((x+9.5)/3.4)**2)-(((t-2.5)/.50)**2))+.70*Math.exp(-(((x+28)/3.2)**2)-(((t-3.7)/.5)**2)),at=(x,t,r)=>[x,yOf(x)+r*Math.sin(t+MID),zOf(x)+r*Math.cos(t+MID)],out=x=>R1-.10*(1-sm(Math.min(x-X0,X1-x)/3));
 yield;grid(80,30,(u,v)=>{const x=X0+(X1-X0)*u,w=half(x,R1),t=w+(2*Math.PI-2*w)*v,r=out(x);return[...at(x,t,r),0,Math.sin(t+MID),Math.cos(t+MID),0,.60+.40*Math.max(0,Math.cos(t)*.8+.3),0,0];});
 yield;grid(96,24,(u,v)=>{const x=O0+(O1-O0)*u,w=half(x,R0),t=w+(2*Math.PI-2*w)*v,k=nuc(x,t),e=.05,kx=(nuc(x+e,t)-k)/e,kt=(nuc(x,t+e)-k)/e/R0,a=t+MID;let n=[-kx,-Math.sin(a)-kt*Math.cos(a),-Math.cos(a)+kt*Math.sin(a)];const l=Math.hypot(...n);n=n.map(q=>q/l);return[...at(x,t,R0-k),...n,1,.42+.43*Math.pow(Math.abs(1-2*v),1.4),Math.min(k*1.6,1),v];});
 yield;for(const e of[1,-1])grid(110,4,(u,v)=>{const x=O0+(O1-O0)*u,h=Math.min(cut(x),R1),a=Math.sqrt(Math.max(R1*R1-h*h,0)),b=Math.sqrt(Math.max(R0*R0-h*h,0)),q=[0,.16,.5,.84,1][Math.round(v*4)],y=e*(a+(b-a)*q),dz=q===0||q===1?-.05:0,ly=q===0? .7*e:q===1&&b>0?-.7*e:0,lx=-(cut(x+.1)-cut(x-.1))/.2,l=Math.hypot(lx,ly,1),c=Math.cos(MID),s=Math.sin(MID),Y=y*c+(h+dz)*s,Z=(h+dz)*c-y*s;return[x,yOf(x)+Y,zOf(x)+Z,lx/l,(ly*c+s)/l,(c-ly*s)/l,3,.95,q];});
 for(let c=0;c<MANY;c++){yield;const lean=(hs(c,1)-.5)*2.0,tip=(hs(c,2)-.5)*.30,fat=.94+.14*hs(c,3),bow=.42+.30*hs(c,4);for(const e of[1,-1])grid(10,28,(u,v)=>{const q=Math.sin(u*Math.PI/2),a=v*2*Math.PI*e,h=q2=>.5*Math.sqrt(Math.max(1-q2,0))*(.55+2.55*q2-1.45*q2*q2),z=e*h(q*q),d=.01,nz=q>.999?0:1,sl=q>.999?1e3:(h(q*q)-h((q+d)**2))/d,ca=Math.cos(a),sa=Math.sin(a),AX=3.45,AY=2.12,AZ=1.80,X=AX*q*ca,Y=AY*q*sa*fat,Z=AZ*z;let n=[sl*ca/AX,sl*sa/AY,e*nz/AZ],l=Math.hypot(...n)||1;n=n.map(k=>k/l);const b2=2*bow*X/(AX*AX);n=[n[0]+b2*n[2],n[1],n[2]];l=Math.hypot(...n);n=n.map(k=>k/l);
 const Z2=Z-bow*(X/AX)**2+.3*bow,c1=Math.cos(lean),s1=Math.sin(lean),c2=Math.cos(tip),s2=Math.sin(tip),x3=X*c2-Z2*s2,z3=X*s2+Z2*c2,nx=n[0]*c2-n[2]*s2,nz3=n[0]*s2+n[2]*c2;return[x3,Y*c1-z3*s1,Y*s1+z3*c1,nx,n[1]*c1-nz3*s1,n[1]*s1+nz3*c1,2,.52+.48*q,c,hs(c,5)];});}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(A,4));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);return g;
 });
 const build=inSlices(function*(K,set){
 const L=set.level;if(late())yield;const g=make();if(late())yield;const uBeat={value:new THREE.Vector4(1,1,0,0)};if(late())yield;const uFall={value:new THREE.Vector3(HT.mline,HT.fall[1],HT.fall[2])};if(late())yield;const uPress={value:new THREE.Vector4(1,1,2.6,4.2)};if(late())yield;const uTile={value:FLESH.tile()};if(late())yield;const m=FX.solid(set,{geo:g,rough:.46,coat:.3,wrap:.25,thin:.5,side:THREE.DoubleSide,uniforms:{uBeat,uFall,uPress,uTile},head:`#ifdef attribute
attribute vec4 aW;
#endif
${FLESH.LOW}uniform vec4 uBeat; uniform vec3 uFall; varying vec4 vW; varying vec3 vAt; varying float vNear;
`,fhead:'uniform sampler2D uTile;\nfloat uPx9(float x) { return fwidth(x); }\n',move:`vW = aW; vAt = p; if (aW.x > 1.5 && aW.x < 2.5) { float x = ${X0.toFixed(1)} + 1.0 + mod(aW.z * ${STEP.toFixed(2)} + uBeat.z, ${(MANY*STEP).toFixed(2)}); vAt = vec3(p.xy, aW.w); p += vec3(x, 8.75 + 0.0725 * x + 0.0004 * x * x, 7.35 + 0.057 * x); if (x < ${(O0-1).toFixed(1)} || x > ${(O1+1).toFixed(1)}) on = 0.0; }
float near8 = smoothstep(${X0.toFixed(1)}, ${(X0+3).toFixed(1)}, p.x) * smoothstep(${X1.toFixed(1)}, ${(X1-3).toFixed(1)}, p.x); vNear = 0.35 + 5.05 * near8; p = uFall + (p - uFall) * vec3(uBeat.x, uBeat.y, uBeat.y); vBake = vec4(aW.y, aW.y, 0.6, 0.0);`,last:FLESH.LOWED,body:`
if (vW.x > 1.5 && vW.x < 2.5) { vec4 t = texture2D(uTile, vAt.xy * 0.13 + vAt.z); m.col = vec3(0.300, 0.020, 0.018) * (0.82 + 0.30 * t.a + 0.25 * (vAt.z - 0.5)); m.rough = 0.52; m.coat = 0.14; }
else {
vec4 t = texture2D(uTile, vAt.xy * vec2(0.030, 0.11) + 0.2), t2 = texture2D(uTile, vAt.xz * 0.21); vec3 N = normalize(m.n);
if (vW.x > 2.5) { m.col = mix(vec3(0.480, 0.250, 0.205), vec3(0.620, 0.400, 0.330), smoothstep(0.1, 0.5, vW.z) * smoothstep(0.98, 0.6, vW.z) + 0.3 * (t2.a - 0.5)); m.rough = 0.60; m.coat *= 0.3; }
else if (vW.x > 0.5) {
float dx = mod(vAt.x - ${(X0+1).toFixed(1)} - uBeat.z + ${(STEP/2).toFixed(2)}, ${STEP.toFixed(2)}) - ${(STEP/2).toFixed(2)}, sh = exp(-dx * dx / 9.5) * smoothstep(0.02, 0.30, min(vW.w, 1.0 - vW.w)); m.col = mix(vec3(0.360, 0.130, 0.105), vec3(0.470, 0.210, 0.170), t.a); m.col = mix(m.col, vec3(0.215, 0.120, 0.250), 0.75 * smoothstep(0.30, 0.80, vW.z)); float seam = abs(fract(vAt.x * 0.055 + 0.22 * sin(vW.w * 9.0) + 0.3) - 0.5) / 0.055, w8 = max(uPx9(vAt.x), 0.05); m.col *= 1.0 - 0.35 * (1.0 - smoothstep(0.05, 0.05 + 1.5 * w8, seam)); m.open *= 1.0 - 0.55 * sh; m.sun *= 1.0 - 0.65 * sh; m.rough = 0.62; m.coat *= 0.25; }
else { m.col = mix(vec3(0.400, 0.170, 0.135), vec3(0.560, 0.310, 0.250), 0.6 * t.a + 0.4 * t2.b); m.rough = 0.55; m.coat *= 0.5; }
m.n = normalize(N + vec3(0.0, t2.a - 0.5, t2.b - 0.5) * (vW.x > 2.5 ? 0.15 : 0.28)); float e8 = smoothstep(0.15, 0.80, abs(dot(N, V))); m.coat *= e8 * e8; m.rough = mix(0.95, m.rough, e8); }
`});if(late())yield;
 m.vertexShader=m.vertexShader.replace(/}\s*$/,'{ vec4 c9 = fxClip(vP + normalize(eye - vP) * (vNear * length(A[0]))); if (on > 0.5) gl_Position.z = c9.z / c9.w * gl_Position.w; }\n}\n');if(late())yield;
 const e=new THREE.Mesh(g,(late()?(yield):0,m));if(late())yield;e.frustumCulled=false;if(late())yield;e.renderOrder=-4;if(late())yield;L.g.add(e);if(late())yield;
 return{update(t,lw){const b=HT.beat(t,lw);uBeat.value.set(b[0],b[1],t*2.6,0);e.visible=lw<-4.0&&lw>-5.75;}};
 });
 return Object.assign(build,{make});
})();
SETS.ht_rods=inSlices(function*(K){
 return yield*FLESH.rods.bits(K,'ht_rods',{model:'ht_cell',at:HT.fall[0]-HT.mline,sar:2000,rest:2200,beat:HT.beat,glide:HT.glide,act:HT.act,mood:HT.night});
});
SETS.ht_rods.world={unit:1e-9,at:HT.place(HT.mline,HT.fall[1],HT.fall[2]),q:FLESH.about([0,0,1],HT.roll),lw:[-5.3,-5.5,-12,-12.1]};
SETS.ht_rods.prep=ms=>FLESH.file('ht_cell').prep()&&!!FLESH.unit('ht_cell',ms||8)&&!!FLESH.tile(ms||8)&&!!FLESH.ropes(ms||8)&&MODELS.prep('head',ms)&&FLESH.near.prep(ms||8);
SETS.ht_seam=inSlices(function*(K){const g=SETS.ht_seam.bits(K);if(late())yield;let r;if(late())yield;do r=g.next();while(!r.done);if(late())yield;return r.value;});
SETS.ht_seam.world={unit:1e-6,at:HT.seam.at,q:HT.seam.q,lw:[-4.2,-4.35,-12,-12.1]};
SETS.ht_seam.prep=ms=>FLESH.file('ht_seam').prep()&&!!FLESH.tile(ms||8)&&!!FLESH.fur(ms||8)&&!!FLESH.store(false,ms||8);
SETS.ht_seam.bits=function*(K){
 const{THREE}=K,F=FLESH.file('ht_seam'),M=F.meta,sm=FLESH.smooth,val=v=>({value:v}),DEEP=M.deep,[cx,cy,hx,hy]=M.win,[TOP,RND,y0]=M.skin,open=lw=>sm((-4.42-lw)/.42),f=v=>v.toFixed(5);
 const SKIN=y=>`(${f(TOP-RND)} + sqrt(max(${f(RND*RND)} - (${y} - ${f(y0)}) * (${y} - ${f(y0)}), 1.0)))`;
 const set=yield*FLESH.cell.bits(K,'ht_seam',{geo:F.geo('cell'),sar:M.sar,beat:()=>[1,1],mood:HT.cave,open,calm:true,bare:`smoothstep(1.75, 0.85, length(vRest.xy * vec2(0.62, 0.95)) + 1.1 * (texture2D(uTile, vRest.xy * 0.19).a - 0.5))`,
 lip:`{ float s9 = abs(fract(vRest.x / ${f(M.sar)} + 0.5 + 0.10 * (texture2D(uTile, vRest.xy * 0.10).a - 0.5)) - 0.5) * 2.0, k9 = vKn.y / 255.0; vec3 c9 = mix(vec3(0.392, 0.139, 0.128), vec3(0.216, 0.030, 0.029), 1.0 - smoothstep(0.46, 0.70, s9)) * (1.0 - 0.44 * smoothstep(0.80, 0.95, s9)) * (0.66 + 0.34 * t.b + 0.26 * t2.a); m.col = mix(c9, mix(vec3(0.300, 0.110, 0.095), vec3(0.620, 0.400, 0.320), smoothstep(0.35, 0.95, k9)) * (0.9 + 0.2 * t2.b), smoothstep(0.05, 0.60, k9)); m.n = normalize(N + vec3(t2.a - 0.5, t2.b - 0.5, 0.0) * 0.16); m.rough = 0.50; }`,lie:`if (aKind.x > 4.5 && aKind.x < 5.5) { float y8 = p.y; p.xy = vec2(${f(cx)}, ${f(cy)}) + (p.xy - vec2(${f(cx)}, ${f(cy)})) * uOpen; p.z += ${SKIN('p.y')} - ${SKIN('y8')} - 0.3 * (1.0 - uOpen); { vec2 g8 = (p.xy - vec2(${f(cx)}, ${f(cy)})) / vec2(${f(hx)}, ${f(hy)}); float a8 = atan(g8.y, g8.x + 1e-5), e8 = length(g8) / max(uOpen, 0.1) / (1.0 + 0.07 * sin(a8 * 5.0 + 1.3) + 0.05 * sin(a8 * 11.0 + 0.4) + 0.025 * sin(a8 * 23.0 + 2.0)); p.z -= 0.75 * uOpen * smoothstep(1.08, 1.34, e8); } if (uOpen < 0.02) on = 0.0; } `}),L=set.level,own=set.update,fx=FX.of(set),cells=L.g.children[0];cells.renderOrder=2;yield;
 const rnd=(()=>{let s=5;return()=>(s=(s*16807)%2147483647)/2147483647;})(),uOpen=val(0),uHole=val(1),uBeat9=val(new THREE.Vector4());
 {const n=360,P=[cx,cy,0],I=[],edge=a=>1+.07*Math.sin(a*5+1.3)+.05*Math.sin(a*11+.4)+.025*Math.sin(a*23+2);for(let i=0;i<n;i++){const a=i/n*2*Math.PI,e=edge(a)*1.012;P.push(cx+hx*e*Math.cos(a),cy+hy*e*Math.sin(a),0);I.push(0,1+i,1+(i+1)%n);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',g.attributes.position);g.setIndex(I);
 const m=FX.solid(set,{geo:g,flat:true,rough:.9,uniforms:{uOpen,uHole},head:'uniform float uOpen, uHole;',move:`p.xy = vec2(${f(cx)}, ${f(cy)}) + (p.xy - vec2(${f(cx)}, ${f(cy)})) * uOpen * mix(0.88, 1.0, uHole); p.z = ${SKIN('p.y')} + 0.25 * (1.0 - uHole); n = vec3(0.0, 0.0, 1.0); if (uOpen < 0.02) on = 0.0;`,body:'m.col = vec3(0.075, 0.024, 0.026); m.coat = 0.0; m.open = 0.35; m.sun = 0.15;'});m.vertexShader=m.vertexShader.replace(/}\s*$/,'if (uHole > 0.5) gl_Position.z = gl_Position.w * 0.99999; }');m.depthFunc=THREE.AlwaysDepth;const m0=m.clone();m0.uniforms=Object.assign({},m.uniforms,{uHole:val(0)});if(set.mats)set.mats.push(m0);for(const[q,r]of[[m0,-6],[m,1]]){const e=new THREE.Mesh(g,q);e.frustumCulled=false;e.renderOrder=r;L.g.add(e);}}yield;
 const uFore9=val(.1),uLong=val(0);{const nA=132,nR=22,P=[],I=[],edge=a=>1+.07*Math.sin(a*5+1.3)+.05*Math.sin(a*11+.4)+.025*Math.sin(a*23+2),R=RND;
 for(let j=0;j<nR;j++)for(let i=0;i<nA;i++){const a=i/nA*2*Math.PI,e=edge(a)*1.02,t=j/(nR-1),u=t**1.8,c=Math.cos(a),d=Math.sin(a),q=Math.max(Math.abs(c),Math.abs(d)),x0=cx+hx*e*c,f0=Math.asin(Math.max(-1,Math.min(1,(cy+hy*e*d-y0)/R)));P.push(x0+(cx+60*c/q-x0)*u,f0+(1.62*d/q-f0)*u,t);if(j){const k=(j-1)*nA,n=(i+1)%nA;I.push(k+i,k+nA+i,k+n,k+n,k+nA+i,k+nA+n);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',g.attributes.position);g.setIndex(I);
 const m=FX.solid(set,{geo:g,flat:true,rough:.5,uniforms:{uOpen,uFore9,uLong,uTile:val(FLESH.tile())},head:'uniform float uOpen, uFore9, uLong; varying highp vec3 vM; varying float vSink9; vec4 smFront(vec4 a, vec4 b) { a.z = b.z / b.w * a.w; return a; }',fhead:'uniform sampler2D uTile;',move:`{ float t8 = p.z, w8 = (1.0 - t8) * (1.0 - t8); float e8 = smoothstep(uLong * 1.3 - 0.22, uLong * 1.3, t8 + 0.10 * sin(p.y * 3.0) + 0.05 * sin(p.y * 7.0 + p.x * 0.3)); vec2 q8 = p.xy, c8 = vec2(${f(cx)}, ${f(Math.asin((cy-y0)/RND))}); q8 = mix(q8, c8 + (q8 - c8) * uOpen, w8); float b8 = smoothstep(0.22, 0.60, t8), r8 = ${f(RND)} + 0.10 * (1.0 - b8) + b8 * (0.10 * sin(q8.y * 19.0 + 1.4 * sin(q8.x * 0.07)) + 0.28 * sin(q8.x * 0.10 + q8.y * 2.3) + 0.16 * sin(q8.x * 0.23 - q8.y * 4.1)), d8 = b8 * 0.10 * 19.0 * cos(q8.y * 19.0 + 1.4 * sin(q8.x * 0.07)) / ${f(RND)}; float s7 = sin(q8.y), c7 = cos(q8.y); p = vec3(q8.x, ${f(y0)} + r8 * s7, ${f(TOP-RND)} + r8 * c7 - 1.5 * (1.0 - uOpen)); p.yz -= vec2(s7, c7) * (1.8 * e8); vSink9 = e8; n = normalize(vec3(-b8 * 0.028 * cos(q8.x * 0.10 + q8.y * 2.3), s7 - d8 * c7, c7 + d8 * s7)); vM = vec3(q8, t8); if (uOpen < 0.02 || uLong < 0.01) on = 0.0; }`,
 body:`{ vec2 q = vec2(vM.x, vM.y * ${f(RND)}); vec4 t = texture2D(uTile, q * 0.10), t2 = texture2D(uTile, q * 0.47), t3 = texture2D(uTile, q * 1.9); float ph = q.x / ${f(M.sar)} + 0.5 + 0.10 * (t.a - 0.5), px = fwidth(ph), s9 = abs(fract(ph) - 0.5) * 2.0, l9 = 1.0 - smoothstep(0.10, 0.40, px);
vec3 c = mix(vec3(0.400, 0.165, 0.160), vec3(0.220, 0.036, 0.036), 1.0 - smoothstep(0.46 - px, 0.70 + px, s9)); c *= (1.0 - 0.44 * l9 * smoothstep(0.80, 0.95, s9)) * (0.70 + 0.34 * t.b + 0.30 * t2.a) * vec3(0.98, 0.84, 0.80);

vec2 g9 = vec2((fract(ph + 0.5) - 0.5) * ${f(M.sar)}, 0.0); float i9 = floor(ph + 0.5), v9 = q.y / 1.6 + 0.37 * sin(i9 * 2.7), h9 = fract(sin(floor(v9) * 12.99 + i9 * 78.2) * 437.58); g9.y = (fract(v9) - 0.5 - 0.4 * (h9 - 0.5)) * 1.6; float r9 = length(g9 * vec2(1.0, 0.8)), on9 = step(0.22, h9) * (1.0 - smoothstep(0.02, 0.05, px)); c *= 1.0 - 0.72 * on9 * (1.0 - smoothstep(0.05, 0.13, r9)); c += vec3(0.10, 0.045, 0.040) * on9 * smoothstep(0.10, 0.15, r9) * (1.0 - smoothstep(0.15, 0.24, r9));
float w9 = (fract(ph + 0.5) - 0.5) * 2.0; m.n = normalize(m.n + vec3(-0.34 * l9 * w9 * exp(-w9 * w9 * 9.0) * 3.0, 0.0, 0.0) + vec3(t2.a - 0.5, t2.b - 0.5, 0.0) * 0.22 + vec3(t3.a - 0.5, t3.b - 0.5, 0.0) * 0.12);
float far9 = smoothstep(1.65 / uFore9, 8.0 / uFore9, length(vec2(q.x * 0.85, max(abs(q.y) - 4.0, 0.0) * 1.1))) * smoothstep(0.8, 1.0, uLong); m.col = c * (1.0 - 0.97 * far9); m.emi += vBk * far9; m.rough = 0.62 + 0.14 * t.a; m.coat = 0.05 * (1.0 - far9); m.open *= 1.0 - far9; m.sun *= 1.0 - far9; m.thin = 0.2; }`});
 const end='gl_Position = on > 0.5 ? fxClip(vP)',v9=m.vertexShader.replace(end,'gl_Position = on > 0.5 ? smFront(fxClip(vP), fxClip(vP + uFore9 * smoothstep(0.0, 0.05, vM.z) * (1.0 - vSink9) * normalize(eye - vP)))');if(v9===m.vertexShader)throw new Error('ht_seam: the skin round the window');m.vertexShader=v9;FX.half(m,'vM q ph i9 v9 h9 g9');const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=-5;L.g.add(e);}yield;
 const Q=[];{const S=M.seam,ways=[];let x=S[0][1],y=6.2;for(let i=0;i<S.length;i++){ways.push([x,y,x,S[i][0],0]);if(i+1<S.length){ways.push([x,S[i][0],S[i+1][1],S[i][0],1]);x=S[i+1][1];y=S[i][0];}}ways[ways.length-1][3]=-6.2;
 const bump=(v,a,b,e=.012)=>sm((v-a)/e)*sm((b-v)/e),RIV=[[],[],[.34,1.22,2.06,2.9],[],[.42,1.3,2.0],[],[.5,1.3,2.2,3.1]],DOOR=[[],[[.45,1.05],[1.45,1.85]],[],[[.115,.445],[.95,1.5],[1.72,1.98]],[],[[.3,.9],[1.3,1.7]],[]];
 let s=0;ways.forEach(([x0,y0,x1,y1,tread],w)=>{const l=Math.hypot(x1-x0,y1-y0),dx=(x1-x0)/l,dy=(y1-y0)/l,up=w===2;let u=0;for(;;){
 const v=up?l-u:u,k=Math.min(u,l-u),near=w===2?l-u<1.0:w===3?u<.62:false,turn=1-sm(k/.10),a=tread? .010:.145*(up?sm((v-.55)/.35):1)*sm(k/.22),wave=a*(tread?Math.sin(u*9+w):Math.sin(v*14.6+w*2.1+.7*Math.sin(v*5+w))+.15*Math.sin(v*27+w))+(near? .0035*Math.sin(v*21)*sm(k/.1):0);
 const riv=tread?0:Math.max(0,...RIV[w].map(c=>bump(v,c-.11,c+.11))),door=tread?Math.max(0,...DOOR[w].map(([a,b])=>bump(u,a,b,.055))):0,rope=tread?0:(1-riv)*bump(v,.018,l-.03,.02)*(near?1:.86+.14*Math.sin(v*7+1)**2),h=.0150+.002*riv-.0132*door;
 Q.push({x:x0+dx*u,y:y0+dy*u,dx,dy,wave,a,riv,rope,door,h,s:s+u,tread,near,k,v,w});if(u>=l)break;u=Math.min(l,u+(near? .0085:turn>.02? .018:tread? .06:.012));}s+=l;});}
 {const R=.045,P=Q.map(q=>[q.x-q.dy*q.wave,q.y+q.dx*q.wave]);let a=0;const O=Q.map((q,i)=>{if(q.k>R*1.6)return P[i];let sx=0,sy=0,sw=0;for(let j=Math.max(0,i-14);j<Math.min(Q.length,i+15);j++){const d=Math.abs(Q[j].s-q.s);if(d>R)continue;const w=(1-(d/R)**2)*(Math.abs((Q[Math.min(Q.length-1,j+1)].s-Q[Math.max(0,j-1)].s))+1e-5);sx+=w*P[j][0];sy+=w*P[j][1];sw+=w;}return[sx/sw,sy/sw];});
 Q.forEach((q,i)=>{const p=O[Math.max(0,i-1)],r=O[Math.min(Q.length-1,i+1)],l=Math.hypot(r[0]-p[0],r[1]-p[1])||1;q.px=O[i][0];q.py=O[i][1];q.nx=-(r[1]-p[1])/l;q.ny=(r[0]-p[0])/l;if(l<1e-6){q.nx=-q.dy;q.ny=q.dx;}});}yield;
 for(let i=Q.length-1;i>=0;i--)if(((Q[i].x-cx)/hx)**2+((Q[i].y-cy)/hy)**2>1.06||Q[i].y>3.56)Q.splice(i,1);
 const P=[],N=[],A=[],Z=[],I=[],vert=(x,y,z,a,b,c,s,d,k,o,q,who)=>{P.push(x,y,z);N.push(a,b,c);A.push(s,d,k,o);Z.push(q.riv,q.rope,q.door,who);return P.length/3-1;};
 const strip=(cols,make,turn)=>{let was=null;for(const q of Q){const row=[];for(let j=0;j<cols;j++)row.push(make(q,j));if(was)for(let j=1;j<cols;j++){if(turn)I.push(was[j-1],row[j-1],was[j],was[j],row[j-1],row[j]);else I.push(was[j-1],was[j],row[j-1],row[j-1],was[j],row[j]);}was=row;}};
 for(const who of[0,1]){const e=who?1:-1,z=who?-DEEP:0,W=[0,.022,.055,.10,1];
 strip(5,(q,j)=>{const in9=q.h+.008,x0=q.px+e*q.nx*in9,y0=q.py+e*q.ny*in9,w=q.tread? .034:.30,far=[q.x+e*-q.dy*w,q.y+e*q.dx*w],t=j===4?1:Math.min(.9,W[j]/w*(q.tread? .3:1)),X=x0+(far[0]-x0)*t,Y=y0+(far[1]-y0)*t;return vert(X,Y,z+(q.tread? .0012:.0020),0,0,1,e*((q.y-Y)*q.dx-(q.x-X)*q.dy)-q.a+.30*(1-sm((q.a-.03)/.09)),Math.hypot(X-x0,Y-y0),0,.9,q,who);},!!who);yield;
 strip(2,(q,j)=>vert(q.px+e*q.nx*(q.h+.008*j),q.py+e*q.ny*(q.h+.008*j),z+.003,e*q.nx,e*q.ny,j,q.s,j,1,1,q,who),!!who);yield;}
 {const q=Q.find(q=>q.w===3),I4=[[-3.2,-.05],[.0,-.05],[-3.2,.036],[-.02,.036]].map(([x,y])=>vert(x,y,-.010,0,0,1,x,y,8,.75,q,0));I.push(I4[0],I4[1],I4[2],I4[2],I4[1],I4[3]);}
 {const zs=[.003,-.03,-.09,-.17,-DEEP,-DEEP-.05,-DEEP-.5];strip(zs.length,(q,j)=>vert(q.px-q.nx*q.h,q.py-q.ny*q.h,zs[j],q.nx,q.ny,0,q.s,zs[j],2,j<4?1:j===4? .8:.15,q,0),false);}yield;
 const broad=I.length;
 const tube=(pts,r,n,k,q,who,taper=0)=>{let was=null;for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],d=[0,1,2].map(c=>b[c]-a[c]),l=Math.hypot(...d)||1,D=d.map(v=>v/l),up=Math.abs(D[2])>.9?[1,0,0]:[0,0,1],u=[D[1]*up[2]-D[2]*up[1],D[2]*up[0]-D[0]*up[2],D[0]*up[1]-D[1]*up[0]],m=Math.hypot(...u),U=u.map(v=>v/m),V=[U[1]*D[2]-U[2]*D[1],U[2]*D[0]-U[0]*D[2],U[0]*D[1]-U[1]*D[0]],R=r*(taper&1&&i===0||taper&2&&i===pts.length-1? .15:1),row=[];for(let j=0;j<n;j++){const g=j/n*2*Math.PI,c=Math.cos(g),s=Math.sin(g),w=[0,1,2].map(h=>U[h]*c+V[h]*s);row.push(vert(pts[i][0]+w[0]*R,pts[i][1]+w[1]*R,pts[i][2]+w[2]*R,...w,i,r,k,.95,q,who));}if(was)for(let j=0;j<n;j++){const h=(j+1)%n;I.push(was[j],was[h],row[j],row[j],was[h],row[h]);}was=row;}return was;};
 const at=(w,v)=>{let b=null,d=1e9;for(const q of Q)if(q.w===w){const e=Math.abs(q.v-v);if(e<d){d=e;b=q;}}return b;},jit=a=>(rnd()-.5)*2*a;
 for(const who of[0,1]){const e=who?1:-1,z=who?-DEEP:0;
 for(let v=.028;v<.98;v+=.0145){const q=at(2,v);if(q.riv>.2)continue;const x0=q.px+e*(q.h+.017+.012*rnd()),y=q.py+jit(.003),r=.0035,z0=z+.0045+jit(.0035);tube([[x0,y,z0],[x0+e*(.05+.02*rnd()),y+jit(.004),z0+jit(.002)],[e*(.20+.11*rnd()),y+jit(.006),z0-.001]],r,5,3,q,who,2);}
 for(const c of[.34])for(let i=0;i<9;i++){const v=c-.096+.0205*i+jit(.003),q=at(2,v),x0=q.px+e*(q.h+.036+.010*rnd()),b=.0105+.004*rnd(),l=.30+.16*rnd(),z0=z+.008+.009*rnd()+(i%2)*.008,y1=v+(v-c)*.5;const pts=[[e*l,y1-b*1.4,z0+.004]];pts.push([x0+e*.10,v-b*1.15,z0]);for(let a=-80;a<=80;a+=32){const g=a*Math.PI/180;pts.push([x0+e*(.012-.012*Math.cos(g)),v+b*Math.sin(g),z0]);}pts.push([x0+e*.10,v+b*1.15,z0],[e*(l+jit(.04)),y1+b*1.4,z0+.004]);tube(pts,.005,6,4,q,who,3);}yield;}
 for(let v=.024;v<.98;v+=.0072){const q=at(2,v),dense=q.riv>.5;if(!dense&&(q.rope<.5||Math.round(v/.0072)%2))continue;for(let j=0,z=-.005;z>-DEEP-.035;j++,z-=dense? .0085:.0165){const w=v+(j%2? .0036:0)+jit(.0012),full=z<-DEEP-.002,x0=q.px-q.h,y=q.py+(w-v),m=[x0+q.h*(full?2:1.12),y+jit(.004),z+jit(.003)];tube([[x0,y,z],[(x0+m[0])/2,y+jit(.003),z+jit(.002)],m],dense? .0017:.0015,3,5,q,0,full?0:2);}}yield;
 {let r=0;for(let z=-.0052;z>-DEEP-.012;z-=.0083,r++){for(let u=.128+(r%2? .0048:0);u<.434;u+=.0096){const q=at(3,u),full=z<-DEEP-.002||z>-DEEP+.0&&false,y1=q.py-q.h-.008-(z>-.008? .004:-.004),y2=q.py+(full?q.h+.012:.0022),x=u+jit(.0006),z0=z+jit(.0005),top=tube([[x,y1,z0],[x,y2-.0012,z0],[x,y2,z0]],.0040,6,6,q,0,0);{const n=6,a=P.length/3;for(let j=0;j<n;j++){const g=top[j];vert(P[3*g],P[3*g+1],P[3*g+2],.3*N[3*g],1,.3*N[3*g+2],1,0,7,1,q,0);}const c=vert(x,y2-.0008,z0,0,1,0,0,0,7,.4,q,0);for(let j=0;j<n;j++)I.push(c,a+(j+1)%n,a+j);}}if(r%3===2)yield;}}
 yield;const g=new THREE.BufferGeometry(),nv=P.length/3;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(Int8Array.from(N,v=>Math.max(-127,Math.min(127,v*127))),3,true));g.setAttribute('aA',new THREE.BufferAttribute(new Float32Array(A),4));g.setAttribute('aZ',new THREE.BufferAttribute(Uint8Array.from(Z,v=>v*255),4,true));g.setIndex(new THREE.BufferAttribute(nv>65535?new Uint32Array(I):new Uint16Array(I),1));yield;
 const INK=FLESH.INK,m=FX.solid(set,{geo:g,flat:true,side:THREE.DoubleSide,rough:.5,wrap:.25,uniforms:{uTile:val(FLESH.tile()),uBeat9},head:`#ifdef attribute
attribute vec4 aA, aZ;
#endif
uniform vec4 uBeat9; varying vec4 vA, vZ; varying highp vec3 vM;`,fhead:'uniform sampler2D uTile;',move:'vA = aA; vZ = aZ; vM = p;',body:`
float k = vA.z, s = vA.x, d = vA.y, px = length(fwidth(vM)) * 0.6, riv = vZ.x, rope = vZ.y, door = vZ.z, who = vZ.w; vec4 t = texture2D(uTile, vM.xy * 3.1), t2 = texture2D(uTile, vM.xy * 14.0); m.open = vA.w; m.sun = vA.w; m.coat = 0.08;
if (k < 0.5) {
float rod9 = smoothstep(0.09, 0.20, d); vec3 c = mix(mix(${INK.pale}, vec3(0.330, 0.150, 0.160), 0.35 + 0.5 * (t.a - 0.5)), ${INK.pale}, rod9) * (0.84 + 0.30 * t2.b); c *= mix(1.0, 0.72 + 0.62 * (0.5 + 0.5 * cos(vM.y * 322.0)), rod9 * (1.0 - smoothstep(0.007, 0.018, px))); float see = 1.0 - smoothstep(0.0025, 0.0075, px), l = 0.5 + 0.5 * cos(6.2832 * vM.y / 0.0145 + 1.6 * (t.b - 0.5)); c *= mix(1.0, 0.62 + 0.60 * l, see * (rope + riv * 0.3) * (1.0 - rod9));

{ float end9 = texture2D(uTile, vec2(vM.x * 0.22 + 0.3, vM.y * 4.3)).a * 0.6 + texture2D(uTile, vec2(vM.x * 0.9, vM.y * 13.0)).b * 0.4; c = mix(c, ${INK.dark} * (0.86 + 0.30 * t.b) * mix(1.0, 0.72 + 0.56 * (0.5 + 0.5 * cos(vM.y * 161.0)), 1.0 - smoothstep(0.007, 0.018, px)), smoothstep(-0.012, 0.012, d - 0.262 + 0.16 * (end9 - 0.5)) * (1.0 - door)); }
float rag = 0.036 * (t2.a - 0.5) + 0.030 * (t.b - 0.5) + 0.012 * (l - 0.5) * see, felt = rope * max(1.0 - smoothstep(0.055, 0.118, d + rag), 1.0 - smoothstep(-0.010, 0.085, s + 1.8 * rag)), core9 = rope * (1.0 - smoothstep(0.018, 0.046, d + 0.6 * rag)), plate = riv * (1.0 - smoothstep(0.026, 0.032, d)), second = riv * smoothstep(0.036, 0.042, d) * (1.0 - smoothstep(0.060, 0.074, d)), mist = riv * (1.0 - smoothstep(0.07, 0.15, d + rag));
c = mix(c, vec3(0.040, 0.013, 0.025) * (0.55 + 0.9 * t2.a), 0.95 * felt); c = mix(c, vec3(0.013, 0.004, 0.011), 0.85 * core9); c = mix(c, vec3(0.052, 0.036, 0.092) * (0.8 + 0.5 * t2.a), 0.80 * mist); c = mix(c, vec3(0.030, 0.022, 0.058), max(0.94 * plate, 0.72 * second)); c = mix(c, vec3(0.050, 0.150, 0.150), 0.75 * door * (1.0 - smoothstep(0.004, 0.016, d)));
c *= mix(1.0, 0.55, smoothstep(0.012, 0.0, d) * (1.0 - door)); m.col = c * (1.0 - 0.18 * who); m.rough = 0.62; m.n = normalize(m.n + vec3(t2.a - 0.5, t2.b - 0.5, 0.0) * 0.25);
} else if (k < 1.5) {
float see = 1.0 - smoothstep(0.0012, 0.0030, px), e = abs(d - 0.5) * 2.0; vec3 far9 = mix(vec3(0.340, 0.205, 0.180), vec3(0.230, 0.180, 0.260), riv), edge = mix(vec3(0.620, 0.470, 0.380), vec3(0.200, 0.085, 0.090), smoothstep(0.30, 0.62, e)); m.col = mix(far9, edge, see); m.col = mix(m.col, vec3(0.070, 0.300, 0.300), 0.6 * door); m.rough = 0.5;
} else if (k < 2.5) {
float see = 1.0 - smoothstep(0.0012, 0.0040, px); vec2 q = vec2(s, vM.z) / 0.0011; float h9 = sin(q.x * 6.2832) * sin(q.y * 6.2832 + 3.1416 * floor(q.x)); vec4 b = texture2D(uTile, vec2(s, vM.z) * 2.3), b2 = texture2D(uTile, vec2(s, vM.z) * 9.0); m.col = mix(vec3(0.400, 0.235, 0.215), vec3(0.500, 0.330, 0.280), b.a) * (0.80 + 0.36 * b2.b); m.col = mix(m.col, vec3(0.052, 0.040, 0.092) * (0.7 + 0.6 * b2.a), 0.90 * riv); m.col = mix(m.col, vec3(0.105, 0.044, 0.056) * (0.62 + 0.76 * b2.a), 0.88 * rope); m.col = mix(m.col, vec3(0.060, 0.200, 0.205), 0.85 * door);
vec2 g9 = vec2(s, vM.z) / vec2(0.0096, 0.0166); vec2 a9 = fract(g9) - 0.5, c9 = fract(g9 + 0.5) - 0.5; a9 *= vec2(0.0096, 0.0166); c9 *= vec2(0.0096, 0.0166); float r9 = min(length(a9), length(c9)), hole = 1.0 - smoothstep(0.0008, 0.0016, r9), ring = smoothstep(0.0046, 0.0036, r9); see = 1.0 - smoothstep(0.0020, 0.0050, px); m.col = mix(m.col, mix(vec3(0.030, 0.110, 0.120), vec3(0.180, 0.520, 0.500), ring) * (1.0 - 0.8 * hole), door * see); m.coat = 0.25 * (1.0 - 0.8 * max(rope, riv)); m.rough = mix(0.38, 0.62, max(rope, riv)); m.thin = 0.4 * (1.0 - max(rope, riv));
} else if (k < 3.5) { m.col = vec3(0.640, 0.430, 0.330) * (0.80 + 0.4 * t2.a) * mix(vec3(0.16, 0.10, 0.17), vec3(1.0), smoothstep(0.10, 1.15, s)); m.rough = 0.45; m.thin = 0.3; }
else if (k < 4.5) { m.col = vec3(0.330, 0.300, 0.560) * (0.80 + 0.4 * t2.a); m.rough = 0.42; m.thin = 0.3; }
else if (k < 5.5) { m.col = mix(vec3(0.660, 0.400, 0.220), vec3(0.420, 0.380, 0.640), riv); m.thin = 0.5; m.rough = 0.4; }
else if (k > 7.5) { float g9 = texture2D(uTile, vM.xy * 9.0).a * 0.5 + texture2D(uTile, vM.xy * 23.0).b * 0.5; vec2 q9 = vM.xy / 0.0165, i9 = floor(q9), f9 = fract(q9) - 0.5; float h9 = fract(sin(dot(i9, vec2(127.1, 311.7))) * 43758.5); f9 -= 0.42 * (vec2(fract(h9 * 57.0), fract(h9 * 17.0)) - 0.5); float r9 = length(f9), w9 = clamp(px / 0.0165, 0.02, 0.2), on9 = step(1.0 - 1.1 * smoothstep(0.35, 0.65, textureLod(uTile, (i9 + 0.5) * 0.05, 0.0).a), h9) * (1.0 - smoothstep(0.005, 0.011, px)); m.col = vec3(0.235, 0.118, 0.122) * (0.80 + 0.40 * g9); m.col = mix(m.col, vec3(0.095, 0.042, 0.062) + 0.10 * smoothstep(0.24, 0.0, length(f9 - vec2(-0.07, 0.09))), smoothstep(0.27 + w9, 0.27 - w9, r9) * on9 * 0.88); m.rough = 0.7; }
else if (k < 6.5) { m.col = vec3(0.110, 0.440, 0.430); m.rough = 0.35; m.coat = 0.3; m.thin = 0.3; }
else { m.col = mix(vec3(0.004, 0.030, 0.035), vec3(0.210, 0.600, 0.570), smoothstep(0.35, 0.62, s)); m.rough = 0.35; m.coat = 0.3; }
`});
 FX.half(m,'vA vM s d px q h9 g9 a9 c9 q9 i9 f9');const seam=new THREE.Mesh(g,m);seam.frustumCulled=false;seam.renderOrder=2;L.g.add(seam);yield;
 {const n=70,b=new THREE.IcosahedronGeometry(1,1),q=new THREE.InstancedBufferGeometry();q.setAttribute('position',b.attributes.position);q.setAttribute('normal',b.attributes.position);const S=new Float32Array(4*n);for(let i=0;i<n;i++)S.set([.135+.29*rnd(),rnd(),rnd(),rnd()],4*i);q.setAttribute('iS',new THREE.InstancedBufferAttribute(S,4));q.instanceCount=n;q.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);
 const m9=FX.solid(set,{geo:q,flat:true,rough:.3,uniforms:{uBeat9},head:'#ifdef attribute\nattribute vec4 iS;\n#endif\nuniform vec4 uBeat9;',move:`float a = uBeat9.x * 1.25 - iS.z * 0.55, g = clamp(a, 0.0, 1.0), up = smoothstep(0.0, 1.0, g); vec3 c = vec3(iS.x + (iS.w - 0.5) * 0.10 * abs(2.0 * g - 1.0), -0.115 + 0.26 * g + 0.05 * iS.w * g, 0.010 - ${f(DEEP)} * smoothstep(0.50, 0.66, g)); float live = smoothstep(0.0, 0.12, a) * (1.0 - smoothstep(0.86, 1.0, a)); p = c + n * (0.0042 * live * uBeat9.y); if (live * uBeat9.y < 0.02) on = 0.0;`,body:'m.col = vec3(0.90, 0.36, 0.05); m.emi = vec3(1.0, 0.42, 0.07) * 0.16; m.coat = 0.0;'});const e=new THREE.Mesh(q,m9);e.frustumCulled=false;e.renderOrder=3;L.g.add(e);set.sparks=e;}yield;
 set.update=(S,t)=>{own(S,t);const lw=L.lw,on=L.g.visible;if(!on)return;uOpen.value=open(lw);uFore9.value=.6e-6*Math.pow(10,-lw);uLong.value=sm((-4.8-lw)/.55);const T=3.2,x=(t/T)%1;uBeat9.value.set(x*1.35,sm((-5.7-lw)/.4),0,0);set.sparks.visible=lw<-5.7;seam.visible=lw<-4.9;g.setDrawRange(0,lw>-5.12?broad:Infinity);};
 return set;
};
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
SETS.ht_motor=inSlices(function*(K){
 const lit=SETS.head.lights;if(late())yield;SETS.head.lights=FLESH.dark;if(late())yield;const set=(yield*SETS.head.bits(K));if(late())yield;SETS.head.lights=lit;if(late())yield;
 return yield*FLESH.motor.bits(K,set,'ht_motor',HT.night,HT.turns);
});
SETS.ht_motor.world={unit:1e-9,at:HT.place(...HT.fall),q:FLESH.about([0,0,1],HT.roll),lw:[-6.72,-6.74,-12,-12.1]};
SETS.ht_motor.prep=ms=>SETS.head.prep(ms)&&!!FLESH.soft('head','head',1,ms||8)&&!!FLESH.cord(ms||8);
SETS.ht_motor.heavy=true;
SETS.net_small=inSlices(function*(K){return netSmallSet(K,SETS.net_small.with());});
SETS.net_small.with=()=>({TRIP,net:'heart',front:90,world:SETS.net_small.world,bands:[{x:[-1155,-1045],y:[-480,480],z:100,col:'#c3b8ff',a:.34,m:1},{x:[-45,45],y:[-480,480],z:100,col:'#7fe0b4',a:.30}],pull:(t,lw)=>1100-1000*HT.beat(t,lw)[0]});
SETS.net_small.bits=function*(K){return yield*netSmallSet.bits(K,SETS.net_small.with());};
SETS.net_small.world=Object.assign({},SETS.ht_rods.world,{lw:[-5.55,-5.75,-7.45,-7.6]});
SETS.net_beat=inSlices(function*(K){const g=SETS.net_beat.bits(K);if(late())yield;let r;if(late())yield;do r=g.next();while(!r.done);if(late())yield;return r.value;});
SETS.net_beat.world=Object.assign({},SETS.ht_wall.world,{lw:[-2.95,-3.05,-4.3,-4.45]});
SETS.net_beat.prep=()=>FLESH.file('ht_joints').prep();
SETS.net_beat.bits=function*(K){
 const{THREE}=K,set=K.newSet('net_beat'),L=TRIP.level(set,SETS.net_beat.world),F=FLESH.file('ht_joints'),q=F.meta.q,n=F.meta.cells,m=F.meta.joints,U=NETKIT.uni(),sm=FLESH.smooth,B=NETMAP.BEAT,PACE=1e6*B.speed/B.slow;
 yield true;const D={cell:null,pair:F.arr('pair'),way:null};for(const k of['cell','way']){yield true;const a=F.arr(k),b=D[k]=new Float32Array(a.length);yield true;for(let i=0;i<b.length;i++)b[i]=a[i]*q;}yield true;
 const PIT=FLESH.file('ht_pit').meta,BOW=PIT.bend.map(v=>v*1e-3),HUMP=PIT.hump,bent=(x,y,z)=>{const v=Math.min(Math.abs(y)*1e-3,.985);return z+BOW[0]*x*x+BOW[1]*x*y+BOW[2]*y*y-HUMP[0]*1e3*(1-Math.pow(1-Math.pow(v,HUMP[1]),1/HUMP[1]));};
 for(const A of[D.cell,D.way])for(let i=0;i<A.length;i+=3){A[i+2]=bent(A[i],A[i+1],A[i+2]);if(i%2400===2397)yield true;}
 const pos=D.cell,V=i=>[pos[3*i],pos[3*i+1],pos[3*i+2]],deg=new Uint8Array(n);for(let j=0;j<2*m;j++)deg[D.pair[j]]++;yield true;
 FX.of(set).fog(5.5,.03);
 const uBeat={value:new THREE.Vector4(-1,0,PACE,1)},uMid={value:new THREE.Vector4(0,0,1,1)},more={uBeat,uMid},COOL='#86b9d6',HEAD=`uniform vec4 uBeat, uMid; float nbNear(vec2 p) { return 1.0 - smoothstep(0.80, 1.30, length((p - uMid.xy) * uMid.zw)); } vec2 nbAge(float way) { float a = (uBeat.x - way) / uBeat.z; return a < 0.0 ? vec2(0.0) : vec2(exp(-a * 5.0), smoothstep(0.0, 0.05, a)) * uBeat.y; }\n`,FRONT=13;
 const LIT='col = mix(col, vec3(0.42, 0.035, 0.012), smoothstep(0.0, 0.35, g9.y)); col = mix(col, vec3(1.0, 0.22, 0.025), smoothstep(0.25, 1.0, g9.y)); col = mix(col, vec3(1.0, 0.90, 0.66), g9.x);',RIM='more *= 1.0 - smoothstep(0.70, 1.0, length(PLACE * vec2(1.0 / 950.0, 1.0 / 660.0)));';
 const pe=NETKIT.pearls(set,n,U,{uniforms:more,head:HEAD,key:.95,shine:.55,lit:.8,move:`${RIM.replace('PLACE','iPos.xy')} vec2 g9 = nbAge(dot(iAux.zw, vec2(6528.0, 25.5))); ${LIT} float n9 = nbNear(iPos.xy), m9 = max(n9, 0.8 * g9.x); lit = max(lit, max(0.40 * g9.y, 1.5 * g9.x)); col *= mix(0.55, 1.0, m9); r *= uNetB.y * mix(0.50, 1.0, m9) * (1.0 + 0.22 * g9.y + 0.55 * g9.x);`,last:`D += F * (${FRONT}.0 * length(W[0].xyz));`});
 yield true;
 for(let i=0;i<n;i++)NETKIT.pearl(pe,i,V(i),i?4.6:7,FX.lin(i?COOL:'#f3f6ff'),i? .22:.7,.02+.5*Math.min(1,Math.hypot(pos[3*i],pos[3*i+1])/700));yield true;
 const P4=4,th=NETKIT.silk(set,P4*m,U,{sub:3,mid:true,base:.55,sheen:.5,lit:.9,uniforms:more,head:HEAD,move:`${RIM.replace('PLACE','iA.xy')} float l9 = distance(A, B), g8 = min(dot(iMid.xy, vec2(6528.0, 25.5)) + k * l9, dot(iMid.zw, vec2(6528.0, 25.5)) + (1.0 - k) * l9); vec2 g9 = nbAge(g8); ${LIT} float n9 = nbNear(0.5 * (iA.xy + iB.xy)), m9 = max(n9, 0.6 * g9.x), w9 = mix(0.40, 1.0, m9) * (1.0 + 0.35 * g9.y + 0.9 * g9.x); light = max(light, max(0.30 * g9.y, 1.4 * g9.x)); more *= mix(0.42, 1.0, max(m9, 0.5 * g9.y)); wa *= w9; wb *= w9;`,last:`D = P + V * (${FRONT-2}.0 * sc);`});
 {let k=0;const c=FX.lin(COOL).map(v=>v*.8);for(let j=0;j<m;j++){const[a,b]=[D.pair[2*j],D.pair[2*j+1]],w=i=>[D.way[9*j+i],D.way[9*j+i+1],D.way[9*j+i+2]+.6],pts=[V(a),w(0),w(3),w(6),V(b)],mid=Math.hypot(w(3)[0],w(3)[1])/700;k=NETKIT.lay(th,k,{pts,w:1.15,col:c,light:.16,when:.02+.5*Math.min(1,mid),seed:0});if(j%80===79)yield true;}}
 const bars=NETKIT.silk(set,m,U,{mid:true,base:.7,sheen:.3,lit:.9,uniforms:more,head:HEAD,move:`float n9 = nbNear(0.5 * (iA.xy + iB.xy)); vec2 g9 = nbAge(dot(iMid.xy, vec2(6528.0, 25.5))); ${LIT} light = max(light, max(0.45 * g9.y, 1.5 * g9.x)); more *= n9; wa *= n9 * (1.0 + 0.6 * g9.x); wb *= n9 * (1.0 + 0.6 * g9.x);`,last:`D = P + V * (${FRONT-1}.0 * sc);`});bars.name='net-bars';yield true;
 {const c=FX.lin('#e6eef6');for(let j=0;j<m;j++){const o=9*j,x=D.way[o+3],y=D.way[o+4],z=D.way[o+5]+.8,dx=D.way[o+6]-D.way[o],dy=D.way[o+7]-D.way[o+1],l=Math.hypot(dx,dy)||1,u=-dy/l*6.5,v=dx/l*6.5;NETKIT.lay(bars,j,{pts:[[x-u,y-v,z],[x+u,y+v,z]],w:1.5,col:c,light:.30,when:.02+.5*Math.min(1,Math.hypot(x,y)/700),seed:0});if(j%160===159)yield true;}}yield true;
 const inner=new THREE.Group();inner.matrixAutoUpdate=false;inner.add(th,bars,pe);L.g.add(inner);const near=r=>{let i=0;while(i<n&&Math.hypot(pos[3*i]-pos[0],pos[3*i+1]-pos[1])<r)i++;return i;},upTo=new Uint32Array(n+1);{let j=0;for(let i=0;i<=n;i++){while(j<m&&Math.max(D.pair[2*j],D.pair[2*j+1])<i)j++;upTo[i]=j;}}
 yield true;
 const G=HT.net.beat,[HX,HY]=G.size,TX=400,TY=280,SX=TX/(2*HX),SY=TY/(2*HY),WIDE=21,seg=new Int16Array(TX*TY).fill(-1),part=new Uint8Array(TX*TY),LEN=new Float32Array(4*m),WAY=new Float32Array(8*m);{const best=new Float32Array(TX*TY).fill(WIDE*WIDE);yield true;
 for(let j=0;j<m;j++){const p=[V(D.pair[2*j]),D.way.subarray(9*j,9*j+3),D.way.subarray(9*j+3,9*j+6),D.way.subarray(9*j+6,9*j+9),V(D.pair[2*j+1])];
 for(let k=0;k<4;k++){const[x0,y0,z0]=p[k],x1=p[k+1][0],y1=p[k+1][1],dx=x1-x0,dy=y1-y0,l=dx*dx+dy*dy||1,i0=Math.max(0,Math.ceil((Math.min(x0,x1)-WIDE+HX)*SX-.5)),i1=Math.min(TX-1,Math.floor((Math.max(x0,x1)+WIDE+HX)*SX-.5)),j0=Math.max(0,Math.ceil((Math.min(y0,y1)-WIDE+HY)*SY-.5)),j1=Math.min(TY-1,Math.floor((Math.max(y0,y1)+WIDE+HY)*SY-.5));LEN[4*j+k]=Math.hypot(dx,dy,p[k+1][2]-z0);
 for(let v=j0;v<=j1;v++)for(let u=i0;u<=i1;u++){const x=(u+.5)/SX-HX-x0,y=(v+.5)/SY-HY-y0,t=Math.max(0,Math.min(1,(x*dx+y*dy)/l)),d=(x-dx*t)**2+(y-dy*t)**2,o=v*TX+u;if(d<best[o]){best[o]=d;seg[o]=4*j+k;part[o]=255*t;}}}
 if(j%16===15)yield true;}}
 const far=new Float32Array(TX*TY).fill(1e6),tex=new THREE.DataTexture(far,TX,TY,THREE.RedFormat,THREE.FloatType);tex.name='the beat from above';G.tBeat.value=tex;G.uBeat.value.w=0;yield true;
 let was=null,start=0,from=0,last=null;const bytes=v=>{const u=Math.min(65535,Math.round(v*10));return[u>>8,u&255];},mat=new THREE.Matrix4(),_s=new THREE.Vector3();
 function begin(i){const g=beginBits(i,NETMAP.wave(D,i));while(!g.next().done);}
 function*beginBits(i,W){
 start=i;const A=pe.at.iAux,M=th.at.iMid;for(let c=0;c<n;c++)A.set(bytes(W.cell[c]),4*c+2);
 for(let j=0;j<m;j++){const o=4*j,a=W.cell[D.pair[2*j]],s=W.joint[j],b=W.cell[D.pair[2*j+1]],u=Math.min(a+LEN[o],s+LEN[o+1]),v=Math.min(s+LEN[o+2],b+LEN[o+3]),t=[a,u,s,v,b];for(let k=0;k<4;k++){M.set([...bytes(t[k]),...bytes(t[k+1])],4*(o+k));WAY[2*(o+k)]=t[k];WAY[2*(o+k)+1]=t[k+1];}bars.at.iMid.set([...bytes(s),...bytes(s)],4*j);if(j%160===159)yield;}yield;
 for(let o=0;o<far.length;o++){if(o%16000===15999)yield;const g=seg[o];if(g<0)continue;const k=part[o]/255,a=WAY[2*g]+k*LEN[g],b=WAY[2*g+1]+(1-k)*LEN[g];far[o]=a<b?a:b;}
 pe.sent('iAux');th.sent('iMid');bars.sent('iMid');tex.needsUpdate=true;
 }
 const plates={key:'beat',mode:'near',lone:true,n:1,all:1,a:0,dt:0,name:()=>'our wave starts here',get big(){return VIEW.xr?1.3:1;},what:()=>'press another cell',col:()=>[1,.9,.7],at(i,to){const e=mat.elements,x=pos[3*start],y=pos[3*start+1],z=pos[3*start+2];to[0]=e[0]*x+e[4]*y+e[8]*z+e[12];to[1]=e[1]*x+e[5]*y+e[9]*z+e[13];to[2]=e[2]*x+e[6]*y+e[10]*z+e[14];to[3]=7*U.uNetB.value.y*mat.size;}};
 let W0;{const g=NETMAP.wave.bits(D,0);for(let r=g.next();!(W0=r.done?r.value:null);r=g.next())yield true;}yield true;const slant=Math.round(NETMAP.slant(D,0,W0));yield true;for(const g=beginBits(0,W0);!g.next().done;)yield true;was=0;yield true;
 return Object.assign(set,{
 params:{net_beat:0,net_node:0,net_link:0,net_sel:'',net_xr:0},U,pos,n,pe,th,deg,near:.022,facts:{cells:n,joints:m,mean:2*m/n,slow:B.slow,speed:B.speed,slant},nameOf:i=>'beat:'+i,plateOf:()=>'',
 update(S,t,dt){
 const a=S.net_beat||0,on=L.put(S)&&a>0;HT.wave.on=on?a*sm(1.6*(S.net_node||0)):0;G.uBeat.value.w=HT.wave.on;if(!on){L.g.visible=false;last=null;return;}const big=.3+.7*sm((a-.22)/.78);FX.of(set).uMelt.value=sm(a/.22);
 const sel=S.net_sel||'',i=sel.startsWith('beat:')?Math.min(n-1,Math.max(0,+sel.slice(5)|0)):0;if(last===null||Math.abs(t-last)>1)from=0;if(was!==i){from=last!==null&&was!==null?t:0;was=i;begin(i);}last=t;HT.wave.from=from;
 {const W=1e6*Math.pow(10,L.lw),x=pos[3*start],y=pos[3*start+1],v=uMid.value,k=from>0&&t-from>.001?1-Math.exp(-Math.min(.1,dt||.016)/.15):1,r=Math.max(210,.72*W);v.set(v.x+(x-v.x)*k,v.y+(y-v.y)*k,1/r,1.9/r);G.uRound.value.copy(v);}
 const x=Math.max(0,t-from)%B.every,wake=1-sm((x-B.rest[0])/(B.rest[1]-B.rest[0]));uBeat.value.set(x*PACE,wake,PACE,1);G.uBeat.value.set(x*PACE,wake,PACE,HT.wave.on);
 const u=U.uNet.value,lw=L.lw,W=1e6*Math.pow(10,lw);u.set(S.net_node,S.net_link,1,0);U.uNetB.value.set(big*Math.max(1,.0062*W/1.15),big*Math.max(1,.0135*W/5),.75,1);
 const c=near(5*W+60);pe.geometry.instanceCount=c;th.geometry.instanceCount=P4*upTo[c];bars.geometry.instanceCount=upTo[c];
 const g=HT.net.g,b=HT.beat(t,lw);if(g)inner.matrix.copy(g.matrix).scale(_s.set(b[0],b[1],b[1]));inner.matrixWorldNeedsUpdate=true;
 NETKIT.say.from(inner,mat);plates.key='beat'+start;plates.a=a*Math.min(1,S.net_link*1.4);plates.dt=Math.min(.1,dt||.016);if(plates.a>.004)NETKIT.say.show(plates);
 },
 });
};
SETS.net_seam=inSlices(function*(K){return netSmallSet(K,SETS.net_seam.with());});
SETS.net_seam.bits=function*(K){return yield*netSmallSet.bits(K,SETS.net_seam.with());};
SETS.net_seam.with=()=>({TRIP,name:'net_seam',net:'seam',front:30,big:1.3,hold:[.24,.26],rest:.7,fine:.26,all:true,world:SETS.net_seam.world});
SETS.net_seam.world={unit:1e-9,at:HT.seam.at,q:HT.seam.q,lw:[-5.85,-5.95,-7.25,-7.4]};
SETS.net_seam.prep=ms=>SETS.ht_seam.prep(ms);
yield;const WING_D = { sets: {"ht_wall":{"lw":[-0.952,-0.964,-5.85,-6]},"ht_cell":{"lw":[-3.83,-3.95,-6.85,-7.05]},"ht_rods":{"lw":[-5.3,-5.5,-99,-100]},"ht_motor":{"lw":[-6.72,-6.74,-99,-100]},"ht_seam":{"lw":[-4.2,-4.35,-99,-100],"fork":"seam"},"net_beat":{"lw":[-2.95,-3.05,-4.3,-4.45],"net":true},"net_small":{"lw":[-5.55,-5.75,-7.45,-7.6],"net":true},"net_seam":{"lw":[-5.85,-5.95,-7.25,-7.4],"fork":"seam","net":true}}, tracks: {"heart_rate":[62],"heart_cells":[1,[183.6,2.4,1,0.915],[190.1,4.3,0.915,0]],"heart_home":[0,[220.4,1.8,0,0.65],[224.3,1.7,0.65,1]],"heart_cut":[0,[202.3,1.9,0,1],[208.5,1.05,1,0]],"heart_ghost":[0,[203.6,0.8,0,1],[206.2,0.6,1,2],[208.2,0.45,2,0]],"heart_gold":[0,[218,1,0,1],[224.2,0.9,1,0]],"head_all":[0,[172,1.8,0,1]],"head_turns":[0,[156.5,0.1,0.86,0.86],[158.6,0.85,0.86,1],[159.55,0.5,1,1.25],[160.05,0.6,1.25,1.42],[160.65,0.6,1.42,1.55],[161.25,0.5,1.55,1.67],[161.95,1.2,1.67,2],[163.6,3.3,2,3],[167.4,1.2,3,3.25],[169,1,3.25,3.45],[172,8.7,3.45,5.4]]}, site: [0,0,0], turn: [0,0,0,1], unit: 1, params: function (S, V, k) { HT.still = V.fork === 'seam' ? FLESH.smooth((-3.7 - V.lw) / .5) : 0; if (k === 'ht_wall') S.who = V.who; if (k === 'ht_cell' || k === 'ht_rods' || k === 'ht_motor') S.aside = V.fork === 'seam' && V.lw < (k === 'ht_cell' ? -5.42 : 0); } };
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
