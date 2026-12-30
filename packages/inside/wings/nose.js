// Written by packages/inside/src/build.mjs from src/wings/nose.mjs and packages/infection/src, whose sets it takes as they are: never edited by hand
document.dispatchEvent(new CustomEvent('inside-wing', { detail: { name: 'nose', make: (function* (O) {
'use strict';
const { FX, GL, HOST, KEY, NETPROT, PORTER, T, TEXT, THREE, createImageBitmap, fetch, inSlices, inTurn, late, late8, netMapSet, netSmallSet } = O;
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

vec3 sh = uKeyC * (wet * uLv.w * (pow(s, 180.0) * 0.55 + pow(s, 24.0) * 0.06)) + vec3(0.34, 0.25, 0.22) * (f * wet * (0.25 + 0.75 * smoothstep(-0.1, 0.9, R.y)));
c = c * (1.0 - 0.2 * wet) + sh * min(1.0, 0.15 + 2.6 * max(c.r, c.g));
float x = max(d - uHaze.w, 0.0), far = 1.0 - exp2(-x * x * 0.020); c = mix(c, air(V), far);
gl_FragColor = vec4(fxFin(c * uGain.w), uA * smoothstep(uSee.x, uSee.x - uSee.y, length((uSee.w > 0.5 ? vT.xy : vT.xz) - vec2(0.0, uSee.z)) * (1.0 + 0.05 * sin(vT.x * 0.0007 + 2.0 * sin(vT.z * 0.0005)))) CUT_SEE);
}
`;
 const HOLES=`if (uLv.z > 0.5) { if (length(vT.xz - vec2(0.0, uLv.y)) < uLv.x) discard; }   // (the skin that goes on: open where the plates lie)
else if ((uLv.x > 0.5 && max(abs(vUc.x), abs(vUc.y)) < 0.465) || (uLv.y > 0.5 && max(u.x, u.y) > 0.93)) discard;   // (there lies the finer one)`;
 const frag=o=>{const e=o.open||{};return FRAG.replace('CUT_HOLES',()=>(o.holes?'':HOLES)).replace('CUT_FADE',(o.fade||.84).toFixed(2)).replace('CUT_PLAIN',()=>(o.skin&&o.skin.col?`vec3(${o.skin.col.map(x=>x.toFixed(4)).join(', ')})`:'textureLod(uCp, vUp, l).rgb')).replace('CUT_MASK',o.mask?`if (g < ${o.mask.toFixed(2)}) discard;`:'').replace('CUT_HEAD',()=>e.head||'').replace('CUT_OPEN',()=>e.first||'').replace('CUT_LIP',()=>e.last||'').replace('CUT_SEE',()=>(e.see?'* '+e.see:''));};
 const nigh=(t,o)=>t.replace('CUT_NIGH',((o.open&&o.open.clip)||'')+(o.ride?o.ride.depth:'')).replace('CUT_UNDER',o.holes?'if (uLv.x > 0.5 && max(abs(vUc.x), abs(vUc.y)) < 0.487) T.y -= 0.008 * uWc;':'').replace('CUT_START',()=>(o.open&&o.open.start)||'').replace('CUT_MOVE',()=>(o.open&&o.open.move)||'').replace('FX_HEAD',()=>'FX_HEAD\n'+(o.ride?'uniform highp float uNigh;':'')+((o.open&&o.open.vhead)||'')),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
 function*bits(K,set,L,F,o){
 const{THREE}=K,M=F.meta,P=M.plates,NN=M.net,v1=v=>({value:v}),D=Math.PI/180,stacks=o.stacks||[[0,P.length-1,3]],clear=new Set(o.clear||[0,1]);
 const tex=k=>{const t=new THREE.Texture(F.pics[k]);t.flipY=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;t.name=o.name+'/'+k;if(set.own)set.own(t);return t;};
 const net=function*(step){const m=(NN-1)/step,I=new Uint32Array(m*m*6);let i=0;for(let y=0;y<m;y++){for(let x=0;x<m;x++){const a=(y*NN+x)*step,b=a+step,c=a+NN*step,d=c+step;I[i++]=a;I[i++]=c;I[i++]=b;I[i++]=b;I[i++]=c;I[i++]=d;}if(y%48===47)yield;}return new THREE.BufferAttribute(I,1);};
 const full=yield*net(1);yield;const half=yield*net(2);yield;const wide=yield*net(4);yield;const L3=P.map(p=>{const e=p.tilt*D,a=(p.round||0)*D,c=Math.cos(e),s=Math.sin(e),g=Math.cos(a),h=Math.sin(a);return new THREE.Matrix3().set(g,-s*h,c*h,0,c,s,-h,-s*g,c*g);}),U={uTurn:v1(new THREE.Matrix3()),uHaze:v1(new THREE.Vector4(...(o.haze||[.034,.0085,.0065,3.3]))),uSee:v1(new THREE.Vector4(4e6,1e6,0,0)),uOwn:v1(new THREE.Vector4(0,0,0,0)),uAir:v1(0)};
 const C=[],N=[];for(const p of P){C.push(tex('c'+p.k));yield;N.push(tex('n'+p.k));yield;}
 const lod=i=>(o.calm?Math.max(0,Math.log2(1.4*o.calm*C[i].image.width/P[i].w)):0);
 const holed=function*(i,j,pos){
 const p=P[i],q=P[j],e=L3[i].elements,f=L3[j].elements,m=NN*NN,In=new Uint8Array(m),hi=(p.hi-p.lo)/65535;yield;
 for(let n=0;n<m;n++){const a=(pos[4*n]/65535-.5)*p.w,b=(.5-pos[4*n+1]/65535)*p.w,c=p.lo+hi*pos[4*n+2],x=e[0]*a+e[3]*b+e[6]*c,y=e[1]*a+e[4]*b+e[7]*c,z=e[2]*a+e[5]*b+e[8]*c;In[n]=Math.abs(f[0]*x+f[1]*y+f[2]*z)<.462*q.w&&Math.abs(f[3]*x+f[4]*y+f[5]*z)<.462*q.w?1:0;if(n%3000===2999)yield;}
 const L=[];for(const step of[1,2,4]){const I=new Uint16Array(((NN-1)/step)**2*6);let k=0;for(let y=0;y<NN-1;y+=step){for(let x=0;x<NN-1;x+=step){const a=y*NN+x,b=a+step,c=a+NN*step,d=c+step;if(In[a]&In[b]&In[c]&In[d])continue;I[k++]=a;I[k++]=c;I[k++]=b;I[k++]=b;I[k++]=c;I[k++]=d;}if(y%64===63)yield;}L.push(new THREE.BufferAttribute(I.slice(0,k),1));yield;}
 return L;
 },lists=[];
 const all=[];for(const[first,last]of stacks)for(let i=first;i<=last;i++){
 const p=P[i],j=Math.max(i-1,first),kid=Math.min(i+1,last),g=new THREE.BufferGeometry(),h=F.arr('h'+p.k),pos=new Uint16Array(NN*NN*4);yield;
 for(let y=0,j=0;y<NN;y++){let run=0;for(let x=0;x<NN;x++,j++){run=(run+h[j])&65535;const up=y?pos[4*(j-NN)+2]:0,v=(run+up)&65535;pos[4*j]=Math.round(65535*x/(NN-1));pos[4*j+1]=Math.round(65535*y/(NN-1));pos[4*j+2]=v;}if(y%32===31)yield;}yield;
 g.setAttribute('position',new THREE.BufferAttribute(pos,4,true));if(o.holes&&kid>i)g.userData.lists=lists[i]=yield*holed(i,kid,pos);g.setIndex(i&1?half:full);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 const u=Object.assign({uCk:v1(C[i]),uNk:v1(N[i]),uCp:v1(C[j]),uNp:v1(N[j]),uBk:v1(L3[i]),uBp:v1(L3[j]),uBc:v1(L3[kid]),uWc:v1(P[kid].w),uK:v1(new THREE.Vector4(p.w,P[j].w,1,0)),uHi:v1(new THREE.Vector2(p.lo,p.hi-p.lo)),uLv:v1(new THREE.Vector4(0,0,0,1)),uCalm:v1(new THREE.Vector3(lod(i),lod(j),0))},U,o.open&&o.open.uniforms,o.ride&&o.ride.uniforms);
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
 wall,update(unit,glint=1,few=9,thrift=false){
 if(wall){const w=wall.material.uniforms;w.uK.value.x=300*unit;w.uHi.value.x=-26*unit;}
 for(const[first,last,round,calm,least]of stacks){
 let k=first;while(k<last&&P[k+1].w>unit*1.15)k++;
 const mix=k>first?sm(1.15,1.75,P[k].w/unit):1;if(first===0){at=k;mixed=mix;}
 for(let i=first;i<=last;i++){const e=all[i];e.visible=i<=k&&i>=k-Math.min(round,few)&&!(unit<least);if(!e.visible)continue;const u=e.material.uniforms;u.uLv.value.w=glint;if(o.calm)u.uCalm.value.z=1092*o.calm/unit;u.uK.value.z=i===k?mix:1;u.uLv.value.x=i<k?1:0;u.uLv.value.y=i===k&&k>first&&clear.has(i)&&unit>=5000?1:0;const few9=calm||(i===k&&(P[k].w>(o.lean||8)*unit||(thrift&&mix<1)))?1:i===k||(i===k-1&&mix<1)?0:i<k-2?2:1;e.geometry.setIndex(o.holes&&i<k?lists[i][few9]:[full,half,wide][few9]);}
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
 function slime(geo,step){
 const r=rnd(77),out=[];for(let i=0;i<5;i++){
 let z=-230-420*Math.pow((i+r())/5,1.1),x=-(330-.55*z),y=50+(270-.25*z)*r(),a=(r()-.5)*.8,b=(r()-.5)*.8,da=0,db=0;const wide=330-.55*z;
 for(let k=0;k<80&&x<wide;k++){da=.84*da+(r()-.5)*.30-.05*a;db=.84*db+(r()-.5)*.30-.05*b+(y<40? .16:y>430?-.16:0);a+=da;b+=db;const e=[x+step*Math.cos(a)*Math.cos(b),y+step*Math.sin(b),z+step*Math.sin(a)*Math.cos(b)],m=[(x+e[0])/2,(y+e[1])/2-80,(z+e[2])/2+20];if(Math.hypot(...m)>112&&e[1]>14&&e[2]<-30){const s=(.92+.08*r())*(1+Math.max(-600,z)/1500);const q=piece(geo(z),[x,y,z],e,[255*s,208*s,178*s,255*((i*.37)%1)]);q.at[3]=1.45;out.push(q);}[x,y,z]=e;}
 }return out;
 }
 function crowd(T){
 const r=rnd(2221),out=[],C=[[.60,.235,.195],[.50,.200,.215],[.70,.40,.285],[.42,.150,.180],[.66,.32,.28],[.78,.52,.39]],c=(i,q)=>C[i].map(v=>255*Math.sqrt(v*q)),KIND=[2,3,4,5,6,7,8,9,10,11,15];
 for(let i=0;i<560;i++){const big=i<22,k=big?i%2:KIND[Math.floor(Math.pow(r(),.75)*11)],s=T[k],x=520*(r()+r()-1),y=(big?-26:-9)-s-330*Math.pow(r(),1.5),z=-s*.5-6-13*r();out.push([x,y,z,s,...(big?[158,96,100].map(v=>v*(.88+.12*r())):c(Math.floor(r()*6),.46+.30*r())),k,Math.min(.99,.10+Math.hypot(x,y)/560+.15*r())]);}
 for(let i=0;i<26;i++){const k=12+i%3,z=-30-330*r(),y=60+200*r(),x=(r()-.5)*(520-z*.6),q=.75+.25*r();out.push([x,y,z,T[k],226*q,178*q,152*q,k,r()]);}
 return out;
 }
 return{cortex,slime,crowd};
})();
yield;const NOSESHORE={
 ON:{value:0},
 TUBE:`
attribute vec4 iA, iB; uniform highp sampler2D uBeatT, uCells; uniform float uCalm; uniform vec3 uShow; varying highp vec3 vV; varying vec3 vN; varying vec4 vA, vB; varying highp float vZ;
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
float free = hair ? 0.17 * smoothstep(-0.03, 0.13, up) : 0.0; vZ = hair ? -1.0 : p.z; p.z = min(p.z, free); p.y += hill(iA.xy);
vA = vec4(cos(a) * cos(over), up + R * over, iA.y, R); vB = vec4(iB.z, hair ? 1.0 : 0.0, clamp((up + R * sin(over)) / H, 0.0, 1.0), position.z);
mat4 M = uSI * modelMatrix; vN = n; highp vec3 P = (M * vec4(p, 1.0)).xyz; vV = fxEye() - P; gl_Position = fxClip(P);
}
`,
 FRAG:`
uniform sampler2D uGrain; uniform vec3 uShow; varying highp vec3 vV; varying vec3 vN; varying vec4 vA, vB; varying highp float vZ;
FX_HEAD
void main() {
highp float d = length(vV); vec3 V = vV / d; bool hair = vB.y > 0.5; float h = vB.z, back = exp2(vA.z * 0.55); vec3 n = normalize(vN), c;
#ifdef FUR
c = mix(vec3(0.70, 0.37, 0.29), vec3(0.96, 0.68, 0.52), min(vB.w * 0.3, 1.0)) * (0.85 + 0.3 * vB.x); if (vZ > 0.004) discard; float g = 0.2;
#else
vec2 gu = vec2(asin(clamp(vA.x, -1.0, 1.0)) * vA.w, vA.y) * 2.6 + vB.x * vec2(7.0, 3.0); vec4 t = texture2D(uGrain, gu), t2 = texture2D(uGrain, gu.yx * 3.1 + 0.37); float l = 0.5 + 0.9 * (t.z - 0.42) + 0.5 * (t2.z - 0.42), g = 0.42; { vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), vec3(0.0, 0.0, 1.0)) - n * n.x), Y = cross(n, X); vec2 q = (t.xy * 2.0 - 1.0) * 0.9 + (t2.yx * 2.0 - 1.0) * 0.5; n = normalize(n + (X * q.x + Y * q.y) * 0.55 * uShow.z); }
c = hair ? mix(vec3(0.62, 0.235, 0.185), vec3(0.93, 0.545, 0.43), smoothstep(0.0, 0.8, h)) : mix(vec3(0.66, 0.285, 0.225), vec3(0.90, 0.52, 0.41), smoothstep(0.1, 1.0, h)); c *= (0.80 + 0.30 * vB.x) * mix(1.0, 0.70 + 0.60 * l, uShow.z); if (!hair) c = mix(c, c * vec3(0.94, 0.62, 0.74), uShow.z * smoothstep(0.62, 0.80, t.a) * 0.7);
#endif
float cut = 0.0;
#ifndef FUR
if (vZ > 0.0) {
cut = 1.0; n = vec3(0.0, 0.0, 1.0); float a = abs(vA.x), px = max(fwidth(vA.x), 1e-4), f = 1.0 - smoothstep(0.06, 0.20, px); g = 0.35; float lim = sqrt(max(1.0 - pow(vA.z / vA.w, 2.0), 0.05)), e = (lim - a);
vec3 in1 = vec3(0.66, 0.33, 0.27) * (0.72 + 0.5 * l); c = in1;
if (hair) { float st = smoothstep(0.62 - px, 0.62 + px, a) * smoothstep(0.84 + px, 0.84 - px, a), mid = smoothstep(0.045 - px, 0.045 + px, a) * smoothstep(0.17 + px, 0.17 - px, a), hole = smoothstep(0.035 + px, 0.0, abs(a - 0.73)); c = mix(c, vec3(0.40, 0.130, 0.235) * (0.8 + 0.4 * l), max(st * (1.0 - 0.6 * hole * f), 0.85 * mid)); { float fine = (1.0 - smoothstep(0.003, 0.006, px)) * max(st, mid); c *= 1.0 + fine * (0.16 * cos(a * 150.0) + 0.20 * cos(vA.y * 1496.0 + a * 40.0)); } float tick = abs(fract(vA.y / 0.032) - 0.5) * 2.0; c = mix(c, vec3(0.80, 0.50, 0.42), 0.5 * f * smoothstep(0.55, 0.85, tick) * smoothstep(0.20, 0.26, a) * smoothstep(0.62, 0.56, a)); }
else { float s = 0.5 + 0.5 * cos(vA.x * 26.0); c = mix(c, vec3(0.88, 0.62, 0.48), 0.75 * mix(0.5, s, f) * smoothstep(0.72, 0.60, a)); c *= 1.0 + 0.16 * (1.0 - smoothstep(0.007, 0.013, px)) * smoothstep(0.72, 0.60, a) * cos(vA.y * 1142.0 + vA.x * 13.0); }
float skin = smoothstep(0.16 + px, 0.10, e); c = mix(c, vec3(0.90, 0.60, 0.48), skin); c = mix(c, vec3(0.42, 0.14, 0.13), f * smoothstep(0.025 + px, 0.0, abs(e - 0.085))); }
#endif
vec3 N = normalize(uTurn * n); float k = dot(N, uKey), nv = clamp(dot(N, V), 0.0, 1.0), low = cut > 0.5 ? 1.0 : mix(hair ? 0.50 : 0.34, 1.0, smoothstep(0.0, hair ? 0.35 : 0.6, h)) * mix(0.45, 1.0, back);
vec3 E = uKeyC * (0.62 * pow(clamp(0.5 + 0.5 * k, 0.0, 1.0), 1.7) * low) + vec3(0.34, 0.24, 0.215) * ((0.6 + 0.4 * N.y) * low) + vec3(0.10, 0.034, 0.024); if (cut < 0.5) E *= 0.42 + 0.66 * sqrt(nv);
c = c * E + (cut > 0.5 ? vec3(0.0) : mix(vec3(0.62, 0.27, 0.20), vec3(1.0, 0.66, 0.50), uShow.z * 0.6) * (pow(1.0 - nv, 2.5) * (0.40 + 0.35 * uShow.z) * low));
gl_FragColor = done(wetted(c, N, V, g, 0.7), V, d, 0.02);
}
`,
 studs(rnd){
 const n=256,h=new Float32Array(n*n),w=new Float32Array(n*n),a=new Uint8Array(4*n*n);
 for(const[much,r0,r1,up]of[[26,18,34,.20],[420,3.2,6.5,.30],[1500,1.8,3.2,.17]])for(let i=0;i<much;i++){
 const x=rnd()*n,y=rnd()*n,r=r0+(r1-r0)*rnd()*rnd(),k=up*(.6+.4*rnd()),d=r1<20&&rnd()<.22?1:0,m=Math.ceil(r);
 for(let v=-m;v<=m;v++)for(let u=-m;u<=m;u++){const q=1-(u*u+v*v)/(r*r);if(q<=0)continue;const p=((Math.floor(y)+v+n)%n)*n+(Math.floor(x)+u+n)%n;h[p]=Math.max(h[p],up===.20?h[p]+k*q*q:k*Math.sqrt(q)+.5*Math.min(h[p],.3));if(d)w[p]=Math.max(w[p],Math.min(1,2*q));}
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p=y*n+x,dx=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],dy=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x];a.set([127.5-260*dx,127.5-260*dy,255*h[p]/.75,255*w[p]].map(q=>Math.max(0,Math.min(255,q))),4*p);}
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
 const skin=v1(S.studs(rnd));yield;const hairs=[];for(let i=0;i<feet.length;i+=2)hairs.push([feet[i]/2000,.03*feet[i+1]/2000,.121,5.55+1.15*rnd(),2*rnd()-1,2*rnd()-1,rnd(),1]);hairs.sort((a,b)=>Math.abs(a[0])-Math.abs(b[0]));
 const H=mesh('cut hairs',tube([0,.006,.013,.020,.028,.036,.044,.054,.066,.085,.12,.18,.26,.35,.45,.55,.65,.75,.84,.92,1,1.4,1.75,1.98],14),hairs.filter(h=>Math.abs(h[0])<7));yield;
 const K=mesh('cut hairs further out',tube([0,.013,.028,.044,.066,.12,.26,.45,.65,.84,1,1.75,1.98],9),hairs.filter(h=>Math.abs(h[0])>=7));yield;
 const put=[],taken=hairs.map(h=>[h[0],h[1],.20]);for(let i=0;i<clear.length;i+=2)taken.push([clear[i],clear[i+1],.21]);taken.push([0,.02,.135]);
 for(let i=0;i<9000&&put.length<420;i++){const z=.035-5.4*Math.pow(rnd(),1.6),x=(rnd()*2-1)*2.75,w=.125+.012*-z+.05*rnd();if(z>-5.4&&taken.every(t=>(t[0]-x)**2+(t[1]-z)**2>((t[2]+w)/2+(t[2]>.13&&t[2]<.14? .035:0))**2)){const r=Math.hypot(x,z),out=.16*Math.exp(-r/.5);taken.push([x,z,w]);put.push([x,z,.046+.010*rnd(),(.30+.55*rnd()*rnd()+.22*rnd())*(.50+.50*sm(.12,.75,r)),.30*(rnd()-.5)+out*x/r,.30*(rnd()-.5)+out*z/r-.06,rnd(),0]);}if(i%300===299)yield;}
 put.sort((a,b)=>Math.hypot(a[0],a[1])-Math.hypot(b[0],b[1]));const near=put.filter(e=>Math.hypot(e[0],e[1])<1.1),far=put.filter(e=>Math.hypot(e[0],e[1])>=1.1);
 const N=mesh('bristles',tube([0,.03,.09,.2,.4,.6,.8,1,1.25,1.5,1.75,1.98],12),near);yield;const A=mesh('bristles behind',tube([0,.08,.4,1,1.5,1.98],8),far);yield;const W=mesh('fur',fur(110),near,true);yield;const V=mesh('fur close to',fur(720),near.slice(0,11),true);yield;
 const tops=[];for(const[x,z,r]of[[-15.12,-2.36,3.48],[16.47,-4.87,4.07],[22.14,-5.23,2.73],[-23.98,-9.61,2.64],[-28.13,-7.2,3.15],[-28.73,-12.13,2.91],[31.77,-3.31,2.15],[30.79,-7.71,2.97]])for(let i=0,n=7*3.14*r*r;i<n;i++){const a=2.39996*i+.5*rnd(),q=1.12*r*Math.sqrt((i+rnd())/n),Z=z+q*Math.sin(a);if(Z<-.04)tops.push([x+q*Math.cos(a),Z,.052+.012*rnd(),.30+.34*rnd()*rnd()+.12*rnd(),.5*(rnd()-.5),.5*(rnd()-.5),rnd(),2]);}tops.sort((a,b)=>Math.abs(a[0])-Math.abs(b[0]));yield;
 const T=mesh('bristles on the slime cells',tube([0,.55,1.4,1.98],3),tops);yield;
 const upTo=(M,r)=>{let n=0;const l=M.list;while(n<l.length&&Math.hypot(l[n][0],l[n][1])<r)n++;M.g.instanceCount=n;};
 return{all,update(unit,on){
 T.e.visible=unit>2.2&&unit<17;if(T.e.visible){T.show.set(1-sm(13,17,unit),1,0);let n=0;while(n<tops.length&&Math.abs(tops[n][0])<2.6*unit+1)n++;T.g.instanceCount=n;T.e.visible=n>0;}const s=on?1-sm(7,8,unit):0,r=4.4*unit+.3;S.ON.value=s;calm.value=1-sm(2.2,8,unit);for(const M of[H,K,N,A]){M.e.visible=s>0;M.show.set(M===H||M===K?sm(.4,1,s):.2+.8*s,1,1-sm(.35,.9,unit));}if(s<=0){W.e.visible=V.e.visible=false;return;}
 upTo(H,3.4*unit+1);upTo(K,3.4*unit+1);K.e.visible=K.g.instanceCount>0;upTo(N,r);upTo(A,r);A.e.visible=A.g.instanceCount>0;const f=1-sm(.55,1.0,unit),c=1-sm(.20,.32,unit);W.e.visible=f>0;W.show.set(1,f,.0018+.0045*unit);upTo(W,1.6*unit+.35);V.e.visible=c>0;V.show.set(1,c,.0009+.0032*unit);}};
 },
};
yield;const NOSEHEAD=(()=>{
 const AT=[-2.4714,1.1473284,-1.0532],T=-50*Math.PI/180,C=Math.cos(T),Z=Math.sin(T),ALONG=[C,0,Z],OUT=[-Z,0,C],TOP=1.55,LOW=-1.31,NX=38,NY=23,WALL=[67,67,65,55,40,27,14,3,-4,-9,-12,-15,-18,-22,-27,-31,-33,-33,-32,-31,-30,-30,-31,-34,-37,-37,-35,-33,-29,-23,-14,0,11,15,16,14,9,1,64,61,49,34,21,11,2,-6,-11,-16,-19,-21,-24,-26,-29,-31,-33,-33,-32,-31,-31,-31,-32,-34,-36,-36,-35,-33,-30,-27,-21,-14,-6,2,3,-2,-4,-6,50,46,39,28,15,7,0,-7,-13,-18,-21,-24,-26,-28,-29,-31,-33,-33,-32,-31,-31,-31,-32,-33,-33,-32,-31,-29,-28,-27,-25,-23,-23,-21,-21,-22,-24,-24,40,39,37,28,17,14,5,-6,-12,-18,-22,-25,-28,-29,-31,-32,-33,-33,-32,-32,-31,-32,-32,-33,-32,-31,-30,-28,-27,-27,-27,-27,-30,-33,-34,-35,-34,-33,37,37,37,31,20,17,12,-4,-13,-19,-23,-27,-30,-32,-34,-35,-35,-35,-34,-34,-34,-34,-34,-34,-33,-31,-30,-28,-27,-27,-27,-27,-33,-39,-44,-52,-40,-35,37,37,37,34,24,18,17,4,-13,-20,-25,-29,-33,-35,-37,-37,-38,-37,-37,-37,-37,-36,-35,-34,-32,-30,-29,-27,-27,-26,-26,-27,-34,-41,-55,-90,-76,-44,37,37,37,34,25,19,17,11,-7,-19,-24,-29,-33,-36,-38,-38,-39,-38,-37,-37,-37,-36,-35,-33,-31,-29,-28,-27,-27,-26,-26,-27,-34,-39,-54,-98,-103,-82,38,38,37,32,22,17,14,10,1,-10,-18,-24,-29,-33,-34,-35,-35,-35,-35,-35,-36,-35,-34,-32,-31,-29,-28,-28,-27,-27,-27,-28,-33,-36,-44,-83,-102,-94,40,39,38,31,18,12,9,6,1,-6,-13,-18,-23,-27,-29,-31,-32,-33,-35,-35,-35,-35,-34,-33,-32,-30,-29,-29,-29,-28,-29,-29,-33,-34,-34,-45,-64,-52,42,42,40,31,18,10,6,2,-2,-8,-14,-18,-22,-26,-28,-30,-32,-33,-34,-35,-36,-36,-35,-34,-34,-32,-31,-30,-28,-28,-28,-28,-32,-31,-28,-26,-27,-28,46,45,41,32,21,13,7,1,-5,-11,-15,-19,-23,-26,-29,-30,-32,-33,-35,-36,-37,-37,-36,-35,-34,-32,-30,-28,-26,-25,-25,-26,-29,-28,-25,-24,-25,-26,48,48,43,33,25,17,11,4,-3,-9,-14,-18,-23,-26,-28,-30,-32,-33,-35,-35,-36,-36,-35,-34,-32,-30,-26,-20,-18,-20,-20,-21,-24,-25,-23,-23,-23,-25,51,50,45,37,29,22,15,9,2,-4,-10,-15,-18,-22,-25,-27,-29,-31,-32,-33,-33,-33,-32,-31,-28,-21,-12,-10,-12,-15,-15,-16,-19,-19,-19,-20,-20,-22,57,55,49,41,34,27,20,13,7,1,-5,-10,-13,-17,-20,-24,-26,-28,-29,-29,-29,-29,-28,-24,-14,-8,-7,-7,-9,-11,-10,-10,-11,-12,-12,-12,-13,-13,66,63,54,45,38,31,25,19,13,7,2,-4,-8,-11,-15,-19,-22,-24,-24,-24,-24,-23,-17,-8,-6,-6,-6,-5,-3,-1,0,1,1,1,2,2,0,0,83,78,63,51,42,35,29,24,19,14,10,4,-1,-5,-9,-13,-16,-18,-19,-19,-18,-12,-4,-3,-4,-5,-3,4,10,14,16,16,15,16,18,18,19,23,101,97,78,59,48,40,35,30,25,22,22,15,7,2,-2,-5,-8,-10,-12,-12,-8,-1,0,-2,-3,-1,9,21,25,24,22,20,19,20,21,24,31,38,107,106,96,70,55,46,41,36,32,32,35,34,21,12,7,4,2,0,-2,-2,5,6,4,1,1,9,25,32,31,28,24,21,20,20,22,25,33,39,108,108,104,85,65,53,47,42,39,38,43,48,47,34,21,15,12,10,9,13,17,15,9,7,10,24,35,34,32,30,24,20,19,19,20,23,30,37,108,107,107,100,80,62,54,50,46,45,49,55,59,60,52,38,30,29,35,39,33,24,19,18,27,43,43,40,33,26,17,13,12,11,11,12,15,22,107,107,107,106,95,75,63,57,54,53,54,58,62,63,63,62,60,57,56,56,52,42,41,43,49,51,49,42,31,16,8,5,4,3,2,2,2,5,107,107,107,106,102,89,73,65,62,60,60,61,63,64,64,64,63,61,58,57,58,58,57,54,52,52,51,42,24,10,5,4,2,1,0,-1,-1,-1,107,107,107,106,103,98,84,71,66,63,62,63,64,65,65,65,64,62,60,59,59,59,59,56,53,52,51,42,19,7,4,3,2,0,-1,-1,-1,-1],RIM=[583,-1306,582,-1246,578,-1222,566,-1197,528,-1145,513,-1118,494,-1010,489,-914,490,-860,485,-800,494,-698,505,-637,504,-568,507,-500,502,-427,487,-388,464,-357,365,-288,340,-277,311,-280,253,-318,164,-343,125,-364,77,-382,18,-419,-70,-499,-96,-527,-114,-557,-154,-649,-153,-669,-144,-677,-133,-679,-23,-649,90,-646,154,-650,186,-659,236,-687,257,-701,271,-718,287,-750,301,-807,301,-840,292,-873,279,-896,238,-951,151,-1038,128,-1057,103,-1068,51,-1082,-28,-1135,-123,-1172,-208,-1195,-279,-1208,-341,-1225,-462,-1237,-492,-1238,-540,-1236,-665,-1216,-716,-1201,-812,-1141,-826,-1125,-863,-1066,-885,-1004,-894,-895,-892,-859,-875,-780,-846,-695,-801,-578,-774,-533,-704,-441,-649,-382,-565,-310,-471,-248,-387,-188,-347,-156,-299,-126,-258,-95,-194,-63,-131,-18,-106,-7,-77,-1,-48,0,60,0,84,0,126,7,157,24,210,73,314,131,372,169,456,241,490,285,511,336,526,436,521,520,519,574,510,644,498,708,494,766,484,862,454,971,430,1025,403,1058,373,1088,342,1111,313,1124,215,1151,144,1152,72,1148,43,1140,-3,1120,-63,1084,-132,1051,-189,1012,-265,926,-301,854,-318,794,-326,753,-330,685,-348,607,-371,529,-371,499,-363,490,-349,485,-258,475,-209,464,-167,446,-137,422,-103,372,-93,328,-102,289,-135,250,-197,192,-282,145,-305,138,-412,113,-504,104,-588,103,-652,117,-764,155,-790,165,-867,214,-895,240,-947,308,-969,346,-985,390,-1002,498,-1003,598,-999,676,-1009,802,-999,892,-1001,946,-1001,1024,-991,1096,-987,1204,-987,1246,-985,1268,-966,1357,-943,1436,-911,1505,-881,1543,-825,1600];
 const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},v=new THREE.Vector3(),w=new THREE.Vector3(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),g3=a=>`vec3(${a.map(e=>e.toFixed(6)).join(', ')})`;
 const wall=(x,y)=>{const a=Math.min(NX-1.001,Math.max(0,(x+4.6)*5)),b=Math.min(NY-1.001,Math.max(0,(y+1.4)*5)),i=a|0,j=b|0,e=a-i,f=b-j,k=j*NX+i;return .01*((WALL[k]*(1-e)+WALL[k+1]*e)*(1-f)+(WALL[k+NX]*(1-e)+WALL[k+NX+1]*e)*f);};
 const upper=(y,z)=>y>.40-.75*z,bell=x=>Math.exp(-x*x),shaped=(x,y,z,up,o)=>{
 const p=z-wall(x,y),k=sm(-.9,-2.4,x);o[0]=x;o[1]=y;o[2]=z;
 if(up){if(x>-3){const s=sm(-.04,.07,p)*k,t=2.42-.94*Math.max(-x-1.6,0)**2,h=Math.min(1.1,Math.max(0,(t-y)/(t-.2)));o[1]+=s*.40*(t-.2)*h;o[2]-=s*.20*h*p;}}
 else{const s=sm(0,.22,p)*sm(-1.55,-1.05,y),b=.22*bell((x+3.05)/.5)-.09*bell((x+1.9)/.5)*sm(-.9,-1.4,x);o[1]+=s*((y+.45)*b-.05*bell((x+3)/.6));o[2]+=s*.9*b*p;}
 };
 const top=(x,z)=>TOP-.7*Math.min(.75,Math.max(x-.6,0))-.5*Math.min(1,Math.max(z,0)),low=(x,z)=>LOW+.5*Math.max(z-.85+.5*Math.max(x-.6,0),0),deep=(y,t,l,z)=>sm(l+.02,l+.5,y)*(1-sm(t-.42,t-.02,y))*(1-sm(.25,1.3,z));
 const room=(x,y,z)=>{const a=x*ALONG[0]+z*ALONG[2],b=x*OUT[0]+z*OUT[2],t=top(a,b),l=low(a,b);return Math.min(z-wall(x,y)+.065+.21*deep(y,t,l,b),t-y,y-l,1.9-x,1.31-b);};
 const SN=24,SD=1.5,SIDE={value:null},side=new Float32Array(SN*SN*4),HI=TOP-LOW,ROOT=[[-.12,1.25],[1.23,.86]],EDGE=[-.88,-.52,-.18,.34,.51,.61,.71,.84,1.00,1.12,1.24,1.41,1.53,1.60,1.66,1.72];
 const sides=()=>{for(let j=0;j<SN;j++){const d=SD*j/(SN-1),at=y=>{const f=x=>x*ALONG[2]+d*OUT[2]-wall(x*ALONG[0]+d*OUT[0],y)+.087+.045*sm(.85,1.05,d)*sm(.1,.35,y);let a=-1.2,b=3.2;for(let n=0;n<14;n++){const m=(a+b)/2;if(f(m)>0)a=m;else b=m;}return a;},e=Math.min(14.999,d*10),k=e|0,lift=low(at(LOW),d)-LOW;for(let i=0;i<SN;i++){const y=LOW+HI*i/(SN-1),a=at(y);side.set([a,deep(y,top(a,d),low(a,d),d),EDGE[k]+(EDGE[k+1]-EDGE[k])*(e-k),lift],4*(j*SN+i));}}};
 const look=(y,d,o)=>{const a=Math.min(SN-1.001,Math.max(0,(y-LOW)/HI*(SN-1))),b=Math.min(SN-1.001,Math.max(0,d/SD*(SN-1))),i=a|0,j=b|0,e=a-i,f=b-j,k=4*(j*SN+i);for(let c=0;c<4;c++)o[c]=(side[k+c]*(1-e)+side[k+4+c]*e)*(1-f)+(side[k+4*SN+c]*(1-e)+side[k+4*SN+4+c]*e)*f;return o;};
 const A=[0,0,0,0],B=[0,0,0,0],R0=[0,0,0,0],R1=[0,0,0,0],slip=(x,y,d,o)=>{
 look(y,0,A);const up=y>.10+.35*(x+.1),R=ROOT[up?1:0],t=sm(0,.35,A[0]-x),u=Math.min(1,d/R[1]),s=Math.sqrt(1-u*u)*(1-.30*u),w=up?sm(.95,1.52,y):0,r0=look(R[0],0,R0)[0],rim=top(look(R[0],d,R1)[2],d),down=up?Math.max(0,R[0]+.14-rim):0,r1=look(R[0]-down,d,R1)[0];
 let y1=y+(R[0]-down+(y-R[0])*s-y)*t-down*Math.min(1,Math.max(0,y-.2))*(1-t);y1+=(y+rim-TOP-y1)*w+R1[3]*(1-sm(LOW,LOW+.6,y))*(1-t);look(y1,d,B);const own=look(y1,0,R0)[0];
 let x1=x>A[0]?B[0]+(x-A[0])*(.02+B[1])/(.02+A[1]):x+(r0+(x-r0)*s-x)*t+(B[0]-own)*(1-t)+(r1-r0)*t;if(x<A[0])x1+=(B[0]+(x-A[0])*Math.max(0,B[0]-R1[2])/(A[0]-EDGE[0])-x1)*w;if(up&&x<A[0])x1+=(B[0]-x1)*sm(.60,.92,d);o[0]=x1;o[1]=y1;return o;};
 const n3=e=>e.toFixed(3),SLIP=`uniform highp sampler2D uSide; uniform highp float uFar;
highp vec4 look(highp float y, highp float d) { return textureLod(uSide, (vec2(clamp((y - ${n3(LOW)}) / ${n3(HI)}, 0.0, 1.0), clamp(d / ${n3(SD)}, 0.0, 1.0)) * ${n3(SN-1)} + 0.5) / ${n3(SN)}, 0.0); }
void slip(inout highp vec3 T) { highp float x = T.x * 1e-4, y = T.y * 1e-4, d = uFar; bool up = y > 0.10 + 0.35 * (x + 0.1); highp vec2 R = up ? vec2(${ROOT[1].map(n3).join(', ')}) : vec2(${ROOT[0].map(n3).join(', ')}), A = look(y, 0.0).xy; highp vec4 r1 = look(R.x, d); highp float rim = ${n3(TOP)} - 0.5 * min(d, 1.0) - 0.7 * clamp(r1.z - 0.6, 0.0, 0.75), down = up ? max(0.0, R.x + 0.14 - rim) : 0.0; if (down > 0.0) r1 = look(R.x - down, d);
highp float t = smoothstep(0.0, 0.35, A.x - x), u = min(1.0, d / R.y), s = sqrt(1.0 - u * u) * (1.0 - 0.30 * u), w = up ? smoothstep(0.95, 1.52, y) : 0.0, r0 = look(R.x, 0.0).x, y1 = mix(mix(y - down * clamp(y - 0.2, 0.0, 1.0), R.x - down + (y - R.x) * s, t), y + rim - ${n3(TOP)}, w) + r1.w * (1.0 - smoothstep(${n3(LOW)}, ${n3(LOW+.6)}, y)) * (1.0 - t);
highp vec2 B = look(y1, d).xy; highp float x1 = x > A.x ? B.x + (x - A.x) * (0.02 + B.y) / (0.02 + A.y) : mix(mix(x, r0 + (x - r0) * s, t) + mix(B.x - look(y1, 0.0).x, r1.x - r0, t), B.x + (x - A.x) * max(0.0, B.x - r1.z) / (A.x + ${n3(-EDGE[0])}), w); if (up && x < A.x) x1 = mix(x1, B.x, smoothstep(0.60, 0.92, d)); T = vec3(x1 * 1e4, y1 * 1e4, T.z + d * 1e4); }
`;
 const oct=(x,y,z,o,i)=>{const l=32767/(Math.abs(x)+Math.abs(y)+Math.abs(z)+1e-12);let a=x*l,b=y*l;if(z<0){const c=(32767-Math.abs(b))*(a<0?-1:1),e=(32767-Math.abs(a))*(b<0?-1:1);a=c;b=e;}o[i]=Math.round(a);o[i+1]=Math.round(b);},unoct=(a,b,o)=>{a/=32767;b/=32767;let z=1-Math.abs(a)-Math.abs(b);const t=Math.max(-z,0);a+=a<0?t:-t;b+=b<0?t:-t;const l=Math.hypot(a,b,z);o[0]=a/l;o[1]=b/l;o[2]=z/l;};
 const H={WHOLE:2.12,ready:false,tail:null,bite:{value:new THREE.Vector3(0,0,0)},tip:{value:new THREE.Vector3(-1,0,9)},far:{value:0},SIDE,SLIP,
 HEAD:`fxCov *= fxEdge(vCm.y + 12.4 - 0.25 * (vCm.x - 4.0)); if (uBite.x != 0.0) { vec3 q = vCm - ${g3(AT)}; float ahead = dot(q, ${g3(OUT)}) - uBite.z, on = min(ahead, vFold == 0.0 ? -1.0 : vFold - 0.002); fxCov *= fxEdge(on * uBite.x); }`,
 rim(g){const c=new THREE.CatmullRomCurve3([-8.30,1.60,-.06,-8.47,1.36,-.09,-8.52,1.23,-.25,-8.40,1.11,-.50,-8.16,.86,-.71,-7.88,.58,-.755,-7.62,.33,-.77,-7.46,.17,-.68,-7.33,.03,-.49,-7.24,-.06,-.24,-7.12,-.16,-.10,-6.95,-.34,-.04].reduce((a,e,i,l)=>{if(i%3===0)a.push(new THREE.Vector3(e-.03,l[i+1]-.05,Math.min(-.12,l[i+2]-.06)));return a;},[])),t=new THREE.TubeGeometry(c,30,.115,9),A=g.attributes,X=g.userData.box,n=A.position.count,m=t.attributes.position.count,P=t.attributes.position.array,N=t.attributes.normal.array;for(let i=0;i<m;i++){const e=.055*Math.sin(Math.PI*Math.floor(i/10)/30)**2-.03;for(let q=0;q<3;q++)P[3*i+q]+=e*N[3*i+q];}
 const put=(k,e,f)=>{const a=A[k],b=new a.array.constructor((n+m)*e);b.set(a.array);for(let i=0;i<m;i++)f(b,(n+i)*e,i);g.setAttribute(k,new THREE.BufferAttribute(b,e,a.normalized));};
 put('position',3,(b,o,i)=>{for(let q=0;q<3;q++)b[o+q]=Math.round(65535*Math.min(1,Math.max(0,(P[3*i+q]-X[0][q])/X[1][q])));});put('aN',2,(b,o,i)=>oct(N[3*i],N[3*i+1],N[3*i+2],b,o));put('aCol',4,(b,o)=>b.set([190,128,102,110],o));put('aBake',4,(b,o)=>b.set([200,180,0,0],o));put('aKind',4,(b,o)=>b.set([0,64,0,0],o));
 const I=new Uint16Array(g.index.count+t.index.count);I.set(g.index.array);for(let i=0;i<t.index.count;i++)I[g.index.count+i]=t.index.array[i]+n;g.setIndex(new THREE.BufferAttribute(I,1));t.dispose();},
 tails(g,g2){if(H.from&&H.from[0]===g)return H.to;H.rim(g);H.rim(g2);const N=RIM.length/2,M=26,n=N*M+66+25*23,r=new THREE.BufferGeometry(),I=[];r.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3*n),3));r.setAttribute('aN',new THREE.BufferAttribute(new Int16Array(2*n),2,true));r.setAttribute('aCol',new THREE.BufferAttribute(new Uint8Array(4*n),4,true));r.setAttribute('aBake',new THREE.BufferAttribute(new Uint8Array(4*n),4,true));r.setAttribute('aKind',new THREE.BufferAttribute(new Uint8Array(4*n),4,false));r.setAttribute('aFold',new THREE.BufferAttribute(new Float32Array(n).fill(9),1));
 for(let j=0;j<M-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i,b=a+N;I.push(a,b,a+1,a+1,b,b+1);}
 for(let j=0;j<6;j++)for(let i=0;i<11;i++){const k=N*M+11*j+i,y=-14.6-j,m=2.80-.242*(y+14.6),a=Math.PI*i/10,c=Math.cos(a),e=Math.sin(a),A=r.attributes;A.position.array.set([m-.53*c,y,-.02-.52*e],3*k);oct(c,.05,e,A.aN.array,2*k);A.aCol.array.set([186,92,86,87],4*k);A.aBake.array.set([90+70*(1-e),70+60*(1-e),0,0],4*k);A.aKind.array.set([24,128,0,0],4*k);A.aFold.array[k]=-1;if(i<10&&j<5)I.push(k,k+11,k+1,k+1,k+11,k+12);}
 for(let j=0;j<22;j++)for(let i=0;i<24;i++){const a=N*M+66+25*j+i,b=a+25;I.push(a,b,a+1,a+1,b,b+1);}
 r.setIndex(new THREE.BufferAttribute(new Uint16Array(I),1));r.userData={box:[[0,0,0],[1,1,1]]};r.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e3);H.from=[g,g2];H.to=r;H.done=false;return r;},
 *fold(){
 const o=[0,0,0],a1=[0,0,0],a2=[0,0,0],a3=[0,0,0],N0=[0,0,0],sum=[0,0,0,0,0,0,0,0,0,0,0,0],jobs=[],kinds=new Map(),near=[],bare=[];
 for(const g of H.from){
 const X=g.userData.box,P=g.attributes.position.array.slice(),N=g.attributes.aN.array.slice(),n=P.length/3,F=new Float32Array(n).fill(-1),I=g.index.array,J=[],lit=[],col=g.attributes.aCol.array,bake=g.attributes.aBake.array,kind=g.attributes.aKind.array;
 for(let i=0,k=0;i<n;i++){
 const x=P[3*i]/65535*X[1][0]+X[0][0]-AT[0];if(x<-4.4||x>2.6)continue;const y=P[3*i+1]/65535*X[1][1]+X[0][1]-AT[1];if(y<-1.5||y>3)continue;const z=P[3*i+2]/65535*X[1][2]+X[0][2]-AT[2];if(z>1.035)continue;
 if(x<-.9){const up=upper(y,z);shaped(x,y,z,up,o);if(Math.abs(o[1]-y)+Math.abs(o[2]-z)>1e-4){
 const e=.01;shaped(x+e,y,z,up,a1);shaped(x,y+e,z,up,a2);shaped(x,y,z+e,up,a3);for(let c=0;c<3;c++){a1[c]-=o[c];a2[c]-=o[c];a3[c]-=o[c];}unoct(N[2*i],N[2*i+1],N0);
 const cr=(p,q,c)=>p[(c+1)%3]*q[(c+2)%3]-p[(c+2)%3]*q[(c+1)%3],m=c=>cr(a2,a3,c)*N0[0]+cr(a3,a1,c)*N0[1]+cr(a1,a2,c)*N0[2];oct(m(0),m(1),m(2),N,2*i);
 for(let c=1;c<3;c++)P[3*i+c]=Math.round(Math.min(1,Math.max(0,(o[c]+AT[c]-X[0][c])/X[1][c]))*65535);}}
 F[i]=room(x,y,z);const b=x*OUT[0]+z*OUT[2];if(g===H.from[0]&&F[i]>.5&&Math.abs(b)<.6&&z>.15&&y<.9){for(let c=0;c<4;c++){sum[c]+=col[4*i+c];sum[c+4]+=bake[4*i+c];}sum[8]++;const s=Array.from(kind.subarray(4*i,4*i+4)).join();kinds.set(s,(kinds.get(s)||0)+1);}
 if(g===H.from[0]&&Math.abs(b)<.09&&F[i]>-.03)near.push(x*ALONG[0]+z*ALONG[2],y,col[4*i],col[4*i+1],col[4*i+2],bake[4*i],bake[4*i+1]);
 if(g===H.from[0]&&b>-.15&&b<1.9&&F[i]<.01&&F[i]>-.4)bare.push(b,y,col[4*i],col[4*i+1],col[4*i+2],bake[4*i],bake[4*i+1]);
 if(b>-.05&&F[i]>-.45&&F[i]<.03){const s=sm(-.45,-.05,F[i])*sm(-.05,.1,b);for(let c=0;c<2;c++){const h=150-30*c;if(bake[4*i+c]<h)lit.push(4*i+c,bake[4*i+c]+(h-bake[4*i+c])*s);}}
 if(++k%300===0)yield;
 }
 yield;const gone=i=>F[i]>.004&&(P[3*i]/65535*X[1][0]+X[0][0]-AT[0])*OUT[0]+(P[3*i+2]/65535*X[1][2]+X[0][2]-AT[2])*OUT[2]>.002;
 for(let i=0;i<I.length;i+=3){if(!(F[I[i]]>0&&gone(I[i])&&gone(I[i+1])&&gone(I[i+2])))J.push(I[i],I[i+1],I[i+2]);if(i%15000===14997)yield;}
 jobs.push([g,P,N,F,new Uint16Array(J),lit]);yield;
 }
 sides();yield;const h=new Uint16Array(side.length);for(let i=0;i<h.length;i++)h[i]=THREE.DataUtils.toHalfFloat(side[i]);const t=new THREE.DataTexture(h,SN,SN,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;SIDE.value=t;
 const r=H.to,RN=RIM.length/2,M=26,P=r.attributes.position.array,N=r.attributes.aN.array,L=[],all=Math.max(1,sum[8]),kn=[...kinds].sort((a,b)=>b[1]-a[1])[0],K=kn?kn[0].split(',').map(Number):[0,128,0,0];
 for(let j=0;j<M;j++){const d=j?1.32*Math.pow((j-1)/(M-2),1.15):-.08;
 for(let i=0;i<RN;i++){slip(RIM[2*i]/1000,RIM[2*i+1]/1000,Math.max(d,0),o);L.push(o[0]+.84*Math.min(d,0),o[1],d);}yield;}
 let seam=new Float32Array(5*RN);for(let i=0;i<RN;i++){let m=9,n=0;for(let e=0;e<near.length;e+=7){const q=(near[e]-RIM[2*i]/1000)**2+(near[e+1]-RIM[2*i+1]/1000)**2;if(q<m){m=q;n=e;}}for(let c=0;c<5;c++)seam[5*i+c]=near[n+2+c];}yield;
 for(let p=0;p<4;p++){const q=seam.slice();for(let i=5;i<q.length-5;i++)seam[i]=.25*q[i-5]+.5*q[i]+.25*q[i+5];}
 for(let j=0;j<M;j++){for(let i=0;i<RN;i++){
 const k=j*RN+i,at=(a,b)=>3*(Math.min(M-1,Math.max(0,a))*RN+Math.min(RN-1,Math.max(0,b))),a=at(j,i-1),b=at(j,i+1),c=at(j-1,i),e=at(j+1,i),ux=L[b]-L[a],uy=L[b+1]-L[a+1],uz=L[b+2]-L[a+2],wx=L[e]-L[c],wy=L[e+1]-L[c+1],wz=L[e+2]-L[c+2];let nx=wy*uz-wz*uy,ny=wz*ux-wx*uz,nz=wx*uy-wy*ux;const l=Math.hypot(nx,ny,nz);if(l<1e-9){nx=-.6;ny=0;nz=.8;}
 for(let c=0;c<3;c++)P[3*k+c]=AT[c]+ALONG[c]*L[3*k]+OUT[c]*L[3*k+2]+(c===1?L[3*k+1]:0);oct(nx*ALONG[0]+nz*OUT[0],ny,nx*ALONG[2]+nz*OUT[2],N,2*k);
const d=L[3*k+2],x0=RIM[2*i]/1000,hid=Math.max(1-sm(.12,.5,look(RIM[2*i+1]/1000,0,A)[0]-x0),sm(.95,-.35,-(nx*.8-ny*.25)/(l||1))*.9)*(1-.8*sm(.35,1.15,d)),open=1-.55*hid;const f=sm(.02,.75,L[3*k+2]);for(let c=0;c<4;c++){const a=sum[c]/all,b=sum[c+4]/all*(c<2?open:1);r.attributes.aCol.array[4*k+c]=c<3?seam[5*i+c]*(1-f)+a*f:a;r.attributes.aBake.array[4*k+c]=c<2?seam[5*i+3+c]*(1-f)+b*f:b;r.attributes.aKind.array[4*k+c]=K[c];}}yield;}
 {const G=[],K0=RN*M+66,A1=r.attributes,back=(y,d,t,l)=>{let a=-1.2,b=3.2;for(let n=0;n<13;n++){const x=(a+b)/2;if(x*ALONG[2]+d*OUT[2]-wall(x*ALONG[0]+d*OUT[0],y)+.093+.07*(1-sm(0,.16,y-l))+.21*deep(y,t,l,d)>0)a=x;else b=x;}return a;};
 for(let j=0;j<23;j++){const d=1.31*j/22-.06*(j===0),D=Math.max(d,0),l=low(look(LOW,D,A)[0],D)-.03,t=top(look(TOP,D,A)[0],D)+.03;for(let i=0;i<25;i++){let y=l+(t-l)*Math.min(i,23)/23,x=back(y,D,t-.03,l+.03);if(i===24){x=Math.min(x,A[2]+.04);y=top(x,D)+.03;}G.push(x+.84*Math.min(d,0),y,d);}yield;}
 for(let j=0;j<23;j++){for(let i=0;i<25;i++){
 const k=25*j+i,a=3*(25*j+Math.max(0,i-1)),b=3*(25*j+Math.min(23,i+1)),c=3*(25*Math.max(0,j-1)+i),e=3*(25*Math.min(22,j+1)+i),ux=G[b]-G[a],uy=G[b+1]-G[a+1],uz=G[b+2]-G[a+2],wx=G[e]-G[c],wy=G[e+1]-G[c+1],wz=G[e+2]-G[c+2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;if(nx>0){nx=-nx;ny=-ny;nz=-nz;}
 const q=K0+k;for(let v=0;v<3;v++)P[3*q+v]=AT[v]+ALONG[v]*G[3*k]+OUT[v]*G[3*k+2]+(v===1?G[3*k+1]:0);oct(nx*ALONG[0]+nz*OUT[0],ny,nx*ALONG[2]+nz*OUT[2],N,2*q);
 let W=0;const s=[0,0,0,0,0];for(let n=0;n<bare.length;n+=7){const f=1/((bare[n]-G[3*k+2])**2+(bare[n+1]-G[3*k+1])**2+.006)**2;W+=f;for(let v=0;v<5;v++)s[v]+=f*bare[n+2+v];}const dim=1-.4*(1-sm(0,.55,G[3*k+2]));
 A1.aCol.array.set([s[0]/W,s[1]/W,s[2]/W,87],4*q);A1.aBake.array.set([s[3]/W*dim,s[4]/W*dim,0,0],4*q);A1.aKind.array.set(K,4*q);A1.aFold.array[q]=-1;}yield;}}
 {const I=r.index.array,D=k=>(P[k]-AT[0])*OUT[0]+(P[k+2]-AT[2])*OUT[2],X=k=>(P[k]-AT[0])*ALONG[0]+(P[k+2]-AT[2])*ALONG[2];for(let i=0;i<I.length;i+=3){const a=3*I[i],b=3*I[i+1],c=3*I[i+2];if(P[a+1]-AT[1]>-.7&&Math.max(X(a),X(b),X(c))>1.68&&Math.max(D(a),D(b),D(c))>1.1)I[i]=I[i+1]=I[i+2]=0;}r.index.needsUpdate=true;}yield;
 for(const[g,p,nn,F,J,lit]of jobs){const u=g.attributes.aBake;for(let i=0;i<lit.length;i+=2)u.array[lit[i]]=lit[i+1];u.needsUpdate=true;g.attributes.position.array.set(p);g.attributes.position.needsUpdate=true;g.attributes.aN.array.set(nn);g.attributes.aN.needsUpdate=true;g.setAttribute('aFold',new THREE.BufferAttribute(F,1));g.setIndex(new THREE.BufferAttribute(J,1));yield;}for(const k in r.attributes)r.attributes[k].needsUpdate=true;
 },
 *bits(K){const s=SETS.head(K);yield;if(!H.done){yield*H.fold();H.done=true;}return s;},
 turn(L){
 const lw=L.lw,a=T*sm(1.36,1.68,-lw),g=L.g;
 v.set(...AT).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion).add(g.position);g.quaternion.multiply(q.setFromAxisAngle(Y,a));w.set(...AT).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion);g.position.copy(v).sub(w);
 const far=H.ready?1.20*(1-sm(1.50,1.82,-lw)):9;H.far.value=Math.min(1.42,far);H.tip.value.set(-1,0,lw>-1.5?9:far);if(H.tail)H.tail.visible=lw>-2.6;
 H.bite.value.set(H.done?-1:0,.07*sm(2.02,H.WHOLE,-lw)*Math.pow(10,Math.max(0,-2.26-lw)),0);
 H.tip.value.y=H.bite.value.y;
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
yield;const NOSECUT={TURN:{value:null},AIRT:{value:null},AIRW:{value:null},FILE:PLATES.file('ns_cut',"the nose's cut"),OURS:0,FAR:{value:1e6},edgeOf:w=>w>47?0:w<34?1e6:6*Math.pow(120,(47-w)/13),ours:w=>{const x=(46-w)/34.5;return x<=0? .01:x>.995?1e6:40*x*x/(1-x);},MOOD:{top:'#3a1a16',low:'#200d0b',pool:'#8f4d42',size:1.25,up:.30}};
yield;const NOSELAWN_PATCH='0.26 * sin(p.x * 0.71 + 1.9 * sin(p.y * 0.53 + 0.4)) + 0.20 * sin(p.y * 0.83 + 1.6 * sin(p.x * 0.47 + 1.1))';
yield;const NOSELAWN={
 BEAT:{value:null},CELLS:{value:null},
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
 SWELL:`vec2 swell(highp vec2 p) {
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
attribute vec4 aFoot, aBlade; attribute vec2 iAt; uniform highp sampler2D uBeatT, uGround; uniform highp vec4 uGive; uniform highp vec3 uGrow; varying vec4 vC;
FX_HEAD
void main() {
highp vec2 g = iAt + vec2(aFoot.x, -aFoot.y) * 256.0; float s = aBlade.y, r1 = aFoot.z, r2 = aFoot.w; vec2 sw = swell(g); float y0 = level(textureLod(uGround, vec2((g.x + 2048.0) / 64.0 + 0.5, -g.y / 64.0 + 0.5) / vec2(65.0, 33.0), 0.0).r);
y0 += hill(g); float k = uGrow.x * mix(1.0, brow(g).y, smoothstep(-9.0, -5.0, g.y)) * smoothstep(uGrow.y, 0.70 * uGrow.y, -g.y) * smoothstep(0.75, 1.15, length(g) / max(uGive.y, 0.01)) * (0.80 + 0.24 * r2 + 0.20 * sin(r1 * 9.0));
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
 *make(set,L,F,give,flat,U){
 const cells=F.arr('tufts'),G=F.arr('ground'),n=cells.length/2,v1=v=>({value:v}),h=new Uint16Array(G.length);for(let i=0;i<h.length;i++)h[i]=THREE.DataUtils.toHalfFloat(G[i]/10);
 const ground=new THREE.DataTexture(h,65,33,THREE.RedFormat,THREE.HalfFloatType);ground.minFilter=ground.magFilter=THREE.LinearFilter;ground.needsUpdate=true;if(set.own)set.own(ground);yield;
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,reach=v1(1000),all=[],u16=x=>Math.round(65535*(x-Math.floor(x)));
 const net=function*(name,per,rows,wide,of,deep){
 const S=rows===1?[[0,0],[1,0],[.5,1]]:[[0,0],[1,0],[.08,.5],[.92,.5],[.5,1]],I0=rows===1?[0,1,2]:[0,1,2,1,3,2,2,3,4],foot=[],blade=[],I=[];let m=0;
 for(let i=0;i<n;i+=of){
 const x=cells[2*i]/65535,y=cells[2*i+1]/65535;if(y>deep)continue;const tone=rnd();
 for(let b=0;b<per;b++){const a=6.283*(b+rnd())/per,q=per>1?(1.0+1.0*rnd())/256:0,X=u16(x+q*Math.cos(a)),Y=u16(y+q*Math.sin(a)),r1=u16(.999*(tone+.12*rnd())),r2=u16(.999*rnd()),w=Math.round(255*wide*(.8+.4*rnd())/8);for(const[e,s]of S){foot.push(X,Y,r1,r2);blade.push(Math.round(255*e),Math.round(255*s),w,0);}for(const e of I0)I.push(m+e);m+=S.length;}
 if(i%200<of)yield;
 }
 const g=new THREE.InstancedBufferGeometry(),at=new THREE.InstancedBufferAttribute(new Float32Array(2*40),2);g.setAttribute('aFoot',new THREE.BufferAttribute(new Uint16Array(foot),4,true));g.setAttribute('aBlade',new THREE.BufferAttribute(new Uint8Array(blade),4,true));g.setAttribute('iAt',at);g.setIndex(new THREE.BufferAttribute(m>65535?new Uint32Array(I):new Uint16Array(I),1));g.instanceCount=0;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);yield;
 const grow=v1(new THREE.Vector3(0,1000,1)),mat=FX.shader(set,'hairs',NOSELAWN.VERT,NOSELAWN.FRAG,{head:NOSELAWN.LEVEL+NOSELAWN.HILL+NOSELAWN.AIRY+NOSELAWN.SWELL},{uBeatT:NOSELAWN.BEAT,uTopT:NOSELAWN.TOPT,uGround:v1(ground),uGive:v1(give),uFlat:v1(flat),uGrow:grow,uAirT:NOSECUT.AIRT,uTurn:NOSECUT.TURN,uAirW:NOSECUT.AIRW});mat.side=THREE.DoubleSide;mat.blending=THREE.NoBlending;
 const e=new THREE.Mesh(g,mat);e.frustumCulled=false;e.visible=false;e.name='ns_cut hairs '+name;e.renderOrder=-1;L.g.add(e);all.push(e);yield;
 return{e,put(g0,r,rowA,rowB,unit,thin){e.visible=g0>.01&&!!NOSELAWN.BEAT.value;grow.value.set(g0,r,thin||1);if(!e.visible)return;let c=0;for(let j=rowA;j<rowB&&256*j<r;j++){const half=1.1*(2.9*unit+256*(j+deep)),K=Math.ceil(half/256);for(let i=0;i<2*K&&c<40;i++){const x=256*(i&1?-(i+1)/2:i/2);if(Math.abs(x+128)-128>half)continue;at.array[2*c]=x;at.array[2*c++ +1]=-256*j;}}g.instanceCount=c;at.needsUpdate=true;}};
 };
 const far=yield*net('far',1,1,4.6,2,1),mid=yield*net('mid',2,1,2.7,1,1),near=yield*net('near',5,2,1.0,1,.5),sm=PLATES.sm;
 return{all,update(unit){const on=unit>11?1-sm(250,410,unit):0,r=Math.min(1150,4.7*unit),close=1-sm(300,330,unit),fine=1-sm(110,170,unit),here=.75*NOSECUT.edgeOf(unit)>r?0:on;far.put(here,r,close>0?1:0,4,unit);mid.put(here*close*sm(26,40,unit),r,0,1,unit,.22+.78*sm(42,78,unit));near.put(here*fine,r,0,1,unit,.45+.55*sm(42,78,unit));
 return[on,r];}};
 },
};
yield;const NOSEPLATES={
 AIR:`uniform highp mat3 uTurn; uniform vec4 uHaze; uniform vec3 uAir; uniform sampler2D uAirT;

vec3 air(vec3 V) {
if (uAir.x < 0.001) return uHaze.rgb; vec3 l = -(V * uTurn), t = texture2D(uAirT, l.xy * vec2(0.5, -0.5) + 0.5).rgb;
return mix(uHaze.rgb, t * t * (0.25 * (0.985 + 0.03 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))))), uAir.x);
}
float framed(vec3 l) { return smoothstep(0.92, 0.66, abs(l.x)) * smoothstep(0.74, 0.44, l.y) * smoothstep(-0.62, -0.34, l.y); }

vec3 wetted(vec3 c, vec3 N, vec3 V, float g, float glint) {
float nv = clamp(dot(N, V), 0.0, 1.0), f = 0.03 + 0.5 * exp2(-9.28 * nv), wet = g * g; vec3 H = normalize(uKey + V); float ry = 2.0 * dot(N, V) * N.y - V.y, s = clamp(dot(N, H), 0.0, 1.0);
vec3 sh = uKeyC * (wet * glint * (pow(s, 90.0) * 0.34 + pow(s, 20.0) * 0.07)) + vec3(0.34, 0.25, 0.22) * (f * wet * (0.25 + 0.75 * smoothstep(-0.1, 0.9, ry)));
return c * (1.0 - 0.2 * wet) + sh * min(1.0, 0.15 + 2.6 * max(c.r, c.g)); }
vec4 done(vec3 c, vec3 V, float d, float thick) { float x = max(d - uHaze.w, 0.0), a = exp2(-x * x * thick), all = 1.0; if (uAir.z > 0.0) all = mix(1.0, a + (1.0 - a) * framed(-(V * uTurn)), uAir.z); if (a < 0.999) c = mix(air(V), c, a / max(all, 0.01)); return vec4(fxFin(c * uGain.w), uA) * all; }
`,
 PV:`
attribute float aBack; uniform highp vec4 uAt, uUp; uniform highp vec3 uHi; uniform float uBowl; varying highp vec2 vUv, vUp; varying highp vec3 vV; varying float vIn, vTop;
FX_HEAD
${NOSELAWN.HILL}${NOSEHEAD.SLIP}
void main() {
highp vec3 T = vec3(uAt.x + (position.x - 0.5) * uAt.z, uAt.y + (0.5 - position.y) * uAt.z, uHi.x + uHi.y * position.z); { highp vec2 q = (T.xy - vec2(1.383, -16.917)) / vec2(3.215, 4.225); float k = length(q), s = clamp(uBowl * 2.0 - 1.0, 0.0, 1.0); vIn = 1.04 - k; if (k < 1.0 && s > 0.0) { T.xy = mix(T.xy, vec2(1.383, -16.917) + q / max(k, 0.05) * vec2(3.215, 4.225), s); T.z -= 14.0 * s * smoothstep(1.0, 0.80, k); } }
vTop = aBack; vUv = position.xy; vUp = vec2((T.x - uUp.x) / uUp.z + 0.5, 0.5 - (T.y - uUp.y) / uUp.z); T.y += waves(vec2(T.x, 0.0)) * exp2(min(T.y, 0.0) * 0.008); if (aBack > 0.0) { float k = 1.0 - aBack; T.z = T.z * k * k - 14.0 * aBack; T.y = mix(T.y, hill(vec2(T.x, T.z)), smoothstep(0.0, 0.3, aBack)) + 0.5 * aBack * k; }
if (uFar > 0.0) slip(T);
mat4 W = uSI * modelMatrix; highp vec3 P = (W * vec4(T, 1.0)).xyz; vV = fxEye() - P; gl_Position = fxClip(P); gl_Position.z += uHi.z * gl_Position.w;
}
`,
 PF:`
uniform sampler2D uCk, uCp, uNk, uNp, uFine; uniform vec2 uMix; uniform vec3 uGrit; uniform float uBowl; varying highp vec2 vUv, vUp; varying highp vec3 vV; varying float vIn, vTop;
FX_HEAD
void main() {
if (uBowl > 2.99) { gl_FragColor = vec4(fxFin(mix(vec3(0.215, 0.076, 0.062), vec3(0.070, 0.022, 0.021), smoothstep(-0.15, 0.75, -normalize(vV).y)) * uGain.w), 1.0) * uA; return; }
vec2 u = abs(vUv - 0.5) * 2.0; float e = max(u.x, u.y) + 0.018 * sin(vUv.x * 61.0 + 2.0 * sin(vUv.y * 37.0)) * sin(vUv.y * 53.0), w = (1.0 - smoothstep(0.80, 0.975, e)) * uMix.x; vec3 c = vec3(0.0), t = vec3(0.0);

vec2 at = vUv; float grit = 0.0; if (uGrit.x > 0.01) { vec2 q = vUv * uGrit.y; q = vec2(0.84, 0.46) + 0.13 * (abs(fract(q + 0.21 * sin(q.yx * 2.3)) * 2.0 - 1.0) * 2.0 - 1.0); grit = dot(texture2D(uFine, q).rgb - textureLod(uFine, q, 5.0).rgb, vec3(1.43, 0.71, 0.24)); at += grit * uGrit.x * uGrit.z * vec2(0.8, -1.0); }
if (w > 0.002) { c = texture2D(uCk, at).rgb * w; t = texture2D(uNk, at).rgb * w; }
if (w < 0.998) { c += texture2D(uCp, vUp).rgb * (1.0 - w); t += texture2D(uNp, vUp).rgb * (1.0 - w); }
c *= 1.0 + uGrit.x * 1.9 * grit * (0.35 + 0.65 * smoothstep(0.22, 0.36, c.r - c.b)); highp float d = length(vV); vec3 V = vV / d; vec2 n = t.xy * 2.0 - 1.0; vec3 N = normalize(uTurn * mix(vec3(n, sqrt(max(1.0 - dot(n, n), 0.03))), vec3(0.3 * n.x, 0.95, 0.25), smoothstep(0.0, 0.12, vTop)));
if (uBowl > 0.0) c *= mix(1.0, 0.46, min(uBowl * 2.0, 1.0) * exp(-max(-vIn, 0.0) * 9.0)); float hole = uBowl > 0.5 ? smoothstep(0.02, 0.05, vIn) * min(uBowl * 2.0 - 1.0, 1.0) : 0.0; c = mix(c, mix(vec3(0.40, 0.235, 0.225), vec3(0.20, 0.10, 0.115), smoothstep(0.03, 0.15, vIn)), hole);
gl_FragColor = done(wetted(c * c * 1.55, N, V, t.b * (1.0 - hole), uMix.y), V, d, 0.02);
if (uBowl > 1.0) { highp float x = max(d - uHaze.w, 0.0); vec3 b = mix(vec3(0.215, 0.076, 0.062), vec3(0.070, 0.022, 0.021), smoothstep(-0.15, 0.75, -V.y)); gl_FragColor = vec4(mix(gl_FragColor.rgb, fxFin(mix(b, vec3(0.105, 0.036, 0.040), hole) * uGain.w) * uA, min(uBowl - 1.0, 1.0) * max(1.0 - exp2(-x * x * (0.16 + 0.34 * max(uBowl - 2.0, 0.0))), hole)), gl_FragColor.a); }
}
`,
 LV:`
attribute vec4 aCol; attribute float aLong; uniform highp vec4 uGround; varying vec4 vC; varying highp vec3 vV, vT; varying highp float vA; varying vec3 vN;
FX_HEAD
void main() {
highp vec3 T = position; float own = smoothstep(-8000.0, -5000.0, aLong) * smoothstep(9000.0, 6000.0, aLong); T.y = mix(T.y, level(T.y), own); { float under = uGround.x * smoothstep(uGround.y, 0.7 * uGround.y, length(T)); T.y -= under; T.z -= 2.0 * under; } { highp float h = hill(T.xz); T.y += own * (h - 0.4 * smoothstep(-20.0, -8.0, T.z)); vN = normalize(normal - own * vec3(hill(T.xz + vec2(4.0, 0.0)) - h, 0.0, waves(T.xz + vec2(0.0, 4.0)) - waves(T.xz)) * 0.25); } vT = T; vA = aLong;
vC = vec4(aCol.rgb * aCol.rgb * 1.55, aCol.a);
mat4 W = uSI * modelMatrix; highp vec3 P = (W * vec4(T, 1.0)).xyz; vV = fxEye() - P; gl_Position = fxClip(P); gl_Position.z += uGround.z * gl_Position.w;
}
`,
 LF:`
uniform sampler2D uFarC, uFarN, uNearC, uNearN; uniform vec4 uMuch; uniform highp vec4 uGround; uniform highp vec3 uLawn; uniform float uPale, uFar; uniform vec3 uTone; varying vec4 vC; varying highp vec3 vV, vT; varying highp float vA; varying vec3 vN;
FX_HEAD
void main() {
highp float d = length(vV); vec3 V = vV / d, n0 = normalize(vN), B = normalize(vec3(0.643, 0.0, 0.766) - n0 * dot(n0, vec3(0.643, 0.0, 0.766))), A = cross(n0, B); vec3 c = vC.rgb * uTone; float g = 0.85; vec2 s = vec2(0.0); highp vec2 q = vec2(vA, vT.z);
if (d > uHaze.w + uFar) { gl_FragColor = done(vec3(0.0), V, 1000.0, 1.0) * (1.0 - uMuch.w); return; }
{ vec2 u = q / 8000.0; vec3 t = texture2D(uFarC, u).rgb, a = texture2D(uFarN, u).rgb; c *= mix(vec3(1.0), t * t * 4.0, uMuch.y); s += (a.xy * 2.0 - 1.0) * uMuch.y; g = a.b; }
if (uMuch.x > 0.0) { vec2 u = q / 256.0; vec3 t = texture2D(uNearC, u).rgb, a = texture2D(uNearN, u).rgb; c *= mix(vec3(1.0), t * t * 4.0, uMuch.x); s += (a.xy * 2.0 - 1.0) * uMuch.x; g = mix(g, a.b, 0.6 * uMuch.x); }
vec3 N = normalize(n0 + A * s.x - B * s.y);
if (uLawn.z > 0.0) { highp vec2 sw = swell(vT.xz); float k = uLawn.z * sw.y * (1.0 - smoothstep(0.16, 0.42, fwidth(sw.x))) * smoothstep(0.0, 14.0, -vT.z), w = 6.2832 * (sw.x - 0.16), feet = uLawn.x * smoothstep(uLawn.y, 0.70 * uLawn.y, -vT.z) * (uGround.x > 0.0 ? smoothstep(12.0, 40.0, -vT.z) : 1.0);
c *= (1.0 + k * (0.05 + 0.26 * cos(w))) * mix(vec3(1.0), vec3(0.50, 0.36, 0.34), feet); N = normalize(N + vec3(0.0370, 0.0, 0.0165) * (6.5 * k * (1.0 - feet) * sin(w))); }
c = mix(c, max(c, c.r * vec3(1.0, 0.51, 0.37)), 0.9 * uPale * smoothstep(0.08, 0.36, c.r));
gl_FragColor = done(wetted(c, normalize(uTurn * N), V, g * (0.4 + 0.6 * vC.a), uMuch.z), V, d, uAir.y); gl_FragColor.a *= 1.0 - uMuch.w;
}
`,
 *make(K,set,L,F,flat,lawn,pale){
 const{THREE}=K,M=F.meta,P=M.plates,NN=M.net,v1=v=>({value:v}),sm=PLATES.sm,U={uTurn:NOSECUT.TURN,uAirT:NOSECUT.AIRT,uHaze:v1(new THREE.Vector4(.105,.036,.030,3.6)),uAir:v1(new THREE.Vector3(0,.02,0))},all=[];
 const tex=(k,turns,sharp)=>{const t=new THREE.Texture(F.pics[k]);t.flipY=false;t.wrapS=t.wrapT=turns?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=sharp;t.needsUpdate=true;t.name='ns_cut/'+k;if(set.own)set.own(t);return t;};
 const ball=new THREE.Sphere(new THREE.Vector3(),1e9),hang=(g,m,name,order)=>{const e=new THREE.Mesh(g,m);g.boundingSphere=ball;e.frustumCulled=false;e.visible=false;e.name='ns_cut '+name;e.renderOrder=order;L.g.add(e);return e;};
 NOSECUT.TURN.value=new THREE.Matrix3();NOSECUT.AIRT.value=tex('air',false,1);{const a=F.arr('brow'),n=a.length/2,h=new Uint16Array(2*n);for(let i=0;i<n;i++){h[2*i]=THREE.DataUtils.toHalfFloat(a[2*i]/20);h[2*i+1]=THREE.DataUtils.toHalfFloat(a[2*i+1]);}const t=new THREE.DataTexture(h,n,1,THREE.RGFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;if(set.own)set.own(t);NOSELAWN.TOPT.value=t;yield;}
 const LAST=P.length-1,WAY=[P.map((p,i)=>i).slice(2,LAST),[2,3,4,5,6,7,8,LAST]],bowl=v1(0),C=[],N=[];for(const p of P){C.push(tex('c'+p.k,false,2));yield;N.push(tex('n'+p.k,false,1));yield;}
 for(let i=0;i<P.length;i++){
 const p=P[i],up=P[i===2||i===0?0:i===LAST?8:i-1],kids=i===0?[P[1],P[2]]:i===1||i>=LAST-1?[]:[P[i+1]],D=F.arr('d'+p.k),H=p.hi>p.lo?F.arr('h'+p.k):null,n0=NN*NN,pos=new Uint16Array(4*(n0+6000));let n=n0;
 for(let y=0,j=0;y<NN;y++){let run=0;for(let x=0;x<NN;x++,j++){if(H)run+=H[j];pos[4*j]=Math.round(65535*x/(NN-1));pos[4*j+1]=Math.round(65535*y/(NN-1));pos[4*j+2]=H?(pos[4*(j-NN)+2]||0)/16+run:0;pos[4*j+2]*=16;}if(y%40===39)yield;}
 const E=i=>Math.max(D[i]/40-.03,(-12450-p.y-(.5-Math.floor(i/NN)/(NN-1))*p.w)*(NN-1)/p.w),seam=new Map(),mid=(a,b)=>{if(a>b)[a,b]=[b,a];const k=a*n0+b;let o=seam.get(k);if(o===undefined){const t=E(a)/(E(a)-E(b));o=n++;for(let c=0;c<3;c++)pos[4*o+c]=Math.round(pos[4*a+c]*(1-t)+pos[4*b+c]*t);seam.set(k,o);}return o;};
 const BACK=[.05,.16,.42,1],shelf=new Map(),row=(m,j)=>{if(j<0)return m;const k=8*m+j;let o=shelf.get(k);if(o===undefined){o=n++;for(let c=0;c<3;c++)pos[4*o+c]=pos[4*m+c];pos[4*o+3]=Math.round(65535*BACK[j]);shelf.set(k,o);}return o;},
 inKid=a=>kids.some(kid=>Math.abs((pos[4*a]/65535-.5)*p.w+p.x-kid.x)<.47*kid.w&&Math.abs((.5-pos[4*a+1]/65535)*p.w+p.y-kid.y)<.47*kid.w),lists=[];
 for(const hole of[false,true])for(const st of[1,2]){
 const I=[],tri=(a,b,c)=>{const q=[a,b,c],o=q.map(e=>E(e)<0),m=o[0]+o[1]+o[2];if(!m||(hole&&inKid(a)&&inKid(b)&&inKid(c)))return;if(m===3){I.push(a,b,c);return;}const r=[];for(let e=0;e<3;e++){const f=(e+1)%3;if(o[e])r.push(q[e]);if(o[e]!==o[f])r.push(mid(q[e],q[f]));}for(let e=1;e+1<r.length;e++)I.push(r[0],r[e],r[e+1]);
 if(p.k>4)for(let e=0;e<r.length;e++){const u=r[e],v=r[(e+1)%r.length];if(u>=n0&&v>=n0&&!pos[4*u+3])for(let j=0;j<BACK.length;j++){const u0=row(u,j-1),v0=row(v,j-1),u1=row(u,j),v1=row(v,j);I.push(v0,u0,u1,v0,u1,v1);}}};
 for(let y=0;y<NN-1;y+=st){for(let x=0;x<NN-1;x+=st){const a=y*NN+x,b=a+st,c=a+NN*st,d=c+st;tri(a,c,b);tri(b,c,d);}if(y%16===0)yield;}
 lists.push(new THREE.BufferAttribute(new Uint16Array(I),1));
 }
 const g=new THREE.BufferGeometry();{const b=new THREE.InterleavedBuffer(pos.slice(0,4*n),4);g.setAttribute('position',new THREE.InterleavedBufferAttribute(b,3,0,true));g.setAttribute('aBack',new THREE.InterleavedBufferAttribute(b,1,3,true));}g.setIndex(lists[1]);g.userData.lists=lists;yield;
 const m=FX.shader(set,'cut',NOSEPLATES.PV,NOSEPLATES.PF,{fhead:NOSEPLATES.AIR},Object.assign({uCk:v1(C[i]),uNk:v1(N[i]),uCp:v1(C[P.indexOf(up)]),uNp:v1(N[P.indexOf(up)]),uAt:v1(new THREE.Vector4(p.x,p.y,p.w,0)),uUp:v1(new THREE.Vector4(up.x,up.y,up.w,0)),uHi:v1(new THREE.Vector3(p.lo,(p.hi-p.lo)*65535/65520,0)),uMix:v1(new THREE.Vector2(1,1)),uFine:v1(C[4]),uGrit:v1(new THREE.Vector3(0,p.w/1040,.007)),uBowl:i>7?bowl:v1(0),uSide:NOSEHEAD.SIDE,uFar:i?v1(0):NOSEHEAD.far,uTopT:NOSELAWN.TOPT},U));m.blending=THREE.NoBlending;
 const e=hang(g,m,'plate '+p.k,-i*.1);e.userData.turn=-i*.1;e.userData.lists=lists;all.push(e);yield;
 }
 const A='hwp'.split('').map(k=>[M.nets[k],F.arr(k+'P'),F.arr(k+'N'),F.arr(k+'C'),F.arr(k+'A'),F.arr(k+'I')]),sum=f=>A.reduce((s,a)=>s+f(a),0),nv=sum(a=>a[0].n),pos=new Float32Array(3*nv),nor=new Int8Array(4*nv),col=new Uint8Array(4*nv),lon=new Float32Array(nv),I=new Uint16Array(sum(a=>a[5].length));let o=0,ii=0;
 for(const[m,p,q,c,a,x]of A){for(let i=0;i<m.n;i++){for(let k=0;k<3;k++){pos[3*(o+i)+k]=m.lo[k]+m.size[k]*p[k*m.n+i]/65535;nor[4*(o+i)+k]=q[k*m.n+i];}for(let k=0;k<4;k++)col[4*(o+i)+k]=c[k*m.n+i];lon[o+i]=2*a[i];}yield;let run=0;for(let i=0;i<x.length;i++){run=(run+x[i])&65535;I[ii++]=run+o;}o+=m.n;yield;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,4,true));g.setAttribute('aCol',new THREE.BufferAttribute(col,4,true));g.setAttribute('aLong',new THREE.BufferAttribute(lon,1));g.setIndex(new THREE.BufferAttribute(I,1));yield;
 const own=Object.assign({uFarC:v1(tex('cfar',true,4)),uFarN:v1(tex('nfar',true,2)),uNearC:v1(tex('cnear',true,4)),uNearN:v1(tex('nnear',true,2)),uMuch:v1(new THREE.Vector4(0,1,1,0)),uGround:v1(new THREE.Vector4(0,1,0,0)),uFlat:v1(flat),uLawn:v1(lawn),uPale:pale,uFar:v1(20),uTone:v1(new THREE.Vector3(1,1,1)),uTopT:NOSELAWN.TOPT},U),head={head:NOSELAWN.LEVEL+NOSELAWN.HILL+NOSELAWN.SWELL,fhead:NOSEPLATES.AIR},mat=FX.shader(set,'lining',NOSEPLATES.LV,NOSEPLATES.LF,head,own);mat.blending=THREE.NoBlending;mat.side=THREE.DoubleSide;const skin=hang(g,mat,'lining',-2);yield;
 const gw=new THREE.BufferGeometry(),wm=FX.shader(set,'lining',NOSEPLATES.LV,NOSEPLATES.LF,head,Object.assign({},own,{uLawn:v1(new THREE.Vector3(0,1000,0)),uMuch:v1(new THREE.Vector4(0,0,0,0)),uGround:v1(new THREE.Vector4(0,1,0,0)),uFlat:v1(new THREE.Vector2(0,40))}));gw.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),3));gw.setAttribute('normal',new THREE.BufferAttribute(new Int8Array([0,0,127,0,0,0,127,0,0,0,127,0,0,0,127,0]),4,true));gw.setAttribute('aCol',new THREE.BufferAttribute(new Uint8Array(16).fill(90),4,true));gw.setAttribute('aLong',new THREE.BufferAttribute(new Float32Array(4),1));gw.setIndex([0,1,2,1,3,2]);const over=m=>{m.side=THREE.DoubleSide;m.transparent=true;m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;};over(wm);const wall=hang(gw,wm,'wall',6);yield;
 const dm=FX.shader(set,'lining',NOSEPLATES.LV,NOSEPLATES.LF,head,Object.assign({},own,{uLawn:v1(new THREE.Vector3(0,1000,0)),uMuch:v1(new THREE.Vector4(0,0,0,1)),uGround:v1(new THREE.Vector4(0,1,0,0)),uFlat:v1(new THREE.Vector2(0,40)),uHaze:v1(new THREE.Vector4(.046,.0135,.0115,-99)),uAir:v1(new THREE.Vector3(0,.02,0)),uFar:v1(0)}));over(dm);dm.depthWrite=false;const dusk=hang(gw,dm,'dusk',5);dusk.scale.set(11,2.8,1);dusk.position.set(0,2.9,-5);
 const m4=new THREE.Matrix4();
 return{all,skin,dusk,patch:A[0][5].length+A[1][5].length,wall,U,own,bowl,C,N,sink:0,update(unit,glint,back,inward){
 const W=WAY[inward?1:0];let k=0;while(k+1<W.length&&P[W[k+1]].w>unit*1.15)k++;if(P[2].w<unit*1.15)k=-1;
 const top=k<0?0:W[k],mix=k<0?1:sm(1.15,1.75,P[top].w/unit);for(const e of all)e.visible=false;
 const show=(i,m,more,hole)=>{const e=all[i],u=e.material.uniforms;e.visible=true;e.renderOrder=e.userData.turn+(bowl.value>.5?5:0);u.uMix.value.set(m,glint);u.uGrit.value.x=i<4? .9*sm(1.3,3,P[i].w/2.56/unit):0;u.uHi.value.z=back+1e-4*more;u.uHi.value.x=P[i].lo-this.sink;u.uAt.value.y=P[i].y-.3*this.sink;e.geometry.setIndex(e.userData.lists[(hole?2:0)+((more>1||P[i].w>9*unit||P[i].hi<=P[i].lo)&&i>2&&(i<LAST||unit<.45)?1:0)]);};
 if(k>=0){let j0=k;while(j0>(unit>700?0:Math.max(0,k-3))&&P[W[j0]].w<15*unit)j0--;for(let j=j0;j<=k;j++)show(W[j],j===k?mix:1,k-j,j<k&&!(inward&&W[j]===8));if(unit>700){show(0,1,k+1,true);show(1,sm(1.15,1.75,P[1].w/unit),0,false);}}else show(0,1,0,false);
 L.g.updateMatrixWorld(true);m4.copy(set.group.matrixWorld).invert().multiply(L.g.matrixWorld);U.uTurn.value.setFromMatrix4(m4);{const t=U.uTurn.value.elements,s=Math.hypot(t[0],t[1],t[2])||1;for(let i=0;i<9;i++)t[i]/=s;}
 skin.visible=true;wall.scale.set(150*unit,150*unit,1);wall.position.z=-26*unit;
 }};
 },
};
SETS.ns_cut=inSlices(function*(K){const g=SETS.ns_cut.bits(K);if(late())yield;let r=g.next();if(late())yield;yield*(function*(){while(!r.done){if(late())yield;r=g.next();}})();if(late())yield;return r.value;});
SETS.ns_cut.prep=()=>NOSECUT.FILE.prep();
SETS.ns_cut.bits=function*(K){
 const{THREE}=K,set=(NOSECUT.AIRW.value=new K.THREE.Vector4(0,.02,0,3.6),K.newSet('ns_cut')),pale={value:0},flat=new THREE.Vector2(0,40),lawn=new THREE.Vector3(0,1000,0),give=new THREE.Vector4(0,0,100,-1e6),L=TRIP.level(set,SETS.ns_cut.world),F=NOSECUT.FILE.F,Q=yield*NOSEPLATES.make(K,set,L,F,flat,lawn,pale),sm=PLATES.sm;
 const hairs=yield*NOSELAWN.make(set,L,F,give,flat,Q.U),shore=yield*NOSESHORE.make(set,L,F.arr('feet'),Q.U,[]),every=Q.all.concat(hairs.all,shore.all,Q.skin,Q.wall,Q.dusk);set.prime=[...every.map(e=>e.geometry),...Q.all.flatMap(e=>e.userData.lists.map(l=>{const g=new THREE.BufferGeometry();g.setAttribute('position',e.geometry.attributes.position);g.setIndex(l);g.boundingSphere=e.geometry.boundingSphere;return g;}))];NOSEHEAD.ready=true;
 return Object.assign(set,{all:Q.all,anchors:{origin:[0,0,0]},labels:[],params:{trip_at:0},mood:NOSECUT.MOOD,U:Q.U,place:(x,y,z,v)=>v.set(x,y,z).applyMatrix4(L.g.matrixWorld),
 update(S){
 if(!L.put(S))return;const unit=L.w*1e6,D=Q.own.uMuch.value;if(L.lw>-1.5){for(const e of every)e.visible=false;NOSESHORE.ON.value=0;return;}
 const inward=S.ns_inward>0;Q.bowl.value=inward?(.5*sm(4.80,5.10,-L.lw)+.5*sm(5.14,5.24,-L.lw)+sm(5.65,6.2,-L.lw)+sm(6.10,6.34,-L.lw)):0;Q.sink=inward?0:.031*sm(6.12,6.42,-L.lw);shore.update(unit,!inward||L.lw>-5.3);
 Q.update(unit,(1-.6*sm(1000,1800,unit))*(.12+.88*sm(110,250,unit)),0,inward);D.set(1-sm(1500,2600,unit),(.25+.75*sm(250,900,unit))*(1-.9*sm(5500,9500,unit)),.3+.7*sm(110,250,unit),0);
 const room=FX.u.uAR.value>.5,thick=.02+.06*(1-sm(170,700,unit))*sm(35,90,unit);Q.U.uAir.value.set(1-sm(420,1100,unit),thick,room?sm(5,12,unit):0);NOSECUT.AIRW.value.set(Q.U.uAir.value.x,thick,Q.U.uAir.value.z,Q.U.uHaze.value.w);Q.own.uFar.value=Math.sqrt(7/thick);{const o=1-sm(5.2,5.7,-L.lw);const here=o*(room?1-sm(650,1100,unit):1);Q.wall.visible=unit<2300&&here>.003;Q.wall.material.uniforms.uMuch.value.w=1-here;}{const o=inward?0:sm(5.95,6.25,-L.lw);Q.dusk.visible=o>.003;Q.dusk.material.uniforms.uMuch.value.w=1-o;}
 give.set(NOSECUT.ours(unit),NOSECUT.edgeOf(unit),unit,0);pale.value=1-sm(34,90,unit);flat.set(1-sm(300,640,unit),3+37*sm(60,190,unit));{const[on,r]=hairs.update(unit);lawn.set(on,r,1-sm(240,560,unit));}{const t=sm(2.32,2.62,-L.lw),e=1-sm(2.02,2.22,-L.lw);Q.own.uTone.value.set(.60+.40*t+.10*e,.62+.38*t+.18*e,.68+.32*t+.18*e);}
 Q.skin.renderOrder=-2;Q.skin.geometry.setDrawRange(unit<150?Q.patch:0,Infinity);Q.own.uGround.value.set(give.x>.02?4:0,Math.max(1,give.x),0,0);if(give.x>40*unit||L.lw>-NOSEHEAD.WHOLE)Q.skin.visible=false;
 {const k=sm(NOSEHEAD.WHOLE,2.26,-L.lw),m=Q.skin.material;if(k<1&&THREE.ConstantAlphaFactor){m.blending=THREE.CustomBlending;m.blendSrc=THREE.ConstantAlphaFactor;m.blendDst=THREE.OneMinusConstantAlphaFactor;m.blendAlpha=k;Q.skin.renderOrder=4;}else m.blending=THREE.NoBlending;}
 }});
};
SETS.ns_cut.world={unit:1e-6,at:WORLD.SITE,lw:[-1.36,-1.46,-12,-12]};
SETS.head=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('head');if(late())yield;const f=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS.head.world);if(late())yield;const G=L.g;if(late())yield;f.fog(5,.09).gain(1,1.35,1.05,1);if(late())yield;
 const M=MODELS.meta('head');if(late())yield;const PIC=Object.keys(M.pics);if(late())yield;const v3=a=>new THREE.Vector3(...a);if(late())yield;const v4=a=>new THREE.Vector4(...a);if(late())yield;
 const fine={value:1};if(late())yield;
 const U={...GL.sets.shell.midline.uniforms,uBite:NOSEHEAD.bite,uPale:{value:M.pale.map(v3)},uDark:{value:M.dark.map(v3)},uPicB:{value:PIC.map(k=>v4(M.pics[k]))},uFine:fine};if(late())yield;
 yield*inTurn(PIC,function*(k,i){U['uPic'+i]={value:MODELS.tex('head',k)};U['uPic'+i].value.anisotropy=2;});
 const HEAD=`
#ifdef attribute
attribute vec4 aKind; attribute float aFold;
#endif
varying float vFold; uniform highp vec3 uBite; flat varying vec4 vK; varying vec3 vCm;
`;if(late())yield;const FHEAD=`
uniform vec3 uPale[${M.pale.length}], uDark[${M.pale.length}]; uniform vec4 uPicB[3]; uniform sampler2D uPic0, uPic1, uPic2; uniform float uFine; ${GL.sets.shell.midline.head}
float hIn(vec2 u, vec2 size, float a, float b) { vec2 e = min(u, 1.0 - u) * size; return smoothstep(a, b, min(e.x, e.y)); }
`;if(late())yield;const BODY=`
${NOSEHEAD.HEAD}
{ vec2 u0 = (vCm.xy - uPicB[0].xy) / uPicB[0].zw, u1 = (vCm.xy - uPicB[1].xy) / uPicB[1].zw, u2 = (vCm.xy - uPicB[2].xy) / uPicB[2].zw;
float soft = 2.2 * (1.0 - uFine); vec3 s = mix(vec3(0.5), texture2D(uPic0, u0, soft).rgb, hIn(u0, uPicB[0].zw, 0.0, 1.5));
s = mix(s, texture2D(uPic1, u1, soft).rgb, hIn(u1, uPicB[1].zw, 0.05, 0.9)); s = mix(s, texture2D(uPic2, u2, soft).rgb, hIn(u2, uPicB[2].zw, 0.03, 0.40));
s = mix(vec3(0.5), s, smoothstep(0.02, 0.26, abs(m.n.z))); s = s * 2.0 - 1.0;
if (uFine < 1.0) { vec2 b = vec2(vCm.x, vCm.y + 0.42 * vCm.x * vCm.x); float red = smoothstep(1.5, 2.6, m.col.r / max(m.col.g, 0.01)), f = 0.62 * texture(uGrain, vec3(b.x * 0.35, b.y * 0.9, 1.0)).z + 0.38 * texture(uGrain, vec3(b.x * 1.1 + 0.3, b.y * 3.1, 1.0)).z; s.r += (1.0 - uFine) * red * smoothstep(0.03, 0.01, abs(vCm.z)) * smoothstep(0.80, 0.95, m.n.z) * (f - 0.5) * 0.85; }
int k = int(vK.x + 0.5); bool hair = k == HAIR; if (hair) s = vec3(0.0);
if (k == 6) s = vec3(min(s.r, 0.0) * 1.25 + max(s.r, 0.0) * 0.25, s.gb * 1.8); m.col *= k == 12 ? vec3(1.30, 1.38, 1.34) : k == 13 || k == 14 ? vec3(0.74, 0.66, 0.68) : k == 15 ? vec3(1.12, 1.16, 1.10) : k == 22 ? vec3(0.70, 0.60, 0.62) : k == 3 || k == 4 ? vec3(1.06) : k == 6 ? vec3(1.10, 0.98, 0.96) : vec3(1.0); if (k > 22 && k < 27) m.col *= mix(vec3(0.30, 0.17, 0.17), vec3(1.16, 1.10, 1.10), smoothstep(0.10, 0.72, m.open)); m.col *= s.r > 0.0 ? mix(vec3(1.0), uPale[k], s.r) : mix(vec3(1.0), uDark[k], -s.r);
${GL.sets.shell.midline.body("vCm.xy")} vec3 g = vec3(s.gb * RELIEF, 0.0); m.n = normalize(m.n - (g - dot(g, m.n) * m.n)); m.coat *= vK.y * (0.45 / 255.0); m.rough += 0.10; m.rough = clamp(m.rough * (1.0 - 0.18 * s.r), 0.08, 1.0);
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
 const m=new THREE.Mesh(g,FX.solid(set,Object.assign({geo:g,coat:.34,rough:.42,wrap:.26,head:HEAD,fhead:FHEAD,last:'vK = aKind; vFold = aFold; vP -= vV * uBite.y; vCm = position * uBox1 + uBox0;',uniforms:U,gone:open,
 body:BODY.replace('RELIEF','0.42')+INTO,grain:{tile:3,scale:14,bump:.22,col:.06,rough:.14}},o)));
 m.frustumCulled=false;G.add(m);return m;
 };if(late())yield;
 const face=skin(MODELS.geo('head','plate'));if(late())yield;face.material.polygonOffsetFactor=1;if(late())yield;face.material.polygonOffsetUnits=24;if(late())yield;
 const whole=skin(MODELS.geo('head','wall',0));if(late())yield;const light=skin(MODELS.geo('head','wall',1));if(late())yield;const tail=NOSEHEAD.tail=skin(NOSEHEAD.tails(MODELS.geo('head','wall',0),MODELS.geo('head','wall',1)),{uniforms:Object.assign({},U,{uBite:NOSEHEAD.tip})});if(late())yield;tail.visible=false;if(late())yield;
 const PTS=M.pts;if(late())yield;const BOX=M.box;if(late())yield;const un=(a,i)=>BOX[i%3]+a[i]/65535*BOX[3+i%3];if(late())yield;
 const raw=MODELS.arr('head','air_path');if(late())yield;const NS=raw.length/(PTS*3);if(late())yield;const PATH=new Float32Array(raw.length);if(late())yield;
 yield*(function*(){for(let i=0;i<raw.length;i++){if(late())yield;PATH[i]=un(raw,i);}})();if(late())yield;
 const cr=MODELS.arr('head','air_catch');if(late())yield;const WHEN=MODELS.arr('head','air_when');if(late())yield;const NC=WHEN.length;if(late())yield;const CAT=new Float32Array(cr.length);if(late())yield;
 yield*(function*(){for(let i=0;i<cr.length;i++){if(late())yield;CAT[i]=un(cr,i);}})();if(late())yield;
 const N=2300;if(late())yield;const carry=INF_DATA.colours.carry;if(late())yield;const cb=[parseInt(carry.slice(1,3),16),parseInt(carry.slice(3,5),16),parseInt(carry.slice(5,7),16)];if(late())yield;
 const drops=FX.beads(set,N+2*NC,{minPx:.9,rough:.20,coat:.7,glow:1.3});if(late())yield;L.g.add(drops);if(late())yield;
 const WHO=new Uint16Array(N);if(late())yield;const PH=new Float32Array(N);if(late())yield;const RAD=new Float32Array(N);if(late())yield;const SPD=new Float32Array(N);if(late())yield;
 {let q=12345;if(late())yield;const rnd=()=>((q=Math.imul(q,48271)%2147483647)&0xffff)/65536;if(late())yield;
 yield*(function*(){for(let i=0;i<N;i++){if(late())yield;WHO[i]=Math.floor(rnd()*NS);PH[i]=rnd();RAD[i]=.008+.013*Math.pow(rnd(),2.2);SPD[i]=.42+.16*rnd();}})();}if(late())yield;
 const veil=[];if(late())yield;yield*(function*(){for(let s0=0;s0<NS;s0+=Math.max(1,Math.round(NS/34))){if(late())yield;
 const pts=[];for(let k=0;k<PTS;k++){if(late8())yield;pts.push([PATH[(s0*PTS+k)*3],PATH[(s0*PTS+k)*3+1],PATH[(s0*PTS+k)*3+2]]);}
 veil.push({pts,w:[.003,.007],col:'#cdbab4'});
 }})();if(late())yield;
 const mist={value:0};if(late())yield;const air=(yield*FX.threads.bits(set,veil,{light:.05,minPx:.6,part:mist}));if(late())yield;L.g.add(air);if(late())yield;
 const at=new THREE.Vector3();if(late())yield;
 return Object.assign(set,{params:{head_open:1,head_air:0,head_catch:0,trip_at:0},mood:{top:'#2c1a1a',low:'#140b0c',pool:'#5a3230',size:.8,up:.1},
 update(S,t){
 if(!L.put(S))return;NOSEHEAD.turn(L);f.fog(5,0);
 const o=Math.max(0,Math.min(1,S.head_open));
 G.updateMatrix();at.set(NOSE[0],NOSE[1],NOSE[2]).applyMatrix4(G.matrix);
 open.value.set(at.x,at.y,at.z,(4.1*Math.pow(o,.8)+34*Math.min(1,o*1.02)*Math.max(0,Math.min(1,(-1.13-L.lw)/.12))**1.5)*L.k);
 G.visible=o>.002;
 whole.visible=L.lw<-1.37;light.visible=!whole.visible;
 fine.value=1;face.material.polygonOffset=fine.value<1;
 const a=Math.max(0,Math.min(1,S.head_air)),c=Math.max(0,Math.min(1,S.head_catch)),P=drops.at.iPos,C=drops.at.iCol;
 mist.value=.30*a*L.win(9,9,-1.15,-1.45);air.visible=mist.value>.01;
 const few=L.win(9,9,-1.15,-1.5);
 const front=a*1.22,soft=.06;
 for(let i=0;i<N;i++){
 const u=(PH[i]+t*SPD[i])%1,j=4*i,on=Math.max(0,Math.min(1,(front-u)/soft));
 const k=u*(PTS-1),k0=k|0,e=k-k0,b=(WHO[i]*PTS+k0)*3,b2=b+(k0<PTS-1?3:0);
 P[j]=PATH[b]+(PATH[b2]-PATH[b])*e;P[j+1]=PATH[b+1]+(PATH[b2+1]-PATH[b+1])*e;
 P[j+2]=PATH[b+2]+(PATH[b2+2]-PATH[b+2])*e;P[j+3]=RAD[i]*on*few;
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
SETS.head.prep=()=>MODELS.prep('head');SETS.head.bits=NOSEHEAD.bits;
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
 const U={uFar:NOSECUT.FAR,uShore:NOSESHORE.ON,uTopT:NOSELAWN.TOPT,uAirT:NOSECUT.AIRT,uTurn:NOSECUT.TURN,uAirW:NOSECUT.AIRW,uW:v1(100),uBeat:v1(1),uCalm:v1(0),uRing:v1(new THREE.Vector4(0,0,0,0)),uCarry:v1(vec(COL.carry)),uShut:v1(vec(COL.shut)),uBeatT:v1(beatT),uCells:v1(tex('cells')),uTeal:v1(0),uGo:v1(0),uReach:v1(1e4),uRim:v1(1e4),uCut:v1(0),uOver:v1(0)};if(late())yield;
 const LAWN=`
uniform highp float uFar, uShore, uW, uBeat, uCalm, uTeal, uGo, uReach, uCut, uOver; uniform highp vec4 uRing; uniform vec3 uCarry, uShut; uniform sampler2D uBeatT, uCells; const vec3 BEHIND = vec3(-0.25, 0.42, -0.873);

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
 const h=new THREE.BufferGeometry();if(late())yield;h.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;h.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((e,i)=>(i%3===1?1:0)),3));if(late())yield;h.setIndex(L.concat(I));if(late())yield;h.boundingSphere=g.boundingSphere;if(late())yield;h.userData.half=L.length+g.userData.half;if(late())yield;h.userData.lip=L.length;if(late())yield;return h;});
 const GOB=`float dome(vec4 c, vec2 p) { float e = 1.0 - min(c.z * 1.7, 1.0), r = length(p); return clamp((c.w - 0.58) * 3.0, 0.0, 1.0) * 1.15 * sqrt(max(1.0 - e * e, 0.0)) * smoothstep(3.0, 9.0, r); }`;if(late())yield;
 const ground=put('ground',new THREE.Mesh((yield*lipped.bits((yield*disc.bits(RR,NA)))),(late()?(yield):0,FX.solid(set,{geo:{attributes:{},userData:{}},rough:.62,wrap:.35,col:'#ffffff',coat:.1,side:THREE.DoubleSide,uniforms:Object.assign({uFur:v1(tex('fur')),uFace:v1(tex('face')),uEdge:v1(new THREE.Vector2(2,6)),uHole:v1(0)},U),
 last:NOSELAWN.HAZE,head:LAWN+GOB+'uniform vec2 uEdge; uniform float uHole; uniform sampler2D uFace; varying vec4 vW;',fhead:'uniform sampler2D uFur; uniform highp sampler2DArray uGrain;',
 move:`bool lip = p.y < -0.5; float turn = -1.0 - p.y; vec2 g = p.xz; if (p.y < 0.5) g = g; if (length(g) < 0.46) g = p.y < 0.5 ? vec2(0.46 * uHole, 0.0) : g; g.y = min(g.y, uCut); { float back = uCut - g.y, r = length(g), cn = smoothstep(uEdge.x, uEdge.y, back + 0.0 * r); vec4 c = textureLod(uCells, vec2(g.x, -g.y) / ${meta.P.toFixed(1)}, 0.0); vec2 sw = swell(g); vec3 tp = textureLod(uBeatT, vec2(sw.x, 1.0), 0.0).xyz;
float gb = clamp((c.w - 0.5) * 2.0, 0.0, 1.0), lawn = mix(6.1, 6.6 * tp.y, sw.y) - mix(1.7, 0.55, smoothstep(26.0, 80.0, max(r, uW))) - 0.9 * (1.0 - smoothstep(0.0, 0.5, c.z)) * smoothstep(400.0, 60.0, r); p = vec3(g.x, mix(dome(c, g) * smoothstep(0.0, 1.6, back), mix(lawn, 3.4, gb * smoothstep(300.0, 60.0, r)), cn), g.y); vW = vec4(p, cn); p.y += hill(g); } n = vec3(0.0, 1.0, 0.0);
if (lip) { float x = position.x; vec4 c = textureLod(uFace, vec2(x / ${meta.P.toFixed(1)} + 0.5, 1.6 / ${meta.faceDeep.toFixed(1)}), 0.0); float e = 1.0 - min(c.x * 1.5, 1.0), H = 1.0 * smoothstep(0.70, 0.90, c.w) * sqrt(max(1.0 - e * e, 0.0)), th = min(0.34, 0.026 * uW) * smoothstep(5.0, 11.0, uW), wall = c.x * 2.0, dip = exp2(-wall * wall * 14.0);
float up = H + th * (0.30 + 0.24 * sin(x * 1.7 + 0.8 * sin(x * 0.9)) + 0.10 * sin(x * 4.3 + 1.0) - 0.75 * dip), down = th * (1.10 + 0.30 * sin(x * 2.6 + 1.0 + sin(x * 1.1)) + 0.12 * sin(x * 6.1)); p = vec3(x, up - down * turn, uCut + 0.40 * th * sin(3.1416 * turn)); n = vec3(0.0, cos(3.1416 * turn), 0.35 + sin(3.1416 * turn)); vW = vec4(p.x, dip, turn, -1.0); if (uW > 260.0) p = vec3(0.0, -4.0, uCut); }`,
 body:`
if (length(vW.xz) * (1.0 + 0.11 * sin(vW.x * 0.13 + 2.0 * sin(vW.z * 0.09)) + 0.07 * sin(vW.z * 0.31 + 1.7 * sin(vW.x * 0.23))) > uFar) discard;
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

float bald = gb * smoothstep(0.25, 0.75, cm.z + 0.12); vec3 nd = normalize(vec3(-off.x * 0.22, 1.0, -off.y * 0.22)); vec3 gob = mix(vec3(0.46, 0.17, 0.14), vec3(0.80, 0.50, 0.40), smoothstep(0.3, 1.0, cm.z)); if (uW < 30.0) { vec4 bg = texture(uGrain, vec3(p * 0.50, 4.0)); gob *= 0.62 + 0.70 * bg.z; nd = normalize(nd + vec3(bg.x - 0.5, 0.0, bg.y - 0.5) * 1.1); }

vec3 skin = vec3(0.70, 0.35, 0.26); vec2 gs = vec2(0.0); float pits = 0.5; if (uW < 14.0) { vec4 g = texture(uGrain, vec3(p * 0.42, 4.0)); vec4 g2 = texture(uGrain, vec3(p * 0.13 + 0.3, 3.0)); gs = (g.xy - 0.5) * 0.7 + (g2.xy - 0.5) * 0.5; pits = g.z; float nr = smoothstep(5.0, 1.0, uW); if (nr > 0.0) { vec4 g3 = texture(uGrain, vec3(p.yx * 2.1 + 0.17, 4.0)); gs += nr * (g3.xy - 0.5) * 0.5; pits = mix(pits, 0.5 + 0.3 * (g3.z - 0.5), nr); } }
vec3 ns = normalize(vec3(-gs.x, 1.0, -gs.y)); skin *= 0.86 + 0.28 * pits; skin *= mix(1.0, smoothstep(0.0, 0.22, e), 0.45);
m.col = mix(mix(skin, gob, bald), mix(lawn, gob, bald), cn); m.n = normalize(mix(mix(ns, nd, bald), mix(nf, nd, bald), cn));
float deep = exp2(min(p.y, 0.0) * 0.55); m.open = mix(mix(mix(0.20, 0.75, deep) , 0.85, uCalm * exp2(-length(p) * 0.35)), mix(0.30, 1.0, h), cn); m.sun = mix(mix(0.14 + 0.5 * deep, 0.9, uCalm * exp2(-length(p) * 0.35)), mix(0.35, 1.0, h), cn); m.open = mix(m.open, 0.8, 0.7 * bald); m.sun = mix(m.sun, 0.8, 0.7 * bald);
m.rough = mix(mix(0.46, mix(0.55, 0.36, far), cn), 0.46, bald); m.coat *= mix(0.8, 0.30 + 0.70 * far, cn * (1.0 - bald));
m.emi = m.col * vec3(1.0, 0.62, 0.52) * (0.22 * cn * h * h) + vec3(1.0, 0.76, 0.66) * (0.20 * cn * (1.0 - bald) * shineH * (0.4 + 0.6 * fu.w));

float edge = 1.0 - smoothstep(0.16, 0.60, cm.z); if (uOver > 0.0) { m.col *= mix(1.0, (0.90 + 0.22 * h1) * mix(1.0, 0.50, edge), uOver); m.col = mix(m.col, vec3(0.90, 0.62, 0.45) * (0.75 + 0.35 * cm.z), 0.75 * uOver * gb); m.n = normalize(m.n + uOver * vec3(-off.x, 0.0, -off.y) * mix(0.045, 0.10, gb)); m.emi *= 1.0 - 0.5 * uOver; }

float bare = smoothstep(0.0, 0.25, h3) * ft.y; m.col = mix(m.col, mix(vec3(0.200, 0.105, 0.105), vec3(0.330, 0.225, 0.215), bare) * (0.80 + 0.35 * fu.w + 0.20 * h1) * mix(1.0, 0.35, edge * uOver), 0.86 * ft.y); m.emi *= 1.0 - ft.y; m.n = normalize(mix(m.n, vec3(0.0, 1.0, 0.0), 0.6 * bare));
m.col = mix(m.col, uCarry * (0.72 + 0.30 * fu.w + 0.18 * h1) * mix(1.0, 0.40, edge), 0.92 * ft.x); m.emi = mix(m.emi, uCarry * (0.20 + 0.42 * h) * mix(1.0, 0.25, edge), ft.x);
float seam = smoothstep(0.62, 0.10, cm.z); float line = mix(seam, 0.38, smoothstep(180.0, 420.0, uW)); line = mix(line, 1.0 - smoothstep(0.12, 0.44, cm.z), uOver); m.col = mix(m.col, uShut * 0.42 + 0.03, ft.z * (0.16 + 0.62 * line)); m.emi *= 1.0 - 0.7 * ft.z; m.n = normalize(mix(m.n, vec3(0.0, 1.0, 0.0), 0.5 * ft.z)); m.emi += uShut * (ft.z * (0.012 + mix(0.20, 0.55, uOver) * line) + ft.w * (0.16 + 0.44 * h)); { float gap = uOver * (1.0 - smoothstep(0.03, 0.13, cm.z)); m.col *= 1.0 - 0.75 * gap; m.emi *= 1.0 - 0.85 * gap; }
if (vW.w < -0.5) {
vec4 g = texture(uGrain, vec3(vW.x * 0.33, vW.z * 0.30, 4.0)); float u = clamp(vW.z, 0.0, 1.0); vec4 fl = fate(vec2(vW.x, uCut - 2.0)); m.n = normalize(vN + 0.35 * vec3(g.x - 0.5, g.y - 0.5, 0.0)); m.col = mix(vec3(0.86, 0.47, 0.36), vec3(0.34, 0.095, 0.090), smoothstep(0.30, 0.92, u)) * (0.86 + 0.28 * g.z) * (1.0 - 0.55 * clamp(vW.y, 0.0, 1.0)); m.rough = 0.36; m.coat = 0.7; m.open = 1.0 - 0.45 * u; m.sun = 1.0 - 0.55 * u; m.emi = m.col * vec3(1.0, 0.62, 0.52) * 0.10; m.col = mix(m.col, uCarry * (1.0 - 0.65 * u), 0.75 * fl.x); m.col = mix(m.col, uShut * 0.45, 0.5 * fl.z); } ${NOSELAWN.FADE} }`}))),3);if(late())yield;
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
 NOSELAWN.CELLS.value=U.uCells.value;NOSECUT.OURS=NOSECUT.ours(w);NOSECUT.FAR.value=Math.min(NOSECUT.edgeOf(w),Math.max(14*w,1.3*NOSECUT.OURS+60));U.uReach.value=w<24?Math.max(9,14*w):1e4;
 {const k=S.carpet_whole*sm(-4.6,-4.15,L.lw)*(1-sm(-3.4,-3.0,L.lw)),g=ground.geometry;U.uCut.value=2.4*w*k;U.uOver.value=S.carpet_whole*sm(-4.62,-4.2,L.lw)*(1-sm(-3.4,-2.9,L.lw));{const lip=w<5?g.userData.lip:0;g.setDrawRange(lip,(U.uCut.value>.01?g.index.count:g.userData.half)-lip);}}
 const r=210*S.carpet_ring,a=S.carpet_alarm;R4.set(r,a>0?r+14+(430-r)*a:0,sm(0,.06,a),sm(0,.05,a)*(1-sm(.85,1,a)));
 {const at=S.trip_at||0,no=sm(MARK.slime-1.5,MARK.slime-1.3,at)*(1-sm(MARK.land-.5,MARK.land-.3,at));parts.siteShare.value=Math.max(no,1-L.win(-4.75,-5.05));}
 const deep=HOST.bench&&HOST.bench.ab&&HOST.bench.ab('infection.deep',1)===0?0:1-sm(.35,1.1,w),ar=FX.u.uHs.value>.5,dark=ar?1-sm(13,20,w):0,flat=dark>=1;set.fx.uDeep.value=Math.max(deep,dark);
 lod('near',w<48?1.12:0,1,1,0);const A=1.12*(1-sm(28,48,w))*(1-deep),fatA=Math.max(1,w/24);lod('near',w<48?mixn(1.12,.62,deep)*(1-sm(30,48,w)):0,1,1,0);uFat.near.value.y=fatA;lod('full',A,fatA,1,0);
 lod('mid',w>.5?1.12*(1-sm(40,47,w)):0,Math.max(1,w/110),sm(27,46,w),27);lod('far',w>48?0:0,Math.max(1,w/190),sm(80,170,w),112);lod('stubs',mixn(mixn(.56,1.12,sm(3,6,w)),.5,deep)*(1-sm(18,44,w)),Math.max(1,w/14),NOSESHORE.ON.value>0?0:1,NOSESHORE.ON.value>0?2.45:0);
 pall.visible=ar&&deep>=1&&Math.abs((S.trip_at||0)-(MARK.slime+MARK.land)/2)<(MARK.land-MARK.slime)/2;ground.visible=!pall.visible&&w<46.9&&(w>.45||S.core_open!==undefined);
 for(const k in KEEP){const c=w>6?'C':'F',F=parts[k+c];parts[k+(w>6?'F':'C')].visible=false;F.visible=flat&&parts[k].visible;F.geometry.instanceCount=w>6&&k==='stubs'?ROWS:k==='full'?parts[k].geometry.instanceCount:uFat[k].value.x<=KEEP[k]?Math.ceil(N[k]*KEEP[k]):N[k];if(flat)parts[k].visible=false;}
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
 const U={uG:{value:Array.from({length:MAXB},()=>V4(R,0,0,0))},uO:{value:Array.from({length:NO},()=>V4(0,0,0,30))},uOq:{value:Array.from({length:NO},()=>V4(0,0,0,1))},uOl:{value:Array.from({length:NO},()=>V4(0,1,0,0))},uB:{value:Array.from({length:MAXB},()=>V4(0,0,0,30))},uF:{value:Array.from({length:MAXB},()=>V4(0,0,0,RIM))},uSk:{value:V4(-1,R,1,6000)},uVS:{value:V4(0,9,0,.1)},uVSz:{value:V4(1,0,0,0)},uVP:{value:new THREE.Vector3(0,80,0)},uVQ:{value:V4(0,0,0,1)},
 uGo:{value:V4(0,0,0,0)},uSize:{value:V4(1,1,1,0)}};if(late())yield;
 const HEAD=`
#ifdef attribute
attribute vec4 iTo; uniform float uKind; uniform vec4 uGo, uSize, uO[${NO}], uOq[${NO}], uOl[${NO}];
${SKIN}
float vHash(float x) { return fract(sin(x * 91.7) * 4371.13); }
vec3 vTrem(float s) { return vec3(sin(uT * 1.9 + s * 41.0) + 0.6 * sin(uT * 3.1 + s * 77.0), sin(uT * 2.3 + s * 63.0) + 0.6 * sin(uT * 3.7 + s * 19.0), sin(uT * 2.1 + s * 97.0) + 0.6 * sin(uT * 2.9 + s * 53.0)); }
#endif
`;if(late())yield;
 const MOVE=`
float aSun = 1.0, aSky = 1.0; vec3 upL = vec3(0.0);
if (uKind < 0.5) {
if (iPos.w > 0.0 && length(iPos.xyz) > 1.0) { float h = p.y / 13.6; aSky = mix(0.16, 1.0, smoothstep(0.10, 0.86, h)); aSun = mix(0.05, 1.0, smoothstep(0.34, 0.90, h)); vec3 w = vTrem(tint.a); p.xz += p.y * 0.012 * w.xz * h; }
else { aSky = 0.62; aSun = 0.42; }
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
 for(let i=0;i<NS;i++){const c=DIR[3*i]*ex+DIR[3*i+1]*ey+DIR[3*i+2]*ez;if(c<-.52)continue;let big=1;if(nb){const a=Math.acos(Math.max(-1,Math.min(1,DIR[3*i]*nb[0]+DIR[3*i+1]*nb[1]+DIR[3*i+2]*nb[2])));big=1-sm(nb[3]-.42,nb[3]-.26,a);if(big<.02)continue;if(SP[10*i+7])big*=1+nb[5];}const o=LOD[(SP[10*i+7]?3:0)+(fine>19?2:fine>9?(c>fine-9.8?1:2):c>fine?0:c>.2?1:2)],j=4*o.n++;for(let k=0;k<3;k++)o.P[j+k]=nb?DIR[3*i+k]*nb[4]:SP[10*i+k];o.P[j+3]=big;for(let k=0;k<4;k++){o.Q[j+k]=SP[10*i+3+k];o.C[j+k]=TINT[4*i+k];}}
 for(let k=0;k<6;k++){const o=LOD[k],A=o.g.attributes;o.g.instanceCount=o.n;o.e.visible=o.n>0;A.iPos.needsUpdate=A.iQuat.needsUpdate=A.iTint.needsUpdate=true;}
 }
 const WAY_=[[0,-70,205,-60],[.06,34,142,-34],[.12,-16,112,-30],[.17,14,98,-26],[.2,27,87,-24],[.26,13,82,-23],[.33,5,78,-22],[.4,0,75,-21]];if(late())yield;const pos=[0,0,0];if(late())yield;const Q=new THREE.Quaternion();if(late())yield;const q1=new THREE.Quaternion();if(late())yield;const Qi=new THREE.Quaternion();if(late())yield;const ax=new THREE.Vector3();if(late())yield;const eul=new THREE.Euler();if(late())yield;const eye=new THREE.Vector3();if(late())yield;
 function pit(u){const x=Math.min(1,Math.max(0,(u-.43)/.5)),th=full(R)*mix(x,sm(0,1,x),.45),rho=bend(th,R);return[th,rho];}
 function pose(u,t,anti){
 let i=0;while(i<WAY_.length-2&&WAY_[i+1][0]<=u)i++;const a=WAY_[Math.max(0,i-1)],b=WAY_[i],c=WAY_[i+1],d=WAY_[Math.min(WAY_.length-1,i+2)],x=Math.min(1,Math.max(0,(u-b[0])/(c[0]-b[0]))),x2=x*x,x3=x2*x,h=c[0]-b[0],sb=i?h/(c[0]-a[0]):.5,sc=h/(d[0]-b[0]);
 for(let k=1;k<4;k++){const m0=i?(c[k]-a[k])*sb:c[k]-b[k],m1=(d[k]-b[k])*sc;pos[k-1]=(2*x3-3*x2+1)*b[k]+(x3-2*x2+x)*m0+(3*x2-2*x3)*c[k]+(x3-x2)*m1;}
 const[th,rho]=pit(u),w=sm(.4,.52,u);pos[1]=mix(pos[1],-middle(th,R,rho),w);pos[2]=mix(pos[2],0,sm(.42,.7,u));pos[0]=mix(pos[0],0,w);
 const jt=(5.2*loose(u)+.3)*(1-.75*w);if(anti>0){const g=sm(.72,1,anti),bump=Math.sin(Math.PI*sm(.42,.62,anti))+.8*Math.sin(Math.PI*sm(.6,.78,anti));pos[0]=mix(pos[0],-4,sm(0,.3,anti))+6*bump+300*g*g;pos[1]=mix(pos[1],92,sm(0,.3,anti))-13*bump+66*g;pos[2]=mix(pos[2],-30,sm(0,.3,anti))-40*g;}
 pos[0]+=jt*nz(t,.3);pos[1]+=jt*.8*nz(t,2.9);pos[2]+=jt*.7*nz(t,5.1);
 Q.setFromEuler(euler(eul,u,t,anti));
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
 ropes.length=0;if(late())yield;ropes.push(...FLU.cortex(z=>MODELS.geo('virus','actin',1),36),...FLU.slime(z=>MOL.geo('mol_flu','mucin',z>-300?0:1),48));if(late())yield;const rope=merged(ropes);if(late())yield;yield*(function*(){for(const _ of rope.run()){if(late())yield;}})();if(late())yield;const actin=add(rope.g,solid(rope.g,5,{rough:.75}));if(late())yield;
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
 v.position.set(pos[0],pos[1],pos[2]);v.quaternion.copy(Q);U.uVP.value.copy(v.position);U.uVQ.value.set(Q.x,Q.y,Q.z,Q.w);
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
SETS.core=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('core');if(late())yield;const f=Object.assign(FX.of(set),{panel:true});if(late())yield;const L=TRIP.level(set,SETS.core.world);if(late())yield;const G=L.g;if(late())yield;const M=MODELS.meta('core');if(late())yield;const arr=n=>MODELS.arr('core',n);if(late())yield;const geo=(n,l)=>MODELS.geo('core',n,l);if(late())yield;const lin=FX.lin;if(late())yield;
 const v1=x=>({value:x});if(late())yield;const sm=x=>(x<=0?0:x>=1?1:x*x*(3-2*x));if(late())yield;const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};if(late())yield;
 const CARRY=lin(INF_DATA.colours.carry);if(late())yield;const GATE=M.gate.at;if(late())yield;const NG=M.gate.n;if(late())yield;const SECS=11.95;if(late())yield;const even=x=>.5-Math.sin(Math.asin(1-2*Math.min(1,Math.max(0,x)))/3);if(late())yield;const U={go:v1(0),copy:v1(0),net:v1(0),grab:v1(0),from:v1(0),far:v1(0),yaw:v1(new THREE.Vector2(1,0)),boost:v1(1)};if(late())yield;
 const add=(g,mat,order)=>{const e=new THREE.Mesh(g,mat);e.frustumCulled=false;if(order)e.renderOrder=order;G.add(e);return e;};if(late())yield;
 const corner=(e,s)=>{e.traverse(o=>{if(o.material)o.material.vertexShader=o.material.vertexShader.replace('/*own*/',s);});return e;};if(late())yield;
 const per=(g,name,a,w,norm)=>g.setAttribute(name,new THREE.InstancedBufferAttribute(a,w,!!norm));if(late())yield;
 const uOpen=v1(new THREE.Vector4(0,0,1,2));if(late())yield;const openD=new THREE.Vector3();if(late())yield;const SIDE=new THREE.Vector3(0,-.2,.98).normalize();if(late())yield;const CUT='float cutAt = dot(normalize(vO3), uOpen.xyz) - uOpen.w; if (cutAt > 0.0) discard; m.col = mix(m.col, vec3(0.70, 0.42, 0.60), 0.75 * smoothstep(-0.012, -0.004, cutAt)); ';if(late())yield;
 const NEAR=1.05;if(late())yield;const sheet=(n,o)=>add(NOSEBALL.shut(geo(n)),FX.solid(set,Object.assign({uniforms:{uOpen},head:'uniform highp vec4 uOpen; varying vec3 vO3;',move:'vO3 = p;',geo:geo(n),near:NEAR,grain:{tile:0,scale:17,bump:.22,col:.16,rough:.12},body:CUT+'{ vec3 q = vO3; float a = sin(q.x * 3.1 + 1.9 * sin(q.y * 2.3 + q.z * 1.7)) * sin(q.y * 3.7 + 1.6 * sin(q.z * 2.9 + q.x)), b = sin(q.x * 8.3 + 2.1 * sin(q.y * 6.1 + 1.0)) * sin(q.y * 9.1 + 1.8 * sin(q.x * 5.3 + q.z * 7.0)), c = sin(q.x * 23.0 + 2.0 * sin(q.y * 17.0)) * sin(q.y * 25.0 + 2.0 * sin(q.x * 15.0 + q.z * 19.0)); m.col *= mix(vec3(1.0), vec3(0.52, 0.40, 0.56), smoothstep(-0.10, 0.62, 0.62 * a + 0.52 * b + 0.22 * c)) * (0.94 + 0.10 * c); }'},o)));if(late())yield;const skin=sheet('skin',{col:'#ffc4a6',rough:.74,coat:.001,wrap:.25});if(late())yield;const wall=sheet('wall',{col:'#b27a5c',rough:.8,coat:.001,wrap:.3});if(late())yield;
 const skinF=sheet('skin',{col:'#ffc4a6',rough:.74,coat:.001,wrap:.25,near:0,free:true,flat:true});if(late())yield;const wallF=sheet('wall',{col:'#b27a5c',rough:.8,coat:.001,wrap:.3,near:0,free:true,flat:true});if(late())yield;
 const part=(g,own,coat,whole)=>add(g,FX.solid(set,{geo:g,rough:.58,wrap:.25,coat,near:whole?0:NEAR,flat:!!whole,side:THREE.DoubleSide,uniforms:{uFrom:own,uOpen},head:'uniform float uFrom; uniform highp vec4 uOpen;',move:'if (float(gl_InstanceID) < uFrom || dot(normalize(at.xyz), uOpen.xyz) > uOpen.w - 0.01) on = 0.0; { vec3 q = at.xyz * 2.3; float v = sin(q.x + 1.7 * sin(q.y * 1.3 + 0.6)) * sin(q.y * 1.1 + 1.5 * sin(q.z * 1.4 + q.x)) + 0.5 * sin(q.x * 2.7 + 1.0) * sin(q.y * 3.1 + q.z * 2.3); if (v > 0.12 && distance(at.xyz, vec3('+GATE.map(e=>e.toFixed(3)).join(', ')+')) > 0.75) on = 0.0; }',body:'{ float cool = smoothstep(-0.02, 0.10, max(m.col.g, m.col.b) - m.col.r), l = dot(m.col, vec3(0.35, 0.40, 0.25)); m.col = mix(m.col, vec3(1.75, 0.80, 0.98) * l, cool); } if (!gl_FrontFacing) { m.n = normalize(m.n * 0.35 + V); m.col = mix(m.col, vec3(0.16, 0.07, 0.11), 0.9); m.sun = 0.12; m.open = 0.45; m.rough = 1.0; m.coat = 0.0; }',grain:{tile:0,scale:.16,bump:.25,col:.08}}));if(late())yield;const E8=FX.inst(geo('eighth'),8);if(late())yield;const EM=part(E8,v1(0),.12,true);if(late())yield;const gp=arr('gateP');if(late())yield;const gq=arr('gateQ');if(late())yield;const rp=arr('riboP');if(late())yield;const rq=arr('riboQ');if(late())yield;const gn=gp.length/3;if(late())yield;const rn=rp.length/3;if(late())yield;const Q0=new THREE.Quaternion(gq[0]/32767,gq[1]/32767,gq[2]/32767,gq[3]/32767);if(late())yield;const Q1=new THREE.Quaternion();if(late())yield;
 yield*(function*(){for(let i=0;i<8;i++){if(late())yield;Q1.set(0,Math.sin(i*Math.PI/8),0,Math.cos(i*Math.PI/8)).premultiply(Q0);E8.attributes.iPos.array.set([...GATE,.001],4*i);E8.attributes.iQuat.array.set([Q1.x,Q1.y,Q1.z,Q1.w],4*i);}})();if(late())yield;
 const ringOf=()=>{const g=new THREE.BufferGeometry(),P=[],N=[],C=[],B=[],I=[],n=9;for(let i=0;i<=n;i++){const a=i/n*6.28319,c=Math.cos(a),s=Math.sin(a);for(const[r,y,nr,ny]of[[34,4,-.8,.6],[50,27,0,1],[63,2,.8,.6]]){P.push(r*c,y,r*s);{const l=Math.abs(nr*c)+ny+Math.abs(nr*s);const x=nr*c/l,y=ny/l;if(nr*s<0)N.push((1-y)*(x<0?-1:1),1-Math.abs(x));else N.push(x,y);}C.push(...(r<40?[.20,.11,.12]:r<60?[.60,.50,.36]:[.40,.29,.24]),.58);B.push(1,1,1,1);}if(i<n)for(const k of[0,1]){const a=3*i+k;I.push(a,a+3,a+1,a+1,a+3,a+4);}}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aN',new THREE.Float32BufferAttribute(N,2));g.setAttribute('aCol',new THREE.Float32BufferAttribute(C,4));g.setAttribute('aBake',new THREE.Float32BufferAttribute(B,4));g.setIndex(I);return g;};if(late())yield;const crowd=(g,p,q,n,own)=>{const c=FX.inst(g,n),P=c.attributes.iPos.array,Q=c.attributes.iQuat.array,T=c.attributes.iTint.array;for(let i=0;i<n;i++){for(let k=0;k<3;k++){P[4*i+k]=p[3*i+k]/M.skin;T[4*i+k]=236+19*hash(i*3+k);}P[4*i+3]=.001;for(let k=0;k<4;k++)Q[4*i+k]=q[4*i+k]/32767;}return part(c,own,.001);};if(late())yield;
 const T1=FX.inst(geo('trim'),1);if(late())yield;T1.attributes.iPos.array.set([...GATE,.001]);if(late())yield;T1.attributes.iQuat.array.set([Q0.x,Q0.y,Q0.z,Q0.w]);if(late())yield;const TM=part(T1,v1(0),.001);if(late())yield;
 const uG=[v1(1),v1(3),v1(13)];if(late())yield;const gates=[0,1,2].map(l=>crowd(l<2?geo('gate',l):ringOf(),gp,gq,[3,13,gn][l],uG[l]));if(late())yield;const uR=[v1(0),v1(24),v1(0)];if(late())yield;const ribos=[0,1,2].map(l=>crowd(geo('ribo',l),rp,rq,[24,170,rn][l],uR[l]));if(late())yield;
 const NX=new THREE.Vector3(1,0,0).applyQuaternion(Q0);if(late())yield;const NZ=new THREE.Vector3(0,0,1).applyQuaternion(Q0);if(late())yield;const strands=[];if(late())yield;
 yield*(function*(){for(let i=0;i<170;i++){if(late())yield;
 const a=i*2.399963,h0=(hash(i)-.5)*26,r0=29+3*hash(i+200),pts=[];let x=Math.cos(a)*r0,z=Math.sin(a)*r0,y=h0,dx=-Math.cos(a),dz=-Math.sin(a),dy=(hash(i+400)-.5)*.9;
 for(let k=0;k<7;k++){if(late8())yield;pts.push([0,1,2].map(c=>GATE[c]+.001*((c===0?NX.x:c===1?NX.y:NX.z)*x+NG[c]*y+(c===0?NZ.x:c===1?NZ.y:NZ.z)*z)));const b=5.2+1.5*hash(i*9+k);x+=dx*b;y+=dy*b;z+=dz*b;dx+=(hash(i*7+k)-.5)*2.4;dy+=(hash(i*5+k+90)-.5)*2;dz+=(hash(i*3+k+50)-.5)*2.4;const l=Math.hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;const r=Math.hypot(x,z);if(r>27){x*=27/r;z*=27/r;}y=Math.max(-20,Math.min(20,y));}
 {const Q=pts.slice(),c=(a,b,d,e,u)=>.5*(2*b+(d-a)*u+(2*a-5*b+4*d-e)*u*u+(3*b-a-3*d+e)*u*u*u);pts.length=0;for(let k=0;k<6;k++){if(late8())yield;for(let h=0;h<3;h++){if(late8())yield;pts.push([0,1,2].map(d=>c(Q[Math.max(0,k-1)][d],Q[k][d],Q[k+1][d],Q[Math.min(6,k+2)][d],h/3)));}}pts.push(Q[6]);}
 strands.push({pts,w:[.0007,.0005],col:i%3?'#a594dd':'#dcc3c9',light:.10+.12*hash(i+77),seed:hash(i+31)});
 }})();if(late())yield;
 const gauze=(yield*FX.threads.bits(set,strands,{minPx:.7,maxPx:4,depth:false,uniforms:{uFar:U.far},head:'uniform float uFar;',move:'{ float w = iAux.z * 6.28; vec3 s = vec3(sin(uT * 1.1 + w + s2.x * 5.0), cos(uT * 0.9 + w * 2.0 + s2.x * 4.0), sin(uT * 1.3 + w * 3.0)) * 0.0022; vec3 e = vec3(sin(uT * 1.1 + w + s2.y * 5.0), cos(uT * 0.9 + w * 2.0 + s2.y * 4.0), sin(uT * 1.3 + w * 3.0)) * 0.0022; A += s * s2.x; B += e * s2.y; light *= uFar; }',last:'light = 1.0; vC *= smoothstep(1.05, 1.7, length(fxSeat() - P)); if (length(fxSeat() - (W * vec4(0.5 * (A + B), 1.0)).xyz) < 1.06) light = 0.0;'}));if(late())yield;gauze.material.vertexShader=gauze.material.vertexShader.replace('light = 1.0; ','');if(late())yield;G.add(gauze);if(late())yield;
 const TP=Array.from({length:8},()=>new THREE.Vector4(0,0,0,1));if(late())yield;const TQ=Array.from({length:8},()=>new THREE.Quaternion());if(late())yield;const threadOf=l=>add(geo('threads',l),FX.solid(set,{geo:geo('threads',l),rough:.5,wrap:.4,coat:.2,near:NEAR,grain:{tile:0,scale:.13,bump:.45,col:.2,rough:.15},uniforms:{uTP:v1(TP),uTQ:v1(TQ),uCar:v1(new THREE.Vector3(...CARRY))},head:'uniform vec4 uTP[8], uTQ[8]; uniform vec3 uCar;',
 move:'int ti = int(floor(p.x / 40.0 + 0.5)); p.x -= 40.0 * float(ti); p = uTP[ti].xyz + fxTurn(uTQ[ti], p * (0.001 * uTP[ti].w)); n = fxTurn(uTQ[ti], n); vCol.rgb = mix(vCol.rgb, uCar * (0.10 + 1.25 * dot(vCol.rgb, vec3(0.6))), 0.80);',body:'{ float e = 1.0 - max(dot(m.n, V), 0.0); m.col *= 0.55 + 0.45 * m.open; m.emi = uCar * m.open * (0.035 + 0.30 * e * e * e); }'}));if(late())yield;const threads=[threadOf(0),threadOf(1),threadOf(2)];if(late())yield;
 const cq=CARRY.map(c=>Math.round(255*Math.sqrt(c)));if(late())yield;
 const SHOAL=[[.02,.05,0],[-.42,-.12,.9],[.36,.28,-.6],[-.14,.36,1.3],[.30,-.24,-1.0],[-.82,.14,.4],[.80,.04,1.0],[-.28,-.40,-.5]];if(late())yield;
 const cp=arr('copyP');if(late())yield;const ca=arr('copyA');if(late())yield;const cg=arr('copyG');if(late())yield;const cf=arr('copyF');if(late())yield;const cn=cf.length;if(late())yield;const WAYS=[];if(late())yield;const Y=new THREE.Vector3(0,1,0);if(late())yield;const D=new THREE.Vector3();if(late())yield;const q0=new THREE.Quaternion();if(late())yield;
 yield*(function*(){for(let i=0;i<8;i++){if(late())yield;
 const to=[0,1,2].map(c=>cp[3*i+c]/M.place),al=new THREE.Vector3(ca[4*i],ca[4*i+1],ca[4*i+2]).normalize(),h0=.30+.085*i,side=[.03*Math.cos(2.4*i),0,.03*Math.sin(2.4*i)],lean=new THREE.Vector3(NG[0]+.3*(hash(i+11)-.5),NG[1],NG[2]+.3*(hash(i+19)-.5)).normalize();
 if(al.dot(D.set(to[0],to[1]-1,to[2]))>0)al.negate();
 const a=GATE,t=2.2+.36*i,v=1.35*h0/t,end=11.1+.11*i,[ox,oy,oz]=SHOAL[i],KT=[t,t+.6],KP=[a,a.map((e,c)=>e-NG[c]*v*.6)];
 for(const l of M.lead){if(late8())yield;if(l[0]>=7){KT.push(l[0]);const c=Math.cos(.35*(l[0]-8.5)+.25),s=Math.sin(.35*(l[0]-8.5)+.25);KP.push([l[1]+l[4]*.72*(ox*c-oy*s),l[2]+l[4]*(.72*(oy*c+ox*s)-.2),l[3]+l[4]*oz]);}}
 KT.push(end);KP.push(to);const KV=KP.map((p,k)=>(k===0?NG.map(n=>-n*v):k===KP.length-1?[0,0,0]:p.map((e,c)=>{const h0=KT[k]-KT[k-1],h1=KT[k+1]-KT[k];return(h1*(e-KP[k-1][c])/h0+h0*(KP[k+1][c]-e)/h1)/(h0+h1);})));
 WAYS.push({h0,side,lean:new THREE.Quaternion().setFromUnitVectors(Y,lean),t,end,KT,KP,KV,to,q:new THREE.Quaternion().setFromUnitVectors(Y,al),go:[0,1,2].map(c=>cg[4*i+c]/127*1.2)});
 }})();if(late())yield;
 const net=arr('heapNet');if(late())yield;const nt=new Float32Array(55*12*4);if(late())yield;yield*(function*(){for(let i=0;i<660;i++){if(late())yield;nt[4*i]=net[3*i]/M.card;nt[4*i+1]=net[3*i+1]/M.card;nt[4*i+2]=net[3*i+2]/M.card;}})();if(late())yield;
 const netT=new THREE.DataTexture(nt,55,12,THREE.RGBAFormat,THREE.FloatType);if(late())yield;netT.needsUpdate=true;if(late())yield;const heapT=MODELS.tex('core','heaps');if(late())yield;const hp=arr('heapP');if(late())yield;const hc=arr('heapC');if(late())yield;const hl=arr('heapL');if(late())yield;const hg=arr('heapG');if(late())yield;const hn=hp.length/4;if(late())yield;
 const fan=few=>{const I=[],P=[];for(let i=0;i<55;i++)P.push(i,0,0);const s=few?2:1,r=few?[0,2]:[0,1,2];for(let j=0;j<18;j+=s){const a=j,b=(j+s)%18;I.push(0,1+18*r[0]+a,1+18*r[0]+b);for(let k=1;k<r.length;k++){const p=1+18*r[k-1],q=1+18*r[k];I.push(p+a,q+a,q+b,p+a,q+b,p+b);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((e,i)=>(i%3===2?1:0)),3));g.setIndex(I);return g;};if(late())yield;
 const uPeep=v1(new THREE.Vector4(0,0,0,0));if(late())yield;const uFrom3=v1(new THREE.Vector3());if(late())yield;
 const STAY=.44;if(late())yield;const heaps=(i0,n,few)=>{
 const g=FX.inst(fan(few),n),P=g.attributes.iPos.array,T=g.attributes.iTint.array;for(let i=0;i<n;i++){for(let c=0;c<4;c++)P[4*i+c]=hp[4*(i0+i)+c]/M.place;T.set(hc.subarray(4*(i0+i),4*(i0+i)+3),4*i);T[4*i+3]=hc[4*(i0+i)+3]*20;{const k=Math.max(0,Math.min(1,(T[4*i]+T[4*i+1]+T[4*i+2]-270)/190)),q=hash(i*1.7+i0),d=q<.34? .62:1;T[4*i]=(142+74*k)*d;T[4*i+1]=(78+66*k)*d;T[4*i+2]=(124+58*k)*(d<1? .72:1);}}
 per(g,'iL0',hl.filter((v,k)=>k>=8*i0&&k<8*(i0+n)&&k%8<4),4,true);per(g,'iL1',hl.filter((v,k)=>k>=8*i0&&k<8*(i0+n)&&k%8>3),4,true);per(g,'iGo',hg.slice(4*i0,4*(i0+n)),4,true);
 const e=add(g,FX.solid(set,{geo:g,rough:.72,wrap:.14,thin:.10,near:NEAR,uniforms:{uOpen,uHeaps:v1(heapT),uNetT:v1(netT),uPeep,uFrom3,uGo:U.go,uStay:v1(few?Math.round(n*STAY):1e9)},head:'/*own*/ uniform highp vec4 uOpen; varying vec3 vX, vY, vF; varying vec4 vO, vS; varying vec2 vC2; uniform highp sampler2D uHeaps, uNetT; uniform float uGo, uStay; uniform highp vec4 uPeep; uniform highp vec3 uFrom3;',
 move:'p = vec3(0.0); n = vec3(0.0, 0.0, 1.0); at.xyz += iGo.xyz * (1.2 * uGo); { float over = dot(at.xyz, uOpen.xyz) + 0.55 * at.w - 3.3 * uOpen.w; at.w *= 1.0 - smoothstep(-0.10, 0.25, over); if (over > 0.24) on = 0.0; }\n if (uPeep.w > 0.0) { vec3 a = uPeep.xyz - uFrom3, b = at.xyz - uFrom3; float l = length(a), k = dot(b, a) / l; if (length(b / max(k, 1e-6) - a / l) * l > uPeep.w + 1.6 * at.w * l / max(k, 1e-6)) on = 0.0; }\n#ifdef FX_PANEL\n { mat4 w = uSI * modelMatrix; float r = at.w * length(w[0].xyz) * length(uS[0].xyz), k = smoothstep(0.0, 1.5 * r, fxPanel((w * vec4(at.xyz, 1.0)).xyz, 0.0)); at.w *= k; if (k < 0.02) on = 0.0; }\n#endif\n if (float(gl_InstanceID) >= uStay) { at.w *= 1.0 - smoothstep(0.25, 0.85, uGo); if (uGo > 0.85) on = 0.0; }',
 last:`{ float make = floor(iTint.a * 255.0 / 20.0 + 0.5), a = iGo.w * 3.14159, s = length(W[0].xyz); vec3 c = texelFetch(uNetT, ivec2(int(position.x), int(make)), 0).xyz * vec3(vec2(uStay < 1e8 ? 1.05 : 1.0), 1.0);
vF = normalize(fxSeat() - vP); vec3 X0 = normalize(cross(vec3(0.0, 1.0, 0.0), vF)), Y0 = cross(vF, X0); vX = X0 * cos(a) + Y0 * sin(a); vY = Y0 * cos(a) - X0 * sin(a);
vP += (vX * c.x + vY * c.y + vF * (c.z * 0.8)) * (at.w * s); vV = eye - vP; d = length(vV); vBk = fxBack(normalize(mat3(uS) * -vV)); vOn = uA * mix(1.0, fxFog(d), uFogK.z); vSeat = fxSeat() - vP;
vO = vec4(A * (iL0.yzw * (1.4 / s)), iL0.x * 1.4); vS = vec4(A * (iL1.yzw * (1.4 / s)), iL1.x * 1.4); vC2 = (vec2(mod(make, 4.0), floor(make / 4.0)) + clamp(vec2(0.5 + 0.5 * c.x, 0.5 - 0.5 * c.y), 0.004, 0.996)) / vec2(4.0, 3.0); }`,
 body:'{ vec4 t = texture2D(uHeaps, vC2); vec2 e = (t.rg * 2.0 - 1.0) * mix(0.66, 1.0, smoothstep(0.2, 0.9, 1024.0 * length(fwidth(vC2)))); m.n = normalize(vX * e.x + vY * e.y + vF * sqrt(max(1.0 - dot(e, e), 0.02))); m.open = clamp(vO.w + dot(vO.xyz, m.n), 0.03, 1.0) * t.b; m.sun = clamp(vS.w + dot(vS.xyz, m.n), 0.0, 1.0) * mix(1.0, t.b, 0.55); m.col *= 0.72 + 0.4 * t.b; m.emi = m.col * vec3(0.07, 0.035, 0.05) * (t.b * (1.0 - 0.8 * uGo)); fxCov *= fxEdge(t.a - 0.42); }'}));
 return corner(e,'attribute vec4 iL0, iL1, iGo;');
 };if(late())yield;
 const big=heaps(0,M.big,false);if(late())yield;const small=heaps(M.big,hn-1-M.big,true);if(late())yield;const core=heaps(hn-1,1,false);if(late())yield;
 const rodG=(yield*(function*(){const P=[];if(late())yield;const N=[];if(late())yield;const I=[];if(late())yield;const S=5;if(late())yield;const R=5;if(late())yield;yield*(function*(){for(let j=0;j<R;j++){if(late())yield;for(let i=0;i<S;i++){if(late8())yield;const h=(j/(R-1)-.5)*.083,a=i/S*6.2832+j*1.1,r=.0088*(j===0||j===R-1? .62:1)*(1+.22*Math.cos(2*a-j*2.6));P.push(r*Math.cos(a),h,r*Math.sin(a));N.push(Math.cos(a),j===0?-.8:j===R-1? .8:0,Math.sin(a));if(j){const b=(i+1)%S,p=(j-1)*S,q=j*S;I.push(p+i,q+i,q+b,p+i,q+b,p+b);}}}})();if(late())yield;const t=P.length/3;if(late())yield;P.push(0,-.0455,0,0,.0455,0);if(late())yield;N.push(0,-1,0,0,1,0);if(late())yield;yield*(function*(){for(let i=0;i<S;i++){if(late())yield;const b=(i+1)%S;I.push(t,i,b,t+1,(R-1)*S+b,(R-1)*S+i);}})();if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(late())yield;g.setIndex(I);if(late())yield;return g;})());if(late())yield;
 const CG=FX.inst(rodG,cn-8);if(late())yield;const CF=new Float32Array(4*(cn-8));if(late())yield;const HF=new Float32Array(4*cn);if(late())yield;const aim=new THREE.Vector3();if(late())yield;const CGO=new Int8Array(4*(cn-8));if(late())yield;const born=j=>(j<8?0:Math.log2((j+1)/8)/6.02);if(late())yield;
 yield*(function*(){for(let j=8;j<cn;j++){if(late())yield;const i=j-8,k=cf[j];aim.set(ca[4*j],ca[4*j+1],ca[4*j+2]).normalize();q0.setFromUnitVectors(Y,aim);CG.attributes.iPos.array.set([cp[3*j]/M.place,cp[3*j+1]/M.place,cp[3*j+2]/M.place,1],4*i);CG.attributes.iQuat.array.set([q0.x,q0.y,q0.z,q0.w],4*i);CG.attributes.iTint.array.set([210+45*hash(j),190+60*hash(j+7),200+50*hash(j+3),255],4*i);CF.set([cp[3*k]/M.place,cp[3*k+1]/M.place,cp[3*k+2]/M.place,born(j)],4*i);for(let c=0;c<4;c++){if(late8())yield;CGO[4*i+c]=cg[4*j+c];}}})();if(late())yield;
 per(CG,'iFrom',CF,4);if(late())yield;per(CG,'iGo',CGO,4,true);if(late())yield;const uCar=v1(new THREE.Vector3(...CARRY));if(late())yield;const GROW='float e = clamp((uCopy - iFrom.w) / 0.13, 0.0, 1.0), k = e * e * (3.0 - 2.0 * e), gone = smoothstep(0.10 + 0.5 * iFrom.w, 0.45 + 0.5 * iFrom.w, uNet);';if(late())yield;
 const copies=corner(add(CG,FX.solid(set,{geo:CG,col:INF_DATA.colours.carry,rough:.45,wrap:.5,near:NEAR,uniforms:{uCopy:U.copy,uNet:U.net,uGo:U.go,uCar},head:'/*own*/ uniform float uCopy, uNet, uGo; uniform vec3 uCar;',move:GROW+' at.xyz = mix(iFrom.xyz, at.xyz, k) + iGo.xyz * (1.2 * uGo); at.w *= smoothstep(0.0, 0.5, e) * (1.0 - gone); if (at.w < 0.02) on = 0.0;',body:'{ float e = 1.0 - max(dot(m.n, V), 0.0); m.emi = uCar * (0.20 + 0.5 * e * e); }'})),'attribute vec4 iFrom, iGo;');if(late())yield;
 const shine=FX.glow(set,cn,{light:.26,fall:7,uniforms:{uCopy:U.copy,uNet:U.net,uGo:U.go,uTP:v1(TP)},head:'/*own*/ uniform float uCopy, uNet, uGo; uniform vec4 uTP[8];',move:`if (gl_InstanceID < 8) { P = uTP[gl_InstanceID].xyz; r *= uTP[gl_InstanceID].w * mix(1.0, 0.72, uAR); light *= 0.6; } else { ${GROW} P = mix(iFrom.xyz, P, k) + iGo.xyz * (1.2 * uGo); light *= smoothstep(0.0, 0.5, e) * (1.0 - gone) * (1.0 + 2.2 * e * (1.0 - e)); }`});if(late())yield;
 yield*(function*(){for(let j=0;j<cn;j++){if(late())yield;const k=j<8?j:cf[j];for(let c=0;c<3;c++){if(late8())yield;shine.at.iPos[4*j+c]=cp[3*j+c]/M.place;HF[4*j+c]=cp[3*k+c]/M.place;}shine.at.iPos[4*j+3]=j<8? .066:.062;HF[4*j+3]=born(j);shine.at.iCol.set([...cq,120],4*j);}})();if(late())yield;per(shine.geometry,'iFrom',HF,4);if(late())yield;per(shine.geometry,'iGo',new Int8Array(cg),4,true);if(late())yield;shine.sent();if(late())yield;corner(shine,'attribute vec4 iFrom, iGo;');if(late())yield;G.add(shine);if(late())yield;
 yield*inTurn([[copies,'copies'],[shine,'shine'],[skin,'skin'],[wall,'wall'],[skinF,'skin'],[wallF,'wall'],[EM,'gate'],[TM,'gate trim'],[gauze,'gate mesh'],[big,'big heaps'],[small,'heaps'],[core,'nucleolus']].concat(gates.map(m=>[m,'gates']),ribos.map(m=>[m,'ribosomes']),threads.map(m=>[m,'threads'])),function*([m,n]){m.name=n;});
 const pos=arr('pos');if(late())yield;const many=arr('many');if(late())yield;const com=arr('com');if(late())yield;const held=arr('held');if(late())yield;const reach=arr('reach');if(late())yield;const N=many.length;if(late())yield;const HOLD=r=>(r<6? .03+.055*r:.34+.40*Math.pow(Math.log(r/6)/Math.log(1184/6),.8));if(late())yield;const rankT=new Float32Array(N).fill(9);if(late())yield;const BALL=M.balls;if(late())yield;const SC=[2.15,1.78,1.75];if(late())yield;const CE=[.34,-.03,.15];if(late())yield;
 const AT=`uniform float uNet, uGrab; uniform vec2 uYaw; vec3 netAt(vec3 p) { return vec3(uYaw.x * p.x + uYaw.y * p.z, p.y, uYaw.x * p.z - uYaw.y * p.x) * vec3(${SC.map(v=>v.toFixed(3))}) + vec3(${CE.map(v=>v.toFixed(3))}); }`;if(late())yield;const netU={uNet:U.net,uGrab:U.grab,uYaw:U.yaw};if(late())yield;
 yield*(function*(){for(let i=0;i<held.length;i++){if(late())yield;rankT[held[i]]=HOLD(i);}})();if(late())yield;
 const TONE=['#86abff','#ccd8ff','#a493f2','#ffd8a0','#80c9ea','#bc9ff6','#f4e6cb','#7397f2'].map(c=>lin(c).map(Math.sqrt));if(late())yield;const beads=FX.beads(set,N,{minPx:.9,glow:1.5,rough:.5,uniforms:netU,head:'/*own*/ varying float vHeld;'+AT,
 move:`float e = clamp((uNet - iAux.y * 0.34) / 0.40, 0.0, 1.0); e = e * e * (3.0 - 2.0 * e); vec3 Z = netAt(P), S = iStart.xyz; float a = (1.0 - e) * 1.3; vec3 q = Z - vec3(${CE.map(v=>v.toFixed(3))}); q = vec3(q.x * cos(a) + q.z * sin(a), q.y, q.z * cos(a) - q.x * sin(a)); P = mix(S + 0.035 * vec3(sin(uT * 0.31 + iAux.w * 40.0), sin(uT * 0.27 + iAux.w * 70.0), sin(uT * 0.23 + iAux.w * 90.0)), q + vec3(${CE.map(v=>v.toFixed(3))}), e);
float g = smoothstep(0.0, 0.05, uGrab - iAux.z * 1.2), fl = g * exp2(-max(uGrab - iAux.z * 1.2, 0.0) * 26.0), rc = smoothstep(0.0, 0.10, uGrab - iStart.w), few = step(0.93, fract(iAux.w * 7.3)), dim = mix(0.8, 1.0, smoothstep(0.0, 0.5, uNet)); r *= max(few, smoothstep(0.02 + 0.2 * iAux.w, 0.2 + 0.2 * iAux.w, uNet));
if (iAux.z < 0.99) { col = mix(col, vec3(${CARRY.map(v=>v.toFixed(4))}) , g); r *= 1.0 + 0.35 * g + 1.6 * fl; lit = mix(lit, 0.75, g); }
col *= dim * (1.0 + 2.0 * fl) * mix(1.0, 0.30 + 0.75 * rc, smoothstep(0.0, 0.16, uGrab) * (1.0 - g)); col = mix(col, vec3(0.55, 0.16, 0.20), 0.62 * rc * (1.0 - g)); r *= 1.0 + 0.9 * g * (1.0 - smoothstep(0.40, 0.56, iAux.z)); col *= 1.0 - 0.45 * g * smoothstep(0.40, 0.56, iAux.z); r *= mix(0.36, 1.0, e);`});if(late())yield;
 const ST=new Float32Array(4*N);if(late())yield;const ORD=Array.from({length:N},(e,i)=>i).sort((a,b)=>many[b]-many[a]);if(late())yield;const MOST=2600;if(late())yield;
 yield*(function*(){for(let o=0;o<N;o++){if(late())yield;
 const i=ORD[o],w=.0017*Math.pow(many[i]+.5,.42)*.95,c=TONE[(com[i]*5+(hash(i+.5)>.8?3:0))%8],dense=many[i]>200&&(com[i]===BALL[0]||com[i]===BALL[1]),b=Math.min(1,.16+.22*hash(i+3)+.75*Math.pow(many[i]/260,.55))*(dense? .55:1),P=beads.at.iPos;
 for(let k=0;k<3;k++){if(late8())yield;P[4*o+k]=pos[3*i+k]*M.q;beads.at.iCol[4*o+k]=255*Math.min(1,c[k]*(.50+.5*b));}P[4*o+3]=w*(dense? .8:1);beads.at.iCol[4*o+3]=90+165*b;
 const y=1-2*hash(i*1.37+5),a=6.2832*hash(i*2.11+9),l=Math.pow(hash(i*3.3+1),.5),s=Math.sqrt(1-y*y);ST.set([.2+2.5*l*s*Math.cos(a),1.75*l*y,.1+1.9*l*s*Math.sin(a),reach[i]?HOLD(reach[i]-1)+.03:9],4*o);
 beads.at.iAux[4*o+1]=255*Math.min(1,.75*hash(i+21)+.25*(1-many[i]/200));beads.at.iAux[4*o+2]=rankT[i]>1?255:255*rankT[i]/1.2;beads.at.iAux[4*o+3]=255*hash(i+13);
 }})();if(late())yield;
 per(beads.geometry,'iStart',ST,4);if(late())yield;beads.sent();if(late())yield;corner(beads,'attribute vec4 iStart;');if(late())yield;G.add(beads);if(late())yield;
 {const few=new THREE.InstancedBufferGeometry();if(late())yield;const all=beads.geometry;if(late())yield;const far=beads.children[0].material;if(late())yield;few.index=all.index;if(late())yield;yield*(function*(){for(const k in all.attributes){if(late())yield;few.setAttribute(k,all.attributes[k]);}})();if(late())yield;few.instanceCount=MOST;if(late())yield;few.boundingSphere=all.boundingSphere;if(late())yield;beads.geometry=few;if(late())yield;far.vertexShader=far.vertexShader.replace('if (!far) on = 0.0;',`if (!far && gl_InstanceID < ${MOST}) on = 0.0;`);}if(late())yield;
 const link=arr('link');if(late())yield;const ln=arr('linkN');if(late())yield;const ll=arr('linkL');if(late())yield;const lo=arr('linkO');if(late())yield;let np=0;if(late())yield;let np0=0;if(late())yield;yield*(function*(){for(let i=0;i<ln.length;i++){if(late())yield;np+=ln[i];if(i<M.first)np0=np;}})();if(late())yield;
 const own={iA:new Float32Array(4*np),iB:new Float32Array(4*np),iCol:new Uint8Array(4*np),iAux:new Uint8Array(4*np)};if(late())yield;const qa=[0,0,0];if(late())yield;const qb=[0,0,0];if(late())yield;let at=0;if(late())yield;
 yield*(function*(){for(let i=0;i<ln.length;i++){if(late())yield;
 const a=link[2*i],b=link[2*i+1],n=ln[i],fanned=i>=M.first,t=rankT[a]>1?255:Math.round(254*rankT[a]/1.2),ta=TONE[(com[a]*5)%8],tb=TONE[(com[b]*5)%8],w=fanned? .0021:.0016+.0016*ll[i]/255;
 for(let j=0;j<=n;j++){if(late8())yield;
 const s=j/n,r=1-s,h=3*r*r*s,k=3*r*s*s;for(let c=0;c<3;c++){if(late8())yield;const p=pos[3*a+c],d=pos[3*b+c]-p;qb[c]=M.q*(p+d*s+h*lo[6*i+c]+k*lo[6*i+3+c]);}
 if(j){const o=4*at;own.iA.set(qa,o);own.iA[o+3]=w;own.iB.set(qb,o);own.iB[o+3]=w;for(let c=0;c<3;c++){if(late8())yield;own.iCol[o+c]=255*(ta[c]*r+tb[c]*s)*.95;}own.iCol[o+3]=fanned?0:60+130*hash(i)+40*ll[i]/255;own.iAux[o]=255*(j-1)/n;own.iAux[o+1]=255*s;own.iAux[o+2]=t;own.iAux[o+3]=n>3?150+90*hash(i+2):40+160*hash(i+2);at++;}
 for(let c=0;c<3;c++){if(late8())yield;qa[c]=qb[c];}
 }
 }})();if(late())yield;
 const links=FX.links(set,np,{minPx:.5,maxPx:3,light:.15,depth:false,own,uniforms:Object.assign({uBoost:U.boost},netU),head:AT+'uniform float uBoost;',move:`A = netAt(A); B = netAt(B); Ta = B - A; Tb = Ta; float sk = mix(s2.x, s2.y, k), on = smoothstep(0.0, 0.10, uNet - 0.52 - 0.34 * iAux.w - 0.10 * sk);
light *= on * mix(1.0, 0.15, smoothstep(0.0, 0.16, uGrab)) * uBoost; if (iAux.z < 0.999) { float x = (uGrab - iAux.z * 1.2 * (255.0 / 254.0)) / 0.17 - sk, c = smoothstep(0.0, 0.06, x), h = c * exp2(-max(x, 0.0) * 5.0), late = smoothstep(0.30, 0.75, iAux.z); col = mix(col, vec3(${CARRY.map(v=>v.toFixed(4))}), c); light = mix(light, uLine.y * mix(0.50, 0.085, late) * uBoost, c) + h * mix(1.1, 0.5, late); } light = max(light, 1.2e-4 / max(uA, 0.01));`});if(late())yield;
 G.add(links);if(late())yield;
 const top=ORD.slice(0,420);if(late())yield;const stars=FX.glow(set,420+12,{light:.30,fall:11,uniforms:netU,head:'/*own*/'+AT,move:`P = netAt(P); light *= smoothstep(0.35 + 0.3 * iHeld.y, 0.75 + 0.25 * iHeld.y, uNet); float g = smoothstep(0.0, 0.05, uGrab - iHeld.x), fl = g * exp2(-max(uGrab - iHeld.x, 0.0) * 20.0); col = mix(col, vec3(${CARRY.map(v=>v.toFixed(4))}) * 1.1, g); light *= mix(1.0, 0.22, smoothstep(0.0, 0.16, uGrab) * (1.0 - g)) * (1.0 + 1.6 * g * (1.0 - smoothstep(0.48, 0.67, iHeld.x)) + 4.0 * fl - 0.55 * g * smoothstep(0.48, 0.67, iHeld.x)); r *= 1.0 + 1.1 * g * (1.0 - smoothstep(0.48, 0.67, iHeld.x)) + 1.3 * fl;`});if(late())yield;const HE=new Float32Array(2*432);if(late())yield;
 yield*(function*(){for(let k=0;k<420;k++){if(late())yield;const i=top[k],c=TONE[(com[i]*5)%8];stars.at.iPos.set([pos[3*i]*M.q,pos[3*i+1]*M.q,pos[3*i+2]*M.q,.035+.11*Math.pow(many[i]/870,.5)],4*k);stars.at.iCol.set([255*c[0],255*c[1],255*c[2],(com[i]===BALL[0]||com[i]===BALL[1]? .22:1)*(70+185*Math.pow(many[i]/870,.45))],4*k);HE.set([rankT[i],hash(i)],2*k);}})();if(late())yield;
 yield*(function*(){for(let k=0;k<12;k++){if(late())yield;let n=0,x=0,y=0,z=0;for(let i=0;i<N;i+=3){if(late8())yield;if(com[i]===k){n++;x+=pos[3*i];y+=pos[3*i+1];z+=pos[3*i+2];}}const c=TONE[(k*5)%8];stars.at.iPos.set([x/n*M.q,y/n*M.q,z/n*M.q,.62],4*(420+k));stars.at.iCol.set([255*c[0],255*c[1],255*c[2],34],4*(420+k));HE.set([9,.2],2*(420+k));}})();if(late())yield;
 per(stars.geometry,'iHeld',HE,2);if(late())yield;stars.sent();if(late())yield;corner(stars,'attribute vec2 iHeld;');if(late())yield;G.add(stars);if(late())yield;
 const mixHex=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');if(late())yield;const KEYS=[{top:'#3d2226',low:'#1f0f10',pool:'#8a5250',size:1.1,up:.2},{top:'#2e1622',low:'#170a11',pool:'#6e3f58',size:.9,up:.16},{top:'#12122c',low:'#080818',pool:'#262456',size:.95,up:.02}];if(late())yield;const MOODS=[];if(late())yield;
 yield*(function*(){for(let i=0;i<=48;i++){if(late())yield;const j=i<24?0:1,k=i<24?i/24:(i-24)/24,a=KEYS[j],b=KEYS[j+1];MOODS.push({top:mixHex(a.top,b.top,k),low:mixHex(a.low,b.low,k),pool:mixHex(a.pool,b.pool,k),size:a.size+(b.size-a.size)*k,up:a.up+(b.up-a.up)*k});}})();if(late())yield;
 let mood=0;if(late())yield;const anchors={origin:[0,0,0],gate:[0,0,0]};if(late())yield;const NAMES=M.named.map(([s,i])=>({i,s,k:'n'+s,t:rankT[i],p:[pos[3*i]*M.q,pos[3*i+1]*M.q,pos[3*i+2]*M.q]}));if(late())yield;yield*(function*(){for(const n of NAMES){if(late())yield;anchors[n.k]=[0,0,0];}})();if(late())yield;
 const P0=new THREE.Vector3();if(late())yield;const P1=new THREE.Vector3();if(late())yield;const QA=new THREE.Quaternion();if(late())yield;const QV=new THREE.Quaternion();if(late())yield;const inView=(a,x,y,z)=>{P0.set(x,y,z).multiplyScalar(L.k).applyQuaternion(G.quaternion).add(G.position);a[0]=P0.x;a[1]=P0.y;a[2]=P0.z;};if(late())yield;
 function ride(sec,go,gone){
 for(let i=0;i<8;i++){
 const w=WAYS[i],p=TP[i];let tilt=0;
 if(sec<=w.t){const h=w.h0*(1-Math.pow(Math.max(0,sec)/w.t,1.35)),s=sm((h-.04)/.2);p.set(GATE[0]+NG[0]*h+w.side[0]*s,GATE[1]+NG[1]*h+w.side[1]*s,GATE[2]+NG[2]*h+w.side[2]*s,1);QV.copy(w.lean).slerp(Q0,1-sm((h-.06)/.22));TQ[i].copy(QV);}
 else{
 const x=Math.min(sec,w.end);let k=0;while(k<w.KT.length-2&&x>w.KT[k+1])k++;
 const T=w.KT[k+1]-w.KT[k],u=(x-w.KT[k])/T,A=w.KP[k],B=w.KP[k+1],C=w.KV[k],E=w.KV[k+1],h1=u*u*(3-2*u),h2=T*u*(1-u)*(1-u),h3=-T*u*u*(1-u),d1=6*u*(1-u)/T,d2=(1-u)*(1-3*u),d3=u*(3*u-2);
 p.set(A[0]+(B[0]-A[0])*h1+C[0]*h2+E[0]*h3,A[1]+(B[1]-A[1])*h1+C[1]*h2+E[1]*h3,A[2]+(B[2]-A[2])*h1+C[2]*h2+E[2]*h3,1);
 P1.set(-(B[0]-A[0])*d1-C[0]*d2-E[0]*d3,-(B[1]-A[1])*d1-C[1]*d2-E[1]*d3,-(B[2]-A[2])*d1-C[2]*d2-E[2]*d3);if(P1.lengthSq()<1e-8)P1.copy(Y);P1.normalize();
 QA.setFromUnitVectors(Y,P1);TQ[i].copy(QA).slerp(w.q,sm((sec-w.end+1.1)/1));if(go){p.x+=w.go[0]*go;p.y+=w.go[1]*go;p.z+=w.go[2]*go;}p.w=1-gone;
 }
 tilt=Math.sin(sec*1.7+i*2.1)*.05;QA.setFromAxisAngle(P1.set(1,0,0),tilt);TQ[i].multiply(QA);
 }
 }
 const dome=(yield*(function*(){const g=new THREE.SphereGeometry(40,20,6,0,6.2832,0,.95);if(late())yield;const e=add(g,FX.cap(),51);if(late())yield;e.quaternion.setFromUnitVectors(Y,new THREE.Vector3(-NG[0],-NG[1],-NG[2]).normalize());if(late())yield;return e;})());if(late())yield;dome.name='haze';if(late())yield;
 const eye=new THREE.Vector3();if(late())yield;set.stop=1;if(late())yield;
 return Object.assign(set,{
 params:{core_gate:0,core_copy:0,core_net:0,core_grab:0,trip_at:0},mood:MOODS[0],anchors,cam:{default:[0,0,3.6,0,0,0]},
 update(S){
 if(!L.put(S))return;f.uDeep.value=1;G.position.add(P0.set(0,0,-3.5*(1-(S.core_rise===undefined?1:S.core_rise))).multiplyScalar(L.k).applyQuaternion(G.quaternion));
 const w=L.w/1e-6,copy=S.core_copy,net=S.core_net,grab=S.core_grab;eye.set(0,0,3.6).sub(G.position).applyQuaternion(QA.copy(G.quaternion).invert()).multiplyScalar(w);
 const deep=(GATE[0]-eye.x)*NG[0]+(GATE[1]-eye.y)*NG[1]+(GATE[2]-eye.z)*NG[2],sec=even(S.core_gate)*SECS,open=S.core_open,inside=deep>.02&&!(open>0),side=S.core_side||0,roomy=Math.max(inside?1:0,open),close=w<.42,nearIn=deep>-.10,seen=inside||deep>-.24||open>0;openD.copy(eye).normalize().lerp(SIDE,side).normalize();uOpen.value.set(openD.x,openD.y,openD.z,open>0?(1-.62*open)*(1-side)+.169*side:2);
 {const plain=!inside&&deep<-2.6*w;skin.visible=!inside&&!plain;skinF.visible=plain;wallF.visible=seen&&plain;uPeep.value.set(GATE[0],GATE[1],GATE[2],inside||open>0||deep>-.012?0:.062);uFrom3.value.copy(eye);}dome.visible=deep>-.34&&deep<1&&copy<.3&&FX.u.uAR.value>.5&&S.trip_at<MARK.gate+1.6;if(dome.visible){dome.position.copy(eye);dome.scale.setScalar(w);}wall.visible=seen&&!wallF.visible;EM.visible=TM.visible=close&&deep<.3&&copy<.3;gauze.visible=EM.visible;U.far.value=sm((.42-w)/.2);
 gates[0].visible=close&&!inside;gates[1].visible=gates[0].visible&&!nearIn;uG[2].value=close?(nearIn?3:13):0;uR[2].value=close?170:0;gates[2].visible=!inside;{const d=eye.length(),R=Math.hypot(...GATE),a=Math.acos(Math.min(1,R/d))+Math.acos(Math.max(-1,Math.min(1,(eye.x*GATE[0]+eye.y*GATE[1]+eye.z*GATE[2])/(d*R))));gates[2].geometry.instanceCount=Math.max(60,Math.min(gn,Math.ceil(825*(1-Math.cos(Math.min(a+.12,Math.PI))))));}
 ribos[0].visible=ribos[1].visible=close&&!inside&&!nearIn;ribos[2].visible=!inside&&!nearIn&&w<1.4;{const fine=w<.20,mid=w<.31;gates[0].visible=gates[0].visible&&fine;ribos[0].visible=ribos[0].visible&&fine;ribos[1].visible=ribos[1].visible&&mid;uG[1].value=fine?3:1;uR[1].value=fine?24:0;if(close&&!mid)uR[2].value=0;skin.renderOrder=wall.renderOrder=open>.6?3:0;}
 const room=seen;big.visible=small.visible=core.visible=room;U.go.value=net<=0?0:Math.pow(net,1.4);U.copy.value=copy;U.net.value=net;U.grab.value=grab;U.boost.value=FX.u.uFin.value<.5?2.1:1;
 small.geometry.instanceCount=U.go.value>.86?Math.round((hn-1-M.big)*STAY):hn-1-M.big;
 const gone=sm((net-.05)/.35);ride(sec,U.go.value*1,gone);const thr=S.core_gate>0&&gone<1;{const near_=close&&deep<.16,h=FX.u.uHs.value>.5;threads[0].visible=thr&&near_&&!h;threads[1].visible=thr&&near_&&h;threads[2].visible=thr&&!near_;}
 copies.visible=copy>.15&&net<.97;shine.visible=thr||copies.visible;shine.geometry.instanceCount=copies.visible?cn:8;copies.geometry.instanceCount=Math.max(1,Math.min(cn-8,Math.ceil(8*Math.pow(2,6.02*copy))-8));beads.visible=room&&(inside||deep>-.10);
 links.visible=net>.5;links.geometry.instanceCount=grab>0?np:np0;stars.visible=net>.3;
 const yaw=3.12+.016*((S.trip_at||0)-MARK.net+.22);U.yaw.value.set(Math.cos(yaw),Math.sin(yaw));
 set.stop=1-.85*sm((deep+.33)/.16)*(1-sm((w-.3)/.4));
 const r=sm((w-.35)/.8)*roomy;f.gain(1.12+.5*r-1.2*net*r,1.0-.32*r-.46*net*r+.7*sm((deep+.22)/.14)*(1-sm((deep-.02)/.12)),.25+.45*S.core_open,1.05);f.fog(inside?2.6+.2*r:close?3.6:4.6-1.4*open,inside? .10*Math.min(1,.12+w/.13)+.20*r:.30);
 mood=Math.round(24*Math.max(inside?sm(deep/.4):0,.8*open)+24*sm(net));set.mood=MOODS[mood];
 inView(anchors.gate,GATE[0]+NG[0]*.1,GATE[1]+NG[1]*.1,GATE[2]+NG[2]*.1);const cy=U.yaw.value.x,sy=U.yaw.value.y;for(let i=0;i<NAMES.length;i++){const n=NAMES[i],p=n.p;inView(anchors[n.k],(cy*p[0]+sy*p[2])*SC[0]+CE[0],p[1]*SC[1]+CE[1],(cy*p[2]-sy*p[0])*SC[2]+CE[2]);}
 },
 labels:[{text:()=>[T('lbl.core.gate'),T('lbl.core.gate.is')],at:'gate',alpha:S=>{const t=even(S.core_gate)*SECS;return sm((t-2.4)/.6)*(1-sm((t-4.6)/.5));}}].concat(NAMES.map(n=>({text:()=>[T('lbl.core.'+n.s),T('lbl.core.'+n.s+'.is')],at:n.k,alpha:S=>sm((S.core_grab-n.t-.02)/.07)*(1-sm((L.w/1e-6-1.85)/.8))}))),
 });
});
SETS.core.prep=ms=>MODELS.prep('core',ms);
SETS.core.world={unit:1e-6,at:TRIP.at(1.3e-6,-17e-6,-.05e-6),lw:[-5.4,-5.6,-12,-12],near:4.6e-6,far:18,when:[[MARK.gate-13.4,MARK.out+2]]};
SETS.net_map=inSlices(function*(K){return netMapSet(K,SETS.net_map.with());});
SETS.net_map.bits=function*(K){return yield*netMapSet.bits(K,SETS.net_map.with());};
SETS.net_map.with=()=>({TRIP,cell:'airway',world:SETS.net_map.world,fill:{at:[.6,-13,0],grow:.058},ahead:.1,core:[0,0,3.95],
 put(q,inside,C,tall){if(!inside){q[2]=.12+.06*Math.max(-6,Math.min(0,q[2]+.3))+.36;return;}const x=(q[0]-C[0])/C[3],y=(q[1]-C[1])/C[3]/tall,d=Math.hypot(x,y),k=d>.97? .97/d:1;q[0]=C[0]+C[3]*x*k;q[1]=C[1]+C[3]*tall*y*k;q[2]=C[2]+C[3]*1.015*Math.sqrt(1-Math.min(.94,d*d))+.03;},
 way:[[-4.3,-14.2,.3],[-3.9,-11.3,.3],[-2.5,-9,.3],[.2,-8,.3],[2.8,-8.6,.3],[4.2,-10.6,.3],[4.1,-13,.3],[2.6,-15,3],[.3,-16.8,3.2]]});
SETS.net_map.world={unit:1e-6,at:WORLD.SITE,lw:[-4.3,-4.55,-6.0,-6.25]};
SETS.net_map.prep=ms=>NETPROT.load(ms);
SETS.net_small=inSlices(function*(K){return netSmallSet(K,SETS.net_small.with());});
SETS.net_small.with=()=>({TRIP,net:'gate',world:SETS.net_small.world,front:62,fill:[.5,2]});
SETS.net_small.bits=function*(K){return yield*netSmallSet.bits(K,SETS.net_small.with());};
{
 const y=new THREE.Vector3(.0815716,.81688651,.57100132),e=new THREE.Vector3(0,-.342,.940),z=e.addScaledVector(y,-e.dot(y)).normalize(),x=new THREE.Vector3().crossVectors(y,z),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
 SETS.net_small.world={unit:1e-9,at:TRIP.at(1.5e-6,-13.2e-6,1.35e-6),q:[q.x,q.y,q.z,q.w],lw:[-5.7,-5.95,-12,-12]};
}
yield;const WING_D = { sets: {"head":{"lw":[-0.45,-0.7,-2.7,-2.8],"at":150},"ns_cut":{"lw":[-1.36,-1.46,-12,-12],"at":160},"carpet":{"lw":[-3.3,-3.7,-12,-12],"at":160},"virus":{"lw":[-5.72,-5.95,-12,-12],"at":202.95,"fork":"virus"},"core":{"lw":[-4.6,-4.62,-12,-12],"at":299.54,"fork":"nucleus"},"net_map":{"lw":[-4.3,-4.55,-6.3,-6.5],"net":true,"at":203},"net_small":{"lw":[-6.1,-6.35,-12,-12],"net":true,"at":203,"fork":"nucleus"}}, tracks: {"head_open":[0,[124.03,2.73,0,1],[321.65,2.27,1,0],[330.67,1.09,0,1],[353.59,1.55,1,0]],"head_air":[0,[124.75,8.18,0,1]],"head_catch":[0,[138.44,4.55,0,1],[311.65,0.09,1,0],[330.04,1.09,0,1],[344.23,0.09,1,0]],"carpet_whole":[0,[311.65,0.09,0,1],[322.55,0.09,1,0],[344.68,0.09,0,1],[354.36,0.09,1,0]],"carpet_ring":[0,[312.01,2.36,0,0.07],[314.37,5.82,0.07,0.8],[344.95,0.91,0,0.024],[347.77,4.18,0.024,0.34]],"carpet_alarm":[0,[346.59,3.45,0,1]],"virus_anti":[0,[336.77,4.91,0,0.74],[341.68,3.09,0.74,1]],"virus_out":[0,[302.45,7.73,0,1]],"virus_in":[0,[185.76,13.18,0,0.17],[201.49,5.09,0.17,0.4],[211.55,6.36,0.4,1]],"core_copy":[0,[271.76,6.36,0,1]],"core_net":[0,[277.95,6.36,0,1]],"core_grab":[0,[292.26,5.45,0,1]],"core_gate":[0,[262.42,11.95,0,1]]}, site: [0.2500, 1.5230, 0], turn: [0,0,0,1], unit: 1, params: function (S, V, k) {
    const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    // the head opens by the place alone, so it shuts again on the way out; the air streams in at every stop, the virus is caught only on its own way
    if (k === 'ns_cut') { S.ns_inward = V.fork === 'nucleus' ? 1 : 0; S.ns_net = V.netOn || 0; }
    // (and it is gone before the face closes over it, on the way to another part of the body: the lid's own share, sets/shell.js `opened`; the breath comes in only once the head is open)
    if (k === 'head') { const lid = GL.sets.shell && GL.sets.shell.opened, q = lid ? sm((lid[V.who] - .80) / .18) : 1; S.head_open = sm((-.62 - V.lw) / .34) * q; S.head_air = q * sm((-.78 - V.lw) / .3); S.head_catch = 0; }
    // a healthy nucleus: nothing of the virus in it; its own net rests, for the switch brings out ours: sets/net_map.js
    if (k === 'core') { S.core_gate = S.core_copy = 0; S.core_rise = sm((-4.68 - V.lw) / .44); S.core_open = sm((-5.36 - V.lw) / .3); S.core_side = sm((-5.42 - V.lw) / .5); S.core_net = S.core_grab = 0; }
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
