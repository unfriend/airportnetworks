// Written by packages/inside/src/build.mjs from src/wings/nose.mjs and packages/infection/src, whose sets it takes as they are: never edited by hand
document.dispatchEvent(new CustomEvent('inside-wing', { detail: { name: 'nose', make: (function* (O) {
'use strict';
const { FX, HOST, KEY, NETPROT, T, TEXT, THREE, inSlices, inTurn, late, late8, netMapSet, netSmallSet } = O;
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
 return{hand:(n,v)=>{AW.got.set(n,v);},open,twins,get twin(){return!!AW.give;},refused:AW.no,due,away,pack,unpack,end:()=>{for(const f of[...AW.crew])f();AW.got.clear();AW.due.clear();},beTwin:(pics,give)=>{AW.pics=pics;AW.give=give;AW.fx=true;},gift:(name,v)=>AW.give(name,v),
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
 const TYPE={u8:Uint8Array,s16:Int16Array,i16:Int16Array,u16:Uint16Array};
 function open(file,say){
 const f={ready:false,error:null,pics:{}},ask=()=>fetch(HOST.pkgUrl('inside','data/'+file+'.bin')).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();});
 ask().catch(ask).then(b=>{const h=new Uint8Array(b,0,2);return h[0]===0x1f&&h[1]===0x8b?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;}).then(ab=>{
 const d=new DataView(ab),n=d.getUint32(4,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n))),base=Math.ceil((8+n)/4)*4;f.meta=H.meta;f.arr=k=>{const[o,len,t]=H.arrays[k];return new TYPE[t](ab,base+o,len);};
 return Promise.all(Object.entries(H.images).map(([k,[o,len,mime]])=>createImageBitmap(new Blob([new Uint8Array(ab,base+o,len)],{type:mime}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(b=>{f.pics[k]=b;})));
 }).then(()=>{f.ready=true;}).catch(e=>{f.error=new Error(`${say} could not be read: ${e.message}`);});
 return f;
 }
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
 const net=step=>{const m=(NN-1)/step,I=new Uint32Array(m*m*6);let i=0;for(let y=0;y<m;y++)for(let x=0;x<m;x++){const a=(y*NN+x)*step,b=a+step,c=a+NN*step,d=c+step;I[i++]=a;I[i++]=c;I[i++]=b;I[i++]=b;I[i++]=c;I[i++]=d;}return new THREE.BufferAttribute(I,1);};
 const full=net(1);yield;const half=net(2);yield;const wide=net(4);yield;const L3=P.map(p=>{const e=p.tilt*D,a=(p.round||0)*D,c=Math.cos(e),s=Math.sin(e),g=Math.cos(a),h=Math.sin(a);return new THREE.Matrix3().set(g,-s*h,c*h,0,c,s,-h,-s*g,c*g);}),U={uTurn:v1(new THREE.Matrix3()),uHaze:v1(new THREE.Vector4(...(o.haze||[.034,.0085,.0065,3.3]))),uSee:v1(new THREE.Vector4(4e6,1e6,0,0)),uOwn:v1(new THREE.Vector4(0,0,0,0)),uAir:v1(0)};
 const C=[],N=[];for(const p of P){C.push(tex('c'+p.k));yield;N.push(tex('n'+p.k));yield;}
 const lod=i=>(o.calm?Math.max(0,Math.log2(1.4*o.calm*C[i].image.width/P[i].w)):0);
 const holed=function*(i,j,pos){
 const p=P[i],q=P[j],e=L3[i].elements,f=L3[j].elements,m=NN*NN,In=new Uint8Array(m),hi=(p.hi-p.lo)/65535;yield;
 for(let n=0;n<m;n++){const a=(pos[4*n]/65535-.5)*p.w,b=(.5-pos[4*n+1]/65535)*p.w,c=p.lo+hi*pos[4*n+2],x=e[0]*a+e[3]*b+e[6]*c,y=e[1]*a+e[4]*b+e[7]*c,z=e[2]*a+e[5]*b+e[8]*c;In[n]=Math.abs(f[0]*x+f[1]*y+f[2]*z)<.462*q.w&&Math.abs(f[3]*x+f[4]*y+f[5]*z)<.462*q.w?1:0;if(n%9000===8999)yield;}
 const L=[];for(const step of[1,2,4]){const I=new Uint16Array(((NN-1)/step)**2*6);let k=0;for(let y=0;y<NN-1;y+=step)for(let x=0;x<NN-1;x+=step){const a=y*NN+x,b=a+step,c=a+NN*step,d=c+step;if(In[a]&In[b]&In[c]&In[d])continue;I[k++]=a;I[k++]=c;I[k++]=b;I[k++]=b;I[k++]=c;I[k++]=d;}L.push(new THREE.BufferAttribute(I.slice(0,k),1));yield;}
 return L;
 },lists=[];
 const all=[];for(const[first,last]of stacks)for(let i=first;i<=last;i++){
 const p=P[i],j=Math.max(i-1,first),kid=Math.min(i+1,last),g=new THREE.BufferGeometry(),h=F.arr('h'+p.k),pos=new Uint16Array(NN*NN*4);yield;
 for(let y=0,j=0;y<NN;y++){let run=0;for(let x=0;x<NN;x++,j++){run=(run+h[j])&65535;const up=y?pos[4*(j-NN)+2]:0,v=(run+up)&65535;pos[4*j]=Math.round(65535*x/(NN-1));pos[4*j+1]=Math.round(65535*y/(NN-1));pos[4*j+2]=v;}}yield;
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
yield;const NOSEHEAD=(()=>{
 const AT=[-2.4714,1.1473284,-1.0532],T=-50*Math.PI/180,C=Math.cos(T),Z=Math.sin(T),ALONG=[C,0,Z],OUT=[-Z,0,C],TOP=1.55,WALL=[31,17,[-7,-9,-12,-15,-18,-22,-27,-31,-33,-33,-32,-30,-30,-30,-31,-34,-36,-37,-35,-33,-29,-23,-13,0,11,14,13,6,2,-1,-3,-15,-16,-19,-21,-23,-26,-29,-31,-33,-33,-32,-31,-31,-31,-32,-34,-36,-36,-34,-32,-30,-26,-21,-14,-6,0,0,-4,-6,-7,-8,-19,-20,-21,-24,-26,-28,-30,-31,-33,-33,-32,-31,-31,-31,-32,-33,-33,-32,-31,-29,-28,-27,-25,-23,-22,-21,-20,-22,-23,-23,-23,-21,-21,-22,-25,-28,-29,-31,-32,-33,-33,-32,-32,-32,-32,-32,-33,-32,-31,-30,-28,-27,-27,-27,-27,-30,-33,-34,-35,-34,-33,-33,-21,-21,-23,-27,-30,-32,-34,-35,-35,-35,-34,-34,-34,-34,-34,-34,-33,-31,-30,-28,-27,-27,-27,-27,-33,-39,-44,-52,-42,-35,-34,-22,-22,-25,-29,-33,-35,-37,-37,-37,-37,-37,-36,-36,-36,-35,-34,-32,-30,-29,-27,-27,-26,-26,-27,-33,-41,-56,-85,-74,-46,-39,-19,-20,-24,-29,-33,-36,-38,-38,-38,-38,-37,-37,-36,-36,-35,-33,-31,-29,-28,-27,-27,-26,-26,-27,-33,-39,-56,-95,-101,-81,-70,-12,-14,-18,-24,-29,-32,-34,-35,-35,-35,-35,-36,-36,-35,-34,-32,-31,-29,-28,-28,-27,-27,-27,-28,-33,-36,-46,-80,-99,-91,-84,-11,-11,-14,-18,-23,-27,-29,-31,-32,-33,-34,-35,-36,-35,-34,-33,-32,-31,-29,-29,-28,-28,-28,-29,-33,-34,-35,-46,-62,-53,-44,-11,-11,-14,-18,-22,-26,-28,-30,-32,-33,-34,-35,-36,-36,-35,-34,-33,-32,-31,-30,-28,-28,-28,-28,-31,-31,-28,-27,-28,-28,-28,-11,-12,-15,-19,-23,-26,-29,-30,-32,-33,-35,-36,-36,-37,-36,-35,-34,-32,-30,-28,-26,-25,-25,-26,-29,-28,-25,-24,-25,-26,-27,-9,-10,-14,-18,-22,-26,-28,-30,-31,-33,-34,-35,-36,-36,-35,-34,-32,-30,-26,-20,-19,-20,-20,-21,-24,-24,-23,-23,-23,-25,-27,-4,-6,-10,-15,-18,-22,-25,-27,-29,-31,-32,-33,-33,-33,-32,-31,-27,-20,-13,-11,-13,-15,-15,-16,-18,-19,-19,-19,-20,-22,-22,2,0,-5,-10,-13,-17,-20,-23,-26,-28,-29,-29,-29,-29,-28,-23,-14,-9,-7,-7,-9,-10,-10,-10,-11,-11,-11,-12,-12,-13,-12,8,6,2,-3,-7,-11,-15,-19,-22,-23,-24,-24,-24,-22,-17,-9,-6,-6,-6,-5,-3,-1,1,1,1,1,2,2,0,1,3,15,14,10,4,-1,-5,-9,-13,-16,-18,-18,-19,-17,-12,-5,-4,-4,-5,-2,4,10,14,15,15,15,16,17,18,19,23,26,23,22,21,15,7,2,-2,-5,-8,-10,-11,-12,-8,-1,0,-2,-3,0,9,21,24,24,22,20,19,20,21,24,31,37,38]];
 const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},v=new THREE.Vector3(),w=new THREE.Vector3(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),g3=a=>`vec3(${a.map(e=>e.toFixed(6)).join(', ')})`;
 const wall=(x,y)=>{const[nx,ny,W]=WALL,a=Math.min(nx-1.001,Math.max(0,(x+3)*5)),b=Math.min(ny-1.001,Math.max(0,(y+1.4)*5)),i=a|0,j=b|0,e=a-i,f=b-j,k=j*nx+i;return .01*((W[k]*(1-e)+W[k+1]*e)*(1-f)+(W[k+nx]*(1-e)+W[k+nx+1]*e)*f);};
 const H={ready:false,piece:null,bite:{value:new THREE.Vector2(0,0)},other:{value:new THREE.Vector2(1,0)},share:{value:1},behind:lw=>350+15600*sm(1.80,2.04,-lw),
 HEAD:`if (uBite.x != 0.0) { vec3 q = vCm - ${g3(AT)}; float ahead = dot(q, ${g3(OUT)}), on = min(ahead, vFold - 0.002); if (uBite.y > 0.0) on = max(on, min(min(ahead + uBite.y, 0.03 - ahead), 0.95 - length(vec2(dot(q, ${g3(ALONG)}), q.y)))); fxCov *= fxEdge(on * uBite.x); }`,
 rear(g){const r=new THREE.BufferGeometry();for(const k in g.attributes)r.setAttribute(k,g.attributes[k]);r.setIndex(new THREE.BufferAttribute(new g.index.array.constructor(3),1));r.userData=g.userData;r.boundingSphere=g.boundingSphere;H.from=g;H.to=r;H.job=null;H.done=false;return r;},
 *fold(){
 const g=H.from,B=g.userData.box,P=g.attributes.position,a=P.array,st=P.data?P.data.stride:P.itemSize,n=P.count,F=new Float32Array(n),A=new Uint8Array(n),k=P.normalized?1/(a instanceof Uint16Array?65535:1):1,I=g.index.array,J=[];
 for(let i=0;i<n;i++){
 const x=a[st*i]*k*B[1][0]+B[0][0]-AT[0],y=a[st*i+1]*k*B[1][1]+B[0][1]-AT[1],z=a[st*i+2]*k*B[1][2]+B[0][2]-AT[2],near=Math.abs(x)<4&&Math.abs(y)<4;
 F[i]=near?Math.min(z-wall(x,y),y+1.2,TOP-.9*Math.max(x*ALONG[0]+z*ALONG[2]-.6,0)-y,1.7-x):-1;A[i]=F[i]>0&&x*OUT[0]+z*OUT[2]>0?1:0;if(i%6000===5999)yield;
 }
 yield;for(let i=0;i<I.length;i+=3){if(A[I[i]]|A[I[i+1]]|A[I[i+2]])J.push(I[i],I[i+1],I[i+2]);if(i%60000===59997)yield;}
 const f=new THREE.BufferAttribute(F,1);g.setAttribute('aFold',f);H.to.setAttribute('aFold',f);H.to.setIndex(new THREE.BufferAttribute(new I.constructor(J),1));
 },
 turn(L){
 if(H.from&&!H.done){H.job=H.job||H.fold();H.done=H.job.next().done;}
 const lw=L.lw,a=T*sm(1.36,1.68,-lw),e=H.ready&&H.done?sm(1.50,1.82,-lw):0,g=L.g;
 v.set(...AT).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion).add(g.position);g.quaternion.multiply(q.setFromAxisAngle(Y,a));w.set(...AT).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion);g.position.copy(v).sub(w);
 H.bite.value.set(e>0?-1:0,e>=1?Math.max(0,6e-5*H.behind(lw)-.06):0);const p=H.piece;if(p){H.share.value=1-sm(.42,.98,e);p.visible=e>0&&H.share.value>.003;p.position.set(3.2*e,-.3*e,.3*e);p.updateMatrix();}
 }};
 return H;
})();
yield;const NOSECUT={FILE:PLATES.file('ns_cut',"the nose's cut"),OURS:0,FAR:{value:1e6},OPEN:{value:0},ours:w=>{const x=(46-w)/34.5;return x<=0? .01:x>.995?1e6:40*x*x/(1-x);},GIVE:[-4.80,-5.18],open:lw=>Math.max(0,(lw-NOSECUT.GIVE[0])/(NOSECUT.GIVE[1]-NOSECUT.GIVE[0])),UNDER:-1.23,MOOD:{top:'#3a1a16',low:'#200d0b',pool:'#8f4d42',size:1.25,up:.30}};
yield;const SEAMS=[-326,-271,-191,-133,-97,-34,56,73,116,164,202,262,-326,-271,-192,-131,-93,-32,56,73,117,164,202,262,-326,-273,-197,-132,-93,-33,51,72,116,166,206,262,-324,-278,-198,-134,-94,-38,46,69,117,166,208,262,-327,-284,-201,-127,-93,-41,44,72,119,161,213,264,-322,-288,-188,-121,-84,-37,47,82,122,163,209,262,-323,-287,-187,-117,-77,-33,49,87,123,166,209,257,-324,-279,-191,-116,-78,-34,49,82,122,171,209,254,-309,-273,-197,-127,-87,-41,46,71,114,168,204,259,-298,-266,-201,-127,-91,-42,41,61,107,162,198,269,-291,-266,-204,-112,-84,-38,39,57,106,157,196,284,-287,-266,-204,-103,-66,-26,33,49,98,154,192,292,-297,-261,-187,-91,-29,-12,8,24,79,153,184,282,-313,-263,-186,-116,-49,-12,8,20,86,166,187,256,-326,-269,-188,-116,-51,-12,8,20,88,164,188,247,-329,-273,-182,-122,-52,-12,8,20,86,163,183,247,-324,-273,-182,-122,-54,-12,8,20,82,158,182,251];
yield;const NOSELAWN={
 BEAT:{value:null},
 SWELL:`vec2 swell(highp vec2 p) {
float a = 0.55 * sin(p.x * 0.0231 + 1.7 * sin(p.y * 0.0173) + 0.6) + 0.35 * sin(p.y * 0.031 + 1.3 * sin(p.x * 0.0137 + 2.0)) + 0.14 * sin(p.x * 0.083 + p.y * 0.057);
float g = 0.5 + 0.5 * sin(p.x * 0.019 - uT * 0.31 + 1.4 * sin(p.y * 0.023 + uT * 0.12));
return vec2(uT * 1.15 + dot(p, vec2(0.0370, 0.0165)) + 0.42 * a, mix(0.66, 1.0, g)); }
`,
 LEVEL:'uniform highp vec2 uFlat; float level(highp float y) { return y > 0.0 ? mix(y, y * uFlat.y / (uFlat.y + y), uFlat.x) : y; }\n',
 VERT:`
attribute vec4 aFoot, aBlade; attribute vec2 iAt; uniform highp sampler2D uBeatT, uGround; uniform highp vec4 uGive; uniform highp vec2 uGrow; uniform vec4 uHaze; uniform float uAir; varying vec3 vC;
FX_HEAD
void main() {
highp vec2 g = iAt + vec2(aFoot.x, -aFoot.y) * 256.0; float s = aBlade.y, r1 = aFoot.z, r2 = aFoot.w; vec2 sw = swell(g); float y0 = level(textureLod(uGround, vec2((g.x + 2048.0) / 64.0 + 0.5, -g.y / 64.0 + 0.5) / vec2(65.0, 33.0), 0.0).r);
float k = uGrow.x * smoothstep(uGrow.y, 0.70 * uGrow.y, -g.y) * smoothstep(1.0, 1.3, length(vec2(g.x * 0.3, g.y)) / uGive.x) * (0.84 + 0.32 * r2);
highp float ph = sw.x + 0.17 * (r1 - 0.5); vec2 lean = vec2(0.16 * cos(r1 * 37.0), 0.11 * sin(r1 * 53.0));
vec3 b = textureLod(uBeatT, vec2(ph, (s * 16.0 + 0.5) / 17.0), 0.0).xyz, b1 = textureLod(uBeatT, vec2(ph, (max(s - 0.34, 0.0) * 16.0 + 0.5) / 17.0), 0.0).xyz, tip = textureLod(uBeatT, vec2(ph, 0.97), 0.0).xyz;
vec3 q = mix(vec3(lean.x, 1.0, lean.y) * s, b + vec3(lean.x, 0.0, lean.y) * 0.45 * s, sw.y), T = s > 0.01 ? normalize(mix(vec3(lean.x, 1.0, lean.y), (b - b1) / min(s, 0.34), sw.y)) : vec3(0.0, 1.0, 0.0);
mat4 M = uSI * modelMatrix; highp vec3 P = (M * vec4(vec3(g.x, y0 - 0.3, g.y) + q * 6.7 * k, 1.0)).xyz, E = fxEye() - P; vec3 Tw = normalize(mat3(M) * T), V = normalize(E), sd = normalize(cross(E, Tw)), H = normalize(uKey + V); float d = length(E), px = fxWide(fxClip(P));
P += sd * ((aBlade.x * 2.0 - 1.0) * (k > 0.01 ? max(aBlade.z * 4.0 * length(M[0].xyz) * min(1.0, 2.0 * k), 0.8 * px) : 0.0));
float up = clamp(q.y * k, 0.0, 1.0), tk = dot(Tw, uKey), th = dot(Tw, H), crest = mix(1.0, 0.44 + 0.72 * smoothstep(0.50, 0.99, tip.y), sw.y), gl = pow(max(1.0 - th * th, 0.0), 40.0);
vC = mix(vec3(0.150, 0.034, 0.027), vec3(0.74, 0.405, 0.315), smoothstep(0.02, 0.95, up)) * (0.80 + 0.40 * r2) * crest * (0.50 + 0.62 * sqrt(max(1.0 - tk * tk, 0.0))) + vec3(1.0, 0.86, 0.76) * (gl * s * s * (0.10 + 0.50 * smoothstep(0.75, 0.99, tip.y) * smoothstep(0.3, 0.9, r2)));
float x = max(d - uHaze.w, 0.0); vC = mix(vC, mix(uHaze.rgb, vec3(0.215, 0.084, 0.063), uAir), 1.0 - exp2(-x * x * 0.020)); vC = fxFin(vC * uGain.w); gl_Position = fxClip(P);
}
`,
 FRAG:'uniform vec4 uHaze; varying vec3 vC;\nFX_HEAD\nvoid main() { gl_FragColor = vec4(vC, uA); }\n',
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
 const grow=v1(new THREE.Vector2(0,1000)),mat=FX.shader(set,'hairs',NOSELAWN.VERT,NOSELAWN.FRAG,{head:NOSELAWN.LEVEL+NOSELAWN.SWELL},{uBeatT:NOSELAWN.BEAT,uGround:v1(ground),uGive:v1(give),uFlat:v1(flat),uGrow:grow,uHaze:U.uHaze,uAir:U.uAir});mat.side=THREE.DoubleSide;mat.blending=THREE.NoBlending;
 const e=new THREE.Mesh(g,mat);e.frustumCulled=false;e.visible=false;e.name='ns_cut hairs '+name;e.renderOrder=-1;L.g.add(e);all.push(e);yield;
 return{e,put(g0,r,rowA,rowB,unit){e.visible=g0>.01&&!!NOSELAWN.BEAT.value;grow.value.set(g0,r);if(!e.visible)return;let c=0;for(let j=rowA;j<rowB&&256*j<r;j++){const half=1.1*(2.9*unit+256*(j+deep)),K=Math.ceil(half/256);for(let i=0;i<2*K&&c<40;i++){const x=256*(i&1?-(i+1)/2:i/2);if(Math.abs(x+128)-128>half)continue;at.array[2*c]=x;at.array[2*c++ +1]=-256*j;}}g.instanceCount=c;at.needsUpdate=true;}};
 };
 const far=yield*net('far',1,1,4.6,2,1),mid=yield*net('mid',2,1,2.7,1,1),near=yield*net('near',5,2,1.0,1,.5),sm=PLATES.sm;
 return{all,update(unit){const on=unit>11?1-sm(250,410,unit):0,r=Math.min(1150,4.7*unit),close=1-sm(300,330,unit),fine=1-sm(110,170,unit);far.put(on,r,close>0?1:0,4,unit);mid.put(on*close,r,0,1,unit);near.put(on*fine,r,0,1,unit);return[on,r];}};
 },
};
yield;const NOSEOPEN={
 vhead:NOSELAWN.LEVEL,move:'T.y = level(T.y);',
 head:NOSELAWN.SWELL+`uniform highp vec3 uLawn; uniform sampler2D uSeams; uniform float uPale; uniform highp vec4 uGive; uniform highp vec2 uRear;
float gone(float k) { float a = clamp((uGive.y - 0.1 * k) * 2.5, 0.0, 1.0); return uGive.z * 9.0 * a * a * sqrt(a); }
float thick(float o) { return clamp(o / (0.2 * uGive.z), 0.12, 1.0); }`,
 see:'seen',first:`float lip = 9.0, seen = 1.0; if (vT.y < uGive.w) discard;
if (uRear.y > 0.0) { float n = 1.0 + 0.08 * sin(vT.x * 0.0021 + 2.0 * sin(vT.y * 0.0013)) * sin(vT.y * 0.0017 + 1.0);
seen = vT.z < 0.0 ? smoothstep(1.3, 0.8, -vT.z * n / uRear.x) * mix(1.0, smoothstep(13000.0, 10400.0, length(vT.xy) * n), smoothstep(400.0, 1100.0, -vT.z)) : mix(1.0, smoothstep(15400.0, 13400.0, vT.x * n) * smoothstep(-12300.0, -11300.0, vT.y), smoothstep(200.0, 700.0, vT.z));
if (seen < 0.004) discard; }
if (vT.y > 0.2 || vT.z < -3.0) { if (length(vec2(vT.x * 0.3, vT.z)) < uGive.x * (1.0 + 0.12 * sin(vT.x * 0.9) * sin(vT.z * 0.8))) discard; }
else if (uGive.y > 0.0) {
highp float d = max(-vT.y, 0.0), x = vT.x, v = (d / 3.0 + 0.5) / 17.0; highp vec4 A = texture2D(uSeams, vec2(0.1667, v)), B = texture2D(uSeams, vec2(0.5, v)), C = texture2D(uSeams, vec2(0.8333, v)), a = step(A, vec4(x)), b = step(B, vec4(x)), c = step(C, vec4(x));
highp vec4 l = max(max(mix(vec4(-40.0), A, a), mix(vec4(-40.0), B, b)), mix(vec4(-40.0), C, c)), r = min(min(mix(A, vec4(40.0), a), mix(B, vec4(40.0), b)), mix(C, vec4(40.0), c));
highp float x0 = max(max(l.x, l.y), max(l.z, l.w)), x1 = min(min(r.x, r.y), min(r.z, r.w)), n = dot(a + b + c, vec4(1.0)) - 6.0, wide = 0.5 * (x1 - x0), s = (x - x0) / wide - 1.0, own = gone(abs(n)), low = own > 0.0 ? d - own + 0.6 * wide * s * s : 99.0, under = d - 48.5;
if (under > 0.0) { low = gone(6.0) > 48.5 ? d - gone(6.0) : 99.0; if (own > 48.5) low = min(low, under); }
if (low < 0.0) discard;
highp float oL = gone(abs(n - 1.0)), oR = gone(abs(n + 1.0)); float L = length(vec2(x - x0, max(d - oL + 2.4, 0.0))), R = length(vec2(x1 - x, max(d - oR + 2.4, 0.0))); lip = min(0.8 * low / thick(own), under > 0.0 ? 99.0 : min(L / thick(oL), R / thick(oR))) / uGive.z; }`,
 last:`if (uLawn.z > 0.0 && (vT.y > 0.2 || vT.z < -3.0)) { highp vec2 sw = swell(vT.xz); float k = uLawn.z * sw.y * (1.0 - smoothstep(0.16, 0.42, fwidth(sw.x))) * smoothstep(0.0, 14.0, -vT.z), w = 6.2832 * (sw.x - 0.16), feet = uLawn.x * smoothstep(uLawn.y, 0.70 * uLawn.y, -vT.z);
c *= (1.0 + k * (0.05 + 0.26 * cos(w))) * mix(vec3(1.0), vec3(0.50, 0.36, 0.34), feet); N = normalize(N + uTurn * vec3(0.0370, 0.0, 0.0165) * (6.5 * k * (1.0 - feet) * sin(w))); }
if (vT.y > 0.2 || vT.z < -3.0) c = mix(c, max(c, c.r * vec3(1.0, 0.51, 0.37)), 0.9 * uPale * smoothstep(0.08, 0.36, c.r));
if (lip < 0.3) { float q = lip / 0.030; c = mix(c * (1.0 - 0.60 * exp(-(q - 1.3) * (q - 1.3) * 9.0)) * (1.0 - 0.28 * exp(-0.5 * q)), vec3(0.80, 0.40, 0.30) * (1.0 - 0.45 * q * q), 1.0 - smoothstep(0.85, 1.05, q)); }`,
};
SETS.ns_cut=inSlices(function*(K){const g=SETS.ns_cut.bits(K);if(late())yield;let r=g.next();if(late())yield;yield*(function*(){while(!r.done){if(late())yield;r=g.next();}})();if(late())yield;return r.value;});
SETS.ns_cut.prep=()=>NOSECUT.FILE.prep();
SETS.ns_cut.bits=function*(K){
 const near={value:0},set=K.newSet('ns_cut'),pale={value:0},flat=new THREE.Vector2(0,40),lawn=new THREE.Vector3(0,1000,0),give=new THREE.Vector4(0,0,100,-1e6),rear=new THREE.Vector2(350,1),seams=new THREE.DataTexture(Uint16Array.from(SEAMS,e=>THREE.DataUtils.toHalfFloat(e/10)),3,17,THREE.RGBAFormat,THREE.HalfFloatType),L=TRIP.level(set,SETS.ns_cut.world),F=NOSECUT.FILE.F,M=F.meta,last=M.plates.length-1,W=M.plates.slice(0,M.floor).map(p=>p.w),Q=yield*PLATES.bits(K,set,L,F,{name:'ns_cut',ride:{uniforms:{uNigh:near},depth:'if (uNigh > 1.0) c1 = fxClip(P + vV * (T.y > -1.0 ? 0.0 : T.y > -46.0 ? 0.012 : 0.15)); else c1.z -= uNigh * c1.w;'},stacks:[[0,M.floor-1,4],[M.floor,last,1,1,80]],mask:.16,wall:true,lean:4.4,open:Object.assign({uniforms:{uSeams:{value:seams},uGive:{value:give},uPale:pale,uFlat:{value:flat},uLawn:{value:lawn},uRear:{value:rear}}},NOSEOPEN),clear:[0,M.floor],haze:[.105,.036,.030,3.6]}),U=Q.U,sm=PLATES.sm;
 seams.minFilter=seams.magFilter=THREE.LinearFilter;seams.needsUpdate=true;if(set.own)set.own(seams);set.prime=Q.all.map(e=>e.geometry);{const w=Q.wall.material.uniforms;w.uGive={value:new THREE.Vector4(0,0,100,-1e6)};w.uPale={value:0};w.uNigh={value:0};w.uFlat={value:new THREE.Vector2(0,40)};w.uLawn={value:new THREE.Vector3(0,1000,0)};w.uRear={value:new THREE.Vector2(0,0)};for(let i=M.floor;i<=last;i++){Q.all[i].material.uniforms.uFlat=w.uFlat;Q.all[i].material.uniforms.uLawn=w.uLawn;}w.uSee={value:new THREE.Vector4(1e12,1e12,0,0)};Q.wall.material.transparent=true;}
 const hairs=yield*NOSELAWN.make(set,L,F,give,flat,U);set.prime.push(...hairs.all.map(e=>e.geometry));NOSEHEAD.ready=true;
 return Object.assign(set,{all:Q.all,anchors:{origin:[0,0,0]},labels:[],params:{trip_at:0},mood:NOSECUT.MOOD,U,place:(x,y,z,v)=>v.set(x,y,z).applyMatrix4(L.g.matrixWorld),
 update(S){
 if(!L.put(S))return;const unit=L.w*1e6;
 U.uSee.value.set(4e6,1e6,0,1);rear.set(NOSEHEAD.behind(L.lw),unit<2300?0:1);near.value=unit<50?2:unit<1500?0:.0006;
 U.uAir.value=FX.u.uAR.value<.5?1-sm(170,520,unit):0;{const o=1-sm(5.2,5.7,-L.lw);Q.wall.visible=unit<2300&&o>.003&&FX.u.uAR.value<.5;Q.wall.material.uniforms.uSee.value.x=1e12*o;}Q.update(unit,(1-.6*sm(1000,1800,unit))*(.12+.88*sm(110,250,unit)),unit<11.5?1:W.reduce((a,w)=>(w>unit*1.15?w:a))>2.5*unit?3:9);
 give.set(NOSECUT.ours(unit),NOSECUT.open(L.lw),unit,unit<2300?-1e6:1e4*NOSECUT.UNDER);pale.value=1-sm(34,90,unit);flat.set(1-sm(300,640,unit),3+37*sm(60,190,unit));{const[on,r]=hairs.update(unit);lawn.set(on,r,1-sm(500,1300,unit));}if(give.y>=1)for(const e of Q.all.concat(hairs.all))e.visible=false;
 }});
};
SETS.ns_cut.world={unit:1e-6,at:WORLD.SITE,lw:[-1.36,-1.46,-5.7,-5.8]};
SETS.head=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('head');if(late())yield;const f=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS.head.world);if(late())yield;const G=L.g;if(late())yield;f.fog(5,.09).gain(1,1.35,1.05,1);if(late())yield;
 const M=MODELS.meta('head');if(late())yield;const PIC=Object.keys(M.pics);if(late())yield;const v3=a=>new THREE.Vector3(...a);if(late())yield;const v4=a=>new THREE.Vector4(...a);if(late())yield;
 const fine={value:1};if(late())yield;
 const U={uBite:NOSEHEAD.bite,uPale:{value:M.pale.map(v3)},uDark:{value:M.dark.map(v3)},uPicB:{value:PIC.map(k=>v4(M.pics[k]))},uFine:fine};if(late())yield;
 yield*inTurn(PIC,function*(k,i){U['uPic'+i]={value:MODELS.tex('head',k)};U['uPic'+i].value.anisotropy=2;});
 const HEAD=`
#ifdef attribute
attribute vec4 aKind; attribute float aFold;
#endif
varying float vFold; flat varying vec4 vK; varying vec3 vCm;
`;if(late())yield;const FHEAD=`
uniform vec3 uPale[${M.pale.length}], uDark[${M.pale.length}]; uniform vec4 uPicB[3]; uniform sampler2D uPic0, uPic1, uPic2; uniform float uFine; uniform vec2 uBite;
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
vec3 g = vec3(s.gb * RELIEF, 0.0); m.n = normalize(m.n - (g - dot(g, m.n) * m.n)); m.coat *= vK.y * (1.0 / 255.0); m.rough = clamp(m.rough * (1.0 - 0.18 * s.r), 0.08, 1.0);
if (k == PALATE) {
float d = -vCm.y * 1.0e4, near = (1.0 - smoothstep(0.9, 2.1, abs(vCm.x))) * (1.0 - smoothstep(0.22, 0.45, -vCm.y)) * (1.0 - uFine);
vec3 lay = mix(vec3(0.80, 0.47, 0.37), vec3(0.42, 0.12, 0.10), smoothstep(900.0, 1150.0, d));
lay = mix(vec3(0.86, 0.55, 0.42), lay, smoothstep(26.0, 110.0, d)); m.col = mix(m.col, lay * (0.86 + 0.28 * (s.r * 0.5 + 0.5)), near * step(0.0, d));
m.open = mix(m.open, 0.92, near * 0.9); m.sun = mix(m.sun, 0.45, near * 0.9);
} }
`.replace('HAIR',M.hair).replace('PALATE',M.palate);if(late())yield;
 const INTO=' { float fc = max(dot(m.n, V), 0.0); m.open = max(m.open, 0.46 + 0.42 * fc); m.sun = max(m.sun, 0.34 * fc * fc); m.emi += m.col * 0.09; float look = smoothstep(0.30, 0.92, fc); m.coat *= smoothstep(0.32, 0.85, fc); m.rough = mix(max(m.rough, 0.95), m.rough, look); }';if(late())yield;
 const open={value:new THREE.Vector4(0,0,0,0)};if(late())yield;const NOSE=[0,0,0];if(late())yield;
 const skin=(g,o)=>{
 const m=new THREE.Mesh(g,FX.solid(set,Object.assign({geo:g,coat:.34,rough:.42,wrap:.26,head:HEAD,fhead:FHEAD,last:'vK = aKind; vFold = aFold; vCm = position * uBox1 + uBox0;',uniforms:U,gone:open,
 body:BODY.replace('RELIEF','0.42')+INTO,grain:{tile:3,scale:14,bump:.22,col:.06,rough:.14}},o)));
 m.frustumCulled=false;G.add(m);return m;
 };if(late())yield;
 const face=skin(MODELS.geo('head','plate'));if(late())yield;face.material.polygonOffsetFactor=1;if(late())yield;face.material.polygonOffsetUnits=24;if(late())yield;
 const whole=skin(MODELS.geo('head','wall',0));if(late())yield;const light=skin(MODELS.geo('head','wall',1));if(late())yield;const rear=NOSEHEAD.piece=skin(NOSEHEAD.rear(MODELS.geo('head','wall',0)),{part:NOSEHEAD.share,uniforms:Object.assign({},U,{uBite:NOSEHEAD.other})});if(late())yield;rear.visible=false;if(late())yield;rear.renderOrder=2;if(late())yield;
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
 if(!L.put(S))return;NOSEHEAD.turn(L);
 const o=Math.max(0,Math.min(1,S.head_open));
 G.updateMatrix();at.set(NOSE[0],NOSE[1],NOSE[2]).applyMatrix4(G.matrix);
 open.value.set(at.x,at.y,at.z,(4.1*Math.pow(o,.8)+34*Math.max(0,Math.min(1,(-1.2-L.lw)/.3))**2)*L.k);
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
SETS.head.prep=()=>MODELS.prep('head');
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
 const U={uOpened:NOSECUT.OPEN,uFar:NOSECUT.FAR,uW:v1(100),uBeat:v1(1),uCalm:v1(0),uRing:v1(new THREE.Vector4(0,0,0,0)),uCarry:v1(vec(COL.carry)),uShut:v1(vec(COL.shut)),uBeatT:v1(beatT),uCells:v1(tex('cells')),uTeal:v1(0),uGo:v1(0),uReach:v1(1e4),uRim:v1(1e4),uCut:v1(0),uOver:v1(0)};if(late())yield;
 const LAWN=`
uniform highp float uOpened, uFar, uW, uBeat, uCalm, uTeal, uGo, uReach, uCut, uOver; uniform highp vec4 uRing; uniform vec3 uCarry, uShut; uniform sampler2D uBeatT, uCells; const vec3 BEHIND = vec3(-0.25, 0.42, -0.873);

vec2 swell(vec2 p) {
float a = 0.55 * sin(p.x * 0.0231 + 1.7 * sin(p.y * 0.0173) + 0.6) + 0.35 * sin(p.y * 0.031 + 1.3 * sin(p.x * 0.0137 + 2.0)) + 0.14 * sin(p.x * 0.083 + p.y * 0.057);
float g = 0.5 + 0.5 * sin(p.x * 0.019 - uT * 0.31 + 1.4 * sin(p.y * 0.023 + uT * 0.12));
return vec2(uT * 1.15 + dot(p, vec2(0.0370, 0.0165)) + 0.42 * a, uBeat * mix(0.66, 1.0, g) * mix(1.0, 0.10 + 0.42 * smoothstep(3.0, 16.0, length(p)), uCalm));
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
 const HAIR=LAWN+`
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
 if(k==='full'||k==='mid')id.sort((i,j)=>far(i)-far(j));if(late())yield;const A=new Float32Array(4*id.length);if(late())yield;const B=new Uint8Array(4*id.length);if(late())yield;yield*inTurn(id,function*(i,j){for(let c=0;c<4;c++){if(late8())yield;A[4*j+c]=a[4*i+c];B[4*j+c]=b[4*i+c];}});return(ROOT[k]=[A,B]);
 });
 const KEEP={near:.62,stubs:.5,full:1};if(late())yield;
 const front=inSlices(function*(k,far){
 const[a,b]=(yield*roots.bits(k));if(late())yield;if(k==='full')return[a,b];if(late())yield;const n=a.length/4;if(late())yield;const m=far?n:Math.ceil(n*KEEP[k]);if(late())yield;const by=(i,j)=>a[4*j+1]-a[4*i+1];if(late())yield;const id=Array.from({length:n},(e,i)=>i);if(late())yield;const A=new Float32Array(4*n);if(late())yield;const B=new Uint8Array(4*n);if(late())yield;
 yield*inTurn(id.slice(0,m).sort(by).concat(id.slice(m).sort(by)),function*(i,j){for(let c=0;c<4;c++){if(late8())yield;A[4*j+c]=a[4*i+c];B[4*j+c]=b[4*i+c];}});return[A,B];
 });
 const DEEP=4.5;if(late())yield;let RIM=null;if(late())yield;
 const rim=inSlices(function*(k,d){
 const[a,b]=(yield*roots.bits(k));if(late())yield;const n=a.length/4;if(late())yield;const far=i=>Math.hypot(a[4*i],d*a[4*i+1]);if(late())yield;const id=Array.from({length:n},(e,i)=>i).sort((i,j)=>far(i)-far(j));if(late())yield;const A=new Float32Array(4*n);if(late())yield;const B=new Uint8Array(4*n);if(late())yield;RIM=new Float32Array(n);if(late())yield;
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
len *= 1.0 - 0.34 * ft.y * (0.5 + 0.5 * iHair.w);


vec2 lean = mix(1.0, 0.12, uCalm) * (0.16 * vec2(cos(iHair.z * 37.0), 0.7 * sin(iHair.z * 53.0)) + 0.10 * vec2(cos(iHair.w * 41.0), sin(iHair.w * 77.0))) + 0.075 * uCalm * vec2(sin(r0.x * 0.83 + 1.3 * sin(r0.y * 0.71)), sin(r0.y * 0.77 + 1.1 * sin(r0.x * 0.63 + 1.0))); float rd = length(r0); lean += normalize(r0 + vec2(0.0, -0.6)) * 0.24 * uGo * exp2(-rd * 0.45); lean.y -= 0.10 * exp2(z0 * 0.8); lean += (c - r0) * (0.055 * ft.z - 0.02);
vec3 rest = vec3(lean.x * s * (0.35 + 0.65 * s), s * (1.0 - 0.32 * dot(lean, lean) * s), lean.y * s * (0.35 + 0.65 * s)), rt = vec3(lean.x * (0.35 + 1.3 * s), 1.0, lean.y * (0.35 + 1.3 * s));
float v = (s * 16.0 + 0.5) / 17.0; vec3 b = textureLod(uBeatT, vec2(ph, v), 0.0).xyz, b2 = textureLod(uBeatT, vec2(ph, v + 0.03), 0.0).xyz, b1 = textureLod(uBeatT, vec2(ph, v - 0.03), 0.0).xyz;
vec3 q = mix(rest, b + vec3(lean.x, 0.0, lean.y) * 0.45 * s, k), T = mix(rt, (b2 - b1) * 16.0, k);
{ float a0 = 0.95 * r0.x + 1.6 * sin(r0.y * 0.8 + 0.4 * r0.x) + 0.4 * iHair.w, b0 = 4.0 + 0.5 * iHair.w, sw0 = 0.028 * (1.0 - stub) * (0.8 + 0.3 * iHair.w), c0 = 0.5 * r0.y + 0.9 * sin(r0.x * 0.45); vec2 d0 = vec2(cos(c0), sin(c0)); q.xz += d0 * sw0 * (sin(a0 + b0 * s) - sin(a0)); T.xz += d0 * sw0 * b0 * cos(a0 + b0 * s); }
q.z = min(q.z, 0.12 - z0 * 0.10); vec3 P3 = vec3(r0.x, -0.05, r0.y) + q * len;
float show = smoothstep(0.0, 0.10, uLod.x - iHair.x), inner = smoothstep(uLod.w * 1.24, uLod.w, abs(r0.x)) * smoothstep(-6.4, -5.0, z0); show *= mix(1.0, smoothstep(0.0, 0.12, uLod.z * 1.12 - iHair.w), uLod.w > 0.0 ? inner : 0.0);
show *= uDeepT > 0.0 ? smoothstep(uRim, uRim * 0.8, length(iRoot.xy * vec2(1.0, uDeepT))) : smoothstep(uReach, uReach * 0.8, length(iRoot.xy)); show *= 1.0 - smoothstep(0.35, 0.65, ft.y * 1.05 - 0.5 * iHair.w);
vP = (uSI * modelMatrix * vec4(P3, 1.0)).xyz; vec3 E = fxEye() - vP, Tw = mat3(uSI * modelMatrix) * T, sd = cross(E, Tw); sd /= max(length(sd), 1e-6);
float px = fxWide(fxClip(vP)), scale = length((uSI * modelMatrix)[0].xyz), wide = max(uThick * uLod.y * mix(1.0, 0.45, stub) * scale, 0.62 * px) * show * position.z; if (uTuft < 1.5) { float y0 = s * len, own0 = some(iHair.w * 255.0 + iHair.z * 53.0); wide *= (0.86 + 0.26 * own0) * (1.0 - 0.10 * s - mix(0.30, 0.12, stub) * smoothstep(0.80, 1.0, s)) * (1.0 + 0.85 * exp2(-y0 * mix(12.0, 22.0, stub))); }
vP += sd * (wide * position.x * FUZZ); vV = fxEye() - vP; vSide = sd; vN = normalize(cross(Tw, sd)); if (dot(vN, vV) < 0.0) vN = -vN;
{ vec3 e = fxEye() - vP; vBk = fxBack(normalize(mat3(uS) * -e)); vOn = uA * mix(1.0, fxFog(length(e)), uFogK.z); }
vHair = vec4(position.x * FUZZ, min(P3.y / 6.2, 1.2), iHair.w, stub); vFate = ft; vRootZ = vec2(z0, s); on = show > 0.002 ? on : 0.0; }`,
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
m.col = mix(m.col, uShut * 0.50 + 0.05, 0.34 * vFate.z); m.emi += uShut * ((0.04 * vFate.z + 0.34 * vFate.w) * h); }`});if(late())yield;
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
 const ground=put('ground',new THREE.Mesh((yield*lipped.bits((yield*disc.bits(RR,NA)))),(late()?(yield):0,FX.solid(set,{geo:{attributes:{},userData:{}},rough:.62,wrap:.35,col:'#ffffff',coat:.1,side:THREE.DoubleSide,uniforms:Object.assign({uFur:v1(tex('fur')),uFace:v1(tex('face')),uEdge:v1(new THREE.Vector2(2,6)),uHole:v1(0)},U),
 head:LAWN+GOB+'uniform vec2 uEdge; uniform float uHole; uniform sampler2D uFace; varying vec4 vW;',fhead:'uniform sampler2D uFur; uniform highp sampler2DArray uGrain;',
 move:`bool lip = p.y < -0.5; float turn = -1.0 - p.y; vec2 g = p.xz; if (p.y < 0.5) g = g; if (length(g) < 0.46) g = p.y < 0.5 ? vec2(0.46 * uHole, 0.0) : g; g.y = min(g.y, uCut); { float back = uCut - g.y, r = length(g), cn = smoothstep(uEdge.x, uEdge.y, back + 0.0 * r); vec4 c = textureLod(uCells, vec2(g.x, -g.y) / ${meta.P.toFixed(1)}, 0.0); vec2 sw = swell(g); vec3 tp = textureLod(uBeatT, vec2(sw.x, 1.0), 0.0).xyz;
float gb = clamp((c.w - 0.5) * 2.0, 0.0, 1.0), lawn = mix(6.1, 6.6 * tp.y, sw.y) - mix(1.7, 0.55, smoothstep(26.0, 80.0, max(r, uW))) - 0.9 * (1.0 - smoothstep(0.0, 0.5, c.z)) * smoothstep(400.0, 60.0, r); p = vec3(g.x, mix(dome(c, g) * smoothstep(0.0, 1.6, back), mix(lawn, 3.4, gb * smoothstep(300.0, 60.0, r)), cn), g.y); vW = vec4(p, cn); } n = vec3(0.0, 1.0, 0.0);
if (lip) { float x = position.x; vec4 c = textureLod(uFace, vec2(x / ${meta.P.toFixed(1)} + 0.5, 1.6 / ${meta.faceDeep.toFixed(1)}), 0.0); float e = 1.0 - min(c.x * 1.5, 1.0), H = 3.0 * smoothstep(0.70, 0.90, c.w) * sqrt(max(1.0 - e * e, 0.0)), th = min(0.34, 0.026 * uW) * smoothstep(1.1, 2.4, uW), wall = c.x * 2.0, dip = exp2(-wall * wall * 14.0);
float up = H + th * (0.30 + 0.24 * sin(x * 1.7 + 0.8 * sin(x * 0.9)) + 0.10 * sin(x * 4.3 + 1.0) - 0.75 * dip), down = th * (1.10 + 0.30 * sin(x * 2.6 + 1.0 + sin(x * 1.1)) + 0.12 * sin(x * 6.1)); p = vec3(x, up - down * turn, uCut + 0.40 * th * sin(3.1416 * turn)); n = vec3(0.0, cos(3.1416 * turn), 0.35 + sin(3.1416 * turn)); vW = vec4(p.x, dip, turn, -1.0); if (uW > 260.0) p = vec3(0.0, -4.0, uCut); }`,
 body:`
if (length(vW.xz) > uFar) discard;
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
 const faceO={rough:.40,wrap:.55,col:'#ffffff',coat:.8,uniforms:Object.assign({uFace:v1(tex('face')),uTissue:v1(tex('tissue'))},U),head:LAWN+'uniform sampler2D uFace; varying vec3 vC;',fhead:FACE,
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
float side = max(abs(x - 1.0) - 4.5, 0.0) / 7.0, tl = uTeal * exp2(-side * side) * smoothstep(0.0, 0.05, uOpened - 0.1 * step(4.4, abs(x - 1.1)) * (0.5 + (abs(x - 1.1) - 4.4) / 5.0));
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
 put('face',new THREE.Mesh(g1,(late()?(yield):0,FX.solid(set,Object.assign({geo:g1},faceO)))),2);if(late())yield;parts.siteShare=v1(1);if(late())yield;put('site',new THREE.Mesh(g2,(late()?(yield):0,FX.solid(set,Object.assign({geo:g2},faceO,{part:parts.siteShare})))),2);
 }if(late())yield;
 const SLIME=`uniform float uSlime, uFlow; uniform highp sampler2DArray uGrain;
vec3 raft(vec2 p) { vec2 q = p - vec2(uFlow, 0.0); vec3 a = texture(uGrain, vec3(q * vec2(${(3/720).toFixed(7)}, 0.0074), 3.0)).xyz, b = texture(uGrain, vec3(q * vec2(${(9/720).toFixed(7)}, 0.0230) + 0.37, 3.0)).xyz; return vec3((a.xy - 0.5) * 0.50 + (b.xy - 0.5) * 0.62, 0.62 * a.z + 0.38 * b.z); }
float thick(float h) { return 0.42 + 0.58 * smoothstep(0.30, 0.62, h); }
`;if(late())yield;
 U.uFlow=v1(0);if(late())yield;
 const uSlime=v1(1);if(late())yield;const SR=[0];if(late())yield;yield*(function*(){for(let r=1.2;r<3e3;){if(late())yield;SR.push(r);r*=r<200?1.13:1.3;}})();if(late())yield;
 const slimeG=(yield*(function*(){const g=(yield*half.bits(SR,40));if(late())yield;const P=Array.from(g.attributes.position.array);if(late())yield;const N=Array.from(g.attributes.normal.array);if(late())yield;const I=Array.from(g.index.array);if(late())yield;const X=[0];if(late())yield;yield*(function*(){for(let r=.5;r<1500;){if(late())yield;X.push(r);r+=r<60? .9:r*.12;}})();if(late())yield;const xs=[...X.slice(1).reverse().map(x=>-x),...X];if(late())yield;const o=P.length/3;if(late())yield;yield*(function*(){for(const x of xs){if(late())yield;for(const y of[-1,-2]){if(late8())yield;P.push(x,y,0);N.push(0,1,0);}}})();if(late())yield;yield*(function*(){for(let i=0;i+1<xs.length;i++){if(late())yield;const a=o+2*i;I.push(a,a+2,a+1,a+1,a+2,a+3);}})();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(late())yield;g.setIndex(I);if(late())yield;return g;})());if(late())yield;
 const slime=put('slime',new THREE.Mesh(slimeG,(late()?(yield):0,FX.glass(set,{geo:{attributes:{},userData:{}},col:'#ffc49a',rough:.30,cover:.07,edge:.30,shine:.30,uniforms:Object.assign({uSlime},U),head:LAWN+'varying vec4 vW;'+SLIME,
 move:`{ vec2 g = p.xz + vec2(0.0, uCut); bool face = p.y < -0.5; vec3 r = raft(g); float th = thick(r.z); vec2 sw = swell(g); float ty = textureLod(uBeatT, vec2(sw.x, 1.0), 0.0).y, lift = (ty - 0.8) * 1.0 * sw.y; vW = vec4(g.x, face ? (p.y < -1.5 ? 1.0 : 0.0) : -1.0, g.y, th); p = vec3(g.x, 6.25 + lift + (p.y > -1.5 && face ? 0.0 : th * 2.1), g.y); n = face ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0); }`,
 body:`
vec3 rf = raft(vW.xz); float th = thick(rf.z), wide = smoothstep(260.0, 60.0, uW); vec2 sw2 = swell(vW.xz); float wv = 6.2832 * sw2.x; vec4 uMore = uMore; float vOn = vOn * uSlime * smoothstep(900.0, 300.0, length(vW.xz));
if (vW.y < -0.5) {
vec4 g3 = texture(uGrain, vec3((vW.xz - vec2(uFlow, 0.0)) * vec2(${(36/720).toFixed(5)}, 0.071), 3.0)); vec2 sl2 = rf.xy * 1.05 + (g3.xy - 0.5) * 0.20 + vec2(cos(wv), 0.45 * cos(wv)) * 0.12 * sw2.y; m.n = normalize(vec3(sl2.x, 1.0, sl2.y)); uMore.x = 0.03 + 0.10 * th; uMore.z = 0.06;
vec3 H = normalize(V + vec3(-0.06, 0.42, -0.905)); float s = max(dot(m.n, H), 0.0), s2 = max(dot(m.n, normalize(V + uKey)), 0.0), e0 = 1.0 - abs(dot(m.n, V)); m.emi = 0.13 * (vec3(1.0, 0.92, 0.84) * (wide * (0.95 * pow(s, 340.0) + 0.30 * pow(s, 60.0)) + 0.06 * pow(s, 12.0)) + uKeyC * 0.35 * pow(s2, 160.0)) / (e0 * e0 + 0.1); }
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
 U.uW.value=w;U.uBeat.value=S.carpet_beat;U.uCalm.value=1-sm(2.2,8,w);U.uGo.value=1-sm(4,13,w);U.uTeal.value=L.win(-4.79,-4.81);
 {const g=BELT.in(S.trip_at||0,L.lw),d=(1-g)*(1-sm(.5,2.4,w));for(let i=0;i<M0.length;i++)M2[i]=M0[i]+(M1[i]-M0[i])*g+(M3[i]-M0[i])*d;f.fog(4.2,.13+.17*g-.035*d);}
 NOSECUT.OURS=NOSECUT.ours(w);NOSECUT.FAR.value=Math.max(14*w,1.3*NOSECUT.OURS+60);NOSECUT.OPEN.value=NOSECUT.open(L.lw);U.uReach.value=w<24?Math.max(9,14*w):1e4;
 {const k=S.carpet_whole*sm(-4.6,-4.15,L.lw)*(1-sm(-3.4,-3.0,L.lw)),g=ground.geometry;U.uCut.value=2.4*w*k;U.uOver.value=S.carpet_whole*sm(-4.62,-4.2,L.lw)*(1-sm(-3.4,-2.9,L.lw));g.setDrawRange(0,U.uCut.value>.01?g.index.count:g.userData.half);}
 const r=210*S.carpet_ring,a=S.carpet_alarm;R4.set(r,a>0?r+14+(430-r)*a:0,sm(0,.06,a),sm(0,.05,a)*(1-sm(.85,1,a)));
 {const at=S.trip_at||0,no=sm(MARK.slime-1.5,MARK.slime-1.3,at)*(1-sm(MARK.land-.5,MARK.land-.3,at));parts.siteShare.value=Math.max(no,1-L.win(-4.79,-4.81));}
 parts.site.visible=parts.siteShare.value>.003;
 const deep=HOST.bench&&HOST.bench.ab&&HOST.bench.ab('infection.deep',1)===0?0:1-sm(.35,1.1,w),ar=FX.u.uHs.value>.5,dark=ar?1-sm(13,20,w):0,flat=dark>=1;set.fx.uDeep.value=Math.max(deep,dark);
 lod('near',w<48?1.12:0,1,1,0);const A=1.12*(1-sm(28,48,w))*(1-deep),fatA=Math.max(1,w/24);lod('near',w<48?mixn(1.12,.62,deep)*(1-sm(30,48,w)):0,1,1,0);uFat.near.value.y=fatA;lod('full',A,fatA,1,0);
 lod('mid',w>.5?1.12*(1-sm(44,60,w)):0,Math.max(1,w/110),sm(27,46,w),27);lod('far',w>48?0:0,Math.max(1,w/190),sm(80,170,w),112);lod('stubs',mixn(mixn(.56,1.12,sm(3,6,w)),.5,deep)*(1-sm(18,44,w)),Math.max(1,w/14),1,0);
 pall.visible=ar&&deep>=1&&Math.abs((S.trip_at||0)-(MARK.slime+MARK.land)/2)<(MARK.land-MARK.slime)/2;ground.visible=!pall.visible&&NOSECUT.OURS>.02;parts.face.visible=NOSECUT.OURS>.02;
 for(const k in KEEP){const c=w>6?'C':'F',F=parts[k+c];parts[k+(w>6?'F':'C')].visible=false;F.visible=flat&&parts[k].visible;F.geometry.instanceCount=w>6&&k==='stubs'?ROWS:k==='full'?parts[k].geometry.instanceCount:uFat[k].value.x<=KEEP[k]?Math.ceil(N[k]*KEEP[k]):N[k];if(flat)parts[k].visible=false;}
 {const C=parts.midC,on=ar&&w<60;C.visible=on&&parts.mid.visible;if(C.visible){parts.mid.visible=false;const at=S.trip_at||0,far=U.uRim.value=7*w*(at>MARK.out&&at<MARK.again?1-sm(17,27,w):1);
 let a=0,b=RIM.length;while(a<b){const m=(a+b)>>1;if(RIM[m]<far)a=m+1;else b=m;}C.geometry.instanceCount=Math.min(a,Math.ceil(N.mid*Math.min(1,uFat.mid.value.x)));}}
 const e=ground.material.uniforms.uEdge.value;e.x=w<30?mixn(13,2.2,sm(5,30,w)):mixn(2.2,.5,sm(30,120,w));e.y=e.x+(w<30?9:mixn(9,3,sm(30,120,w)));ground.material.uniforms.uHole.value=L.win(-5.7,-5.8);
 {const at=S.trip_at||0;U.uFlow.value=(BELT.at(at)+(Math.abs(t-at)>.5?8*t:0))%720;}
 uSlime.value=S.carpet_slime*(1-S.carpet_whole*sm(-4.62,-4.35,L.lw))*sm(1.1,2.8,w)*(1-sm(30,62,w));slime.visible=uSlime.value>.003;for(const m of things)m.visible=uSlime.value>.003&&w<260&&w>3;if(under/w>2.3)for(const m of G.children)if(m.visible&&m!==parts.face&&m!==parts.site){m.visible=false;HIGH.add(m);}
 },
 anchors:{origin:[0,0,0]},labels:[],cam:{default:[0,0,3.6,0,0,0]}});
});
SETS.carpet.prep=()=>MODELS.prep('carpet');
SETS.carpet.world={unit:1e-6,at:WORLD.SITE,lw:[-2.2,-2.6,-12,-12],near:1e-3};
yield;const MOL=(()=>{
 const files={},geos={},TYPE={u8:Uint8Array,s8:Int8Array,u16:Uint16Array,s16:Int16Array,u32:Uint32Array,f32:Float32Array},ATTR={position:[3,true],aN:[2,true],aCol:[4,true],aBake:[4,true]};
 function open(name){
 if(files[name])return files[name];const f=files[name]={ready:false,error:null},ask=()=>fetch(HOST.pkgUrl('inside','data/'+name+'.bin')).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();});
 ask().catch(ask).then(b=>{const h=new Uint8Array(b,0,2);return h[0]===0x1f&&h[1]===0x8b?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;})
 .then(ab=>{const n=new DataView(ab).getUint32(4,true);f.head=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n)));f.base=Math.ceil((8+n)/4)*4;f.ab=ab;f.ready=true;}).catch(e=>{f.error=new Error(`the molecules of '${name}' could not be read: ${e.message}`);});
 return f;
 }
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
 function cortex(geo,step){
 const r=rnd(911),out=[],go=(x,y,z,a,b,n,deep,id)=>{
 for(let k=0;k<n;k++){a+=(r()-.5)*.08;b+=(r()-.5)*.06+(y>-20?-.05:y<-58? .05:0);const e=[x+step*Math.cos(a)*Math.cos(b),y+step*Math.sin(b),z+step*Math.sin(a)*Math.cos(b)];if(e[2]>-7||e[1]>-11||e[2]<-420)break;const s=205-30*r();out.push(piece(geo(z),[x,y,z],e,[s,s,s*.94,255*((id*.37)%1)]));if(deep<2&&k&&r()<.3)go(x,y,z,a+(r()<.5?1.22:-1.22),b+(r()-.5)*.3,2+Math.floor(3*r()),deep+1,id+.5+k);[x,y,z]=e;}};
 for(let i=0;i<10;i++)go((r()-.5)*620,-14-34*r(),-10-300*Math.pow(r(),1.3),6.28*r(),(r()-.5)*.2,4+Math.floor(6*r()),0,i);return out;
 }
 function slime(geo,step){
 const r=rnd(77),out=[];for(let i=0;i<9;i++){
 let z=-120-560*Math.pow((i+r())/9,1.1),x=-(330-.55*z),y=50+(270-.25*z)*r(),a=(r()-.5)*.8,b=(r()-.5)*.8,da=0,db=0;const wide=330-.55*z;
 for(let k=0;k<60&&x<wide;k++){da=.72*da+(r()-.5)*.62-.10*a;db=.72*db+(r()-.5)*.62-.09*b+(y<40? .16:y>430?-.16:0);a+=da;b+=db;const e=[x+step*Math.cos(a)*Math.cos(b),y+step*Math.sin(b),z+step*Math.sin(a)*Math.cos(b)],m=[(x+e[0])/2,(y+e[1])/2-80,(z+e[2])/2+20];if(Math.hypot(...m)>112&&e[1]>14&&e[2]<-30){const s=(236+19*r())*(1+Math.max(-600,z)/1500);out.push(piece(geo(z),[x,y,z],e,[s,s,s,255*((i*.37)%1)]));}[x,y,z]=e;}
 }return out;
 }
 return{cortex,slime};
})();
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
 for(let i=0;i<n;i++){const j=v0+i;for(let k=0;k<3;k++)P[3*j+k]=lo[k]+sz[k]*p[3*i+k]/65535;N[2*j]=a.aN.array[2*i];N[2*j+1]=a.aN.array[2*i+1];for(let k=0;k<4;k++){C[4*j+k]=a.aCol.array[4*i+k];B[4*j+k]=a.aBake.array[4*i+k];A[4*j+k]=c.at[k];Qa[4*j+k]=Math.round(32767*c.q[k]);T[4*j+k]=c.tint[k];O[4*j+k]=to[k];}}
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
 ropes.length=0;if(late())yield;ropes.push(...FLU.cortex(z=>MODELS.geo('virus','actin',z>-50?0:1),36),...FLU.slime(z=>MOL.geo('mol_flu','mucin',z>-160?0:1),35));if(late())yield;const rope=merged(ropes);if(late())yield;yield*(function*(){for(const _ of rope.run()){if(late())yield;}})();if(late())yield;const actin=add(rope.g,solid(rope.g,5,{rough:.75}));if(late())yield;
 const TS=M.tiles;if(late())yield;const NC=3600;if(late())yield;const KINDS=[0,1,2,3,4,5,6,7,8,9,10,11,15];if(late())yield;const rc=rnd(717);if(late())yield;const cr=[];if(late())yield;const TEAL=['#3f7f80','#4a8c86','#35707a','#5a968a','#3a6f86','#6a9a86'].map(sq);if(late())yield;
 yield*(function*(){for(let i=0;i<NC;i++){if(late())yield;const big=i<70,k=big?Math.floor(rc()*2):KINDS[2+Math.floor(Math.pow(rc(),.8)*11)],s=TS[k],z=-s-4-(big?150:185)*Math.pow(rc(),big? .8:1.15),y=-7-s-(big?320:340)*Math.pow(rc(),.85),x=(rc()-.5)*(700-z*.8),c=TEAL[Math.floor(rc()*6)],q=.72+.28*rc();cr.push([x,y,z,s,c[0]*q*(big?1.12:1),c[1]*q,c[2]*q,k,rc()]);}})();if(late())yield;
 yield*(function*(){for(let i=0;i<4000;i++){if(late())yield;const big=i<110,k=big?Math.floor(rc()*2):KINDS[2+Math.floor(Math.pow(rc(),.8)*11)],s=TS[k],side=rc()<.74,z=-s-4-150*rc(),x=side?(rc()<.5?-1:1)*(285+385*Math.pow(rc(),1.15)):(rc()-.5)*700,y=side?-7-s-520*Math.pow(rc(),.8):-340-220*rc(),c=TEAL[Math.floor(rc()*6)],q=.72+.28*rc();cr.push([x,y,z,s,c[0]*q,c[1]*q,c[2]*q,k,rc()]);}})();if(late())yield;
 yield*(function*(){for(let i=0;i<70;i++){if(late())yield;const k=[12,13,14,12][Math.floor(rc()*4)],z=60-420*rc(),y=50+230*rc(),x=(rc()-.5)*(560-z*.6),q=.8+.2*rc();cr.push([x,y,z,TS[k],176*q,150*q,158*q,k,rc()]);}})();if(late())yield;
 {const few=cr.filter((c,i)=>c[1]>0||(i%160===0&&c[1]<-26));if(late())yield;cr.length=0;if(late())yield;cr.push(...few);}if(late())yield;cr.sort((a,b)=>b[2]-a[2]);if(late())yield;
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
 const rods=[0,2].map(l=>{const m=merged(threadsOf(l));for(const _ of m.run()){}return add(m.g,solid(m.g,6,{rough:.6}));});if(late())yield;
 const B=U.uB.value;if(late())yield;const F_=U.uF.value;if(late())yield;const G_=U.uG.value;if(late())yield;const st=skinGeo.userData.start;if(late())yield;
 const AN={hook:[0,0,0],scissors:[0,0,0],sugar:[0,0,0]};if(late())yield;const pick=(kind,x,y,z)=>{let b=0,d0=-9;for(let i=0;i<NS;i++)if(SP[10*i+7]===kind){ax.set(DIR[3*i],DIR[3*i+1],DIR[3*i+2]).applyQuaternion(Q);const d=ax.x*x+ax.y*y+ax.z*z;if(d>d0){d0=d;b=i;}}return b;};if(late())yield;pose(.36,0,0);if(late())yield;const HK=pick(0,-.72,.1,.68);if(late())yield;const SC=pick(1,.45,.25,.85);if(late())yield;near(-.2,0);if(late())yield;const SN=pick(1,.60,-.36,.71);if(late())yield;
 const sign=(o,x,y,z,on)=>{ax.set(x,y,z);if(on)ax.applyQuaternion(Q).add(v.position);ax.applyQuaternion(G.quaternion).multiplyScalar(L.k).add(G.position);o[0]=ax.x;o[1]=ax.y;o[2]=ax.z;};if(late())yield;const named=S=>{const at=S.trip_at||0;return S.virus_anti||at>MARK.gulp?0:sm(MARK.sugar+.49,MARK.sugar+1.29,at)*(1-sm(MARK.sugar+8.29,MARK.sugar+9.29,at));};if(late())yield;
 const MOODS=[{top:'#04060e',low:'#020308',pool:'#141d33',size:.8,up:.05},{top:'#33203a',low:'#1a5054',pool:'#5c3a58',size:.55,up:.42}];if(late())yield;let was=false;if(late())yield;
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
 U.uSize.value.x*=near_;U.uSize.value.z=near_*mine*(1-sm(-6.45,-6.15,pull));
 U.uSk.value.w=mix(6000,450,sm(-6.45,-6.25,pull));U.uGo.value.set(u,anti,at,sm(0,.8,S.virus_out));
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
 {const a=10*HK,b=10*SC;sign(AN.hook,SP[a]*1.29,SP[a+1]*1.29,SP[a+2]*1.29,true);if(out)sign(AN.scissors,DIR[3*SN]*62,DIR[3*SN+1]*62,DIR[3*SN+2]*62,true);else sign(AN.scissors,SP[b]*1.32,SP[b+1]*1.32,SP[b+2]*1.32,true);sign(AN.sugar,88,24,-6,false);}
 ig[0].e.visible=anti>.001;ig[1].e.visible=anti>.001;strand.visible=out;{const h=FX.u.uHs.value>.5;rods[0].visible=out&&!h;rods[1].visible=out&&h;}for(const e of budS)e.visible=out;basket.visible=!out&&u>.43&&!gone;if(gone&&!out){F_[0].y=1;F_[0].x=1e5;}skinGeo.setDrawRange(st[0],(out?st[4]:st[3])-st[0]);crowd.visible=actin.visible=U.uSize.value.z>0;if(out)actin.visible=false;skin.visible=up<14;{const all=stand.length,most=(out?200:at>MARK.again?390:all)*(FX.u.uHs.value>.5? .66*(1-.35*sm(.45,1.2,up)):1),k=1-sm(-6.78,-6.3,pull);lawn.g.setDrawRange(0,lawnN[Math.min(all,Math.round(most*k+(1-k)*Math.min(most,70)))]);}
 U.uSize.value.w=out?0:92*sm(0,1.3,B[0].z)*(gone?1-sm(HAND+.3,HAND+3.8,at):1);grass.visible=U.uSize.value.x>0;
 },anchors:{origin:[0,0,0],hook:()=>AN.hook,scissors:()=>AN.scissors,sugar:()=>AN.sugar},
 labels:[{text:()=>[T('lbl.virus.hook'),T('lbl.virus.hook.of')],at:'hook',alpha:named},{text:()=>[T('lbl.virus.scissors'),T('lbl.virus.scissors.of')],at:'scissors',alpha:S=>named(S)||sm(SNIP-2.1,SNIP-1.5,S.trip_at||0)*(1-sm(SNIP+.7,SNIP+1.3,S.trip_at||0))},{text:()=>[T('lbl.virus.sugar'),T('lbl.virus.sugar.of')],at:'sugar',alpha:named,minor:true}],cam:{default:[0,0,3.6,0,0,0]}});
});
SETS.virus.prep=ms=>MOL.prep('mol_flu')&&MODELS.prep('virus',ms);
SETS.virus.world={unit:1e-9,at:WORLD.SITE,first:{at:WORLD.CHI,to:MARK.seed},lw:[-5.72,-5.95,-12,-12],near:6e-7,far:3.2};
yield;const CELL=(()=>{
 const c01=x=>(x<0?0:x>1?1:x),sm=(a,b,x)=>{x=c01((x-a)/(b-a));return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t;
 const even=u=>(u<=0?0:u>=1?1:.5-Math.sin(Math.asin(1-2*u)/3));
 const rnd=s=>()=>{s=Math.imul(s,48271)%2147483647;return(s&0xffffff)/16777216;};
 function curve(P,n){
 const X=[],S=[0];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],t=(p,q)=>Math.max(1e-4,Math.sqrt(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]))),h1=t(b,c),h0=i?t(a,b):h1,h2=i+2<P.length?t(c,d):h1;for(let k=i?1:0;k<=n;k++){const x=k/n,x2=x*x,x3=x2*x;X.push([0,1,2].map(j=>{const m1=i?((b[j]-a[j])/h0-(c[j]-a[j])/(h0+h1)+(c[j]-b[j])/h1)*h1:c[j]-b[j],m2=i+2<P.length?((c[j]-b[j])/h1-(d[j]-b[j])/(h1+h2)+(d[j]-c[j])/h2)*h1:c[j]-b[j];return(2*x3-3*x2+1)*b[j]+(x3-2*x2+x)*m1+(3*x2-2*x3)*c[j]+(x3-x2)*m2;}));}}
 for(let i=1;i<X.length;i++)S.push(S[i-1]+Math.hypot(X[i][0]-X[i-1][0],X[i][1]-X[i-1][1],X[i][2]-X[i-1][2]));const N=X.length;
 return{X,S,all:S[N-1],at(s,o){let a=0,b=N-1;while(b-a>1){const m=(a+b)>>1;if(S[m]<=s)a=m;else b=m;}const d=S[b]-S[a],w=c01((s-S[a])/d),A=X[a],B=X[b],A0=X[Math.max(0,a-1)],B1=X[Math.min(N-1,b+1)];let l=0;for(let k=0;k<3;k++){o[k]=A[k]+(B[k]-A[k])*w;o[3+k]=(B[k]-A0[k])*(1-w)+(B1[k]-A[k])*w;l+=o[3+k]*o[3+k];}l=Math.sqrt(l);for(let k=3;k<6;k++)o[k]/=l;return o;}};
 }
 const RAIL=[[-.40,-.030,-.012],[-.08,-.176,-.012],[.22,-.40,-.012],[.55,-.90,-.012],[.86,-1.8,-.012],[1.0,-3.2,-.012],[.93,-5.0,-.012],[.80,-6.8,-.012],[.80,-8.2,-.012],[.875,-9.0,-.012],[1.15,-10.2,-.05],[2.0,-11.8,-.45],[3.6,-14.0,-1.3],[5.0,-17,-1.9]];
 const rail=curve(RAIL,40),near=(x,y)=>{let b=0,d=1e9;rail.X.forEach((p,i)=>{const e=Math.hypot(p[0]-x,p[1]-y);if(e<d){d=e;b=i;}});return rail.S[b];},S0=near(-.08,-.176),S1=near(.875,-9.0);
 const LONG=15.5,NT=775,way=new Float64Array(NT+1),legs=new Float64Array(NT+1),SLOW=.017;{
 const walk=t=>sm(.3,1.3,t)*(1-sm(14.2,15.4,t)),run=t=>sm(6.0,8.7,t)*(1-sm(11.8,15,t));let a=0,b=0;for(let i=1;i<=NT;i++){const t=(i-.5)/NT*LONG;a+=walk(t);b+=run(t);}const h=LONG/NT,V=(S1-S0-SLOW*a*h)/(b*h);
 for(let i=1;i<=NT;i++){const t=(i-.5)/NT*LONG,v=SLOW*walk(t)+V*run(t);way[i]=way[i-1]+v*h;legs[i]=legs[i-1]+1000*Math.min(v,SLOW+.055*run(t))*h;}
 }
 const read=(A,u)=>{const x=c01(u)*NT,i=Math.min(NT-1,Math.floor(x));return A[i]+(A[i+1]-A[i])*(x-i);};
 const SITE=8.2,steps=[[],[]];{
 const r=rnd(4243),at=[0,2*SITE];let last=0,mean=SITE,q=0;const end=legs[NT]+200;
 while(mean<end){const rear=at[0]<at[1]?0:1;let k=r()<.82?rear:1-rear;const gap=at[1-k]-at[k];let to=at[k]+SITE*(k===rear?Math.max(1,Math.round(gap/SITE)+(r()<.55?1:r()<.6?2:0)):1);if(to-at[1-k]>3.1*SITE){k=1-k;to=at[1-k]+SITE;}const m1=mean+(to-at[k])/2;steps[k].push([mean-SITE+.14*(m1-mean),mean-SITE+.86*(m1-mean),at[k],to,r()-.5,r()]);at[k]=to;mean=m1;last=k;q=m1;}
 }
 function foot(k,q,o){const L=steps[k];let a=0,b=L.length;while(a<b){const m=(a+b)>>1;if(L[m][0]<=q)a=m+1;else b=m;}const e=L[Math.max(0,a-1)];const x=a?c01((q-e[0])/(e[1]-e[0])):0,w=x*x*(3-2*x),lift=Math.sin(Math.PI*x);o[0]=e[2]+(e[3]-e[2])*w-q-(k?2*SITE:0);o[1]=lift*(4.5+2.5*e[5]);o[2]=lift*(e[4]*7);return o;}
 const GATE=[1.5,-13.2,-2.6],GN=[.082,.817,.571],gate=d=>GATE.map((x,k)=>x+GN[k]*d),GO=curve([[1.038,-9.119,0],[1.105,-9.36,-.03],[1.40,-10.3,-.42],gate(1.75),gate(.95),gate(.30)],40),file=(k,w)=>mix(.021*(7-k),GO.all-.085*k,w*w*(1.6-.6*w));
 const FUSE=`
uniform vec4 uV, uW, uL, uCt; uniform vec4 uVQ; uniform vec4 uAc;



vec4 fuV(float th) { float s = sin(th), c = cos(th), r = uV.z * s, b = th < 1.5708 ? uV.w * exp(-r * r / (2.0 * uW.z * uW.z)) : 0.0; vec2 n = normalize(vec2(uV.z * c, uV.y * s + b * r * uV.z * c / (uW.z * uW.z)) + vec2(1e-5, 0.0)); return vec4(uV.x + uV.y * c + b, r, n); }
vec4 fuW(float th) { float s = sin(th), c = cos(th), r = uW.x * s, b = th < 1.5708 ? uW.y * exp(-r * r / (2.0 * uW.z * uW.z)) : 0.0; vec2 n = normalize(vec2(uW.x * c, uW.x * s - b * r * uW.x * c / (uW.z * uW.z)) + vec2(1e-5, 0.0)); return vec4(uW.x * c - b, r, n); }
float fuV0() { return uL.w > 0.5 ? asin(clamp(uL.x / uV.z, 0.0, 1.0)) : 0.0; }
float fuW0() { return uL.w > 0.5 ? asin(clamp(uL.x / uW.x, 0.0, 1.0)) : 0.0; }

float fuGive(float th) { float t0 = fuV0(); if (t0 < 1e-3) return th; float c0 = cos(t0); return acos(clamp(c0 - (1.0 - cos(th)) * (1.0 + c0) * 0.5, -1.0, 1.0)); }
`;
 return{c01,sm,mix,even,rnd,curve,rail,S0,S1,LONG,way,legs,read,foot,steps,SITE,FUSE,GO,file};
})();
yield;let V_CORE=false;
SETS.cell=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('cell');if(late())yield;const f=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS.cell.world);if(late())yield;const G=L.g;if(late())yield;const{c01,sm,mix,even,rnd,curve,rail,S0,S1,LONG,way,legs,read,foot,FUSE,GO,file}=CELL;if(late())yield;
 f.fog(4.6,.14);if(late())yield;f.gain(1.30,1.18,.5,1.12);if(late())yield;
 const u1=v=>({value:v});if(late())yield;const V3=(a=0,b=0,c=0)=>new THREE.Vector3(a,b,c);if(late())yield;const V4=(a=0,b=0,c=0,d=0)=>new THREE.Vector4(a,b,c,d);if(late())yield;const Qn=()=>new THREE.Quaternion();if(late())yield;const sq=c=>FX.lin(c).map(x=>Math.round(255*Math.sqrt(Math.min(1,x))));if(late())yield;const add=(g,m,to=G,order=0)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=order;to.add(e);return e;};if(late())yield;
 const MW=MODELS.meta('cell').walker;if(late())yield;const U={uV:u1(V4(0,49,45.7,0)),uW:u1(V4(65.5,0,20,0)),uL:u1(V4(0,2.6,60,0)),uCt:u1(V4(80,0,0,0)),uVQ:u1(V4(0,0,0,1)),uAc:u1(V4(0,0,0,0)),uVC:u1(V4(0,0,0,.1)),
 uFoc:u1(V4(0,0,0,1)),uFoot:{value:[V3(),V3()]},uRing:{value:[V4(),V4()]},uMs:u1(V4()),uRp:{value:Array.from({length:8},()=>V4(0,0,0,.001))},uRq:{value:Array.from({length:8},()=>V4(0,0,0,1))}};if(late())yield;
 const DEEP=`
uniform vec4 uFoc, uVC;
float cDeep(vec3 P) { float y = uFoc.y + P.y * uFoc.w; return mix(1.0, 0.74, smoothstep(0.0, -12.0, y)); }
vec2 cShade(vec3 P, vec3 n) { vec3 d = uVC.xyz - P; float l = max(length(d), 1e-4), t = dot(d, uKey), s = length(d - uKey * t); float sun = t > 0.0 ? 0.25 + 0.75 * smoothstep(0.55 * uVC.w, 1.15 * uVC.w, s) : 1.0, q = min(uVC.w / l, 1.0); return vec2(sun, 1.0 - 0.72 * q * q * clamp(0.35 + 0.65 * dot(n, d / l), 0.0, 1.0)); }
`;if(late())yield;
 const HEAD=`
#ifdef attribute
attribute vec4 iTo, aM1; attribute vec3 aP1, aP2, aP3; attribute vec4 aM3; uniform float uKind, uHero; uniform vec3 uFoot[2]; uniform vec4 uRing[2], uMs, uRp[8], uRq[8];
${FUSE}${DEEP}
vec3 cTrem(float s) { return vec3(sin(uT * 1.9 + s * 41.0) + 0.6 * sin(uT * 3.1 + s * 77.0), sin(uT * 2.3 + s * 63.0) + 0.6 * sin(uT * 3.7 + s * 19.0), sin(uT * 2.1 + s * 97.0) + 0.6 * sin(uT * 2.9 + s * 53.0)); }

vec2 cLean(vec2 n) { return normalize(vec2(n.x + 0.9 * uW.w, n.y)); }
vec4 cMul(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
vec4 cFrom(vec3 a, vec3 b) { return normalize(vec4(cross(a, b), 1.0 + dot(a, b) + 1e-5)); }

vec3 cStep(float ph) { ph = fract(ph); float w = smoothstep(0.62, 0.98, ph); return vec3(mix(15.0 - 30.0 * ph / 0.8, 15.0, w), 6.0 * sin(3.1416 * clamp((ph - 0.62) / 0.36, 0.0, 1.0)), 0.0); }
#endif
varying float vAc; varying vec4 vLoc; varying vec3 vLn;
`;if(late())yield;
 const MOVE=`
float aSun = 1.0, aSky = 1.0; vAc = 0.0; vLoc = vec4(p, uKind > 3.5 && uKind < 4.5 ? 1.0 : uKind > 0.5 && uKind < 3.5 && (uKind > 2.5 || uKind < 1.5) ? 2.0 : 0.0); vLn = n;
if (uKind < 1.5) {
if (uKind > 0.5) { bool rod = aM3.z < 0.0; float x = uMs.x - iTo.x, y = uMs.x - iTo.y, a1 = rod ? smoothstep(1.15, 1.6, x) : smoothstep(0.0, 1.0, x), a2 = smoothstep(0.0, 1.1, y), a3 = smoothstep(0.8, 1.9, y), late = smoothstep(4.4, 5.4, uMs.x); { vec3 fo = fxTurn(uVQ, iPos.xyz); if (fo.x > 0.0) { float r = length(fo.yz), th = asin(min(r / uV.z, 0.99)); vec4 a = fuV(th), w = fuW(asin(min(r / uW.x, 0.99))); float room = (w.x - a.x) * mix(1.0, a.z, 0.6); a2 = max(a2, late * smoothstep(17.0, 10.0, room)); a3 = max(a3, late * smoothstep(12.0, 7.0, room)); a1 = max(a1, late * smoothstep(21.0, 16.5, room)); x = max(x, 0.4 * late * smoothstep(21.0, 16.5, room)); } } { float z = max(x - (rod ? 1.5 : 0.9), 0.0); if (iTo.z > 0.5) { vec3 fo = fxTurn(uVQ, iPos.xyz); fo.yz *= 1.0 - 0.25 * uW.w; float th = asin(min(length(fo.yz) / uV.z, 0.99)); vec4 a = fuV(th); vec2 u = cLean(a.zw), F = a.xy + 1.6 * u; float d = 18.0; for (int k = 0; k < 3; k++) d = (fuW(asin(clamp((F.y + u.y * d) / uW.x, 0.0, 0.99))).x - 1.2 - F.x) / u.x; float out_ = smoothstep(1.25, 1.6, x), end = smoothstep(6.6, 7.7, uMs.x); a2 = max(out_ * clamp((18.1 - d) / 4.5, 0.0, 1.0), end); a3 = max(out_ * clamp((13.6 - d) / 8.9, 0.0, 1.0), end); }
a1 *= 1.0 + 0.07 * exp(-3.5 * z) * sin(11.0 * z); }
vec3 p1 = aP1 * 0.001, p2 = aP2 * 0.001, p3 = aP3 * 0.001; if (x > 0.0) { p = mix(mix(mix(p, p1, a1), p2, a2), p3, a3); if (iTo.z > 0.5 && !rod) p += vec3(iTo.w * 4.5, 0.0, 2.0) * a2; n = normalize(mix(mix(mix(n, fxOct(aM1.xy), min(a1, 1.0)), fxOct(aM1.zw), a2), fxOct(aM3.xy), a3) + vec3(0.0, 1e-4, 0.0)); if (rod) { float k = aM3.w * a3 * smoothstep(6.95, 7.75, uMs.x); float w = 3.14159 * k, cw = cos(w), sw = sin(w); p.xy = vec2(cw * p.x - sw * (p.y - 4.4), 4.4 - 1.3 * k * k + sw * p.x + cw * (p.y - 4.4)); n.xy = vec2(cw * n.x - sw * n.y, sw * n.x + cw * n.y); }
vBake.x = mix(vBake.x, max(vBake.x, 0.72), min(a1, 1.0)); vBake.y = 1.0; } }
float h = clamp(p.y / 13.6, 0.0, 1.0), seed = tint.a; aSky = mix(0.16, 1.0, smoothstep(0.10, 0.86, h)); aSun = mix(0.05, 1.0, smoothstep(0.34, 0.90, h)); { float free_ = uCt.y; aSky = mix(aSky, max(aSky, 0.55), free_); aSun = mix(aSun, max(aSun, 0.5), free_); }
p.xz += p.y * 0.012 * cTrem(seed).xz * min(h, 1.0); vec3 fo = fxTurn(uVQ, iPos.xyz); vec4 qq = cMul(uVQ, iQuat); float size = iPos.w; bool one = uKind > 0.5 && iTo.z > 0.5; if (one) fo.yz *= 1.0 - 0.25 * uW.w;
if (uCt.z > 0.01 || uL.w > 0.5) { vec3 f0 = fo + vec3(uV.x, 0.0, 0.0); vec4 q0 = qq; float r = length(fo.yz), th = atan(r / uV.z, fo.x / uV.y); vec2 di = r > 1e-3 ? fo.yz / r : vec2(1.0, 0.0); vec4 a = fuV(min(fuGive(th) + 0.10 * smoothstep(6.55, 7.4, uMs.x) * exp(-2.5 * (th - fuV0())), 3.14159)), nn = vec4(normalize(vec2(uV.z * cos(th), uV.y * sin(th))), 0.0, 0.0); vec2 le = one ? cLean(a.zw) : a.zw; vec3 n0 = vec3(nn.x, di * nn.y), n1 = vec3(le.x, di * le.y); float k = uL.w > 0.5 ? 1.0 : smoothstep(0.05, 0.95, uCt.z); fo = mix(f0, vec3(a.x, di * a.y) + n1 * 1.6, k); qq = normalize(mix(q0, cMul(cFrom(n0, n1), qq), k)); } else fo.x += uV.x;
if (!one) size *= 1.0 - smoothstep(uCt.x - 1.0, uCt.x + 5.0, fo.z); p = fo + fxTurn(qq, p * size); n = fxTurn(qq, n); at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0); vAc = 1.0; if (size < 0.02) on = 0.0; { float back = uCt.y * smoothstep(-5.0, -26.0, p.z); aSky *= 1.0 - (0.50 + 0.22 * uMs.y) * back; aSun *= 1.0 - (0.62 + 0.2 * uMs.y) * back; vAc = 1.0 + back; }
}
else if (uKind < 2.5) {
int k = int(iTo.z + 0.5); float wr = iTo.x / 255.0, wf = iTo.y / 255.0, ph = uT * (0.9 + 0.25 * fract(iTint.a * 7.3)) + iTint.a * 13.0; vec3 fo, ro; float ra; if (uHero > 0.5) { fo = uFoot[k]; ro = uRing[k].xyz; ra = uRing[k].w; } else { fo = cStep(ph + 0.5 * float(k)); ro = vec3(0.55 * fo.x, 1.2 * sin(ph * 6.283 + float(k) * 3.0), 0.0); ra = 0.012 * fo.x; }
vec3 c = k == 0 ? vec3(${MW.e.ring}) : vec3(${MW.f.ring}), e = p - c; float a = ra * wr, ca = cos(a), sa = sin(a); e = vec3(ca * e.x - sa * e.y, sa * e.x + ca * e.y, e.z); n = vec3(ca * n.x - sa * n.y, sa * n.x + ca * n.y, n.z); p = c + e + ro * wr + fo * wf; if (wr + wf < 0.01) p += 0.35 * cTrem(floor(p.x * 0.08) * 0.13 + iTint.a);
}
else if (uKind < 3.5) { int k = int(iTo.x + 0.5); vec4 a = uRp[k], b = uRq[k]; p = a.xyz + fxTurn(b, p * a.w); n = fxTurn(b, n); vAc = iTo.y; if (a.w < 1e-6) on = 0.0; float f = 1.0;
for (int j = 0; j < 8; j++) if (j != k && uRp[j].w > 1e-6) { vec3 ax = fxTurn(uRq[j], vec3(0.0, 1.0, 0.0)), e = uRp[j].xyz - p; e += ax * clamp(-dot(e, ax), -32.0, 32.0); float d = length(e); f *= 1.0 - 0.62 * smoothstep(15.0, 5.0, d) * smoothstep(-0.4, 0.6, dot(n, e) / max(d, 1e-3)); }
float own = 0.80 + 0.26 * fract(float(k) * 0.618 + 0.3); aSky = 0.95 * own * f * mix(0.17, 1.0, uMs.w); aSun = own * mix(0.35, 1.0, f) * mix(0.08, 1.0, uMs.w); }
else if (uKind > 4.5) { p.y += 0.0; vAc = 0.4; }
`;if(late())yield;
 const LAST=`
{ vBake.x *= aSky; vBake.y *= aSun; float dl = cDeep(vP);
if (uKind < 1.5) { vec3 o = (vP - uVC.xyz) / max(length(vP - uVC.xyz), 1e-5); float d = dot(o, uKey); vBake.y *= mix(smoothstep(-0.30, 0.34, d + 0.12), 1.0, 0.45 * uCt.y); vBake.x *= 0.62 + 0.38 * smoothstep(-0.9, 0.6, d); }
else if (uKind > 1.5 && uKind < 2.5) { vec2 s = cShade(vP, vN); vBake.y *= s.x; vBake.x *= s.y; }
vBake.xy *= dl; }
`;if(late())yield;
 const BODY=`{ float a = vAc * uAcid.x; m.col *= mix(vec3(1.0), vec3(1.06, 1.02, 0.74), a); m.emi *= mix(0.2, 1.0, uAcid.z); m.emi += m.col * vec3(0.10, 0.10, 0.02) * a * (1.0 - 0.75 * uAcid.y); if (vLoc.w > 0.5 && vLoc.w < 1.5) { m.open *= 1.0 - 0.6 * uAcid.y; m.sun *= 1.0 - 0.6 * uAcid.y; } }
if (vLoc.w > 1.5) { vec3 an = abs(vLn); vec2 c = an.z > max(an.x, an.y) ? vLoc.xy : an.y > an.x ? vLoc.xz : vLoc.yz; vec4 g1 = texture(uGrain, vec3(c * 0.075, 5.0)); m.col *= 1.0 + 0.55 * (g1.b - 0.5); m.n = normalize(m.n + vec3(g1.rg - 0.5, 0.0) * 0.85); }
else if (vLoc.w > 0.5) { vec3 an = abs(vLn); vec2 c = an.z > max(an.x, an.y) ? vLoc.xy : an.y > an.x ? vLoc.xz : vLoc.yz; vec4 g1 = texture(uGrain, vec3(c * 0.0052, 4.0)), g2 = texture(uGrain, vec3(c.yx * 0.0014 + 0.3, 4.0)); m.col *= 1.0 + 0.40 * (g1.b - 0.5) + 0.34 * (g2.b - 0.5); m.n = normalize(m.n + vec3(g1.rg - 0.5, 0.0) * 0.42 + vec3(g2.rg - 0.5, 0.0) * 0.16); m.emi += m.col * 0.05; }`;if(late())yield;
 const UA={uAcid:u1(V4())};if(late())yield;
 const PLAIN=[];if(late())yield;const plain=(e,make)=>{const m=make({near:0,flat:true}),t=add(e.geometry,m,G);t.visible=false;PLAIN.push([e,e.material,m]);return e;};if(late())yield;let isPlain=false;if(late())yield;
 const solid=(geo,kind,o={})=>FX.solid(set,Object.assign({geo,rough:.62,wrap:.42,near:1.06,head:HEAD,fhead:'uniform vec4 uAcid; uniform highp sampler2DArray uGrain;',move:MOVE,last:LAST,body:BODY,uniforms:Object.assign({},U,UA,{uKind:u1(kind),uHero:u1(o.hero||0)})},o));if(late())yield;
 const copies=inSlices(function*(geo,n,kind,o={}){const g=FX.inst(geo,n);if(late())yield;const e=add(g,solid(g,kind,o),o.to||G,o.order||0);if(late())yield;if(kind===4)plain(e,q=>solid(g,kind,Object.assign({},o,q)));if(late())yield;for(const k of['iPos','iQuat','iTint']){if(late())yield;g.attributes[k].setUsage(THREE.DynamicDrawUsage);}if(late())yield;return{g,e,n:0,P:g.attributes.iPos.array,Q:g.attributes.iQuat.array,C:g.attributes.iTint.array,sent(){g.instanceCount=this.n;e.visible=this.n>0;for(const k of['iPos','iQuat','iTint'])g.attributes[k].needsUpdate=true;}};});if(late())yield;
 const B=new THREE.Group();if(late())yield;const AX=-74*Math.PI/180;if(late())yield;const qB=Qn().setFromAxisAngle(V3(0,0,1),AX);if(late())yield;B.scale.setScalar(.001);if(late())yield;G.add(B);if(late())yield;
 const qR=Qn().setFromAxisAngle(V3(1,0,0),.6).multiply(Qn().setFromUnitVectors(V3(0,1,0),V3(1,0,0)));if(late())yield;
 const SP=MODELS.arr('virus','spikes');if(late())yield;const NS=SP.length/10;if(late())yield;const FO=new Float32Array(3*NS);if(late())yield;const QO=new Float32Array(4*NS);if(late())yield;const DIR=new Float32Array(3*NS);if(late())yield;const TINT=new Uint8Array(4*NS);if(late())yield;const v=V3();if(late())yield;const w=V3();if(late())yield;const q1=Qn();if(late())yield;const q2=Qn();if(late())yield;const w3=V3();if(late())yield;const eul=new THREE.Euler();if(late())yield;
 yield*(function*(){for(let i=0;i<NS;i++){if(late())yield;v.set(SP[10*i],SP[10*i+1],SP[10*i+2]).applyQuaternion(qR);FO.set([v.x,v.y,v.z],3*i);v.normalize();DIR.set([v.x,v.y,v.z],3*i);q1.set(SP[10*i+3],SP[10*i+4],SP[10*i+5],SP[10*i+6]).premultiply(qR);QO.set([q1.x,q1.y,q1.z,q1.w],4*i);const a=SP[10*i+8],b=SP[10*i+9],na=SP[10*i+7];TINT.set([255-26*a,255-26*a-(na?14:34)*b,255-26*a-(na?24:20)*(1-b),255*b],4*i);}})();if(late())yield;
 const HERO=[[12.6,-.10,.45,4.45],[13.0,-3.04,.75,4.6],[15.5,-1.57,1.15,4.7],[16.5,-.80,1.45,4.9],[17,-2.35,1.7,5.0],[26,-.10,1.6,5.0],[26.5,-3.04,2.0,5.1]];if(late())yield;const heroOf=new Int32Array(NS).fill(-1);if(late())yield;const HF=[];if(late())yield;
 yield*(function*(){for(let k=0;k<HERO.length;k++){if(late())yield;const[r,a]=HERO[k],y=r*Math.cos(a),z=r*Math.sin(a);let b=-1,d=1e9;for(let i=0;i<NS;i++){if(late8())yield;if(!SP[10*i+7]&&heroOf[i]<0&&FO[3*i]>0){const e=Math.hypot(FO[3*i+1]-y,FO[3*i+2]-z);if(e<d){d=e;b=i;}}}heroOf[b]=k;
 const th=Math.asin(r/45.7),n=V3(45.7*Math.cos(th),49*Math.sin(th)*Math.cos(a),49*Math.sin(th)*Math.sin(a)).normalize(),out=V3(0,Math.cos(a),Math.sin(a));out.addScaledVector(n,-out.dot(n)).normalize();const x=V3().crossVectors(n,out),M4=new THREE.Matrix4().makeBasis(x,n,out);HF.push({i:b,p:V3(49*Math.cos(th),y,z),q:Qn().setFromRotationMatrix(M4)});}})();if(late())yield;
 const mk=inSlices(function*(geo,n,kind){const o=(yield*copies.bits(geo,n,kind,{to:B}));if(late())yield;o.g.setAttribute('iTo',new THREE.InstancedBufferAttribute(o.T=new Float32Array(4*n),4).setUsage(THREE.DynamicDrawUsage));if(late())yield;return o;});if(late())yield;
 const hookGeo=inSlices(function*(l){const a=MODELS.geo('cell','hook',l);if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;for(const k in a.attributes){if(late())yield;g.setAttribute(k,a.attributes[k]);}if(late())yield;g.setIndex(a.index);if(late())yield;g.userData=a.userData;if(late())yield;for(let k=1;k<4;k++){if(late())yield;g.setAttribute('aP'+k,new THREE.BufferAttribute(MODELS.arr('cell',`hook${l}_p${k}`),3));}if(late())yield;const a1=MODELS.arr('cell',`hook${l}_n1`);if(late())yield;const a2=MODELS.arr('cell',`hook${l}_n2`);if(late())yield;const m=new Int8Array(2*a1.length);if(late())yield;for(let i=0;i<a1.length;i+=2){if(late())yield;m.set([a1[i],a1[i+1],a2[i],a2[i+1]],2*i);}if(late())yield;g.setAttribute('aM1',new THREE.BufferAttribute(m,4,true));if(late())yield;const a3=MODELS.arr('cell',`hook${l}_n3`);if(late())yield;const pt=MODELS.arr('cell',`hook${l}_part`);if(late())yield;const tip=MODELS.arr('cell',`hook${l}_tip`);if(late())yield;const m3=new Int8Array(2*a3.length);if(late())yield;for(let i=0;i<a3.length;i+=2){if(late())yield;m3[2*i]=a3[i];m3[2*i+1]=a3[i+1];m3[2*i+2]=pt[i/2]?127:-127;m3[2*i+3]=tip[i/2];}if(late())yield;g.setAttribute('aM3',new THREE.BufferAttribute(m3,4,true));if(late())yield;return g;});if(late())yield;
 const LOD=[(yield*mk.bits(MODELS.geo('virus','ha',1),300,0)),(yield*mk.bits(MODELS.geo('virus','ha',3),300,0)),(yield*mk.bits(MODELS.geo('virus','na',1),40,0)),(yield*mk.bits(MODELS.geo('virus','na',2),40,0)),(yield*mk.bits((yield*hookGeo.bits(0)),4,1)),(yield*mk.bits((yield*hookGeo.bits(2)),300,1)),(yield*mk.bits((yield*hookGeo.bits(3)),300,1)),(yield*mk.bits(MODELS.geo('virus','ha',0),90,0)),(yield*mk.bits(MODELS.geo('virus','na',0),40,0)),(yield*mk.bits((yield*hookGeo.bits(1)),14,1)),(yield*mk.bits(MODELS.geo('virus','ha',2),300,0)),(yield*mk.bits((yield*hookGeo.bits(4)),4,1))];if(late())yield;
 const ROLL=new Float32Array(2*NS);if(late())yield;{const r=rnd(97);if(late())yield;yield*(function*(){for(let i=0;i<NS;i++){if(late())yield;ROLL[2*i]=2.6+9*r();ROLL[2*i+1]=r();}})();}if(late())yield;
 const eye=V3();if(late())yield;const hq=Qn();if(late())yield;const hp=V3();if(late())yield;
 function sort(ready,spring,cut,W0){const close=W0<.22,fine=W0<.36,page=FX.u.uAR.value<.5;
 for(const o of LOD)o.n=0;
 for(let i=0;i<NS;i++){
 const c=DIR[3*i]*eye.x+DIR[3*i+1]*eye.y+DIR[3*i+2]*eye.z;if(c<-.55&&!spring)continue;if(spring&&W0<.03&&FO[3*i]<20&&heroOf[i]<0)continue;const na=SP[10*i+7],h=heroOf[i];if(cut<40&&FO[3*i+2]>cut+6&&h<0)continue;if(h<0&&FO[3*i]>20&&FO[3*i+2]>cut-15&&Math.abs(FO[3*i+1])<36&&ready>ROLL[2*i+1])continue;
 const o=na?(close&&(c>.8||page)&&LOD[8].n<40?LOD[8]:LOD[(c>.1||page)&&fine?2:3]):h>=0&&ready>0?LOD[W0<.05&&h<3?(FX.u.uHs.value>.5?4:11):close?9:6]:spring?LOD[FO[3*i]>30&&W0<.12||page&&W0<.3?5:6]:close&&c>.88&&LOD[7].n<40?LOD[7]:fine?LOD[c>(page?-.35:.3)?0:c>-.05?10:1]:LOD[c>.2&&W0<.52?10:1],j=4*o.n++;
 if(h>=0&&ready>0){const H=HF[h];hp.set(FO[3*i],FO[3*i+1],FO[3*i+2]).lerp(H.p,ready);hq.set(QO[4*i],QO[4*i+1],QO[4*i+2],QO[4*i+3]).slerp(H.q,ready);o.P[j]=hp.x;o.P[j+1]=hp.y;o.P[j+2]=hp.z;o.Q[j]=hq.x;o.Q[j+1]=hq.y;o.Q[j+2]=hq.z;o.Q[j+3]=hq.w;o.T[j]=HERO[h][2];o.T[j+1]=HERO[h][3];o.T[j+2]=1;o.T[j+3]=h===2?0:HERO[h][1]>-1.57?-1:1;}
 else{for(let k=0;k<3;k++)o.P[j+k]=FO[3*i+k];for(let k=0;k<4;k++)o.Q[j+k]=QO[4*i+k];o.T[j]=ROLL[2*i];o.T[j+1]=ROLL[2*i]+2.5+3*ROLL[2*i+1];o.T[j+2]=0;}
 o.P[j+3]=1;for(let k=0;k<4;k++)o.C[j+k]=TINT[4*i+k];
 }
 for(const o of LOD){o.sent();o.g.attributes.iTo.needsUpdate=true;}
 }
 const skinGeo=(yield*(function*(){
 const P=[];if(late())yield;const N=[];if(late())yield;const I=[];if(late())yield;const U_=(n,a,b)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1));if(late())yield;const sheet=(rows,cols,what,from,to)=>{const o=P.length/3;for(const u of rows)for(let j=0;j<=cols;j++){P.push(u,from+(to-from)*j/cols,what);N.push(0,0,1);}for(let i=0;i<rows.length-1;i++)for(let j=0;j<cols;j++){const a=o+i*(cols+1)+j,b=a+cols+1;I.push(a,a+1,b,a+1,b+1,b);}};if(late())yield;const edge=(rows,what)=>{for(const s of[-1,1]){const o=P.length/3;for(const u of rows)for(const c of[0,1]){P.push(u,s,what+4);N.push(0,0,c);}for(let i=0;i<rows.length-1;i++){const a=o+2*i;I.push(a,a+1,a+2,a+1,a+3,a+2);}}};if(late())yield;const st=[];if(late())yield;
 const mark=()=>st.push(I.length);if(late())yield;const sq2=r=>r.map(x=>x*x);if(late())yield;mark();if(late())yield;edge(sq2(U_(56,0,1)),1);if(late())yield;edge(U_(17,0,1),2);if(late())yield;mark();if(late())yield;edge(sq2(U_(48,0,1)),0);if(late())yield;mark();if(late())yield;sheet(sq2(U_(30,0,1)),40,1,Math.PI,2*Math.PI);if(late())yield;sheet(U_(9,0,1),40,2,Math.PI,2*Math.PI);if(late())yield;mark();if(late())yield;sheet(sq2(U_(26,0,1)),52,0,0,2*Math.PI);if(late())yield;mark();if(late())yield;sheet(sq2(U_(24,0,1)),40,3,Math.PI,2*Math.PI);if(late())yield;mark();if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(late())yield;g.setIndex(I);if(late())yield;g.userData.start=st;if(late())yield;return g;
 })());if(late())yield;
 const SHEAD=`varying vec4 vS; varying vec3 vO, vC1; ${FUSE}${DEEP}
float hs(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
`;if(late())yield;
 const ROW=`
float u = position.x, fi = position.y, what = position.z; bool edge = what > 3.5; if (edge) what -= 4.0; vec4 a; float s;
if (what < 0.5 || what > 2.5) { float t0 = edge ? asin(min(abs(uCt.x) / uV.z, 1.0)) : 0.0, t = mix(max(fuV0(), t0), 3.14159 - t0, u);
a = fuV(t); s = uV.y * (t - fuV0()); }
else if (what < 1.5) { float t = mix(fuW0(), 3.14159, u); a = fuW(t); s = uW.x * (t - fuW0()); }
else { float be = (u - 0.5) * (edge ? 3.14159 : 2.1); vec4 e = u < 0.5 ? fuV(fuV0()) : fuW(fuW0()); a = vec4(uL.z + uL.y * sin(be), max(uL.x - uL.y * cos(be), 0.0), sin(be) * -1.0, cos(be)); if (uL.w < 0.5) { a = e; on = 0.0; } a.zw = u < 0.5 ? vec2(-sin(be), cos(be)) : vec2(-sin(be), cos(be)); s = uL.y * (be + (u < 0.5 ? 1.5708 : -1.5708)); }

float ha = 4.8;
if (edge) { float cz = what < 0.5 ? uCt.x : 0.0, y = sqrt(max(a.y * a.y - cz * cz, 0.0)); vec2 di = vec2(fi * y, cz) / max(a.y, 1e-3); if (what < 0.5 && abs(cz) > uV.z - 0.05) on = 0.0; if (a.y < 1e-3) di = vec2(fi, 0.0); vec3 no = vec3(a.z, a.w * di.x, 0.0); if (what > 1.5) no = -no; float lo = max(length(no), 0.35); no /= lo; float d = mix(ha, -ha - (what < 0.5 ? 7.5 : 0.0), normal.z); p = vec3(a.x, fi * y, cz) + no * d / lo; n = vec3(0.0, 0.0, 1.0); vS = vec4(s * fi + 0.31 * fi, d, 4.0 + what, what > 1.5 ? u : 1.0); vC1 = no; }
else { vec2 di = vec2(cos(fi), sin(fi)); p = vec3(a.x, a.y * di); n = vec3(a.z, a.w * di); if (what > 1.5 && what < 2.5) n = -n; p += n * (what < 0.5 ? 2.5 : what < 1.5 ? -2.4 : what < 2.5 ? 2.3 : -2.4); if (what > 1.5 && what < 2.5) { p.x = mix(uL.z, p.x, clamp((uL.w - 1.0) * 100.0, 0.0, 1.0)); if (uL.x - uL.y < 1.6) on = 0.0; } if (what > 2.5) { n = -n; if (uCt.x > 40.0) on = 0.0; } vS = vec4(s, fi, what, uL.w); vC1 = p; }
vO = p;
`;if(late())yield;
 const SBODY=`
m.n = normalize(vN); float px = length(dFdx(vO)) + length(dFdy(vO)), early = uCt.w, ac = uAcid.x, dl = cDeep(vP); if (vS.z < 3.5 && dot(m.n, V) < 0.0) m.n = -m.n;
if (vS.z > 3.5) {
float what = vS.z - 4.0, y = vS.y, x = vS.x, ay = abs(y), per = 1.06, k = clamp(per / px * 0.9 - 0.9, 0.0, 1.0), up = step(0.0, y); vec3 head = vec3(0.80, 0.47, 0.37), tail = vec3(0.36, 0.17, 0.12); float sour = smoothstep(0.25, 0.9, ac); head = mix(head, vec3(0.74, 0.445, 0.115), sour); tail = mix(tail, vec3(0.36, 0.18, 0.035), sour); if (what < 0.5 || vS.w < 0.5) { head = mix(vec3(0.72, 0.30, 0.34), vec3(0.645, 0.27, 0.37), sour); tail = mix(vec3(0.33, 0.11, 0.13), vec3(0.34, 0.082, 0.15), sour); } vec3 far = mix(tail, head, smoothstep(0.9, 1.9, ay));
float i = floor(x / per + 0.5 * up), gx = (fract(x / per + 0.5 * up) - 0.5) * per; vec2 h = vec2(gx, ay - 2.05 - 0.22 * sin(uT * 1.7 + i * 3.1) - 0.18 * sin(i * 12.9)) / 0.60; float q = dot(h, h), ball = 1.0 - smoothstep(0.80, 1.10, q), z = sqrt(max(1.0 - q, 0.0));
float w = abs(fract(x / per * 2.0 + 0.20 * sin(ay * 4.2 + i * 1.7 + uT) + 0.5 * up) - 0.5), leg = smoothstep(0.42, 0.18, w) * (0.55 + 0.30 * ay); vec3 c = mix(mix(tail * (0.35 + 1.15 * leg), head * 0.55, step(1.62, ay)), head * (0.86 + 0.26 * fract(i * 0.618)), ball);
vec3 T = vec3(vC1.y, -vC1.x, 0.0), nn = normalize(T * h.x * 0.9 + vC1 * (h.y * sign(y) * 0.9) + vec3(0.0, 0.0, z + 0.15)); m.n = normalize(mix(vec3(0.0, 0.0, 1.0), nn, ball * k)); m.col = mix(far, c, k); m.open = 1.0; float cov = max(ball, step(ay, 2.45));
if (what > 0.5 && what < 1.5) { float cell = floor(x / 13.0), cx = (cell + 0.3 + 0.4 * hs(vec2(cell, 3.0))) * 13.0, kd = hs(vec2(cell, 9.0)), wd = (1.0 + 1.6 * hs(vec2(cell, 7.0))) * (1.0 + 0.16 * sin(y * 1.3 + kd * 6.0)), on = step(0.62, hs(vec2(cell, 1.0))) * step(24.0, abs(x)); vec2 e = vec2((x - cx - 0.12 * y * (kd - 0.5)) / wd, (y - 0.6 * (kd - 0.5)) / (3.2 + 1.1 * kd)); float in_ = (1.0 - smoothstep(0.86, 1.02, sqrt(dot(e * e, e * e)))) * on; m.col = mix(m.col, mix(vec3(0.44, 0.21, 0.22), vec3(0.33, 0.19, 0.30), kd) * (0.8 + 0.3 * hs(vec2(cell, 5.0))), in_); m.n = normalize(mix(m.n, normalize(vec3(T.xy * e.x * 0.85 + vC1.xy * e.y * 0.5, 1.0 - 0.5 * dot(e, e))), in_)); cov = max(cov, in_); }
if (what < 0.5 && y < -2.7) { float bx = x / 3.6, j = floor(bx), go = clamp(uCt.z * 1.7 - 0.5 * hs(vec2(j, 2.0)) - 0.2, 0.0, 1.0), e; vec2 ev = vec2((fract(bx) - 0.5) * 3.6 + go * 1.2 * sin(j * 9.0), y + 5.6 + 0.5 * sin(j * 5.0) + go * 5.0) / (vec2(1.75, 2.2) * (1.0 - 0.6 * go)); e = length(ev); float o = (1.0 - smoothstep(0.86, 1.04, e)) * (1.0 - smoothstep(0.35, 0.8, go)); m.col = mix(vec3(0.10, 0.05, 0.05), vec3(0.52, 0.25, 0.17) * (0.85 + 0.3 * fract(j * 0.37)) * (1.0 - 0.45 * e * e), o); cov = o; m.n = normalize(vec3(T.xy * ev.x + vC1.xy * ev.y, 0.35 + sqrt(max(0.0, 1.0 - e * e)))); }
cov = mix(step(ay, 2.62), cov, k); if (abs(vO.y) < 35.8) cov *= 1.0 - uAcid.w; fxCov *= cov; m.rough = 0.6; m.wrap = 0.3; vec2 sh = cShade(vP, m.n); m.sun *= mix(1.0, sh.x, 0.4) * dl; m.open *= mix(1.0, sh.y, 0.4) * dl; m.emi += m.col * vec3(0.06, 0.06, 0.02) * ac;
} else {
if (vS.z > 0.5 && vS.z < 2.5 && vO.z > 0.02) discard; if (vS.z < 0.5) { fxCov *= fxEdge(uCt.x - vO.z); if (fxCov < 0.004) discard; }
vec3 a = abs(vC1); int ch = a.y > max(a.x, a.z) ? 0 : a.x > a.z ? 1 : 2; vec2 cp = ch == 0 ? vC1.xz : ch == 1 ? vC1.zy : vC1.xy; float near_ = clamp(1.7 - px * 0.7, 0.0, 1.0); vec4 g1 = texture(uGrain, vec3(cp * 0.030, 4.0)), g4 = texture(uGrain, vec3(cp.yx * 0.0121 + 0.3, 5.0)); vec3 A1 = ch == 1 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0), A2 = ch == 0 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
bool vir = vS.z < 0.5 || vS.z > 2.5, in_ = vir ? vS.z > 2.5 : true; vec3 c0 = vec3(0.53, 0.235, 0.19), c1 = vec3(0.78, 0.43, 0.32); if (vir) { c0 = in_ ? vec3(0.155, 0.062, 0.060) : vec3(0.115, 0.035, 0.05); c1 = in_ ? vec3(0.33, 0.145, 0.11) : vec3(0.25, 0.09, 0.10); }
float h = g1.b, w = g4.b; m.col = mix(c0, c1, clamp(0.5 + 1.1 * (w - 0.5), 0.0, 1.0)); m.col *= 1.0 + 0.75 * (h - 0.5) * near_; m.n = normalize(m.n - (A1 * (g1.r - 0.5) + A2 * (g1.g - 0.5)) * (0.9 * near_) - (A2 * (g4.r - 0.5) + A1 * (g4.g - 0.5)) * 0.8); m.rough = 0.62 - 0.10 * h; m.wrap = 0.35;
float dots = clamp(1.5 - px * 2.6, 0.0, 1.0) * smoothstep(0.5, 1.0, ac) * smoothstep(8.0, 34.0, vO.x); vec3 dc = vec3(0.0); if (dots > 0.0) {
bool lip = vS.z > 1.5 && vS.z < 2.5; vec2 u = vO.yz; if (lip) { float n0 = floor(uL.x * 6.2832 / 0.97); u = vec2(vS.x, vS.y / 6.2832 * n0 * 0.97); } u /= vec2(0.97, 0.84); float ro = floor(u.y); u.x += 0.5 * mod(ro, 2.0); vec2 id = vec2(floor(u.x), ro), e = (fract(u) - 0.5) * vec2(0.97, 0.84) / 0.52; float q = dot(e, e), z = sqrt(max(1.0 - q, 0.0)); bool pink = vir || lip && vS.x > 0.0; float hh = fract(sin(dot(id, vec2(12.99, 78.23))) * 437.5);
dc = (pink ? vec3(0.645, 0.27, 0.37) * (vS.z > 2.5 ? 0.62 : 1.0) : vec3(0.74, 0.445, 0.115)) * (0.80 + 0.34 * hh) * (q < 1.0 ? 1.0 : 0.25); vec3 bn = normalize((ch == 0 || lip ? vec3(e.x, 0.0, -e.y) : vec3(e.x, e.y, 0.0)) * 0.8 + m.n * (z + 0.25)); m.n = normalize(mix(m.n, bn, dots * 0.8)); dots *= 1.0 - smoothstep(3.0, vir ? 30.0 : 22.0, -vO.z) * (lip ? 0.35 : 0.85); }
if (!vir) { vec2 s = cShade(vP, m.n); m.sun *= s.x * dl; m.open *= s.y * dl * 0.82; m.open *= mix(1.0, 0.42, early); m.col = mix(m.col * mix(vec3(0.80, 0.93, 1.10), vec3(1.0), early), mix(vec3(0.40, 0.40, 0.13), vec3(0.62, 0.58, 0.24), clamp(0.5 + 1.1 * (w - 0.5) + 0.8 * (h - 0.5) * near_, 0.0, 1.0)), 0.85 * ac); { float nv = clamp(dot(m.n, V), 0.0, 1.0); m.emi += vec3(0.105, 0.115, 0.022) * (ac * (0.35 + 0.65 * nv * nv)); } m.col *= 1.0 - 0.62 * uAcid.y; m.emi *= 1.0 - 0.80 * uAcid.y; m.col = mix(m.col, dc, dots); } else { if (!in_) { m.col = mix(m.col, vec3(0.34, 0.080, 0.165) * (0.8 + 0.5 * w), 0.86 * early); } m.open *= (in_ ? 0.55 : 0.6) * dl; m.sun *= (in_ ? 0.35 : 0.42) * dl; m.emi += m.col * vec3(0.10, 0.09, 0.02) * ac; m.col = mix(m.col, dc, dots); m.open = mix(m.open, dl, 0.6 * dots); m.sun = mix(m.sun, dl, 0.5 * dots); }
}
`;if(late())yield;
 const skin=add(skinGeo,FX.solid(set,{geo:skinGeo,rough:.6,wrap:.35,soft:true,near:1.06,side:THREE.DoubleSide,head:SHEAD,fhead:'uniform vec4 uAcid;',move:ROW,body:SBODY,grain:{scale:1,bump:0,tile:4},uniforms:Object.assign({},U,UA)}),B,1);if(late())yield;
 const FR=5;if(late())yield;const FN=46;if(late())yield;const FD=.97;if(late())yield;const FT=2.05;if(late())yield;const FJ=36;if(late())yield;const FK=30;if(late())yield;const FY=37;if(late())yield;const fat=(yield*(function*(){
 const NF=FR*8*FN;if(late())yield;const r=rnd(733);if(late())yield;const J=new Float32Array(4*NF);if(late())yield;const heads=FX.beads(set,NF,{rough:.46,wrap:.32,split:false,minPx:.4,order:2,uniforms:Object.assign({},U,UA)});if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;const P=[];if(late())yield;const N=[];if(late())yield;const I=[];if(late())yield;
 yield*(function*(){for(const s of[-1,1]){if(late())yield;const o=P.length/3;for(let k=0;k<=4;k++){if(late8())yield;for(let i=-1;i<=1;i++){if(late8())yield;P.push(i,k/4,s);N.push(i*.86,0,i? .5:1);}}for(let k=0;k<4;k++){if(late8())yield;for(let i=0;i<2;i++){if(late8())yield;const a=o+3*k+i;I.push(a,a+1,a+3,a+1,a+4,a+3);}}}})();if(late())yield;
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(late())yield;g.setIndex(I);if(late())yield;const G1=FX.inst(g,2*8*FN);if(late())yield;const tails=add(G1,FX.solid(set,{geo:G1,rough:.5,wrap:.4,side:THREE.DoubleSide,uniforms:Object.assign({},U,UA),head:'#ifdef attribute\nuniform vec4 uMs;\n#endif\n',
 move:'float ph = tint.a * 40.0 + position.z * 1.3; float y = position.y; vBake = vec4(0.55 + 0.45 * smoothstep(0.0, 0.35, y) - 0.25 * smoothstep(0.7, 1.0, y), 0.9, 0.0, 0.5); p = vec3(position.x * 0.155 + position.z * (0.25 + 0.06 * sin(ph)) + (0.13 * sin(ph + y * 7.0 + uMs.z * 1.3) + 0.07 * sin(ph * 2.0 + y * 13.0)) * y, 0.30 + y * (1.72 + 0.22 * sin(ph * 1.7)), position.z * 0.12);'}),B,2);if(late())yield;
 yield*(function*(){for(const k of['iPos','iQuat','iTint']){if(late())yield;G1.attributes[k].setUsage(THREE.DynamicDrawUsage);}})();if(late())yield;heads.renderOrder=2;if(late())yield;B.add(heads);if(late())yield;
 const D_=new THREE.BufferGeometry();if(late())yield;const dp=new Float32Array(3*8*(FK+1));if(late())yield;const dn=new Float32Array(dp.length);if(late())yield;const dc=new Float32Array(dp.length);if(late())yield;const di=[];if(late())yield;yield*(function*(){for(let q=0;q<4;q++){if(late())yield;for(let k=0;k<=FK;k++){if(late8())yield;const a=2*(q*(FK+1)+k);dn[3*a+2]=dn[3*a+5]=1;dc.set(q<2?[.055,.016,.032,.055,.016,.032]:[.070,.036,.012,.070,.036,.012],3*a);if(k<FK)di.push(a,a+1,a+2,a+1,a+3,a+2);}}})();if(late())yield;
 D_.setAttribute('position',new THREE.BufferAttribute(dp,3).setUsage(THREE.DynamicDrawUsage));if(late())yield;D_.setAttribute('normal',new THREE.BufferAttribute(dn,3));if(late())yield;D_.setAttribute('color',new THREE.BufferAttribute(dc,3));if(late())yield;D_.setIndex(di);if(late())yield;const dark=add(D_,FX.solid(set,{geo:D_,rough:.8,wrap:.3,side:THREE.DoubleSide}),B,1);if(late())yield;
 const cV=FX.lin('#d58fa6');if(late())yield;const cW=FX.lin('#e2b45f');if(late())yield;const tV=FX.lin('#a4536f');if(late())yield;const tW=FX.lin('#a87a34');if(late())yield;const A=heads.at;if(late())yield;const T=G1.attributes.iTint.array;if(late())yield;const b2=x=>Math.round(255*Math.sqrt(Math.min(1,x)));if(late())yield;
 yield*(function*(){for(let i=0;i<NF;i++){if(late())yield;const up=Math.floor(i/(2*FN))%2===0,q=.80+.34*r(),c=up?cV:cW;J.set([r()-.5,r()-.5,r()-.5,r()*6.28],4*i);A.iCol.set([b2(c[0]*q),b2(c[1]*q*(.94+.12*r())),b2(c[2]*q),0],4*i);A.iAux.set([255-34*Math.floor(i/(8*FN)),0,0,0],4*i);if(i<16*FN){const d=up?tV:tW,w=.75+.4*r();T.set([b2(d[0]*w),b2(d[1]*w),b2(d[2]*w),255*r()],4*i);}}})();if(late())yield;
 heads.at.iCol&&heads.sent();if(late())yield;G1.attributes.iTint.needsUpdate=true;if(late())yield;
 const S={xv:0,rb:74,D:0,V:0,sg:13,rn:-1,rp:-1,dia:0,pin:0};if(late())yield;const o=[0,0,0,0];if(late())yield;const py=new Float64Array(FJ+1);if(late())yield;const px=[new Float64Array(FJ+1),new Float64Array(FJ+1)];if(late())yield;const ps=[new Float64Array(FJ+1),new Float64Array(FJ+1)];if(late())yield;
 function prof(r){const a=Math.min(r,43)/45.7,c=Math.sqrt(1-a*a),q=r/(S.sg*S.sg),e=Math.exp(-.5*r*q),c2=Math.sqrt(1-r*r/(S.rb*S.rb)),xV=S.xv+49*c+S.V*e,dV=-49*a/45.7/c-S.V*q*e,xW=S.rb*c2-S.D*e,dW=-r/(S.rb*c2)+S.D*q*e,hV=FT*Math.sqrt(1+dV*dV),hW=FT*Math.sqrt(1+dW*dW);
 o[0]=Math.max(.10,.5*(xW-hW-xV-hV));o[1]=.5*(xW-hW+xV+hV);let G=.5*(xW+hW-xV+hV);if(S.dia>0)G=FT+(G-FT)*(1-S.dia*(1-sm(.3*S.rn,S.rn+4.5,r)));o[2]=G*(1-S.pin*Math.exp(-r*r/9));o[3]=.5*(xW+hW+xV-hV);}
 const cap=(R,r,y,h)=>{if(R<0)return y;const w=Math.min(h,1.5*R+.15),x=R+w-r;return x<=0?y:x>=w?0:y*Math.sqrt(1-x*x/(w*w));};if(late())yield;
 function lines(z,inner){const R=inner?S.rn:S.rp,y0=R>Math.abs(z)?Math.sqrt(R*R-z*z):0,k=inner?0:2;let h=0;if(R>=0){prof(R+3);h=o[k];}for(let j=0;j<=FJ;j++){const u=j/FJ,y=y0+u*u*(FY-y0),r=Math.sqrt(y*y+z*z);prof(r);const Y=cap(R,r,o[k],h);py[j]=y;px[0][j]=o[k+1]-Y;px[1][j]=o[k+1]+Y;for(let q=0;q<2;q++)ps[q][j]=j?ps[q][j-1]+Math.hypot(y-py[j-1],px[q][j]-px[q][j-1]):0;}}
 function lay(size,t){
 const Hp=A.iPos,Tp=G1.attributes.iPos.array,Tq=G1.attributes.iQuat.array;let i=0;
 for(let row=0;row<FR;row++){const z=-.25-.90*row;for(let l=0;l<2;l++){lines(z,l===0);for(let q=0;q<2;q++){const wn=(q?1:-1)*(l?-1:1),X=px[q],Sx=ps[q];for(let side=-1;side<2;side+=2){let j=0;for(let n=0;n<FN;n++,i++){
 const a=4*i,s=(n+.5+(row&1? .22:-.22))*FD+.16*J[a];while(j<FJ-1&&Sx[j+1]<s)j++;const L=Math.max(1e-6,Sx[j+1]-Sx[j]),f=(s-Sx[j])/L;if(f>1.01){Hp[a+3]=0;if(row<2)Tp[a+3]=0;continue;}const ty=(py[j+1]-py[j])/L,tx=(X[j+1]-X[j])/L,ny=-tx*wn,nx=ty*wn,lift=.10*Math.sin(1.6*t+J[a+3])+.22*J[a+1],x=X[j]+f*(X[j+1]-X[j])+nx*lift,y=side*(py[j]+f*(py[j+1]-py[j])+ny*lift),zz=z+.3*J[a+2];
 Hp[a]=x;Hp[a+1]=y;Hp[a+2]=zz;Hp[a+3]=.50*size;if(row<2){Tp[a]=x;Tp[a+1]=y;Tp[a+2]=zz;Tp[a+3]=size;const th=.5*Math.atan2(-nx,side*ny);Tq[a]=Tq[a+1]=0;Tq[a+2]=Math.sin(th);Tq[a+3]=Math.cos(th);}}}}}}
 {const z=-2.05,R=S.rp,y0=R>-z?Math.sqrt(R*R-z*z):0;let hi=0,ho=0;if(S.rn>=0){prof(S.rn+3);hi=o[0];}if(R>=0){prof(R+3);ho=o[2];}for(let k=0;k<=FK;k++){const u=k/FK,y=y0+u*u*(FY-y0),r=Math.sqrt(y*y+z*z);prof(r);const Yo=cap(R,r,o[2],ho),Yi=Math.min(cap(S.rn,r,o[0],hi),Yo);for(let side=0;side<2;side++){let a=6*(side*(FK+1)+k);dp[a]=o[3]-Yo;dp[a+3]=Math.max(o[1]-Yi,o[3]-Yo);dp[a+1]=dp[a+4]=side?y:-y;dp[a+2]=dp[a+5]=z;a+=12*(FK+1);dp[a]=Math.min(o[1]+Yi,o[3]+Yo);dp[a+3]=o[3]+Yo;dp[a+1]=dp[a+4]=side?y:-y;dp[a+2]=dp[a+5]=z;}}D_.attributes.position.needsUpdate=true;}
 heads.geometry.attributes.iPos.needsUpdate=G1.attributes.iPos.needsUpdate=G1.attributes.iQuat.needsUpdate=true;
 }
 return{S,lay,prof,o,half(r){prof(S.rp+3);const h=o[2];prof(Math.max(r,0));return cap(S.rp,r,o[2],h);},show(v){heads.visible=tails.visible=dark.visible=v;}};
 })());if(late())yield;
 const PUMP=[[.95,0],[2.05,Math.PI],[2.75,.2],[1.75,-.9],[2.35,-2.2],[1.35,-2.5],[2.9,-1.4]];if(late())yield;const pumps=(yield*copies.bits(MODELS.geo('cell','pump',0),PUMP.length,5,{to:B}));if(late())yield;
 const RODS=MODELS.arr('virus','rods');if(late())yield;const rodGeo=inSlices(function*(l){
 const list=Array.from({length:8},(_,i)=>MODELS.geo('cell','thread'+(i<6?0:i),l));if(late())yield;let nv=0;if(late())yield;let ni=0;if(late())yield;for(const g of list){if(late())yield;nv+=g.attributes.position.count;ni+=g.index.count;}if(late())yield;
 const P=new Float32Array(3*nv);if(late())yield;const N=new Int16Array(2*nv);if(late())yield;const C=new Uint8Array(4*nv);if(late())yield;const Bk=new Uint8Array(4*nv);if(late())yield;const T=new Float32Array(4*nv);if(late())yield;const I=new Uint16Array(ni);if(late())yield;let v0=0;if(late())yield;let i0=0;if(late())yield;
 for(let k=0;k<8;k++){if(late())yield;const g=list[k],a=g.attributes,n=a.position.count,[lo,sz]=g.userData.box;for(let i=0;i<n;i++){if(late8())yield;for(let c=0;c<3;c++){if(late8())yield;P[3*(v0+i)+c]=lo[c]+sz[c]*a.position.array[3*i+c]/65535;}T[4*(v0+i)]=k;T[4*(v0+i)+1]=1;}N.set(a.aN.array,2*v0);C.set(a.aCol.array,4*v0);Bk.set(a.aBake.array,4*v0);for(let i=0;i<g.index.count;i++){if(late8())yield;I[i0+i]=g.index.array[i]+v0;}v0+=n;i0+=g.index.count;}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.BufferAttribute(P,3));if(late())yield;g.setAttribute('aN',new THREE.BufferAttribute(N,2,true));if(late())yield;g.setAttribute('aCol',new THREE.BufferAttribute(C,4,true));if(late())yield;g.setAttribute('aBake',new THREE.BufferAttribute(Bk,4,true));if(late())yield;g.setIndex(new THREE.BufferAttribute(I,1));if(late())yield;g.userData={box:[[0,0,0],[1,1,1]]};if(late())yield;const G1=FX.inst(g,1);if(late())yield;G1.attributes.iPos.array[3]=1;if(late())yield;G1.setAttribute('iTo',new THREE.BufferAttribute(T,4));if(late())yield;return G1;
 });if(late())yield;
 const carry=FX.lin(INF_DATA.colours.carry);if(late())yield;const rods=[];if(late())yield;yield*(function*(){for(const l of[0,1,2]){if(late())yield;const g=(yield*rodGeo.bits(l));rods.push(add(g,solid(g,3,{rough:.5,emi:carry.map(x=>x*.06)})));}})();if(late())yield;
 const walkGeo=inSlices(function*(l){const a=MODELS.geo('cell','walker',l);if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;for(const k in a.attributes){if(late())yield;g.setAttribute(k,a.attributes[k]);}if(late())yield;g.setIndex(a.index);if(late())yield;g.userData=a.userData;if(late())yield;g.setAttribute('iTo',new THREE.BufferAttribute(MODELS.arr('cell',`walker${l}_bone`),4));if(late())yield;return g;});if(late())yield;
 const heroes=[];if(late())yield;yield*(function*(){for(const l of[0,1,2]){if(late())yield;const o=(yield*copies.bits((yield*walkGeo.bits(l)),1,2,{hero:1}));o.n=1;heroes.push(o);}})();if(late())yield;const hero=heroes[0];if(late())yield;const others=(yield*copies.bits((yield*walkGeo.bits(3)),24,2));if(late())yield;
 const railGeo={P:[],N:[],S:[],T:[],I:[],J:[]};if(late())yield;const coarse=(b,rows,sides,dr,ds)=>{const at=(j,i)=>b+j*(sides+1)+i;for(let j=0;j<rows;j+=dr)for(let i=0;i<sides;i+=ds){const j1=Math.min(rows,j+dr),i1=Math.min(sides,i+ds);railGeo.J.push(at(j,i),at(j1,i),at(j,i1),at(j,i1),at(j1,i),at(j1,i1));}};if(late())yield;const tube=inSlices(function*(c,s0,s1,rows,sides,what,seed,z=0){const o=[0,0,0,0,0,0];if(late())yield;const b=railGeo.P.length/3;if(late())yield;for(let j=0;j<=rows;j++){if(late())yield;const s=s0+(s1-s0)*j/rows;c.at(s,o);v.set(o[3],o[4],o[5]);w.set(0,0,1).addScaledVector(v,-v.z).normalize();const e=V3().crossVectors(w,v);for(let i=0;i<=sides;i++){if(late8())yield;const a=i/sides*2*Math.PI;railGeo.P.push(o[0],o[1],o[2]);railGeo.N.push(w.x*Math.cos(a)+e.x*Math.sin(a),w.y*Math.cos(a)+e.y*Math.sin(a),w.z*Math.cos(a)+e.z*Math.sin(a));railGeo.S.push(i/sides*13,s*1000,what,seed);railGeo.T.push(v.x,v.y,v.z);}}if(late())yield;for(let j=0;j<rows;j++){if(late())yield;for(let i=0;i<sides;i++){if(late8())yield;const a=b+j*(sides+1)+i,d=a+sides+1;railGeo.I.push(a,d,a+1,a+1,d,d+1);}}if(late())yield;coarse(b,rows,sides,rows>100||what===1?2:1,what===1?1:2);});if(late())yield;
 (yield*tube.bits(rail,0,rail.all,190,16,0,0));if(late())yield;
 const RAILS=[rail];if(late())yield;{const r=rnd(2027);if(late())yield;const at=[[-1.5,-.35,.4,-.30],[2.3,1.75,1.9,-.55],[-.5,.25,-.4,-.75],[3.4,2.9,4.6,-.45],[-2.5,-2.2,-1.6,-.9],[1.2,1.5,2.6,-1.0],[.2,-.9,-1.9,-.6],[4.4,4.2,5.6,-1.1],[-3.0,-3.1,-3.4,-.5],[2.9,2.2,.3,-1.35],[-1.2,-1.6,-.4,-1.5],[3.8,3.0,3.2,-1.7]];if(late())yield;
 yield*(function*(){for(const[a,b,c,z]of at){if(late())yield;const j=()=>(r()-.5)*.7,P=[[a,-.10,z*.6],[a+(b-a)*.3+j()*.5,-2.2+j(),z+j()*.2],[b+j(),-5.6+j(),z+j()*.2],[b+(c-b)*.5+j(),-9.2+j(),z+j()*.3]];const side=c<1.3?-1:1;P.push([c+side*1.1,-13+j(),z-.3],[c+side*2.4,-17.5+j(),z-.5],[c+side*1.6,-24,z-.4]);const cv=curve(P,14);RAILS.push(cv);(yield*tube.bits(cv,0,cv.all,44,6,0,r()));}})();if(late())yield;
 yield*(function*(){for(const[x,y,z,a,l]of[[.1,-.75,-.22,.35,1.7],[1.0,-2.6,-.42,2.75,2.2],[.9,-4.3,-.20,.5,1.9],[.9,-6.0,-.34,2.5,2.4],[.6,-8.9,-.33,.30,2.2],[1.35,-9.5,-.52,2.78,2.6]]){if(late())yield;const d=[Math.cos(a),Math.sin(a)],cv=curve([[x-d[0]*l,y-d[1]*l,z-.1],[x,y+.05,z],[x+d[0]*l,y+d[1]*l,z-.16]],16);RAILS.push(cv);(yield*tube.bits(cv,0,cv.all,26,8,0,r()));}})();if(late())yield;
 railGeo.actin=railGeo.I.length;if(late())yield;railGeo.jActin=railGeo.J.length;if(late())yield;
 yield*(function*(){for(let i=0;i<110;i++){if(late())yield;const x=-3.2+8.4*r(),y=-.03-.42*Math.pow(r(),1.6),z=-.03-.8*r(),a=r()*6.283,l=.16+.34*r(),t=(r()-.5)*.3;if(Math.abs(x)<.42&&z>-.24)continue;const cv=curve([[x,y,z],[x+Math.cos(a)*l*.5,Math.min(-.02,y+t*l*.5+.012),z+Math.sin(a)*l*.5*.6],[x+Math.cos(a)*l,Math.min(-.02,y+t*l),z+Math.sin(a)*l*.6]],4);(yield*tube.bits(cv,0,cv.all,4,4,1,r()));}})();
 }if(late())yield;
 const NUC={x:1.3,y:-17,z:-4,a:3.1,b:4.27,c:3.1};if(late())yield;const edgeL=d=>-3.5+.45*Math.sin(.42*d)-.012*d;if(late())yield;const edgeR=d=>5.5+.40*Math.sin(.36*d+.8)-.40*Math.sin(.8)-.03*d;if(late())yield;
 railGeo.actinEnd=railGeo.I.length;if(late())yield;railGeo.jEnd=railGeo.J.length;if(late())yield;
 {
 const nx=40;if(late())yield;const ny=78;if(late())yield;const b=railGeo.P.length/3;if(late())yield;const H=(x,y)=>{const d=-y,l=edgeL(d),r=edgeR(d),e=Math.min(x-l,r-x,(32-d)*.9),in_=Math.sqrt(Math.max(0,1-(1-c01(e/2.2))**2));return-(1.05+2.4*sm(1,11,d)+.28*Math.sin(x*1.3+y*.7)+.22*Math.sin(x*.6-y*1.1))*in_;};if(late())yield;
 yield*(function*(){for(let j=0;j<=ny;j++){if(late())yield;const d=32*Math.pow(j/ny,1.25);for(let i=0;i<=nx;i++){if(late8())yield;const t=i/nx*2-1,k=.5+.5*Math.sign(t)*(1-Math.pow(1-Math.abs(t),1.6)),l=edgeL(d),x=l+(edgeR(d)-l)*k,y=-d-.004,z=H(x,y),h=.06;v.set(H(x-h,y)-H(x+h,y),H(x,Math.min(-.001,y-h))-H(x,Math.min(-.001,y+h)),2*h).normalize();railGeo.P.push(x,y,z);railGeo.N.push(v.x,v.y,v.z);railGeo.S.push(0,0,2,0);railGeo.T.push(1,0,0);}}})();if(late())yield;
 yield*(function*(){for(let j=0;j<ny;j++){if(late())yield;for(let i=0;i<nx;i++){if(late8())yield;const a=b+j*(nx+1)+i,d=a+nx+1;railGeo.I.push(a,d,a+1,a+1,d,d+1);}}})();if(late())yield;coarse(b,ny,nx,2,2);}if(late())yield;
 {const a=railGeo.actin;if(late())yield;const e=railGeo.actinEnd;if(late())yield;const f=railGeo.jActin;if(late())yield;const h=railGeo.jEnd;if(late())yield;railGeo.I=railGeo.I.slice(0,a).concat(railGeo.I.slice(e),railGeo.I.slice(a,e));if(late())yield;railGeo.J=railGeo.J.slice(0,f).concat(railGeo.J.slice(h),railGeo.J.slice(f,h));}if(late())yield;
 const pack=r=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(r.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(r.N,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(r.S,4));g.setAttribute('aT',new THREE.Float32BufferAttribute(r.T,3));g.setIndex(r.I);return g;};if(late())yield;const rg=pack(railGeo);if(late())yield;const rgBand=(yield*(function*(){
 const I=railGeo.I;if(late())yield;const P=railGeo.P;if(late())yield;const n=I.length/3;if(late())yield;const y=new Float32Array(n);if(late())yield;const id=Array.from({length:n},(e,i)=>i);if(late())yield;yield*(function*(){for(let i=0;i<n;i++){if(late())yield;y[i]=(P[3*I[3*i]+1]+P[3*I[3*i+1]+1]+P[3*I[3*i+2]+1])/3;}})();if(late())yield;id.sort((a,b)=>y[b]-y[a]);if(late())yield;
 const J=new(P.length/3>65535?Uint32Array:Uint16Array)(3*n);if(late())yield;const Y=new Float32Array(n);if(late())yield;yield*inTurn(id,function*(i,k){for(let c=0;c<3;c++){if(late8())yield;J[3*k+c]=I[3*i+c];}Y[k]=-y[i];});
 const g=new THREE.BufferGeometry();if(late())yield;yield*(function*(){for(const k in rg.attributes){if(late())yield;g.setAttribute(k,rg.attributes[k]);}})();if(late())yield;g.setIndex(new THREE.BufferAttribute(J,1));if(late())yield;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);if(late())yield;g.userData.find=q=>{let a=0,b=n;while(a<b){const m=(a+b)>>1;if(Y[m]<q)a=m+1;else b=m;}return a;};if(late())yield;return g;
 })());if(late())yield;const rgFar=(yield*(function*(){const g=new THREE.BufferGeometry();if(late())yield;yield*(function*(){for(const k in rg.attributes){if(late())yield;g.setAttribute(k,rg.attributes[k]);}})();if(late())yield;g.setIndex(railGeo.J);if(late())yield;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);if(late())yield;set.prime=[rg,rgBand,g];if(late())yield;return g;})());if(late())yield;
 const ng=(yield*(function*(){const o=new THREE.SphereGeometry(1,40,28);if(late())yield;const p=o.attributes.position.array;if(late())yield;const n=p.length/3;if(late())yield;const r={P:[],N:[],S:[],T:[],I:o.index.array};if(late())yield;yield*(function*(){for(let i=0;i<n;i++){if(late())yield;const x=p[3*i],y=p[3*i+1],z=p[3*i+2];r.P.push(NUC.x+.95*NUC.a*x,NUC.y+.95*NUC.b*y,NUC.z+.95*NUC.c*z);v.set(x/NUC.a,y/NUC.b,z/NUC.c).normalize();r.N.push(v.x,v.y,v.z);r.S.push(0,0,3,0);r.T.push(1,0,0);}})();if(late())yield;r.I=Array.from(r.I);if(late())yield;return pack(r);})());if(late())yield;
 const RHEAD=`
#ifdef attribute
attribute vec4 aS; attribute vec3 aT;
#endif
varying vec4 vS; varying vec3 vO, vGR; varying float vPx; uniform sampler2D uRail; uniform vec4 uMs; ${DEEP}
`;if(late())yield;
 const RMOVE=`vS = aS; float rr = aS.z < 0.5 ? 0.0133 : aS.z < 1.5 ? 0.0042 : 0.0; { vec3 cc = (uSI * modelMatrix * vec4(p, 1.0)).xyz; float px = fxWide(fxClip(cc)) * uFoc.w; vPx = px * 1000.0; if (rr > 0.0) { float least = (aS.z < 0.5 ? 0.62 : 0.5) * px; p += n * max(rr, least); } } vO = p;`;if(late())yield;
 const RLAST=`vGR = normalize(A * aT);`;if(late())yield;
 const RBODY=`
float dl = cDeep(vP), nv = clamp(dot(m.n, V), 0.0, 1.0); if (vS.z > 0.5) dl *= 1.0 - 0.55 * uMs.y;
if (vS.z < 0.5) {
vec2 uv = vec2(fract(vS.x), vS.y / 8.39 + floor(vS.x) * 0.1129); vec2 dx = vec2(dFdx(vS.x), dFdx(vS.y) / 8.39), dy = vec2(dFdy(vS.x), dFdy(vS.y) / 8.39);
vec4 t = textureGrad(uRail, uv, dx, dy); float k = clamp(1.4 - vPx * 0.55, 0.0, 1.0); vec2 e = (t.rg * 2.0 - 1.0) * k;
vec3 up = m.n, s = normalize(vGR), a = cross(up, s); m.n = normalize(up * sqrt(max(1.0 - dot(e, e), 0.05)) + a * e.x * 0.9 + s * e.y * 0.9); m.col = mix(vec3(0.46, 0.245, 0.105), vec3(0.62, 0.40, 0.20), mix(0.5, t.a, k)); m.col *= 0.92 + 0.16 * vS.w; float op = mix(0.86, 0.30 + 0.70 * t.b, k); m.open *= op; m.sun *= mix(1.0, smoothstep(0.35, 0.9, op), k);
m.rough = 0.6; m.wrap = 0.35; vec2 sh = cShade(vP, up); m.sun *= sh.x * dl; m.open *= sh.y * dl;
} else if (vS.z < 1.5) { m.col = vec3(0.40, 0.30, 0.24); float b = 0.5 + 0.5 * sin(vS.y * 1.14 + vS.x * 2.0); m.open *= dl * mix(0.8, 0.55 + 0.45 * b, clamp(1.3 - vPx, 0.0, 1.0)); m.sun *= dl; m.rough = 0.7; }
else if (vS.z < 2.5) { { vec3 e = (vO - vec3(1.3, -17.0, -4.0)) / vec3(3.15, 4.14, 3.1); if (dot(e, e) < 1.0) discard; }
vec4 g1 = texture(uGrain, vec3(vO.xy * 0.62, 4.0)), g2 = texture(uGrain, vec3(vO.yx * 0.17 + 0.37, 4.0)), g3 = texture(uGrain, vec3(vO.xy * 3.1 + 0.1, 4.0)); float k3 = clamp(1.6 - uFoc.w * 0.9, 0.0, 1.0); m.col = mix(vec3(0.032, 0.112, 0.118), vec3(0.092, 0.245, 0.232), clamp(0.45 + 1.1 * (g2.b - 0.5) + 0.7 * (g1.b - 0.5), 0.0, 1.0)); m.col = mix(m.col, vec3(0.075, 0.095, 0.155), 0.5 * smoothstep(0.55, 0.9, g2.b)); m.col *= 1.0 + 0.45 * (g3.b - 0.5) * k3;
m.n = normalize(m.n + vec3(g1.rg - 0.5, 0.0) * 0.38 + vec3(g3.rg - 0.5, 0.0) * 0.35 * k3 + vec3(g2.rg - 0.5, 0.0) * 0.35); m.rough = 0.8; m.wrap = 0.4; m.open *= dl * 0.9; m.sun *= dl * 0.8; { float foot = 1.0 - 0.82 * smoothstep(-21.0, -30.5, vO.y); m.open *= foot; m.sun *= foot; }
} else { vec4 g = texture(uGrain, vec3(vO.xy * 0.55, 4.0)); vec2 c = vO.xy * 3.6; float r = length(fract(c + 0.25 * sin(c.yx * 1.7)) - 0.5); m.col = mix(vec3(0.150, 0.122, 0.355), vec3(0.24, 0.20, 0.46), g.b) * (1.0 - 0.34 * smoothstep(0.20, 0.10, r)); m.n = normalize(m.n + vec3(g.rg - 0.5, 0.0) * 0.8); m.rough = 0.65; m.wrap = 0.4; m.open *= dl; m.sun *= dl; }
`;if(late())yield;
 const uNuc=u1(0);if(late())yield;const track=(geo,more,order)=>{const mat=q=>FX.solid(set,Object.assign({geo,rough:.6,near:1.06,head:RHEAD,move:RMOVE,last:RLAST,body:RBODY,grain:{scale:1,bump:0,tile:5},uniforms:Object.assign({},U,{uRail})},more,q));return plain(add(geo,mat({}),G,order),mat);};if(late())yield;const uRail=u1(MODELS.tex('cell','rail',{repeat:true}));if(late())yield;const rails=track(rg,{},6);if(late())yield;const nucleus=track(ng,{part:uNuc},5);if(late())yield;
 const LIE=[['mito0',-.42,-1.45,-.13,1.15,0,1],['mito1',1.95,-2.55,-.12,-1.25,.05,1],['mito2',.02,-3.75,-.17,1.75,0,1.05],['mito0',2.05,-5.15,-.20,.55,-.05,1],['mito1',-.18,-6.35,-.11,-.95,0,.95],['mito2',1.98,-7.35,-.15,1.35,0,1],['mito1',2.45,-9.75,-.16,.35,0,1],['mito0',-1.35,-9.35,-.2,-.5,0,1],['mito2',.1,-10.9,-.2,.7,0,1],
 ['er',1.15,-1.65,-.55,-.45,0,1],['er',.15,-2.75,-.48,.30,0,.9],['er',1.75,-4.0,-.50,1.15,0,1],['er',.25,-5.15,-.46,-.25,0,1],['er',1.55,-6.3,-.52,.5,0,.95],['golgi',-.35,-8.05,-.30,-.9,0,1],['golgi',-1.0,-7.3,-.55,-.5,.1,.9],['er',1.9,-8.6,-.55,-.7,0,1],['er',.1,-9.8,-.6,.1,0,1],['er',2.4,-11.4,-.7,-.5,0,1]];if(late())yield;
 {const PATH=[0,.1,.2,.3,.4,.5,.6].map(k=>rail.at(S0+k*(S1-S0)/.6,[0,0,0,0,0,0])).concat([.2,.45,.7,1].map(k=>GO.at(k*GO.all,[0,0,0,0,0,0])));if(late())yield;const r=rnd(5531);if(late())yield;const used=LIE.map(l=>[l[1],l[2],l[3],.75]);if(late())yield;const clear=(x,y,z,d)=>used.every(e=>Math.hypot(e[0]-x,e[1]-y,1.3*(e[2]-z))>(e[3]+d)*(used.length<93?1:.62));if(late())yield;const inNuc=(x,y,m)=>Math.hypot((x-NUC.x)/(NUC.a+m),(y-NUC.y)/(NUC.b+m))<1;if(late())yield;
 yield*(function*(){for(let i=0,n=0;i<9000&&n<150;i++){if(late())yield;const y=-1.0-29.5*Math.pow(r(),1.12),d=-y,x=edgeL(d)+.7+(edgeR(d)-edgeL(d)-1.4)*r(),deep=n%5>2,z=deep?-.9-1.3*r()*sm(2,10,d):-.10-.35*r();if(inNuc(x,y,.55)||!clear(x,y,z,.62)||used.length>92&&y>-12.6&&Math.min(...PATH.map(q=>Math.hypot(q[0]-x,q[1]-y)))<1.7)continue;const k=r();LIE.push([deep?'mito':k<.52?'mito'+Math.floor(r()*3):k<.60?'golgi':k<.84?'er':'mito',x,y,z,r()*3.14,(r()-.5)*.3,.85+.3*r()]);used.push([x,y,z,.70]);n++;}})();}if(late())yield;
 const FEET=[];if(late())yield;{let N=null;if(late())yield;try{N=MODELS.arr('carpet','near');}catch(e){N=null;}if(late())yield;if(N)yield*(function*(){for(let i=0;i<N.length;i+=4){if(late())yield;if(Math.abs(N[i+2]-1)+Math.abs(N[i+3]+3.5)<.01&&N[i+1]>-1.3&&N[i+1]<-.42)FEET.push([N[i],N[i+1]]);}})();}if(late())yield;
 const uFeet=u1(1);if(late())yield;const feet=(yield*copies.bits(MODELS.geo('cell','basal',0),Math.max(1,FEET.length),4,{order:4,part:uFeet}));if(late())yield;yield*inTurn(FEET,function*([x,z],i){feet.P.set([x,0,z,.001],4*i);q1.setFromAxisAngle(V3(0,0,1),.16*Math.sin(x*9.1));feet.Q.set([q1.x,q1.y,q1.z,q1.w],4*i);feet.C.set([255,246,235,128],4*i);});feet.n=FEET.length;if(late())yield;feet.sent();if(late())yield;
 const NEW=[];if(late())yield;{const r=rnd(4099);if(late())yield;yield*(function*(){for(let i=0;i<260;i++){if(late())yield;NEW.push({k:r()<.82?1+Math.floor(r()*12):0,u:r(),v:.10+.22*r(),shell:i%5===2?1:0,side:r()<.5?1:-1,off:.05+.16*r()*r(),a:r()*6.28,tilt:r()-.5});}})();}if(late())yield;
 const PARTS=['parcel','shell'].map(k=>[0,1].map(l=>copies(MODELS.geo('cell',k,l),l?220:24,4,{order:3,emi:k==='parcel'?FX.lin(INF_DATA.colours.carry).map(x=>x*.22):[.05,.012,.018]})));if(late())yield;
 function parts(full,x,y,w,t){
 for(const p of PARTS)for(const o of p)o.n=0;
 if(full>0)for(let i=0;i<NEW.length;i++){const T=NEW[i],on=sm(i/NEW.length*.85,i/NEW.length*.85+.15,full);if(on<=0)continue;const c=RAILS[T.k],uu=((T.u-T.v*t/c.all)%1+1)%1;c.at(uu*c.all,o6);const l=Math.hypot(o6[3],o6[4]),px=o6[0]-o6[4]/l*T.side*T.off,py=o6[1]+o6[3]/l*T.side*T.off;if(Math.abs(px-x)>2.4*w||Math.abs(py-y)>1.5*w||py>-.09)continue;const o=PARTS[T.shell][w<.5&&PARTS[T.shell][0].n<24?0:1],j=4*o.n;if(o.n>=220)continue;o.n++;o.P[j]=px;o.P[j+1]=py;o.P[j+2]=o6[2]+.06;o.P[j+3]=.001*on*sm(0,.03,uu)*sm(1,.97,uu)*(1+2.2*sm(1.0,5,w));q1.setFromAxisAngle(w3.set(0,0,1),T.a+.3*Math.sin(t*.4+i));q2.setFromAxisAngle(w3.set(1,0,0),T.tilt);q1.multiply(q2);o.Q[j]=q1.x;o.Q[j+1]=q1.y;o.Q[j+2]=q1.z;o.Q[j+3]=q1.w;o.C[j]=o.C[j+1]=o.C[j+2]=255;o.C[j+3]=128;}
 for(const p of PARTS)for(const o of p)o.sent();
 }
 const LAY={};if(late())yield;const KINDS={mito0:[1,12,40],mito1:[1,12,40],mito2:[1,12,40],mito:[4,24,70],er:[2,14,50],golgi:[1,5,20]};if(late())yield;yield*(function*(){for(const k in KINDS){if(late())yield;LAY[k]=KINDS[k].map((n,l)=>copies(MODELS.geo('cell',k,l),n,4,{order:4}));}})();if(late())yield;
 LIE.splice(LIE.findIndex(l=>l[0]==='er'&&l[1]===2.4),1);if(late())yield;
 yield*(function*(){for(const l of LIE){if(late())yield;q1.setFromAxisAngle(V3(1,0,0),l[5]);q2.setFromAxisAngle(V3(0,0,1),l[4]).multiply(q1);l.q=[q2.x,q2.y,q2.z,q2.w];const a=Math.abs(Math.sin(l[1]*12.9+l[2]*7.7));const er=l[0]==='er',mi=l[0][0]==='m';l.c=er?[214-24*a,236-20*a,222-20*(1-a),255*a]:mi?[232-20*a,222-26*a,226-20*a,255*a]:[246,250-14*a,208,255*a];}})();if(late())yield;
 function lie(x,y,w){
 for(const k in LAY)for(const o of LAY[k])o.n=0;
 for(const l of LIE){const d=Math.max(Math.abs(l[1]-x)*.56,Math.abs(l[2]-y));if(d>1.35*w+1.3)continue;const A=LAY[l[0]],big=1/w,L_=big>.55&&w>.2&&d<1.0*w+.8&&A[0].n<KINDS[l[0]][0]?0:A[2]&&big<.42?2:1,o=A[L_],j=4*o.n;if(o.n>=KINDS[l[0]][L_])continue;o.n++;o.P[j]=l[1];o.P[j+1]=l[2];o.P[j+2]=l[3];o.P[j+3]=.001*l[6];for(let c=0;c<4;c++){o.Q[j+c]=l.q[c];o.C[j+c]=l.c[c];}}
 for(const k in LAY)for(const o of LAY[k])o.sent();
 }
 const BOX=[[.24,.16,.13],[.70,.46,.32],[1.75,1.1,.60],[4.2,2.6,1.2],[8.8,5.6,2.6]];if(late())yield;const TS=MODELS.meta('virus').tiles;if(late())yield;const railTex=(yield*(function*(){const n=64;if(late())yield;const D=new Float32Array(4*n*RAILS.length);if(late())yield;const o=[0,0,0,0,0,0];if(late())yield;yield*inTurn(RAILS,function*(c,i){for(let k=0;k<n;k++){if(late8())yield;c.at(c.all*k/(n-1),o);D.set([o[0],o[1],o[2],c.all],4*(i*n+k));}});const t=new THREE.DataTexture(D,n,RAILS.length,THREE.RGBAFormat,THREE.FloatType);if(late())yield;t.minFilter=t.magFilter=THREE.NearestFilter;if(late())yield;t.needsUpdate=true;if(late())yield;return t;})());if(late())yield;
 const TRAF=[];if(late())yield;{const r=rnd(881);if(late())yield;yield*(function*(){for(let i=0;i<96;i++){if(late())yield;const long=r()<.62,k=long?1+Math.floor(r()*12):13+Math.floor(r()*6),dir=r()<.6?1:-1;TRAF.push({k,u:r(),v:dir*(.22+.34*r()),r:.034+.040*r(),side:r()<.5?1:-1,s:r()});}})();}if(late())yield;
 const N1=24;if(late())yield;const NA=50;if(late())yield;const NM=150;if(late())yield;const NB=2300;if(late())yield;const NC=330;if(late())yield;const RB=MODELS.arr('cell','ribo');if(late())yield;const ERS=LIE.filter(l=>l[0]==='er').slice(0,9);if(late())yield;const NR=ERS.length*RB.length/4;if(late())yield;const NN=N1+NA+NM+NB+NC+TRAF.length;if(late())yield;
 const dust=n=>FX.beads(set,n,{rough:.68,wrap:.4,split:false,order:3,minPx:.7,glow:1.5,uniforms:Object.assign({},U,UA,{uTiles:u1(MODELS.tex('virus','tiles')),uRails:u1(railTex),uBx:{value:BOX.map(b=>V4(b[0],b[1],b[2],1))},uBub:u1(V4(0,0,0,.08))}),
 fhead:'uniform highp sampler2DArray uGrain;',head:`varying vec4 vTl; uniform sampler2D uTiles; ${DEEP}
#ifdef attribute
uniform vec4 uBx[5], uBub, uMs; uniform highp sampler2D uRails;
vec4 cRail(float i, float u) { float x = clamp(u, 0.0, 1.0) * 63.0, a = floor(min(x, 62.0)); return mix(texelFetch(uRails, ivec2(int(a), int(i)), 0), texelFetch(uRails, ivec2(int(a) + 1, int(i)), 0), x - a); }
#endif
`,
 move:`{ float cls = floor(iAux.x * 255.0 + 0.5), kd = floor(iAux.y * 255.0 + 0.5), s = iAux.z, dx = iAux.w, now = uMs.z, an = s * 6.283 + 0.16 * sin(now * 0.7 + dx * 50.0); shade = 1.0; float px = uFoc.w / 420.0; vec3 tr = vec3(sin(now * 1.1 + s * 80.0) + 0.6 * sin(now * 2.3 + dx * 90.0), sin(now * 1.3 + dx * 70.0) + 0.6 * sin(now * 1.9 + s * 60.0), 0.0);
if (cls > 0.5 && cls < 5.5) { vec4 bx = uBx[int(cls) - 1]; if (bx.w < 0.01) on = 0.0; vec3 c = vec3(uFoc.xy, uFoc.z - 0.42 * bx.z), h = (fract(P - c / bx.xyz + 0.5) - 0.5), e = abs(h); float ell = length(e.xy * 2.0) + 0.22 * (dx - 0.5); P = c + h * bx.xyz + tr * (cls < 2.5 ? 0.0014 : cls < 4.5 ? 0.003 : 0.012); r *= (1.0 - smoothstep(0.44, 0.5, max(e.x, e.y))) * (1.0 - smoothstep(0.80, 1.0, ell) * step(cls, 4.5)) * smoothstep(0.0, 1.0, bx.w * 1.6 - 0.6 * s) * smoothstep(-0.5, -0.44, h.z);
vec3 q = P - uBub.xyz; float l = max(length(q), 1e-4), R1 = uBub.w; if (l < 4.0 * R1) P = uBub.xyz + q / l * pow(l * l * l + R1 * R1 * R1, 0.33333); if (P.z > -r - 0.001) { float back = max(smoothstep(1.5, 1.2, length(P.xy - uBub.xy) / R1), smoothstep(1.35, 0.95, length((P.xy - uFoc.xy) / vec2(1.7, 1.0)) / uFoc.w)); P.z = mix(P.z, -r - 0.001 - 0.3 * bx.z * dx * dx, back); }
if (cls > 4.5) P.z = min(P.z, -r - 0.004 - 0.35 * dx * step(-r, P.z)); if (cls > 4.5) r *= smoothstep(1.05, 1.6, length(P - uBub.xyz) / (uBub.w + r + 1e-5)); P.y = min(P.y, -0.012 - r); vec2 b = vec2(abs(P.x) / 0.36, -P.y / 0.35); if (max(b.x, b.y) < 0.93 + 0.14 * dx && P.z > -0.19 && cls < 4.5) r = 0.0; vec3 nq = (P - vec3(${NUC.x.toFixed(2)}, ${NUC.y.toFixed(2)}, ${NUC.z.toFixed(2)})) / vec3(3.3, 4.47, 3.3); if (dot(nq, nq) < 1.0) r = 0.0;
shade = mix(0.50, 1.0, exp(min(P.z, 0.0) / (0.45 * bx.z))); }
else if (cls > 5.5) { float u = P.y, v = iPos.z; vec4 a = cRail(P.x, 0.0); u = fract(u + v * now / a.w); vec4 c0 = cRail(P.x, u), c1 = cRail(P.x, u + 0.012), c2 = cRail(P.x, u - 0.012); vec3 T = normalize(c1.xyz - c2.xyz), N = normalize(vec3(-T.y, T.x, 0.0)); { P = c0.xyz + N * ((dx > 0.5 ? 1.0 : -1.0) * (0.047 + r)); shade = mix(0.35, 1.0, exp(P.z / 0.9)); r *= smoothstep(1.0, 1.25, length(P - uBub.xyz) / (uBub.w + r + 1e-5)); r *= smoothstep(0.0, 0.03, u) * smoothstep(1.0, 0.97, u); }
if (P.y > -0.02 - r) r = 0.0; }
{ vec3 q = (uSI * modelMatrix * vec4(P, 1.0)).xyz; float d = length(q - fxSeat()); r *= smoothstep(1.25, 1.7, d); shade *= cDeep(q) * (1.0 - 0.60 * uMs.y); vec2 sh = cShade(q, vec3(0.0, 0.0, 1.0)); shade *= mix(1.0, sh.x, 0.5); }
if (r < 1e-5) on = 0.0; vTl = vec4(kd > 15.5 ? -1.0 : mod(kd, 4.0), kd > 15.5 ? s : floor(kd / 4.0), cos(an), sin(an)); }`,
 body:`if (vTl.x >= 0.0) { vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), vF) + vec3(1e-5, 0.0, 0.0)), Y = cross(vF, X); vec2 w = vec2(vTl.z * vQ.x - vTl.w * vQ.y, vTl.w * vQ.x + vTl.z * vQ.y); vec4 t = texture2D(uTiles, (vTl.xy + clamp(vec2(0.5 + 0.5 * w.x, 0.5 - 0.5 * w.y), 0.01, 0.99)) * 0.25); a = t.a; if (a < 0.03) discard; vec2 e = t.rg * 2.0 - 1.0; vec2 o = vec2(vTl.z * e.x + vTl.w * e.y, -vTl.w * e.x + vTl.z * e.y); m.n = normalize(X * o.x + Y * o.y + vF * sqrt(max(1.0 - dot(e, e), 0.02))); m.open *= t.b; m.sun *= t.b; m.emi = vec3(0.0); }
else { vec3 q = N; vec4 g = texture(uGrain, vec3(vec2(atan(q.x, q.z) * 0.62 + vTl.y * 7.0, q.y * 0.8), 4.0)); float k = clamp(vPxr * 0.03 - 0.2, 0.0, 1.0); m.n = normalize(N + vec3(g.rg - 0.5, 0.0) * 1.3 * k); m.col *= 1.0 + (0.9 * (g.b - 0.5)) * k; m.open *= 0.62 + 0.38 * N.y; }`});if(late())yield;
 const crowd=dust(NN);if(late())yield;const ribs=dust(NR);if(late())yield;const UPTO=[0,0,0,0,0,0,0];if(late())yield;
 {const r=rnd(6007);if(late())yield;const PAL=['#3f7f80','#4a8c86','#35707a','#5a968a','#3a6f86','#6a9a86'].map(sq);if(late())yield;const DUSK=['#55618f','#6a6796','#4a6d8c','#7a6d92','#548082'].map(sq);if(late())yield;const BAL=['#b88a72','#a87a86','#8d83b4','#c09a78','#7aa39a'].map(sq);if(late())yield;const KD=[2,3,4,5,6,7,8,9,10,11,15];if(late())yield;const cr=[];if(late())yield;
 const put=(p,rad,c,lit,cls,kd,s,d)=>cr.push([p[0],p[1],p[2],rad,c[0],c[1],c[2],255*lit,cls,kd,255*s,255*d]);if(late())yield;const pick=(P,q)=>P[Math.floor(q*P.length)%P.length];if(late())yield;const tone=(c,q)=>c.map(x=>x*q);if(late())yield;
 yield*(function*(){for(let n=0;n<N1;n++){if(late())yield;const k=KD[Math.floor(Math.pow(r(),.9)*11)];put([r(),r(),r()],TS[k]*.001,tone(r()<.74?pick(PAL,r()):pick(DUSK,r()),.74+.26*r()),0,1,k,r(),r());}})();if(late())yield;
 yield*(function*(){for(let n=0;n<NA;n++){if(late())yield;const k=KD[Math.floor(Math.pow(r(),.8)*11)];put([r(),r(),r()],TS[k]*.001,tone(r()<.78?pick(PAL,r()):pick(DUSK,r()),.72+.28*r()),0,2,k,r(),r());}})();if(late())yield;
 yield*(function*(){for(let n=0;n<NM;n++){if(late())yield;const k=KD[Math.floor(Math.pow(r(),1.1)*11)];put([r(),r(),r()],Math.max(.0058,TS[k]*.001),tone(r()<.72?pick(PAL,r()):pick(DUSK,r()),.70+.28*r()),0,3,k,r(),r());}})();if(late())yield;
 yield*(function*(){for(let n=0;n<NB;n++){if(late())yield;const k=r()<.5?Math.floor(r()*4):KD[Math.floor(r()*6)];put([r(),r(),r()],Math.max(.0075,TS[k]*.001),tone(k<2?pick(DUSK,r()):pick(PAL,r()),.70+.26*r()),0,4,k,r(),r());}})();if(late())yield;
 yield*(function*(){for(let n=0;n<NC;n++){if(late())yield;put([r(),r(),r()],.026+.052*Math.pow(r(),2.2),tone(pick(BAL,r()),.7+.3*r()),0,5,16,r(),r());}})();if(late())yield;
 yield*(function*(){for(const q of TRAF){if(late())yield;put([q.k,q.u,q.v],q.r,tone(pick(BAL,q.s),.92),0,6,16,q.s,q.side>0? .8:.2);}})();if(late())yield;
 yield*(function*(){for(const l of ERS){if(late())yield;q1.set(...l.q);for(let n=0;n<RB.length;n+=4){if(late8())yield;v.set(RB[n],RB[n+1],RB[n+2]).multiplyScalar(.001*l[6]).applyQuaternion(q1);const q=RB[n+3];put([v.x+l[1],v.y+l[2],v.z+l[3]],.0125,tone(DUSK[1],.85+.15*q),0,0,Math.floor(q*2),q,(q*7.7)%1);}}})();if(late())yield;
 const lay=(o,list)=>{list.forEach((c,i)=>{o.at.iPos.set([c[0],c[1],c[2],c[3]],4*i);o.at.iCol.set([c[4],c[5],c[6],c[7]],4*i);o.at.iAux.set([c[8],c[9],c[10],c[11]],4*i);});o.sent();};if(late())yield;lay(ribs,cr.filter(c=>c[8]===0));if(late())yield;const some=cr.filter(c=>c[8]>0).sort((a,b)=>b[8]-a[8]);if(late())yield;lay(crowd,some);if(late())yield;yield*(function*(){for(let k=1;k<7;k++){if(late())yield;UPTO[k]=some.filter(c=>c[8]>=k).length;}})();}if(late())yield;
 const cU=crowd.material.uniforms;if(late())yield;G.add(crowd);if(late())yield;G.add(ribs);if(late())yield;
 const NL=130;if(late())yield;const lights=FX.glow(set,NL+8,{light:1,fall:9,uniforms:Object.assign({},U,UA),head:'#ifdef attribute\nuniform vec4 uAcid, uMs;\n#endif\n',move:`if (iPos.w < 0.0) { float s = iPos.z, now = uMs.z, k = fract(s * 7.13 + now * (0.10 + 0.10 * s)), th = P.x + 0.35 * sin(now * 0.4 + s * 50.0), fi = P.y + 0.3 * sin(now * 0.31 + s * 90.0), R = mix(63.0, 53.0, k) + 4.0 * uAcid.x; P = vec3(R * cos(th), R * sin(th) * vec2(cos(fi), -abs(sin(fi)) - 0.05)); r = 1.5 + 1.1 * fract(s * 3.7); if (P.x > 30.0 && length(P.yz) < 34.0) r = 0.0; light *= smoothstep(s * 0.7, s * 0.7 + 0.3, uAcid.x) * smoothstep(0.0, 0.15, k) * smoothstep(1.0, 0.6, k); }`});if(late())yield;
 {const r=rnd(17);if(late())yield;const A=lights.at;if(late())yield;const a=sq('#ffe56a');if(late())yield;yield*(function*(){for(let i=0;i<NL;i++){if(late())yield;A.iPos.set([r()*3.1,r()*6.28,(i+r())/NL,-1],4*i);A.iCol.set([a[0],a[1],a[2],120+100*r()],4*i);}})();if(late())yield;const c=sq(INF_DATA.colours.carry);if(late())yield;yield*(function*(){for(let i=0;i<8;i++){if(late())yield;A.iCol.set([c[0],c[1],c[2],0],4*(NL+i));}})();if(late())yield;lights.sent();if(late())yield;B.add(lights);}if(late())yield;
 const HANDQ=Qn().setFromEuler(new THREE.Euler(.532,-.06,0));if(late())yield;const qV0=qB.clone().invert().multiply(HANDQ).multiply(qR.clone().invert());if(late())yield;const qV=Qn();if(late())yield;const qI=Qn();if(late())yield;const o6=[0,0,0,0,0,0];if(late())yield;const fe=[0,0,0];if(late())yield;const ff=[0,0,0];if(late())yield;const C=V3();if(late())yield;const D=[Math.cos(AX),Math.sin(AX)];if(late())yield;
 const nz=(t,s)=>(Math.sin(t*.83+s)+.7*Math.sin(t*1.37+2.1*s)+.5*Math.sin(t*2.29+3.7*s))/1.6;if(late())yield;
 const r0=Array.from({length:8},(_,k)=>{const q=Qn().set(RODS[8*k+3],RODS[8*k+4],RODS[8*k+5],RODS[8*k+6]).premultiply(qR);if(v.set(0,1,0).applyQuaternion(q).x<0)q.multiply(Qn().setFromAxisAngle(V3(1,0,0),Math.PI));return{p:V3(RODS[8*k],RODS[8*k+1],RODS[8*k+2]).applyQuaternion(qR),q,l:RODS[8*k+7]};});if(late())yield;const rp=V3();if(late())yield;const rq=Qn();if(late())yield;const Y=V3(0,1,0);if(late())yield;const TM=new THREE.Matrix4();if(late())yield;const eye2=V3();if(late())yield;
 const AN={walker:[0,0,0],pump:[0,0,0]};if(late())yield;const sign=(o,x,y,z)=>{w.set(x,y,z).applyQuaternion(G.quaternion).multiplyScalar(L.k).add(G.position);o[0]=w.x;o[1]=w.y;o[2]=w.z;};if(late())yield;
 const name=(k,a,b,minor)=>({text:()=>[T('lbl.cell.'+k),T('lbl.cell.'+k+'.is')],at:k,minor,alpha:S=>{const at=S.trip_at||0;return sm(a,a+.6,at)*(1-sm(b,b+.5,at));}});if(late())yield;
 const mood={top:'#22474a',low:'#0d1e21',pool:'#3a7577',size:1.0,up:.26};if(late())yield;
 return Object.assign(set,{params:{cell_ride:0,cell_acid:0,cell_melt:0,cell_go:0,cell_full:0,trip_at:0},mood,
 update(S,t){
 if(!L.put(S))return;f.uDeep.value=1;{const at=S.trip_at||0,on=FX.u.uHs.value>.5&&(at<MARK.gulp-1||at>MARK.out);if(on!==isPlain){isPlain=on;for(const[e,m,q]of PLAIN)e.material=on?q:m;}}
 const at=S.trip_at||0,P=TRIP.pose(at),W0=L.w*1e6,fx=(P.f[0]-L.o.at[0])*1e6,fy=(P.f[1]-L.o.at[1])*1e6,fz=(P.f[2]-L.o.at[2])*1e6,u=S.cell_ride,acid=S.cell_acid,melt=S.cell_melt,go=even(c01(S.cell_go*2));
 U.uFoc.value.set(fx,fy,fz,W0);
 const tau=even(u),s=read(way,tau),q=read(legs,tau),M=8.64*even(c01(melt/.7)),x=3.64*even(c01((melt-.7)/.3));
 foot(0,q,fe);foot(1,q,ff);const lead=.5*(fe[0]+ff[0]),up=.5*(fe[1]+ff[1]);
 U.uFoot.value[0].set(fe[0]+.3*nz(t,1),fe[1],fe[2]);U.uFoot.value[1].set(ff[0]+.3*nz(t,2),ff[1],ff[2]);U.uRing.value[0].set(.58*fe[0]+.6*nz(t,3),.35*fe[1]+.5*nz(t,5),.4*fe[2]+.5*nz(t,6),.016*fe[0]);U.uRing.value[1].set(.58*ff[0]+.6*nz(t,4),.35*ff[1]+.5*nz(t,7),.4*ff[2]+.5*nz(t,8),.016*ff[0]);
 rail.at(S0+s+.034,o6);const tx=o6[3],ty=o6[4],nx=-ty,ny=tx,lx=o6[0],ly=o6[1],sway=.0010*(.30*lead),rise=.001*(.5*up);
 q1.setFromAxisAngle(w.set(0,0,1),Math.atan2(ty,tx)+.012*nz(t*.8,2));hero.P[0]=lx+nx*(.0125+rise)+tx*sway;hero.P[1]=ly+ny*(.0125+rise)+ty*sway;hero.P[2]=-.012;hero.P[3]=.001;hero.Q[0]=q1.x;hero.Q[1]=q1.y;hero.Q[2]=q1.z;hero.Q[3]=q1.w;{const l=W0<.07?0:W0<.24?1:2;heroes.forEach((o,k)=>{if(k){o.P.set(hero.P);o.Q.set(hero.Q);}o.sent();o.e.visible=k===l&&W0<2&&!(W0<.03&&acid>.9);});}
 foot(0,q-14,fe);foot(1,q-14,ff);const lag=.5*(fe[0]+ff[0]),rb=65.5+8.5*sm(.1,1,acid),hold=sm(MARK.gulp,MARK.gulp+1.6,at),high=.1165+(rb-65.5)*.001+.0010*nz(t*.7,4)*hold,back=-.034+.0010*(.55*lag)+.0016*nz(t*.6,9)*hold;
 C.set(lx+nx*high+tx*back,ly+ny*high+ty*back,0);C.x=mix(0,C.x,hold);C.y=mix(-.08,C.y,hold);B.position.copy(C);const rock=.02*nz(t*.6,1)*hold*(1-acid);q1.setFromAxisAngle(w.set(0,0,1),rock);B.quaternion.copy(qB).premultiply(q1);
 const lay=sm(.12,1,.75*tau+.25*sm(0,.6,acid));qV.copy(qV0).slerp(qI.identity(),lay);eul.set(.035*nz(t*.7,2)*(1-acid),.035*nz(t*.6,6)*(1-acid),.03*nz(t*.5,8)*(1-acid));qV.premultiply(q1.setFromEuler(eul));U.uVQ.value.set(qV.x,qV.y,qV.z,qV.w);
 const wide=x/3.64,F=sm(4.5,6.5,M),gap=mix(18.8-1.1*sm(2.7,3.5,M),4.35,F),open=sm(7.5,8.64,M),rest=1-.42*open-.10*sm(0,1,wide),D_=(18.8-gap)*.54*rest,Bv=(18.8-gap)*.46*rest,xv=mix(0,rb-67.8,sm(.25,1,acid))+1.2*nz(t,3)*.4*(1-F),sig=12.5+5*sm(7.4,8.64,M)+4*wide,Z=fat.S;U.uV.value.set(xv,49,45.7,Bv);U.uW.value.set(rb,D_,sig,F);
 Z.xv=xv;Z.rb=rb;Z.D=D_;Z.V=Bv;Z.sg=sig;Z.dia=sm(6.55,7.1,M);Z.rn=M>6.55?4.4*sm(6.55,7.3,M):-1;Z.rp=M>7.5?4.6*sm(7.5,8.64,M)+12*sm(0,.75,wide):-1;Z.pin=.96*sm(7.2,7.5,M)*(1-sm(.4,2.6,Z.rp));
 {let h=2.6,xm=0,rl=0;if(Z.rn>=0){for(let i=0;i<4;i++){rl=Math.max(Z.rn+h-FT,Z.rp>=0?Z.rp+h+FT:0);fat.prof(rl);h=fat.o[0]+FT;xm=fat.o[1];}Z.rn=Math.max(Z.rn,rl-h+FT);U.uL.value.set(rl,h,xm,1+.01*Math.min(1,fat.half(rl-.5*(h+2.3))/(.866*(h+2.3))));}else{fat.prof(0);U.uL.value.set(0,2.6,fat.o[1],0);}}
 const stage=Math.max((1-sm(.024,.046,W0))*sm(.8,1,acid),at<MARK.walk+3.8?1-sm(.033,.085,W0):0),shut=W0<.03&&acid>.9,lit=.5*sm(7.6,8.64,M)+.5*sm(0,.35,wide),each=(1-sm(.025,.036,W0))*sm(.95,1,acid);fat.show(each>.01);if(each>.01)fat.lay(sm(0,.8,each),t);
 const cut=mix(70,0,sm(.12,.95,acid));U.uCt.value.set(cut,sm(.5,1,acid),acid,1-sm(MARK.gulp+.2,MARK.gulp+2.7,at));UA.uAcid.value.set(acid,stage,lit,sm(.7,1,each));U.uMs.value.set(M,stage,t,lit);
 const near=Math.abs(fx-C.x)+Math.abs(fy-C.y)<3*W0+.3;B.visible=near&&W0<3&&at>=MARK.gulp&&at<MARK.gate;v.set(D[0]*xv*.001+C.x,D[1]*xv*.001+C.y,0).applyQuaternion(G.quaternion).multiplyScalar(L.k).add(G.position);U.uVC.value.set(v.x,v.y,v.z,(near? .063:1e-5)*L.k);
 if(B.visible){eye.set(-v.x,-v.y,3.6-v.z).normalize();q2.copy(G.quaternion).multiply(B.quaternion).multiply(qV).invert();eye.applyQuaternion(q2);sort(sm(.25,1,acid),acid>.01,cut,W0);}
 skinGeo.setDrawRange(0,skinGeo.userData.start[cut<40?5:4]);
 for(let k=0;k<PUMP.length;k++){const[th,fi]=PUMP[k],j=4*k,st=Math.sin(th),ct=Math.cos(th);w.set(ct,st*Math.cos(fi),st*Math.sin(fi));pumps.P[j]=rb*w.x;pumps.P[j+1]=rb*w.y;pumps.P[j+2]=rb*w.z-(Math.abs(Math.sin(fi))<.3?7:0);pumps.P[j+3]=Math.max(1e-3,sm(MARK.gulp+.1+.12*k,MARK.gulp+.9+.12*k,at));q1.setFromUnitVectors(Y,w);pumps.Q[j]=q1.x;pumps.Q[j+1]=q1.y;pumps.Q[j+2]=q1.z;pumps.Q[j+3]=q1.w;}pumps.n=shut?0:PUMP.length;pumps.sent();rails.visible=!shut;
 const LA=lights.at;let gone=at>=MARK.gate-8&&at<MARK.out+1.8||at>=MARK.out+1.8;for(let k=0;k<8;k++){
 const R=r0[k],e=c01((x-.15-.36*k)/1.0),a=uRodP(k,R,e,go,t);U.uRp.value[k].set(rp.x,rp.y,rp.z,gone?0:.001*(1+.7*sm(.35,.7,W0)));U.uRq.value[k].set(rq.x,rq.y,rq.z,rq.w);
 const j=4*(NL+k);v.copy(rp).sub(C).applyQuaternion(q2.copy(B.quaternion).invert()).multiplyScalar(1000);LA.iPos[j]=v.x;LA.iPos[j+1]=v.y;LA.iPos[j+2]=v.z;LA.iPos[j+3]=Math.max(30,60*W0)*(1+.6*sm(.35,.7,W0));LA.iCol[j+3]=gone?0:(30+70*sm(.25,.6,W0))*a;}
 lights.geometry.attributes.iPos.needsUpdate=lights.geometry.attributes.iCol.needsUpdate=true;{const on=!gone&&at>MARK.gulp-5.7&&cut<69,l=FX.u.uHs.value>.5?1:W0<.07?2:0;for(let k=0;k<3;k++)rods[k].visible=on&&k===l;}
 let n=0;for(const T of TRAF){if(n>=24)break;const c=RAILS[T.k],uu=((T.u+T.v*t/c.all)%1+1)%1;c.at(uu*c.all,o6);if(Math.abs(o6[0]-fx)>2.4*W0||Math.abs(o6[1]-fy)>1.5*W0||W0>.95)continue;const dir=T.v>0?1:-1,j=4*n++,l=Math.hypot(o6[3],o6[4]),sx=-o6[4]/l*T.side,sy=o6[3]/l*T.side;v.set(o6[3]*dir,o6[4]*dir,o6[5]*dir);w.set(sx,sy,0).addScaledVector(v,-(v.x*sx+v.y*sy)).normalize();const M4=TM.makeBasis(v,w,eye2.crossVectors(v,w));q1.setFromRotationMatrix(M4);others.P[j]=o6[0]+sx*.0125+v.x*.034;others.P[j+1]=o6[1]+sy*.0125+v.y*.034;others.P[j+2]=o6[2];others.P[j+3]=.001*(1-sm(.6,.95,W0));others.Q[j]=q1.x;others.Q[j+1]=q1.y;others.Q[j+2]=q1.z;others.Q[j+3]=q1.w;others.C[j+3]=255*T.s;}others.n=n;others.sent();
 uFeet.value=at>=MARK.out?sm(.24,.60,W0):sm(.10,.16,W0);feet.e.visible=feet.n>0&&fy>-2.6-1.2*W0&&uFeet.value>.004;
 if(shut){for(const k in LAY)for(const o of LAY[k])o.e.visible=false;}else lie(fx,fy,W0);parts(S.cell_full,fx,fy,W0,t);const BX=cU.uBx.value;BX[0].w=1-sm(.05,.095,W0);BX[1].w=1-sm(.15,.27,W0);BX[2].w=1-sm(.36,.66,W0);BX[3].w=1-sm(.9,1.6,W0);BX[4].w=1-sm(4,7,W0);{let k=6;for(let i=4;i>=0;i--)if(BX[i].w>.01&&!(i===3&&W0<.045))k=i+1;crowd.geometry.instanceCount=UPTO[k];}ribs.visible=W0>.16&&W0<2.8;cU.uBub.value.set(C.x,C.y,0,near?(rb+10)*.001:0);{const far=W0>.8;if(far){rails.geometry=rgFar;rgFar.setDrawRange(0,rgFar.index.count-(fy>-1-1.2*W0?0:railGeo.jEnd-railGeo.jActin));}else{const h=1+1.7*(3.6*W0+Math.min(4.6,1.2+26*W0)),a=rgBand.userData.find(-fy-h),b=rgBand.userData.find(-fy+h);rails.geometry=rgBand;rgBand.setDrawRange(3*a,3*(b-a));}}{const own=at<MARK.gate-13.4?1:sm(MARK.out,MARK.out+2,at);uNuc.value=V_CORE?sm(4.7,5.6,W0):sm(.8,1.3,W0);nucleus.visible=uNuc.value>.003;}
 sign(AN.walker,hero.P[0]+.026*nx+.010*tx,hero.P[1]+.026*ny+.010*ty,.012);{const p=v.fromArray(pumps.P,8).multiplyScalar(1.09e-3).applyQuaternion(B.quaternion).add(C);sign(AN.pump,p.x,p.y,p.z);}
 },anchors:{origin:[0,0,0],walker:()=>AN.walker,pump:()=>AN.pump},labels:[name('walker',MARK.walk,MARK.walk+3),name('pump',MARK.pump,MARK.pump+2.1,true)],cam:{default:[0,0,3.6,0,0,0]}});
 function uRodP(k,R,e,g,t){
 const V=U.uV.value,Lp=U.uL.value,d0=(7-k)*15,fan=[[2,0],[25,-7],[-24,-11],[47,5],[-46,-4],[14,-16],[-13,4],[36,-20]][k];v.copy(R.p).applyQuaternion(qV);v.x+=V.x;{const c=1-c01(U.uCt.value.x/70);v.z=mix(v.z,.62*v.z-11,c);}rq.copy(R.q).premultiply(qV);
 if(e>0){const a=e*e*(3-2*e),X0=v.x,X1=Lp.z+74+d0,k1=sm(0,.42,a),k2=sm(.55,1,a);v.x=mix(X0,X1,Math.pow(a,1.25));v.y=v.y*(1-k1)+fan[0]*k2;v.z=v.z*(1-k1)+fan[1]*k2;q1.setFromAxisAngle(w.set(0,0,1),-Math.PI/2);rq.slerp(q1,sm(0,.4,a));q1.setFromAxisAngle(w.set(0,0,1),-.007*fan[0]*k2);rq.premultiply(q1);}
 rp.copy(v).multiplyScalar(.001).applyQuaternion(B.quaternion).add(C);rq.premultiply(B.quaternion);
 if(g>0){const b=sm(0,.22,g);GO.at(file(k,g),o6);const a=2.4*k,wob=.02*(1-g)*nz(t,k);w.set(o6[0]+.03*Math.cos(a)*g+wob,o6[1],o6[2]+.03*Math.sin(a)*g+wob);rp.lerp(w,b);v.set(o6[3]+.22*nz(t*.7,k),o6[4],o6[5]+.22*nz(t*.6,k+5)).normalize();q1.setFromUnitVectors(Y,v);q2.setFromAxisAngle(Y,k);q1.multiply(q2);rq.slerp(q1,sm(0,.3,g));}
 return e;
 }
});
SETS.cell.prep=ms=>MODELS.prep('virus cell',ms);
SETS.cell.world={unit:1e-6,at:WORLD.SITE,lw:[-4.6,-4.7,-12,-12],near:3.2e-5,when:[[0,MARK.slime-1.35,0,.3],[MARK.land-.7,MARK.gate-3.2,.3,.5],[MARK.out,999,1.2]]};
SETS.core=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('core');if(late())yield;const f=Object.assign(FX.of(set),{panel:true});if(late())yield;const L=TRIP.level(set,SETS.core.world);if(late())yield;const G=L.g;if(late())yield;const M=MODELS.meta('core');if(late())yield;const arr=n=>MODELS.arr('core',n);if(late())yield;const geo=(n,l)=>MODELS.geo('core',n,l);if(late())yield;const lin=FX.lin;if(late())yield;
 const v1=x=>({value:x});if(late())yield;const sm=x=>(x<=0?0:x>=1?1:x*x*(3-2*x));if(late())yield;const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};if(late())yield;
 const CARRY=lin(INF_DATA.colours.carry);if(late())yield;const GATE=M.gate.at;if(late())yield;const NG=M.gate.n;if(late())yield;const SECS=11.95;if(late())yield;const even=x=>.5-Math.sin(Math.asin(1-2*Math.min(1,Math.max(0,x)))/3);if(late())yield;const U={go:v1(0),copy:v1(0),net:v1(0),grab:v1(0),from:v1(0),far:v1(0),yaw:v1(new THREE.Vector2(1,0)),boost:v1(1)};if(late())yield;
 const add=(g,mat,order)=>{const e=new THREE.Mesh(g,mat);e.frustumCulled=false;if(order)e.renderOrder=order;G.add(e);return e;};if(late())yield;
 const corner=(e,s)=>{e.traverse(o=>{if(o.material)o.material.vertexShader=o.material.vertexShader.replace('/*own*/',s);});return e;};if(late())yield;
 const per=(g,name,a,w,norm)=>g.setAttribute(name,new THREE.InstancedBufferAttribute(a,w,!!norm));if(late())yield;
 const uOpen=v1(new THREE.Vector4(0,0,1,2));if(late())yield;const openD=new THREE.Vector3();if(late())yield;const SIDE=new THREE.Vector3(0,-.2,.98).normalize();if(late())yield;const CUT='float cutAt = dot(normalize(vO3), uOpen.xyz) - uOpen.w; if (cutAt > 0.0) discard; m.col = mix(m.col, vec3(0.62, 0.5, 0.86), 0.75 * smoothstep(-0.012, -0.004, cutAt)); ';if(late())yield;
 const NEAR=1.05;if(late())yield;const sheet=(n,o)=>add(geo(n),FX.solid(set,Object.assign({uniforms:{uOpen},head:'uniform highp vec4 uOpen; varying vec3 vO3;',move:'vO3 = p;',geo:geo(n),near:NEAR,grain:{tile:0,scale:17,bump:.22,col:.16,rough:.12},body:CUT+'m.col *= 0.88 + 0.24 * sin(vP.x * 2.1 + 1.7 * sin(vP.z * 1.7 + vP.y * 2.3)) * sin(vP.z * 2.9 + 1.1);'},o)));if(late())yield;const skin=sheet('skin',{col:'#b7a6e8',rough:.44,coat:.3,wrap:.25});if(late())yield;const wall=sheet('wall',{col:'#4a4488',rough:.8,coat:.001,wrap:.3});if(late())yield;
 const skinF=sheet('skin',{col:'#b7a6e8',rough:.44,coat:.3,wrap:.25,near:0,free:true,flat:true});if(late())yield;const wallF=sheet('wall',{col:'#4a4488',rough:.8,coat:.001,wrap:.3,near:0,free:true,flat:true});if(late())yield;
 const part=(g,own,coat,whole)=>add(g,FX.solid(set,{geo:g,rough:.58,wrap:.25,coat,near:whole?0:NEAR,flat:!!whole,side:THREE.DoubleSide,uniforms:{uFrom:own,uOpen},head:'uniform float uFrom; uniform highp vec4 uOpen;',move:'if (float(gl_InstanceID) < uFrom || dot(normalize(at.xyz), uOpen.xyz) > uOpen.w - 0.01) on = 0.0;',body:'if (!gl_FrontFacing) { m.n = normalize(m.n * 0.35 + V); m.col = mix(m.col, vec3(0.075, 0.055, 0.13), 0.9); m.sun = 0.12; m.open = 0.45; m.rough = 1.0; m.coat = 0.0; }',grain:{tile:0,scale:.16,bump:.25,col:.08}}));if(late())yield;const E8=FX.inst(geo('eighth'),8);if(late())yield;const EM=part(E8,v1(0),.12,true);if(late())yield;const gp=arr('gateP');if(late())yield;const gq=arr('gateQ');if(late())yield;const rp=arr('riboP');if(late())yield;const rq=arr('riboQ');if(late())yield;const gn=gp.length/3;if(late())yield;const rn=rp.length/3;if(late())yield;const Q0=new THREE.Quaternion(gq[0]/32767,gq[1]/32767,gq[2]/32767,gq[3]/32767);if(late())yield;const Q1=new THREE.Quaternion();if(late())yield;
 yield*(function*(){for(let i=0;i<8;i++){if(late())yield;Q1.set(0,Math.sin(i*Math.PI/8),0,Math.cos(i*Math.PI/8)).premultiply(Q0);E8.attributes.iPos.array.set([...GATE,.001],4*i);E8.attributes.iQuat.array.set([Q1.x,Q1.y,Q1.z,Q1.w],4*i);}})();if(late())yield;
 const ringOf=()=>{const g=new THREE.BufferGeometry(),P=[],N=[],C=[],B=[],I=[],n=9;for(let i=0;i<=n;i++){const a=i/n*6.28319,c=Math.cos(a),s=Math.sin(a);for(const[r,y,nr,ny]of[[34,6,-.8,.6],[52,40,0,1],[70,2,.8,.6]]){P.push(r*c,y,r*s);{const l=Math.abs(nr*c)+ny+Math.abs(nr*s);const x=nr*c/l,y=ny/l;if(nr*s<0)N.push((1-y)*(x<0?-1:1),1-Math.abs(x));else N.push(x,y);}C.push(.894,.860,.686,.58);B.push(1,1,1,1);}if(i<n)for(const k of[0,1]){const a=3*i+k;I.push(a,a+3,a+1,a+1,a+3,a+4);}}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aN',new THREE.Float32BufferAttribute(N,2));g.setAttribute('aCol',new THREE.Float32BufferAttribute(C,4));g.setAttribute('aBake',new THREE.Float32BufferAttribute(B,4));g.setIndex(I);return g;};if(late())yield;const crowd=(g,p,q,n,own)=>{const c=FX.inst(g,n),P=c.attributes.iPos.array,Q=c.attributes.iQuat.array,T=c.attributes.iTint.array;for(let i=0;i<n;i++){for(let k=0;k<3;k++){P[4*i+k]=p[3*i+k]/M.skin;T[4*i+k]=236+19*hash(i*3+k);}P[4*i+3]=.001;for(let k=0;k<4;k++)Q[4*i+k]=q[4*i+k]/32767;}return part(c,own,.001);};if(late())yield;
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
 const g=FX.inst(fan(few),n),P=g.attributes.iPos.array,T=g.attributes.iTint.array;for(let i=0;i<n;i++){for(let c=0;c<4;c++)P[4*i+c]=hp[4*(i0+i)+c]/M.place;T.set(hc.subarray(4*(i0+i),4*(i0+i)+3),4*i);T[4*i+3]=hc[4*(i0+i)+3]*20;}
 per(g,'iL0',hl.filter((v,k)=>k>=8*i0&&k<8*(i0+n)&&k%8<4),4,true);per(g,'iL1',hl.filter((v,k)=>k>=8*i0&&k<8*(i0+n)&&k%8>3),4,true);per(g,'iGo',hg.slice(4*i0,4*(i0+n)),4,true);
 const e=add(g,FX.solid(set,{geo:g,rough:.72,wrap:.14,thin:.10,near:NEAR,uniforms:{uHeaps:v1(heapT),uNetT:v1(netT),uPeep,uFrom3,uGo:U.go,uStay:v1(few?Math.round(n*STAY):1e9)},head:'/*own*/ varying vec3 vX, vY, vF; varying vec4 vO, vS; varying vec2 vC2; uniform highp sampler2D uHeaps, uNetT; uniform float uGo, uStay; uniform highp vec4 uPeep; uniform highp vec3 uFrom3;',
 move:'p = vec3(0.0); n = vec3(0.0, 0.0, 1.0); at.xyz += iGo.xyz * (1.2 * uGo);\n if (uPeep.w > 0.0) { vec3 a = uPeep.xyz - uFrom3, b = at.xyz - uFrom3; float l = length(a), k = dot(b, a) / l; if (length(b / max(k, 1e-6) - a / l) * l > uPeep.w + 1.6 * at.w * l / max(k, 1e-6)) on = 0.0; }\n#ifdef FX_PANEL\n { mat4 w = uSI * modelMatrix; float r = at.w * length(w[0].xyz) * length(uS[0].xyz), k = smoothstep(0.0, 1.5 * r, fxPanel((w * vec4(at.xyz, 1.0)).xyz, 0.0)); at.w *= k; if (k < 0.02) on = 0.0; }\n#endif\n if (float(gl_InstanceID) >= uStay) { at.w *= 1.0 - smoothstep(0.25, 0.85, uGo); if (uGo > 0.85) on = 0.0; }',
 last:`{ float make = floor(iTint.a * 255.0 / 20.0 + 0.5), a = iGo.w * 3.14159, s = length(W[0].xyz); vec3 c = texelFetch(uNetT, ivec2(int(position.x), int(make)), 0).xyz * vec3(vec2(uStay < 1e8 ? 1.05 : 1.0), 1.0);
vF = normalize(fxSeat() - vP); vec3 X0 = normalize(cross(vec3(0.0, 1.0, 0.0), vF)), Y0 = cross(vF, X0); vX = X0 * cos(a) + Y0 * sin(a); vY = Y0 * cos(a) - X0 * sin(a);
vP += (vX * c.x + vY * c.y + vF * (c.z * 0.8)) * (at.w * s); vV = eye - vP; d = length(vV); vBk = fxBack(normalize(mat3(uS) * -vV)); vOn = uA * mix(1.0, fxFog(d), uFogK.z); vSeat = fxSeat() - vP;
vO = vec4(A * (iL0.yzw * (1.4 / s)), iL0.x * 1.4); vS = vec4(A * (iL1.yzw * (1.4 / s)), iL1.x * 1.4); vC2 = (vec2(mod(make, 4.0), floor(make / 4.0)) + clamp(vec2(0.5 + 0.5 * c.x, 0.5 - 0.5 * c.y), 0.004, 0.996)) / vec2(4.0, 3.0); }`,
 body:'{ vec4 t = texture2D(uHeaps, vC2); vec2 e = (t.rg * 2.0 - 1.0) * mix(0.66, 1.0, smoothstep(0.2, 0.9, 1024.0 * length(fwidth(vC2)))); m.n = normalize(vX * e.x + vY * e.y + vF * sqrt(max(1.0 - dot(e, e), 0.02))); m.open = clamp(vO.w + dot(vO.xyz, m.n), 0.03, 1.0) * t.b; m.sun = clamp(vS.w + dot(vS.xyz, m.n), 0.0, 1.0) * mix(1.0, t.b, 0.55); m.col *= 0.72 + 0.4 * t.b; m.emi = m.col * vec3(0.04, 0.035, 0.09) * (t.b * (1.0 - 0.8 * uGo)); fxCov *= fxEdge(t.a - 0.42); }'}));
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
 const mixHex=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');if(late())yield;const KEYS=[{top:'#2b2f52',low:'#141530',pool:'#4a4a86',size:1.0,up:.1},{top:'#1b1844',low:'#0a0820',pool:'#3a3180',size:.8,up:.12},{top:'#12122c',low:'#080818',pool:'#262456',size:.95,up:.02}];if(late())yield;const MOODS=[];if(late())yield;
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
 if(!L.put(S))return;f.uDeep.value=1;
 const w=L.w/1e-6,copy=S.core_copy,net=S.core_net,grab=S.core_grab;eye.set(0,0,3.6).sub(G.position).applyQuaternion(QA.copy(G.quaternion).invert()).multiplyScalar(w);
 const deep=(GATE[0]-eye.x)*NG[0]+(GATE[1]-eye.y)*NG[1]+(GATE[2]-eye.z)*NG[2],sec=even(S.core_gate)*SECS,inside=deep>.02,open=S.core_open,side=S.core_side||0,roomy=Math.max(inside?1:0,open),close=w<.42,nearIn=deep>-.10,seen=inside||deep>-.24||open>0;openD.copy(eye).normalize().lerp(SIDE,side).normalize();uOpen.value.set(openD.x,openD.y,openD.z,open>0?(1-.62*open)*(1-side)+.169*side:2);
 {const plain=!inside&&deep<-2.6*w;skin.visible=!inside&&!plain;skinF.visible=plain;wallF.visible=seen&&plain;uPeep.value.set(GATE[0],GATE[1],GATE[2],inside||open>0||deep>-.012?0:.062);uFrom3.value.copy(eye);}dome.visible=deep>-.34&&deep<1&&copy<.3&&FX.u.uAR.value>.5&&S.trip_at<MARK.gate+1.6;if(dome.visible){dome.position.copy(eye);dome.scale.setScalar(w);}wall.visible=seen&&!wallF.visible;EM.visible=TM.visible=close&&deep<.3&&copy<.3;gauze.visible=EM.visible;U.far.value=sm((.42-w)/.2);
 gates[0].visible=close&&!inside;gates[1].visible=gates[0].visible&&!nearIn;uG[2].value=close?(nearIn?3:13):0;uR[2].value=close?170:0;gates[2].visible=!inside;{const d=eye.length(),R=Math.hypot(...GATE),a=Math.acos(Math.min(1,R/d))+Math.acos(Math.max(-1,Math.min(1,(eye.x*GATE[0]+eye.y*GATE[1]+eye.z*GATE[2])/(d*R))));gates[2].geometry.instanceCount=Math.max(60,Math.min(gn,Math.ceil(825*(1-Math.cos(Math.min(a+.12,Math.PI))))));}
 ribos[0].visible=ribos[1].visible=close&&!inside&&!nearIn;ribos[2].visible=!inside&&!nearIn;
 const room=seen;big.visible=small.visible=core.visible=room;U.go.value=net<=0?0:Math.pow(net,1.4);U.copy.value=copy;U.net.value=net;U.grab.value=grab;U.boost.value=FX.u.uFin.value<.5?2.1:1;
 small.geometry.instanceCount=U.go.value>.86?Math.round((hn-1-M.big)*STAY):hn-1-M.big;
 const gone=sm((net-.05)/.35);ride(sec,U.go.value*1,gone);const thr=S.core_gate>0&&gone<1;{const near_=close&&deep<.16,h=FX.u.uHs.value>.5;threads[0].visible=thr&&near_&&!h;threads[1].visible=thr&&near_&&h;threads[2].visible=thr&&!near_;}
 copies.visible=copy>.15&&net<.97;shine.visible=thr||copies.visible;shine.geometry.instanceCount=copies.visible?cn:8;copies.geometry.instanceCount=Math.max(1,Math.min(cn-8,Math.ceil(8*Math.pow(2,6.02*copy))-8));beads.visible=room&&(inside||deep>-.10);
 links.visible=net>.5;links.geometry.instanceCount=grab>0?np:np0;stars.visible=net>.3;
 const yaw=3.12+.016*((S.trip_at||0)-MARK.net+.22);U.yaw.value.set(Math.cos(yaw),Math.sin(yaw));
 set.stop=1-.85*sm((deep+.33)/.16)*(1-sm((w-.3)/.4));
 const r=sm((w-.35)/.8)*roomy;f.gain(1.12+.5*r-1.2*net*r,1.0-.32*r-.46*net*r+.7*sm((deep+.22)/.14)*(1-sm((deep-.02)/.12)),1-.4*net*r,1.05);f.fog(inside?2.6+.2*r:close?3.6:4.6-1.4*open,inside? .10*Math.min(1,.12+w/.13)+.20*r:.30);
 mood=Math.round(24*Math.max(inside?sm(deep/.4):0,.8*open)+24*sm(net));set.mood=MOODS[mood];
 inView(anchors.gate,GATE[0]+NG[0]*.1,GATE[1]+NG[1]*.1,GATE[2]+NG[2]*.1);const cy=U.yaw.value.x,sy=U.yaw.value.y;for(let i=0;i<NAMES.length;i++){const n=NAMES[i],p=n.p;inView(anchors[n.k],(cy*p[0]+sy*p[2])*SC[0]+CE[0],p[1]*SC[1]+CE[1],(cy*p[2]-sy*p[0])*SC[2]+CE[2]);}
 },
 labels:[{text:()=>[T('lbl.core.gate'),T('lbl.core.gate.is')],at:'gate',alpha:S=>{const t=even(S.core_gate)*SECS;return sm((t-2.4)/.6)*(1-sm((t-4.6)/.5));}}].concat(NAMES.map(n=>({text:()=>[T('lbl.core.'+n.s),T('lbl.core.'+n.s+'.is')],at:n.k,alpha:S=>sm((S.core_grab-n.t-.02)/.07)*(1-sm((L.w/1e-6-1.85)/.8))}))),
 });
});
SETS.core.prep=ms=>MODELS.prep('core',ms);
SETS.core.world={unit:1e-6,at:TRIP.at(1.3e-6,-17e-6,-4e-6),lw:[-5.4,-5.6,-12,-12],near:4.6e-6,far:18,when:[[MARK.gate-13.4,MARK.out+2]]};
SETS.net_map=inSlices(function*(K){return netMapSet(K,SETS.net_map.with());});
SETS.net_map.bits=function*(K){return yield*netMapSet.bits(K,SETS.net_map.with());};
SETS.net_map.with=()=>({TRIP,cell:'airway',world:SETS.net_map.world,fill:{at:[.6,-13,0],grow:.058},sides:[-1,-1,-1,1,1,1,1,1,-1],
 way:[[-4,-12.6,-.5],[-3.2,-9,-.5],[-1.8,-5.8,-.5],[.6,-4.2,-.5],[3.2,-5,-.5],[4.2,-8,-.5],[4.1,-11.2,-.5],[2.7,-14.6,-1.5],[.5,-17.4,-1.5]]});
SETS.net_map.world={unit:1e-6,at:WORLD.SITE,lw:[-4.3,-4.55,-6.0,-6.25]};
SETS.net_map.prep=ms=>NETPROT.load(ms);
SETS.net_small=inSlices(function*(K){return netSmallSet(K,SETS.net_small.with());});
SETS.net_small.with=()=>({TRIP,net:'gate',world:SETS.net_small.world,front:62});
SETS.net_small.bits=function*(K){return yield*netSmallSet.bits(K,SETS.net_small.with());};
{
 const y=new THREE.Vector3(.0815716,.81688651,.57100132),e=new THREE.Vector3(0,-.342,.940),z=e.addScaledVector(y,-e.dot(y)).normalize(),x=new THREE.Vector3().crossVectors(y,z),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
 SETS.net_small.world={unit:1e-9,at:TRIP.at(1.5e-6,-13.2e-6,-2.6e-6),q:[q.x,q.y,q.z,q.w],lw:[-5.7,-5.95,-12,-12]};
}
yield;const WING_D = { sets: {"head":{"lw":[-0.45,-0.7,-2.62,-2.8],"at":150},"ns_cut":{"lw":[-1.36,-1.46,-5.7,-5.8],"at":160},"carpet":{"lw":[-3.3,-3.7,-12,-12],"at":160},"cell":{"lw":[-4.6,-4.7,-12,-12],"at":203},"virus":{"lw":[-5.72,-5.95,-12,-12],"at":202.95,"fork":"virus"},"core":{"lw":[-5.02,-5.22,-12,-12],"at":299.54,"fork":"nucleus"},"net_map":{"lw":[-4.3,-4.55,-6.3,-6.5],"net":true,"at":203},"net_small":{"lw":[-6.1,-6.35,-12,-12],"net":true,"at":203,"fork":"nucleus"}}, tracks: {"head_open":[0,[124.03,2.73,0,1],[321.65,2.27,1,0],[330.67,1.09,0,1],[353.59,1.55,1,0]],"head_air":[0,[124.75,8.18,0,1]],"head_catch":[0,[138.44,4.55,0,1],[311.65,0.09,1,0],[330.04,1.09,0,1],[344.23,0.09,1,0]],"carpet_whole":[0,[311.65,0.09,0,1],[322.55,0.09,1,0],[344.68,0.09,0,1],[354.36,0.09,1,0]],"carpet_ring":[0,[312.01,2.36,0,0.07],[314.37,5.82,0.07,0.8],[344.95,0.91,0,0.024],[347.77,4.18,0.024,0.34]],"carpet_alarm":[0,[346.59,3.45,0,1]],"virus_anti":[0,[336.77,4.91,0,0.74],[341.68,3.09,0.74,1]],"virus_out":[0,[302.45,7.73,0,1]],"virus_in":[0,[185.76,13.18,0,0.17],[201.49,5.09,0.17,0.4],[211.55,6.36,0.4,1]],"cell_ride":[0,[219.91,15.5,0,1]],"cell_acid":[0,[234.34,4.73,0,1]],"cell_melt":[0,[239.96,8.64,0,0.7],[249.46,3.64,0.7,1]],"cell_go":[0,[253.65,8.73,0,0.5],[263.61,5.45,0.5,1]],"cell_full":[0,[297.72,5.45,0,1]],"core_copy":[0,[271.76,6.36,0,1]],"core_net":[0,[277.95,6.36,0,1]],"core_grab":[0,[292.26,5.45,0,1]],"core_gate":[0,[262.42,11.95,0,1]]}, site: [0.2500, 1.5230, 0], turn: [0,0,0,1], unit: 1, params: function (S, V, k) {
    const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    // the head opens by the place alone, so it shuts again on the way out; the air streams in at every stop, the virus is caught only on its own way
    if (k === 'head') { S.head_open = sm((-.62 - V.lw) / .34); S.head_air = 1; S.head_catch = 0; }
    if (k === 'cell') V_CORE = V.fork === 'nucleus';
    // a healthy nucleus: nothing of the virus in it; its own net rests, for the switch brings out ours: sets/net_map.js
    if (k === 'core') { S.core_gate = S.core_copy = 0; S.core_open = sm((-5.36 - V.lw) / .3); S.core_side = sm((-5.9 - V.lw) / .55); S.core_net = S.core_grab = 0; }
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
