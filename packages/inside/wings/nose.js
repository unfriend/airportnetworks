// Written by packages/inside/src/build.mjs from src/wings/nose.mjs and packages/infection/src, whose sets it takes as they are: never edited by hand
document.dispatchEvent(new CustomEvent('inside-wing', { detail: { name: 'nose', make: (function* (O) {
'use strict';
const { FX, GL, HOST, KEY, NETPROT, PORTER, T, TEXT, THREE, bitsOf, createImageBitmap, fetch, inSlices, inTurn, late, late8, netMapSet, netSmallSet } = O;
yield;const SETS = {};
const pkgUrl = f => HOST.pkgUrl('infection', f);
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
const WAY=({C,CHI,face,ground,at,UM,NM})=>[
 [0,CHI,9.6e-8,face(41.9,-87.9)],
 [7.09,CHI,1.1e-7,face(41.9,-87.9)],
 [11.64,CHI,1600000,face(41.9,-84)],
 [13.84,C,8400000,face(41,-74)],
 [35.23,C,7900000,face(38,-52)],
 [42.42,C,7900000,face(38,-56)],
 [43.78,CHI,12500000,face(-4,-84)],
 [45.51,CHI,21500000,face(27,-88)],
 [53.37,CHI,21500000,face(24,-88)],
 [77.4,CHI,21500000,face(18,-88)],
 [80.81,C,7200000,face(44,-34)],
 [84.63,[0,0,0],1300000,face(47.6,10)],
 [89.02,[-600,300,-350],1500,ground(34,26)],
 [91.02,[-655,309,-391],74,ground(15,24)],
 [95.75,[-498,294,-287],50,ground(12,14)],
 [97.05,[0,4,0],75,ground(30,5)],
 [99.96,[0,2,0],6,ground(37,-5)],
 [103.95,[0,1.2,0],1.15,ground(8)],
 [108.22,[0,1.42,0],0.52,ground(4)],
 [120.21,[.03,1.5,0],0.33,ground(3)],
 [125.66,[.10,1.51,0],0.25,ground(3)],
 [130.82,[.215,1.50,0],0.1,ground(3)],
 [140.25,[.222,1.525,0],0.055,ground(5)],
 [146.73,at(-.008,.004),0.024,ground(7)],
 [149.91,at(-.001,.0006),0.004,ground(11)],
 [155.59,at(0,0),0.00012,ground(25)],
 [159.23,at(0,5*UM),0.000036,ground(25)],
 [172.35,at(0,7*UM),0.000022,ground(23)],
 [178.58,at(-.13*UM,7.14*UM),3e-7,ground(13)],
 [182.22,at(-.05*UM,7.13*UM),1.75e-7,ground(11)],
 [186.4,at(0,7.13*UM),1.65e-7,ground(10)],
 [187.58,at(0,7*UM),7e-7,ground(12)],
 [188.95,at(0,3.6*UM),0.0000027,ground(15)],
 [189.85,at(0,.9*UM),0.00000225,ground(15)],
 [192.63,at(8*NM,88*NM),1e-7,ground(11)],
 [198.81,at(14*NM,78*NM),9.4e-8,ground(11)],
 [204.76,at(18*NM,64*NM),8e-8,ground(9)],
 [209.13,at(9*NM,60*NM),7.6e-8,ground(9)],
 [213,at(0,5*NM),1.1e-7,ground(11)],
 [219.09,at(0,-80*NM),1.6e-7,ground(10)],
 [219.95,at(0.038*UM,-0.037*UM),1.4e-7,ground(8)],
 [221.23,at(-0.065*UM,-0.062*UM),8.8e-8,ground(8)],
 [222.14,at(-0.051*UM,-0.222*UM),3.8e-8,ground(8)],
 [223.14,at(-0.017*UM,-0.179*UM),2.4e-8,ground(8)],
 [224.5,at(0.042*UM,-0.216*UM),2.3e-8,ground(8)],
 [225.68,at(-0.070*UM,-0.210*UM),2.6e-8,ground(8)],
 [227.14,at(0.820*UM,-0.168*UM),1.6e-7,ground(8)],
 [228.41,at(1.940*UM,-4.019*UM),5.6e-7,ground(8)],
 [229.77,at(0.631*UM,-3.446*UM),9.3e-7,ground(8)],
 [231.23,at(1.203*UM,-5.327*UM),8.3e-7,ground(8)],
 [232.43,at(0.761*UM,-6.716*UM),4.5e-7,ground(8)],
 [233.61,at(0.956*UM,-9.101*UM),2.2e-7,ground(8)],
 [234.97,at(1.003*UM,-8.999*UM),1.4e-7,ground(8)],
 [236.61,at(0.997*UM,-8.990*UM),1.1e-7,ground(8)],
 [238.43,at(0.988*UM,-8.930*UM),7.8e-8,ground(8)],
 [239.69,at(0.969*UM,-9.052*UM),2.9e-8,ground(8)],
 [240.87,at(1.010*UM,-9.042*UM),1.5e-8,ground(8)],
 [242.51,at(1.003*UM,-9.041*UM),1.3e-8,ground(8)],
 [244.33,at(1.003*UM,-9.042*UM),1.3e-8,ground(8)],
 [246.33,at(1.012*UM,-9.040*UM),1.4e-8,ground(8)],
 [247.78,at(1.012*UM,-9.047*UM),1.5e-8,ground(8)],
 [249.28,at(0.997*UM,-9.021*UM),2.6e-8,ground(8)],
 [250.83,at(1.054*UM,-9.163*UM),1.2e-7,ground(8)],
 [252.1,at(1.041*UM,-9.127*UM,-0.003*UM),1.6e-7,ground(8)],
 [253.55,at(1.014*UM,-9.027*UM,0.009*UM),1.7e-7,ground(8)],
 [255.55,at(1.119*UM,-9.437*UM,-0.034*UM),1.9e-7,ground(8)],
 [257.37,at(1.395*UM,-10.209*UM,-0.251*UM),2.7e-7,ground(8)],
 [259.1,at(1.707*UM,-11.338*UM,-1.318*UM),4.8e-7,ground(8)],
 [260.88,at(1.2*UM,-11.2*UM,-.8*UM),9e-7,ground(14)],
 [264.15,at(1.5*UM,-13.18*UM,-2.59*UM),1.5e-7,ground(8)],
 [265.97,at(1.5*UM,-13.2*UM,-2.6*UM),1.3e-7,ground(16)],
 [267.15,at(1.514*UM,-13.128*UM,-2.568*UM),2.6e-8,ground(46)],
 [268.34,at(1.502*UM,-13.233*UM,-2.636*UM),1.9e-8,ground(46)],
 [269.7,at(1.489*UM,-13.361*UM,-2.727*UM),2.1e-8,ground(46)],
 [271.06,at(1.443*UM,-14.059*UM,-3.540*UM),1.7e-7,ground(28)],
 [273.31,at(1.42*UM,-17.12*UM,-4*UM),0.00000102,ground(11)],
 [280.31,at(1.3*UM,-17*UM,-4*UM),0.0000015,ground(10)],
 [300.45,at(1.3*UM,-17*UM,-4*UM),0.00000175,ground(10)],
 [301.9,at(0,-9*UM),0.0000105,ground(12)],
 [304.81,at(72*NM,66*NM),2.05e-7,ground(16)],
 [307.17,at(80*NM,64*NM),2.05e-7,ground(16)],
 [308.54,at(110*NM,52*NM,-62*NM),1e-7,ground(7)],
 [311.54,at(114*NM,62*NM,-62*NM),1.05e-7,ground(8)],
 [313.83,at(0,0,-6*UM),0.000042,ground(38)],
 [316.37,at(0,0,-4*UM),0.00015,ground(72)],
 [319.83,at(0,0,-2*UM),0.00019,ground(77)],
 [320.65,at(0,0,0),0.00038,ground(56)],
 [323.01,[.10,1.5,0],0.33,ground(5)],
 [328.01,[0,1.35,0],1.3,ground(9)],
 [331.13,[.06,1.45,0],0.8,ground(7)],
 [337.14,at(0,78*NM),1e-7,ground(11)],
 [341.5,at(4*NM,76*NM),9.6e-8,ground(11)],
 [344.5,at(24*NM,84*NM),1.2e-7,ground(11)],
 [346.23,at(0,0,-4*UM),0.000065,ground(50)],
 [348.23,at(0,0,-6*UM),0.000125,ground(64)],
 [352.14,at(0,0,-4*UM),0.00016,ground(68)],
 [352.86,at(0,0,0),0.00042,ground(48)],
 [354.55,[0,1.42,0],0.6,ground(5)],
 [360.73,[0,1.35,0],1.5,ground(11)],
 [362.42,[0,2,0],8,ground(43,-5)],
 [364.05,[0,200,0],900,ground(34,10)],
 [366.15,[0,0,0],1500000,face(47,8)],
 [368.24,C,7700000,face(36,-36)],
 [375.19,C,7500000,face(32,-33)],
 [380.55,CHI.map((v,i)=>.5*C[i]+.25*v),5700000,face(27,-33)],
 [381.92,CHI.map((v,i)=>.5*C[i]+.25*v),5500000,face(26,-32)],
 [384.74,C,8300000,face(24,-5)],
];
yield;const TEMPO=[[0,''],[37.23,'days'],[53.37,''],[65.54,'week'],[77.04,''],[103.67,'life'],[149.45,''],[155.59,'slow'],[177.13,'half'],[202.04,'half'],[221.32,'minute'],[261.79,'ten'],[279.85,''],[302.45,'minute'],[312.1,'hours'],[322.1,'life'],[330.95,''],[345.14,'hours'],[352.41,''],[354.55,'life'],[361.64,''],[369.15,'week'],[376.55,'']];
yield;const STOPS={"globe":46.87,"map":70.81,"vienna":89.93,"hall":114.58,"nose":141.16,"lawn":167.8,"door":202.95,"ride":227.68,"nucleus":299.54,"ring":317.1};
yield;const MARK={"seed":16.02,"wave":35.23,"back":53.37,"bare":56.1,"front":64.63,"fold":73.4,"fly":80.08,"breath":103,"slime":176.22,"cut1":183.58,"cut2":184.72,"cut3":185.67,"free":186.45,"land":189.95,"sugar":201.13,"gulp":219.11,"walk":224.31,"pump":237.31,"gate":270.42,"net":280.22,"out":299.88,"snip":309.95,"again":327.68,"snap":381.83};
yield;const WORLD=(()=>{
 const D=Math.PI/180,R=6371000,LAT=48.1206,LON=16.5650,HEADING=300;
 const ecef=(la,lo)=>[Math.cos(la*D)*Math.cos(lo*D),Math.cos(la*D)*Math.sin(lo*D),Math.sin(la*D)];
 const frame=(la,lo)=>({U:ecef(la,lo),N:[-Math.sin(la*D)*Math.cos(lo*D),-Math.sin(la*D)*Math.sin(lo*D),Math.cos(la*D)],E:[-Math.sin(lo*D),Math.cos(lo*D),0]});
 const H=frame(LAT,LON),ch=Math.cos(HEADING*D),sh=Math.sin(HEADING*D),mix=(a,s,b,c)=>a.map((v,i)=>v*s+b[i]*c),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const X=mix(H.N,-sh,H.E,ch),Y=H.U,Z=mix(H.N,-ch,H.E,-sh),into=v=>[dot(v,X),dot(v,Y),dot(v,Z)];
 const dir=(la,lo)=>into(ecef(la,lo));
 function rows(a,b,c){
 const m=[a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]],t=m[0]+m[4]+m[8];let q,s;
 if(t>0){s=Math.sqrt(t+1)*2;q=[(m[7]-m[5])/s,(m[2]-m[6])/s,(m[3]-m[1])/s,s/4];}
 else if(m[0]>m[4]&&m[0]>m[8]){s=Math.sqrt(1+m[0]-m[4]-m[8])*2;q=[s/4,(m[1]+m[3])/s,(m[2]+m[6])/s,(m[7]-m[5])/s];}
 else if(m[4]>m[8]){s=Math.sqrt(1+m[4]-m[0]-m[8])*2;q=[(m[1]+m[3])/s,s/4,(m[5]+m[7])/s,(m[2]-m[6])/s];}
 else{s=Math.sqrt(1+m[8]-m[0]-m[4])*2;q=[(m[2]+m[6])/s,(m[5]+m[7])/s,s/4,(m[3]-m[1])/s];}
 return q;
 }
 const face=(la,lo)=>{const F=frame(la,lo);return rows(into(F.E),into(F.N),into(F.U));};
 return{R,LAT,LON,HEADING,D,dir,face,rows,X,Y,Z,C:[0,-R,0],CHI:dir(41.98,-87.90).map((v,i)=>v*R-(i===1?R:0)),SITE:[0.225286,1.534473284,-0.010532]};
})();
yield;const TRIP=(()=>{
 const S0=WORLD.SITE,at=(x,y,z=0)=>[S0[0]+x,S0[1]+y,S0[2]+z],UM=1e-6,NM=1e-9,{face,C,CHI}=WORLD;
 return Object.assign(wayPath(WAY({C,CHI,face,ground:wayPath.ground,at,UM,NM}),{steps:12,far:40,not:(L,p)=>p.at<MARK.seed&&L.unit<1e6&&!L.first&&!L.here}),{at,UM,NM});
})();
yield;const INF_DATA=(()=>{
 const NET={N:0,E:0},ORD=0,VIE=0;let out=null,less=null,f=null;
 const outbreak=()=>out||(out=null),fewer=()=>less||(less=null);
 const facts=()=>{
 if(f)return f;const r={at:[0]},fit={km:0,d:0},c=r;
 return(f={airports:NET.N,routes:NET.E,fitKm:Math.round(100*fit.km),fitMap:Math.round(100*fit.d),vienna:Math.round(r.at[VIE]),later:Math.round(c.at[VIE]-r.at[VIE]),
 letters:13588,
 proteins:13460,links:141296,partners:1184,held:20,middle:7,
 });
 };
 return{from:'ORD',to:'VIE',ORD,VIE,outbreak,fewer,get facts(){return facts();},colours:{carry:'#ff4d6d',shut:'#46d9ff'}};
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
yield;const FLU=(()=>{
 const q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),d=new THREE.Vector3(),rnd=s=>()=>{s=Math.imul(s,48271)%2147483647;return(s&0xffffff)/16777216;};
 const piece=(geo,a,b,tint)=>{d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();q.setFromUnitVectors(up,d);return{geo,at:[a[0],a[1],a[2],1],q:[q.x,q.y,q.z,q.w],tint};};
 const worn=new Map(),cream=g=>{let o=worn.get(g);if(o)return o;o=new THREE.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(g.index);o.userData=g.userData;const a=g.attributes.aCol,A=a.array.slice(),n=a.count,l=i=>A[4*i]+A[4*i+1]+A[4*i+2];let m=0;for(let i=0;i<n;i++)m+=l(i)/n;for(let i=0;i<n;i++){const q=Math.pow(l(i)/m,1.3);for(let k=0;k<3;k++)A[4*i+k]=Math.min(255,[226,168,134][k]*q);}o.setAttribute('aCol',new THREE.BufferAttribute(A,4,true));worn.set(g,o);return o;};
 function cortex(geo,step){
 const r=rnd(911),out=[],go=(x,y,z,a,b,n,deep,id)=>{
 for(let k=0;k<n;k++){a+=(r()-.5)*.08;b+=(r()-.5)*.06+(y>-20?-.05:y<-58? .05:0);const e=[x+step*Math.cos(a)*Math.cos(b),y+step*Math.sin(b),z+step*Math.sin(a)*Math.cos(b)];if(e[2]>-6||e[1]>-10||e[2]<-27)break;const s=1-.15*r();out.push(piece(cream(geo(z)),[x,y,z],e,[255*s,255*s,255*s,255*((id*.37)%1)]));if(deep<2&&k&&r()<.3)go(x,y,z,a+(r()<.5?1.22:-1.22),b+(r()-.5)*.3,2+Math.floor(3*r()),deep+1,id+.5+k);[x,y,z]=e;}};
 for(let i=0;i<26;i++)go((r()-.5)*620,-12-40*Math.pow(r(),1.4),-8-16*r(),(r()<.5?0:3.1416)+.9*(r()-.5),(r()-.5)*.25,4+Math.floor(6*r()),0,i);return out;
 }
 function crowd(T){
 const r=rnd(2221),out=[],C=[[.60,.235,.195],[.50,.200,.215],[.70,.40,.285],[.42,.150,.180],[.66,.32,.28],[.78,.52,.39]],c=(i,q)=>C[i].map(v=>255*Math.sqrt(v*q)),KIND=[2,3,4,5,6,7,8,9,10,11,15];
 const FLOOR=[214,158,140],low=(v,y)=>v.map((q,i)=>q+(FLOOR[i]*.92-q)*Math.min(.84,.52+.32*Math.max(0,-y-40)/160));
 for(let i=0;i<430;i++){const big=i<13,k=big?i%2:KIND[Math.floor(Math.pow(r(),.75)*11)],s=T[k],x=520*(r()+r()-1),y=(big?-12:-6)-s-(big?90:330)*Math.pow(r(),1.5),z=-s*.5-6-13*r(),thin=!big&&y<-90&&r()<.45;const colour=low(big?[158,96,100].map(v=>v*(.88+.12*r())):c(Math.floor(r()*6),.46+.30*r()),y),late=r();if(thin)continue;out.push([x,y,z,s,...colour,k,Math.min(.99,.10+Math.hypot(x,y)/560+.15*late)]);}
 for(let i=0;i<26;i++){const k=12+i%3,z=-30-330*r(),y=60+200*r(),x=(r()-.5)*(520-z*.6),q=.75+.25*r();out.push([x,y,z,T[k],226*q,178*q,152*q,k,r()]);}
 return out;
 }
 return{cortex,crowd};
})();
yield;const NOSESHORE={
 GRAIN:{value:null},
 ON:{value:0},
 TUBE:`
attribute vec4 iA, iB; uniform highp sampler2D uBeatT, uCells; uniform float uCalm; uniform vec3 uShow; varying highp vec3 vV; varying vec3 vN; varying vec4 vA, vB;
FX_HEAD
POSED

float there = 1.0;
highp vec3 line(float s) {
if (iB.w > 1.5) { vec4 c = textureLod(uCells, vec2(iA.x, -iA.y) / 256.0, 0.0); float e = 1.0 - min(c.z * 1.7, 1.0), f = clamp((c.w - 0.58) * 3.0, 0.0, 1.0); there = step(0.35, f);
return vec3(iA.x, f * 1.15 * sqrt(max(1.0 - e * e, 0.0)) * smoothstep(3.0, 9.0, length(iA.xy)) * smoothstep(0.0, 1.6, -iA.y) - 0.03, iA.y) + vec3(iB.x * s, s, iB.y * s) * iA.w; }
if (iB.w > 0.5) { vec2 r0 = iA.xy, sw = swell(r0); sw.y *= mix(1.0, 0.10, uCalm); float ph = sw.x + 0.17 * (iB.z - 0.5); vec2 lean = mix(1.0, 0.25, uCalm) * 0.12 * iB.xy; vec3 b = textureLod(uBeatT, vec2(ph, (s * 16.0 + 0.5) / 17.0), 0.0).xyz;
vec3 q = mix(mix(vec3(lean.x * s * (0.35 + 0.65 * s), s, lean.y * s), posed(r0, s, iB.z, iB.x), 0.85 * uCalm), b + vec3(lean.x, 0.0, lean.y) * 0.45 * s, sw.y); float y = s * iA.w; q.z = min(q.z, 0.0) * smoothstep(0.05, 0.4, s); return vec3(r0.x, -0.03, r0.y) + q * iA.w; }
return vec3(iA.x, -0.02, iA.y) + vec3((iB.xy + 0.05 * vec2(sin(uT * 1.7 + iB.z * 40.0), sin(uT * 1.3 + iB.z * 60.0))) * s * (0.25 + 0.75 * s), s).xzy * iA.w; }
void main() {
float R = iA.z * uShow.x, H = iA.w, y = min(position.y, 1.0) * (H - iA.z) / H, a = position.x; highp vec3 c = line(y), c1 = line(y + 0.02), T = normalize(c1 - c), X = normalize(cross(T, vec3(0.0, 0.0, 1.0))), Y = cross(X, T); float over = max(position.y - 1.0, 0.0) * 1.5708, up = y * H, foot = exp(-up / (0.35 * iA.z));
bool hair = iB.w > 0.5 && iB.w < 1.5; R *= there; R *= hair ? (1.0 - 0.20 * exp(-pow((up - 0.085) / 0.07, 2.0)) + 0.30 * exp(-up / 0.022)) * (1.0 - 0.18 * y * y) : (1.0 + 0.55 * foot) * (1.0 - 0.10 * y); foot *= hair ? 0.25 : 1.0; vec3 o = X * cos(a) + Y * sin(a), n = o * cos(over) + T * sin(over); n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.8 * foot)); highp vec3 p = c + o * (R * cos(over)) + T * (R * sin(over));
#ifdef FUR
{ float k = position.z, l = aFur.x * uShow.y, e = floor(k * 0.5), b = k - 2.0 * e; vec3 d = normalize(n + 0.8 * (X * cos(aFur.y) + T * sin(aFur.y))), d2 = X * sin(aFur.y * 3.0) + T * cos(aFur.y * 5.0), sd = normalize(cross(d, vec3(0.2, 0.3, 1.0))); p += d * (l * 0.5 * e) + d2 * (l * 0.34 * e * e * 0.5) + sd * (e > 1.5 ? 0.0 : (b - 0.5) * uShow.z * (1.0 - 0.3 * e)); }
#endif
if (hair) p.z = min(p.z, 0.17 * smoothstep(-0.03, 0.13, up)); else if (up < 0.03) p.z = min(p.z, -0.004); p.y += hill(iA.xy);
vA = vec4(cos(a) * cos(over), up + R * over, iA.y, R); vB = vec4(iB.z, hair ? 1.0 : 0.0, clamp((up + R * sin(over)) / H, 0.0, 1.0), position.z);
mat4 M = uSI * modelMatrix; vN = n; highp vec3 P = (M * vec4(p, 1.0)).xyz; vV = fxEye() - P; gl_Position = fxClip(P);
}
`,
 FRAG:`
uniform sampler2D uGrain; uniform vec3 uShow; varying highp vec3 vV; varying vec3 vN; varying vec4 vA, vB;
FX_HEAD
void main() {
highp float d = length(vV); vec3 V = vV / d; bool hair = vB.y > 0.5; float h = vB.z, back = exp2(vA.z * 0.55); vec3 n = normalize(vN), c;
#ifdef FUR
c = mix(vec3(0.70, 0.37, 0.29), vec3(0.96, 0.68, 0.52), min(vB.w * 0.3, 1.0)) * (0.85 + 0.3 * vB.x); float g = 0.2;
#else
vec2 gu = vec2(asin(clamp(vA.x, -1.0, 1.0)) * vA.w, vA.y) * 2.6 + vB.x * vec2(7.0, 3.0); vec4 t = texture2D(uGrain, gu), t2 = texture2D(uGrain, gu.yx * 3.1 + 0.37); float l = 0.5 + 0.9 * (t.z - 0.42) + 0.5 * (t2.z - 0.42), g = 0.42; { vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), vec3(0.0, 0.0, 1.0)) - n * n.x), Y = cross(n, X); vec2 q = (t.xy * 2.0 - 1.0) * 0.9 + (t2.yx * 2.0 - 1.0) * 0.5; n = normalize(n + (X * q.x + Y * q.y) * 0.55 * uShow.z); }
c = hair ? mix(vec3(0.62, 0.235, 0.185), vec3(0.93, 0.545, 0.43), smoothstep(0.0, 0.8, h)) : mix(vec3(0.66, 0.285, 0.225), vec3(0.90, 0.52, 0.41), smoothstep(0.1, 1.0, h)); c *= (0.80 + 0.30 * vB.x) * mix(1.0, 0.70 + 0.60 * l, uShow.z); if (!hair) c = mix(c, c * vec3(0.94, 0.62, 0.74), uShow.z * smoothstep(0.62, 0.80, t.a) * 0.7);
#endif
vec3 N = normalize(uTurn * n); float k = dot(N, uKey), nv = clamp(dot(N, V), 0.0, 1.0), low = mix(hair ? 0.50 : 0.34, 1.0, smoothstep(0.0, hair ? 0.35 : 0.6, h)) * mix(0.45, 1.0, back);
vec3 E = uKeyC * (0.62 * pow(clamp(0.5 + 0.5 * k, 0.0, 1.0), 1.7) * low) + vec3(0.34, 0.24, 0.215) * ((0.6 + 0.4 * N.y) * low) + vec3(0.10, 0.034, 0.024); E *= 0.42 + 0.66 * sqrt(nv);
c = c * E + mix(vec3(0.62, 0.27, 0.20), vec3(1.0, 0.66, 0.50), uShow.z * 0.6) * (pow(1.0 - nv, 2.5) * (0.40 + 0.35 * uShow.z) * low);
gl_FragColor = done(wetted(c, N, V, uKey, g, 0.7), V, d, 0.02);
}
`,
 THREAD:`
attribute vec4 iMid; attribute vec2 iTurn; attribute vec3 iAlong; uniform vec3 uShow; varying highp vec3 vV; varying vec3 vN; varying vec2 vS;
FX_HEAD
void main() {
highp vec3 c = iMid.xyz; c += 0.007 * vec3(sin(uT * 0.31 + c.x * 5.0 + c.y * 3.0), sin(uT * 0.24 + c.x * 7.0), sin(uT * 0.27 + c.y * 6.0)); vec3 T = normalize(iAlong), X = normalize(cross(T, vec3(0.13, 0.96, 0.24))), Y = cross(X, T), o = X * cos(iTurn.x) + Y * sin(iTurn.x); mat4 M = uSI * modelMatrix; vN = o; vS = vec2(iTurn.y, iMid.w);
highp vec3 P = (M * vec4(c + o * (iMid.w * uShow.x), 1.0)).xyz; vV = fxEye() - P; gl_Position = fxClip(P);
}
`,
 CLEAR:`
uniform vec3 uShow; varying highp vec3 vV; varying vec3 vN; varying vec2 vS;
FX_HEAD
void main() {
highp float d = length(vV); vec3 V = vV / d, N = normalize(uTurn * normalize(vN)), H = normalize(uKey + V); float nv = clamp(dot(N, V), 0.0, 1.0), rim = 1.0 - nv, s = clamp(dot(N, H), 0.0, 1.0), e = rim * rim * (1.0 - smoothstep(0.93, 1.0, rim) * 0.5), glint = pow(s, 48.0) + 0.22 * pow(s, 9.0), a = clamp(0.17 + 0.66 * e + 0.75 * glint, 0.0, 0.92) * vS.x * uShow.y;
vec3 c = mix(vec3(0.66, 0.36, 0.29), vec3(0.98, 0.76, 0.64), e) * (0.62 + 0.38 * N.y) + uKeyC * (0.42 * glint); gl_FragColor = done(c, V, d, 0.02) * a;
}
`,
 *threads(rnd){
 const P=[],T=[],W=[],I=[],lines=[],sides=6,lay=(C,r0,ends)=>{
 const n=(C.length-3)*5+1,base=P.length/4,a0=6.28*rnd(),a1=6.28*rnd();for(let i=0;i<n;i++){const k=Math.min(C.length-4,Math.floor(i/5)),u=i/5-k,[a,b,c,d]=[C[k],C[k+1],C[k+2],C[k+3]],at=q=>.5*(2*b[q]+(c[q]-a[q])*u+(2*a[q]-5*b[q]+4*c[q]-d[q])*u*u+(3*b[q]-a[q]-3*c[q]+d[q])*u*u*u),go=q=>.5*((c[q]-a[q])+2*(2*a[q]-5*b[q]+4*c[q]-d[q])*u+3*(3*b[q]-a[q]-3*c[q]+d[q])*u*u),v=i/(n-1),end=Math.min(v,1-v)*(n-1),r=r0*(1+.30*Math.sin(i*.52+a0)+.20*Math.sin(i*1.16+a1))*(ends?1+1.3*Math.exp(-end/1.3):1),show=ends?Math.min(1,.15+end/2.1):1;
 for(let s=0;s<=sides;s++){P.push(at(0),at(1),at(2),r);T.push(go(0),go(1),go(2));W.push(6.28319*s/sides,show);if(i&&s<sides){const e=base+(i-1)*(sides+1)+s,f=e+sides+1;I.push(e,f,e+1,e+1,f,f+1);}}}};
 const far=(x,y,z)=>{const a=y-.08,b=z-.02,l=Math.hypot(x,a,b)||1,k=l<.150? .150/l:1;return[x*k,Math.max(.045,.08+a*k),Math.min(-.045,.02+b*k)];};
 for(let i=0;i<9;i++){const z=-.09-.60*Math.pow((i+.8*rnd())/9,1.15),wide=.34-.62*z,C=[];let x=-wide-.1,y=.13+(.46-.25*z)*rnd(),dy=0,Z=z,dz=0;while(x<wide+.2){C.push(far(x,y,Z));dy=.55*dy+.15*(rnd()-.5)+(y<.10? .05:y>.62?-.05:0);dz=.5*dz+.10*(rnd()-.5)+.3*(z-Z);x+=.075+.05*rnd();y=Math.max(.05,y+dy);Z+=dz;}lines.push(C);lay(C,.0050+.0055*rnd()*rnd()+.0015*rnd(),false);yield;}
 for(let i=0;i<12;i++){const k=Math.floor(rnd()*8),A=lines[k],B=lines[Math.min(8,k+1+Math.floor(1.4*rnd()))],a=2+Math.floor((A.length-8)*rnd()),p=A[a],b=B.reduce((m,e,j)=>(j>1&&j<B.length-2&&Math.abs(e[0]-p[0]-.11)<Math.abs(B[m][0]-p[0]-.11)?j:m),2),q=B[b],back=A[a-1],on=B[b+1],mid=f=>[0,1,2].map(c=>p[c]+(q[c]-p[c])*f+(c===1?-.045*Math.sin(3.1416*f):.02*(rnd()-.5)));if(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])>.42)continue;
 lay([back,p,far(...mid(.35)),far(...mid(.7)),q,on],.0034+.0026*rnd(),true);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(P.length/4*3),3));g.setAttribute('iMid',new THREE.Float32BufferAttribute(P,4));g.setAttribute('iAlong',new THREE.Float32BufferAttribute(T,3));g.setAttribute('iTurn',new THREE.Float32BufferAttribute(W,2));g.setIndex(I);return g;
 },
 *studs(rnd){
 const n=256,h=new Float32Array(n*n),w=new Float32Array(n*n),a=new Uint8Array(4*n*n);
 for(const[much,r0,r1,up]of[[26,18,34,.20],[420,3.2,6.5,.30],[1500,1.8,3.2,.17]])for(let i=0;i<much;i++){
 if(i%(r1>20?2:100)===0)yield;const x=rnd()*n,y=rnd()*n,r=r0+(r1-r0)*rnd()*rnd(),k=up*(.6+.4*rnd()),d=r1<20&&rnd()<.22?1:0,m=Math.ceil(r);
 for(let v=-m;v<=m;v++)for(let u=-m;u<=m;u++){const q=1-(u*u+v*v)/(r*r);if(q<=0)continue;const p=((Math.floor(y)+v+n)%n)*n+(Math.floor(x)+u+n)%n;h[p]=Math.max(h[p],up===.20?h[p]+k*q*q:k*Math.sqrt(q)+.5*Math.min(h[p],.3));if(d)w[p]=Math.max(w[p],Math.min(1,2*q));}
 }
 for(let y=0;y<n;y++,y%32||(yield))for(let x=0;x<n;x++){const p=y*n+x,dx=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],dy=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x];for(let k=0;k<4;k++)a[4*p+k]=Math.max(0,Math.min(255,k<1?127.5-260*dx:k<2?127.5-260*dy:k<3?255*h[p]/.75:255*w[p]));}
 const t=new THREE.DataTexture(a,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
 },
 *make(set,L,feet,U,clear){
 const S=NOSESHORE,v1=v=>({value:v}),sm=PLATES.sm,all=[],ball=new THREE.Sphere(new THREE.Vector3(),1e9),calm=v1(0);let q=4711;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 const tube=(rows,n)=>{const P=[],I=[];for(const y of rows)for(let i=0;i<=n;i++)P.push(6.28319*i/n,y,0);for(let j=0;j+1<rows.length;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,b,a+1,a+1,b,b+1);}return{P,I};};
 const fur=n=>{const P=[],I=[],X=[];for(let i=0;i<n;i++){const a=6.28319*rnd(),y=i%4? .12+.88*Math.sqrt(rnd()):1+rnd(),l=.006+.012*rnd()*rnd()+.006*rnd(),t=6.28319*rnd(),o=5*i;for(const k of[0,1,2,3,4]){P.push(a,y,k);X.push(l,t);}I.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4);}return{P,I,X};};
 const mesh=(name,base,list,FUR)=>{
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(base.P,3));if(base.X)g.setAttribute('aFur',new THREE.Float32BufferAttribute(base.X,2));g.setIndex(base.I);g.boundingSphere=ball;
 g.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(e=>e.slice(0,4))),4));g.setAttribute('iB',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(e=>e.slice(4,8))),4));g.instanceCount=list.length;
 const show=v1(new THREE.Vector3(1,1,1)),m=FX.shader(set,'shore',S.TUBE.replace('POSED',NOSELAWN.POSE).replace('attribute vec4 iA',(FUR?'attribute vec2 aFur; ':'')+'attribute vec4 iA'),S.FRAG,{head:NOSELAWN.HILL+NOSELAWN.SWELL,fhead:NOSEPLATES.AIR},{uBeatT:NOSELAWN.BEAT,uTopT:NOSELAWN.TOPT,uCells:NOSELAWN.CELLS,uGrain:skin,uCalm:calm,uShow:show,uTurn:U.uTurn,uHaze:U.uHaze,uAir:U.uAir,uAirT:U.uAirT},FUR?{FUR:1}:undefined);m.blending=THREE.NoBlending;if(FUR)m.side=THREE.DoubleSide;
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.visible=false;e.name='ns_cut '+name;e.renderOrder=-1.5;L.g.add(e);all.push(e);return{e,g,show:show.value,list};};
 const skin=S.GRAIN;skin.value=yield*S.studs(rnd);yield;const hairs=[];for(let i=0;i<feet.length;i+=2)hairs.push([feet[i]/2000,.03*feet[i+1]/2000,.121,5.55+1.15*rnd(),2*rnd()-1,2*rnd()-1,rnd(),1]);hairs.sort((a,b)=>Math.abs(a[0])-Math.abs(b[0]));
 const H=mesh('cut hairs',tube([0,.006,.013,.020,.028,.036,.044,.054,.066,.085,.12,.18,.26,.35,.45,.55,.65,.75,.84,.92,1,1.4,1.75,1.98],12),hairs.filter(h=>Math.abs(h[0])<7));yield;
 const K=mesh('cut hairs further out',tube([0,.013,.028,.044,.066,.12,.26,.45,.65,.84,1,1.75,1.98],9),hairs.filter(h=>Math.abs(h[0])>=7));yield;
 const put=[],taken=hairs.map(h=>[h[0],h[1],.20]);for(let i=0;i<clear.length;i+=2)taken.push([clear[i],clear[i+1],.21]);taken.push([0,.02,.135]);
 for(let i=0;i<9000&&put.length<420;i++){const z=-.082-5.3*Math.pow(rnd(),1.6),x=(rnd()*2-1)*2.75,w=.125+.012*-z+.05*rnd();if(z>-5.4&&taken.every(t=>(t[0]-x)**2+(t[1]-z)**2>((t[2]+w)/2+(t[2]>.13&&t[2]<.14? .035:0))**2)){const r=Math.hypot(x,z),out=.16*Math.exp(-r/.5);taken.push([x,z,w]);put.push([x,z,.046+.010*rnd(),(.30+.55*rnd()*rnd()+.22*rnd())*(.50+.50*sm(.12,.75,r)),.30*(rnd()-.5)+out*x/r,Math.min(.30*(rnd()-.5)+out*z/r-.06,z>-.25? .02:9),rnd(),0]);}if(i%300===299)yield;}
 put.sort((a,b)=>Math.hypot(a[0],a[1])-Math.hypot(b[0],b[1]));const near=put.filter(e=>Math.hypot(e[0],e[1])<1.1),far=put.filter(e=>Math.hypot(e[0],e[1])>=1.1);
 const N=mesh('bristles',tube([0,.03,.09,.2,.4,.6,.8,1,1.25,1.5,1.75,1.98],12),near);yield;const A=mesh('bristles behind',tube([0,.08,.4,1,1.5,1.98],6),far);yield;const W=mesh('fur',fur(110),near,true);yield;const V=mesh('fur close to',fur(560),near.slice(0,11),true);yield;
 const tops=[];for(const[x,z,r]of NOSELAWN.FULL)for(let i=0,n=5*3.14*r*r;i<n;i++){const a=2.39996*i+.5*rnd(),q=1.12*r*Math.sqrt((i+rnd())/n),Z=z+q*Math.sin(a);if(Z<-.04)tops.push([x+q*Math.cos(a),Z,.052+.012*rnd(),.30+.34*rnd()*rnd()+.12*rnd(),.5*(rnd()-.5),.5*(rnd()-.5),rnd(),2]);}tops.sort((a,b)=>Math.abs(a[0])-Math.abs(b[0]));yield;
 const T=mesh('bristles on the slime cells',tube([0,.55,1.4,1.98],3),tops);yield;
 const slime=v1(new THREE.Vector3(1,1,0)),sm_=FX.shader(set,'slime',S.THREAD,S.CLEAR,{fhead:NOSEPLATES.AIR},{uShow:slime,uTurn:U.uTurn,uHaze:U.uHaze,uAir:U.uAir,uAirT:U.uAirT});sm_.transparent=true;sm_.depthWrite=false;sm_.blending=THREE.CustomBlending;sm_.blendSrc=THREE.OneFactor;sm_.blendDst=THREE.OneMinusSrcAlphaFactor;
 const J=new THREE.Mesh(yield*S.threads(rnd),sm_);J.geometry.boundingSphere=ball;J.frustumCulled=false;J.visible=false;J.name='ns_cut slime threads';J.renderOrder=7;L.g.add(J);all.push(J);yield;
 const upTo=(M,r)=>{let n=0;const l=M.list;while(n<l.length&&Math.hypot(l[n][0],l[n][1])<r)n++;M.g.instanceCount=n;};
 return{all,update(unit,on){
 T.e.visible=unit>2.2&&unit<12.5;if(T.e.visible){T.show.set(1-sm(9,12.5,unit),1,0);let n=0;while(n<tops.length&&Math.abs(tops[n][0])<2.6*unit+1)n++;T.g.instanceCount=n;T.e.visible=n>0;}const s=on?1-sm(7,8,unit):0,r=4.4*unit+.3;S.ON.value=s;calm.value=1-sm(2.2,8,unit);for(const M of[H,K,N,A]){M.e.visible=s>0;M.show.set(M===H||M===K?sm(.4,1,s):.2+.8*s,1,1-sm(.35,.9,unit));}{const f=s*(1-sm(.75,1.35,unit));J.visible=f>0;slime.value.set(.35+.65*f,f,0);}if(s<=0){W.e.visible=V.e.visible=false;return;}
 upTo(H,3.4*unit+1);upTo(K,3.4*unit+1);K.e.visible=K.g.instanceCount>0;upTo(N,r);upTo(A,r*(1-.3*sm(3.5,5.5,unit)));A.e.visible=A.g.instanceCount>0;const f=1-sm(.55,1.0,unit),c=1-sm(.20,.32,unit);W.e.visible=f>0;W.show.set(1,f,.0018+.0045*unit);upTo(W,1.6*unit+.35);V.e.visible=c>0;V.show.set(1,c,.0009+.0032*unit);}};
 },
};
yield;const FLUIN=(()=>{
 const AX=[44.5,49.5,47],WIDE=1.06,STEP=.19,C=new THREE.Vector3(),cut={value:new THREE.Vector4(0,0,1,0)},sm=x=>(x<=0?0:x>=1?1:x*x*(3-2*x));
 const LOOK=[.10,.34,.93],MOMENT=3.7,Q0=new THREE.Quaternion(),e0=new THREE.Euler(),e1=new THREE.Quaternion(),X1=new THREE.Vector3(1,0,0);let open=0;
 return{
 AX,STEP,TILT:.1495,cut,C,v:null,th:0,fine:0,still:1,
 Q0,hold(Q,u){Q0.setFromEuler(VIRUS.euler(e0,u,MOMENT,0));if(open>0)Q.slerp(Q0,.9*sm(3*open));},
 set(o,v,lw){this.v=v;open=o;this.still=1-.8*sm(2*o);this.fine=Math.max(sm((-7.03-lw)/.08),sm(5*o)*sm((-6.92-lw)/.06));C.set(...LOOK).normalize().applyQuaternion(e1.setFromAxisAngle(X1,-.1745)).applyQuaternion(e1.copy(Q0).invert());this.th=WIDE*sm(o);cut.value.set(C.x,C.y,C.z,this.th);},
 near(D,k){const a=Math.acos(Math.max(-1,Math.min(1,D[k]*C.x+D[k+1]*C.y+D[k+2]*C.z)))-this.th;return sm((a-.03)/.07);},
 EDGE:`if (uCut.w > 0.001) { vec3 d9 = normalize(p); float c9 = dot(d9, uCut.xyz), k9 = cos(uCut.w); if (c9 > cos(max(uCut.w - 0.24, 0.0))) on = 0.0; else if (c9 > k9) { vec3 e9 = d9 - uCut.xyz * c9; float l9 = length(e9); e9 = l9 > 1e-4 ? e9 / l9 : normalize(cross(uCut.xyz, vec3(0.3, 0.9, 0.2))); d9 = uCut.xyz * k9 + e9 * sin(uCut.w); p = d9 / length(d9 / vec3(${AX.map(a=>a.toFixed(1)).join(', ')})); } }`,
 };
})();
SETS.flu_in=inSlices(function*(K){const g=SETS.flu_in.bits(K);if(late())yield;let r;if(late())yield;do r=g.next();while(!r.done);if(late())yield;return r.value;});
SETS.flu_in.world={unit:1e-9,at:WORLD.SITE,lw:[-6.35,-6.45,-12,-12]};
SETS.flu_in.prep=ms=>MOL.prep('mol_fluin')&&MODELS.prep('virus',ms);
SETS.flu_in.bits=function*(K){
 const{THREE}=K,set=K.newSet('flu_in'),f=FX.of(set),L=TRIP.level(set,SETS.flu_in.world),G=new THREE.Group();L.g.add(G);f.fog(4.5,.13);f.gain(1.12,1.0,.55,1.06);
 const rnd=(()=>{let s=5;return()=>(s=(s*16807)%2147483647)/2147483647;})(),AX=FLUIN.AX,P=[],N=[],A=[],E=[],I=[],vert=(x,y,z,a,b,c,k,s,t,o,e=0,h=0)=>{P.push(x,y,z);N.push(a,b,c);A.push(k,s,t,o);E.push(e,h);return P.length/3-1;};
 const V=new THREE.Vector3(),Q=new THREE.Quaternion(),oct=(a,i)=>{const x=a[2*i]/32767,y=a[2*i+1]/32767;V.set(x,y,1-Math.abs(x)-Math.abs(y));if(V.z<0){const x0=V.x;V.x=(1-Math.abs(V.y))*(x0<0?-1:1);V.y=(1-Math.abs(x0))*(y<0?-1:1);}return V.normalize();};
 const RD=MODELS.arr('virus','rods'),S=.86,THIN=.74,LONG=.80,top=MOL.meta('mol_fluin').top,spots=[];
 const AIM=new THREE.Vector3(.495,.851,-.156).normalize(),TURN9=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),AIM),ROOM=AX.map(v=>v-12.8),reach=o=>{let a=0,b=0,c=-1;['x','y','z'].forEach((k,j)=>{const e=ROOM[j]**2;a+=AIM[k]**2/e;b+=o[k]*AIM[k]/e;c+=o[k]**2/e;});const D=Math.sqrt(b*b-a*c);return[(-b-D)/a,(-b+D)/a];};
 for(let i=0;i<8;i++){
 const r=RD.subarray(8*i,8*i+8),up9=(r[7]/2-3.8)*LONG,low9=r[7]/2*LONG-.3,o9=new THREE.Vector3(r[0],0,r[2]).multiplyScalar(1.12).applyQuaternion(TURN9),[t0,t1]=reach(o9),k9=Math.min(1,(t1-t0-5.7)/(up9+low9)),LONG9=LONG*k9,at=o9.addScaledVector(AIM,t1-5.7-up9*k9).toArray(),g=MODELS.geo('virus','rnp'+i,i>0&&i<4?1:2),a=g.attributes,[lo,sz]=g.userData.box,p=a.position.array,b=a.aBake.array,n=a.position.count,end=r[7]/2-10.2,map=new Int32Array(n).fill(-1),ix=g.index.array;Q.set(r[3],r[4],r[5],r[6]).premultiply(TURN9);
 const far=j=>lo[1]+sz[1]*p[3*j+1]/65535>end+4.5,put=j=>{if(map[j]>=0)return map[j];const m=oct(a.aN.array,j).applyQuaternion(Q),q=[m.x,m.y,m.z];let x=lo[0]+sz[0]*p[3*j]/65535,y=lo[1]+sz[1]*p[3*j+1]/65535,z=lo[2]+sz[2]*p[3*j+2]/65535;{const t=Math.max(0,y-end),k=Math.max(.2,1-t/3.4);x*=k;z*=k;y-=.45*t;}V.set(x*THIN,y*LONG9,z*THIN).applyQuaternion(Q);return map[j]=vert(V.x+at[0],V.y+at[1],V.z+at[2],...q,0,y,i/8,b[4*j]/255,x,z);};
 for(let k=0;k<ix.length;k+=3)if(!far(ix[k])||!far(ix[k+1])||!far(ix[k+2]))I.push(put(ix[k]),put(ix[k+1]),put(ix[k+2]));
 const e=MOL.geo('mol_fluin',i?'pol1':'pol');spots.push({at,Q:Q.clone(),y:(end+6.4)*LONG9/S});const[l2,s2]=e.userData.box,ep=e.attributes.position.array,ec=e.attributes.aCol.array,ek=e.attributes.aBake.array,o=P.length/3;
 for(let j=0;j<e.attributes.position.count;j++){const m=oct(e.attributes.aN.array,j).applyQuaternion(Q),q=[m.x,m.y,m.z];V.set(l2[0]+s2[0]*ep[3*j]/65535,l2[1]+s2[1]*ep[3*j+1]/65535+spots[i].y,l2[2]+s2[2]*ep[3*j+2]/65535).multiplyScalar(S).applyQuaternion(Q);vert(V.x+at[0],V.y+at[1],V.z+at[2],...q,1,ec[4*j]>128?0:ec[4*j+1]>128?1:2,i/8,ek[4*j]/255);}for(const j of e.index.array)I.push(o+j);yield;
 }
 {const g=MODELS.geo('virus','matrix',0),a=g.attributes,[lo,sz]=g.userData.box,p=a.position.array,n=a.position.count,o=P.length/3,ix=g.index.array;for(let j=0;j<n;j++){V.set(lo[0]+sz[0]*p[3*j]/65535,lo[1]+sz[1]*p[3*j+1]/65535,lo[2]+sz[2]*p[3*j+2]/65535);const l=V.length(),k=(l-2.1)/l;const x=V.x*k,y=V.y*k,z=V.z*k,m=oct(a.aN.array,j);vert(x,y,z,-m.x,-m.y,-m.z,2,a.aCol.array[4*j]/255,0,1);}for(let k=0;k<ix.length;k+=3)I.push(o+ix[k],o+ix[k+1],o+ix[k+2]);}yield;
 const RING=176,ring=(k,rows)=>{let was=null;for(const[d,e]of rows){const row=[];for(let j=0;j<=RING;j++)row.push(vert(j/RING,d,e,0,0,1,k,j/RING,0,1));if(was)for(let j=0;j<RING;j++)I.push(was[j],was[j+1],row[j],row[j],was[j+1],row[j+1]);was=row;}};
 ring(3,[[5.1,0],[5.1,.08],[5.1,.16],[5.1,.30]]);ring(4,[[-.1,0],[5.3,0]]);ring(5,[[5.0,0],[9.7,0]]);yield;
 const bar=(a,b,r,k,w,o=[0,0,0])=>{const d=[0,1,2].map(c=>b[c]-a[c]),l=Math.hypot(...d),D=d.map(v=>v/l),u=Math.abs(D[2])>.8?[1,0,0]:[0,0,1],X=[D[1]*u[2]-D[2]*u[1],D[2]*u[0]-D[0]*u[2],D[0]*u[1]-D[1]*u[0]],m=Math.hypot(...X),x=X.map(v=>v/m),y=[x[1]*D[2]-x[2]*D[1],x[2]*D[0]-x[0]*D[2],x[0]*D[1]-x[1]*D[0]];let was=null;const NB=k===7?6:8;for(const[t,q]of k===7?[[-.1,.3],[.08,1],[.92,1],[1.1,.3]]:[[-.08,.2],[0,.8],[.12,1],[.88,1],[1,.8],[1.08,.2]]){const row=[];for(let j=0;j<NB;j++){const g=j/NB*2*Math.PI,n=[0,1,2].map(c=>x[c]*Math.cos(g)+y[c]*Math.sin(g));row.push(vert(...[0,1,2].map(c=>o[c]+a[c]+d[c]*t+n[c]*r*q),...n,k,w,0,1));}if(was)for(let j=0;j<NB;j++){const h=(j+1)%NB;I.push(was[j],was[h],row[j],row[j],was[h],row[h]);}was=row;}};
 for(const w of FLUIN.DOORS)for(let q=0;q<4;q++){const g=q*Math.PI/2+.5,a=.62,b=1.25;bar([a*Math.cos(g),-.7,a*Math.sin(g)+.5],[b*Math.cos(g+.55),5.0,b*Math.sin(g+.55)+.5],.60,6,w);bar([b*Math.cos(g+.55),5.5,b*Math.sin(g+.55)+.5],[2.5*Math.cos(g+1.0),5.7,2.5*Math.sin(g+1.0)+.5],.55,6,w);}yield;
 {const c=new THREE.Vector3(.7317,.6217,.2794),e1=new THREE.Vector3(.3,.9,.2).cross(c).normalize(),e2=c.clone().cross(e1);for(let i=0;i<40;i++){const a=Math.PI-1.75*Math.sqrt((i+.5)/40),g=i*2.39996,d=c.clone().multiplyScalar(Math.cos(a)).addScaledVector(e1,Math.sin(a)*Math.cos(g)).addScaledVector(e2,Math.sin(a)*Math.sin(g)),l=1/Math.hypot(d.x/AX[0],d.y/AX[1],d.z/AX[2])-11.0,o=[d.x*l,d.y*l,d.z*l],t=new THREE.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).cross(d).normalize(),s=d.clone().cross(t).multiplyScalar(.55),v=t.multiplyScalar(1.7),h=d.clone().multiplyScalar(-.5);for(const k of[-1,1])bar([v.x*-1+s.x*k,v.y*-1+s.y*k,v.z*-1+s.z*k],[v.x+s.x*k+h.x,v.y+s.y*k+h.y,v.z+s.z*k+h.z],.58,7,rnd(),o);}}yield;
 const BIN=Array.from({length:32},()=>[]);for(let k=0;k<I.length;k+=3){const j=I[k],w=A[4*j],d=w>2.5&&w<6.5?99:P[3*j]*.7317+P[3*j+1]*.6217+P[3*j+2]*.2794;BIN[Math.max(0,Math.min(31,Math.floor((50-d)*.32)))].push(I[k],I[k+1],I[k+2]);if(k%24000===23997)yield;}{let n=0;for(const b of BIN)for(const j of b)I[n++]=j;}yield;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(Int8Array.from(N,v=>Math.max(-127,Math.min(127,v*127))),3,true));yield;g.setAttribute('aA',new THREE.BufferAttribute(new Float32Array(A),4));g.setAttribute('aE',new THREE.BufferAttribute(new Float32Array(E),2));g.setIndex(new THREE.BufferAttribute(P.length/3>65535?new Uint32Array(I):new Uint16Array(I),1));yield;
 const m=FX.solid(set,{geo:g,flat:true,side:THREE.DoubleSide,rough:.55,wrap:.3,uniforms:{uCut:FLUIN.cut},head:`#ifdef attribute
attribute vec4 aA; attribute vec2 aE;
vec3 onSkin(float a, float g, vec3 c, vec3 e1, vec3 e2) { return c * cos(a) + (e1 * cos(g) + e2 * sin(g)) * sin(a); }
#endif
uniform vec4 uCut; varying vec4 vA; varying highp vec3 vM; varying vec2 vE;`,move:`vA = aA; vM = p; vE = aE;
{ float k = aA.x, th = uCut.w, ti = max(th - ${FLUIN.STEP.toFixed(3)}, 0.0); vec3 c = uCut.xyz, e1 = normalize(cross(vec3(0.3, 0.9, 0.2), c)), e2 = cross(c, e1), ax = vec3(${AX.map(v=>v.toFixed(1)).join(', ')});
if (k > 1.5 && k < 2.5) { vec3 d = normalize(p); if (dot(d, c) > cos(max(ti - 0.16, 0.0)) && ti > 0.0) on = 0.0; else if (dot(d, c) > cos(ti)) { vec3 e = normalize(d - c * dot(d, c) + 1e-4 * e1); d = c * cos(ti) + e * sin(ti); p = d * (1.0 / length(d / ax) - 9.5); } }
else if (k > 2.5 && k < 5.5) { float a = (k > 3.5 && k < 4.5 ? th : ti) + p.z, g = 6.283185 * p.x; vec3 d = onSkin(a, g, c, e1, e2), e = e1 * cos(g) + e2 * sin(g); float r = 1.0 / length(d / ax); vE = vec2(g * r * sin(a), k < 3.5 ? r * p.z : p.y); n = k < 3.5 ? d : normalize(c * sin(a) - e * cos(a)); p = d * (r - p.y); vM = p; }
else if (k > 5.5 && k < 6.5) { float g = 6.283185 * aA.y; vec3 d = onSkin(th, g, c, e1, e2), e = e1 * cos(g) + e2 * sin(g), z = normalize(c * sin(th) - e * cos(th)), x = normalize(cross(d, z)), q = p; float r = 1.0 / length(d / ax); p = d * (r - q.y) + x * q.x + z * q.z; n = normalize(x * n.x - d * n.y + z * n.z); vM = p; }
}`,body:`
float k = vA.x, px = length(fwidth(vM)) * 0.6, deep = dot(vM, uCut.xyz) / 40.0, in_ = smoothstep(-1.15, 0.62, deep); m.open = mix(0.30, 1.0, in_); m.sun = smoothstep(-0.75, 0.55, deep); m.coat = 0.05;
if (k < 0.5) {
float w9 = atan(vE.y, vE.x) - 0.38080 * vA.y - 1.0577, s9 = cos(w9), d9 = asin(clamp(sin(w9), -1.0, 1.0)), z9 = 1.1062 * vA.y + 1.7 * step(0.0, s9), o9 = 0.34 * sin(z9), sl = 0.34 * 1.1062 * cos(z9) * 6.2, l9 = abs(d9 - o9) * 6.2 / sqrt(1.0 + sl * sl), wd = max(0.42, px * 0.8), line = 1.0 - smoothstep(wd, wd + max(0.16, px), l9);
vec3 a9 = mix(vec3(0.480, 0.175, 0.045), vec3(0.690, 0.330, 0.095), smoothstep(-0.12, 0.12, s9)) * (0.35 + 0.75 * vA.w) * (0.86 + 0.28 * vA.z); m.col = mix(a9 * (1.0 - 0.35 * smoothstep(1.1, 0.3, l9)), vec3(0.930, 0.760, 0.420) * (0.45 + 0.65 * vA.w), line * min(1.0, 0.42 / wd)); m.open *= vA.w; m.rough = 0.5; m.thin = 0.15; }
else if (k < 1.5) { m.col = (vA.y < 0.5 ? vec3(0.760, 0.330, 0.240) : vA.y < 1.5 ? vec3(0.720, 0.130, 0.090) : vec3(0.420, 0.060, 0.120)) * (0.40 + 0.72 * vA.w); m.open *= vA.w; m.rough = 0.45; }
else if (k < 3.5) { float t9 = smoothstep(0.52, 0.70, vA.y), nr = 1.0 - smoothstep(0.4, 1.3, px); if (k > 2.5) { vec2 q9 = vec2(vE.x / 4.0 + 0.5 * floor(vE.y / 3.6), vE.y / 3.6), c2 = (fract(q9) - 0.5) * 2.05; float hd = dot(c2, c2); t9 = mix(0.7, (1.0 - smoothstep(0.65, 1.05, hd)) * (0.75 + 0.25 * fract(sin(dot(floor(q9), vec2(7.3, 19.1))) * 91.7)), nr); } m.col = mix(vec3(0.085, 0.200, 0.300), vec3(0.210, 0.420, 0.560), t9); m.rough = 0.6; m.thin = 0.1; }
else if (k < 4.5) {
float d = vE.y - 2.6, ay = abs(d), up9 = step(0.0, d), i9 = vE.x / 1.0 + 0.5 * up9, id9 = floor(i9), r9 = fract(sin(id9 * 12.9 + up9 * 4.1) * 437.5), near9 = 1.0 - smoothstep(0.14, 0.40, px); vec2 h2 = vec2(fract(i9) - 0.5, (ay - 2.05)) * 2.0; float hd = dot(h2, h2), h9 = near9 * (1.0 - smoothstep(0.8, 1.0, hd)), tail = 0.5 + 0.5 * cos(6.2832 * 2.0 * i9 + 2.0 * sin(ay * 3.0 + r9 * 6.0));
vec3 head9 = vec3(0.660, 0.300, 0.250), far9 = mix(vec3(0.560, 0.440, 0.350), head9 * 0.8, smoothstep(1.2, 1.9, ay)); m.col = mix(far9, mix(mix(vec3(0.300, 0.110, 0.100), vec3(0.620, 0.500, 0.390) * (0.80 + 0.30 * tail), step(ay, 1.75)), head9 * (0.82 + 0.36 * r9), h9), near9); m.open = 1.0; m.sun = 0.9; m.rough = 0.5; }
else if (k < 5.5) {
float i9 = vE.x / 4.0, r9 = fract(sin(floor(i9) * 7.3) * 91.7), near9 = 1.0 - smoothstep(0.4, 1.3, px); vec2 h2 = vec2(fract(i9) - 0.5, (vE.y - 7.3 - 0.5 * (r9 - 0.5)) / 4.6) * 2.05; float hd = pow(abs(h2.x), 2.6) + pow(abs(h2.y), 2.6), h9 = 1.0 - smoothstep(0.78, 1.0, hd); m.col = mix(vec3(0.200, 0.400, 0.530), mix(vec3(0.050, 0.120, 0.180), vec3(0.250, 0.500, 0.650) * (0.80 + 0.36 * r9) * (1.0 - 0.35 * hd), h9), near9); m.open = 1.0; m.sun = 0.9; m.rough = 0.5; }
else if (k < 6.5) { m.col = vec3(0.640, 0.620, 0.260); m.open = 1.0; m.sun = 1.0; m.rough = 0.4; }
else { m.col = vec3(0.420, 0.300, 0.620) * (0.75 + 0.4 * vA.y); m.rough = 0.45; }
`});
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.name='flu-in';e.renderOrder=-2.5;G.add(e);yield;
 Object.assign(set,{params:{flu_open:0},update(S){if(!L.put(S))return;const v=FLUIN.v;if(!v||FLUIN.th<.12){L.g.visible=false;return;}G.position.copy(v.position);G.quaternion.copy(v.quaternion);},inner:G,spots});
 const SPOT={skin:[40,-.5,17],coat:[29.5,14,17.5],rod:[9.5,-12.4,19],copier:[2,8,32]},back=new THREE.Quaternion();set.spot=(what,v)=>{back.setFromAxisAngle(new THREE.Vector3(1,0,0),FLUIN.TILT).multiply(FLUIN.Q0).invert();return v.set(...SPOT[what]).applyQuaternion(back).applyMatrix4(G.matrixWorld);};
 return set;
};
FLUIN.DOORS=[.30,.47,.93];
yield;const NOSEHEAD=(()=>{
 const AT=[-2.4714,1.1473284,-1.0532],T=-70*Math.PI/180,C=Math.cos(T),Z=Math.sin(T),ALONG=[C,0,Z],OUT=[-Z,0,C],FILE=PLATES.file('ns_air','the inside of the nose');
 const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},v=new THREE.Vector3(),w=new THREE.Vector3(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);
 const oct=(x,y,z,o,i)=>{const l=32767/(Math.abs(x)+Math.abs(y)+Math.abs(z)+1e-12);let a=x*l,b=y*l;if(z<0){const c=(32767-Math.abs(b))*(a<0?-1:1),e=(32767-Math.abs(a))*(b<0?-1:1);a=c;b=e;}o[i]=Math.round(a);o[i+1]=Math.round(b);};
 const H={FILE,AT,ALONG,OUT,tail:null,axis:{value:new THREE.Vector3(0,0,1)},back:{value:0},nets:null,bend:{value:0},bendT:{value:null},who:0,
 table(){if(H.B)return H.B;const F=FILE.F,a=F.arr('bend'),{lo,n:[w,h]}=F.meta.bend,n=w*h,half=THREE.DataUtils.toHalfFloat;H.B={a,lo,w,h,n,tex:[0,1].map(k=>{const o=new Uint16Array(4*n);for(let i=0;i<4*n;i++)o[i]=half(a[4*n*k+i]/1000);const t=new THREE.DataTexture(o,w,h,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;})};H.bendT.value=H.B.tex[0];return H.B;},
 get BENT(){const{lo,w,h}=H.table();return`{ highp vec4 b9 = textureLod(uBendT, (vCm.xy - vec2(${lo[0].toFixed(1)}, ${lo[1].toFixed(1)}) + 0.5) / vec2(${w}.0, ${h}.0), 0.0); vNeck = b9.w; vP += (uSI * (modelMatrix * vec4(b9.xyz * mix(uBend, 1.0, smoothstep(5.6, 7.8, distance(vCm.xy, vec2(-3.5, 1.2)))), 0.0))).xyz; vP -= vV * uBack; }`;},
 bent(P,k){const{a,lo,w,h,n}=H.table(),o=new Float32Array(P.length);o.over=new Float32Array(P.length/3);for(let i=0;i<P.length;i+=3){const x=Math.min(w-1.001,Math.max(0,P[i]-lo[0])),y=Math.min(h-1.001,Math.max(0,P[i+1]-lo[1])),x0=x|0,y0=y|0,u=x-x0,v9=y-y0,q=4*(n*k+y0*w+x0);for(let c=0;c<4;c++)(c<3?o:o.over)[c<3?i+c:i/3]=((a[q+c]*(1-u)+a[q+4+c]*u)*(1-v9)+(a[q+4*w+c]*(1-u)+a[q+4*w+4+c]*u)*v9)/1000;}return o;},
 wide(lw){const s=GL.sets.shell;return lw<-1.30?38:s&&s.given?100*s.given(H.who?'m':'w'):38*sm(.50,.67,-lw);},
 HEAD:'fxCov *= fxEdge(vNeck + 0.30);',
 *read(){
 if(H.nets)return H.nets;const F=FILE.F,R={},M=F.meta.nets;
 for(const k in M){const m=M[k],n=m.n,p=F.arr(k+'P'),P=new Float32Array(3*n);for(let i=0;i<n;i++)for(let c=0;c<3;c++)P[3*i+c]=m.lo[c]+m.size[c]*p[c*n+i]/65535;yield;
 const whole=x=>{const o=new Uint16Array(x.length);let run=0;for(let i=0;i<x.length;i++)o[i]=run=(run+x[i])&65535;return o;};R[k]={n,P,N:F.arr(k+'N'),C:F.arr(k+'C'),L:F.arr(k+'L'),A:F.arr(k+'A'),I:whole(F.arr(k+'I')),F:'wfps'.includes(k)?whole(F.arr(k+'F')):null,mine:3*m.mine};yield;}
 return H.nets=R;},
 rim(g){const c=new THREE.CatmullRomCurve3([-8.30,1.60,-.06,-8.47,1.36,-.09,-8.52,1.23,-.25,-8.40,1.11,-.50,-8.16,.86,-.71,-7.88,.58,-.755,-7.62,.33,-.77,-7.46,.17,-.68,-7.33,.03,-.49,-7.24,-.06,-.24,-7.12,-.16,-.10,-6.95,-.34,-.04].reduce((a,e,i,l)=>{if(i%3===0)a.push(new THREE.Vector3(e-.03,l[i+1]-.05,Math.min(-.12,l[i+2]-.06)));return a;},[])),t=new THREE.TubeGeometry(c,30,.115,9),A=g.attributes,X=g.userData.box,n=A.position.count,m=t.attributes.position.count,P=t.attributes.position.array,N=t.attributes.normal.array;for(let i=0;i<m;i++){const e=.055*Math.sin(Math.PI*Math.floor(i/10)/30)**2-.03;for(let q=0;q<3;q++)P[3*i+q]+=e*N[3*i+q];}
 const put=(k,e,f)=>{const a=A[k],b=new a.array.constructor((n+m)*e);b.set(a.array);for(let i=0;i<m;i++)f(b,(n+i)*e,i);g.setAttribute(k,new THREE.BufferAttribute(b,e,a.normalized));};
 put('position',3,(b,o,i)=>{for(let q=0;q<3;q++)b[o+q]=Math.round(65535*Math.min(1,Math.max(0,(P[3*i+q]-X[0][q])/X[1][q])));});put('aN',2,(b,o,i)=>oct(N[3*i],N[3*i+1],N[3*i+2],b,o));put('aCol',4,(b,o)=>b.set([190,128,102,110],o));put('aBake',4,(b,o)=>b.set([200,180,0,0],o));put('aKind',4,(b,o)=>b.set([0,64,0,0],o));
 const I=new Uint16Array(g.index.count+t.index.count);I.set(g.index.array);for(let i=0;i<t.index.count;i++)I[g.index.count+i]=t.index.array[i]+n;g.setIndex(new THREE.BufferAttribute(I,1));t.dispose();},
 *tails(g,g2){
 if(H.from&&H.from[0]===g)return H.to;H.rim(g);yield;H.rim(g2);yield;const R=yield*H.read(),n=R.w.n+R.f.n+R.p.n,all=n+66,r=new THREE.BufferGeometry(),P=new Float32Array(3*all),N=new Int16Array(2*all),K=new Uint8Array(4*all),B=new Uint8Array(4*all),D=new Uint8Array(4*all);let o=0;
 for(const k of['w','f','p']){const m=R[k],S=FILE.F.meta.site;if(k!=='p')P.set(m.P,3*o);else for(let i=0;i<m.n;i++){const x=1e-4*m.P[3*i],z=1e-4*m.P[3*i+2],j=3*(o+i);P[j]=S[0]+x*ALONG[0]+z*OUT[0];P[j+1]=S[1]+1e-4*m.P[3*i+1];P[j+2]=S[2]+x*ALONG[2]+z*OUT[2];}const nx=i=>(k==='p'?m.N[i]*ALONG[0]+m.N[2*m.n+i]*OUT[0]:m.N[i]),nz=i=>(k==='p'?m.N[i]*ALONG[2]+m.N[2*m.n+i]*OUT[2]:m.N[2*m.n+i]);for(let i=0;i<m.n;i++){const j=o+i,e=m.C[3*m.n+i]/255,op=m.L[i]/255;oct(nx(i),m.N[m.n+i],nz(i),N,2*j);for(let c=0;c<3;c++)K[4*j+c]=m.C[c*m.n+i];K[4*j+3]=87;B[4*j]=255*op;B[4*j+1]=255*((1-e)*Math.min(1,.72*op*op+.10+.25*m.L[2*m.n+i]/255)+e*m.L[m.n+i]/255);D[4*j]=24;D[4*j+1]=128;if(i%4000===3999)yield;}o+=m.n;yield;}
 const tube=[];for(let j=0;j<6;j++)for(let i=0;i<11;i++){const k=n+11*j+i,y=-14.6-j,m=2.80-.242*(y+14.6),a=Math.PI*i/10,c=Math.cos(a),e=Math.sin(a);P.set([m-.53*c,y,-.02-.52*e],3*k);oct(c,.05,e,N,2*k);K.set([150,78,70,100],4*k);B.set([190-60*e,190-60*e,0,0],4*k);D[4*k]=24;D[4*k+1]=128;if(j<5&&i<10)tube.push(k,k+1,k+11,k+1,k+12,k+11);}
 const list=f=>{const L=[[f(R.w),0],[f(R.f),R.w.n],[f(R.p),R.w.n+R.f.n],[tube,0]],x=new Uint16Array(L.reduce((s,[a])=>s+a.length,0));let q=0;for(const[a,e]of L)for(let i=0;i<a.length;i++)x[q++]=a[i]+e;return new THREE.BufferAttribute(x,1);};
 const put=(k,a,s,u)=>r.setAttribute(k,new THREE.BufferAttribute(a,s,u));put('position',P,3,false);put('aN',N,2,true);put('aCol',K,4,true);put('aBake',B,4,true);put('aKind',D,4,false);yield;H.lists=[list(m=>m.I),list(m=>m.F),new THREE.BufferAttribute(new Uint16Array([...R.w.I.subarray(R.w.mine),...tube]),1)];yield;r.setIndex(H.lists[1]);
 r.userData={box:[[0,0,0],[1,1,1]]};r.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e3);H.from=[g,g2];H.to=r;H.done=false;return r;},
 *clear(){const sink=(g,i)=>{const o=g.attributes.aN.array,X=g.userData.box,P=g.attributes.position.array;let a=o[2*i]/32767,b=o[2*i+1]/32767;const c=1-Math.abs(a)-Math.abs(b),t=Math.max(-c,0);a+=a<0?t:-t;b+=b<0?t:-t;const l=Math.min(.12,.5*(.54-(P[3*i]/65535*X[1][0]+X[0][0])))/Math.hypot(a,b,c);[a,b,c].forEach((e,q)=>{P[3*i+q]=Math.max(0,Math.min(65535,P[3*i+q]-e*l/X[1][q]*65535));});};
 for(const g of H.from){const X=g.userData.box,P=g.attributes.position.array,n=P.length/3,I=g.index.array,J=[],a=(i,c)=>P[3*i+c]/65535*X[1][c]+X[0][c],own=new Uint8Array(n);for(let i=0;i<n;i++){const x=a(i,0),y=a(i,1);own[i]=x>-7.36&&x<.44&&y>-.8&&y<4.95&&!(x>-1.66&&y>3.3)?x<.14?2:1:0;if(own[i])sink(g,i);if(i%6000===5999)yield;}
 yield;for(let i=0;i<I.length;i+=3){if(Math.min(own[I[i]],own[I[i+1]],own[I[i+2]])<2)J.push(I[i],I[i+1],I[i+2]);if(i%24000===23997)yield;}g.setIndex(new THREE.BufferAttribute(new Uint16Array(J),1));yield;}},
 *bits(K){const s=yield*H.own(K);yield;if(!H.done){yield*H.clear();H.done=true;}return s;},
 turned:lw=>T*sm(1.32,1.76,-lw),along(L){L.g.quaternion.multiply(q.setFromAxisAngle(Y,H.turned(L.lw)-T));},
 turn(L,who){
 const lw=L.lw,a=H.turned(lw),g=L.g;
 v.set(...AT).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion).add(g.position);g.quaternion.multiply(q.setFromAxisAngle(Y,a));w.set(...AT).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion);g.position.copy(v).sub(w);H.axis.value.set(0,0,1).applyQuaternion(g.quaternion);
 H.who=who?1:0;H.bendT.value=H.table().tex[H.who];H.bend.value=1-sm(1.20,1.44,-lw);
 H.back.value=.03*sm(1.40,1.46,-lw);if(H.tail){H.tail.visible=lw>-2.18;const i=H.lists[lw>-1.12?1:lw>-1.60?0:2];if(H.to.index!==i)H.to.setIndex(i);}
 }};
 return H;
})();
yield;const NOSEBALL={shut(g){
 if(g.userData.shut)return g;const A=g.attributes,P=A.position.array,[lo,size]=g.userData.box,I=g.index.array,n=A.position.count,C=[-.13,-3.3,-1.19],X=(i,c)=>P[3*i+c]/65535*size[c]+lo[c],key=i=>P[3*i]+65536*(P[3*i+1]+65536*P[3*i+2]),E=new Map();
 for(let t=0;t<I.length;t+=3){const a=I[t];if((X(a,0)-C[0])**2+(X(a,1)-C[1])**2+(X(a,2)-C[2])**2<6)for(let k=0;k<3;k++){const u=I[t+k],v=I[t+(k+1)%3],p=key(u),q=key(v),w=Math.min(p,q)+'|'+Math.max(p,q);E.set(w,E.has(w)?0:[u,v]);}}
 const unit=v=>{const l=Math.hypot(...v);return v.map(e=>e/l);},ax=unit(C),sx=unit([ax[1],-ax[0],0]),sy=[ax[1]*sx[2]-ax[2]*sx[1],ax[2]*sx[0]-ax[0]*sx[2],ax[0]*sx[1]-ax[1]*sx[0]],rim=new Map();let turn=0;
 const ang=i=>Math.atan2(X(i,0)*sy[0]+X(i,1)*sy[1]+X(i,2)*sy[2],X(i,0)*sx[0]+X(i,1)*sx[1]+X(i,2)*sx[2]);
 for(const e of E.values())if(e){const r=Math.hypot(X(e[0],0)-C[0],X(e[0],1)-C[1],X(e[0],2)-C[2]);if(r<1.25||r>1.66)continue;rim.set(key(e[0]),e[0]);rim.set(key(e[1]),e[1]);const d=ang(e[1])-ang(e[0]);turn+=Math.abs(d)>3?0:Math.sign(d);}
 const R=[...rim.values()].sort((a,b)=>ang(a)-ang(b)),N=R.length;if(N<12)return g;const RINGS=3,m=N*(RINGS-1)+1,J=[],more={};
 const deep=u=>1/Math.hypot(u[0]/3.2,u[1]/4.2,u[2]/3.16),un=i=>{let x=A.aN.array[2*i]/32767,y=A.aN.array[2*i+1]/32767;const z=1-Math.abs(x)-Math.abs(y),t=Math.max(-z,0);x+=x<0?t:-t;y+=y<0?t:-t;return unit([x,y,z]);},out=un(R[0]).reduce((t,e,c)=>t+e*X(R[0],c),0)<0?-1:1;
 for(const k in A){const a=A[k].array,w=A[k].itemSize,b=new a.constructor(a.length+w*m);b.set(a);more[k]=b;}
 for(let j=0;j<m;j++){const ring=Math.floor(j/N)+1,i=R[j%N],end=j===m-1,t=end?1:ring/RINGS,at=[X(i,0),X(i,1),X(i,2)],u0=unit(at),own=Math.hypot(...at)/deep(u0),u=unit(u0.map((e,c)=>e*(1-t)+ax[c]*t)),l=deep(u)*(own*(1-t)+.995*t),q=n+j;
 for(const k in A)if(k!=='position'&&k!=='aN')for(let c=0;c<A[k].itemSize;c++)more[k][A[k].itemSize*q+c]=A[k].array[A[k].itemSize*i+c];
 for(let c=0;c<3;c++)more.position[3*q+c]=Math.max(0,Math.min(65535,Math.round((u[c]*l-lo[c])/size[c]*65535)));
 const v=unit([u[0]/10.2,u[1]/17.6,u[2]/10]).map(e=>e*out),s=Math.abs(v[0])+Math.abs(v[1])+Math.abs(v[2]);let x=v[0]/s,y=v[1]/s;if(v[2]<0)[x,y]=[(1-Math.abs(y))*(x<0?-1:1),(1-Math.abs(x))*(y<0?-1:1)];more.aN[2*q]=Math.round(32767*x);more.aN[2*q+1]=Math.round(32767*y);}
 const id=(r,i)=>(r===0?R[i%N]:r===RINGS?n+m-1:n+(r-1)*N+i%N),tri=(a,b,c)=>{if(turn>0)J.push(b,a,c);else J.push(a,b,c);};
 for(let r=0;r<RINGS;r++)for(let i=0;i<N;i++){tri(id(r,i),id(r,i+1),id(r+1,i));if(r<RINGS-1)tri(id(r,i+1),id(r+1,i+1),id(r+1,i));}
 for(const k in A)g.setAttribute(k,new THREE.BufferAttribute(more[k],A[k].itemSize,A[k].normalized));const all=new I.constructor(I.length+J.length);all.set(I);all.set(J,I.length);g.setIndex(new THREE.BufferAttribute(all,1));g.userData.shut=true;return g;
}};
yield;const NOSECUT={TURN:{value:null},AIRT:{value:null},CROWD:{value:null},UNDER:{value:null},SWIM:{value:null},AIRW:{value:null},FILE:PLATES.file('ns_cut',"the nose's cut"),MOOD:{top:'#3a1a16',low:'#200d0b',pool:'#8f4d42',size:1.25,up:.30}};
yield;const NOSELAWN_PATCH='0.10 * sin(p.x * 0.71 + 1.9 * sin(p.y * 0.53 + 0.4)) + 0.17 * sin(p.x * 0.137 + 1.7 * sin(p.y * 0.113 + 0.9)) + 0.12 * sin(p.y * 0.171 + 1.6 * sin(p.x * 0.097 + 1.1))';
yield;const NOSELAWN={
 BEAT:{value:null},CELLS:{value:null},FULL:[[-15.12,-2.36,3.48],[16.47,-4.87,4.07],[22.14,-5.23,2.73],[-23.98,-9.61,2.64],[-28.13,-7.2,3.15],[-28.73,-12.13,2.91],[31.77,-3.31,2.15],[30.79,-7.71,2.97]],
 TOPT:{value:null},HILL:`uniform highp sampler2D uTopT;
highp float waves(highp vec2 p) { highp float r = dot(p, p); if (r < 0.25) return 0.0; return (70.0 * sin(p.x * 0.0029 + 1.3 * sin(p.y * 0.0031 + 0.7 * sin(p.x * 0.0017))) * r / (r + 1.9e5) + 20.0 * sin(p.x * 0.0102 - 1.2 * sin(p.y * 0.0093 + 0.9 * sin(p.x * 0.0061))) * r / (r + 1.5e4)
+ 6.0 * sin(p.x * 0.031 + 1.4 * sin(p.y * 0.034 + 0.9 * sin(p.x * 0.017))) * r / (r + 1600.0) / (1.0 + r * 8.0e-7) + 2.2 * sin(p.x * 0.083 + 1.1 * sin(p.y * 0.089 + 1.1 * sin(p.x * 0.047))) * r / (r + 225.0) / (1.0 + r * 1.1e-5)) * smoothstep(4400.0, 2400.0, sqrt(r)); }
vec2 brow(highp vec2 p) { return textureLod(uTopT, vec2(p.x / 860.0 + 0.5, 0.5), 0.0).rg; }
highp float hill(highp vec2 p) { return waves(p) + brow(p).x * smoothstep(-14.0, -4.0, p.y); }
`,
 AIRY:`uniform sampler2D uAirT; uniform highp mat3 uTurn; uniform vec4 uAirW; varying float vFg;
float framed(vec3 l) { return smoothstep(0.92, 0.66, abs(l.x)) * smoothstep(0.74, 0.44, l.y) * smoothstep(-0.62, -0.34, l.y); }
vec3 airOf(vec3 l) { vec3 t = textureLod(uAirT, l.xy * vec2(0.5, -0.5) + 0.5, 0.0).rgb; return t * t * 0.25; }
`,
 HAZE:'{ vec3 e_ = fxEye() - vP, l_ = -(normalize(e_) * uTurn); float x_ = max(length(e_) - uAirW.w, 0.0); vFg = exp2(-x_ * x_ * uAirW.y); vBk = airOf(l_); vOn = uA * mix(1.0, vFg + (1.0 - vFg) * framed(l_), uAirW.z); }',
 FADE:'m.col *= vFg; m.open *= vFg; m.sun *= vFg; m.coat *= vFg; m.emi = m.emi * vFg + vBk * ((1.0 - vFg) / max(uGain.w, 0.1));',
 SWELL:`float bare(highp vec2 p) { return sin(p.x * 0.163 + 1.7 * sin(p.y * 0.131 + 0.5)) * sin(p.y * 0.149 + 1.3 * sin(p.x * 0.117 + 1.0)) * smoothstep(900.0, 1800.0, dot(p, p)); }
vec2 swell(highp vec2 p) {
float a = 0.55 * sin(p.x * 0.0231 + 1.7 * sin(p.y * 0.0173) + 0.6) + 0.35 * sin(p.y * 0.031 + 1.3 * sin(p.x * 0.0137 + 2.0)) + 0.14 * sin(p.x * 0.083 + p.y * 0.057);
float g = 0.5 + 0.5 * sin(p.x * 0.019 - uT * 0.31 + 1.4 * sin(p.y * 0.023 + uT * 0.12));
return vec2(uT * 1.15 + dot(p, vec2(0.0222, 0.0099)) + 0.42 * a + ${NOSELAWN_PATCH}, mix(0.66, 1.0, g)); }
`,
 POSE:`float tall(float own, float tone) { return 0.84 + 0.25 * fract(own * 7.31 + tone * 3.7); }
vec3 posed(highp vec2 r, float s, float own, float tone) {
highp float w = 0.165 + 0.105 * sin(r.x * 0.58 + 1.4 * sin(r.y * 0.61 + 0.5) + 0.35) + 0.050 * sin(r.x * 1.9 - r.y * 1.3 + 2.0) + 0.045 * (own - 0.5) + 0.030 * (tone - 0.5);
vec3 b = textureLod(uBeatT, vec2(w, (max(s, 0.0) * 16.0 + 0.5) / 17.0), 0.0).xyz; float c = s * s * s, k = fract(own * 5.77 + 0.3); b.x = b.x * mix(0.80, 1.0, own) * smoothstep(-0.05, 0.40, s) + c * (0.20 * (k - 0.30)); b.z += -0.05 * s + 0.10 * c * (fract(own * 3.31) - 0.6); b.y -= 0.05 * c * k; return b; }
`,
 LEVEL:'uniform highp vec2 uFlat; float level(highp float y) { return y > 0.0 ? mix(y, y * uFlat.y / (uFlat.y + y), uFlat.x) : y; }\n',
 VERT:`
attribute vec4 aFoot, aBlade; attribute vec2 iAt; uniform highp sampler2D uBeatT, uGround; uniform highp vec3 uGrow; uniform float uTufts; varying vec4 vC;
FX_HEAD
void main() {
highp vec2 g = iAt + vec2(aFoot.x, -aFoot.y) * 256.0; float s = aBlade.y, r1 = aFoot.z, r2 = aFoot.w; vec2 sw = swell(g); float y0 = level(textureLod(uGround, vec2((g.x + 2048.0) / 64.0 + 0.5, -g.y / 64.0 + 0.5) / vec2(65.0, 33.0), 0.0).r);
y0 += hill(g); float k = uGrow.x * (1.0 - uTufts * smoothstep(264.0, 232.0, -g.y) * smoothstep(15.5, 12.5, length(fxEye() - (uSI * modelMatrix * vec4(g.x, y0, g.y, 1.0)).xyz))) * mix(1.0, brow(g).y, smoothstep(-9.0, -5.0, g.y)) * smoothstep(uGrow.y, 0.70 * uGrow.y, -g.y) * (0.80 + 0.24 * r2 + 0.20 * sin(r1 * 9.0));
highp float ph = sw.x + 0.17 * (r1 - 0.5); vec2 lean = vec2(0.24 * cos(r1 * 14.0) + 0.10 * cos(r2 * 6.283), 0.20 * sin(r1 * 19.0) + 0.10 * sin(r2 * 6.283));
vec3 b = textureLod(uBeatT, vec2(ph, (s * 16.0 + 0.5) / 17.0), 0.0).xyz, b1 = textureLod(uBeatT, vec2(ph, (max(s - 0.34, 0.0) * 16.0 + 0.5) / 17.0), 0.0).xyz, tip = textureLod(uBeatT, vec2(ph, 0.97), 0.0).xyz;
vec3 q = mix(vec3(lean.x, 1.0, lean.y) * s, b + vec3(lean.x, 0.0, lean.y) * 0.45 * s, sw.y), T = s > 0.01 ? normalize(mix(vec3(lean.x, 1.0, lean.y), (b - b1) / min(s, 0.34), sw.y)) : vec3(0.0, 1.0, 0.0);
mat4 M = uSI * modelMatrix; highp vec3 P = (M * vec4(vec3(g.x, y0 - 0.3, g.y) + q * 6.7 * k, 1.0)).xyz, E = fxEye() - P; vec3 Tw = normalize(mat3(M) * T), V = normalize(E), sd = normalize(cross(E, Tw)), H = normalize(uKey + V); float d = length(E), px = fxWide(fxClip(P));
P += sd * ((aBlade.x * 2.0 - 1.0) * (k > 0.01 ? max(aBlade.z * 4.0 * uGrow.z * length(M[0].xyz) * min(1.0, 2.0 * k), 0.8 * px) : 0.0));
float up = clamp(q.y * k, 0.0, 1.0), tk = dot(Tw, uKey), th = dot(Tw, H), crest = mix(1.0, 0.44 + 0.72 * smoothstep(0.50, 0.99, tip.y), sw.y), gl = pow(max(1.0 - th * th, 0.0), 40.0);
vec3 c = mix(vec3(0.400, 0.120, 0.080), vec3(1.34, 0.725, 0.505), smoothstep(0.05, 0.95, up)) * (0.84 + 0.22 * r2 + 0.16 * sin(r1 * 11.0 + 1.0)) * crest * (0.50 + 0.62 * sqrt(max(1.0 - tk * tk, 0.0))) + vec3(1.0, 0.80, 0.64) * (gl * s * s * (0.06 + 0.34 * smoothstep(0.75, 0.99, tip.y) * smoothstep(0.3, 0.9, r2)));
{ float x = max(d - uAirW.w, 0.0), a = exp2(-x * x * uAirW.y); vec3 l = -(V * uTurn); float all = mix(1.0, a + (1.0 - a) * framed(l), uAirW.z); c = mix(airOf(l), c, a / max(all, 0.01)); vC = vec4(fxFin(c * uGain.w), 1.0) * all; } gl_Position = fxClip(P);
}
`,
 FRAG:'varying vec4 vC;\nFX_HEAD\nvoid main() { gl_FragColor = vC; }\n',
 TUFT:`
attribute vec4 aFoot, iCell; attribute vec2 aBlade; uniform highp sampler2D uGround; uniform highp vec2 uCalm; varying vec4 vC; varying float vA;
FX_HEAD
vec3 bend(highp vec2 g, vec2 lean, float s, float ph, float k, float own, float tone) { vec3 b = textureLod(uBeatT, vec2(ph, (max(s, 0.0) * 16.0 + 0.5) / 17.0), 0.0).xyz, r = vec3(lean.x * s * (0.3 + 0.7 * s), s * (1.0 - 0.32 * dot(lean, lean) * s), lean.y * s * (0.3 + 0.7 * s)); if (uCalm.x > 0.0) r = mix(r, posed(g, s, own, tone), 0.85 * uCalm.x); float c = max(s, 0.0); c *= c * c; return mix(r, b + vec3(lean.x, 0.0, lean.y) * 0.6 * s, k) + c * vec3(0.16 + 0.20 * own, -0.05 - 0.13 * own, 0.10 * (fract(own * 5.3) - 0.5)); }
void main() {
highp vec2 c = iCell.xy; float tone = iCell.z, own = aFoot.z, s = aBlade.y, a0 = tone * 6.2832, ca = cos(a0), sa = sin(a0); vec2 o = vec2(ca * aFoot.x - sa * aFoot.y, sa * aFoot.x + ca * aFoot.y); highp vec2 g = c + o;
highp float y0 = level(textureLod(uGround, vec2((c.x + 2048.0) / 64.0 + 0.5, -c.y / 64.0 + 0.5) / vec2(65.0, 33.0), 0.0).r) + hill(g); mat4 M = uSI * modelMatrix; float sc = length(M[0].xyz); highp float far = length(fxEye() - (M * vec4(c.x, y0, c.y, 1.0)).xyz) / sc;
float many = max(64.0 * pow(min(1.0, uCalm.y / far), 1.6), 1.2), here = smoothstep(aFoot.w - 0.2, aFoot.w * 1.3 + 1.0, many) * iCell.w;
vec2 sw = swell(mix(g, c, 0.55)); float k = sw.y * mix(1.0, 0.10 + 0.42 * smoothstep(3.0, 16.0, length(g)), uCalm.x), ph = sw.x + 0.10 * (tone - 0.5) + 0.05 * (own - 0.5);
vec2 lean = 0.22 * vec2(cos(a0 * 5.9), 0.7 * sin(a0 * 8.4)) + 0.10 * vec2(cos(own * 41.0), sin(own * 77.0)) + 0.030 * o;
vec3 q = bend(g, lean, s, ph, k, own, tone), q1 = bend(g, lean, s - 0.25, ph, k, own, tone), T = s > 0.01 ? normalize(q - q1) : vec3(0.0, 1.0, 0.0); float len = 6.6 * tall(own, tone) * (0.86 + 0.20 * fract(tone * 17.3)) * (0.45 + 0.55 * here) * min(1.0, 3.0 * here);
highp vec3 P = (M * vec4(vec3(g.x, y0 - 0.15, g.y) + q * len, 1.0)).xyz, E = fxEye() - P; vec3 Tw = normalize(mat3(M) * T), V = normalize(E), sd = normalize(cross(E, Tw)), H = normalize(uKey + V); float px = fxWide(fxClip(P));
P += sd * (aBlade.x * here * max(0.150 * pow(64.0 / many, 0.64) * (0.84 + 0.30 * own) * sc, 0.55 * px));
float up = clamp(q.y * 1.06, 0.0, 1.0), tk = dot(Tw, uKey), th = dot(Tw, H), gl = pow(max(1.0 - th * th, 0.0), 40.0), lit = exp2(c.y * 0.16);
vec3 col = mix(mix(vec3(0.235, 0.072, 0.060), vec3(0.62, 0.240, 0.185), 0.75 * lit), vec3(1.30, 0.700, 0.500), smoothstep(0.10, 0.98, mix(s, up, 0.5))) * (0.70 + 0.18 * own + 0.40 * fract(tone * 7.7)) * (1.0 - 0.40 * (1.0 - s) * dot(o, o) * 0.166) * (0.36 + 0.78 * sqrt(max(1.0 - tk * tk, 0.0))) + vec3(1.0, 0.80, 0.64) * (gl * s * s * 0.20 * own);
{ float x = max(length(E) - uAirW.w, 0.0); col = mix(airOf(-(V * uTurn)), col, exp2(-x * x * uAirW.y)); vC = vec4(fxFin(col * uGain.w), 1.0); vA = aBlade.x * smoothstep(1.2, 4.0, 0.25 * sc * pow(64.0 / many, 0.64) / px); } gl_Position = fxClip(P);
}
`,
 FLOW:'uniform highp sampler2D uGround; uniform highp sampler2DArray uGrain; uniform highp float uRide; uniform float uShow;\nhighp float ground(highp vec2 g) { return level(textureLod(uGround, vec2((g.x + 2048.0) / 64.0 + 0.5, -g.y / 64.0 + 0.5) / vec2(65.0, 33.0), 0.0).r) + hill(g); }\nhighp float lies(highp vec2 g) { vec2 sw = swell(g); return ground(g) + 6.75 + 0.45 * sin(6.2832 * sw.x) * sw.y; }\n',
 FILMV:`
varying highp vec3 vV, vQ;
FX_HEAD
void main() { highp vec2 g = position.xz; mat4 W = uSI * modelMatrix; highp float y = lies(g); highp vec3 P = (W * vec4(g.x, y, g.y, 1.0)).xyz; vV = fxEye() - P; vQ = vec3(g.x - uRide, g.y, g.x); gl_Position = fxClip(P); }
`,
 FILMF:`
varying highp vec3 vV, vQ;
FX_HEAD
void main() {
highp float d = length(vV); vec3 V = vV / d; vec4 a = texture(uGrain, vec3(vQ.xy * vec2(0.0052, 0.0074) + 0.21, 3.0)), b = texture(uGrain, vec3(vQ.xy * vec2(0.017, 0.023) + 0.37, 3.0)), e = texture(uGrain, vec3(vQ.xy * 0.067, 3.0));
float r = 0.66 * a.z + 0.28 * b.z + 0.06 * e.z - 0.22 * smoothstep(-5.0, 0.0, vQ.y) + 0.16 * exp2(-dot(vQ.zy - vec2(8.0, -32.0), vQ.zy - vec2(8.0, -32.0)) * 0.0022), f = fwidth(r), on = smoothstep(0.425, 0.432 + f, r); if (on <= 0.0) discard; float th = smoothstep(0.425, 0.62, r), rim = 1.0 - smoothstep(0.435, 0.462 + f, r);
vec2 sl = (a.xy - 0.5) * (0.30 + 1.6 * rim) + (b.xy - 0.5) * (0.30 + 1.4 * rim) + (e.xy - 0.5) * 0.16; vec3 N = normalize(uTurn * normalize(vec3(sl.x, 1.0, sl.y))); N = dot(N, V) < 0.0 ? normalize(N - 1.02 * dot(N, V) * V) : N;
float nv = max(dot(N, V), 0.0), F = 0.03 + 0.62 * pow(1.0 - nv, 4.0), x = max(d - uAirW.w, 0.0), fg = exp2(-x * x * uAirW.y); vec3 H = normalize(uKey + V), R = reflect(-V, N);
vec3 w = airOf(normalize(R * uTurn)), c = mix(w, vec3(dot(w, vec3(0.6, 0.3, 0.1))) * vec3(1.0, 0.78, 0.66), 0.6) * (0.9 * F) + vec3(1.0, 0.90, 0.80) * (1.7 * pow(max(dot(N, H), 0.0), 150.0) + 0.20 * pow(max(dot(N, H), 0.0), 16.0)) + vec3(0.90, 0.72, 0.58) * (0.030 + 0.045 * th + 0.34 * rim * (0.35 + 0.65 * max(dot(N, uKey), 0.0)));
float al = clamp(0.55 * F + 0.06 + 0.08 * th + 0.36 * rim, 0.0, 1.0) * on * uShow * fg; gl_FragColor = vec4(fxFin(c * uGain.w) * (on * uShow * fg), al); }
`,
 LUMPV:`
attribute vec4 iAt, iHow; varying vec3 vN, vO; varying vec4 vC; varying highp vec3 vV;
FX_HEAD

vec3 crumb(vec3 o, float own, float flat_) { vec3 a = o * 2.3 + own * vec3(40.0, 9.0, 23.0), b = o.zxy * 4.6 + own * vec3(7.0, 31.0, 17.0); float k = 0.74 + 0.24 * sin(a.x + 0.8 * sin(a.z)) * sin(a.y) + 0.34 * abs(sin(a.z + 1.1 * sin(a.x))) * abs(cos(a.y * 1.1)) + 0.20 * abs(sin(b.x) * sin(b.y)) + 0.10 * abs(sin(b.z * 1.7) * cos(b.x * 1.9)); return o * vec3(1.0 + 0.5 * own, flat_, 1.15 - 0.4 * own) * k; }
void main() { vec3 o = position, sn = o; float kind = iHow.x, own = iHow.y; highp vec2 g = iAt.xy; float sc = iAt.z; vec3 q;
if (kind < 0.5) { g.x = mod(g.x + uRide + 220.0, 440.0) - 220.0; sc *= smoothstep(220.0, 190.0, abs(g.x)) * uShow; vec3 u = normalize(cross(o, abs(o.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), w = cross(o, u); q = crumb(o, own, iHow.z); sn = cross(crumb(normalize(o + 0.12 * u), own, iHow.z) - q, crumb(normalize(o + 0.12 * w), own, iHow.z) - q); sn *= dot(sn, o) < 0.0 ? -1.0 : 1.0; q *= sc;
float a = own * 37.0; mat2 R = mat2(cos(a), sin(a), -sin(a), cos(a)); q.xz = R * q.xz; sn.xz = R * sn.xz; vO = q; q.y += lies(g) - 0.30 * sc; }
else { sc *= uShow; q = vec3(o.x, 0.0, o.z) * sc * (1.0 + 0.16 * sin(3.0 * atan(o.z, o.x) + own * 30.0)); q.y = (o.y - iHow.w * 0.88) * iHow.z * min(sc / 2.6, 1.0) + ground(g) - 0.35 * (1.0 - iHow.w) + (sc > 0.01 ? 0.0 : -2.0); q.z = min(q.z, -0.06 - g.y); }
mat4 W = uSI * modelMatrix; highp vec3 P = (W * vec4(g.x + q.x, q.y, g.y + q.z, 1.0)).xyz; vN = normalize(mat3(W) * (kind < 0.5 ? sn : o / vec3(1.0, iHow.z / 2.6, 1.0))); vO = kind < 0.5 ? vec3(vO.x + 0.7 * vO.y + own * 31.0, 0.35 + 0.5 * o.y, vO.z - 0.8 * vO.y) : q * vec3(1.0, 0.0, 1.0) + vec3(own * 31.0, o.y, 0.0); vV = fxEye() - P; gl_Position = fxClip(P);
vC = kind < 0.5 ? vec4(own < 0.40 ? vec3(0.105, 0.076, 0.066) : own < 0.72 ? vec3(0.42, 0.26, 0.15) : vec3(0.82, 0.62, 0.46), 0.04) : iHow.w > 0.5 ? vec4(0.60, 0.320, 0.245, 0.7) : own < 0.66 ? vec4(0.47, 0.215, 0.170, 0.6) : vec4(0.44, 0.200, 0.160, 0.2); }
`,
 LUMPF:`
varying vec3 vN, vO; varying vec4 vC; varying highp vec3 vV;
FX_HEAD
void main() { highp float d = length(vV); vec3 V = vV / d; vec4 a = texture(uGrain, vec3(vO.xz * (vC.a < 0.1 ? 0.95 : 0.19) + vO.y * 0.05, 4.0)); vec3 N = normalize(normalize(vN) + vec3(a.x - 0.5, 0.0, a.y - 0.5) * (vC.a < 0.1 ? 3.2 : 1.1)); float nk = dot(N, uKey), nv = max(dot(N, V), 0.0);
vec3 c = vC.rgb * (vC.a < 0.1 ? 0.25 + 1.5 * a.z : 0.62 + 0.62 * a.z) * (0.30 + 0.90 * max((nk + 0.25) / 1.25, 0.0) + 0.28 * max(N.y, 0.0)) * mix(0.40, 1.0, smoothstep(-0.40, 0.45, vO.y)) + vec3(1.0, 0.86, 0.74) * vC.a * (0.55 * pow(max(dot(N, normalize(uKey + V)), 0.0), 60.0) + 0.10 * pow(1.0 - nv, 3.0));
float x = max(d - uAirW.w, 0.0); c = mix(airOf(-(V * uTurn)), c, exp2(-x * x * uAirW.y)); gl_FragColor = vec4(fxFin(c * uGain.w), 1.0); }
`,
 TIP:'varying vec4 vC; varying float vA;\nFX_HEAD\nvoid main() { gl_FragColor = vec4(vC.rgb * (0.66 + 0.34 * sqrt(max(1.0 - vA * vA, 0.0))), 1.0); }\n',
 *make(set,L,F,flat,U){
 const cells=F.arr('tufts'),G=F.arr('ground'),n=cells.length/2,v1=v=>({value:v}),h=new Uint16Array(G.length);for(let i=0;i<h.length;i++)h[i]=THREE.DataUtils.toHalfFloat(G[i]/10);
 const ground=new THREE.DataTexture(h,65,33,THREE.RedFormat,THREE.HalfFloatType);ground.minFilter=ground.magFilter=THREE.LinearFilter;ground.needsUpdate=true;if(set.own)set.own(ground);yield;
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,tufted=v1(0),all=[],u16=x=>Math.round(65535*(x-Math.floor(x)));
 const net=function*(name,per,rows,wide,of,deep){
 const S=rows===1?[[0,0],[1,0],[.5,1]]:[[0,0],[1,0],[.08,.5],[.92,.5],[.5,1]],I0=rows===1?[0,1,2]:[0,1,2,1,3,2,2,3,4],foot=[],blade=[],I=[];let m=0;
 for(let i=0;i<n;i+=of){
 const x=cells[2*i]/65535,y=cells[2*i+1]/65535;if(y>deep)continue;const tone=rnd();
 for(let b=0;b<per;b++){const a=6.283*(b+rnd())/per,q=per>1?(1.0+1.0*rnd())/256:0,X=u16(x+q*Math.cos(a)),Y=u16(y+q*Math.sin(a)),r1=u16(.999*(tone+.12*rnd())),r2=u16(.999*rnd()),w=Math.round(255*wide*(.8+.4*rnd())/8);for(const[e,s]of S){foot.push(X,Y,r1,r2);blade.push(Math.round(255*e),Math.round(255*s),w,0);}for(const e of I0)I.push(m+e);m+=S.length;}
 if(i%200<of)yield;
 }
 const g=new THREE.InstancedBufferGeometry(),at=new THREE.InstancedBufferAttribute(new Float32Array(2*40),2);g.setAttribute('aFoot',new THREE.BufferAttribute(new Uint16Array(foot),4,true));g.setAttribute('aBlade',new THREE.BufferAttribute(new Uint8Array(blade),4,true));g.setAttribute('iAt',at);for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(3),3));g.setIndex(new THREE.BufferAttribute(m>65535?new Uint32Array(I):new Uint16Array(I),1));g.instanceCount=0;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);yield;
 const grow=v1(new THREE.Vector3(0,1000,1)),mat=FX.shader(set,'hairs',NOSELAWN.VERT,NOSELAWN.FRAG,{head:NOSELAWN.LEVEL+NOSELAWN.HILL+NOSELAWN.AIRY+NOSELAWN.SWELL},{uBeatT:NOSELAWN.BEAT,uTopT:NOSELAWN.TOPT,uGround:v1(ground),uFlat:v1(flat),uGrow:grow,uTufts:tufted,uAirT:NOSECUT.AIRT,uTurn:NOSECUT.TURN,uAirW:NOSECUT.AIRW});mat.side=THREE.DoubleSide;mat.blending=THREE.NoBlending;
 const e=new THREE.Mesh(g,mat);e.frustumCulled=false;e.visible=false;e.name='ns_cut hairs '+name;e.renderOrder=-1;L.g.add(e);all.push(e);yield;
 return{e,put(g0,r,rowA,rowB,unit,thin){e.visible=g0>.01&&!!NOSELAWN.BEAT.value;grow.value.set(g0,r,thin||1);if(!e.visible)return;let c=0;for(let j=rowA;j<rowB&&256*j<r;j++){const half=1.1*(2.9*unit+256*(j+deep)),K=Math.ceil(half/256);for(let i=0;i<2*K&&c<40;i++){const x=256*(i&1?-(i+1)/2:i/2);if(Math.abs(x+128)-128>half)continue;at.array[2*c]=x;at.array[2*c++ +1]=-256*j;}}g.instanceCount=c;at.needsUpdate=true;}};
 };
 const far=yield*net('far',1,1,4.6,2,1),mid=yield*net('mid',2,1,2.7,1,1),sm=PLATES.sm;
 const C=[],dome=[];for(let j=0;j<2;j++)for(let i=-3;i<3;i++){for(let q=0;q<n;q++){const x=256*(i+cells[2*q]/65535),z=-256*(j+cells[2*q+1]/65535);if(z<-262||Math.abs(x)>720)continue;const bare=Math.sin(x*.163+1.7*Math.sin(z*.131+.5))*Math.sin(z*.149+1.3*Math.sin(x*.117+1))*sm(900,1800,x*x+z*z);if(bare>.46){if(Math.abs(x)<260&&z>-170)dome.push([x,z,rnd(),1]);continue;}C.push([x,z,rnd(),Math.abs(x)<34.4&&z>-6.4?1:0]);}yield;}
 yield;const by=Float64Array.from(C,(c,i)=>Math.round(-1e3*c[1])*16384+i);by.sort();yield;const N=C.length,cell=new Float32Array(4*N),calm=v1(new THREE.Vector2(0,0));by.forEach((k,i)=>cell.set(C[k%16384],4*i));yield;
 const tuft=(name,many,rows,most)=>{const foot=[],blade=[],I=[];let m=0;for(let i=0;i<many;i++){const u=(.5+i*.7548777)%1,a=6.2832*((.5+i*.5698403)%1),r=3.35*Math.sqrt(u),o=(.37+i*.6180340)%1;rows.forEach(([s,w],k)=>{for(const e of[-1,1]){foot.push(r*Math.cos(a),r*Math.sin(a),o,i);blade.push(e*w,s);}if(k)I.push(m-2,m-1,m,m-1,m+1,m);m+=2;});}
 const g=new THREE.InstancedBufferGeometry(),at=new THREE.InstancedBufferAttribute(new Float32Array(4*most),4);at.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aFoot',new THREE.BufferAttribute(new Float32Array(foot),4));g.setAttribute('aBlade',new THREE.BufferAttribute(new Float32Array(blade),2));g.setAttribute('iCell',at);for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(3*m),3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(I),1));g.instanceCount=0;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 const e=new THREE.Mesh(g,mats);e.frustumCulled=false;e.visible=false;e.name='ns_cut tufts '+name;e.renderOrder=-1.2;L.g.add(e);all.push(e);return{e,at,most,n:0};};
 const mats=FX.shader(set,'tufts',NOSELAWN.TUFT,NOSELAWN.TIP,{head:NOSELAWN.LEVEL+NOSELAWN.HILL+NOSELAWN.AIRY+NOSELAWN.SWELL+'uniform highp sampler2D uBeatT;\n'+NOSELAWN.POSE},{uBeatT:NOSELAWN.BEAT,uTopT:NOSELAWN.TOPT,uGround:v1(ground),uFlat:v1(flat),uCalm:calm,uAirT:NOSECUT.AIRT,uTurn:NOSECUT.TURN,uAirW:NOSECUT.AIRW});mats.side=THREE.DoubleSide;mats.blending=THREE.NoBlending;
 const LOD=[4,8,16,32,64],T=LOD.map((k,i)=>tuft('of '+k,k,k<10?[[.1,1],[1,.62]]:k<50?[[.1,1],[.66,1],[1,.5]]:[[0,1],[.45,1],[.80,.92],[1,.46]],[5200,2200,800,400,260][i])),near=u=>27+12*sm(6,12,u)+6*sm(12,30,u);let was=0;yield;
 const deal=unit=>{if(Math.abs(unit/was-1)<.015)return;was=unit;for(const e of T)e.n=0;const rise=1-sm(90,130,unit),theirs=1-sm(28,48,unit),R=12.5*unit,A=calm.value.y=near(unit),ez=2.63*unit,ey=.95*unit;
 if(rise>.003)for(let i=0;i<4*N;i+=4){const x=cell[i],z=cell[i+1];if(z<-R)break;if(Math.abs(x)>2.4*(ez-z)+12)continue;const d=Math.sqrt(x*x+ey*ey+(ez-z)*(ez-z)),k=d<A?64:64*Math.pow(A/d,1.6),g=rise*(cell[i+3]?1-theirs:1)*(1-sm(235,262,-z))*(1-sm(12.5*unit,15.5*unit,d));if(g<.004)continue;let q=0;while(q<4&&LOD[q]<1.12*k)q++;const e=T[q];if(e.n>=e.most)continue;e.at.array.set([x,z,cell[i+2],g],4*e.n++);}
 for(const e of T){e.e.geometry.instanceCount=e.n;e.at.needsUpdate=true;}};
 const film=new THREE.BufferGeometry();{const nx=52,nz=26,P=[],I=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const a=2*i/nx-1,b=j/nz;P.push(620*Math.sign(a)*(.22*Math.abs(a)+.78*Math.abs(a)**2.4),0,-.8-260*(.18*b+.82*b**2.1));if(i&&j){const k=j*(nx+1)+i;I.push(k,k-1,k-nx-1,k-1,k-nx-2,k-nx-1);}}film.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));film.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(P.length),3));film.setIndex(new THREE.BufferAttribute(new Uint16Array(I),1));film.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);}yield;
 const wet=v1(0),nap=v1(0),ride=v1(0),more={uGround:v1(ground),uFlat:v1(flat),uTopT:NOSELAWN.TOPT,uGrain:FX.u.uGrain,uRide:ride,uAirT:NOSECUT.AIRT,uTurn:NOSECUT.TURN,uAirW:NOSECUT.AIRW},words={head:NOSELAWN.LEVEL+NOSELAWN.HILL+NOSELAWN.AIRY+NOSELAWN.SWELL+NOSELAWN.FLOW};
 const fm=FX.shader(set,'film',NOSELAWN.FILMV,NOSELAWN.FILMF,words,Object.assign({uShow:wet},more));fm.side=THREE.DoubleSide;fm.transparent=true;fm.depthWrite=false;fm.blending=THREE.CustomBlending;fm.blendSrc=THREE.OneFactor;fm.blendDst=THREE.OneMinusSrcAlphaFactor;const slime=new THREE.Mesh(film,fm);slime.name='ns_cut film';slime.renderOrder=3;slime.frustumCulled=false;L.g.add(slime);all.push(slime);yield;
 const lump=(name,list,show,w,h,to)=>{const P=[],I=[];for(let j=0;j<=h;j++)for(let i=0;i<w;i++){const a=6.2832*(i+.5*(j&1))/w,b=to*j/h;P.push(Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a));}for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(i+1)%w,o=j&1,a=j*w+i,b=j*w+k,c=(j+1)*w+i,d=(j+1)*w+k;if(o){I.push(a,b,d);I.push(a,d,c);}else{I.push(a,b,c);I.push(b,d,c);}}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('iAt',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(e=>e.slice(0,4))),4));g.setAttribute('iHow',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(e=>e.slice(4,8))),4));g.setIndex(new THREE.BufferAttribute(new Uint16Array(I),1));g.instanceCount=list.length;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 const m=FX.shader(set,'lump',NOSELAWN.LUMPV,NOSELAWN.LUMPF,words,Object.assign({uShow:show},more));m.blending=THREE.NoBlending;m.side=THREE.DoubleSide;const e=new THREE.Mesh(g,m);e.name='ns_cut '+name;e.renderOrder=-1.1;e.frustumCulled=false;L.g.add(e);all.push(e);return e;};
 const dust=Array.from({length:96},(_,i)=>{const own=rnd();return[440*((i*.618034)%1)-220,-5-170*rnd()**1.5,.5+1.9*rnd()**1.9,0,0,own,own>.72? .25:.7,0];}).sort((a,b)=>a[2]/(a[1]-30)-b[2]/(b[1]-30)),specks=[lump('specks close to',dust.slice(0,16),wet,15,8,3.1416),lump('specks',dust.slice(16),wet,7,4,3.1416)];yield;
 dome.sort((a,b)=>b[1]-a[1]);const bald=lump('bare cells',NOSELAWN.FULL.map(([x,z,r],i)=>[x,i?z+1.6*(i<2):z,r+(i<2?1.2:0),0,1,.3,2.2,1]).concat(dome.slice(0,260).map(([x,z,own])=>[x,z,2.75+.5*((own*7.3)%1),0,1,own,own<.66?1.3+1.5*((own*5.1)%1):.5,0])),nap,10,3,1.72);yield;
 return{all,T,update(unit){const on=unit>11?1-sm(250,410,unit):0,r=Math.min(1150,4.7*unit),close=1-sm(300,330,unit),live=!!NOSELAWN.BEAT.value&&unit<130&&unit>.6;tufted.value=1-sm(90,130,unit);far.put(unit>34?on:0,unit<130?15*unit:r,close>0&&unit>130?1:0,4,unit);mid.put(on*close*(1-tufted.value),r,0,1,unit,.22+.78*sm(42,78,unit));
 calm.value.x=1-sm(2.2,8,unit);if(live)deal(unit);for(const e of T)e.e.visible=live&&e.n>0;
 wet.value=(1-sm(80,128,unit))*sm(5.2,8.5,unit);nap.value=1-sm(45,85,unit);ride.value=FX.u.uT.value*2.2;slime.visible=specks[0].visible=specks[1].visible=live&&wet.value>.003;bald.visible=live&&nap.value>.003;{let q=NOSELAWN.FULL.length;while(q<bald.geometry.attributes.iAt.count&&bald.geometry.attributes.iAt.array[4*q+1]>-6*unit)q++;bald.geometry.instanceCount=q;}
 return[unit>11?on:1,unit>11?r:60];}};
 },
};
yield;const NOSEPLATES={
 AIR:`uniform highp mat3 uTurn; uniform vec4 uHaze; uniform vec3 uAir; uniform sampler2D uAirT;

vec3 air(vec3 V) {
if (uAir.x < 0.001) return uHaze.rgb; vec3 l = -(V * uTurn), t = textureLod(uAirT, l.xy * vec2(0.5, -0.5) + 0.5, 0.0).rgb;
return mix(uHaze.rgb, t * t * (0.25 * (0.985 + 0.03 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))))), uAir.x);
}
float framed(vec3 l) { return smoothstep(0.92, 0.66, abs(l.x)) * smoothstep(0.74, 0.44, l.y) * smoothstep(-0.62, -0.34, l.y); }

vec3 wetted(vec3 c, vec3 N, vec3 V, vec3 lamp, float g, float glint) {
float nv = clamp(dot(N, V), 0.0, 1.0), f = 0.03 + 0.5 * exp2(-9.28 * nv), wet = g * g; vec3 H = normalize(lamp + V); float ry = 2.0 * dot(N, V) * N.y - V.y, s = clamp(dot(N, H), 0.0, 1.0);
vec3 sh = uKeyC * (wet * glint * (pow(s, 90.0) * 0.34 + pow(s, 20.0) * 0.07)) + vec3(0.34, 0.25, 0.22) * (f * wet * (0.25 + 0.75 * smoothstep(-0.1, 0.9, ry)));
return c * (1.0 - 0.2 * wet) + sh * min(1.0, 0.15 + 2.6 * max(c.r, c.g)); }
vec4 done(vec3 c, vec3 V, float d, float thick) { float x = max(d - uHaze.w, 0.0), a = exp2(-x * x * thick), all = 1.0; if (uAir.z > 0.0) all = mix(1.0, a + (1.0 - a) * framed(-(V * uTurn)), uAir.z); if (a < 0.999) c = mix(air(V), c, a / max(all, 0.01)); return vec4(fxFin(c * uGain.w), uA) * all; }
`,
 PV:`
attribute float aBack; uniform highp vec4 uAt, uUp; uniform highp vec3 uHi; uniform highp vec4 uKid; uniform float uBowl, uPress; varying highp vec2 vUv, vUp; varying highp vec3 vV; varying float vIn, vTop;
FX_HEAD
${NOSELAWN.HILL}
void main() {
highp vec3 T = vec3(uAt.x + (position.x - 0.5) * uAt.z, uAt.y + (0.5 - position.y) * uAt.z, uHi.x + uHi.y * position.z); highp vec2 kd = abs(T.xy - uKid.xy) / uKid.z; float kid_ = max(kd.x, kd.y); T.z -= uPress * max(T.z, 0.0); { highp vec2 q = (T.xy - vec2(1.383, -16.917)) / vec2(3.215, 4.225); float k = length(q), s = clamp(uBowl * 2.0 - 1.0, 0.0, 1.0); vIn = 1.04 - k; if (k < 1.0 && s > 0.0) { T.xy = mix(T.xy, vec2(1.383, -16.917) + q / max(k, 0.05) * vec2(3.215, 4.225), s); T.z -= 14.0 * s * smoothstep(1.0, 0.80, k); } }
vTop = aBack; vUv = position.xy; vUp = vec2((T.x - uUp.x) / uUp.z + 0.5, 0.5 - (T.y - uUp.y) / uUp.z); T.y += waves(vec2(T.x, 0.0)) * exp2(min(T.y, 0.0) * 0.008); if (aBack > 0.0) { float k = 1.0 - aBack; T.z = T.z * k * k - 14.0 * aBack; T.y = mix(T.y, hill(vec2(T.x, T.z)), smoothstep(0.0, 0.3, aBack)) + 0.5 * aBack * k; }
mat4 W = uSI * modelMatrix; highp vec3 P = (W * vec4(T, 1.0)).xyz; vV = fxEye() - P; gl_Position = fxClip(P); gl_Position.z += (uHi.z + uKid.w * (1.0 - smoothstep(0.90, 1.0, kid_))) * gl_Position.w;
}
`,
 PF:`
uniform sampler2D uCk, uCp, uNk, uNp, uFine, uFineUp; uniform vec2 uMix, uGritUp; uniform vec3 uGrit; uniform sampler2D uSap; uniform vec2 uSapK; uniform float uBowl; uniform vec2 uFill; uniform highp vec4 uAt, uUp; varying highp vec2 vUv, vUp; varying highp vec3 vV; varying float vIn, vTop; uniform sampler2D uCrowdT, uUnderT, uSwim; uniform vec3 uWhich; uniform float uCrowd;
FX_HEAD


void loose(sampler2D own, highp vec2 at, highp vec2 um, float much, inout vec3 c, inout vec3 t) {
float a = much * smoothstep(38.0, 60.0, um.y) * smoothstep(480.0, 330.0, um.y + 24.0 * sin(um.x * 0.0355 + 3.0 * sin(um.x * 0.0145)) + 60.0 * sin(um.x * 0.0061)) * smoothstep(2300.0, 1100.0, abs(um.x + 200.0) + 1.1 * um.y + 90.0 * sin(um.y * 0.021 + um.x * 0.004)); if (a < 0.004) return;
a *= 1.0 - smoothstep(0.62, 0.70, textureLod(own, at, 1.0).b); if (a < 0.004) return;
highp vec2 q = um / 416.0; q += 0.21 * sin(q.yx * 2.3); vec2 f = abs(fract(q) * 2.0 - 1.0), g = abs(fract(vec2(0.95 * q.x - 0.31 * q.y, 0.31 * q.x + 0.95 * q.y) + 0.25) * 2.0 - 1.0), i = min(f, 1.0 - f), j = min(g, 1.0 - g);
c = mix(c, mix(texture2D(uFine, vec2(0.58, 0.555) - 0.26 * g).rgb, texture2D(uFine, vec2(0.32, 0.295) + 0.26 * f).rgb, smoothstep(-0.05, 0.05, min(i.x, i.y) - min(j.x, j.y))), a); t = mix(t, vec3(0.5, 0.5, t.b), 0.7 * a); }

float grits(sampler2D fine, vec2 q, highp float wide) { q = vec2(0.45, 0.425) + (wide > 6000.0 ? vec2(0.39, 0.035) : vec2(0.0)) + 0.13 * (abs(fract(q + 0.21 * sin(q.yx * 2.3)) * 2.0 - 1.0) * 2.0 - 1.0); return dot(texture2D(fine, q).rgb - textureLod(fine, q, 5.0).rgb, vec3(1.43, 0.71, 0.24)); }

float sappy(highp vec2 um) { highp vec2 q = um / 1.09; q = vec2(0.482, 0.178) + 0.034 * (abs(fract(q + 0.17 * sin(q.yx * 2.9)) * 2.0 - 1.0) * 2.0 - 1.0); return dot(texture2D(uSap, q).rgb - textureLod(uSap, q, 5.0).rgb, vec3(1.2, 1.0, 0.8)); }
vec3 gritty(vec3 c, float much) { return c * (1.0 + 1.9 * much * (0.35 + 0.65 * smoothstep(0.22, 0.36, c.r - c.b)) * smoothstep(0.17, 0.30, c.g)); }
void main() {
if (uBowl > 2.99) { gl_FragColor = vec4(fxFin(mix(vec3(0.215, 0.076, 0.062), vec3(0.070, 0.022, 0.021), smoothstep(-0.15, 0.75, -normalize(vV).y)) * uGain.w), 1.0) * uA; return; }
vec2 u = abs(vUv - 0.5) * 2.0; float e = max(u.x, u.y) + 0.018 * sin(vUv.x * 61.0 + 2.0 * sin(vUv.y * 37.0)) * sin(vUv.y * 53.0), w = (1.0 - smoothstep(0.80, 0.975, e)) * uMix.x; vec3 c = vec3(0.0), t = vec3(0.0);
vec2 at = vUv; float grit = 0.0; if (uGrit.x > 0.01) { grit = grits(uFine, vUv * uGrit.y, uAt.z); at += grit * uGrit.x * uGrit.z * vec2(0.8, -1.0); }
float back_ = smoothstep(0.004, 0.06, vTop); if (w > 0.002) { c = back_ > 0.0 ? mix(texture2D(uCk, at).rgb, textureLod(uCk, vec2(at.x + 0.004 * sin(vTop * 90.0 + at.x * 37.0), at.y), 4.5).rgb * (0.80 + 0.75 * dot(texture2D(uFine, vec2(0.80 + 0.6 * vTop, 0.40 + 0.09 * sin(at.x * 9.0))).rgb, vec3(0.6, 0.4, 0.2))), back_) : texture2D(uCk, at).rgb; t = texture2D(uNk, at).rgb;
if (uSapK.x > 0.0) c *= 1.0 + uSapK.x * smoothstep(0.54, 0.40, c.g) * sappy(uAt.xy + (vUv - 0.5) * vec2(uAt.z, -uAt.z));
if (uFill.x > 0.0) loose(uNk, at, vec2(uAt.x + (vUv.x - 0.5) * uAt.z, (vUv.y - 0.5) * uAt.z - uAt.y), uFill.x, c, t);
if (grit != 0.0) c = gritty(c, uGrit.x * grit);
c *= w; t *= w; }
if (w < 0.998) { float gu = uGritUp.x > 0.01 ? grits(uFineUp, vUp * uGritUp.y, uUp.z) : 0.0; highp vec2 pu = vUp + gu * uGritUp.x * uGrit.z * vec2(0.8, -1.0); vec3 a = texture2D(uCp, pu).rgb, b = texture2D(uNp, pu).rgb; if (gu != 0.0) a = gritty(a, uGritUp.x * gu); if (uSapK.y > 0.0) a *= 1.0 + uSapK.y * smoothstep(0.54, 0.40, a.g) * sappy(uAt.xy + (vUv - 0.5) * vec2(uAt.z, -uAt.z)); if (uFill.y > 0.0) loose(uNp, pu, vec2(uUp.x + (vUp.x - 0.5) * uUp.z, (vUp.y - 0.5) * uUp.z - uUp.y), uFill.y, a, b); c += a * (1.0 - w); t += b * (1.0 - w); }

if (uCrowd > 0.0 && vTop <= 0.0) { highp vec2 um = vec2(uAt.x + (vUv.x - 0.5) * uAt.z, (vUv.y - 0.5) * uAt.z - uAt.y); float s = dot(texture2D(uSwim, at).rgb, uWhich), w_ = max(0.7 * fwidth(s), 0.03), k = uCrowd * smoothstep(0.0, 0.012, um.y), dim = mix(1.0, 0.72, smoothstep(0.0, 0.60, um.y)); c *= mix(1.0, 0.25 + 0.75 * dim, k); { float l9 = dot(c, vec3(0.4, 0.4, 0.2)) / dim; c = mix(c, mix(vec3(0.420, 0.225, 0.185), vec3(0.665, 0.470, 0.375), smoothstep(0.30, 0.80, l9)) * mix(vec3(1.0), texture2D(uCrowdT, um / 0.64).rgb * vec3(2.25, 3.05, 3.38), 0.30) * dim, 0.80 * k); } k *= dot(uWhich, vec3(1.0)) * (1.0 - smoothstep(0.5 - w_, 0.5 + w_, s));
if (k > 0.0) { vec3 e = texture2D(uUnderT, vec2(um.x, min(um.y, 2.53)) / 2.56).rgb * vec3(1.05, 1.14, 1.20) * mix(vec3(1.0), texture2D(uCrowdT, um / 0.64).rgb * vec3(2.25, 3.05, 3.38), mix(0.66, 0.42, smoothstep(0.0, 0.45, um.y))) * dim;
c = mix(c, e, k); t = mix(t, vec3(0.5, 0.5, 0.3 * t.b), k); } }
highp float d = length(vV); vec3 V = vV / d; vec2 n = t.xy * 2.0 - 1.0; vec3 N = normalize(uTurn * mix(vec3(n, sqrt(max(1.0 - dot(n, n), 0.03))), vec3(0.3 * n.x, 0.95, 0.25), smoothstep(0.0, 0.12, vTop)));
if (uBowl > 0.0) c *= mix(1.0, 0.46, min(uBowl * 2.0, 1.0) * exp(-max(-vIn, 0.0) * 9.0)); float hole = uBowl > 0.5 ? smoothstep(0.02, 0.05, vIn) * min(uBowl * 2.0 - 1.0, 1.0) : 0.0; c = mix(c, mix(vec3(0.40, 0.235, 0.225), vec3(0.20, 0.10, 0.115), smoothstep(0.03, 0.15, vIn)), hole);
gl_FragColor = done(wetted(c * c * 1.55 * mix(vec3(1.0), vec3(0.42, 0.33, 0.31), smoothstep(0.03, 0.36, vTop)), N, V, uKey, t.b * (1.0 - hole) * (1.0 - 0.7 * smoothstep(0.03, 0.36, vTop)), uMix.y), V, d, 0.02);
if (uBowl > 1.0) { highp float x = max(d - uHaze.w, 0.0); vec3 b = mix(vec3(0.215, 0.076, 0.062), vec3(0.070, 0.022, 0.021), smoothstep(-0.15, 0.75, -V.y)); gl_FragColor = vec4(mix(gl_FragColor.rgb, fxFin(mix(b, vec3(0.105, 0.036, 0.040), hole) * uGain.w) * uA, min(uBowl - 1.0, 1.0) * max(1.0 - exp2(-x * x * (0.16 + 0.34 * max(uBowl - 2.0, 0.0))), hole)), gl_FragColor.a); }
}
`,
 LV:`
attribute vec4 aCol, aLight, aMove; attribute float aLong; uniform highp vec4 uOver, uDay; uniform highp vec2 uMove; uniform highp vec3 uFrom; varying vec4 vC, vL, vN; varying highp vec3 vV, vT; varying highp float vA;
FX_HEAD
void main() {
highp vec3 T = position + aMove.xyz * (aMove.w > 0.5 ? uMove.y : uMove.x) + (aMove.w > 0.5 || uOver.w > 0.0 ? uFrom : vec3(0.0)); vec3 nn = normal; highp float own = 0.0; if (uOver.w > 0.0) { if (abs(T.z) < 1.5 && aMove.y > -0.5) { T.z += 90.0; T.y -= 7.0; } T -= 2.0 * uOver.xyz * (dot(T, uOver.xyz) - uOver.w); nn -= 2.0 * uOver.xyz * dot(nn, uOver.xyz); } else own = smoothstep(-8000.0, -5000.0, aLong) * smoothstep(9000.0, 6000.0, aLong); T.y = mix(T.y, level(T.y), own); T.z = mix(T.z, min(T.z, -11.0), own * step(T.z, 1.0));
{ highp float h = hill(T.xz); T.y += own * (h - 0.4 * smoothstep(-20.0, -8.0, T.z)); vN.xyz = normalize(nn - own * vec3(hill(T.xz + vec2(4.0, 0.0)) - h, 0.0, waves(T.xz + vec2(0.0, 4.0)) - waves(T.xz)) * (0.25 - 0.25 * uDay.w)); } vT = T; vA = aLong; vN.w = uOver.w > 0.0 ? 0.0 : aLight.w * smoothstep(6500.0, 3600.0, length(T));
vC = vec4(aCol.rgb * aCol.rgb, aCol.a); vL = aLight;
mat4 W = uSI * modelMatrix; highp vec3 P = (W * vec4(T, 1.0)).xyz; vV = fxEye() - P; gl_Position = fxClip(P);
}
`,
 LF:`
uniform sampler2D uFarC, uFarN, uNearC, uNearN; uniform vec4 uMuch, uLamp; uniform vec2 uK; uniform highp vec3 uLawn; uniform float uPale, uFar; uniform highp float uDark; uniform highp vec4 uDay; varying vec4 vC, vL, vN; varying highp vec3 vV, vT; varying highp float vA;
FX_HEAD

float sheen(vec3 M, vec3 V, float nv) { vec3 D = normalize(uTurn * (uDay.xyz - vT)); float r = max(dot(reflect(-V, M), D), 0.0), f = 1.0 - nv; f *= f; return (0.04 + 0.60 * f * f) * (0.85 * pow(r, 42.0) + 0.16 * pow(r, 8.0)); }
void layer(highp vec2 u, vec3 A, vec3 B, float w, inout vec3 c, inout vec3 s, inout float g) { if (w < 0.02) return; vec3 t = texture2D(uFarC, u).rgb; t *= t; if (uDay.w > 0.0) { vec3 b = texture2D(uFarC, u * 0.29 + 0.13).rgb; b *= b; t *= mix(vec3(1.0), 4.0 * b * vec3(1.0, 0.80 + 0.8 * b.g, 0.80 + 0.8 * b.b), uDay.w); } c += w * t * 4.0; if (uDay.w < 1.0) { vec3 a = texture2D(uFarN, u).rgb; s += (w * (1.0 - uDay.w)) * ((a.x * 2.0 - 1.0) * A + (a.y * 2.0 - 1.0) * B); g += w * mix(a.b, 0.92, uDay.w); } else g += w * 0.92; }
void main() {
highp float d = length(vV); vec3 V = vV / d, n0 = normalize(vN.xyz), B = normalize(vec3(0.643, 0.0, 0.766) - n0 * dot(n0, vec3(0.643, 0.0, 0.766))), A = cross(n0, B); float g = 0.85, ao = mix(vL.x, vL.y, uLamp.w); vec3 c = vC.rgb * mix(vec3(0.96, 0.60, 0.56), vec3(0.96, 0.86, 0.85), smoothstep(0.0, 0.75, ao));
vec2 s = vec2(0.0); highp vec2 q = vec2(vA, vT.z);
if (d > uHaze.w + uFar) { gl_FragColor = done(vec3(0.0), V, 1000.0, 1.0) * (1.0 - uMuch.w); return; }
vec3 tilt = vec3(0.0);
{ vec3 w = n0 * n0; w *= w; w *= w; w *= (1.0 - vN.w) / (w.x + w.y + w.z); vec3 k = vec3(0.0); float gg = 0.0; layer(q / 8000.0, A, -B, vN.w, k, tilt, gg); layer(vT.xz / 8000.0 + 0.31, vec3(1.0, 0.0, 0.0), vec3(0.0, 0.0, 1.0), w.y, k, tilt, gg); layer(vT.zy / 8000.0 + 0.67, vec3(0.0, 0.0, 1.0), vec3(0.0, 1.0, 0.0), w.x, k, tilt, gg); layer(vT.xy / 8000.0, vec3(1.0, 0.0, 0.0), vec3(0.0, 1.0, 0.0), w.z, k, tilt, gg); c *= mix(vec3(1.0), k, uMuch.y); g = gg; }
if (uMuch.x * vN.w > 0.0) { vec2 u = q / 256.0; vec3 t = texture2D(uNearC, u).rgb, a = texture2D(uNearN, u).rgb; float m = uMuch.x * vN.w; c *= mix(vec3(1.0), t * t * 4.0, m); s += (a.xy * 2.0 - 1.0) * m; g = mix(g, a.b, 0.6 * m); }
vec3 N = normalize(n0 + tilt + A * s.x - B * s.y); float deep = 0.0;
if (uLawn.z > 0.0) { deep = 1.0 - smoothstep(170.0, 460.0, d * uDark); highp vec2 sw = swell(vT.xz); float k = uLawn.z * sw.y * (1.0 - smoothstep(0.16, 0.42, fwidth(sw.x))) * smoothstep(0.0, 14.0, -vT.z), w = 6.2832 * (sw.x - 0.16), feet = uLawn.x * smoothstep(uLawn.y, 0.70 * uLawn.y, -vT.z) * (1.0 - smoothstep(0.36, 0.52, bare(vT.xz)));
c *= (1.0 + k * (0.05 + 0.26 * cos(w))) * mix(vec3(1.0), mix(vec3(0.50, 0.36, 0.34), vec3(0.17, 0.112, 0.100), deep), feet) * mix(vec3(1.0), vec3(0.33, 0.225, 0.20), deep * (1.0 - feet)); N = normalize(N + vec3(0.0370, 0.0, 0.0165) * (6.5 * k * (1.0 - feet) * sin(w))); }

vec3 M = normalize(uTurn * N), E = vec3(0.0); float nv = max(dot(M, V), 0.0), day = vL.z;
if (uLamp.y < 0.999) E = vec3(2.30, 2.12, 2.00) * ((0.06 + 0.94 * nv * sqrt(nv)) * (0.10 + 0.90 * ao) * smoothstep(-0.01, 0.10, ao) / (1.0 + d * d * uLamp.x)) + vec3(0.20, 0.120, 0.110) * (ao * sqrt(ao) * (0.62 + 0.38 * M.y)) + vec3(3.3, 2.65, 1.95) * (day * day * uLamp.z);
if (uLamp.y > 0.001) E = mix(E, vec3(2.05, 1.82, 1.68) * (clamp((dot(N, KEYDIR) + 0.30) / 1.30, 0.0, 1.0) * smoothstep(0.10, 0.45, ao)) + vec3(0.62, 0.53, 0.51) * (ao * (0.5 + 0.5 * N.y)) + vec3(0.34, 0.31, 0.32) * (ao * max(dot(N, RIMDIR), 0.0)) + vec3(1.25, 1.08, 1.02) * (ao * clamp(N.z * 0.8 + 0.35, 0.0, 1.0) * 0.8), uLamp.y);
c *= E; c = mix(c, max(c, c.r * vec3(1.0, 0.58, 0.45)), 0.9 * uPale * (1.0 - deep) * smoothstep(0.08, 0.36, c.r));
gl_FragColor = done(wetted(c, M, V, normalize(mix(V + 0.22 * uKey, uKey, uLamp.y)), g * min(1.0, 2.5 * ao) * (0.4 + 0.6 * ao), uMuch.z) + uKeyC * ((1.0 - uLamp.y) * g * g * min(1.0, 3.0 * ao) / (1.0 + 0.5 * d * d * uLamp.x) * (1.5 * pow(max(dot(M, normalize(V + 0.07 * uKey)), 0.0), 520.0) + 0.14 * pow(nv, 48.0))) + vec3(1.0, 0.78, 0.62) * (uDay.w * sheen(M, V, nv) * smoothstep(0.02, 0.35, vL.z) * (0.3 + 0.7 * ao)), V, d, uAir.y); gl_FragColor.a *= 1.0 - uMuch.w; gl_FragColor *= uK.x * (1.0 - uK.y * smoothstep(0.0, 0.9, vC.a));
}
`.replace('KEYDIR','vec3(-0.5517, 0.7222, 0.4213)').replace('RIMDIR','vec3(0.9300, 0.3487, 0.1162)'),
 *make(K,set,L,F,flat,lawn,pale,deep){
 const{THREE}=K,M=F.meta,P=M.plates,NN=M.net,v1=v=>({value:v}),sm=PLATES.sm,U={uTurn:NOSECUT.TURN,uAirT:NOSECUT.AIRT,uHaze:v1(new THREE.Vector4(.105,.036,.030,3.6)),uAir:v1(new THREE.Vector3(0,.02,0))},all=[];
 const tex=(k,turns,sharp)=>{const t=new THREE.Texture(F.pics[k]);t.flipY=false;t.wrapS=t.wrapT=turns?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=sharp;t.needsUpdate=true;t.name='ns_cut/'+k;if(set.own)set.own(t);return t;};
 const ball=new THREE.Sphere(new THREE.Vector3(),1e9),hang=(g,m,name,order)=>{const e=new THREE.Mesh(g,m);g.boundingSphere=ball;e.frustumCulled=false;e.visible=false;e.name='ns_cut '+name;e.renderOrder=order;L.g.add(e);return e;};
 NOSECUT.TURN.value=new THREE.Matrix3();NOSECUT.AIRT.value=tex('air',false,1);NOSECUT.CROWD.value=tex('crowd',true,4);NOSECUT.UNDER.value=tex('under',true,4);NOSECUT.SWIM.value=tex('swim',false,1);{const a=F.arr('brow'),n=a.length/2,h=new Uint16Array(2*n);for(let i=0;i<n;i++){h[2*i]=THREE.DataUtils.toHalfFloat(a[2*i]/20);h[2*i+1]=THREE.DataUtils.toHalfFloat(a[2*i+1]);}const t=new THREE.DataTexture(h,n,1,THREE.RGFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;if(set.own)set.own(t);NOSELAWN.TOPT.value=t;yield;}
 const crowd=v1(0),LAST=P.length-1,WAY=[P.map((p,i)=>i).slice(0,LAST),[0,1,2,3,4,5,6,LAST]],bowl=v1(0),low=v1(0),C=[],N=[];for(const p of P){C.push(tex('c'+p.k,false,2));yield;N.push(tex('n'+p.k,false,1));yield;}
 for(let i=0;i<P.length;i++){
 const p=P[i],up=P[i===0?0:i===LAST?6:i-1],kids=i>=LAST-1?[]:[P[i+1]],D=F.arr('d'+p.k),H=p.hi>p.lo?F.arr('h'+p.k):null,n0=NN*NN,pos=new Uint16Array(4*(n0+6000));let n=n0;
 for(let y=0,j=0;y<NN;y++){let run=0;for(let x=0;x<NN;x++,j++){if(H)run+=H[j];pos[4*j]=Math.round(65535*x/(NN-1));pos[4*j+1]=Math.round(65535*y/(NN-1));pos[4*j+2]=H?(pos[4*(j-NN)+2]||0)/16+run:0;pos[4*j+2]*=16;}if(y%40===39)yield;}
 const E=i=>D[i]/40-.03,seam=new Map(),mid=(a,b)=>{if(a>b)[a,b]=[b,a];const k=a*n0+b;let o=seam.get(k);if(o===undefined){const t=E(a)/(E(a)-E(b));o=n++;for(let c=0;c<3;c++)pos[4*o+c]=Math.round(pos[4*a+c]*(1-t)+pos[4*b+c]*t);seam.set(k,o);}return o;};
 const BACK=[.05,.16,.42,1],shelf=new Map(),row=(m,j)=>{if(j<0)return m;const k=8*m+j;let o=shelf.get(k);if(o===undefined){o=n++;for(let c=0;c<3;c++)pos[4*o+c]=pos[4*m+c];pos[4*o+3]=Math.round(65535*BACK[j]);shelf.set(k,o);}return o;},
 inKid=a=>kids.some(kid=>Math.abs((pos[4*a]/65535-.5)*p.w+p.x-kid.x)<.40*kid.w&&Math.abs((.5-pos[4*a+1]/65535)*p.w+p.y-kid.y)<.40*kid.w),lists=[];
 for(const hole of[false,true])for(const st of[1,2]){
 const I=[],tri=(a,b,c)=>{const q=[a,b,c],o=q.map(e=>E(e)<0),m=o[0]+o[1]+o[2];if(!m||(hole&&inKid(a)&&inKid(b)&&inKid(c)))return;if(m===3){I.push(a,b,c);return;}const r=[];for(let e=0;e<3;e++){const f=(e+1)%3;if(o[e])r.push(q[e]);if(o[e]!==o[f])r.push(mid(q[e],q[f]));}for(let e=1;e+1<r.length;e++)I.push(r[0],r[e],r[e+1]);
 if(p.k>4)for(let e=0;e<r.length;e++){const u=r[e],v=r[(e+1)%r.length];if(u>=n0&&v>=n0&&!pos[4*u+3])for(let j=0;j<BACK.length;j++){const u0=row(u,j-1),v0=row(v,j-1),u1=row(u,j),v1=row(v,j);I.push(v0,u0,u1,v0,u1,v1);}}};
 for(let y=0;y<NN-1;y+=st){for(let x=0;x<NN-1;x+=st){const a=y*NN+x,b=a+st,c=a+NN*st,d=c+st;tri(a,c,b);tri(b,c,d);}if(y%16===0)yield;}
 lists.push(new THREE.BufferAttribute(new Uint16Array(I),1));
 }
 const g=new THREE.BufferGeometry();{const b=new THREE.InterleavedBuffer(pos.slice(0,4*n),4);g.setAttribute('position',new THREE.InterleavedBufferAttribute(b,3,0,true));g.setAttribute('aBack',new THREE.InterleavedBufferAttribute(b,1,3,true));}g.setIndex(lists[1]);g.userData.lists=lists;yield;
 const m=FX.shader(set,'cut',NOSEPLATES.PV,NOSEPLATES.PF,{fhead:NOSEPLATES.AIR},Object.assign({uCk:v1(C[i]),uNk:v1(N[i]),uCp:v1(C[P.indexOf(up)]),uNp:v1(N[P.indexOf(up)]),uAt:v1(new THREE.Vector4(p.x,p.y,p.w,0)),uUp:v1(new THREE.Vector4(up.x,up.y,up.w,0)),uHi:v1(new THREE.Vector3(p.lo,(p.hi-p.lo)*65535/65520,0)),uKid:v1(new THREE.Vector4(0,0,1,0)),uMix:v1(new THREE.Vector2(1,1)),uFine:v1(C[i&&i<4?3:2]),uFineUp:v1(C[P.indexOf(up)?3:2]),uGritUp:v1(new THREE.Vector2(0,up.w/(P.indexOf(up)?416:1040))),uFill:v1(new THREE.Vector2()),uSap:v1(C[8]),uSapK:v1(new THREE.Vector2()),uGrit:v1(new THREE.Vector3(0,p.w/(i?416:1040),.0028)),uBowl:i>5?bowl:v1(0),uPress:low,uTopT:NOSELAWN.TOPT,uCrowdT:NOSECUT.CROWD,uUnderT:NOSECUT.UNDER,uSwim:NOSECUT.SWIM,uWhich:v1(new THREE.Vector3(+(p.k===10),+(p.k===11),+(p.k===12))),uCrowd:crowd},U));m.blending=THREE.NoBlending;
 const e=hang(g,m,'plate '+p.k,-i*.1);e.userData.turn=-i*.1;e.userData.lists=lists;e.userData.up=P.indexOf(up);all.push(e);yield;
 }
 const R=yield*NOSEHEAD.read(),AX=NOSEHEAD.ALONG,AZ=NOSEHEAD.OUT,S=NOSEHEAD.FILE.F.meta.site,nets=['w','s','c','p','f','h'],nv=nets.reduce((s,k)=>s+R[k].n,0),pos=new Float32Array(3*nv),nor=new Int8Array(4*nv),col=new Uint8Array(4*nv),lit=new Uint8Array(4*nv),mov=new Int8Array(4*nv),lon=new Float32Array(nv),at={};let o=0;
 for(const k of nets){const m=R[k],n=m.n;at[k]=o;for(let i=0;i<n;i++){const j=o+i;
 if(k==='p')for(let c=0;c<3;c++){pos[3*j+c]=m.P[3*i+c];nor[4*j+c]=m.N[c*n+i];}else{const x=1e4*(m.P[3*i]-S[0]),z=1e4*(m.P[3*i+2]-S[2]),a=m.N[i],b=m.N[2*n+i];pos[3*j]=x*AX[0]+z*AX[2];pos[3*j+1]=1e4*(m.P[3*i+1]-S[1]);pos[3*j+2]=x*AZ[0]+z*AZ[2];nor[4*j]=a*AX[0]+b*AX[2];nor[4*j+1]=m.N[n+i];nor[4*j+2]=a*AZ[0]+b*AZ[2];}
 if(k==='s'){mov[4*j]=Math.round(127*AX[2]);mov[4*j+2]=Math.round(127*AZ[2]);mov[4*j+3]=127;}if(k==='f')mov[4*j+1]=-127;
 for(let c=0;c<4;c++)col[4*j+c]=m.C[c*n+i];for(let c=0;c<3;c++)lit[4*j+c]=m.L[c*n+i];lit[4*j+3]=k==='h'?0:255;lon[j]=2*m.A[i];if(i%4000===3999)yield;}o+=n;yield;}
 const shared=new THREE.BufferGeometry();for(const[k,a,s,u]of[['position',pos,3,false],['normal',nor,4,true],['aCol',col,4,true],['aLight',lit,4,true],['aMove',mov,4,true],['aLong',lon,1,false]])shared.setAttribute(k,new THREE.BufferAttribute(a,s,u));
 const net=function*(parts){const I=new Uint16Array(parts.reduce((s,[k,a,b])=>s+b-a,0)),g=new THREE.BufferGeometry();let i=0;for(const[k,a,b]of parts){const F=R[k].I,o=at[k];for(let e=a;e<b;e++){I[i++]=F[e]+o;if(i%24000===0)yield;}}for(const k in shared.attributes)g.setAttribute(k,shared.attributes[k]);g.setIndex(new THREE.BufferAttribute(I,1));yield;return g;},len=k=>R[k].I.length;
 const g=yield*net([['w',0,R.w.mine],['s',0,len('s')],['c',0,len('c')],['p',0,len('p')]]),gs=yield*net([['w',R.w.mine,len('w')]]),gf=yield*net([['f',0,len('f')],['h',0,len('h')]]),patch=R.w.mine+len('s')+len('c'),sinks=len('f');yield;
 const go=yield*net([['w',0,0]]);{const L={w:R.w.F,f:R.f.F,p:R.p.F,s:R.s.F,c:R.c.I},I=new Uint16Array(Object.values(L).reduce((s,a)=>s+a.length,0));let i=0;for(const k in L){const F=L[k];for(let e=0;e<F.length;e+=3){I[i++]=F[e]+at[k];I[i++]=F[e+2]+at[k];I[i++]=F[e+1]+at[k];if(i%24000===0)yield;}}go.setIndex(new THREE.BufferAttribute(I,1));}NOSEHEAD.nets=null;yield;
 const own=Object.assign({uFarC:v1(tex('cfar',true,4)),uFarN:v1(tex('nfar',true,2)),uNearC:v1(tex('cnear',true,4)),uNearN:v1(tex('nnear',true,2)),uMuch:v1(new THREE.Vector4(0,1,1,0)),uFlat:v1(flat),uLawn:v1(lawn),uPale:pale,uDark:deep,uFar:v1(20),uTopT:NOSELAWN.TOPT,uLamp:v1(new THREE.Vector4(.055,0,1,0)),uMove:v1(new THREE.Vector2()),uFrom:v1(new THREE.Vector3()),uK:v1(new THREE.Vector2(1,0)),uOver:v1(new THREE.Vector4(AX[2],0,AZ[2],0)),uDay:v1(new THREE.Vector4(...[AX,null,AZ].map(a=>(a?1e4*((-7.3-S[0])*a[0]+(-.4-S[2])*a[2]):1e4*(.6-S[1]))),0))},U),head={head:NOSELAWN.LEVEL+NOSELAWN.HILL+NOSELAWN.SWELL,fhead:NOSEPLATES.AIR},mat=FX.shader(set,'lining',NOSEPLATES.LV,NOSEPLATES.LF,head,own);const edge=FX.shader(set,'lining',NOSEPLATES.LV,NOSEPLATES.LF,head,Object.assign({},own,{uK:v1(new THREE.Vector2(1,0))})),skin=hang(g,mat,'lining',-2),seam=hang(gs,edge,'lining seam',4),front=hang(gf,mat,'lining front',-2),half=FX.shader(set,'lining',NOSEPLATES.LV,NOSEPLATES.LF,head,Object.assign({},own,{uK:v1(new THREE.Vector2(1,0)),uOver:v1(new THREE.Vector4(AX[2],0,AZ[2],10532)),uMove:v1(new THREE.Vector2())})),other=hang(go,half,'lining other half',-1.5);yield;
 const gw=new THREE.BufferGeometry(),wm=FX.shader(set,'lining',NOSEPLATES.LV,NOSEPLATES.LF,head,Object.assign({},own,{uLawn:v1(new THREE.Vector3(0,1000,0)),uMuch:v1(new THREE.Vector4(0,0,0,0)),uFlat:v1(new THREE.Vector2(0,40)),uK:v1(new THREE.Vector2(1,0))}));gw.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),3));gw.setAttribute('normal',new THREE.BufferAttribute(new Int8Array([0,0,127,0,0,0,127,0,0,0,127,0,0,0,127,0]),4,true));gw.setAttribute('aCol',new THREE.BufferAttribute(new Uint8Array(16).fill(90),4,true));gw.setAttribute('aLight',new THREE.BufferAttribute(new Uint8Array(16).fill(90),4,true));gw.setAttribute('aMove',new THREE.BufferAttribute(new Int8Array(16),4,true));gw.setAttribute('aLong',new THREE.BufferAttribute(new Float32Array(4),1));gw.setIndex([0,1,2,1,3,2]);const dome=new THREE.SphereGeometry(1,28,14);{const n=dome.attributes.position.count,fill=(k,A,s,v,u)=>dome.setAttribute(k,new THREE.BufferAttribute(new A(s*n).fill(v),s,u));fill('normal',Int8Array,4,64,true);fill('aCol',Uint8Array,4,90,true);fill('aLight',Uint8Array,4,90,true);fill('aMove',Int8Array,4,0,true);fill('aLong',Float32Array,1,9999,false);}const over=m=>{m.side=THREE.DoubleSide;m.transparent=true;m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;};over(wm);const wall=hang(dome,wm,'wall',6);yield;
 const dm=FX.shader(set,'lining',NOSEPLATES.LV,NOSEPLATES.LF,head,Object.assign({},own,{uLawn:v1(new THREE.Vector3(0,1000,0)),uMuch:v1(new THREE.Vector4(0,0,0,1)),uFlat:v1(new THREE.Vector2(0,40)),uK:v1(new THREE.Vector2(1,0)),uHaze:v1(new THREE.Vector4(.046,.0135,.0115,-99)),uAir:v1(new THREE.Vector3(0,.02,0)),uFar:v1(0)}));over(dm);dm.depthWrite=false;const dusk=hang(gw,dm,'dusk',5);dusk.scale.set(11,2.8,1);dusk.position.set(0,2.9,-5);
 const first=[skin,seam,front].map(e=>{const m=e.material.clone();m.uniforms=e.material.uniforms;m.colorWrite=false;const q=hang(e.geometry,m,e.name.slice(7)+' depth',3.9);q.userData.of=e;return q;});
 const m4=new THREE.Matrix4();
 return{all,first,skin,seam,front,edge,other,half,dusk,patch,sinks,wall,U,own,bowl,C,N,sink:0,low:0,update(unit,glint,back,inward){
 low.value=this.low;crowd.value=inward?0:1-sm(.32,.60,unit);const W=WAY[inward?1:0];let k=0;while(k+1<W.length&&P[W[k+1]].w>unit*1.15)k++;if(P[0].w<unit*1.15)k=-1;
 const top=k<0?0:W[k],mix=k<0?1:sm(1.15,1.75,P[top].w/unit);for(const e of all)e.visible=false;let base=1e-4;
 const show=(i,m,more,hole,kid)=>{const e=all[i],u=e.material.uniforms;e.visible=true;e.renderOrder=e.userData.turn+(bowl.value>.5?5:0);u.uMix.value.set(m,glint);{const f=1-sm(420,690,unit);u.uFill.value.set(i===1||i===2?f:0,i===2||i===3?f:0);}const fibres=i=>(i>=0&&i<2?(i? .5:.9)*sm(1.3,3,P[i].w/2.56/unit):0);u.uGrit.value.x=fibres(i);u.uGritUp.value.x=i?fibres(e.userData.up):0;const grains=i=>(i>4? .5*sm(.0035,.011,P[i].w/1024/unit):0);u.uSapK.value.set(grains(i),i?grains(e.userData.up):0);u.uHi.value.z=back+base;u.uKid.value.set(kid?kid.x:0,kid?kid.y-.3*this.sink:0,kid?kid.w/2:1,1e-4*more);u.uHi.value.x=P[i].lo-this.sink;u.uAt.value.y=P[i].y-.3*this.sink;e.geometry.setIndex(e.userData.lists[(hole?2:0)+((more>(i===1?2:1)||P[i].w>(i===1?26:i>6&&more>0&&!inward?2.5:9)*unit||P[i].hi<=P[i].lo||crowd.value>=1||(i===6&&this.low>=1))&&i>0&&(i<LAST||unit<.45)?1:0)]);};
 if(k>=0){let j0=k;while(j0>Math.max(0,k-4)&&P[W[j0]].w<(unit<5?64:32)*unit)j0--;base=W[j0]?0:1e-4;for(let j=j0;j<=k;j++)show(W[j],j===k?mix:1,k-j,j<k&&!(inward&&W[j]===6),j<k?P[W[j+1]]:null);}else show(0,1,0,false);
 L.g.updateMatrixWorld(true);m4.copy(set.group.matrixWorld).invert().multiply(L.g.matrixWorld);U.uTurn.value.setFromMatrix4(m4);{const t=U.uTurn.value.elements,s=Math.hypot(t[0],t[1],t[2])||1;for(let i=0;i<9;i++)t[i]/=s;}
 skin.visible=true;wall.scale.setScalar(27*unit);wall.position.set(0,.95*unit,2.63*unit);
 }};
 },
};
SETS.ns_cut=inSlices(function*(K){const g=SETS.ns_cut.bits(K);if(late())yield;let r=g.next();if(late())yield;yield*(function*(){while(!r.done){if(late())yield;r=g.next();}})();if(late())yield;return r.value;});
SETS.ns_cut.prep=()=>NOSECUT.FILE.prep()&&NOSEHEAD.FILE.prep();
SETS.ns_cut.bits=function*(K){
 const SLIDE=[2.26,2.38];
 const AWAY=lw=>60000*(1-Math.min(1,Math.max(0,(lw-1.85)/.095))**1.5);
 const{THREE}=K,set=(NOSECUT.AIRW.value=new K.THREE.Vector4(0,.02,0,3.6),K.newSet('ns_cut')),pale={value:0},deep={value:0},flat=new THREE.Vector2(0,40),lawn=new THREE.Vector3(0,1000,0),L=TRIP.level(set,SETS.ns_cut.world),F=NOSECUT.FILE.F,Q=yield*NOSEPLATES.make(K,set,L,F,flat,lawn,pale,deep),sm=PLATES.sm;
 const hairs=yield*NOSELAWN.make(set,L,F,flat,Q.U),shore=yield*NOSESHORE.make(set,L,F.arr('feet'),Q.U,[]),every=Q.all.concat(hairs.all,shore.all,Q.skin,Q.seam,Q.front,Q.other,...Q.first,Q.wall,Q.dusk);set.prime=[...every.map(e=>e.geometry),...Q.all.flatMap(e=>e.userData.lists.map(l=>{const g=new THREE.BufferGeometry();g.setAttribute('position',e.geometry.attributes.position);g.setIndex(l);g.boundingSphere=e.geometry.boundingSphere;return g;}))];
 return Object.assign(set,{all:Q.all,anchors:{origin:[0,0,0]},labels:[],params:{trip_at:0},mood:NOSECUT.MOOD,U:Q.U,place:(x,y,z,v)=>v.set(x,y,z).applyMatrix4(L.g.matrixWorld),
 update(S){
 if(!L.put(S))return;const unit=L.w*1e6,D=Q.own.uMuch.value;if(L.lw>-1.46){for(const e of every)e.visible=false;NOSESHORE.ON.value=0;return;}NOSEHEAD.along(L);
 const inward=S.ns_inward>0;if(inward&&unit<.72){for(const e of every)e.visible=false;NOSESHORE.ON.value=0;return;}Q.low=inward?sm(4.56,4.80,-L.lw):0;Q.sink=inward?0:.031*sm(6.12,6.42,-L.lw);shore.update(unit,!inward||L.lw>-5.3);
 Q.update(unit,(1-.6*sm(1000,1800,unit))*(.12+.88*sm(110,250,unit)),0,inward);D.set(1-sm(1500,2600,unit),(.25+.75*sm(250,900,unit)),.3+.7*sm(110,250,unit),0);
 const thick=.02+(.03*sm(4,12,unit)+.03*sm(35,90,unit))*(1-sm(170,700,unit));Q.U.uAir.value.set(1-sm(420,1100,unit),thick,0);
 NOSECUT.AIRW.value.set(Q.U.uAir.value.x,thick,Q.U.uAir.value.z,Q.U.uHaze.value.w);Q.own.uFar.value=Math.sqrt(11/thick);{const here=1-sm(7.6,7.9,-L.lw);Q.wall.visible=unit<4600&&here>.003;Q.wall.material.uniforms.uMuch.value.w=1-here;}{const o=inward?0:sm(5.95,6.25,-L.lw);Q.dusk.visible=o>.003;Q.dusk.material.uniforms.uMuch.value.w=1-o;
 const near=sm(6.98,7.24,-L.lw),far=FX.u.uAR.value>.5? .225:.64,u=Q.dusk.material.uniforms,h=u.uHaze.value,B=FX.u,up=sm(-.55,.65,.42),q=B.uPoolD.value,pool=2**((.06*q.x+.42*q.y-.905*q.z-1)*q.w),g=Math.max(.05,u.uGain.value.w);['x','y','z'].forEach((c,i)=>{const to=v=>(v.isColor?v.toArray()[i]:v.getComponent(i)),a=[.046,.0135,.0115][i],b=to(B.uLow.value)+(to(B.uTop.value)-to(B.uLow.value))*up+to(B.uPool.value)*pool;h[c]=a+(far*b/g-a)*near;});}
 deep.value=unit;pale.value=1-sm(130,460,unit);flat.set(1-sm(300,640,unit),3+37*sm(60,190,unit));{const[on,r]=hairs.update(unit);lawn.set(on,r,1-sm(240,560,unit));}
 {const lw=-L.lw,k=sm(1.46,1.60,lw),here=lw<SLIDE[1],cut=lw>SLIDE[0],on=k>.003&&unit>.9,blend=(m,b)=>{if(!b){m.blending=THREE.NoBlending;return;}m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;};
 Q.skin.visible=on;Q.seam.visible=on&&unit>150;Q.front.visible=on&&unit>150;Q.skin.geometry.setDrawRange(unit<150?Q.patch:0,Infinity);Q.front.geometry.setDrawRange(here?0:Q.sinks,cut?Infinity:Q.sinks);
 Q.own.uK.value.set(k,0);blend(Q.skin.material,k<1);Q.skin.renderOrder=Q.front.renderOrder=k<1?4:-2;const e=1-sm(2.02,2.16,lw);Q.edge.uniforms.uK.value.set(k,e);blend(Q.edge,k<1||e>0);Q.seam.renderOrder=k<1||e>0?4:-2;
 Q.own.uMove.value.set(15500*sm(...SLIDE,lw),AWAY(lw)>59000?1e7:AWAY(lw));{Q.other.visible=AWAY(lw)<59000&&lw<3.06;Q.half.uniforms.uOver.value.w=10532+AWAY(lw);const b=.9*AWAY(lw);Q.own.uFrom.value.set(b*NOSEHEAD.ALONG[0],0,b*NOSEHEAD.OUT[0]);}
 Q.own.uDay.value.w=1-sm(2.45,2.90,lw);Q.own.uLamp.value.set(.10,sm(2.40,2.98,lw),1-.55*sm(2.4,2.98,lw),sm(1.86,1.96,lw));for(const e of Q.first){const o=e.userData.of;e.visible=o.visible&&o.material.blending!==THREE.NoBlending&&o!==Q.seam&&k>=1;}
 if(!cut)for(const p of Q.all)p.visible=false;}
 }});
};
SETS.ns_cut.world={unit:1e-6,at:WORLD.SITE,lw:[-1.36,-1.44,-12,-12]};
SETS.head=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('head');if(late())yield;const f=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS.head.world);if(late())yield;const G=L.g;if(late())yield;f.fog(5,.09).gain(1,1.35,1.05,1);if(late())yield;
 const M=MODELS.meta('head');if(late())yield;const PIC=Object.keys(M.pics);if(late())yield;const v3=a=>new THREE.Vector3(...a);if(late())yield;const v4=a=>new THREE.Vector4(...a);if(late())yield;
 const fine={value:1};if(late())yield;
 const U={...GL.sets.shell.midline.uniforms,uCutN:NOSEHEAD.axis,uBack:NOSEHEAD.back,uBendT:NOSEHEAD.bendT,uBend:NOSEHEAD.bend,uPale:{value:M.pale.map(v3)},uDark:{value:M.dark.map(v3)},uPicB:{value:PIC.map(k=>v4(M.pics[k]))},uFine:fine};if(late())yield;
 yield*inTurn(PIC,function*(k,i){U['uPic'+i]={value:MODELS.tex('head',k)};U['uPic'+i].value.anisotropy=2;});
 const HEAD=`
#ifdef attribute
attribute vec4 aKind;
uniform highp sampler2D uBendT; uniform highp float uBack, uBend;
#endif
varying highp float vNeck; flat varying vec4 vK; varying vec3 vCm;
`;if(late())yield;const FHEAD=`
uniform vec3 uPale[${M.pale.length}], uDark[${M.pale.length}]; uniform vec4 uPicB[3]; uniform sampler2D uPic0, uPic1, uPic2; uniform vec3 uCutN; uniform float uFine; ${GL.sets.shell.midline.head}
float hIn(vec2 u, vec2 size, float a, float b) { vec2 e = min(u, 1.0 - u) * size; return smoothstep(a, b, min(e.x, e.y)); }
`;if(late())yield;const BODY=`
${NOSEHEAD.HEAD}
{ vec2 u0 = (vCm.xy - uPicB[0].xy) / uPicB[0].zw, u1 = (vCm.xy - uPicB[1].xy) / uPicB[1].zw, u2 = (vCm.xy - uPicB[2].xy) / uPicB[2].zw;
float soft = 2.2 * (1.0 - uFine); vec3 s = mix(vec3(0.5), texture2D(uPic0, u0, soft).rgb, hIn(u0, uPicB[0].zw, 0.0, 1.5));
s = mix(s, texture2D(uPic1, u1, soft).rgb, hIn(u1, uPicB[1].zw, 0.05, 0.9)); s = mix(s, texture2D(uPic2, u2, soft).rgb, hIn(u2, uPicB[2].zw, 0.03, 0.40));
s = mix(vec3(0.5), s, smoothstep(0.10, 0.42, abs(dot(m.n, uCutN)))); s = s * 2.0 - 1.0; { float w9 = 1.0 - smoothstep(0.10, 0.42, abs(dot(m.n, uCutN))); if (w9 > 0.0) { vec2 b9 = vec2(vCm.x + 0.8 * vCm.y, vCm.z); s.r += w9 * 0.9 * (0.6 * texture(uGrain, vec3(b9 * 0.23, 3.0)).z + 0.4 * texture(uGrain, vec3(b9.yx * 0.71 + 0.3, 3.0)).z - 0.5); } }
if (uFine < 1.0) { vec2 b = vec2(vCm.x, vCm.y + 0.42 * vCm.x * vCm.x); float red = smoothstep(1.5, 2.6, m.col.r / max(m.col.g, 0.01)), f = 0.62 * texture(uGrain, vec3(b.x * 0.35, b.y * 0.9, 1.0)).z + 0.38 * texture(uGrain, vec3(b.x * 1.1 + 0.3, b.y * 3.1, 1.0)).z; s.r += (1.0 - uFine) * red * smoothstep(0.03, 0.01, abs(vCm.z)) * smoothstep(0.80, 0.95, m.n.z) * (f - 0.5) * 0.85; }
int k = int(vK.x + 0.5); bool hair = k == HAIR; if (hair) s = vec3(0.0);
if (k == 6) s = vec3(min(s.r, 0.0) * 1.25 + max(s.r, 0.0) * 0.25, s.gb * 1.8); m.col *= k == 12 ? vec3(1.30, 1.38, 1.34) : k == 13 || k == 14 ? vec3(0.74, 0.66, 0.68) : k == 15 ? vec3(1.12, 1.16, 1.10) : k == 22 ? vec3(0.70, 0.60, 0.62) : k == 3 || k == 4 ? vec3(1.06) : k == 6 ? vec3(1.10, 0.98, 0.96) : vec3(1.0); if (k > 22 && k < 27) m.col *= mix(vec3(0.30, 0.17, 0.17), vec3(1.16, 1.10, 1.10), smoothstep(0.10, 0.72, m.open)); m.col *= s.r > 0.0 ? mix(vec3(1.0), uPale[k], s.r) : mix(vec3(1.0), uDark[k], -s.r);
${GL.sets.shell.midline.body("vCm.xy")} vec3 g = (vec3(uCutN.z, 0.0, -uCutN.x) * s.g + vec3(0.0, 1.0, 0.0) * s.b) * RELIEF; m.n = normalize(m.n - (g - dot(g, m.n) * m.n)); m.coat *= vK.y * (0.45 / 255.0); m.rough += 0.10; m.rough = clamp(m.rough * (1.0 - 0.18 * s.r), 0.08, 1.0);
if (k == PALATE) {
float d = -vCm.y * 1.0e4, near = (1.0 - smoothstep(0.9, 2.1, abs(vCm.x))) * (1.0 - smoothstep(0.22, 0.45, -vCm.y)) * (1.0 - uFine);
vec3 lay = mix(vec3(0.80, 0.47, 0.37), vec3(0.42, 0.12, 0.10), smoothstep(900.0, 1150.0, d));
lay = mix(vec3(0.86, 0.55, 0.42), lay, smoothstep(26.0, 110.0, d)); m.col = mix(m.col, lay * (0.86 + 0.28 * (s.r * 0.5 + 0.5)), near * step(0.0, d));
m.open = mix(m.open, 0.92, near * 0.9); m.sun = mix(m.sun, 0.45, near * 0.9);
} }
`.replace('HAIR',M.hair).replace('PALATE',M.palate);if(late())yield;
 const INTO=' { float fc = max(dot(m.n, V), 0.0); m.open = max(m.open, 0.46 + 0.42 * fc); m.sun = max(m.sun, 0.34 * fc * fc); m.emi += m.col * 0.09; float look = 0.35 * smoothstep(0.30, 0.92, fc); m.coat *= smoothstep(0.32, 0.85, fc); m.rough = mix(max(m.rough, 0.95), m.rough, look); }';if(late())yield;
 const open={value:new THREE.Vector4(0,0,0,0)};if(late())yield;const NOSE=[0,0,0];if(late())yield;
 const skin=(g,o)=>{
 const m=new THREE.Mesh(g,FX.solid(set,Object.assign({geo:g,coat:.34,rough:.42,wrap:.26,head:HEAD,fhead:FHEAD,last:'vK = aKind; vCm = position * uBox1 + uBox0; '+NOSEHEAD.BENT,uniforms:U,gone:open,
 body:BODY.replace('RELIEF','0.42')+INTO,grain:{tile:3,scale:14,bump:.22,col:.06,rough:.14}},o)));
 m.frustumCulled=false;G.add(m);return m;
 };if(late())yield;
 const face=skin(MODELS.geo('head','plate'));if(late())yield;face.material.polygonOffsetFactor=1;if(late())yield;face.material.polygonOffsetUnits=24;if(late())yield;
 yield;if(late())yield;const whole=skin(MODELS.geo('head','wall',0));if(late())yield;const light=skin((yield,MODELS.geo('head','wall',1)));if(late())yield;const tail=NOSEHEAD.tail=skin((yield,yield*NOSEHEAD.tails(MODELS.geo('head','wall',0),(yield,MODELS.geo('head','wall',1)))));if(late())yield;yield;if(late())yield;
 yield;if(late())yield;
 const PTS=M.pts;if(late())yield;const BOX=M.box;if(late())yield;const un=(a,i)=>BOX[i%3]+a[i]/65535*BOX[3+i%3];if(late())yield;
 const raw=MODELS.arr('head','air_path');if(late())yield;const NS=raw.length/(PTS*3);if(late())yield;const PATH=new Float32Array(raw.length);if(late())yield;
 yield*(function*(){for(let i=0;i<raw.length;i++){if(late())yield;PATH[i]=un(raw,i);}})();if(late())yield;const BENDS=[NOSEHEAD.bent(PATH,0),NOSEHEAD.bent(PATH,1)];if(late())yield;
 const cr=MODELS.arr('head','air_catch');if(late())yield;const WHEN=MODELS.arr('head','air_when');if(late())yield;const NC=WHEN.length;if(late())yield;const CAT=new Float32Array(cr.length);if(late())yield;
 yield*(function*(){for(let i=0;i<cr.length;i++){if(late())yield;CAT[i]=un(cr,i);}})();if(late())yield;
 yield;if(late())yield;const N=2300;if(late())yield;const carry=INF_DATA.colours.carry;if(late())yield;const cb=[parseInt(carry.slice(1,3),16),parseInt(carry.slice(3,5),16),parseInt(carry.slice(5,7),16)];if(late())yield;
 const drops=FX.beads(set,N+2*NC,{minPx:.9,rough:.20,coat:.7,glow:1.3});if(late())yield;L.g.add(drops);if(late())yield;
 yield;if(late())yield;const WHO=new Uint16Array(N);if(late())yield;const PH=new Float32Array(N);if(late())yield;const RAD=new Float32Array(N);if(late())yield;const SPD=new Float32Array(N);if(late())yield;
 {let q=12345;if(late())yield;const rnd=()=>((q=Math.imul(q,48271)%2147483647)&0xffff)/65536;if(late())yield;
 yield*(function*(){for(let i=0;i<N;i++){if(late())yield;WHO[i]=Math.floor(rnd()*NS);PH[i]=rnd();RAD[i]=.008+.013*Math.pow(rnd(),2.2);SPD[i]=.42+.16*rnd();}})();}if(late())yield;
 const veil=[];if(late())yield;yield*(function*(){for(let s0=0;s0<NS;s0+=Math.max(1,Math.round(NS/34))){if(late())yield;
 const pts=[];for(let k=0;k<PTS;k++){if(late8())yield;pts.push([0,1,2].map(c=>{const q=(s0*PTS+k)*3+c;return PATH[q]+.5*(BENDS[0][q]+BENDS[1][q]);}));}
 veil.push({pts,w:[.003,.007],col:'#cdbab4'});
 }})();if(late())yield;
 const mist={value:0};if(late())yield;const air=(yield*FX.threads.bits(set,veil,{light:.05,minPx:.6,part:mist}));if(late())yield;L.g.add(air);if(late())yield;
 const at=new THREE.Vector3();if(late())yield;
 return Object.assign(set,{params:{head_open:1,head_air:0,head_catch:0,trip_at:0},mood:{top:'#2c1a1a',low:'#140b0c',pool:'#5a3230',size:.8,up:.1},
 update(S,t){
 if(!L.put(S))return;NOSEHEAD.turn(L,S.head_who);f.fog(5,0);
 const o=Math.max(0,Math.min(1,S.head_open));
 G.updateMatrix();at.set(NOSE[0],NOSE[1],NOSE[2]).applyMatrix4(G.matrix);
 open.value.set(at.x,at.y,at.z,NOSEHEAD.wide(L.lw)*L.k);
 G.visible=o>.002;
 whole.visible=L.lw<-1.60;light.visible=!whole.visible;
 fine.value=1;face.visible=L.lw>-2.06;face.material.polygonOffset=fine.value<1;
 const a=Math.max(0,Math.min(1,S.head_air)),c=Math.max(0,Math.min(1,S.head_catch)),P=drops.at.iPos,C=drops.at.iCol;
 mist.value=.30*a*L.win(9,9,-1.08,-1.22);air.visible=mist.value>.01;
 const few=L.win(9,9,-1.04,-1.2);if(few<=0){drops.visible=false;return;}
 const front=a*1.22,soft=.06;
 const BP=BENDS[NOSEHEAD.who],bk=NOSEHEAD.bend.value;
 for(let i=0;i<N;i++){
 const u=(PH[i]+t*SPD[i])%1,j=4*i,on=Math.max(0,Math.min(1,(front-u)/soft));
 const k=u*(PTS-1),k0=k|0,e=k-k0,b=(WHO[i]*PTS+k0)*3,b2=b+(k0<PTS-1?3:0);
 P[j]=PATH[b]+(PATH[b2]-PATH[b])*e+bk*BP[b];P[j+1]=PATH[b+1]+(PATH[b2+1]-PATH[b+1])*e+bk*BP[b+1];
 P[j+2]=PATH[b+2]+(PATH[b2+2]-PATH[b+2])*e+bk*BP[b+2];P[j+3]=BP.over[b/3]>.2?RAD[i]*on*few:0;
 C[j]=cb[0];C[j+1]=cb[1];C[j+2]=cb[2];C[j+3]=40+60*on;
 }
 const siteR=Math.max(.003,.020*Math.pow(L.w/.055,.62));
 for(let i=0;i<NC;i++){
 const on=Math.max(0,Math.min(1,(c-WHEN[i]/255)*9)),site=i===NC-1,j=4*(N+2*i),j2=j+4,b=3*i;
 const r=(site?siteR:.009+.007*((i*37)%7)/7)*on;
 P[j]=CAT[b];P[j+1]=CAT[b+1];P[j+2]=CAT[b+2];P[j+3]=r;
 C[j]=cb[0];C[j+1]=cb[1];C[j+2]=cb[2];C[j+3]=110;
 P[j2]=CAT[b];P[j2+1]=CAT[b+1];P[j2+2]=CAT[b+2]-.003;P[j2+3]=r*1.55;
 C[j2]=226;C[j2+1]=158;C[j2+2]=150;C[j2+3]=8;
 }
 drops.visible=a>.002||c>.002;drops.sent();
 },anchors:{origin:[0,0,0]},labels:[],cam:{default:[0,0,3.6,0,0,0]}});
});
SETS.head.prep=()=>NOSEHEAD.FILE.prep()&&MODELS.prep('head');NOSEHEAD.own=bitsOf(SETS.head);SETS.head.bits=NOSEHEAD.bits;
SETS.head.world={unit:.01,at:[0.2500,1.5230,0],lw:[-.45,-.7,-3.2,-3.7]};
yield;const BELT=(()=>{
 const V=[[MARK.slime-8,8],[MARK.slime-.4,.022],[MARK.free+.4,.022],[MARK.free+2.6,1.7],[MARK.free+9,1.7],[MARK.free+20,8]],N=V.length,part=(i,u)=>(V[i+1][0]-V[i][0])*(V[i][1]*u+(V[i+1][1]-V[i][1])*(u*u*u-u*u*u*u/2));
 const S=[0];for(let i=0;i+1<N;i++)S.push(S[i]+part(i,1));
 const from0=t=>{if(t<=V[0][0])return(t-V[0][0])*V[0][1];for(let i=0;i+1<N;i++)if(t<V[i+1][0])return S[i]+part(i,(t-V[i][0])/(V[i+1][0]-V[i][0]));return S[N-1]+(t-V[N-1][0])*V[N-1][1];},zero=from0(MARK.free);
 const MOOD={top:'#80684a',low:'#3f2925',pool:'#cfb083',size:1.2,up:.5},sm=x=>(x<=0?0:x>=1?1:x*x*(3-2*x));
 return{MOOD,at:t=>from0(t)-zero,in:(t,lw)=>(t<MARK.slime-6||t>MARK.land?0:sm((-5.7-lw)/.7)*(1-sm((t-MARK.free-.4)/1.6)))};
})();
yield;const HIGH=new Set();
SETS.carpet=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('carpet');if(late())yield;const f=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS.carpet.world);if(late())yield;const G=L.g;if(late())yield;const M=MODELS;if(late())yield;const meta=M.meta('carpet');if(late())yield;const v1=x=>({value:x});if(late())yield;const lin=FX.lin;if(late())yield;
 f.fog(4.2,.13);if(late())yield;f.gain(1.22,.82,1.25);if(late())yield;
 const tex=(n,o)=>M.tex('carpet',n,Object.assign({repeat:true},o));if(late())yield;
 const NP=96;if(late())yield;const NS=17;if(late())yield;const tab=new Float32Array(NP*NS*4);if(late())yield;const S01=x=>(x<=0?0:x>=1?1:x*x*(3-2*x));if(late())yield;
 yield*(function*(){for(let i=0;i<NP;i++){if(late())yield;
 const ph=i/NP;let x=0,y=0,z=0;const sub=8;
 for(let j=0;j<NS;j++){if(late8())yield;
 const o=4*(j*NP+i);tab[o]=x;tab[o+1]=y;tab[o+2]=z;tab[o+3]=1;
 for(let k=0;k<sub;k++){if(late8())yield;
 const s=(j+(k+.5)/sub)/(NS-1),ds=1/(sub*(NS-1));let th,side=0;
 if(ph<.30){const u=S01(ph/.30);th=-.60+1.42*u-.34*Math.sin(Math.PI*u)*s;}
 else{const v=(ph-.30)/.70,sf=-.24+1.62*v,q=S01((sf-s)/.52+.5);th=.82-1.42*q+.62*Math.sin(Math.PI*Math.min(1,v*1.15))*s*(1-q);side=-.62*Math.sin(Math.PI*v)*s;}
 x+=Math.sin(th)*Math.cos(side)*ds;y+=Math.cos(th)*Math.cos(side)*ds;z+=Math.sin(side)*ds;
 }
 }
 }})();if(late())yield;
 {const a=tab.slice();if(late())yield;const g=[.06,.24,.4,.24,.06];if(late())yield;yield*(function*(){for(let j=0;j<NS;j++){if(late())yield;for(let i=0;i<NP;i++){if(late8())yield;for(let c=0;c<3;c++){if(late8())yield;let s=0;for(let k=-2;k<=2;k++){if(late8())yield;s+=g[k+2]*a[4*(j*NP+(i+k+NP)%NP)+c];}tab[4*(j*NP+i)+c]=s;}}}})();}if(late())yield;
 const beatT=new THREE.DataTexture(Uint16Array.from(tab,THREE.DataUtils.toHalfFloat),NP,NS,THREE.RGBAFormat,THREE.HalfFloatType);if(late())yield;beatT.wrapS=THREE.RepeatWrapping;if(late())yield;beatT.minFilter=beatT.magFilter=THREE.LinearFilter;if(late())yield;beatT.needsUpdate=true;if(late())yield;NOSELAWN.BEAT.value=beatT;if(late())yield;
 const vec=c=>new THREE.Vector3(...lin(c));if(late())yield;const COL=INF_DATA.colours;if(late())yield;
 const U={uShore:NOSESHORE.ON,uTopT:NOSELAWN.TOPT,uAirT:NOSECUT.AIRT,uTurn:NOSECUT.TURN,uAirW:NOSECUT.AIRW,uW:v1(100),uBeat:v1(1),uCalm:v1(0),uRing:v1(new THREE.Vector4(0,0,0,0)),uCarry:v1(vec(COL.carry)),uShut:v1(vec(COL.shut)),uBeatT:v1(beatT),uCells:v1(tex('cells')),uTeal:v1(0),uGo:v1(0),uReach:v1(1e4),uRim:v1(1e4),uCut:v1(0),uOver:v1(0)};if(late())yield;
 const LAWN=`
uniform highp float uShore, uW, uBeat, uCalm, uTeal, uGo, uReach, uCut, uOver; uniform highp vec4 uRing; uniform vec3 uCarry, uShut; uniform sampler2D uBeatT, uCells; const vec3 BEHIND = vec3(-0.25, 0.42, -0.873);

${NOSELAWN.HILL}${NOSELAWN.AIRY}vec2 swell(vec2 p) {
float a = 0.55 * sin(p.x * 0.0231 + 1.7 * sin(p.y * 0.0173) + 0.6) + 0.35 * sin(p.y * 0.031 + 1.3 * sin(p.x * 0.0137 + 2.0)) + 0.14 * sin(p.x * 0.083 + p.y * 0.057);
float g = 0.5 + 0.5 * sin(p.x * 0.019 - uT * 0.31 + 1.4 * sin(p.y * 0.023 + uT * 0.12));
return vec2(uT * 1.15 + dot(p, vec2(0.0222, 0.0099)) + 0.42 * a + ${NOSELAWN_PATCH}, uBeat * mix(0.66, 1.0, g) * mix(1.0, 0.10 + 0.42 * smoothstep(3.0, 16.0, length(p)), uCalm));
}

float lot(vec2 c, float k) { return sin(c.x * 1.31 + k + 1.7 * sin(c.y * 0.93 + k)) * sin(c.y * 1.57 + 2.0 * k + 1.3 * sin(c.x * 1.13)); }

vec4 fate(vec2 c) {
if (uRing.x + uRing.y < 0.5) return vec4(0.0);
float d = length(c - vec2(1.0, -3.0)), h1 = lot(c, 0.0), h2 = lot(c, 2.4), grow = min(1.0, uRing.x * 0.03);
float j = (11.0 * sin(c.x * 0.047 + 0.8 * sin(c.y * 0.031) + 0.4) * sin(c.y * 0.041 - c.x * 0.017 + 1.3) + 5.0 * sin(c.x * 0.13 + c.y * 0.09) + 11.0 * h1) * grow;
float b = uRing.x - d + j, on = step(0.5, uRing.x) * max(smoothstep(0.0, 4.0, b), smoothstep(-44.0, -38.0, b) * smoothstep(0.86, 0.90, h2) * smoothstep(30.0, 60.0, uRing.x) * step(uRing.y, 0.5)), a = uRing.y - d + 7.0 * h2;
return vec4(on * (1.0 - 0.94 * smoothstep(30.0, 66.0, b + 9.0 * h2)), on * smoothstep(34.0, 74.0, b + 9.0 * h2), (1.0 - on) * smoothstep(0.0, 10.0, a) * uRing.z * exp2(-max(-b - 26.0, 0.0) * 0.017) * smoothstep(-330.0, -200.0, b), exp2(-(a - 9.0) * (a - 9.0) * 0.0075) * uRing.w * (1.0 - on));
}
vec4 cellAt(vec2 p) { return texture2D(uCells, vec2(p.x, -p.y) / ${meta.P.toFixed(1)}); }
`;if(late())yield;
 const parts={};if(late())yield;const put=(name,m,order)=>{m.frustumCulled=false;m.renderOrder=order||0;m.name=name;G.add(m);parts[name]=m;return m;};if(late())yield;
 function strip(rows){
 const P=[],I=[];for(const[s,w]of rows)for(const x of[-1,1])P.push(x,s,w);
 for(let i=0;i+1<rows.length;i++){const a=2*i;I.push(a,a+1,a+2,a+1,a+3,a+2);}
 return[P,I];
 }
 const HAIR=LAWN+NOSELAWN.POSE+`
#ifdef attribute
attribute vec4 iRoot, iHair; uniform vec4 uLod; uniform float uThick, uRim, uDeepT;
#endif
uniform float uTuft; uniform highp sampler2DArray uGrain; float some(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
#ifdef FX_FLAT
#define FUZZ 1.0
#else
#define FUZZ mix(1.0, 1.10, smoothstep(2.4, 1.2, uW) * step(uTuft, 1.5))
#endif
varying vec3 vSide; varying vec4 vHair; varying vec4 vFate; varying vec2 vRootZ;`;if(late())yield;
 const uFat={};if(late())yield;const hairMat={};if(late())yield;const ROOT={};if(late())yield;
 const roots=inSlices(function*(k){
 if(ROOT[k])return ROOT[k];if(late())yield;const a=M.arr('carpet',k);if(late())yield;const b=M.arr('carpet',k+'B');if(late())yield;const far=i=>Math.hypot(a[4*i],a[4*i+1]);if(late())yield;const id=[];if(late())yield;for(let i=0;i<a.length/4;i++){if(late())yield;if(k!=='near'||Math.hypot(a[4*i]/1.05,(a[4*i+1]+.1)/1.35)>1)id.push(i);}if(late())yield;
 if(k==='full'||k==='mid'){const o=new Float64Array(id.length);if(late())yield;for(let i=0;i<o.length;i++){if(late())yield;o[i]=Math.floor(1024*far(id[i]))*1048576+id[i];}if(late())yield;o.sort();if(late())yield;for(let i=0;i<o.length;i++){if(late())yield;id[i]=o[i]%1048576;}}if(late())yield;const A=new Float32Array(4*id.length);if(late())yield;const B=new Uint8Array(4*id.length);if(late())yield;yield*inTurn(id,function*(i,j){for(let c=0;c<4;c++){if(late8())yield;A[4*j+c]=a[4*i+c];B[4*j+c]=b[4*i+c];}});return(ROOT[k]=[A,B]);
 });
 const KEEP={near:.62,stubs:.5,full:1};if(late())yield;
 const front=inSlices(function*(k,far){
 const[a,b]=(yield*roots.bits(k));if(late())yield;if(k==='full')return[a,b];if(late())yield;const n=a.length/4;if(late())yield;const m=far?n:Math.ceil(n*KEEP[k]);if(late())yield;const by=(i,j)=>a[4*j+1]-a[4*i+1];if(late())yield;const id=Array.from({length:n},(e,i)=>i);if(late())yield;const A=new Float32Array(4*n);if(late())yield;const B=new Uint8Array(4*n);if(late())yield;
 yield*inTurn(id.slice(0,m).sort(by).concat(id.slice(m).sort(by)),function*(i,j){for(let c=0;c<4;c++){if(late8())yield;A[4*j+c]=a[4*i+c];B[4*j+c]=b[4*i+c];}});return[A,B];
 });
 const DEEP=4.5;if(late())yield;let RIM=null;if(late())yield;
 const rim=inSlices(function*(k,d){
 const[a,b]=(yield*roots.bits(k));if(late())yield;const n=a.length/4;if(late())yield;const far=i=>Math.hypot(a[4*i],d*a[4*i+1]);if(late())yield;const id=new Float64Array(n);if(late())yield;for(let i=0;i<n;i++){if(late())yield;id[i]=Math.floor(1024*far(i))*1048576+i;}if(late())yield;id.sort();if(late())yield;for(let i=0;i<n;i++){if(late())yield;id[i]%=1048576;}if(late())yield;const A=new Float32Array(4*n);if(late())yield;const B=new Uint8Array(4*n);if(late())yield;RIM=new Float32Array(n);if(late())yield;
 yield*inTurn(id,function*(i,j){RIM[j]=far(i);for(let c=0;c<4;c++){if(late8())yield;A[4*j+c]=a[4*i+c];B[4*j+c]=b[4*i+c];}});return[A,B];
 });
 const hairs=inSlices(function*(name,rows,o){
 const as=o.as||name;if(late())yield;const[P,I]=strip(rows);if(late())yield;const[root,own]=o.flat?(yield*front.bits(as,o.far)):o.deep?(yield*rim.bits(as,o.deep)):(yield*roots.bits(as));if(late())yield;const n=root.length/4;if(late())yield;const g=new THREE.InstancedBufferGeometry();if(late())yield;const lod=uFat[name]=uFat[as]||v1(new THREE.Vector4(1,1,0,0));if(late())yield;
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(P.length).fill(.577),3));if(late())yield;g.setIndex(I);if(late())yield;
 g.setAttribute('iRoot',new THREE.InstancedBufferAttribute(root,4));if(late())yield;g.setAttribute('iHair',new THREE.InstancedBufferAttribute(own,4,true));if(late())yield;g.instanceCount=n;if(late())yield;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);if(late())yield;
 const m=FX.solid(set,{geo:g,rough:.52,wrap:.5,col:'#ffffff',head:HAIR,uniforms:Object.assign({uLod:lod,uThick:v1(o.thick||.125),uTuft:v1(o.tuft||1),uRim:U.uRim,uDeepT:v1(o.deep||0)},U),side:THREE.DoubleSide,soft:!o.flat,flat:o.flat,
 move:'vCol = vec4(1.0);',last:`
{ float len = iHair.y * 8.0, s = position.y, stub = step(len, 2.0); float z0 = iRoot.y; vec2 r0 = iRoot.xy + vec2(0.0, uCut), c = iRoot.zw + vec2(0.0, uCut); vec4 ft = fate(c);
vec2 sw = swell(mix(r0, c, 0.55)); float ph = sw.x + 0.17 * (iHair.z - 0.5) + 0.05 * (iHair.w - 0.5), k = sw.y * (1.0 - stub) * (1.0 - 0.75 * ft.y) * (1.0 - 0.8 * ft.z);
len *= (1.0 - 0.34 * ft.y * (0.5 + 0.5 * iHair.w)) * mix(tall(iHair.w, iHair.z), 1.0, stub);


vec2 lean = mix(1.0, 0.12, uCalm) * (0.16 * vec2(cos(iHair.z * 37.0), 0.7 * sin(iHair.z * 53.0)) + 0.10 * vec2(cos(iHair.w * 41.0), sin(iHair.w * 77.0))) + 0.075 * uCalm * vec2(sin(r0.x * 0.83 + 1.3 * sin(r0.y * 0.71)), sin(r0.y * 0.77 + 1.1 * sin(r0.x * 0.63 + 1.0))); float rd = length(r0); lean += normalize(r0 + vec2(0.0, -0.6)) * 0.24 * uGo * exp2(-rd * 0.45); lean.y -= 0.10 * exp2(z0 * 0.8); lean += (c - r0) * (0.055 * ft.z - 0.02);
vec3 rest = vec3(lean.x * s * (0.35 + 0.65 * s), s * (1.0 - 0.32 * dot(lean, lean) * s), lean.y * s * (0.35 + 0.65 * s)), rt = vec3(lean.x * (0.35 + 1.3 * s), 1.0, lean.y * (0.35 + 1.3 * s));
float v = (s * 16.0 + 0.5) / 17.0; vec3 b = textureLod(uBeatT, vec2(ph, v), 0.0).xyz, b2 = textureLod(uBeatT, vec2(ph, v + 0.03), 0.0).xyz, b1 = textureLod(uBeatT, vec2(ph, v - 0.03), 0.0).xyz;
highp vec2 own_ = r0; float pk = 0.85 * uCalm * (1.0 - stub); if (pk > 0.0) { rest = mix(rest, posed(own_, s, iHair.w, iHair.z), pk); rt = mix(rt, (posed(own_, min(s + 0.04, 1.0), iHair.w, iHair.z) - posed(own_, s - 0.04, iHair.w, iHair.z)) / (min(s + 0.04, 1.0) - s + 0.04), pk); } vec3 q = mix(rest, b + vec3(lean.x, 0.0, lean.y) * 0.45 * s, k), T = mix(rt, (b2 - b1) * 16.0, k);
{ float a0 = 0.95 * r0.x + 1.6 * sin(r0.y * 0.8 + 0.4 * r0.x) + 0.4 * iHair.w, b0 = 4.0 + 0.5 * iHair.w, sw0 = 0.028 * (1.0 - stub) * (0.8 + 0.3 * iHair.w), c0 = 0.5 * r0.y + 0.9 * sin(r0.x * 0.45); vec2 d0 = vec2(cos(c0), sin(c0)); q.xz += d0 * sw0 * (sin(a0 + b0 * s) - sin(a0)); T.xz += d0 * sw0 * b0 * cos(a0 + b0 * s); }
q.z = min(q.z, 0.12 - z0 * 0.10); vec3 P3 = vec3(r0.x, -0.05, r0.y) + q * len; float up0 = P3.y; P3.y += hill(r0);
float show = smoothstep(0.0, 0.10, uLod.x - iHair.x) * mix(1.0, brow(r0).y, smoothstep(-9.0, -5.0, z0)) * (stub < 0.5 && z0 > -0.42 ? 1.0 - smoothstep(0.0, 0.6, uShore) : 1.0), inner = smoothstep(uLod.w * 1.24, uLod.w, abs(r0.x)) * smoothstep(-6.4, -5.0, z0); show *= mix(1.0, smoothstep(0.0, 0.12, uLod.z * 1.12 - iHair.w), uLod.w > 0.0 ? inner : 0.0);
show *= uDeepT > 0.0 ? smoothstep(uRim, uRim * 0.8, length(iRoot.xy * vec2(1.0, uDeepT))) : smoothstep(uReach, uReach * 0.8, length(iRoot.xy)); show *= 1.0 - smoothstep(0.35, 0.65, ft.y * 1.05 - 0.5 * iHair.w);
vP = (uSI * modelMatrix * vec4(P3, 1.0)).xyz; vec3 E = fxEye() - vP, Tw = mat3(uSI * modelMatrix) * T, sd = cross(E, Tw); sd /= max(length(sd), 1e-6);
float px = fxWide(fxClip(vP)), scale = length((uSI * modelMatrix)[0].xyz), wide = max(uThick * uLod.y * mix(1.0, 0.45, stub) * scale, 0.62 * px) * show * position.z; if (uTuft < 1.5) { float y0 = s * len, own0 = some(iHair.w * 255.0 + iHair.z * 53.0); wide *= (0.86 + 0.26 * own0) * (1.0 - 0.10 * s - mix(0.30, 0.12, stub) * smoothstep(0.80, 1.0, s)) * (1.0 + 0.85 * exp2(-y0 * mix(12.0, 22.0, stub))); }
vP += sd * (wide * position.x * FUZZ); vV = fxEye() - vP; vSide = sd; vN = normalize(cross(Tw, sd)); if (dot(vN, vV) < 0.0) vN = -vN;
${NOSELAWN.HAZE}
vHair = vec4(position.x * FUZZ, min(up0 / 6.2, 1.2), iHair.w, stub); vFate = ft; vRootZ = vec2(z0, s); on = show > 0.002 ? on : 0.0; }`,
 body:`
{ float a = clamp(vHair.x, -1.0, 1.0), h = vHair.y, own = vHair.z;
if (FUZZ > 1.001) { float g = texture(uGrain, vec3(sign(vHair.x) * 0.31 + own * 5.0, h * 6.2 * mix(1.1, 1.9, vHair.w) + own, 4.0)).z, over = abs(vHair.x) - 1.0; fxCov *= clamp((smoothstep(0.52, 0.80, g) * 0.10 - over) / max(fwidth(vHair.x), 1e-5) + 0.5, 0.0, 1.0); }
if (uTuft > 1.5) {
float u = (a * 0.5 + 0.5) * uTuft, id = min(floor(u), uTuft - 1.0), fw = max(fwidth(vHair.x) * uTuft, 1e-4), r1 = some(id + floor(vHair.z * 255.0) * 7.0), tip = 1.0 - 0.30 * r1, wd = mix(1.12, 0.74, vRootZ.y) * (1.0 - 0.32 * smoothstep(tip - 0.20, tip, vRootZ.y)), l = 2.0 * (u - id) - 1.0, plain = smoothstep(0.55, 1.4, fw), ft2 = max(fwidth(vRootZ.y), 1e-4);
fxCov *= mix(clamp((wd - abs(l)) / fw + 0.5, 0.0, 1.0), min(1.0, wd), plain) * clamp((tip - 0.026 * (1.0 - sqrt(max(1.0 - l * l / (wd * wd), 0.0))) - vRootZ.y) / ft2 + 0.5, 0.0, 1.0); a = clamp(l / wd, -1.0, 1.0) * (1.0 - plain) * 0.90; own = mix(some(id * 3.0 + r1), 0.5, plain); }
float front = exp2(min(vRootZ.x, 0.0) * 0.42); vec3 T = normalize(cross(vN, vSide)); m.n = normalize(normalize(vN) * sqrt(max(1.0 - a * a, 0.02)) + normalize(vSide) * a);
vec3 low = vec3(0.42, 0.090, 0.075), top = vec3(0.97, 0.605, 0.490); m.col = mix(mix(low, top * 0.62, smoothstep(70.0, 220.0, uW)), top, smoothstep(0.0, 1.0, h)) * (0.80 + 0.36 * own);
m.open = clamp(mix(0.06 + 0.34 * front, 1.0, h * h), 0.0, 1.0); m.sun = clamp(mix(0.01 + 0.34 * front, 1.0, smoothstep(0.30, 1.0, h)), 0.0, 1.0); { float wide = 0.7 * smoothstep(60.0, 190.0, uW); m.open = mix(m.open, 0.85, wide); m.sun = mix(m.sun, 0.80, wide); }
{ float y = h * 6.2 + 0.05 * sqrt(max(1.0 - a * a, 0.0)); fxCov *= clamp(y / max(fwidth(h) * 6.2, 1e-5) + 0.5, 0.0, 1.0); h = max(h, 0.0); }
if (uTuft < 1.5) fxCov *= clamp((1.0 - mix(0.017, 0.066, vHair.w) * (1.0 - sqrt(max(1.0 - a * a, 0.0))) - vRootZ.y) / max(fwidth(vRootZ.y), 1e-5) + 0.5, 0.0, 1.0);
m.col *= 1.0 - 0.20 * exp2(-a * a * 9.0) * smoothstep(20.0, 8.0, uW);

if (uW < 14.0) { float near = smoothstep(12.0, 2.0, uW), y = h * 6.2, back = exp2(min(vRootZ.x, 0.0) * 1.1); vec4 g = texture(uGrain, vec3(a * 0.075 + own * 7.0, y * 0.62 + own * 3.0, 4.0)), g2 = texture(uGrain, vec3(a * 0.03 + own * 5.0, y * 0.16, 3.0));
vec3 S0 = normalize(vSide); m.n = normalize(m.n - near * (S0 * ((g.x - 0.5) * 0.17 + (g2.x - 0.5) * 0.30) + T * ((g.y - 0.5) * 0.15 + (g2.y - 0.5) * 0.12)));
m.col = mix(m.col, mix(vec3(0.36, 0.085, 0.072), vec3(0.90, 0.420, 0.315), smoothstep(0.05, 0.95, back)) * (0.72 + 0.34 * own + 0.24 * (g2.z - 0.5)), near * 0.80 * (1.0 - smoothstep(0.25, 0.8, h))); float foot = 1.0 - 0.45 * exp2(-y * 5.0), skin = exp2(-max(y, 0.0) * mix(16.0, 24.0, vHair.w)); { vec4 g5 = texture(uGrain, vec3(a * 0.20 + own * 3.0, y * 1.9 + own, 4.0)); float bit = smoothstep(0.62, 0.86, g5.z) * smoothstep(3.0, 1.0, uW); m.n = normalize(m.n - near * 0.22 * (S0 * (g5.x - 0.5) + T * (g5.y - 0.5))); m.col *= 1.0 + near * (0.30 * (g.z - 0.5) + 0.20 * bit); }
m.open = mix(m.open, (0.16 + 0.70 * back) * foot, near * (1.0 - h)); m.sun = mix(m.sun, (0.08 + 0.66 * back) * foot, near * (1.0 - h)); m.emi += near * (1.0 - h) * vec3(0.95, 0.36, 0.24) * (0.06 + 0.55 * a * a * a * a) * (0.35 + 0.65 * back) * foot; m.col = mix(m.col, vec3(0.70, 0.35, 0.26) * 0.98, near * skin); m.open = mix(m.open, 0.72, near * skin); m.sun = mix(m.sun, 0.60, near * skin); m.n = normalize(mix(m.n, vec3(0.0, 1.0, 0.0), near * 0.75 * skin)); }
float rim = 1.0 - sqrt(max(1.0 - a * a, 0.0)); m.emi = m.col * vec3(1.0, 0.66, 0.56) * ((0.10 + 0.95 * rim) * h * h * m.open); { float th = dot(T, normalize(V + BEHIND)); m.emi += vec3(1.0, 0.80, 0.70) * (0.42 * pow(max(1.0 - th * th, 0.0), 26.0) * smoothstep(0.35, 1.0, h) * (1.0 - a * a)); }
m.col = mix(m.col, vec3(0.30, 0.15, 0.14), 0.62 * vFate.y); m.emi *= 1.0 - 0.7 * vFate.y;
m.col = mix(m.col, uCarry, 0.80 * vFate.x); m.emi += uCarry * (0.50 * vFate.x * (0.35 + 0.65 * h));
m.col = mix(m.col, uShut * 0.50 + 0.05, 0.34 * vFate.z); m.emi += uShut * ((0.04 * vFate.z + 0.34 * vFate.w) * h); ${NOSELAWN.FADE} }`});if(late())yield;
 hairMat[name]=m;if(late())yield;return put(name,new THREE.Mesh(g,(late()?(yield):0,m)),o.order||1);
 });
 const NEAR=[0,.012,.03,.07,.2,.33,.46,.58,.70,.80,.88,.94,1].map(s=>[s,1]);if(late())yield;const STUB=[0,.03,.08,.18,.45,.85,1].map(s=>[s,1]);if(late())yield;
 const FULL=[0,.22,.42,.62,.8,.9,1].map(s=>[s,1]);if(late())yield;(yield*hairs.bits('near',NEAR,{order:0}));if(late())yield;(yield*hairs.bits('full',FULL,{order:0}));if(late())yield;
 const domed=rows=>rows.map(([s,w])=>[s*.955,w]).concat([.35,.62,.82,.95,1].map(k=>[.955+.045*k,Math.max(.03,Math.sqrt(1-k*k))]));if(late())yield;
 (yield*hairs.bits('mid',[[0,.8],[.42,1],[.76,1],[1,1]],{thick:.92,tuft:6,order:1}));if(late())yield;(yield*hairs.bits('midC',[[0,.8],[.42,1],[.76,1],[1,1]],{thick:.92,tuft:6,order:1,as:'mid',deep:DEEP}));if(late())yield;(yield*hairs.bits('far',[[0,1],[.5,1],[1,1]],{thick:1.6,tuft:8,order:1}));if(late())yield;(yield*hairs.bits('stubs',STUB,{order:0}));if(late())yield;(yield*hairs.bits('nearF',domed(NEAR),{order:0,as:'near',flat:true}));if(late())yield;(yield*hairs.bits('stubsF',domed(STUB),{order:0,as:'stubs',flat:true}));if(late())yield;(yield*hairs.bits('fullF',domed(FULL),{order:0,as:'full',flat:true}));if(late())yield;
 const COARSE=[[0,1],[.34,1],[.62,1],[.82,1],[.955,1],[1,.35]];if(late())yield;yield*(function*(){for(const k of['near','full']){if(late())yield;(yield*hairs.bits(k+'C',COARSE,{order:0,as:k,flat:true,far:true}));}})();if(late())yield;
 (yield*hairs.bits('stubsC',[[0,1],[.5,1],[.94,.9],[1,.35]],{order:0,as:'stubs',flat:true,far:true}));if(late())yield;const ROWS=(yield*(function*(){const[a]=(yield*front.bits('stubs',true));if(late())yield;let i=0;if(late())yield;yield*(function*(){while(i<a.length/4&&a[4*i+1]>-5){if(late())yield;i++;}})();if(late())yield;return i;})());if(late())yield;
 const RR=[.0];if(late())yield;yield*(function*(){for(let r=.45;r<6e4;){if(late())yield;RR.push(r);r*=r<3?1.16:r<130?1.062:1.13;}})();if(late())yield;
 const NA=44;if(late())yield;{}if(late())yield;
 const half=inSlices(function*(rad,na,skirt){
 const P=[];if(late())yield;const I=[];if(late())yield;const nr=rad.length;if(late())yield;for(let i=0;i<nr;i++){if(late())yield;for(let j=0;j<=na;j++){if(late8())yield;const u=j/na,a=Math.PI*(u+.035*Math.sin(2*Math.PI*u)*-1);P.push(rad[i]*Math.cos(a),i,-rad[i]*Math.sin(a));}}if(late())yield;
 for(let i=0;i+1<nr;i++){if(late())yield;for(let j=0;j<na;j++){if(late8())yield;const a=i*(na+1)+j,b=a+na+1;I.push(a,b,a+1,a+1,b,b+1);}}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((e,i)=>(i%3===1?1:0)),3));if(late())yield;g.setIndex(I);if(late())yield;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);if(late())yield;return g;
 });
 const disc=inSlices(function*(rad,na){const g=(yield*half.bits(rad,na));if(late())yield;const P=Array.from(g.attributes.position.array);if(late())yield;const I=Array.from(g.index.array);if(late())yield;const n=P.length/3;if(late())yield;const k=I.length;if(late())yield;for(let i=0;i<n;i++){if(late())yield;P.push(P[3*i],P[3*i+1],-P[3*i+2]);}if(late())yield;for(let i=0;i<k;i+=3){if(late())yield;I.push(n+I[i],n+I[i+2],n+I[i+1]);}if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((e,i)=>(i%3===1?1:0)),3));if(late())yield;g.setIndex(I);if(late())yield;g.userData.half=k;if(late())yield;return g;});
 const lipped=inSlices(function*(g){const P=Array.from(g.attributes.position.array);if(late())yield;const I=Array.from(g.index.array);if(late())yield;const xs=[0];if(late())yield;const o=P.length/3;if(late())yield;const L=[];if(late())yield;for(let r=.15;r<64;){if(late())yield;xs.push(r);r+=r<14? .28:r<30? .7:1.6;}if(late())yield;const X=[...xs.slice(1).reverse().map(x=>-x),...xs];if(late())yield;for(const x of X){if(late())yield;for(let i=0;i<5;i++){if(late8())yield;P.push(x,-1-i/4,0);}}if(late())yield;for(let j=0;j+1<X.length;j++){if(late())yield;for(let i=0;i<4;i++){if(late8())yield;const a=o+5*j+i;L.push(a,a+1,a+5,a+1,a+6,a+5);}}if(late())yield;
 const h=new THREE.BufferGeometry();if(late())yield;h.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;h.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((e,i)=>(i%3===1?1:0)),3));if(late())yield;h.setIndex(L.concat(I));if(late())yield;h.boundingSphere=g.boundingSphere;if(late())yield;h.userData.half=L.length+g.userData.half;if(late())yield;return h;});
 const GOB=`float dome(vec4 c, vec2 p) { float e = 1.0 - min(c.z * 1.7, 1.0), r = length(p); return clamp((c.w - 0.58) * 3.0, 0.0, 1.0) * 3.2 * sqrt(max(1.0 - e * e, 0.0)) * smoothstep(3.0, 9.0, r); }`;if(late())yield;
 const ground=put('ground',new THREE.Mesh((yield*lipped.bits((yield*disc.bits(RR,NA)))),(late()?(yield):0,FX.solid(set,{geo:{attributes:{},userData:{}},rough:.5,wrap:.35,col:'#ffffff',coat:.5,side:THREE.DoubleSide,uniforms:Object.assign({uFur:v1(tex('fur')),uFace:v1(tex('face')),uEdge:v1(new THREE.Vector2(2,6)),uHole:v1(0)},U),
 head:LAWN+GOB+'uniform vec2 uEdge; uniform float uHole; uniform sampler2D uFace; varying vec4 vW;',fhead:'uniform sampler2D uFur; uniform highp sampler2DArray uGrain;',
 move:`bool lip = p.y < -0.5; float turn = -1.0 - p.y; vec2 g = p.xz; if (p.y < 0.5) g = g; if (length(g) < 0.46) g = p.y < 0.5 ? vec2(0.46 * uHole, 0.0) : g; g.y = min(g.y, uCut); { float back = uCut - g.y, r = length(g), cn = smoothstep(uEdge.x, uEdge.y, back + 0.0 * r); vec4 c = textureLod(uCells, vec2(g.x, -g.y) / ${meta.P.toFixed(1)}, 0.0); vec2 sw = swell(g); vec3 tp = textureLod(uBeatT, vec2(sw.x, 1.0), 0.0).xyz;
float gb = clamp((c.w - 0.5) * 2.0, 0.0, 1.0), lawn = mix(6.1, 6.6 * tp.y, sw.y) - mix(1.7, 0.55, smoothstep(26.0, 80.0, max(r, uW))) - 0.9 * (1.0 - smoothstep(0.0, 0.5, c.z)) * smoothstep(400.0, 60.0, r); p = vec3(g.x, mix(dome(c, g) * smoothstep(0.0, 1.6, back), mix(lawn, 3.4, gb * smoothstep(300.0, 60.0, r)), cn), g.y); vW = vec4(p, cn); } n = vec3(0.0, 1.0, 0.0);
if (lip) { float x = position.x; vec4 c = textureLod(uFace, vec2(x / ${meta.P.toFixed(1)} + 0.5, 1.6 / ${meta.faceDeep.toFixed(1)}), 0.0); float e = 1.0 - min(c.x * 1.5, 1.0), H = 3.0 * smoothstep(0.70, 0.90, c.w) * sqrt(max(1.0 - e * e, 0.0)), th = min(0.34, 0.026 * uW) * smoothstep(1.1, 2.4, uW), wall = c.x * 2.0, dip = exp2(-wall * wall * 14.0);
float up = H + th * (0.30 + 0.24 * sin(x * 1.7 + 0.8 * sin(x * 0.9)) + 0.10 * sin(x * 4.3 + 1.0) - 0.75 * dip), down = th * (1.10 + 0.30 * sin(x * 2.6 + 1.0 + sin(x * 1.1)) + 0.12 * sin(x * 6.1)); p = vec3(x, up - down * turn, uCut + 0.40 * th * sin(3.1416 * turn)); n = vec3(0.0, cos(3.1416 * turn), 0.35 + sin(3.1416 * turn)); vW = vec4(p.x, dip, turn, -1.0); if (uW > 260.0) p = vec3(0.0, -4.0, uCut); }`,
 body:`
{ vec2 p = vW.xz; vec4 cm = cellAt(p - vec2(0.9 * vW.w, 0.0)); vec2 ctr = p + (cm.xy - 0.5) * 16.0, off = (cm.xy - 0.5) * 16.0; float e = cm.z * 3.0, gb = clamp((cm.w - 0.5) * 2.0, 0.0, 1.0), cn = vW.w; vec4 ft = fate(ctr);
vec2 sw = swell(p); vec3 tp = textureLod(uBeatT, vec2(sw.x, 1.0), 0.0).xyz, tl = textureLod(uBeatT, vec2(sw.x, 0.85), 0.0).xyz; float fine = clamp(1.0 - 2.5 * fwidth(sw.x), 0.0, 1.0), k = sw.y * fine * (1.0 - 0.75 * ft.y) * (1.0 - 0.8 * ft.z);
vec2 sh = mix(vec2(1.1, 0.0), vec2(tp.x, tp.z) * 6.4, k); vec4 fu = texture2D(uFur, (p - sh * 0.8) / ${meta.fur.toFixed(1)}); { float away = smoothstep(45.0, 150.0, uW); fu = mix(fu, vec4(0.5, 0.5, ${meta.furTall.toFixed(3)}, 0.62), max(0.86 * uOver, max(0.78 * away, 0.70 * smoothstep(75.0, 24.0, max(length(p), uW))))); float own = 0.5 + 0.5 * sin(ctr.x * 1.31 + 2.0 * sin(ctr.y * 0.93)) * sin(ctr.y * 1.73 + ctr.x * 0.41); fu.w += 0.42 * (own - 0.5) * (0.35 + 0.65 * away); fu.z += 0.12 * (own - 0.5) * away - 0.20 * away * smoothstep(0.55, 0.0, cm.z) * smoothstep(420.0, 160.0, uW); }
float far = smoothstep(150.0, 700.0, uW), rim = smoothstep(0.0, 0.85, e), h = fu.z;
h *= mix(1.0, mix(0.55, 1.0, rim), smoothstep(0.62, 0.40, fu.z) * 0.8); h = mix(h, h * smoothstep(0.55, 0.95, h + 0.25 * fu.w), 0.8 * ft.y);
vec3 dir = normalize(mix(vec3(0.18, 1.0, 0.0), tp - tl, k) + vec3(0.12, 0.0, 0.0)); float h1 = lot(ctr, 0.0), h3 = lot(ctr, 4.1);
vec3 low = vec3(0.34, 0.070, 0.058), top = vec3(0.97, 0.590, 0.475); vec3 lawn = mix(low, top, smoothstep(0.22, 0.98, h)) * (0.80 + 0.36 * fu.w);
vec3 nf = normalize(vec3((fu.x - 0.5) * 1.5 + dir.x * 0.35, 1.0, (fu.y - 0.5) * 1.5 + dir.z * 0.35));
lawn *= mix(0.60, 1.0, smoothstep(24.0, 75.0, max(length(p), uW))); float crest = tp.y; lawn *= mix(1.0, 0.52 + 0.62 * smoothstep(0.50, 0.99, crest), k); lawn = mix(lawn, lawn * vec3(1.0, 0.86, 0.82), k * smoothstep(0.85, 0.5, crest));
if (far > 0.0) { vec4 w1 = texture(uGrain, vec3(p * 0.00071 + 0.2, 3.0)), w2 = texture(uGrain, vec3(p * 0.0029 + 0.6, 3.0)); vec2 sl = (w1.xy - 0.5) * 0.62 + (w2.xy - 0.5) * 0.34; nf = normalize(nf + vec3(-sl.x, 0.0, -sl.y) * far); lawn *= mix(vec3(1.0), mix(vec3(0.80, 0.62, 0.62), vec3(1.08, 1.02, 0.98), smoothstep(0.25, 0.75, 0.6 * w1.z + 0.4 * w2.z)), far); }
float crestH = dot(dir, normalize(normalize(vV) + BEHIND)); float shineH = pow(max(1.0 - crestH * crestH, 0.0), 16.0) * smoothstep(0.30, 0.9, h);

float bald = gb * smoothstep(0.25, 0.75, cm.z + 0.12); vec3 nd = normalize(vec3(-off.x * 0.22, 1.0, -off.y * 0.22)); vec3 gob = mix(vec3(0.46, 0.17, 0.14), vec3(0.80, 0.50, 0.40), smoothstep(0.3, 1.0, cm.z));

vec3 skin = vec3(0.70, 0.35, 0.26); vec2 gs = vec2(0.0); float pits = 0.5; if (uW < 14.0) { vec4 g = texture(uGrain, vec3(p * 0.42, 4.0)); vec4 g2 = texture(uGrain, vec3(p * 0.13 + 0.3, 3.0)); gs = (g.xy - 0.5) * 0.7 + (g2.xy - 0.5) * 0.5; pits = g.z; float nr = smoothstep(5.0, 1.0, uW); if (nr > 0.0) { vec4 g3 = texture(uGrain, vec3(p.yx * 2.1 + 0.17, 4.0)); gs += nr * (g3.xy - 0.5) * 0.5; pits = mix(pits, 0.5 + 0.3 * (g3.z - 0.5), nr); } }
vec3 ns = normalize(vec3(-gs.x, 1.0, -gs.y)); skin *= 0.86 + 0.28 * pits; skin *= mix(1.0, smoothstep(0.0, 0.22, e), 0.45);
m.col = mix(mix(skin, gob, bald), mix(lawn, gob, bald), cn); m.n = normalize(mix(mix(ns, nd, bald), mix(nf, nd, bald), cn));
float deep = exp2(min(p.y, 0.0) * 0.55); m.open = mix(mix(mix(0.20, 0.75, deep) , 0.85, uCalm * exp2(-length(p) * 0.35)), mix(0.30, 1.0, h), cn); m.sun = mix(mix(0.14 + 0.5 * deep, 0.9, uCalm * exp2(-length(p) * 0.35)), mix(0.35, 1.0, h), cn); m.open = mix(m.open, 0.8, 0.7 * bald); m.sun = mix(m.sun, 0.8, 0.7 * bald);
m.rough = mix(mix(0.46, mix(0.55, 0.36, far), cn), 0.24, bald); m.coat *= mix(0.8, 0.30 + 0.70 * far, cn * (1.0 - bald));
m.emi = m.col * vec3(1.0, 0.62, 0.52) * (0.22 * cn * h * h) + vec3(1.0, 0.76, 0.66) * (0.20 * cn * (1.0 - bald) * shineH * (0.4 + 0.6 * fu.w));

float edge = 1.0 - smoothstep(0.16, 0.60, cm.z); if (uOver > 0.0) { m.col *= mix(1.0, (0.90 + 0.22 * h1) * mix(1.0, 0.50, edge), uOver); m.col = mix(m.col, vec3(0.90, 0.62, 0.45) * (0.75 + 0.35 * cm.z), 0.75 * uOver * gb); m.n = normalize(m.n + uOver * vec3(-off.x, 0.0, -off.y) * mix(0.045, 0.10, gb)); m.emi *= 1.0 - 0.5 * uOver; }

float bare = smoothstep(0.0, 0.25, h3) * ft.y; m.col = mix(m.col, mix(vec3(0.200, 0.105, 0.105), vec3(0.330, 0.225, 0.215), bare) * (0.80 + 0.35 * fu.w + 0.20 * h1) * mix(1.0, 0.35, edge * uOver), 0.86 * ft.y); m.emi *= 1.0 - ft.y; m.n = normalize(mix(m.n, vec3(0.0, 1.0, 0.0), 0.6 * bare));
m.col = mix(m.col, uCarry * (0.72 + 0.30 * fu.w + 0.18 * h1) * mix(1.0, 0.40, edge), 0.92 * ft.x); m.emi = mix(m.emi, uCarry * (0.20 + 0.42 * h) * mix(1.0, 0.25, edge), ft.x);
float seam = smoothstep(0.62, 0.10, cm.z); float line = mix(seam, 0.38, smoothstep(180.0, 420.0, uW)); line = mix(line, 1.0 - smoothstep(0.12, 0.44, cm.z), uOver); m.col = mix(m.col, uShut * 0.42 + 0.03, ft.z * (0.16 + 0.62 * line)); m.emi *= 1.0 - 0.7 * ft.z; m.n = normalize(mix(m.n, vec3(0.0, 1.0, 0.0), 0.5 * ft.z)); m.emi += uShut * (ft.z * (0.012 + mix(0.20, 0.55, uOver) * line) + ft.w * (0.16 + 0.44 * h)); { float gap = uOver * (1.0 - smoothstep(0.03, 0.13, cm.z)); m.col *= 1.0 - 0.75 * gap; m.emi *= 1.0 - 0.85 * gap; }
if (vW.w < -0.5) {
vec4 g = texture(uGrain, vec3(vW.x * 0.33, vW.z * 0.30, 4.0)); float u = clamp(vW.z, 0.0, 1.0); vec4 fl = fate(vec2(vW.x, uCut - 2.0)); m.n = normalize(vN + 0.35 * vec3(g.x - 0.5, g.y - 0.5, 0.0)); m.col = mix(vec3(0.86, 0.47, 0.36), vec3(0.34, 0.095, 0.090), smoothstep(0.30, 0.92, u)) * (0.86 + 0.28 * g.z) * (1.0 - 0.55 * clamp(vW.y, 0.0, 1.0)); m.rough = 0.36; m.coat = 0.7; m.open = 1.0 - 0.45 * u; m.sun = 1.0 - 0.55 * u; m.emi = m.col * vec3(1.0, 0.62, 0.52) * 0.10; m.col = mix(m.col, uCarry * (1.0 - 0.65 * u), 0.75 * fl.x); m.col = mix(m.col, uShut * 0.45, 0.5 * fl.z); } }`}))),3);if(late())yield;
 ground.material.side=THREE.FrontSide;if(late())yield;
 const FACE=`
uniform sampler2D uTissue; uniform highp sampler2DArray uGrain;`;if(late())yield;
 const faceO={rough:.40,wrap:.55,col:'#ffffff',coat:.8,uniforms:Object.assign({},U),head:LAWN+'uniform sampler2D uFace; varying vec3 vC;',fhead:FACE,
 move:`{ float far = max(14.0 * uW, min(900.0, 200.0 * uW)); p.x = clamp(p.x, -far, far); p.y = min(p.y, far); vec4 c = textureLod(uFace, vec2(p.x / ${meta.P.toFixed(1)} + 0.5, 1.6 / ${meta.faceDeep.toFixed(1)}), 0.0); float e = 1.0 - min(c.x * 1.5, 1.0), H = 3.0 * smoothstep(0.70, 0.90, c.w) * sqrt(max(1.0 - e * e, 0.0)); vC = vec3(p.x, p.y, H); p = vec3(p.x, H * max(1.0 - p.y / 3.0, 0.0) - p.y, uCut + 0.004 * uW * smoothstep(150.0, 400.0, uW)); } n = vec3(0.0, 0.0, 1.0);`,
 body:`
{ float d = vC.y, x = vC.x; vec2 px = vec2(length(vec2(dFdx(x), dFdy(x))), length(vec2(dFdx(d), dFdy(d)))); float pix = max(px.x, px.y); vec4 ft = fate(vec2(x, uCut - 2.0)); vec3 gr = texture(uGrain, vec3(vec2(x, d) * 0.21, 3.0)).xyz, gf = texture(uGrain, vec3(vec2(x * 0.71 - d * 0.23, d * 0.66 + x * 0.19), 3.0)).xyz, gq = texture(uGrain, vec3(vec2(x * 0.37 + d * 0.11, d * 0.41 - x * 0.07), 2.0)).xyz;
float wob = 0.5 * sin(x * 0.21) + 0.35 * sin(x * 0.47 + 1.0) + 1.6 * sin(x * 0.043 + 2.0), D = ${meta.faceDeep.toFixed(1)}, base = 47.4 + wob * 0.0; vec3 col; float hgt = 0.0; vec2 sl = vec2(0.0);
vec2 u = vec2(x / ${meta.P.toFixed(1)} + 0.5, d / D), gx = dFdx(u), gy = dFdy(u);
if (d < 48.6) {
vec4 a = textureGrad(uFace, vec2(u.x, clamp(u.y, 0.004, 0.996)), gx, gy); vec2 st = vec2(max(0.125, pix), max(0.125, pix)); vec4 ax = textureGrad(uFace, vec2(u.x + st.x / ${meta.P.toFixed(1)}, clamp(u.y, 0.004, 0.996)), gx, gy), ay = textureGrad(uFace, vec2(u.x, clamp(u.y + st.y / D, 0.004, 0.996)), gx, gy);
vec2 par = vV.xy / max(vV.z, 0.3) * 1.5; float nu = (textureGrad(uFace, vec2(u.x - par.x / ${meta.P.toFixed(1)}, clamp(u.y + par.y / D, 0.004, 0.996)), gx, gy).y - 0.5) * 4.0;
float wall = a.x * 2.0, gb = clamp((a.w - 0.5) * 2.0, 0.0, 1.0), soft = 0.20 + pix;
sl = vec2(smoothstep(-0.1, 0.8, ax.x) - smoothstep(-0.1, 0.8, a.x), smoothstep(-0.1, 0.8, a.x) - smoothstep(-0.1, 0.8, ay.x)) * 1.7 + vec2(ax.x - a.x, a.x - ay.x) * 1.5 + (vec2(ax.z - a.z, a.z - ay.z)) * 0.35 + clamp(vec2(ax.y - a.y, a.y - ay.y), -0.05, 0.05) * 1.6 * smoothstep(0.42, 0.52, a.y); sl *= 0.125 / st.x;
float side = max(abs(x - 1.0) - 4.5, 0.0) / 7.0, tl = uTeal * exp2(-side * side);
vec3 cy = mix(vec3(0.50, 0.150, 0.130), vec3(0.72, 0.300, 0.250), smoothstep(0.30, 0.72, a.z) * 0.6 + 0.4 * smoothstep(0.1, 1.6, wall)); cy *= 0.72 + 1.4 * (a.w < 0.5 ? 0.5 - a.w : 0.0) + 0.42 * gr.z; cy = mix(cy, vec3(0.80, 0.40, 0.28), 0.45 * smoothstep(0.60, 0.82, a.z) * (1.0 - gb));
{ vec4 q1 = texture(uGrain, vec3(x * 0.46 + 0.05 * sin(d * 0.7), d * 0.125, 2.0)); float many = smoothstep(1.2, 2.6, d) * mix(1.0, 0.42, smoothstep(6.0, 13.0, d)) * (1.0 - smoothstep(0.16, 0.42, pix)) * (1.0 - gb), mi = smoothstep(0.55, 0.64, q1.z) * smoothstep(0.10, 0.35, wall); cy = mix(cy, vec3(0.43, 0.115, 0.095) * (0.75 + 0.6 * q1.z), 0.62 * many * mi); sl += (q1.xy - 0.5) * 0.34 * many * mi;
float root = smoothstep(0.35, 0.75, texture(uGrain, vec3(x * 1.35, d * 0.045, 2.0)).z) * smoothstep(3.2, 0.5, d) * smoothstep(0.2, 0.5, d); cy = mix(cy, vec3(0.86, 0.50, 0.38), 0.38 * root * (1.0 - gb) * (1.0 - smoothstep(0.1, 0.3, pix))); }

vec3 teal = mix(vec3(0.026, 0.060, 0.058), vec3(0.066, 0.176, 0.162), a.z); if (tl > 0.01) { float col1 = floor(x / 1.15); vec2 gp = vec2(x / 1.15, d / 1.75 + 0.5 * mod(col1, 2.0) + 0.4 * sin(col1 * 2.3)), gi = floor(gp); vec4 lt = fract(sin(vec4(dot(gi, vec2(12.99, 78.23)), dot(gi, vec2(39.35, 11.14)), dot(gi, vec2(73.16, 52.24)), dot(gi, vec2(27.17, 91.93)))) * 43758.5453);
vec2 gq2 = (fract(gp) - 0.5 - 0.16 * (lt.xy - 0.5)) * vec2(1.15, 1.75); float tilt = 0.9 * (lt.z - 0.5), ct = cos(tilt), st1 = sin(tilt); gq2 = vec2(ct * gq2.x - st1 * gq2.y, st1 * gq2.x + ct * gq2.y); gq2.x += 0.10 * sin(gq2.y * 3.0 + lt.w * 6.0); vec2 ax2 = vec2(0.24 + 0.07 * lt.w, 0.52 + 0.20 * lt.x); float el = length(gq2 / ax2), soft2 = max(0.05, 3.0 * pix), here = step(lt.w * lt.y, 0.22); float in1 = smoothstep(0.20, 0.55, wall) * (1.0 - gb) * smoothstep(0.35, 1.1, d), band = 0.5 + 0.5 * sin(6.2832 * (d * 1.9 + x * 0.55 + 1.7 * gr.z + 0.9 * gq.z)), er = smoothstep(0.62, 0.92, band) * smoothstep(0.52, 0.60, gq.z) * in1, po = here * smoothstep(1.0 + soft2, 1.0 - soft2, el) * in1, rimp = smoothstep(0.80 - soft2, 0.80 + soft2, el), fold = smoothstep(0.35, 0.75, sin(gq2.y * 26.0 + 2.0 * sin(gq2.x * 9.0 + lt.x * 6.0))) * smoothstep(0.78, 0.66, el) * (1.0 - smoothstep(0.04, 0.12, pix));
teal = mix(teal, vec3(0.085, 0.300, 0.255), 0.55 * er); teal = mix(teal, mix(vec3(0.30, 0.115, 0.055), mix(vec3(0.44, 0.185, 0.085), vec3(0.72, 0.46, 0.25), fold), 1.0 - rimp) * (0.85 + 0.3 * gr.z), 0.94 * po); sl += gq2 / ax2 * 0.5 * smoothstep(0.6, 1.0, el) * po * tl; }
cy = mix(cy, teal, tl);
vec3 mu = mix(vec3(0.40, 0.140, 0.105), vec3(0.78, 0.47, 0.355), smoothstep(0.52, 1.0, 0.55 * a.z + 0.45 * (0.35 + 0.65 * gq.z))) * (0.66 + 0.6 * gr.z); mu = mix(mu, vec3(0.46, 0.13, 0.11), 0.75 * (1.0 - smoothstep(0.0, 1.5, wall))); cy = mix(cy, mix(mu, teal * (0.8 + 0.5 * gr.z), 0.92 * tl), gb);
float nin = smoothstep(-soft, soft, nu), rim = exp2(-nu * nu * 12.0 / (1.0 + 9.0 * pix)); vec3 nc = mix(vec3(0.225, 0.058, 0.090), vec3(0.40, 0.135, 0.165), smoothstep(0.25, 0.80, 0.6 * gq.z + 0.4 * gr.z)) * (0.85 + 0.35 * smoothstep(0.0, 2.0, nu)); nc = mix(nc, vec3(0.15, 0.12, 0.35), 0.7 * tl); cy = mix(cy, nc, nin * 0.86 * (1.0 - gb)); cy = mix(cy, vec3(0.24, 0.07, 0.11), 0.45 * rim * (1.0 - gb));
float seam = 1.0 - smoothstep(0.0, 0.07 + 1.0 * pix, wall), lip = exp2(-(wall - 0.24) * (wall - 0.24) * 90.0); cy = mix(cy, vec3(0.88, 0.50, 0.40), 0.22 * (1.0 - tl) * lip * (1.0 - smoothstep(0.2, 0.8, pix))); cy = mix(cy, vec3(0.17, 0.045, 0.045), seam * mix(0.90, 0.55, smoothstep(0.1, 0.8, pix)));
cy *= mix(mix(vec3(0.62, 0.50, 0.60), vec3(0.74), tl), vec3(1.06, 1.02, 1.0), smoothstep(0.0, mix(1.5, 0.5, tl), wall)); { float hair1 = max(0.022, 0.8 * pix), two = exp2(-pow((wall - 0.075) / hair1, 2.0)) * (1.0 - smoothstep(0.05, 0.2, pix)); cy = mix(cy, vec3(0.86, 0.50, 0.42), 0.80 * two * tl);
float knot = smoothstep(0.24, 0.10, wall) * (exp2(-pow((d - 0.42) / 0.16, 2.0)) + 0.8 * exp2(-pow((d - 1.05) / 0.10, 2.0)) + 0.55 * exp2(-pow((d - 1.75) / 0.09, 2.0))) * (1.0 - smoothstep(0.08, 0.30, pix)); cy = mix(cy, vec3(0.40, 0.135, 0.105), 0.80 * min(1.0, knot)); }
cy *= mix(0.60, 1.0, smoothstep(0.0, 1.8, d)); m.open = mix(0.55, 1.0, smoothstep(0.0, 0.5, wall)); col = cy; m.rough = mix(mix(0.42, 0.22, gb), 0.85, tl); m.coat *= 1.0 - uTeal;

float bm = smoothstep(47.0, 47.5, d); col = mix(col, vec3(0.86, 0.55, 0.42), bm); { float lum = clamp(dot(cy, vec3(0.30, 0.45, 0.25)) * 3.0, 0.0, 1.25); col = mix(col, uCarry * (0.12 + 0.95 * lum), 0.86 * ft.x * smoothstep(50.0, 34.0, d)); m.emi = uCarry * 0.24 * lum * ft.x * smoothstep(46.0, 6.0, d); } col = mix(col, vec3(0.33, 0.15, 0.14), 0.45 * ft.y * smoothstep(50.0, 40.0, d)); col = mix(col, uShut * 0.45, 0.40 * ft.z * smoothstep(48.0, 20.0, d)); m.emi += uShut * (0.10 * ft.z * seam + 0.10 * ft.w);
} else {
float dd = d - 48.6; vec2 tu = vec2(x / 1024.0 + 0.31 + 0.013 * sin(x * 0.0031 + 1.0), dd / 512.0 + 0.030 * sin(x * 0.0043) + 0.018 * sin(x * 0.0017 + 2.0)), tx = dFdx(tu), ty = dFdy(tu); float row = floor(tu.y); tu.x += 0.373 * row; vec4 a = textureGrad(uTissue, tu, tx, ty), ax = textureGrad(uTissue, tu + vec2(max(0.9, pix) / 1024.0, 0.0), tx, ty), ay = textureGrad(uTissue, tu + vec2(0.0, max(0.9, pix) / 512.0), tx, ty);
{ float f = fract(tu.y), nx = smoothstep(0.90, 1.0, f); if (nx > 0.0) { a = mix(a, textureGrad(uTissue, tu + vec2(0.373, 0.0), tx, ty), nx); ax = mix(ax, a, nx); ay = mix(ay, a, nx); } }
col = a.rgb * a.rgb; sl = vec2(ax.w - a.w, a.w - ay.w) * 1.5; float top = smoothstep(26.0, 0.0, dd); col = mix(col, vec3(0.78, 0.46, 0.36) * (0.8 + 0.4 * gr.z), 0.35 * top); col = mix(col, vec3(0.86, 0.55, 0.42), smoothstep(1.6, 0.2, dd));
{ float bare = smoothstep(0.05, 0.55, sin(x * 0.00231 + 1.9 * sin(dd * 0.0041 + 0.4) + 2.6 * sin(x * 0.00063)) * sin(x * 0.00097 + dd * 0.0052 + 1.0)) * smoothstep(260.0, 700.0, abs(x)) * smoothstep(40.0, 160.0, dd); vec3 st = texture(uGrain, vec3(vec2(x * 0.0021, dd * 0.0074), 1.0)).xyz; col = mix(col, mix(vec3(0.52, 0.245, 0.185), vec3(0.74, 0.43, 0.33), st.z), 0.88 * bare); sl *= 1.0 - 0.8 * bare; }
float mus = smoothstep(900.0, 1150.0, dd + 60.0 * sin(x * 0.0037 + 1.0)); if (mus > 0.0) { vec3 g = texture(uGrain, vec3(vec2(x * 0.0011, dd * 0.0075 + 0.2 * sin(x * 0.0021)), 1.0)).xyz; col = mix(col, mix(vec3(0.30, 0.055, 0.045), vec3(0.62, 0.20, 0.15), g.z), mus); sl = mix(sl, (g.xy - 0.5) * 0.5, mus); }
m.open = 0.72 + 0.28 * smoothstep(0.30, 0.75, a.w); m.rough = 0.44; col *= 0.92 + 0.16 * gf.z;
}
float keep = 1.0 - smoothstep(0.3, 1.2, pix); m.n = normalize(vec3(-sl.x * 1.6 + (gr.x - 0.5) * 0.30 + (gf.x - 0.5) * 0.18 * keep, -sl.y * 1.6 + (gr.y - 0.5) * 0.30 + (gf.y - 0.5) * 0.18 * keep, 1.0));
float down = mix(1.0, mix(0.30, 0.55, smoothstep(60.0, 300.0, uW)), smoothstep(-6.0, 34.0, d)); m.col = col; m.sun = 0.80 * down; m.open *= down; m.emi += col * vec3(1.0, 0.45, 0.36) * 0.09 * down; }`};if(late())yield;
 {
 const left=d=>(d=Math.min(d,32),-3.5+.45*Math.sin(.42*d)-.012*d);if(late())yield;const right=d=>(d=Math.min(d,32),5.5+.40*Math.sin(.36*d+.8)-.40*Math.sin(.8)-.03*d);if(late())yield;const DP=[3];if(late())yield;yield*(function*(){for(let d=5;d<=32;d+=2.7){if(late())yield;DP.push(d);}})();if(late())yield;const low=[36,49,200];if(late())yield;const deep=[190,700,2000,8000,60000];if(late())yield;
 const fine=[0];if(late())yield;yield*(function*(){for(let r=.6;r<1800;){if(late())yield;fine.push(r);r+=r<48? .62:r<150?1.6:r*.3;}})();if(late())yield;const END=fine[fine.length-1];if(late())yield;const wide=[0,2,6,14,30,70,200,900,END];if(late())yield;
 const P=[];if(late())yield;const I=[];if(late())yield;const sheet=(xs,ds)=>{const b=P.length/3,n=xs.length;for(const d of ds)for(const x of xs)P.push(x(d),d,0);for(let j=0;j+1<ds.length;j++)for(let i=0;i+1<n;i++){const a=b+j*n+i,c=a+n;I.push(a,c,a+1,a+1,c,c+1);}};if(late())yield;
 const geo=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((e,i)=>(i%3===2?1:0)),3));g.setIndex(I.slice());g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);P.length=I.length=0;return g;};if(late())yield;
 yield*(function*(){for(const[X,D]of[[fine,[0,3]],[wide,[...DP,32,...low]]]){if(late())yield;sheet([...X].reverse().map(r=>d=>left(d)-r),D);sheet(X.map(r=>d=>right(d)+r),D);}})();if(late())yield;
 const across=u=>d=>left(d)+(right(d)-left(d))*u;if(late())yield;sheet([0,.25,.5,.75,1].map(across),[32,...low]);if(late())yield;sheet([-6e4,-9e3,-900,-200,200,900,9e3,6e4].map(x=>()=>x),deep);if(late())yield;yield*(function*(){for(const xs of[[-6e4,-9e3,9-END],[END-9,9e3,6e4]]){if(late())yield;sheet(xs.map(x=>()=>x),[0,190]);}})();if(late())yield;const g1=geo();if(late())yield;sheet([0,.12,.25,.4,.55,.7,.85,1].map(across),[0,1,...DP,32]);if(late())yield;const g2=geo();if(late())yield;
 parts.siteShare=v1(1);
 }if(late())yield;
 const SLIME=`uniform float uSlime, uFlow; uniform highp sampler2DArray uGrain;
vec3 raft(vec2 p) { vec2 q = p - vec2(uFlow, 0.0); vec3 a = texture(uGrain, vec3(q * vec2(${(3/720).toFixed(7)}, 0.0074), 3.0)).xyz, b = texture(uGrain, vec3(q * vec2(${(9/720).toFixed(7)}, 0.0230) + 0.37, 3.0)).xyz; return vec3((a.xy - 0.5) * 0.50 + (b.xy - 0.5) * 0.62, 0.62 * a.z + 0.38 * b.z); }
float thick(float h) { return 0.42 + 0.58 * smoothstep(0.30, 0.62, h); }
`;if(late())yield;
 U.uFlow=v1(0);if(late())yield;
 const uSlime=v1(1);if(late())yield;const SR=[0];if(late())yield;yield*(function*(){for(let r=1.2;r<3e3;){if(late())yield;SR.push(r);r*=r<200?1.13:1.3;}})();if(late())yield;
 const slimeG=(yield*(function*(){const g=(yield*half.bits(SR,40));if(late())yield;const P=Array.from(g.attributes.position.array);if(late())yield;const N=Array.from(g.attributes.normal.array);if(late())yield;const I=Array.from(g.index.array);if(late())yield;const X=[0];if(late())yield;yield*(function*(){for(let r=.5;r<1500;){if(late())yield;X.push(r);r+=r<60? .9:r*.12;}})();if(late())yield;const xs=[...X.slice(1).reverse().map(x=>-x),...X];if(late())yield;const o=P.length/3;if(late())yield;yield*(function*(){for(const x of xs){if(late())yield;for(const y of[-1,-2]){if(late8())yield;P.push(x,y,0);N.push(0,1,0);}}})();if(late())yield;yield*(function*(){for(let i=0;i+1<xs.length;i++){if(late())yield;const a=o+2*i;I.push(a,a+2,a+1,a+1,a+2,a+3);}})();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(late())yield;g.setIndex(I);if(late())yield;return g;})());if(late())yield;
 const slime=put('slime',new THREE.Mesh(slimeG,(late()?(yield):0,FX.glass(set,{geo:{attributes:{},userData:{}},col:'#ffd2a0',rough:.16,cover:.09,edge:.42,shine:1.0,uniforms:Object.assign({uSlime},U),head:LAWN+'varying vec4 vW;'+SLIME,
 move:`{ vec2 g = p.xz + vec2(0.0, uCut); bool face = p.y < -0.5; vec3 r = raft(g); float th = thick(r.z); vec2 sw = swell(g); float ty = textureLod(uBeatT, vec2(sw.x, 1.0), 0.0).y, lift = (ty - 0.8) * 1.0 * sw.y; vW = vec4(g.x, face ? (p.y < -1.5 ? 1.0 : 0.0) : -1.0, g.y, th); p = vec3(g.x, 6.25 + lift + (p.y > -1.5 && face ? 0.0 : th * 2.1), g.y); n = face ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0); }`,
 body:`
vec3 rf = raft(vW.xz); float th = thick(rf.z), wide = smoothstep(260.0, 60.0, uW); vec2 sw2 = swell(vW.xz); float wv = 6.2832 * sw2.x; vec4 uMore = uMore; float vOn = vOn * uSlime * smoothstep(900.0, 300.0, length(vW.xz));
if (vW.y < -0.5) {
vec4 g3 = texture(uGrain, vec3((vW.xz - vec2(uFlow, 0.0)) * vec2(${(36/720).toFixed(5)}, 0.071), 3.0)); vec2 sl2 = rf.xy * 1.05 + (g3.xy - 0.5) * 0.20 + vec2(cos(wv), 0.45 * cos(wv)) * 0.12 * sw2.y; m.n = normalize(vec3(sl2.x, 1.0, sl2.y)); uMore.x = 0.03 + 0.10 * th; uMore.z = 0.55;
vec3 H = normalize(V + vec3(-0.06, 0.42, -0.905)); float s = max(dot(m.n, H), 0.0), s2 = max(dot(m.n, normalize(V + uKey)), 0.0), e0 = 1.0 - abs(dot(m.n, V)); m.emi = (vec3(1.0, 0.92, 0.84) * (wide * (0.95 * pow(s, 340.0) + 0.30 * pow(s, 60.0)) + 0.06 * pow(s, 12.0)) + uKeyC * 0.35 * pow(s2, 160.0)) / (e0 * e0 + 0.1); }
else {
float y = vW.y, up = fwidth(y), top = exp2(-pow((1.0 - y) / max(0.10, 1.6 * up), 2.0)), low = 0.0, soft = smoothstep(0.0, max(0.45, 2.0 * up), y); vec4 g4 = texture(uGrain, vec3((vW.x - uFlow) * ${(90/720).toFixed(4)}, y * 0.33 * vW.w + 0.2, 1.0)); m.n = normalize(vec3(0.3 * (g4.x - 0.5), 0.9 * (y - 0.45), 0.8));
vOn *= smoothstep(160.0, 60.0, uW); uMore.x = soft * (0.12 + 0.30 * top + 0.26 * (g4.z - 0.5)); uMore.z = 0.5; float e0 = 1.0 - abs(dot(m.n, V)); m.emi = vec3(1.0, 0.90, 0.76) * (0.42 * top + 0.07 * low) / (e0 * e0 + 0.1); }`}))),20);if(late())yield;
 const things=[];if(late())yield;const LANE=720;if(late())yield;
 function stuck(mesh,lv,list){
 const g=FX.inst(M.geo('carpet',mesh,lv),list.length),A=g.attributes;list.forEach((e,i)=>{A.iPos.array.set([e.x,e.y||0,e.z,e.s],4*i);const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(e.a||0,e.b||0,e.c||0));A.iQuat.array.set([q.x,q.y,q.z,q.w],4*i);const t=e.t||1;A.iTint.array.set([255*t,255*t,255*t,0],4*i);});
 const m=put(mesh+lv,new THREE.Mesh(g,FX.solid(set,{geo:g,rough:1,col:'#ffffff',coat:mesh==='soot'? .15:mesh==='fibre'? .05:.35,wrap:.35,grain:{tile:2,scale:mesh==='soot'? .5:.16,bump:.45,col:.35},uniforms:Object.assign({uSlime},U),head:LAWN+'uniform float uSlime, uFlow;',
 move:`{ float x = mod(at.x + uFlow + ${LANE/2}.0, ${LANE}.0) - ${LANE/2}.0; vec2 sw = swell(vec2(x, at.z)); float ty = textureLod(uBeatT, vec2(sw.x, 1.0), 0.0).y; at.x = x + 0.25 * cos(6.2832 * sw.x); at.y += 6.9 + (ty - 0.8) * 0.8 * sw.y; at.w *= smoothstep(${LANE/2}.0, ${LANE/2-70}.0, abs(x)) * uSlime ; if (at.w < 0.01) on = 0.0; }`})),4);things.push(m);return m;
 }
 {const q=(yield*(function*(){let s=77;if(late())yield;return()=>{s=Math.imul(s,48271)%2147483647;return(s&0xffffff)/16777216;};})());if(late())yield;const any=()=>[6.28*q(),6.28*q(),6.28*q()];if(late())yield;
 const mk=(n,z0,z1,s0,s1,y)=>Array.from({length:n},(e,i)=>{const[a,b,c]=any();return{x:LANE*((i+.8*q())/n-.5),z:-(z0+(z1-z0)*Math.pow(q(),1.3)),s:s0+(s1-s0)*q(),y:y*q(),a,b,c,t:.85+.15*q()};});
 }if(late())yield;
 const sm=(a,b,x)=>{x=(x-a)/(b-a);return x<=0?0:x>=1?1:x*x*(3-2*x);};if(late())yield;const mixn=(a,b,t)=>a+(b-a)*t;if(late())yield;const R4=U.uRing.value;if(late())yield;const all=['near','full','mid','far','stubs'];if(late())yield;const N={};if(late())yield;yield*(function*(){for(const k of all){if(late())yield;N[k]=parts[k].geometry.instanceCount;}})();if(late())yield;
 const DIST={};if(late())yield;const within=k=>{if(k!=='full'&&k!=='mid')return 1e9;const D=DIST[k]=DIST[k]||Float32Array.from({length:N[k]},(e,i)=>Math.hypot(ROOT[k][0][4*i],ROOT[k][0][4*i+1])),R=U.uReach.value;let a=0,b=N[k];while(a<b){const m=(a+b)>>1;if(D[m]<R)a=m+1;else b=m;}return a;};if(late())yield;
 const lod=(k,keep,fat,inner,win)=>{const u=uFat[k].value;u.set(keep,fat,inner,win);parts[k].visible=keep>.005;parts[k].geometry.instanceCount=Math.min(N[k],Math.ceil(N[k]*Math.min(1,keep)),within(k));};if(late())yield;
 const pall=new THREE.Mesh(new THREE.SphereGeometry(40,20,8,0,6.2832,3.1416-1.50,1.50),(late()?(yield):0,FX.cap(1.5)));if(late())yield;pall.name='haze';if(late())yield;pall.frustumCulled=false;if(late())yield;pall.renderOrder=51;if(late())yield;pall.position.z=3.6;if(late())yield;pall.visible=false;if(late())yield;set.group.add(pall);if(late())yield;
 const MOOD={top:'#3a1b20',low:'#1a0b0e',pool:'#9c5a54',size:1.25,up:.30};if(late())yield;const M0=FX.moodOf(MOOD).slice();if(late())yield;const M1=FX.moodOf(BELT.MOOD);if(late())yield;const M2=FX.moodOf(MOOD);if(late())yield;const M3=FX.moodOf({top:'#5c3836',low:'#2c1618',pool:'#bd8a7e',size:1.35,up:.22});if(late())yield;
 return Object.assign(set,{
 params:{carpet_beat:1,carpet_slime:1,carpet_ring:0,carpet_alarm:0,carpet_whole:0,trip_at:0},mood:MOOD,
 update(S,t){
 if(!L.put(S))return;const w=L.w*1e6;
 const under=(WORLD.SITE[1]-TRIP.pose(S.trip_at||0).f[1])*1e6,gone=0;HIGH.forEach(m=>{m.visible=true;});HIGH.clear();if(gone>0){set.fx.uMelt.value*=1-gone;if(gone>=1){G.visible=false;return;}}
 U.uW.value=w;U.uBeat.value=S.carpet_beat;U.uCalm.value=1-sm(2.2,8,w);U.uGo.value=1-sm(4,13,w);U.uTeal.value=L.win(-4.75,-5.1);
 {const g=BELT.in(S.trip_at||0,L.lw),d=(1-g)*(1-sm(.5,2.4,w));for(let i=0;i<M0.length;i++)M2[i]=M0[i]+(M1[i]-M0[i])*g+(M3[i]-M0[i])*d;f.fog(4.2,0);}
 NOSELAWN.CELLS.value=U.uCells.value;U.uReach.value=w<24?Math.max(9,14*w):1e4;
 {const k=S.carpet_whole*sm(-4.6,-4.15,L.lw)*(1-sm(-3.4,-3.0,L.lw)),g=ground.geometry;U.uCut.value=2.4*w*k;U.uOver.value=S.carpet_whole*sm(-4.62,-4.2,L.lw)*(1-sm(-3.4,-2.9,L.lw));g.setDrawRange(0,U.uCut.value>.01?g.index.count:g.userData.half);}
 const r=210*S.carpet_ring,a=S.carpet_alarm;R4.set(r,a>0?r+14+(430-r)*a:0,sm(0,.06,a),sm(0,.05,a)*(1-sm(.85,1,a)));
 {const at=S.trip_at||0,no=sm(MARK.slime-1.5,MARK.slime-1.3,at)*(1-sm(MARK.land-.5,MARK.land-.3,at));parts.siteShare.value=Math.max(no,1-L.win(-4.75,-5.05));}
 const deep=HOST.bench&&HOST.bench.ab&&HOST.bench.ab('infection.deep',1)===0?0:1-sm(.35,1.1,w),ar=FX.u.uHs.value>.5,dark=ar?1-sm(13,20,w):0,flat=dark>=1;set.fx.uDeep.value=Math.max(deep,dark);
 lod('near',w<48?1.12:0,1,1,0);const A=1.12*(1-sm(28,48,w))*(1-deep),fatA=Math.max(1,w/24);lod('near',w<48?mixn(1.12,.62,deep)*(1-sm(30,48,w)):0,1,1,0);uFat.near.value.y=fatA;lod('full',A,fatA,1,0);
 lod('mid',w>.5?0:0,Math.max(1,w/110),sm(27,46,w),27);lod('far',w>48?0:0,Math.max(1,w/190),sm(80,170,w),112);lod('stubs',mixn(mixn(.56,1.12,sm(3,6,w)),.5,deep)*(1-sm(18,44,w)),Math.max(1,w/14),NOSESHORE.ON.value>0?0:1,NOSESHORE.ON.value>0?2.45:0);
 pall.visible=ar&&deep>=1&&Math.abs((S.trip_at||0)-(MARK.slime+MARK.land)/2)<(MARK.land-MARK.slime)/2;if(ground.parent)ground.parent.remove(ground);
 for(const k in KEEP){const c=w>6?'C':'F',F=parts[k+c];parts[k+(w>6?'F':'C')].visible=false;F.visible=flat&&parts[k].visible;F.geometry.instanceCount=k==='stubs'?(w>6?ROWS:Math.min(ROWS,Math.ceil(N[k]*KEEP[k]))):k==='full'?parts[k].geometry.instanceCount:uFat[k].value.x<=KEEP[k]?Math.ceil(N[k]*KEEP[k]):N[k];if(flat)parts[k].visible=false;}
 {const C=parts.midC,on=ar&&w<60;C.visible=on&&parts.mid.visible;if(C.visible){parts.mid.visible=false;const at=S.trip_at||0,far=U.uRim.value=7*w*(at>MARK.out&&at<MARK.again?1-sm(17,27,w):1);
 let a=0,b=RIM.length;while(a<b){const m=(a+b)>>1;if(RIM[m]<far)a=m+1;else b=m;}C.geometry.instanceCount=Math.min(a,Math.ceil(N.mid*Math.min(1,uFat.mid.value.x)));}}
 const e=ground.material.uniforms.uEdge.value;e.x=w<30?mixn(13,2.2,sm(5,30,w)):mixn(2.2,.5,sm(30,120,w));e.y=e.x+(w<30?9:mixn(9,3,sm(30,120,w)));ground.material.uniforms.uHole.value=L.win(-5.7,-5.8);
 {const at=S.trip_at||0;U.uFlow.value=(BELT.at(at)+(Math.abs(t-at)>.5?8*t:0))%720;}
 uSlime.value=S.carpet_slime*(1-S.carpet_whole*sm(-4.62,-4.35,L.lw))*sm(1.1,2.8,w)*(1-sm(30,62,w));if(slime.parent)slime.parent.remove(slime);for(const m of things)m.visible=uSlime.value>.003&&w<260&&w>3;if(under/w>2.3)for(const m of G.children)if(m.visible){m.visible=false;HIGH.add(m);}
 },
 anchors:{origin:[0,0,0]},labels:[],cam:{default:[0,0,3.6,0,0,0]}});
});
SETS.carpet.prep=()=>MODELS.prep('carpet');
SETS.carpet.world={unit:1e-6,at:WORLD.SITE,lw:[-2.2,-2.6,-12,-12],near:1e-3};
yield;const VIRUS=(()=>{
 const R=65.5,RB=45,RIM=150,MAXB=9,HAND=MARK.gulp,f=v=>Number(v).toFixed(3),sm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t;
 const bend=(th,r)=>mix(r*.5,6.5,sm(.3,2.5,th)),full=r=>Math.PI-Math.asin(9.2/(r+6.5));
 const middle=(th,r,rho)=>rho-(r+rho)*Math.cos(th);
 const SKIN=`
uniform vec4 uB[${MAXB}], uF[${MAXB}], uG[${MAXB}]; uniform vec4 uSk, uVS, uVSz; uniform vec3 uVP; uniform vec4 uVQ;




vec4 skMap(float r0, float R, float th, float rho) {
if (th < 0.02) return vec4(r0, 0.0, 0.0, 1.0);
float a = 0.5 * r0 * r0, ct = cos(th), Ac = R * R * (1.0 - ct), Re = (R + rho) * sin(th);
if (a < Ac) { float ca = 1.0 - a / (R * R), sa = sqrt(max(1.0 - ca * ca, 0.0)); return vec4(R * sa, rho - (R + rho) * ct + R * ca, sa, ca); }
float Af = rho * (Re * th - rho * (1.0 - ct)), b = a - Ac;
if (b < Af) { float ps = th * (1.0 - b / max(Af, 1e-3)); for (int i = 0; i < 3; i++) ps = clamp(ps + (rho * (Re * (th - ps) - rho * (cos(ps) - ct)) - b) / (rho * max(Re - rho * sin(ps), 0.5)), 0.0, th); return vec4(Re - rho * sin(ps), rho - rho * cos(ps), sin(ps), cos(ps)); }
return vec4(sqrt(max(Re * Re + 2.0 * (b - Af), 0.0)), 0.0, 0.0, 1.0);
}

vec2 skLong(vec4 g, float th, float c) { float ct = cos(th), w = max(1.0 - ct, 0.02), t = clamp((c - ct) / w, 0.0, 1.0), L = g.y * smoothstep(1.2, 2.5, th); return vec2(L * t * t * (3.0 - 2.0 * t), 1.0 + L * 6.0 * t * (1.0 - t) / (w * g.x)); }

vec3 skWave(vec2 p) {
float w = 1.0 - smoothstep(330.0, 450.0, length(p)); for (int i = 0; i < ${MAXB}; i++) if (float(i) < uSk.z) w *= smoothstep(70.0, 190.0, length(p - uB[i].xy)); if (w <= 0.0) return vec3(0.0);
vec2 k1 = vec2(0.021, 0.013), k2 = vec2(-0.017, 0.031), k3 = vec2(0.039, -0.022); float a = dot(p, k1) + uT * 0.31, b = dot(p, k2) - uT * 0.23 + 1.7, c = dot(p, k3) + uT * 0.41 + 4.0;
return w * vec3(3.4 * sin(a) + 2.6 * sin(b) + 1.3 * sin(c), 3.4 * cos(a) * k1 + 2.6 * cos(b) * k2 + 1.3 * cos(c) * k3);
}

vec2 vShade(vec3 P, vec3 n) { vec3 d = uVS.xyz - P; float l = max(length(d), 1e-4), t = dot(d, uKey), s = length(d - uKey * t); float sun = t > 0.0 ? 0.16 + 0.84 * smoothstep(0.50 * uVS.w, 1.18 * uVS.w, s) : 1.0, q = min(uVS.w / l, 1.0); return vec2(mix(1.0, sun, uVSz.x), 1.0 - uVSz.x * 0.80 * q * q * clamp(0.35 + 0.65 * dot(n, d / l), 0.0, 1.0)); }
`;
 const SHEAD=`varying vec4 vS; varying vec3 vO, vC1; varying float vCt; flat varying vec3 vTx, vTy, vTz; ${SKIN}
float hs(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }
`;
 const ROW=`
float u = position.x, fi = position.y, what = position.z, layer = normal.y, across = normal.z; int bi = int(normal.x + 0.5); vec4 b = uB[bi], g = uF[bi], G4 = uG[bi]; float sg = uSk.x, Rr = G4.x, th = b.z, rho = b.w, Re = (Rr + rho) * sin(th), open = 1.0; if (g.y > 0.5) { th = 3.14159265; Re = 0.0; }
float rr, y, nr = 0.0, ny = 1.0, s, dep = 0.0;
if (what > 0.5 && what < 1.5) { rr = u < 0.8 ? 450.0 * u / 0.8 : 450.0 * pow(13.33, (u - 0.8) * 5.0); y = 0.0; s = rr; layer = uVSz.w; }
else if (u < 0.5005) { float a = th * u * 2.0; rr = Rr * sin(a); nr = sin(a); ny = cos(a); y = g.x + Rr * ny; s = Re - rho * th * (1.0 - g.y) - Rr * (th - a); dep = 1.0 - a / 3.15; vec2 lg = skLong(G4, th, ny); y += lg.x; { vec2 e = normalize(vec2(nr * lg.y, ny)); nr = e.x; ny = e.y; } if (g.y > 0.5) y -= G4.w * exp(-(th - a) * (th - a) * Rr * Rr / 110.0); }
else if (u <= 0.75) { float ps = th * (1.0 - (u - 0.5) * 4.0) * (1.0 - g.y); rr = max(Re - rho * sin(ps), 0.0); nr = sin(ps); ny = cos(ps); y = rho * (1.0 - ny); s = Re - rho * ps; dep = 0.6 * ps / 3.15 * step(0.5, 1.0 - g.y); }
else if (u <= 1.0) { float k = (u - 0.75) * 4.0; rr = mix(Re, max(g.w, Re + 1.0), k * k * 0.5 + k * 0.5); y = 0.0; s = rr; }
else { rr = u < 1.8 ? mix(max(g.w, Re + 1.0), 450.0, (u - 1.0) / 0.8) : 450.0 * pow(13.33, (u - 1.8) * 5.0); y = 0.0; s = rr; }
bool cap = u < 0.5005 && what != 1.0; if (!cap) rr = min(rr, uSk.w); if (!cap && g.z > 0.0) { float e = g.z * exp(-rr * rr / 110.0); y += e; nr = clamp(e * rr / 55.0, -0.8, 0.8); ny = sqrt(1.0 - nr * nr); }
vec3 mid; vec2 dir;
if (what > 1.5) { float cz = b.y, x = sqrt(max(rr * rr - cz * cz, 0.0)); mid = vec3(b.x + fi * x, sg * y, 0.0); dir = vec2(fi * x, -cz) / max(rr, 1e-3); if (rr < abs(cz)) dir = vec2(0.0, sign(-cz)); vec3 wv = cap ? vec3(0.0) : skWave(mid.xz); mid.y += wv.x; if (rr > 450.0) mid.y -= 0.02 * min(rr - 450.0, 200.0);
vec3 no = vec3(sg * nr * dir.x, ny, 0.0) - vec3(wv.y, 0.0, 0.0); float lo = length(no); no = lo > 0.15 ? no / lo : vec3(0.0, 1.0, 0.0); float ha = 4.8, d = mix(ha, -ha - (uSk.x > 0.0 ? 6.0 * smoothstep(0.3, 1.0, th) * (cap ? 1.0 : 0.0) : 0.0), across) / max(lo, 0.35); p = mid + no * d; n = vec3(0.0, 0.0, 1.0); vS = vec4(s * fi + 0.31 * fi, d * max(lo, 0.35), 2.0, cap ? 1.0 : 0.0); vC1 = no; }
else { dir = vec2(cos(fi), sin(fi)); vec2 c = what > 0.5 ? vec2(0.0) : b.xy; mid = vec3(c.x + dir.x * rr, sg * y, c.y + dir.y * rr); if (u <= 0.75 && what < 0.5) mid.x += G4.z * (y - g.y * g.x); vec3 wv = cap ? vec3(0.0) : skWave(mid.xz); mid.y += wv.x; n = normalize(vec3(sg * nr * dir.x, ny - (cap ? G4.z * nr * dir.x : 0.0), sg * nr * dir.y) - vec3(wv.y, 0.0, wv.z)); p = mid + n * (2.5 * layer); if (rr > 450.0) p.y -= 0.02 * min(rr - 450.0, 200.0); n *= layer; vS = vec4(s, cap ? 1.0 : u < 0.75 && what < 0.5 ? (0.75 - u) * 4.0 : 0.0, what > 0.5 ? 1.0 : 0.0, dep); vC1 = p - vec3(b.x, sg * g.x, b.y); }
vO = p; vCt = g.y > 0.5 && what != 1.0 ? (cap ? 1.0 : 0.0) : 1.0; { mat3 M3 = mat3(modelMatrix); vTx = normalize(M3[0]); vTy = normalize(M3[1]); vTz = normalize(M3[2]); }
`;
 const SBODY=`
if (vCt > 0.002 && vCt < 0.998) discard;
m.n = normalize(vN); float px = fwidth(vO.x) + fwidth(vO.y) + fwidth(vO.z);
if (vS.z > 1.5) {
float y = vS.y, x = vS.x, ay = abs(y), per = 1.06, k = clamp(per / px * 0.9 - 0.9, 0.0, 1.0), up = step(0.0, y); vec3 head = vec3(0.80, 0.47, 0.37), tail = vec3(0.36, 0.17, 0.12), far = mix(tail, head, smoothstep(0.9, 1.9, ay)); float wob = 0.16 * sin(uT * 1.3 + floor(x / per) * 2.4) + 0.12 * sin(floor(x / per) * 7.7);
float i = floor(x / per + 0.5 * up), gx = (fract(x / per + 0.5 * up) - 0.5) * per; vec2 h = vec2(gx, ay - 2.05 - 0.22 * sin(uT * 1.7 + i * 3.1) - 0.18 * sin(i * 12.9)) / 0.60; float q = dot(h, h), ball = 1.0 - smoothstep(0.80, 1.10, q), z = sqrt(max(1.0 - q, 0.0));
float w = abs(fract(x / per * 2.0 + 0.20 * sin(ay * 4.2 + i * 1.7 + uT) + 0.5 * up) - 0.5), leg = smoothstep(0.42, 0.18, w) * (0.55 + 0.30 * ay); vec3 c = mix(mix(tail * (0.35 + 1.15 * leg), head * 0.55, step(1.62, ay)), head * (0.86 + 0.26 * fract(i * 0.618)), ball);
vec3 T = vec3(vC1.y, -vC1.x, 0.0) , nn = normalize(T * h.x * 0.9 + vC1 * (h.y * sign(y) * 0.9) + vec3(0.0, 0.0, z + 0.15)); m.n = normalize(mix(vec3(0.0, 0.0, 1.0), nn, ball * k)); m.col = mix(far, c, k); m.open = 1.0; float cov = max(ball, step(ay, 2.45));
{ float cell = floor(x / 13.0), cx = (cell + 0.3 + 0.4 * hs(vec2(cell, 3.0))) * 13.0, kd = hs(vec2(cell, 9.0)), wd = (1.0 + 1.6 * hs(vec2(cell, 7.0))) * (1.0 + 0.16 * sin(y * 1.3 + kd * 6.0)), on = step(0.40, hs(vec2(cell, 1.0))); vec2 e = vec2((x - cx - 0.12 * y * (kd - 0.5)) / wd, (y - 0.6 * (kd - 0.5)) / (3.2 + 1.1 * kd)); float in_ = (1.0 - smoothstep(0.86, 1.02, sqrt(dot(e * e, e * e)))) * on; m.col = mix(m.col, mix(vec3(0.44, 0.21, 0.22), vec3(0.33, 0.19, 0.30), kd) * (0.8 + 0.3 * hs(vec2(cell, 5.0))), in_); m.n = normalize(mix(m.n, normalize(vec3(T.xy * e.x * 0.85 + vC1.xy * e.y * 0.5, 1.0 - 0.5 * dot(e, e))), in_)); cov = max(cov, in_); }
if (uSk.x > 0.0 && vS.w > 0.5 && y < -2.7) { float bx = x / 3.6, j = floor(bx), e = length(vec2((fract(bx) - 0.5) * 3.6, y + 5.6 + 0.5 * sin(j * 5.0)) / vec2(1.75, 2.2)), o = 1.0 - smoothstep(0.86, 1.04, e); m.col = mix(vec3(0.10, 0.05, 0.05), vec3(0.62, 0.32, 0.20) * (0.85 + 0.3 * fract(j * 0.37)), o); cov = o; m.n = normalize(vec3(0.0, 0.0, 1.0)); }
cov = mix(step(ay, 2.62), cov, k); fxCov *= cov; m.rough = 0.6; m.wrap = 0.3; vec2 sh = vShade(vP, m.n); m.sun *= mix(1.0, sh.x, 0.6); m.open *= mix(1.0, sh.y, 0.5);
} else {
if (vO.z > 0.02) discard;
if (vS.z > 0.5) { float gap = 1e4; for (int i = 0; i < ${MAXB}; i++) if (float(i) < uSk.z && uF[i].y < 0.5) gap = min(gap, length(vO.xz - uB[i].xy) - uF[i].w + 3.0); fxCov *= fxEdge(gap); fxCov *= 1.0 - smoothstep(0.72, 0.99, length(vO.xz) / uSk.w); if (fxCov < 0.004) discard; }

vec3 a = uSk.x > 0.0 ? abs(vN) : abs(vC1); if (vS.y < 0.5) a = vec3(0.0, 1.0, 0.0); int ch = a.y > max(a.x, a.z) ? 0 : a.x > a.z ? 1 : 2; vec2 cp = ch == 0 ? vC1.xz : ch == 1 ? vC1.zy : vC1.xy, fl = vO.xz; vec3 A1 = ch == 1 ? vTz : vTx, A2 = ch == 0 ? vTz : vTy; float near = clamp(1.7 - px * 0.7, 0.0, 1.0);
vec4 gn = texture(uGrain, vec3(fl * 0.030, 4.0)), gw = texture(uGrain, vec3(fl.yx * 0.0121 + 0.3, 5.0)); float big = ns(fl * 0.021 + 3.0); vec2 dx = dFdx(cp), dy = dFdy(cp);
if (vS.y > 0.002) { gn = mix(gn, textureGrad(uGrain, vec3(cp * 0.030, 4.0), dx * 0.030, dy * 0.030), vS.y); gw = mix(gw, textureGrad(uGrain, vec3(cp.yx * 0.0121 + 0.3, 5.0), dx.yx * 0.0121, dy.yx * 0.0121), vS.y); big = mix(big, ns(cp * 0.021 + 7.0), vS.y); }
float h = gn.b, w = gw.b;
float mott = ns(fl * 0.052 + uT * 0.03); m.col = mix(vec3(0.53, 0.235, 0.19), vec3(0.78, 0.43, 0.32), 0.55 * big + 0.45 * mott); m.col *= (1.0 + 0.75 * (h - 0.5) * near + 0.55 * (w - 0.5)) * mix(1.0, 0.86 + 0.26 * ns(fl * 0.0085 + 5.0), 1.0 - vS.y);
{ float far = smoothstep(230.0, 430.0, length(fl)) * step(0.5, vS.z); if (far > 0.0) { vec2 q = vec2(fl.x / 11.0, fl.y / 46.0); float ro = floor(q.x), c0 = hs(vec2(ro, 1.7)); q.y += c0 * 9.0; vec2 id = vec2(ro, floor(q.y)); float h1 = hs(id), h2 = hs(id + 31.0), y = fract(q.y), x = (fract(q.x) - 0.5 - 0.5 * (h1 - 0.5)) * 11.0 + 2.5 * (h2 - 0.5) * (1.0 - y), wx = 0.75 + 0.5 * px; float tall = 0.25 + 0.6 * h2, st = smoothstep(wx, wx * 0.4, abs(x)) * step(1.0 - y, tall) * min(1.4 / wx, 1.0), tp = smoothstep(2.6 + px, 1.2, length(vec2(x + 1.6 * sin(y * 40.0 + h1 * 9.0), (fract((1.0 - y) * 9.0) - 0.5) * 4.6))) * step(1.0 - y, tall) * step(0.3 * tall, 1.0 - y) * min(2.2 / (1.2 + px), 1.0); m.col = mix(m.col, vec3(0.70, 0.40, 0.31) * 0.72, 0.55 * st * far); m.col = mix(m.col, vec3(0.95, 0.66, 0.36), 0.70 * tp * far); } }
m.n = normalize(m.n - (A1 * (gn.r - 0.5) + A2 * (gn.g - 0.5)) * (0.9 * near) - (A2 * (gw.r - 0.5) + A1 * (gw.g - 0.5)) * 0.8);
if (uSk.x > 0.0) m.col = mix(m.col, vec3(0.42, 0.105, 0.20) * (0.8 + 0.5 * big), 0.86 * vS.y * step(vS.z, 0.5));
m.rough = 0.62 - 0.10 * h; m.wrap = 0.35; vec2 s = vShade(vP, m.n); if (uSk.x > 0.0) s = mix(s, vec2(1.0), vS.y); m.sun *= s.x; m.open *= s.y * (1.0 - 0.55 * vS.w); m.sun *= 1.0 - 0.25 * vS.w; if (vN.y < -0.2 && vS.z < 0.5 && uSk.x < 0.0) { m.col *= vec3(0.8, 0.72, 0.78); }
}
`;
 const nz=(t,s)=>(Math.sin(t*.83+s)+.7*Math.sin(t*1.37+2.1*s)+.5*Math.sin(t*2.29+3.7*s)+.28*Math.sin(t*4.1+5.3*s))/1.6,loose=u=>1-.93*sm(.14,.4,u);
 const euler=(e,u,t,anti)=>{const free=loose(u);return e.set(.5+1.1*Math.sin(u*13)*free+.22*free*nz(t*.55,1.2)+.02*nz(t,4),.9-2.4*Math.min(u,.4)+.30*free*nz(t*.5,3.3)+.02*nz(t,6),-4.2*(Math.min(u,.4)-.4)+.22*free*nz(t*.6,7.7)+.018*nz(t,8)-1.6*sm(.7,1,anti));};
 return{R,RB,RIM,MAXB,HAND,sm,mix,bend,full,middle,SKIN,SHEAD,ROW,SBODY,nz,loose,euler};
})();
SETS.virus=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('virus');if(late())yield;const f=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS.virus.world);if(late())yield;const G=L.g;if(late())yield;const{R,RB,RIM,MAXB,HAND,sm,mix,bend,full,middle,SKIN,SHEAD,ROW,SBODY,nz,loose,euler}=VIRUS;if(late())yield;const M=MODELS.meta('virus');if(late())yield;
 f.fog(4.5,.13);if(late())yield;f.gain(1.12,1.0,.55,1.06);if(late())yield;f.uDeep.value=1;if(late())yield;
 const rnd=s=>()=>{s=Math.imul(s,48271)%2147483647;return(s&0xffffff)/16777216;};if(late())yield;const u1=v=>({value:v});if(late())yield;const V4=(a,b,c,d)=>new THREE.Vector4(a,b,c,d);if(late())yield;const sq=c=>FX.lin(c).map(x=>Math.round(255*Math.sqrt(Math.min(1,x))));if(late())yield;const add=(g,m,to=G)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;to.add(e);return e;};if(late())yield;
 const NEAR=1;if(late())yield;const NO=5;if(late())yield;const SNIP=MARK.snip;if(late())yield;const sec=v=>v.toFixed(3);if(late())yield;
 const U={uCut:FLUIN.cut,uG:{value:Array.from({length:MAXB},()=>V4(R,0,0,0))},uO:{value:Array.from({length:NO},()=>V4(0,0,0,30))},uOq:{value:Array.from({length:NO},()=>V4(0,0,0,1))},uOl:{value:Array.from({length:NO},()=>V4(0,1,0,0))},uB:{value:Array.from({length:MAXB},()=>V4(0,0,0,30))},uF:{value:Array.from({length:MAXB},()=>V4(0,0,0,RIM))},uSk:{value:V4(-1,R,1,6000)},uVS:{value:V4(0,9,0,.1)},uVSz:{value:V4(1,0,0,0)},uVP:{value:new THREE.Vector3(0,80,0)},uVQ:{value:V4(0,0,0,1)},
 uGo:{value:V4(0,0,0,0)},uSize:{value:V4(1,1,1,0)}};if(late())yield;
 const HEAD=`
#ifdef attribute
attribute vec4 iTo; uniform float uKind; uniform vec4 uCut, uGo, uSize, uO[${NO}], uOq[${NO}], uOl[${NO}];
${SKIN}
float vHash(float x) { return fract(sin(x * 91.7) * 4371.13); }
vec3 vTrem(float s) { return vec3(sin(uT * 1.9 + s * 41.0) + 0.6 * sin(uT * 3.1 + s * 77.0), sin(uT * 2.3 + s * 63.0) + 0.6 * sin(uT * 3.7 + s * 19.0), sin(uT * 2.1 + s * 97.0) + 0.6 * sin(uT * 2.9 + s * 53.0)); }
#endif
`;if(late())yield;
 const MOVE=`
float aSun = 1.0, aSky = 1.0; vec3 upL = vec3(0.0);
if (uKind < 0.5) {
if (iPos.w > 0.0 && length(iPos.xyz) > 1.0) { float h = p.y / 13.6; aSky = mix(0.16, 1.0, smoothstep(0.10, 0.86, h)); aSun = mix(0.05, 1.0, smoothstep(0.34, 0.90, h)); vec3 w = vTrem(tint.a); p.xz += p.y * 0.012 * w.xz * h; }
else { aSky = 0.62; aSun = 0.42; ${FLUIN.EDGE} }
}
else if (uKind < 1.5) {
float H = iPos.y, big = iPos.w * uSize.x, seed = tint.a; vec2 c = uB[0].xy, d0 = iPos.xz - c; float r0 = length(d0); vec2 dir = d0 / max(r0, 1e-3); vec3 Fo, up; bool held = iTo.w > 0.5, strand = iTo.w > 5.0; if (strand && uSk.x < 0.0) big = 0.0;
float th = uB[0].z, rho = uB[0].w, Re = (uSk.y + rho) * sin(th);
if (uSk.x < 0.0 && uF[0].y < 0.5) { vec4 s = held ? skMap(r0, uSk.y, th, rho) : vec4(sqrt(r0 * r0 + Re * Re * smoothstep(0.0, 0.7, th)), 0.0, 0.0, 1.0); Fo = vec3(c.x + dir.x * s.x, -s.y + 2.0 * s.w, c.y + dir.y * s.x); up = normalize(vec3(-dir.x * s.z, s.w, -dir.y * s.z)); if (held && th > 0.6) big *= 1.0 - smoothstep(0.6, 1.3, th); }
else { Fo = vec3(iPos.x, 2.0, iPos.z); up = vec3(0.0, 1.0, 0.0); if (held && !strand && uF[0].y > 0.5) big = 0.0; }
for (int i = 0; i < ${MAXB}; i++) if (uSk.x > 0.0 && !strand && float(i) < uSk.z) { vec2 e = Fo.xz - uB[i].xy; float l = length(e), hole = (uG[i].x + uB[i].w) * sin(uB[i].z) + 6.0; if (uB[i].z > 0.05 && uF[i].y < 0.5) Fo.xz = uB[i].xy + e / max(l, 1e-3) * sqrt(l * l + hole * hole); }
vec3 wv = skWave(Fo.xz); Fo.y += wv.x; up = normalize(up - vec3(wv.y, 0.0, wv.z)); vec3 tr = vTrem(seed);
if (H < 0.5) {
vec3 t = normalize(up + 0.035 * tr); vec3 sx = fxTurn(iQuat, vec3(1.0, 0.0, 0.0)); sx = normalize(sx - t * dot(sx, t)); vec3 sz = cross(sx, t); aSky = mix(0.45, 1.0, smoothstep(0.0, 9.0, p.y)); p *= big; p = Fo + sx * p.x + t * p.y + sz * p.z; n = sx * n.x + t * n.y + sz * n.z;
} else {
H *= big; bool tip = aBake.z > 0.5; vec3 pkA = vec3(0.0); vec3 lean = vec3(vHash(seed + 0.1) - 0.5, 0.0, vHash(seed + 0.3) - 0.5); vec3 T = Fo + H * (up * 0.90 + lean * 0.9 + 0.10 * tr + vec3(0.10 + 0.5 * smoothstep(0.72, 0.95, uGo.y), 0.0, 0.0)), C = Fo + H * 0.55 * (up + lean * 0.25 + 0.03 * tr); float hold = 0.0, cutK = -1.0;
if (held) { vec3 pk = uVP + fxTurn(uVQ, iTo.xyz); pkA = pk; float l = length(pk - Fo); hold = (1.0 - smoothstep(1.02, 1.22, l / H)) * uVSz.y; if (strand) { cutK = uGo.z - (iTo.w - 10.0 + ${sec(SNIP)}); hold = tip ? 1.0 : cutK < 0.0 ? 1.0 : exp(-7.0 * cutK) * cos(14.0 * cutK); } vec3 side = normalize(cross(pk - Fo, vec3(0.3, 0.2, 1.0))); float slack = sqrt(max(H * H - l * l, 0.0)); T = mix(T, pk, hold); C = mix(C, mix(Fo, pk, 0.55) + side * (slack * 0.45 * (vHash(seed + 0.7) > 0.5 ? 1.0 : -1.0)) + up * (0.12 * H), hold); }
vec3 e = T - uVP; float l = length(e), rr = mix(64.0, 34.0, smoothstep(0.7, 1.7, th)); if (l < rr && hold < 0.99 && uSk.x < 0.0) T = mix(uVP + e / max(l, 1e-3) * rr, T, hold); e = C - uVP; l = length(e); if (l < rr && uSk.x < 0.0) C = uVP + e / max(l, 1e-3) * rr;
float v = p.y * iPos.w / max(iPos.y * iPos.w, 1e-3), w = 1.0 - v; vec3 B = w * w * Fo + 2.0 * w * v * C + v * v * T, t = normalize(2.0 * w * (C - Fo) + 2.0 * v * (T - C) + vec3(0.0, 1e-3, 0.0)), sx = fxTurn(iQuat, vec3(1.0, 0.0, 0.0)); sx = normalize(sx - t * dot(sx, t)); vec3 sz = cross(sx, t);
float px = p.x * big, pz = p.z * big; if (strand) { float k = tip ? 0.9 : 1.6; px *= k; pz *= k; } if (tip && v > 0.9) { px *= 1.0 + 0.45 * hold; pz *= 1.0 + 0.45 * hold; } px += 0.10 * length(p.xz) * sin(uT * 2.7 + p.y * 0.9 + seed * 60.0) * big; p = B + sx * px + sz * pz; n = sx * n.x + t * n.y + sz * n.z;
if (tip && cutK > 0.0) { p = mix(pkA, p, 1.0 - smoothstep(0.5, 1.4, cutK)) + cutK * vec3(9.0 * (vHash(seed) - 0.3), -7.0, 11.0); }
if (tip && iTo.w < 0.0) { float k = max(uGo.z + iTo.w, 0.0); p += k * vec3(iTo.x, iTo.y, iTo.z) * (1.0 - 0.06 * min(k, 6.0)) + min(k, 1.0) * 1.6 * tr; }
aSky = vBake.x; vBake.x = 1.0; vBake.z = tip ? 1.0 : 0.35; if (tip) vCol.a = 0.42; if (hold > 0.0) { aSky = mix(aSky, 1.0, hold); vCol.rgb *= 1.0 + (tip ? 0.32 : 0.22) * hold; }
}
}
#ifdef NEVER
else if (uKind < 2.5) {
float h = p.y / 13.6; aSky = mix(0.22, 1.0, smoothstep(0.05, 0.85, h)); aSun = mix(0.15, 1.0, smoothstep(0.3, 0.9, h)); vec3 Fo, up; float big = iPos.w * uSize.y;
if (iPos.z < -0.5) { Fo = vec3(iPos.x, 2.0, iPos.y); vec3 wv = skWave(Fo.xz); for (int i = 0; i < ${MAXB}; i++) if (float(i) < uSk.z && uF[i].y < 0.5) { vec2 e = Fo.xz - uB[i].xy; float hole = 2.0 * uG[i].x; big *= smoothstep(hole, hole + 6.0, length(e)); } Fo.y += wv.x; up = normalize(vec3(-wv.y, 1.0, -wv.z)); }
else { int i = int(iPos.z + 0.5); vec4 b = uB[i], g = uF[i]; vec4 s; vec2 dir = vec2(cos(iPos.y), sin(iPos.y)); vec4 G4 = uG[i]; float th = b.z; if (g.y > 0.5) { th = 3.14159; float ca = 1.0 - iPos.x * iPos.x / (2.0 * G4.x * G4.x), sa = sqrt(max(1.0 - ca * ca, 0.0)); s = vec4(G4.x * sa, g.x + G4.x * ca, sa, ca); } else s = skMap(iPos.x, G4.x, b.z, b.w); if (0.5 * iPos.x * iPos.x < G4.x * G4.x * (1.0 - cos(th))) { vec2 lg = skLong(G4, th, s.w); s.y += lg.x; s.zw = normalize(vec2(s.z * lg.y, s.w)); } up = vec3(dir.x * s.z, s.w, dir.y * s.z); Fo = vec3(b.x + dir.x * s.x + G4.z * (s.y - g.y * g.x), s.y, b.y + dir.y * s.x) + up * 2.0; }
up = normalize(up + 0.04 * vTrem(tint.a) + 0.16 * vec3(vHash(tint.a) - 0.5, vHash(tint.a + 0.5) - 0.5, vHash(tint.a + 0.2) - 0.5)); vec3 sx = fxTurn(iQuat, vec3(1.0, 0.0, 0.0)); sx = normalize(sx - up * dot(sx, up)); vec3 sz = cross(sx, up); p *= big; p = Fo + sx * p.x + up * p.y + sz * p.z; n = sx * n.x + up * n.y + sz * n.z;
}
else if (uKind < 3.5) {
float k = clamp((uGo.y / 0.7 - iTo.w) / 0.34, 0.0, 1.0), e = 1.0 - k, near = 1.0 - e * e * (3.0 - 2.0 * e); e *= e; vec3 tr = vTrem(tint.a); vec4 far = normalize(vec4(sin(uT * 0.31 + tint.a * 40.0), sin(uT * 0.23 + tint.a * 90.0), cos(uT * 0.27 + tint.a * 70.0), 0.6)); far *= sign(dot(far, iQuat) + 1e-5); vec4 qq = normalize(mix(far, iQuat, smoothstep(0.35, 1.0, k)));
p = iPos.xyz + iTo.xyz * e + tr * (0.35 + 5.0 * (1.0 - near)) + fxTurn(qq, p + vec3(0.0, 0.0, 0.0)); n = fxTurn(qq, n); aSky = 0.92;
}
else if (uKind < 4.5) {
vec3 c = iTo.xyz, o = normalize(c); float a = acos(clamp(-o.y, -1.0, 1.0)), seed = iTo.w, k = clamp((uB[0].z - a * 0.92 - 0.02 - 0.12 * seed) / 0.42, 0.0, 1.0); if (uF[0].y > 0.5) k = 1.0; float off = clamp((uGo.z - ${sec(HAND-1.35)} - 0.75 * seed) / 0.55, 0.0, 1.0) * step(${sec(HAND-1.7)}, uGo.z), e = 1.0 - k; if (uGo.x > 0.999 && uGo.z < ${sec(HAND-1.7)}) off = 0.0; e = e * e; vec3 q3 = p - c; vec4 tq = normalize(vec4(sin(seed * 40.0), cos(seed * 70.0), sin(seed * 90.0), 0.35)); tq = normalize(mix(vec4(0.0, 0.0, 0.0, 1.0), tq, 0.8 * e + 0.8 * off));
float sz = smoothstep(0.0, 0.25, k) * (1.0 - smoothstep(0.35, 1.0, off)); q3 = fxTurn(tq, q3) * sz; n = fxTurn(tq, n); p = uVP + c + q3 + normalize(o + vec3(0.0, -0.9, 0.0)) * (52.0 * e) + o * (26.0 * off * off) + 0.35 * vTrem(seed) * (1.0 + 4.0 * e); aSky = vBake.x * mix(1.0, 0.7, e); vBake.x = 1.0; if (sz < 0.02) on = 0.0; p.y = min(p.y, -5.0 - uF[0].z * exp(-dot(p.xz, p.xz) / 110.0) + 0.04 * p.y);
}
#endif
else if (uKind < 5.5) { p = iPos.xyz + fxTurn(iQuat, p * iPos.w * smoothstep(0.0, 0.7, uSize.z)) + 0.5 * vTrem(floor(tint.a * 200.0) * 0.005); n = fxTurn(iQuat, n); aSky = p.y > 4.0 ? 1.0 : 0.35 + 0.65 * smoothstep(-330.0, -10.0, p.z); aSun = aSky; }
#ifdef NEVER
else if (uKind < 6.5) { float k = smoothstep(iTo.w, iTo.w + 0.55, uGo.w), e = 1.0 - k; vec4 b = uB[0], g = uF[0]; vec4 qq = normalize(mix(normalize(vec4(0.5, 0.2, 0.6, 0.6)), iQuat, k)); vec3 at0 = vec3(b.x, (uG[0].x + b.w) * (-cos(b.z)) + b.w, b.y); p = at0 + iPos.xyz + iTo.xyz * e + fxTurn(qq, p) + 0.4 * vTrem(iTo.w); n = fxTurn(qq, n); aSky = 0.8; }
#endif
else {
int i = int((uKind < 7.5 ? iPos.x : iPos.z) + 0.5); vec4 o = uO[i], l = uOl[i], G4 = vec4(o.w, l.x, 0.0, 0.0); vec3 d = uKind < 7.5 ? normalize(p) : vec3(sqrt(1.0 - iPos.x * iPos.x) * cos(iPos.y), iPos.x, sqrt(1.0 - iPos.x * iPos.x) * sin(iPos.y)); vec2 lg = skLong(G4, 3.14159, d.y); vec3 c = vec3(d.x * o.w, d.y * o.w + lg.x - 0.5 * l.x, d.z * o.w), u = normalize(vec3(d.x * lg.y, d.y, d.z * lg.y)); c.x += l.z * c.y * c.y / 100.0;
if (uKind < 7.5) { p = c; n = u; aSky = 0.62; aSun = 0.42; }
else { float h = p.y / 13.6; aSky = mix(0.22, 1.0, smoothstep(0.05, 0.85, h)); aSun = mix(0.15, 1.0, smoothstep(0.3, 0.9, h)); vec3 up = normalize(u + 0.16 * vec3(vHash(tint.a) - 0.5, vHash(tint.a + 0.5) - 0.5, vHash(tint.a + 0.2) - 0.5)), sx = fxTurn(iQuat, vec3(1.0, 0.0, 0.0)); sx = normalize(sx - up * dot(sx, up)); vec3 sz = cross(sx, up); p *= iPos.w; p = c + sx * p.x + up * p.y + sz * p.z; n = sx * n.x + up * n.y + sz * n.z; }
aSky *= 0.8; aSun *= 0.8;
p = o.xyz + fxTurn(uOq[i], p * l.y); n = fxTurn(uOq[i], n); upL = fxTurn(uOq[i], u);
}
if (uKind > 0.5) { at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0); }
`;if(late())yield;
 const LAST=`
{ float v = 1.0; if (uKind < 0.5 || (uKind > 2.5 && uKind < 3.5)) { vec3 c = (W * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float r = max(length(vP - c), 1e-5), d = dot((vP - c) / r, uKey), sd = smoothstep(-0.30, 0.34, d + 0.12); aSun *= uSk.x > 0.0 ? mix(sd, 1.0, 0.5) : sd; aSky *= 0.62 + 0.38 * smoothstep(-0.9, 0.6, d); if (uSk.x < 0.0) { vec3 o = (vP - c) / r; aSky *= mix(1.0, 0.45, uVSz.z * smoothstep(0.35, -0.9, o.y)); } }
else if (uKind < 2.5) { vec2 s = vShade(vP, vN); if (uKind < 1.5 && iTo.w > 0.5) s = mix(s, vec2(1.0), 0.6 * uVSz.y); aSun *= s.x; aSky *= s.y; if (uKind > 1.5 && iPos.z > -0.5) { vec3 c = (uSI * modelMatrix * vec4(uB[int(iPos.z + 0.5)].x, uF[int(iPos.z + 0.5)].x, uB[int(iPos.z + 0.5)].y, 1.0)).xyz; aSun *= smoothstep(-0.35, 0.3, dot(normalize(vP - c), uKey) + 0.1); } }
else if (uKind > 6.5) { float d = dot(normalize(mat3(uSI) * mat3(modelMatrix) * upL), uKey); aSun *= smoothstep(-0.35, 0.30, d + 0.1); aSky *= 0.62 + 0.38 * smoothstep(-0.9, 0.6, d); }
vBake.x *= aSky; vBake.y *= aSun; }
`;if(late())yield;
 const solid=(geo,kind,o={})=>{const m=FX.solid(set,Object.assign({geo,rough:.62,wrap:.42,near:0,flat:true,thin:1e-9,grain:{tile:4,scale:.034,bump:0,col:0},head:HEAD,move:MOVE,last:LAST,uniforms:{...U,uKind:u1(kind)}},o));return m;};if(late())yield;
 const v=new THREE.Group();if(late())yield;G.add(v);if(late())yield;const SP=MOL.arr('mol_flu','spikes');if(late())yield;const NS=SP.length/10;if(late())yield;const carry=[1,1,1];if(late())yield;
 const env=add(FX.inst(MODELS.geo('virus','envelope',0),1),null,v);if(late())yield;env.geometry.attributes.iPos.array.set([0,0,0,1]);if(late())yield;env.material=solid(env.geometry,0,{rough:.55,grain:{tile:4,scale:.034,bump:.9,col:.7}});if(late())yield;
 const LOD=[['ha',0],['ha',1],['ha',2],['na',0],['na',1],['na',2]].map(([n,l])=>{const g=FX.inst(MOL.geo('mol_flu',n,l),n==='ha'?344:48),e=add(g,null,v);e.material=solid(g,0);for(const k of['iPos','iQuat','iTint'])g.attributes[k].setUsage(THREE.DynamicDrawUsage);return{g,e,P:g.attributes.iPos.array,Q:g.attributes.iQuat.array,C:g.attributes.iTint.array,n:0};});if(late())yield;
 const TINT=new Uint8Array(4*NS);if(late())yield;yield*(function*(){for(let i=0;i<NS;i++){if(late())yield;const a=SP[10*i+8],b=SP[10*i+9];const na=SP[10*i+7];TINT.set([255-26*a,255-26*a-(na?14:34)*b,255-26*a-(na?24:20)*(1-b),255*b],4*i);}})();if(late())yield;
 const DIR=new Float32Array(3*NS);if(late())yield;yield*(function*(){for(let i=0;i<NS;i++){if(late())yield;const l=Math.hypot(SP[10*i],SP[10*i+1],SP[10*i+2]);for(let k=0;k<3;k++){if(late8())yield;DIR[3*i+k]=SP[10*i+k]/l;}}})();if(late())yield;
 function sort(ex,ey,ez,fine,nb){
 for(let k=0;k<6;k++)LOD[k].n=0;
 for(let i=0;i<NS;i++){const c=DIR[3*i]*ex+DIR[3*i+1]*ey+DIR[3*i+2]*ez;if(c<-.52)continue;let big=1;if(FLUIN.th>.01){big=FLUIN.near(DIR,3*i);if(big<.02)continue;}if(nb){const a=Math.acos(Math.max(-1,Math.min(1,DIR[3*i]*nb[0]+DIR[3*i+1]*nb[1]+DIR[3*i+2]*nb[2])));big=1-sm(nb[3]-.42,nb[3]-.26,a);if(big<.02)continue;if(SP[10*i+7])big*=1+nb[5];}const o=LOD[(SP[10*i+7]?3:0)+(fine>19?2:fine>9?(c>fine-9.8?1:2):c>fine+.5*FLUIN.fine?0:c>.2?1:2)],j=4*o.n++;for(let k=0;k<3;k++)o.P[j+k]=nb?DIR[3*i+k]*nb[4]:SP[10*i+k];o.P[j+3]=big;for(let k=0;k<4;k++){o.Q[j+k]=SP[10*i+3+k];o.C[j+k]=TINT[4*i+k];}}
 for(let k=0;k<6;k++){const o=LOD[k],A=o.g.attributes;o.g.instanceCount=o.n;o.e.visible=o.n>0;A.iPos.needsUpdate=A.iQuat.needsUpdate=A.iTint.needsUpdate=true;}
 }
 const WAY_=[[0,-70,205,-60],[.06,34,142,-34],[.12,-16,112,-30],[.17,14,98,-26],[.2,27,87,-24],[.26,13,82,-23],[.33,5,78,-22],[.4,0,75,-21]];if(late())yield;const pos=[0,0,0];if(late())yield;const Q=new THREE.Quaternion();if(late())yield;const q1=new THREE.Quaternion();if(late())yield;const Qi=new THREE.Quaternion();if(late())yield;const ax=new THREE.Vector3();if(late())yield;const eul=new THREE.Euler();if(late())yield;const eye=new THREE.Vector3();if(late())yield;
 function pit(u){const x=Math.min(1,Math.max(0,(u-.43)/.5)),th=full(R)*mix(x,sm(0,1,x),.45),rho=bend(th,R);return[th,rho];}
 function pose(u,t,anti){
 let i=0;while(i<WAY_.length-2&&WAY_[i+1][0]<=u)i++;const a=WAY_[Math.max(0,i-1)],b=WAY_[i],c=WAY_[i+1],d=WAY_[Math.min(WAY_.length-1,i+2)],x=Math.min(1,Math.max(0,(u-b[0])/(c[0]-b[0]))),x2=x*x,x3=x2*x,h=c[0]-b[0],sb=i?h/(c[0]-a[0]):.5,sc=h/(d[0]-b[0]);
 for(let k=1;k<4;k++){const m0=i?(c[k]-a[k])*sb:c[k]-b[k],m1=(d[k]-b[k])*sc;pos[k-1]=(2*x3-3*x2+1)*b[k]+(x3-2*x2+x)*m0+(3*x2-2*x3)*c[k]+(x3-x2)*m1;}
 const[th,rho]=pit(u),w=sm(.4,.52,u);pos[1]=mix(pos[1],-middle(th,R,rho),w);pos[2]=mix(pos[2],0,sm(.42,.7,u));pos[0]=mix(pos[0],0,w);
 const jt=(5.2*loose(u)+.3)*(1-.75*w)*FLUIN.still;if(anti>0){const g=sm(.72,1,anti),bump=Math.sin(Math.PI*sm(.42,.62,anti))+.8*Math.sin(Math.PI*sm(.6,.78,anti));pos[0]=mix(pos[0],-4,sm(0,.3,anti))+6*bump+300*g*g;pos[1]=mix(pos[1],92,sm(0,.3,anti))-13*bump+66*g;pos[2]=mix(pos[2],-30,sm(0,.3,anti))-40*g;}
 pos[0]+=jt*nz(t,.3);pos[1]+=jt*.8*nz(t,2.9);pos[2]+=jt*.7*nz(t,5.1);
 Q.setFromEuler(euler(eul,u,t,anti));FLUIN.hold(Q,u);
 }
 function merged(list){
 let nv=0,ni=0;for(const c of list){nv+=c.geo.attributes.position.count;ni+=c.geo.index.count;}
 const g=new THREE.BufferGeometry(),P=new Float32Array(3*nv),N=new Int16Array(2*nv),C=new Uint8Array(4*nv),B=new Uint8Array(4*nv),A=new Float32Array(4*nv),Qa=new Int16Array(4*nv),T=new Uint8Array(4*nv),O=new Float32Array(4*nv),I=new Uint32Array(ni);let v0=0,i0=0;
 return{*run(){
 for(const c of list){
 const a=c.geo.attributes,n=a.position.count,[lo,sz]=c.geo.userData.box,p=a.position.array,ix=c.geo.index.array,to=c.to||[0,0,0,0];
 for(let i=0;i<n;i++){if(i&&!(i&1023))yield;const j=v0+i;for(let k=0;k<3;k++)P[3*j+k]=lo[k]+sz[k]*p[3*i+k]/65535;N[2*j]=a.aN.array[2*i];N[2*j+1]=a.aN.array[2*i+1];for(let k=0;k<4;k++){C[4*j+k]=a.aCol.array[4*i+k];B[4*j+k]=a.aBake.array[4*i+k];A[4*j+k]=c.at[k];Qa[4*j+k]=Math.round(32767*c.q[k]);T[4*j+k]=c.tint[k];O[4*j+k]=to[k];}}
 for(let i=0;i<ix.length;i++)I[i0+i]=ix[i]+v0;v0+=n;i0+=ix.length;yield;
 }
 const at=(k,a,n,norm)=>g.setAttribute(k,new THREE.BufferAttribute(a,n,norm));at('position',P,3);at('aN',N,2,true);at('aCol',C,4,true);at('aBake',B,4,true);at('iPos',A,4);at('iQuat',Qa,4,true);at('iTint',T,4,true);at('iTo',O,4);g.setIndex(new THREE.BufferAttribute(I,1));g.userData={box:[[0,0,0],[1,1,1]]};
 },g};
 }
 const stand=[];if(late())yield;const r=rnd(4177);if(late())yield;const yaw=()=>{const a=r()*Math.PI;return[0,Math.sin(a),0,Math.cos(a)];};if(late())yield;const spots=[];if(late())yield;const free=(x,z,d)=>{for(const s of spots)if((s[0]-x)**2+(s[1]-z)**2<((s[2]+d)*.5)**2)return false;return true;};if(late())yield;const tone=(a,b)=>{const s=255-38*r();return[s,s-a*r(),s-b*r(),255*r()];};if(late())yield;
 yield*(function*(){for(let i=0,n=0;i<4000&&n<62;i++){if(late())yield;const z=-4-330*Math.pow(r(),1.35),x=(r()-.5)*(430-z*.9),d=Math.hypot(x,z);if(d<62||d>440||!free(x,z,25))continue;const k=r(),name=k<.22?'tfr':k<.42?'integrin':k<.64?'egfr':k<.82?'mhc':'cadherin';spots.push([x,z,21]);stand.push({geo:MODELS.geo('virus',name,z>-34?0:1),at:[x,0,z,1],q:yaw(),tint:tone(20,26),to:[0,0,0,0]});n++;}})();if(late())yield;
 const PK=MOL.meta('mol_flu').pockets.map(([x,y,z])=>{const l=Math.hypot(x,z),k=1+1.3/l;return[x*k,y+.3,z*k];});if(late())yield;const aims=[];if(late())yield;
 const pocketAt=(i,k)=>{ax.set(...PK[k]).applyQuaternion(q1.set(SP[10*i+3],SP[10*i+4],SP[10*i+5],SP[10*i+6]));return[ax.x+SP[10*i],ax.y+SP[10*i+1],ax.z+SP[10*i+2]];};if(late())yield;
 yield*(function*(){for(const[u,n,wide]of[[.4,19,46],[.30,7,60],[.235,5,64]]){if(late())yield;
 pose(u,3.7,0);const cand=[];for(let i=0;i<NS;i++){if(late8())yield;if(!SP[10*i+7])for(let k=0;k<3;k++){if(late8())yield;const l=pocketAt(i,k);ax.set(l[0],l[1],l[2]).applyQuaternion(Q);const x=ax.x+pos[0],y=ax.y+pos[1],z=ax.z+pos[2],d=Math.hypot(x-pos[0],z-pos[2]);if(y<pos[1]-24&&d<wide+6&&z<(u===.4?15:4))cand.push([d+(z<-34?14:0),x,y,z,l,i]);}}
 cand.sort((a,b)=>a[0]-b[0]);let got=0;const row=[];if(u===.4)for(const x0 of[-4,9,-16,21,-27,32,-37,42,-47,48]){if(late8())yield;let best=null,d0=1e9;for(const c of cand){if(late8())yield;const d=Math.abs(c[1]-x0)*1.2+Math.abs(c[3]-7)*.7+Math.max(0,Math.hypot(c[2]-2,c[3]+2.5)-31)*3;if(d<d0&&d<16&&!row.some(e=>e[5]===c[5])){d0=d;best=c;}}if(best)row.push(best);}
 for(const[,x,y,z,l,i]of[...row,...cand]){if(late8())yield;if(got>=n)break;if(aims.some(e=>e[1]===i))continue;const side=(x-pos[0])*.22,fx=x+side+(r()-.5)*9,fz=Math.min(-2.5,z+(r()-.5)*10),dist=Math.hypot(x-fx,y-2,z-fz);if(dist>36||!free(fx,fz,6))continue;aims.push([l,i]);got++;spots.push([fx,fz,7]);const tall=dist>17,name=tall?(r()<.5?'tree0':'tree1'):'fork0',h0=name==='tree0'?27:name==='tree1'?21:11,s=Math.min(1.35,dist*(1.03+.10*r())/h0);stand.push({geo:MODELS.geo('virus',name,0),at:[fx,h0,fz,s],q:yaw(),tint:tone(10,22),to:[...l,1]});}
 }})();if(late())yield;
 yield*(function*(){for(let i=0,n=0;i<14000&&n<420;i++){if(late())yield;const z=-2-430*Math.pow(r(),1.8),x=(r()-.5)*(450-z*1.0),d=Math.hypot(x,z+10);if(d>445||!free(x,z,9-z*.016))continue;const under=d<44,k=r(),name=under?(k<.5?'fork1':'stub'):k<.20?'tree0':k<.42?'tree1':k<.66?'fork0':k<.84?'fork1':'stub',h0={tree0:27,tree1:21,fork0:11,fork1:8,stub:4.4}[name];spots.push([x,z,8.5-z*.017]);
 const cut=!under&&d<100&&z>-80&&r()<.5;stand.push({geo:MODELS.geo('virus',name,z>-26&&Math.abs(x)<90?0:1),at:[x,h0,z,.78+.5*r()],q:yaw(),tint:tone(10,26),to:cut?[6+9*r(),3+7*r(),5*(r()-.5),-(MARK.sugar-.1+6.5*r())]:[0,0,0,0]});n++;}})();if(late())yield;
 const lawn=merged(stand);if(late())yield;const some=n=>stand.slice(0,n).reduce((a,c)=>a+c.geo.index.count,0);if(late())yield;const lawnN=Array.from({length:stand.length+1},(e,i)=>some(i));if(late())yield;yield*(function*(){for(const _ of lawn.run()){if(late())yield;}})();if(late())yield;
 const grass=add(lawn.g,solid(lawn.g,1,{rough:.55,thin:.42,wrap:.6}));if(late())yield;
 const skinGeo=(yield*(function*(){
 const P=[];if(late())yield;const N=[];if(late())yield;const I=[];if(late())yield;const sheet=(rows,cols,what,bud,layer,from,to)=>{const o=P.length/3;rows.forEach(u=>{for(let j=0;j<=cols;j++){P.push(u,from+(to-from)*j/cols,what);N.push(bud,layer,0);}});for(let i=0;i<rows.length-1;i++)for(let j=0;j<cols;j++){const a=o+i*(cols+1)+j,b=a+cols+1;I.push(a,b,a+1,a+1,b,b+1);}};if(late())yield;const U_=(n,a,b)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1));if(late())yield;
 const start=[];if(late())yield;const mark=()=>start.push(I.length);if(late())yield;
 const edge=(rows,bud)=>{for(const side of[-1,1]){const o=P.length/3;for(const u of rows)for(const c of[0,1]){P.push(u,side,2);N.push(bud,0,c);}for(let i=0;i<rows.length-1;i++){const a=o+2*i;I.push(a,a+1,a+2,a+1,a+3,a+2);}}};if(late())yield;
 mark();if(late())yield;edge([...U_(41,0,.5),...U_(17,.5,.75),...U_(15,.75,1),...U_(31,1,1.8).slice(1),...U_(9,1.8,2).slice(1)],0);if(late())yield;mark();if(late())yield;
 sheet([...U_(22,0,.5),...U_(12,.5,.75).slice(1),...U_(8,.75,1).slice(1)],72,0,0,1,0,2*Math.PI);if(late())yield;sheet([...U_(14,0,.5),...U_(9,.5,.75).slice(1),...U_(5,.75,1).slice(1)],30,0,0,-1,Math.PI,2*Math.PI);if(late())yield;mark();if(late())yield;
 sheet([...U_(37,0,.8),...U_(9,.8,1).slice(1)],54,1,0,1,Math.PI,2*Math.PI);if(late())yield;mark();if(late())yield;
 yield*(function*(){for(let b=1;b<MAXB;b++){if(late())yield;if(b===NEAR)sheet([...U_(24,0,.5),...U_(19,.5,.75).slice(1),...U_(6,.75,1).slice(1)],56,0,b,1,0,2*Math.PI);else sheet([...U_(13,0,.5),...U_(8,.5,.75).slice(1),...U_(4,.75,1).slice(1)],26,0,b,1,0,2*Math.PI);}})();if(late())yield;mark();if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(late())yield;g.setIndex(I);if(late())yield;g.userData.start=start;if(late())yield;return g;
 })());if(late())yield;
 const skinM=FX.solid(set,{geo:skinGeo,rough:.6,wrap:.35,soft:true,near:1.06,side:THREE.DoubleSide,head:SHEAD,move:ROW,body:SBODY,grain:{scale:1,bump:0,tile:4},uniforms:U});if(late())yield;const skin=add(skinGeo,skinM);if(late())yield;
 const bk=MODELS.geo('virus','basket');if(late())yield;const bg=new THREE.BufferGeometry();if(late())yield;{const of=MODELS.arr('virus','pinOf');if(late())yield;const at=MODELS.arr('virus','pins');if(late())yield;const n=of.length;if(late())yield;const O=new Float32Array(4*n);if(late())yield;const P1=new Float32Array(4*n);if(late())yield;const r3=rnd(99);if(late())yield;const seed=Array.from({length:M.pins},()=>r3());if(late())yield;yield*(function*(){for(let i=0;i<n;i++){if(late())yield;const k=of[i];O[4*i]=at[3*k];O[4*i+1]=at[3*k+1];O[4*i+2]=at[3*k+2];O[4*i+3]=seed[k];P1[4*i+3]=1;}})();if(late())yield;yield*(function*(){for(const k in bk.attributes){if(late())yield;bg.setAttribute(k,bk.attributes[k]);}})();if(late())yield;bg.setIndex(bk.index);if(late())yield;bg.userData=bk.userData;if(late())yield;bg.setAttribute('iTo',new THREE.BufferAttribute(O,4));if(late())yield;bg.setAttribute('iPos',new THREE.BufferAttribute(P1,4));if(late())yield;bg.setAttribute('iQuat',new THREE.BufferAttribute(new Float32Array(4*n).map((_,i)=>(i%4===3?1:0)),4));if(late())yield;bg.setAttribute('iTint',new THREE.BufferAttribute(new Uint8Array(4*n).fill(255),4,true));}if(late())yield;
 const basket=add(bg,solid(bg,4,{rough:.72}));if(late())yield;
 const ropes=[];if(late())yield;{const r4=rnd(311);if(late())yield;yield*(function*(){for(let i=0;i<17;i++){if(late())yield;let x=(r4()-.5)*560,y=-16-130*Math.pow(r4(),1.2),z=-14-120*r4(),a=r4()*6.28,b=(r4()-.5)*.55;const n=3+Math.floor(5*r4());for(let k=0;k<n;k++){if(late8())yield;a+=(r4()-.5)*.10;b+=(r4()-.5)*.07;const d=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)],ex=x+36*d[0],ey=y+36*d[1],ez=z+36*d[2];if(ez>-5||ey>-11||Math.hypot(x,y+80,z)<96||Math.hypot(ex,ey+80,ez)<96)break;q1.setFromUnitVectors(ax.set(0,1,0),eye.set(...d));ropes.push({geo:MODELS.geo('virus','actin',z>-70?0:1),at:[x,y,z,1],q:[q1.x,q1.y,q1.z,q1.w],tint:[165,180,182,255*i/17]});x=ex;y=ey;z=ez;}}})();}if(late())yield;
 ropes.length=0;if(late())yield;ropes.push(...FLU.cortex(z=>MODELS.geo('virus','actin',1),36));if(late())yield;const rope=merged(ropes);if(late())yield;yield*(function*(){for(const _ of rope.run()){if(late())yield;}})();if(late())yield;const actin=add(rope.g,solid(rope.g,5,{rough:.75}));if(late())yield;
 const TS=M.tiles;if(late())yield;const NC=3600;if(late())yield;const KINDS=[0,1,2,3,4,5,6,7,8,9,10,11,15];if(late())yield;const rc=rnd(717);if(late())yield;const cr=[];if(late())yield;const TEAL=['#3f7f80','#4a8c86','#35707a','#5a968a','#3a6f86','#6a9a86'].map(sq);if(late())yield;
 yield*(function*(){for(let i=0;i<NC;i++){if(late())yield;const big=i<70,k=big?Math.floor(rc()*2):KINDS[2+Math.floor(Math.pow(rc(),.8)*11)],s=TS[k],z=-s-4-(big?150:185)*Math.pow(rc(),big? .8:1.15),y=-7-s-(big?320:340)*Math.pow(rc(),.85),x=(rc()-.5)*(700-z*.8),c=TEAL[Math.floor(rc()*6)],q=.72+.28*rc();cr.push([x,y,z,s,c[0]*q*(big?1.12:1),c[1]*q,c[2]*q,k,rc()]);}})();if(late())yield;
 yield*(function*(){for(let i=0;i<4000;i++){if(late())yield;const big=i<110,k=big?Math.floor(rc()*2):KINDS[2+Math.floor(Math.pow(rc(),.8)*11)],s=TS[k],side=rc()<.74,z=-s-4-150*rc(),x=side?(rc()<.5?-1:1)*(285+385*Math.pow(rc(),1.15)):(rc()-.5)*700,y=side?-7-s-520*Math.pow(rc(),.8):-340-220*rc(),c=TEAL[Math.floor(rc()*6)],q=.72+.28*rc();cr.push([x,y,z,s,c[0]*q,c[1]*q,c[2]*q,k,rc()]);}})();if(late())yield;
 yield*(function*(){for(let i=0;i<70;i++){if(late())yield;const k=[12,13,14,12][Math.floor(rc()*4)],z=60-420*rc(),y=50+230*rc(),x=(rc()-.5)*(560-z*.6),q=.8+.2*rc();cr.push([x,y,z,TS[k],176*q,150*q,158*q,k,rc()]);}})();if(late())yield;
 cr.length=0;if(late())yield;cr.push(...FLU.crowd(TS));if(late())yield;cr.sort((a,b)=>b[2]-a[2]);if(late())yield;
 const crowd=FX.beads(set,cr.length,{rough:.7,wrap:.4,split:false,uniforms:{...U,uTiles:{value:MODELS.tex('virus','tiles')}},order:3,head:`varying vec4 vTl; uniform sampler2D uTiles;\n#ifdef attribute\nuniform vec4 uSize, uGo;\n${SKIN}\n#endif\n`,
 move:`{ r *= smoothstep(iAux.z * 0.8, iAux.z * 0.8 + 0.2, uSize.z); if (r < 0.3) P.y = 1e7; float k = floor(iAux.y * 255.0 + 0.5), s = iAux.z, dx = iAux.w; vec3 tr = vec3(sin(uT * 1.1 + s * 80.0) + 0.6 * sin(uT * 2.3 + dx * 90.0), sin(uT * 1.3 + dx * 70.0) + 0.6 * sin(uT * 1.9 + s * 60.0), 0.0); bool out_ = P.y > 0.0; P += tr * (out_ ? 7.0 : 1.3); float a = s * 6.283 + (out_ ? 0.5 : 0.16) * sin(uT * 0.7 + dx * 50.0); vTl = vec4(mod(k, 4.0), floor(k / 4.0), cos(a), sin(a));
if (!out_) { if (uSk.x < 0.0) { float R1 = uSize.w; vec3 c = uVP, e = P - c; float l = max(length(e), 1.0); P = c + e / l * pow(l * l * l + R1 * R1 * R1, 0.33333); P.z = min(P.z, -r - 1.0); } P.y = min(P.y, -6.0 - r); for (int i = 0; i < ${MAXB}; i++) if (uSk.x > 0.0 && float(i) < uSk.z && uB[i].z > 0.6 && P.y > -12.0 - r) { } shade = mix(0.12, 1.0, exp(P.z / 75.0)) * mix(0.42, 1.0, smoothstep(-330.0, -20.0, P.y)) * (1.0 - 0.7 * smoothstep(380.0, 680.0, abs(P.x))); } else { float g = max(uGo.y - 0.72, 0.0) * 3.6; P.y += 26.0 * sin(uT * 0.05 + s * 30.0); P.x += 240.0 * g * g; shade = 0.9; } }`,
 body:`{ vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), vF) + vec3(1e-5, 0.0, 0.0)), Y = cross(vF, X); vec2 w = vec2(vTl.z * vQ.x - vTl.w * vQ.y, vTl.w * vQ.x + vTl.z * vQ.y); vec4 t = texture2D(uTiles, (vTl.xy + clamp(vec2(0.5 + 0.5 * w.x, 0.5 - 0.5 * w.y), 0.01, 0.99)) * 0.25); a = t.a; if (a < 0.03) discard; vec2 e = t.rg * 2.0 - 1.0; vec2 o = vec2(vTl.z * e.x + vTl.w * e.y, -vTl.w * e.x + vTl.z * e.y); m.n = normalize(X * o.x + Y * o.y + vF * sqrt(max(1.0 - dot(e, e), 0.02))); m.open *= t.b; m.sun *= t.b; m.emi = vec3(0.0); }`});if(late())yield;
 yield*(function*(){for(let i=0;i<cr.length;i++){if(late())yield;const c=cr[i];crowd.at.iPos.set([c[0],c[1],c[2],c[3]],4*i);crowd.at.iCol.set([c[4],c[5],c[6],0],4*i);crowd.at.iAux.set([255,c[7],255*c[8],255*((c[8]*7.7)%1)],4*i);}})();if(late())yield;
 crowd.sent();if(late())yield;G.add(crowd);if(late())yield;
 const NB=96;if(late())yield;const sites=[];if(late())yield;{
 const top=i=>{ax.set(0,13.2,0).applyQuaternion(q1.set(SP[10*i+3],SP[10*i+4],SP[10*i+5],SP[10*i+6]));return[ax.x+SP[10*i],ax.y+SP[10*i+1],ax.z+SP[10*i+2]];};if(late())yield;const T=[];if(late())yield;yield*(function*(){for(let i=0;i<NS;i++){if(late())yield;T.push(SP[10*i+7]?null:top(i));}})();if(late())yield;
 const pairs=[];if(late())yield;yield*(function*(){for(let i=0;i<NS;i++){if(late())yield;if(T[i])for(let j=i+1;j<NS;j++){if(late8())yield;if(T[j]){const d=Math.hypot(T[i][0]-T[j][0],T[i][1]-T[j][1],T[i][2]-T[j][2]);if(d>8.6&&d<13.5)pairs.push([Math.abs(d-10.8),i,j]);}}}})();if(late())yield;
 pairs.sort((a,b)=>a[0]-b[0]);if(late())yield;const used=new Set();if(late())yield;yield*(function*(){for(const[,i,j]of pairs){if(late())yield;if(sites.length>=NB)break;if(used.has(i)||used.has(j))continue;const A=T[i],B=T[j],m=[0,1,2].map(k=>(A[k]+B[k])/2),l=Math.hypot(...m),up=m.map(x=>x/l);if(sites.some(s=>Math.hypot(s.m[0]-m[0],s.m[1]-m[1],s.m[2]-m[2])<8.5))continue;used.add(i);used.add(j);let x=[0,1,2].map(k=>B[k]-A[k]),d=x[0]*up[0]+x[1]*up[1]+x[2]*up[2];x=x.map((v,k)=>v-d*up[k]);const n=Math.hypot(...x);x=x.map(v=>v/n);const z=[x[1]*up[2]-x[2]*up[1],x[2]*up[0]-x[0]*up[2],x[0]*up[1]-x[1]*up[0]];const mm=new THREE.Matrix4().makeBasis(ax.set(...x).clone(),ax.set(...up).clone(),ax.set(...z).clone());q1.setFromRotationMatrix(mm);sites.push({m,up,q:[q1.x,q1.y,q1.z,q1.w]});}})();
 }if(late())yield;
 const ig=[0,1].map(l=>{const g=FX.inst(MODELS.geo('virus','igg',l),NB);g.setAttribute('iTo',new THREE.InstancedBufferAttribute(new Float32Array(4*NB),4));const e=add(g,solid(g,3,{col:INF_DATA.colours.shut,rough:.5}),v);return{g,e};});if(late())yield;const rb=rnd(53);if(late())yield;
 {const n=[0,0];if(late())yield;const w=new THREE.Vector3();if(late())yield;pose(.1,0,.35);if(late())yield;Qi.copy(Q).invert();if(late())yield;eye.set(-pos[0],0,300).normalize().applyQuaternion(Qi);if(late())yield;yield*inTurn(sites,function*(s){const l=s.up[0]*eye.x+s.up[1]*eye.y+s.up[2]*eye.z>.12?0:1,A=ig[l].g.attributes,i=n[l]++;A.iPos.array.set([...s.m.map((v,k)=>v+4.7*s.up[k]),1],4*i);A.iQuat.array.set(s.q,4*i);const c=200+55*rb();A.iTint.array.set([c,c,255,255*rb()],4*i);
 w.set(...s.up).applyQuaternion(Q);const far=90+110*rb(),y=pos[1]+64*w.y;w.multiplyScalar(far);w.x+=50*(rb()-.5)+(w.x<0?-20:20);w.z=w.z*.8+30*(rb()-.5);w.y=Math.max(w.y*.8+34*rb(),30+.4*Math.max(0,w.z)-y);w.applyQuaternion(Qi);A.iTo.array.set([w.x,w.y,w.z,.66*rb()],4*i);});yield*inTurn(ig,function*(e,l){e.g.instanceCount=n[l];e.e.visible=false;});}
 const full3=(r,q)=>Math.PI-Math.asin((q+2.7)/(r+q));if(late())yield;const NR=46;if(late())yield;
 const BUD=[{x:8,z:0,R:45,L:0,lean:0,th:[1.0,2.74],when:[-7.7,.2],neck:6.5,n:1},{x:132,z:-68,R:NR,L:0,lean:0,th:[2.35],when:[-3.5,-1.0],free:-.98,neck:22,n:0},
 {x:-98,z:-48,R:31,L:0,lean:-.04,th:[.45,1.8],when:[-8,1.5],neck:9,n:.8},{x:262,z:-128,R:33,L:34,lean:.14,th:[1.7,2.72],when:[-8,.5],neck:10,n:1.1},{x:30,z:-236,R:30,L:150,lean:-.17,th:[2.2,2.8],when:[-8,1],neck:9,n:1.15},
 {x:382,z:-236,R:42,L:7,lean:0,th:[2.6],when:[-8,-4.4],free:-4.3,neck:9,n:.7},{x:196,z:-330,R:47,L:0,lean:.03,th:[.7,2.1],when:[-8,1],neck:12,n:.75},{x:-214,z:-150,R:43,L:16,lean:-.08,th:[2.0,2.86],when:[-8,1],neck:11,n:1},{x:-70,z:-372,R:27,L:0,lean:0,th:[2.7],when:[-8,-6],free:-5.8,neck:7,n:1.1}];if(late())yield;
 function over(R_,L_,n,lo,rr,keep){
 const A=4*Math.PI*R_*R_+1.6*Math.PI*R_*L_,N=Math.round(n*A/104),sum=[0],M_=160;for(let i=0;i<M_;i++){const c=1-2*(i+.5)/M_,t=(c+1)/2;sum.push(sum[i]+R_+L_*3*t*(1-t)*Math.sqrt(1-c*c));}
 const o=[],turn=6.28*rr(),cl=[0,1,2].map(()=>{const c=1.6*rr()-.5,a=6.28*rr();return[Math.sqrt(1-c*c)*Math.cos(a),c,Math.sqrt(1-c*c)*Math.sin(a)];});let k=0;
 for(let i=0;i<N;i++){const w=(i+.5+.5*(rr()-.5))/N*sum[M_];while(sum[k+1]<w&&k<M_-1)k++;const c=1-2*(k+(w-sum[k])/(sum[k+1]-sum[k]))/M_,a=turn+i*2.399963+.34*(rr()-.5),q=Math.sqrt(Math.max(0,1-c*c)),d=[q*Math.cos(a),c,q*Math.sin(a)];if(c<lo||!keep(d))continue;o.push([c,a,cl.some(e=>e[0]*d[0]+e[1]*d[1]+e[2]*d[2]>.93)&&rr()<.8?1:0,rr()]);}
 return o;
 }
 const bs=[];if(late())yield;const ns=[];if(late())yield;{const r5=rnd(87);if(late())yield;yield*inTurn(BUD,function*(b,i){if(i!==NEAR)for(const[c,a,na,q]of over(b.R,b.L,b.n,-.93,r5,d=>(i?d[2]+.28*d[1]>-.22:d[2]<-.03))){if(late8())yield;(na&&i?ns:bs).push([b.R*Math.sqrt(2*(1-c)),a,i,1,q]);}});
 yield*(function*(){for(let i=0;i<260;i++){if(late())yield;const z=-6-820*Math.pow(r5(),1.25),x=(r5()-.5)*(980-.9*z);if(Math.hypot(x-BUD[NEAR].x,z-BUD[NEAR].z)>84)bs.push([x,z,-1,1,r5()]);}})();}if(late())yield;
 const r6=rnd(5);if(late())yield;const copies=(g,list)=>list.forEach((b,i)=>{const A=g.attributes;A.iPos.array.set(b.slice(0,4),4*i);const a=r6()*3.14,w=255-26*r6();A.iQuat.array.set([0,Math.sin(a),0,Math.cos(a)],4*i);A.iTint.array.set([w,w-20*r6(),w-14*r6(),255*b[4]],4*i);});if(late())yield;
 const close=b=>(b[2]<0?b[1]>-140:b[2]===0||b[2]===2||b[2]===3);if(late())yield;const budS=[['ha',3,bs.filter(close)],['hafar',0,bs.filter(b=>!close(b))],['na',2,ns]].map(([n,l,list])=>{const g=FX.inst(MOL.geo('mol_flu',n,l),list.length);copies(g,list);return add(g,solid(g,2,{near:0}));});if(late())yield;
 const OTHER=[[34,30,0,.9,1.1,.3,.5],[28,200,.13,.7,.22,.4,.62],[25,0,0,1.1,0,0,.4],[48,6,0,.5,.5,0,-.3],[33,70,-.10,.8,-.5,.2,-.75]];if(late())yield;const AT=[[[-196,82,-340],[182,210,-418],[206,60,-240],[-385,112,-580],[150,300,-700]],[[-236,236,-330],[300,330,-420],[178,212,-300],[-20,330,-560],[470,250,-520]]];if(late())yield;
 const os=[];if(late())yield;const qO=OTHER.map(o=>new THREE.Quaternion().setFromEuler(new THREE.Euler(o[4],o[5],o[6])));if(late())yield;{const r7=rnd(411);if(late())yield;yield*inTurn(OTHER,function*(o,i){for(const[c,a,,q]of over(o[0],o[1],o[3],-1,r7,d=>{ax.set(...d).applyQuaternion(qO[i]);return ax.z+.15*ax.y>-.06;})){if(late8())yield;os.push([c,a,i,.92+.16*r7(),q]);}});}
 const othE=FX.inst(MODELS.geo('virus','envelope',1),NO);if(late())yield;const othEn=add(othE,solid(othE,7,{near:0,rough:.55}));if(late())yield;const othG=FX.inst(MOL.geo('mol_flu','hafar',0),os.length);if(late())yield;const othS=add(othG,solid(othG,8,{near:0}));if(late())yield;copies(othG,os);if(late())yield;yield*(function*(){for(let i=0;i<NO;i++){if(late())yield;othE.attributes.iPos.array.set([i,0,0,1],4*i);}})();if(late())yield;
 function others(way,t){OTHER.forEach((o,i)=>{const p=AT[way][i];U.uO.value[i].set(p[0]+7*nz(t*.5,i),p[1]+5*nz(t*.45,i+3),p[2]+5*nz(t*.4,i+7),o[0]);q1.setFromEuler(eul.set(.16*nz(t*.4,i),.3*nz(t*.23,i+2),.12*nz(t*.37,i+5))).multiply(qO[i]);U.uOq.value[i].set(q1.x,q1.y,q1.z,q1.w);U.uOl.value[i].set(o[1],1,o[2],0);});}
 const nb=[0,1,0,3,NR+1.6,0];if(late())yield;const CUTS=[-.72,-.5,-.3,-.13,0];if(late())yield;const Q0=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(.35,.30,.89).normalize(),new THREE.Vector3(.58,-.40,.71).normalize());if(late())yield;
 function round(i,c){const b=BUD[i],end=b.free===undefined?b.th[1]:full3(b.R,b.neck);return mix(b.th[0],end,sm(b.when[0],b.when[1],c));}
 const foot=(i,th)=>mix(BUD[i].R*.5,BUD[i].neck,sm(.3,2.4,th));if(late())yield;
 function near(c,t){
 const b=BUD[NEAR],th=round(NEAR,c),h=middle(th,b.R,foot(NEAR,th)),off=Math.max(0,c),tug=sm(b.free,b.free+.5,c);let jolt=0;for(const k of CUTS)if(c>k)jolt+=Math.exp(-5*(c-k))*Math.sin(16*(c-k));
 pos[0]=b.x+1.6*jolt+tug*.8*nz(t*1.6,2)+13*off+5*off*off;pos[1]=h+4*tug+1.4*jolt+tug*.6*nz(t*1.7,5)+30*off*off/(.35+.5*off);pos[2]=b.z+tug*.5*nz(t*1.5,8)-6*off*off;
 q1.setFromEuler(eul.set(.012*tug*nz(t,1)+.22*off,.10*off,.02*jolt-.16*off));Q.copy(q1).multiply(Q0);return[th,h];
 }
 const strands=[];if(late())yield;{
 near(-.2,0);if(late())yield;const cand=[];if(late())yield;const scis=[];if(late())yield;yield*(function*(){for(let i=0;i<NS;i++){if(late())yield;if(SP[10*i+7]){ax.set(DIR[3*i],DIR[3*i+1],DIR[3*i+2]).multiplyScalar(nb[4]+12).applyQuaternion(Q);scis.push([ax.x+pos[0],ax.y+pos[1],ax.z+pos[2]]);}}})();if(late())yield;
 yield*(function*(){for(let i=0;i<NS;i++){if(late())yield;if(!SP[10*i+7])for(let k=0;k<3;k++){if(late8())yield;const l=pocketAt(i,k);for(let j=0;j<3;j++){if(late8())yield;l[j]+=DIR[3*i+j]*nb[4]-SP[10*i+j];}ax.set(...l).applyQuaternion(Q);const x=ax.x+pos[0],y=ax.y+pos[1],z=ax.z+pos[2],d=Math.min(...scis.map(e=>Math.hypot(e[0]-x,e[1]-y,e[2]-z)));if(y>18&&y<48&&z>pos[2]+4&&z<-9&&Math.abs(x-pos[0])>17)cand.push([(x>pos[0]?d:9)+.3*Math.abs(y-31),x,y,z,l,i]);}}})();if(late())yield;
 cand.sort((a,b)=>a[0]-b[0]);if(late())yield;const got=[];if(late())yield;yield*(function*(){for(const e of cand){if(late())yield;if(got.length>=CUTS.length)break;if(got.some(g=>g[5]===e[5]||Math.abs(g[1]-e[1])<7)||got.filter(g=>(g[1]>pos[0])===(e[1]>pos[0])).length>2)continue;got.push(e);}})();if(late())yield;
 yield*inTurn(got.sort((a,b)=>Math.abs(b[1]-pos[0]+6)-Math.abs(a[1]-pos[0]+6)),function*([,x,y,z,l],i){const fx=x+.18*(x-pos[0])+3*(r()-.5),fz=Math.min(-4,z+5+3*r()),dist=Math.hypot(x-fx,y-2,z-fz),name=dist>21?'tree0':'tree1',h0=name==='tree0'?27:21;strands.push({geo:MODELS.geo('virus',name,0),at:[fx,h0,fz,dist*1.03/h0],q:yaw(),tint:tone(10,22),to:[...l,10+CUTS[i]],tip:[x,y,z]});});
 }
 const strandM=merged(strands);if(late())yield;yield*(function*(){for(const _ of strandM.run()){if(late())yield;}})();if(late())yield;const strand=add(strandM.g,solid(strandM.g,1,{rough:.5,thin:.42,wrap:.6}));if(late())yield;
 const flash=FX.glow(set,CUTS.length,{light:5,fall:6});if(late())yield;G.add(flash);if(late())yield;
 const RD=MODELS.arr('virus','rods');if(late())yield;const threadsOf=l=>Array.from({length:8},(_,i)=>({geo:MODELS.geo('virus','rnp'+i,l),at:[RD[8*i]*.92,RD[8*i+1]*.8-2,RD[8*i+2]*.92,.86],q:[RD[8*i+3],RD[8*i+4],RD[8*i+5],RD[8*i+6]],tint:[255,250,245,255*i/8],to:[(i%2?1:-1)*(18+7*i),-95-13*i,-26-6*(i%3),.05*i]}));if(late())yield;
 const rods=[];if(late())yield;const mA=merged(threadsOf(0));if(late())yield;const mB=merged(threadsOf(2));if(late())yield;yield*(function*(){for(const _ of mA.run()){if(late())yield;}})();if(late())yield;rods.push(add(mA.g,solid(mA.g,6,{rough:.6})));if(late())yield;yield*(function*(){for(const _ of mB.run()){if(late())yield;}})();if(late())yield;rods.push(add(mB.g,solid(mB.g,6,{rough:.6})));if(late())yield;
 const B=U.uB.value;if(late())yield;const F_=U.uF.value;if(late())yield;const G_=U.uG.value;if(late())yield;const st=skinGeo.userData.start;if(late())yield;
 let HKN=-1;if(late())yield;eul.wish=new THREE.Vector3(-.27,-.37,.89);if(late())yield;const AN={hook:[0,0,0],scissors:[0,0,0],sugar:[0,0,0]};if(late())yield;const pick=(kind,x,y,z)=>{let b=0,d0=-9;for(let i=0;i<NS;i++)if(SP[10*i+7]===kind){ax.set(DIR[3*i],DIR[3*i+1],DIR[3*i+2]).applyQuaternion(Q);const d=ax.x*x+ax.y*y+ax.z*z;if(d>d0){d0=d;b=i;}}return b;};if(late())yield;pose(.36,0,0);if(late())yield;const HK=pick(0,-.72,.1,.68);if(late())yield;const SC=pick(1,.45,.25,.85);if(late())yield;near(-.2,0);if(late())yield;const SN=pick(1,.60,-.36,.71);if(late())yield;
 const sign=(o,x,y,z,on)=>{ax.set(x,y,z);if(on)ax.applyQuaternion(Q).add(v.position);ax.applyQuaternion(G.quaternion).multiplyScalar(L.k).add(G.position);o[0]=ax.x;o[1]=ax.y;o[2]=ax.z;};if(late())yield;const named=S=>{const at=S.trip_at||0;return S.virus_anti||at>MARK.gulp?0:sm(MARK.sugar+.49,MARK.sugar+1.29,at)*(1-sm(MARK.sugar+8.29,MARK.sugar+9.29,at));};if(late())yield;
 const MOODS=[{top:'#04060e',low:'#020308',pool:'#141d33',size:.8,up:.05},{top:'#33203a',low:'#6b3a33',pool:'#9a5a4c',size:.55,up:.42}];if(late())yield;let was=false;if(late())yield;
 function alone(){
 if(!L.first){if(was){was=false;for(const e of G.children)e.visible=true;}return false;}
 was=true;for(const e of G.children)e.visible=e===v;
 Q.setFromEuler(eul.set(.2,2.1,1.2));v.position.set(0,0,0);v.quaternion.copy(Q);U.uVP.value.set(0,0,0);U.uVQ.value.set(Q.x,Q.y,Q.z,Q.w);U.uGo.value.set(0,0,0,0);U.uSize.value.set(0,0,0,0);
 ax.copy(G.position);U.uVS.value.set(ax.x,ax.y,ax.z,63*L.k);U.uVSz.value.set(1,1,0,1);
 eye.set(-ax.x,-ax.y,3.6-ax.z).normalize();Qi.copy(G.quaternion).multiply(Q).invert();eye.applyQuaternion(Qi);sort(eye.x,eye.y,eye.z,.72);return true;
 }
 G.traverse(e=>{if(e.isMesh&&!e.renderOrder&&e.material.side===THREE.FrontSide)e.renderOrder=-2;});if(late())yield;
 return Object.assign(set,{params:{virus_in:0,virus_out:0,virus_anti:0,trip_at:0},mood:MOODS[1],
 update(S,t){
 if(!L.put(S))return;set.mood=MOODS[L.first?0:1];if(alone())return;const at=S.trip_at||0,out=S.virus_out>0||(at>MARK.gate&&at<MARK.again),anti=out?0:S.virus_anti,u=out?0:S.virus_in,gone=(at>HAND&&at<MARK.again),pull=L.lw;
 U.uSize.value.x=1-sm(-6.15,-5.8,pull);U.uSize.value.y=1-sm(-6.1,-5.75,pull);const up=G.position.y,near_=1-sm(2.4,4.4,up),mine=at<HAND||at>MARK.again?1:at>MARK.gate?0:1-sm(HAND+.3,HAND+1.9,at);if(gone&&at<MARK.gate&&up>1.6){f.uMelt.value*=1-sm(1.6,2.8,up);if(up>=2.8){G.visible=false;return;}}
 U.uSize.value.x*=near_;U.uSize.value.z=near_*mine*(1-sm(-6.80,-6.38,pull));
 U.uSk.value.w=mix(6000,2400,sm(-6.45,-6.25,pull));U.uGo.value.set(u,anti,at,sm(0,.8,S.virus_out));
 if(!out){
 pose(u,t,anti);const[th,rho]=pit(u),free=u>.945?1:0;U.uSk.value.x=-1;U.uSk.value.y=R;U.uSk.value.z=1;G_[0].set(R,0,0,0);const cz=u>.4||!anti?mix(-21,0,sm(.42,.7,u)):0;
 B[0].set(0,cz,th,rho);F_[0].set(middle(th,R,rho),free,free?11*(1-sm(.945,.985,u)):0,RIM);if(free){pos[1]=mix(-middle(full(R),R,6.5),-80,sm(.945,1,u));F_[0].x=-pos[1];}
 }else{
 const c=at-SNIP;U.uSk.value.x=1;U.uSk.value.y=R;U.uSk.value.z=MAXB;
 for(let i=0;i<MAXB;i++){const b=BUD[i],th=round(i,c),rho=foot(i,th),h=middle(th,b.R,rho),free=b.free!==undefined&&c>b.free,g=free?c-b.free:0;G_[i].set(b.R,b.L,b.lean,free? .9*rho*(1-sm(0,.38,g)):0);if(i===NEAR)continue;
 B[i].set(b.x+(free?b.lean*h+5*g+1.5*g*g:0),b.z,th,rho);F_[i].set(h+(free?9*g+3.5*g*g+2*nz(t,i):0),free?1:0,free?rho*(1-sm(0,.5,g)):0,Math.max(95,1.25*(b.R+rho)));}
 {const[th]=near(c,t),b=BUD[NEAR],free=c>b.free,rho=foot(NEAR,th);B[NEAR].set(free?pos[0]:b.x,free?pos[2]:b.z,th,rho);F_[NEAR].set(free?pos[1]:middle(th,b.R,rho),free?1:0,free?rho*(1-sm(0,.45,c-b.free)):0,104);}
 }
 v.position.set(pos[0],pos[1],pos[2]);v.quaternion.copy(Q);FLUIN.set(S.flu_open||0,v,pull);U.uVP.value.copy(v.position);U.uVQ.value.set(Q.x,Q.y,Q.z,Q.w);
 ax.copy(v.position).applyQuaternion(G.quaternion).multiplyScalar(L.k).add(G.position);U.uVS.value.set(ax.x,ax.y,ax.z,63*L.k);U.uVSz.value.set(gone&&!out?0:1,anti>0?0:1,sm(.43,.8,u),1);
 {const s=q1.copy(G.quaternion).invert();eye.set(-G.position.x,-G.position.y,3.6-G.position.z).applyQuaternion(s);U.uVSz.value.w=eye.y<0?-1:1;}eye.set(-ax.x,-ax.y,3.6-ax.z).normalize();Qi.copy(G.quaternion).multiply(Q).invert();eye.applyQuaternion(Qi);v.visible=!gone||out;if(out){const c=at-SNIP;ax.set(0,1,0).applyQuaternion(Qi.copy(Q).invert());nb[0]=ax.x;nb[1]=ax.y;nb[2]=ax.z;nb[3]=c>BUD[NEAR].free?9:B[NEAR].z;nb[5]=0;CUTS.forEach((k,i)=>{const e=c-k,on=Math.abs(e)<.5;if(on)nb[5]=Math.max(nb[5],.16*Math.exp(-e*e/.006));const l=e>0&&e<.55?sm(0,.07,e)*(1-e/.55)**2:0,p=strands[i]?strands[i].tip:pos;flash.at.iPos.set([p[0],p[1],p[2]+7,14+14*Math.max(0,Math.min(.55,e))],4*i);flash.at.iCol.set([255,244,214,255*l],4*i);});flash.sent();flash.visible=c>-1&&c<.6;}
 else flash.visible=false;if(v.visible)sort(eye.x,eye.y,eye.z,pull>-6.5?20:FX.u.uHs.value>.5&&pull>-6.75?10.25:out?(pull<-6.86? .72+.5*sm(-6.94,-6.86,pull):10):.72+.5*sm(-7.06,-6.92,pull),out?nb:null);env.visible=!out;
 {const on=up<4.4&&at<MARK.again&&!anti&&U.uSize.value.x>0;othEn.visible=othS.visible=on;if(on)others(out?1:0,t);}
 {if(HKN<0||ax.set(DIR[3*HKN],DIR[3*HKN+1],DIR[3*HKN+2]).applyQuaternion(Q).dot(eul.wish)<.80)HKN=pick(0,-.27,-.37,.89);const a=10*HKN,b=10*SC;sign(AN.hook,SP[a]*1.29,SP[a+1]*1.29,SP[a+2]*1.29,true);if(out)sign(AN.scissors,DIR[3*SN]*62,DIR[3*SN+1]*62,DIR[3*SN+2]*62,true);else sign(AN.scissors,SP[b]*1.32,SP[b+1]*1.32,SP[b+2]*1.32,true);sign(AN.sugar,88,24,-6,false);}
 ig[0].e.visible=anti>.001;ig[1].e.visible=anti>.001;strand.visible=out;{const h=FX.u.uHs.value>.5;rods[0].visible=out&&!h;rods[1].visible=out&&h;}for(const e of budS)e.visible=out;basket.visible=!out&&u>.43&&!gone;if(gone&&!out){F_[0].y=1;F_[0].x=1e5;}skinGeo.setDrawRange(st[0],(out?st[4]:st[3])-st[0]);crowd.visible=actin.visible=U.uSize.value.z>0;if(out)actin.visible=false;skin.visible=up<14;{const all=stand.length,most=(out?200:at>MARK.again?390:all)*(FX.u.uHs.value>.5? .66*(1-.35*sm(.45,1.2,up)):1),k=1-sm(-6.78,-6.3,pull);lawn.g.setDrawRange(0,lawnN[Math.min(all,Math.round(most*k+(1-k)*Math.min(most,70)))]);}
 U.uSize.value.w=out?0:92*sm(0,1.3,B[0].z)*(gone?1-sm(HAND+.3,HAND+3.8,at):1);grass.visible=U.uSize.value.x>0;
 },anchors:{origin:[0,0,0],hook:()=>AN.hook,scissors:()=>AN.scissors,sugar:()=>AN.sugar},
 labels:[{text:()=>[T('lbl.virus.hook'),T('lbl.virus.hook.of')],at:'hook',alpha:named},{text:()=>[T('lbl.virus.scissors'),T('lbl.virus.scissors.of')],at:'scissors',alpha:S=>named(S)||sm(SNIP-2.1,SNIP-1.5,S.trip_at||0)*(1-sm(SNIP+.7,SNIP+1.3,S.trip_at||0))},{text:()=>[T('lbl.virus.sugar'),T('lbl.virus.sugar.of')],at:'sugar',alpha:named,minor:true}],cam:{default:[0,0,3.6,0,0,0]}});
});
SETS.virus.prep=ms=>MOL.prep('mol_flu')&&MODELS.prep('virus',ms);
SETS.virus.world={unit:1e-9,at:WORLD.SITE,first:{at:WORLD.CHI,to:MARK.seed},lw:[-5.72,-5.95,-12,-12],near:6e-7,far:3.2};
SETS.ns_nuc=inSlices(function*(K){const g=SETS.ns_nuc.bits(K);if(late())yield;let r=g.next();if(late())yield;yield*(function*(){while(!r.done){if(late())yield;r=g.next();}})();if(late())yield;return r.value;});
SETS.ns_nuc.FILE=PLATES.file('ns_nuc',"the nucleus of the nose's cell");
SETS.ns_nuc.prep=()=>SETS.ns_nuc.FILE.prep();
SETS.ns_nuc.bits=function*(K){
 const{THREE}=K,set=K.newSet('ns_nuc'),L=TRIP.level(set,SETS.ns_nuc.world),F=SETS.ns_nuc.FILE.F,LAST=F.meta.plates.length-1;
 const Q=yield*PLATES.bits(K,set,L,F,{name:'ns_nuc',clear:[0],holes:true,fade:.62,small:5.4,keen:true,stacks:[[0,LAST,3]],reach:40,haze:[.046,.0135,.0115,3.6]});set.prime=Q.all.map(e=>e.geometry);Q.U.uSee.value.set(9.7,2.6,0,1);
 return Object.assign(set,{all:Q.all,U:Q.U,anchors:{origin:[0,0,0]},labels:[],params:{trip_at:0},mood:{top:'#33161c',low:'#1c0b10',pool:'#7c4850',size:1.1,up:.2},place:(x,y,z,v)=>v.set(x,y,z).applyMatrix4(L.g.matrixWorld),
 update(S){if(L.put(S))Q.update(L.w*1e6,.8);}});
};
SETS.ns_nuc.world={unit:1e-6,at:TRIP.at(1.3e-6,-12.86e-6,.06e-6),lw:[-4.62,-4.84,-12,-12]};
SETS.net_map=inSlices(function*(K){return netMapSet(K,SETS.net_map.with());});
SETS.net_map.bits=function*(K){return yield*netMapSet.bits(K,SETS.net_map.with());};
SETS.net_map.with=()=>({TRIP,cell:'airway',world:SETS.net_map.world,fill:{at:[.6,-13,0],grow:.058},ahead:.1,core:[0,0,3.95],rise:2.4,
 put(q,inside,C,tall){if(!inside){q[2]=.12+.06*Math.max(-6,Math.min(0,q[2]+.3))+.36;return;}const x=(q[0]-C[0])/C[3],y=(q[1]-C[1])/C[3]/tall,d=Math.hypot(x,y),k=d>.97? .97/d:1;q[0]=C[0]+C[3]*x*k;q[1]=C[1]+C[3]*tall*y*k;q[2]=.30+.18*Math.max(-1,Math.min(1,(q[2]-C[2])/C[3]));}});
SETS.net_map.world={unit:1e-6,at:WORLD.SITE,lw:[-4.3,-4.55,-6.0,-6.25]};
SETS.net_map.prep=ms=>NETPROT.load(ms);
SETS.net_small=inSlices(function*(K){return netSmallSet(K,SETS.net_small.with());});
SETS.net_small.with=()=>({TRIP,net:'gate',world:SETS.net_small.world,front:80});
SETS.net_small.bits=function*(K){return yield*netSmallSet.bits(K,SETS.net_small.with());};
SETS.net_small.world={unit:1e-9,at:TRIP.at(1.3e-6,-12.827e-6,.065e-6),q:[0,0,0,1],lw:[-5.7,-5.95,-12,-12]};
SETS.net_flu=inSlices(function*(K){return SETS.net_flu.on(netSmallSet(K,SETS.net_flu.with()));});
SETS.net_flu.bits=function*(K){return SETS.net_flu.on(yield*netSmallSet.bits(K,SETS.net_flu.with()));};
SETS.net_flu.with=()=>({TRIP,name:'net_flu',net:'flu',front:30,whole:true,fall:.12,big:1.3,hold:[.18,.13],home:()=>FLUIN.v?FLUIN.v.position:new THREE.Vector3(),world:SETS.net_flu.world});
SETS.net_flu.world={unit:1e-9,at:WORLD.SITE,q:[0,0,0,1],lw:[-6.5,-6.6,-12,-12]};
SETS.net_flu.on=set=>{const own=set.update,inn=set.th.parent;inn.quaternion.setFromAxisAngle(new THREE.Vector3(1,0,0),-FLUIN.TILT);set.update=function(S,t,dt){if(FLUIN.v)inn.position.copy(FLUIN.v.position);return own.call(this,S,t,dt);};return set;};
yield;const WING_D = { sets: {"head":{"lw":[-0.36,-0.48,-2.7,-2.8],"at":150},"ns_cut":{"lw":[-1.36,-1.44,-12,-12],"at":160},"carpet":{"lw":[-3.3,-3.7,-12,-12],"at":160},"virus":{"lw":[-5.72,-5.95,-12,-12],"at":202.95,"fork":"virus"},"flu_in":{"lw":[-6.35,-6.45,-12,-12],"at":202.95,"fork":"virus"},"ns_nuc":{"lw":[-4.62,-4.84,-12,-12],"at":160,"fork":"nucleus"},"net_map":{"lw":[-4.3,-4.55,-6.3,-6.5],"net":true,"at":203},"net_small":{"lw":[-6.1,-6.35,-12,-12],"net":true,"at":203,"fork":"nucleus"},"net_flu":{"lw":[-6.5,-6.6,-12,-12],"net":true,"at":203,"fork":"virus"}}, tracks: {"head_open":[0,[124.03,2.73,0,1],[321.65,2.27,1,0],[330.67,1.09,0,1],[353.59,1.55,1,0]],"head_air":[0,[124.75,8.18,0,1]],"head_catch":[0,[138.44,4.55,0,1],[311.65,0.09,1,0],[330.04,1.09,0,1],[344.23,0.09,1,0]],"carpet_whole":[0,[311.65,0.09,0,1],[322.55,0.09,1,0],[344.68,0.09,0,1],[354.36,0.09,1,0]],"carpet_ring":[0,[312.01,2.36,0,0.07],[314.37,5.82,0.07,0.8],[344.95,0.91,0,0.024],[347.77,4.18,0.024,0.34]],"carpet_alarm":[0,[346.59,3.45,0,1]],"virus_anti":[0,[336.77,4.91,0,0.74],[341.68,3.09,0.74,1]],"virus_out":[0,[302.45,7.73,0,1]],"virus_in":[0,[185.76,13.18,0,0.17],[201.49,5.09,0.17,0.4],[211.55,6.36,0.4,1]]}, site: [0.2500, 1.5230, 0], turn: [0,0,0,1], unit: 1, params: function (S, V, k) {
    const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    // the head opens by the place alone, so it shuts again on the way out; the air streams in at every stop, the virus is caught only on its own way
    if (k === 'ns_cut') { S.ns_inward = V.fork === 'nucleus' ? 1 : 0; S.ns_net = V.netOn || 0; }
    if (k === 'virus' || k === 'flu_in') S.flu_open = Math.max(sm((-7.12 - V.lw) / .15), V.nets && V.nets.net_flu ? V.nets.net_flu : 0);     // (the virus opens at its last stop, and wherever its network stands)
    // (and it is gone before the face closes over it, on the way to another part of the body: as much of it as has taken the place of the figure's own, sets/shell.js `given`; the breath comes in only once the head is open)
    if (k === 'head') { const s = GL.sets.shell, q = !s || !s.given ? sm((-.50 - V.lw) / .17) : V.lw > -1.30 ? s.given(V.who) / .38 : 1; S.head_open = q; S.head_air = q * sm((-.78 - V.lw) / .3); S.head_catch = 0; S.head_who = V.who === 'm' ? 1 : 0; }
    // a healthy nucleus: nothing of the virus in it; its own net rests, for the switch brings out ours: sets/net_map.js
  } };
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
