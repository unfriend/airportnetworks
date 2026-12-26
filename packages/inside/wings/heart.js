// Written by packages/inside/src/build.mjs from src/wings/heart.mjs and packages/muscle/src, whose sets it takes as they are: never edited by hand
document.dispatchEvent(new CustomEvent('inside-wing', { detail: { name: 'heart', make: (function* (O) {
'use strict';
const { FX, HOST, KEY, T, TEXT, THREE, inSlices, inTurn, late, late8, netSmallSet } = O;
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
 return{hand:(n,v)=>{AW.got.set(n,v);},open,twins,get twin(){return!!AW.give;},refused:AW.no,due,away,pack,unpack,end:()=>{for(const f of[...AW.crew])f();AW.got.clear();AW.due.clear();},beTwin:(pics,give)=>{AW.pics=pics;AW.give=give;AW.fx=true;},gift:(name,v)=>AW.give(name,v),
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
 function motor(K,set,name,mood,turns=t=>t*.16){
 const{THREE}=K,was=set.update,kids=[...set.group.children],root=kids[0];set.key=name;set.params={trip_at:0};set.labels=[];set.controls=[];set.anchors={origin:[0,0,0]};set.explore=()=>({});set.cam={default:[0,0,3.6,0,0,0]};set.mood=mood;delete set.stop;
 const L=TRIP.level(set,SETS[name].world),wrap=new THREE.Group(),inner=new THREE.Matrix4(),v=new THREE.Vector3(),S0={head_a:1,head_turns:.1,head_all:0,head_far:0,head_mark:0,head_near:0,head_round:0},hide=[],pts=new Set(),U={};L.g.add(wrap);for(const k of kids)wrap.add(k);
 let necks=0;root.traverse(m=>{
 const u=m.material&&m.material.uniforms,g=m.geometry&&m.geometry.attributes;if(!u)return;for(const k of['uHaze','uSpot','uSpotR','uGlowH'])if(u[k])U[k]=u[k];if(u.uPt)pts.add(u.uPt);
 if(m.isPoints||u.uLt||u.uLine||g.iQ0||g.iR2||(g.iN0&&necks++))hide.push(m);if(m.at&&m.max&&!g.iN0)hide.push(m);
 if(u.uPal)for(const c of u.uPal.value)if(c.x>2.6*c.z&&c.y>.45*c.x&&c.x>c.y*1.2)c.set(...FX.lin('#6b4a36').map(x=>2*x));
 });
 const haze=U.uHaze||{value:new THREE.Vector4()},spot=U.uSpot||{value:new THREE.Vector4()};
 set.update=(S,t)=>{
 if(!L.put(S))return;const near=smooth((-7.15-L.lw)/.4);S0.head_turns=turns(t);was(S0,t);
 if(U.uGlowH)U.uGlowH.value=0;haze.value.z=60;haze.value.w=61;haze.value.x=9;spot.value.w=.60-.45*near;for(const m of hide)m.visible=false;
 root.updateMatrix();inner.copy(root.matrix);fitTo(wrap,_one,inner);const k1=1e-9/L.w/U1;
 for(const u of pts)for(const p of u.value){v.set(p.x,p.y,p.z).applyMatrix4(wrap.matrix);v.multiplyScalar(L.k).applyQuaternion(L.g.quaternion).add(L.g.position);p.x=v.x;p.y=v.y;p.z=v.z;p.w/=k1*k1;}
 };
 return set;
 }
 const dark=()=>({p:new Float32Array(3),s:new Uint8Array(4),go:new Float32Array(1),stay:1,back:0});
 const LOW='uniform vec4 uPress;\n',LOWED='{ float h9 = vP.z - 0.25; if (h9 > 0.0) vP.z -= uPress.x * (h9 - 0.55 * (1.0 - exp(-h9 / 0.55))); vOn *= 1.0 - uPress.y * smoothstep(uPress.z, uPress.w, length(vP.xy)); } ';
 const _one=_i?new THREE.Matrix4():null;
 const FUR='vec4 flFur(sampler2D t, vec2 q, float px) { float o = log2(max(px, 1e-7) * 240.0), f = floor(o), e = o - f; return mix(textureLod(t, q * exp2(-f), 1.1 + e), textureLod(t, q * exp2(-f - 1.0) + 0.37, 0.1 + e), e); }\n';
 return{FUR,D,smooth,heart,arm,quat,about,times,fitTo,motor,dark,LOW,LOWED};
})();
yield;const HT=(()=>{
 const roll=17.797,deep=2.6e-3,open=[-20.5,-2.25,27,7.9],slant=.11,mline=-20,fall=[mline-.45,-2.9,5.6],c=Math.cos(roll*FLESH.D),s=Math.sin(roll*FLESH.D);
 const place=(x,y,z)=>[(x*c-y*s)*1e-6,(x*s+y*c)*1e-6,z*1e-6-deep];
 const TEAR=`float htTear(vec2 p, vec4 o) { vec2 q = p - o.xy; q.y -= ${slant.toFixed(3)} * q.x; float a = atan(q.y / o.w, q.x / o.z), r = length(q / o.zw), e = 1.0 + 0.07 * sin(a * 5.0 + 1.3) + 0.05 * sin(a * 11.0 + 0.4) + 0.025 * sin(a * 23.0 + 2.0); return (r - e) * o.w; }
`;
 const beat=(t,lw=-9)=>{const c=FLESH.heart(t).c,g=FLESH.smooth((-3.5-lw)/.7),c2=c*(1-.9*FLESH.smooth((-5.9-lw)/.8)),x=(1-.07*c)*(1-g)+(1.1-.2*c2)*g;return[x,1/Math.sqrt(x)];},mood={top:'#26120f',low:'#160a08',pool:'#56291f',size:1.45,up:.04};
 let t0=null;const T0=60/62,start=()=>{if(t0!==null)return t0;let b=0,was=FLESH.heart(0).c;t0=0;for(let i=1;i<=200;i++){const c=FLESH.heart(i/200*T0).c;if(c-was>b){b=c-was;t0=i/200*T0;}was=c;}t0-=.06;return t0;};
 const turns=t=>{const x=(t-start())/T0+400,n=Math.floor(x),f=x-n;return n+.27+.55*f+.45*FLESH.smooth(f/.34)-(f>.6?0:0);},glide=t=>12.0*turns(t),act=t=>FLESH.heart(t).c;
 const night={top:'#1d0e0c',low:'#0c0605',pool:'#45211a',size:1.35,up:.04};
 const cave={top:'#0c0605',low:'#070403',pool:'#170b09',size:1.4,up:.04};
 return{cave,roll,deep,open,fall,mline,place,TEAR,beat,mood,night,turns,glide,act};
})();
yield;const MU=(()=>{
 const fall=[2.3065,-5.5193,-5.7498],axis=[-.0021,.9986,-.0527],out=[.0163,.0527,.9985],sarc=.0026,mood={top:'#2a1311',low:'#140807',pool:'#5e2a20',size:1.45,up:.05},night={top:'#200e0c',low:'#0d0605',pool:'#4a2119',size:1.35,up:.04};
 const beat=(t,lw=-9)=>{const c=FLESH.arm(t),x=1-c*(.03+.11*FLESH.smooth((-2.2-lw)/1.0))*(1-.55*FLESH.smooth((-5.9-lw)/.8));return[x,1/Math.sqrt(x)];};
 const X=axis,Z=out,Y=[Z[1]*X[2]-Z[2]*X[1],Z[2]*X[0]-Z[0]*X[2],Z[0]*X[1]-Z[1]*X[0]],w=Math.sqrt(Math.max(0,1+X[0]+Y[1]+Z[2]))/2,q=[(Y[2]-Z[1])/(4*w),(Z[0]-X[2])/(4*w),(X[1]-Y[0])/(4*w),w];
 const place=(x,y,z)=>{const a=x-HT.fall[0],b=y-HT.fall[1],c=z-HT.fall[2]-1.75;return[0,1,2].map(i=>fall[i]*1e-3+(X[i]*a+Y[i]*b+Z[i]*c)*1e-6);};
 const turns=t=>{const x=t/3.2+400,n=Math.floor(x),f=x-n;return n+.27+.55*f+.45*FLESH.smooth(f/.30);},glide=t=>12.0*turns(t),act=t=>FLESH.arm(t);
 const SKIN=`
void muFibre(vec2 at, float px, float chance, float nuc, vec3 N, vec3 T, vec3 ax, inout vec3 col, inout vec3 n, inout float rough) {
vec4 t = texture2D(uTile, at * 3.0 + chance), t2 = texture2D(uTile, vec2(at.y * 1.1 + chance, at.x * 9.0)), t3 = texture2D(uTile, at * 31.0 + chance); float k2 = 1.0 - smoothstep(0.0004, 0.0020, px);
vec3 c = mix(vec3(0.250, 0.018, 0.017), vec3(0.440, 0.066, 0.048), chance * 0.6 + 0.4 * t.a) * (0.82 + 0.36 * smoothstep(0.3, 0.7, t2.b));
float s = at.y / ${sarc.toFixed(4)} + 1.4 * (t2.b - 0.5) + 0.8 * (t.a - 0.5), on9 = 1.0 - smoothstep(0.0007, 0.0014, px), f = abs(fract(s) - 0.5) * 2.0, a9 = clamp(px / ${sarc.toFixed(4)} * 2.0, 0.05, 0.5), dark = smoothstep(0.38 - a9, 0.38 + a9, 1.0 - f), z = smoothstep(0.06 + a9, 0.0, 1.0 - f);
col = mix(c, mix(c * vec3(1.45, 2.4, 2.4), c * 0.72, dark) * (1.0 - 0.40 * z), on9 * 0.85); n = normalize(N + T * ((t2.b - 0.5) * 0.55 + (t3.b - 0.5) * 0.40 * k2) + ax * ((dark - 0.5) * 0.18 * on9 + (t3.a - 0.5) * 0.25 * k2)); rough = 0.36;
col = mix(col, vec3(0.62, 0.38, 0.32), 0.20 * smoothstep(0.55, 0.75, t.r) + 0.16 * k2 * smoothstep(0.45, 0.75, t3.r)); col = mix(col, mix(vec3(0.120, 0.060, 0.170), vec3(0.230, 0.130, 0.290), t3.a), 0.78 * smoothstep(0.35, 0.75, nuc));
}
`;
 const gap={at:[64,0,0],r:30},gapAt=()=>{const[a,b,c]=gap.at;return place(HT.fall[0]+a,HT.fall[1]+b,HT.fall[2]+1.75+c);},h=Math.SQRT1_2,gapQ=FLESH.times(q,[h,0,0,h]);
 return{fall,axis,out,sarc,mood,night,beat,q,place,turns,glide,act,gap,gapAt,gapQ,SKIN};
})();
FLESH.file=(()=>{
 const all={},TYPE={u8:Uint8Array,s8:Int8Array,u16:Uint16Array,s16:Int16Array,u32:Uint32Array,f32:Float32Array},ATTR={position:[3,true],aN:[2,true],aCol:[4,true],aBake:[4,true],aKind:[4,false],aUv:[2,true]};
 const open=name=>{
 const f={ready:false,error:null,geos:{}},ask=()=>fetch(HOST.pkgUrl?HOST.pkgUrl('inside',`data/${name}.bin`):`/packages/inside/data/${name}.bin`).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();});
 ask().catch(ask).then(b=>{const h=new Uint8Array(b,0,2);return h[0]===0x1f&&h[1]===0x8b?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;}).then(ab=>{
 const d=new DataView(ab),n=d.getUint32(4,true);if(d.getUint32(0,true)!==0x31545546)throw new Error('not a model file');f.head=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n)));f.base=Math.ceil((8+n)/4)*4;f.ab=ab;f.ready=true;
 }).catch(e=>{f.error=new Error(`the models of '${name}' could not be read: ${e.message}`);});
 return f;
 };
 return name=>{
 const f=all[name]||(all[name]=open(name)),view=([o,len,t])=>new TYPE[t](f.ab,f.base+o,len);
 return f.api||(f.api={
 prep(){if(f.error)throw f.error;return f.ready&&(typeof FX==='undefined'||FX.prep());},
 arr:k=>view(f.head.arrays[k]),get meta(){return f.head.meta;},
 geo(mesh){
 if(f.geos[mesh])return f.geos[mesh];const l=f.head.meshes[mesh][0],g=f.geos[mesh]=new THREE.BufferGeometry(),[a,b]=l.box;g.name=name+'/'+mesh;
 for(const at in l.arrays){const v=view(l.arrays[at]);if(at==='index')g.setIndex(new THREE.BufferAttribute(v,1));else if(ATTR[at])g.setAttribute(at,new THREE.BufferAttribute(v,ATTR[at][0],ATTR[at][1]&&!(v instanceof Float32Array)));}
 g.userData={box:l.box,thickMax:l.thickMax,tris:l.tris};g.boundingBox=new THREE.Box3(new THREE.Vector3(...a),new THREE.Vector3(a[0]+b[0],a[1]+b[1],a[2]+b[2]));g.boundingSphere=g.boundingBox.getBoundingSphere(new THREE.Sphere());return g;
 },
 });
 };
})();
FLESH.beside=(name,make)=>{const away=MODELS.away(name,make);let got=null,job=null;return(ms=1e9)=>{const t0=performance.now();if(!got)job=job||away();while(!got&&performance.now()-t0<ms){const r=job.next();if(r.done)got=r.value;}return got;};};
FLESH.tile=(()=>{
 let tex=null;
 function*make(){
 const N=512,d=new Uint8Array(4*N*N),sat=x=>(x<0?0:x>1?1:x),sm=x=>{x=sat(x);return x*x*(3-2*x);};
 const hash=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1442695041)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
 const vn=(x,y,px,py,s)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,f=a*a*(3-2*a),g=b*b*(3-2*b),i0=(i%px+px)%px,j0=(j%py+py)%py,i1=(i0+1)%px,j1=(j0+1)%py,q=hash(i0,j0,s),r=hash(i1,j0,s),t=hash(i0,j1,s),w=hash(i1,j1,s);return q+(r-q)*f+(t-q)*g+(q-r-t+w)*f*g;};
 for(let y=0,k=0;y<N;y++){if(y%4===0)yield 0;for(let x=0;x<N;x++,k+=4){
 const X=x/N,Y=y/N,wx=.012*(vn(X*9,Y*9,9,9,5)-.5)*4,wy=.012*(vn(X*9,Y*9,9,9,6)-.5)*4;let a=9,b=9;const cx=(X+wx)*18,cy=(Y+wy)*15,i=Math.floor(cx),j=Math.floor(cy);
 for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const ci=((i+u)%18+18)%18,cj=((j+v)%15+15)%15,q=Math.hypot(i+u+.5+.85*(hash(ci,cj,3)-.5)-cx,j+v+.5+.85*(hash(ci,cj,8)-.5)-cy);if(q<a){b=a;a=q;}else if(q<b)b=q;}
 const z=Math.min(X*2%1,1-X*2%1),wide=.16+.16*sm(1-z/.07)+.10*sm(1-Math.abs(z-.5)/.05);d[k]=255*sm(1.25-(b-a)/wide);
 const warp=2.6*vn(X*5,Y*5,5,5,21)+.8*vn(X*14,Y*14,14,14,22);d[k+1]=255*(.5+.5*Math.sin(2*Math.PI*(50*Y+warp*1.4)));
 d[k+2]=255*sat(.5+1.1*(.5*vn(X*10,Y*90,10,90,31)+.3*vn(X*16,Y*180,16,180,32)+.2*vn(X*5,Y*40,5,40,33)-.5));d[k+3]=255*(.55*vn(X*6,Y*6,6,6,41)+.3*vn(X*17,Y*17,17,17,42)+.15*vn(X*40,Y*40,40,40,43));
 }}
 tex=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;tex.name='ht_cell tile';return tex;
 }
 return FLESH.beside('flesh/ht_cell tile',make);
})();
FLESH.fur=(()=>{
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
FLESH.lobes=(()=>{
 const B=[[.10,.10,.62],[.52,-.28,.42],[.34,.46,.40],[-.55,-.12,.38]];
 const at=(x,y,k=0)=>{let g=-9,sum=0,tx=0,ty=0,hh=0;B.forEach(([a,b,c],i)=>{const dx=x-a,dy=.82*(y-b),r=c*(.94+.12*((k*13+i*.37)%1)),q=1-(dx*dx+dy*dy)/(r*r);g=Math.max(g,q);if(q<=0)return;const w=r*Math.sqrt(q),w3=w*w*w;tx+=w3*dx/r;ty+=w3*dy/r;hh+=w3*Math.sqrt(q);sum+=w3;});return sum?[g,tx/sum,ty/sum,hh/sum]:[g,0,0,0];};
 const edge=n=>Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI,c=Math.cos(a),s=Math.sin(a);let r=1.1;while(r>.1&&at(.04+r*c,.04+r*s)[0]<0)r-=.01;return[.04+r*1.02*c,.04+r*1.02*s];});
 return{B,at,edge};
})();
FLESH.ropes=(()=>{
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
FLESH.meat=(()=>{
 let tex=null;
 function*make(){
 const N=512,C=24,d=new Uint8Array(4*N*N),h=new Float32Array(N*N),rnd=(i,j,s)=>{let v=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,1442695041)|0;v=Math.imul(v^v>>>13,1274126177);return((v^v>>>16)>>>0)/4294967296;},w=i=>((i%C)+C)%C;
 for(let y=0;y<N;y++){if(y%4===0)yield 0;for(let x=0;x<N;x++){
 const X=x/N*C,Y=y/N*C,i=Math.floor(X),j=Math.floor(Y);let a=9,bx=0,by=0,ci=0,cj=0;const P=[];
 for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){const p=w(i+u),q=w(j+v),dx=i+u+.5+.5*(q&1)-.25+.62*(rnd(p,q,3)-.5)-X,dy=j+v+.5+.62*(rnd(p,q,8)-.5)-Y,r=dx*dx+dy*dy;P.push([dx,dy]);if(r<a){a=r;bx=dx;by=dy;ci=p;cj=q;}}
 let e=9;for(const[px,py]of P){const lx=px-bx,ly=py-by,l=Math.hypot(lx,ly);if(l>1e-6)e=Math.min(e,((bx+px)*.5*lx+(by+py)*.5*ly)/l);}
 const k=4*(y*N+x),s=Math.min(1,Math.max(0,(e-.03)/.13)),t=rnd(ci,cj,5);h[y*N+x]=s*s*(3-2*s)*(1+.5*t)+.55*(rnd(ci,cj,6)-.5)*bx+.55*(rnd(ci,cj,7)-.5)*by;d[k+2]=255*s*s*(3-2*s);d[k+3]=255*t;
 }}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=4*(y*N+x),q=v=>Math.max(0,Math.min(255,127.5+150*v));d[k]=q(h[y*N+(x+N-1)%N]-h[y*N+(x+1)%N]);d[k+1]=q(h[(y+N-1)%N*N+x]-h[(y+1)%N*N+x]);}
 tex=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;tex.name='mu_cut fibres';return tex;
 }
 return FLESH.beside('flesh/mu_cut fibres',make);
})();
FLESH.cell=function(K,name,o){
 const{THREE}=K,set=K.newSet(name),fx=FX.of(set),L=TRIP.level(set,SETS[name].world),G=FLESH.file(o.model).geo('cell'),val=v=>({value:v});
 set.mood=o.mood;
 const uBeat=val(new THREE.Vector4(1,1,0,0)),uSink=val(0),uFall=val(new THREE.Vector3(HT.mline,HT.fall[1],HT.fall[2])),uPress=val(new THREE.Vector4(1,1,2.4,3.8));
 const m=FX.solid(set,{geo:G,uv:true,rough:.45,coat:.40,wrap:.18,thin:.5,grain:{tile:5,scale:6,bump:.22},uniforms:{uBeat,uFall,uSink,uPress,uTile:val(FLESH.tile()),uFur:val(FLESH.fur())},
 head:`#ifdef attribute
attribute vec4 aKind;
#endif
${FLESH.LOW}uniform vec4 uBeat; uniform vec3 uFall; uniform float uSink; flat varying vec3 vAx; varying float vSunk; varying vec4 vKn; varying vec3 vRest;
`,fhead:`uniform sampler2D uTile, uFur;
${FLESH.FUR}float bandAt(float x, float w, float a) { return clamp((w - abs(x)) / a + 0.5, 0.0, 1.0); }
`,move:'vKn = aKind; vRest = p; vSunk = aKind.w / 255.0 * smoothstep(0.0, 0.5, uSink / max(length((p - vec3(uFall.x - 0.45, uFall.yz)) * vec3(1.0, 1.4, 0.6)), 0.05) - 0.7); { vec2 c9 = uFall.yz - vec2(0.0, 0.52); p.yz = c9 + (p.yz - c9) * (1.0 - 0.48 * vSunk) - vec2(0.0, 0.10 * vSunk); } p = uFall + (p - uFall) * vec3(uBeat.x, uBeat.y, uBeat.y); n = normalize(n / vec3(uBeat.x, uBeat.y, uBeat.y));',last:'vAx = normalize(A[0]); '+FLESH.LOWED,
 body:`
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(N, vAx)); float px = length(fwidth(vRest)) * 0.7, chance = vKn.z / 255.0, cut = smoothstep(90.0, 200.0, vKn.y), close = 1.0 - smoothstep(0.004, 0.012, px); vec3 an = abs(N); vec2 on = an.z > max(an.x, an.y) ? vRest.xy : an.y > an.x ? vRest.xz : vRest.yz; float across = an.z > an.y ? vRest.y : vRest.z; if (vKn.x > 0.5) cut *= smoothstep(0.15, 0.45, N.z);

if (vKn.x < 0.5) {
float ph = vUv.x * 64.0, f = fract(ph), L = uBeat.z, z = min(f, 1.0 - f) * L, mid = 0.5 * L - z, v = across, a = max(px, 0.012);
vec4 t = texture2D(uTile, vec2(ph * 0.5, v * 0.25)), t2 = texture2D(uTile, vec2(ph * 0.13 + chance, v * 0.071 + 0.3)); float jag = (t.b - 0.5) * 0.07;
float A = bandAt(mid, 0.80 + jag * 0.5, a + 0.03), Z = bandAt(z + jag * 0.4, 0.045, a) * min(1.0, 0.10 / a), M = bandAt(mid, 0.030, a) * min(1.0, 0.06 / a), H = bandAt(mid, max(0.5 * L - 1.0, 0.02), a + 0.02);
vec3 c = mix(vec3(0.350, 0.235, 0.255), vec3(0.300, 0.052, 0.040), A); c = mix(c, vec3(0.37, 0.075, 0.066), H * 0.7); c = mix(c, vec3(0.17, 0.020, 0.030), M * 0.55); c = mix(c, vec3(0.085, 0.008, 0.020), Z * 0.9);
c *= 0.80 + 0.40 * t.b; c *= 0.82 + 0.36 * chance;
float up = smoothstep(0.012, 0.002, px); m.n = normalize(N + T * ((t.b - 0.5) * 0.55 + (t2.b - 0.5) * 0.5));
float gone = smoothstep(0.46, 0.60, t2.a + 0.10 * (t.r - 0.5)), lace = t.r * (1.0 - gone) * (1.0 - cut); lace = max(lace, 0.0);
c = mix(c, vec3(0.120, 0.185, 0.250) * (0.7 + 0.6 * t.r), 0.88 * smoothstep(0.35, 0.65, lace)); if (close > 0.0 && lace > 0.02) { vec2 u9 = vec2(ph * 0.5, v * 0.25); m.n = normalize(m.n + close * 2.2 * (vAx * (t.r - texture2D(uTile, u9 + vec2(0.0022, 0.0)).r) + T * (t.r - texture2D(uTile, u9 + vec2(0.0, 0.0022)).r))); }
m.open *= 1.0 - 0.35 * (1.0 - gone) * (1.0 - smoothstep(0.2, 0.6, lace)) * (1.0 - cut);
vec3 e = mix(vec3(0.34, 0.075, 0.060), vec3(0.52, 0.170, 0.125), 0.5 + 0.5 * cos(vRest.y * 161.0) * cos(vRest.z * 140.0) * (1.0 - smoothstep(0.004, 0.012, px)));
c = mix(c, e, cut * 0.75);
{ float under = smoothstep(0.0, 0.45, vSunk); m.col = c * (1.0 - 0.80 * under); m.coat *= 1.0 - under; m.open *= 1.0 - 0.75 * under; m.rough = mix(0.42 + 0.12 * A, 0.95, under); m.n = normalize(mix(m.n, N, under)); }
} else if (vKn.x < 1.5) {

vec2 q = vec2(vRest.x, across); float w = chance * 25.1, wide = 0.17 + 0.17 * fract(chance * 7.3), tubes = smoothstep(0.55, 0.75, fract(chance * 13.7)); vec2 d = vec2(cos(w), sin(w)); vec4 t = texture2D(uTile, vec2(dot(q, d), dot(q, vec2(-d.y, d.x))) * wide), g1 = texture2D(uTile, q * 0.31 + chance), t5 = texture2D(uTile, q * 0.83 + chance * 3.0);
vec3 skin = mix(vec3(0.185, 0.058, 0.052), vec3(0.385, 0.165, 0.128), chance) * (0.74 + 0.52 * g1.a); skin *= 0.90 + 0.22 * (1.0 - close) * smoothstep(0.35, 0.80, t.g) * smoothstep(0.35, 0.60, g1.a);

float line = mix(smoothstep(0.42, 0.78, t.g), smoothstep(0.35, 0.65, t5.r), tubes) * smoothstep(0.20, 0.42, g1.a + 0.10); vec4 g2 = texture2D(uTile, q * 1.7 + chance), g3 = texture2D(uTile, q.yx * 5.3); float fine = 1.0 - smoothstep(0.003, 0.012, px), rim = smoothstep(0.02, 0.35, vKn.y / 255.0) * (1.0 - smoothstep(0.55, 0.80, vKn.y / 255.0));
vec3 fold = mix(vec3(0.200, 0.078, 0.046), vec3(0.330, 0.165, 0.098), mix(line, 0.45, smoothstep(0.02, 0.06, px))) * (0.85 + 0.30 * g2.a); fold = mix(fold, vec3(0.40, 0.21, 0.13), rim * 0.7);
m.col = mix(skin, fold, cut); m.n = normalize(N + T * ((g1.a - 0.5) * 0.35) + (T * (g3.a - 0.5) + vAx * (g2.a - 0.5)) * 0.22 * fine * (1.0 - cut)); m.col *= 1.0 + 0.10 * fine * (g3.a + g2.a - 1.0) * (1.0 - cut); m.coat = 0.0; m.thin = max(m.thin, 0.75); { float e9 = 1.0 - clamp(dot(N, V), 0.0, 1.0); m.col = mix(m.col, vec3(0.52, 0.275, 0.225) * (0.8 + 0.4 * g1.a), (1.0 - cut) * smoothstep(0.62, 0.86, e9) * 0.75); m.col *= 1.0 - 0.45 * (1.0 - cut) * smoothstep(0.42, 0.56, e9) * (1.0 - smoothstep(0.58, 0.68, e9)); } m.n = normalize(m.n + cut * vec3(-d.y, d.x, 0.0) * (t.g - 0.5) * 0.5 * (1.0 - tubes) * smoothstep(0.05, 0.01, px)); m.rough = 0.72; m.open *= 1.0 - 0.45 * cut * (1.0 - line);
} else if (vKn.x < 2.5) {
vec2 q = vRest.xy; vec4 t = texture2D(uTile, q * 0.17), g = texture2D(uTile, q * 0.06 + 0.4); float dx = texture2D(uTile, q * 0.17 + vec2(0.004, 0.0)).a - t.a, dy = texture2D(uTile, q * 0.17 + vec2(0.0, 0.004)).a - t.a;
m.col = mix(vec3(0.085, 0.080, 0.190), vec3(0.190, 0.165, 0.330), g.a) * (0.8 + 0.4 * t.a); m.n = normalize(N - vec3(dx, dy, 0.0) * 1.6); m.rough = 0.40;
} else if (vKn.x < 3.5) {
vec4 t = texture2D(uTile, vRest.yz * 0.8), t2 = texture2D(uTile, vRest.xz * 0.8); float side = smoothstep(0.55, 0.80, abs(dot(N, vAx)));
m.col = mix(mix(vec3(0.17, 0.16, 0.22), vec3(0.30, 0.29, 0.37), t2.r), mix(vec3(0.30, 0.13, 0.13), vec3(0.44, 0.23, 0.21), t.b), side); m.rough = 0.55; m.coat *= 0.3;
} else if (vKn.x > 4.5) {

vec4 t = texture2D(uTile, vRest.xy * 0.35), t2 = texture2D(uTile, vRest.xy * 1.6); m.col = mix(vec3(0.360, 0.085, 0.066), vec3(0.560, 0.255, 0.205), smoothstep(0.25, 0.75, 0.5 * t.a + 0.5 * t2.b)); m.n = normalize(N + vec3(t2.a - 0.5, t2.b - 0.5, 0.0) * 0.5); m.rough = 0.60; m.coat *= 0.4;
} else {
vec4 t = texture2D(uTile, vRest.xy * 0.6); m.col = mix(vec3(0.250, 0.085, 0.078), vec3(0.420, 0.185, 0.160), t.a); m.coat *= 0.4; m.rough = 0.55; m.n = normalize(N + vec3(t.a - 0.5, t.b - 0.5, 0.0) * 0.25);
}
if (close > 0.0) { vec4 f = flFur(uFur, on, px); vec3 lean = an.z > max(an.x, an.y) ? vec3(f.rg - 0.5, 0.0) : an.y > an.x ? vec3(f.r - 0.5, 0.0, f.g - 0.5) : vec3(0.0, f.rg - 0.5); float k9 = close * (vKn.x < 0.5 ? 0.45 : 1.0 - 0.5 * cut); m.n = normalize(m.n + (k9 * 1.5) * lean); m.col *= mix(1.0, (0.60 + 0.62 * f.b) * (0.80 + 0.40 * f.a), k9); m.open *= mix(1.0, 0.55 + 0.6 * f.b, k9); }
m.n = normalize(m.n + Ng); m.coat *= smoothstep(0.1, 0.7, m.open);
`});
 const e=new THREE.Mesh(G,m);e.frustumCulled=false;L.g.add(e);
 set.update=(S,t)=>{
 if(!L.put(S))return;const b=o.beat(t,L.lw);uBeat.value.set(b[0],b[1],o.sar*b[0],0);{const f=FLESH.smooth((-5.75-L.lw)/.5);uPress.value.set(1,1,2.4-1.3*f,3.8-1.3*f);}uSink.value=L.lw>-5.3?0:Math.min(1e3,.42*Math.pow(10,(-5.5-L.lw)*1.3));const far=FLESH.smooth((L.lw+5.0)/.7);fx.gain(1.12+.45*far,1.05+.15*far,.8-.35*far).fog(3.75,.42*FLESH.smooth((-4.6-L.lw)/.7));
 };
 return set;
};
FLESH.rods=function(K,name,o){
 const{THREE}=K,set=K.newSet(name),fx=FX.of(set),L=TRIP.level(set,SETS[name].world),file=FLESH.file(o.model),arr=k=>file.arr(k),val=v=>({value:v}),F=o.at*1000;
 set.mood=o.mood;const far=arr('thD'),farB=arr('moD'),n=far.length,upTo=(a,v)=>{let i=0,j=a.length;while(i<j){const m=i+j>>1;if(a[m]<v)i=m+1;else j=m;}return i;};
 const inst=(P,I,at,E)=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(E||P.map((_,i)=>(i%3===2?1:0)),3));g.setIndex(I);for(const k in at)g.setAttribute(k,new THREE.InstancedBufferAttribute(at[k],4));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);return g;};
 const c3=h=>`vec3(${FX.lin(h).map(x=>x.toFixed(4)).join(', ')})`,uB=val(new THREE.Vector4()),uG=val(new THREE.Vector4()),uH=val(new THREE.Vector4()),uW=val(new THREE.Vector4()),uPress=val(new THREE.Vector4()),uTile=val(FLESH.tile()),uRope=val(FLESH.ropes());
 const HEAD='uniform vec4 uB, uG, uH, uW; varying vec4 vR, vI; varying vec3 vSide, vFace; varying float vPool;\n',HEAD_P=`float pool(vec3 q) { vec3 d = (q - vec3(uH.y + 4.0, -14.0, 3.0)) * vec3(0.6, 1.0, 1.0); return mix(1.0, 0.13 + 0.87 * exp2(-dot(d, d) / 260.0), uG.w); }
`,C={thin:'#6c86ab',thick:'#7a3427',bare:'#8e4030',head:['#a9573f','#b86d50','#96493c'],titin:'#7c5a40',knot:'#5a4450'};
 const strip=(n,caps)=>{
 const P=[],E=[],I=[],v=(s,y,e,k)=>(P.push(s,y,0),E.push(e,k,1),P.length/3-1);for(let i=0;i<=n;i++){v(i/n,-1,0,0);v(i/n,1,0,0);if(i){const a=2*i-2;I.push(a,a+2,a+1,a+1,a+2,a+3);}}
 if(caps)for(const s of[0,1])for(const k of[1,2]){const a=[0,1,2,3,4].map(j=>v(s,Math.cos(j*Math.PI/4),Math.sin(j*Math.PI/4),k));I.push(a[0],a[1],a[2],a[0],a[2],a[3],a[0],a[3],a[4]);}
 return[P,I,E];
 },thA=arr('thA'),thB=arr('thB'),n1=upTo(far,700),gRs=[[strip(5,true),0,n1],[strip(3,false),n1,n]].map(([[P,I,E],a,b])=>inst(P,I,{iR:thA.subarray(4*a,4*b),iS:thB.subarray(4*a,4*b)},E));
 const rodsOf=geo=>FX.solid(set,{geo,rough:.62,wrap:.30,side:THREE.DoubleSide,uniforms:{uB,uG,uH,uW,uPress,uTile,uRope},head:FLESH.LOW+HEAD+`#ifdef attribute
attribute vec4 iR, iS; vec4 vEnd;
float stray(float y) { return 75.0 * sin(y * 0.0105) + 45.0 * sin(y * 0.027); }
float sway(float x, float id) { return 0.70 * sin(x * 0.0173 + id * 6.3 + uW.w * 0.5) + 0.30 * sin(x * 0.0291 + id * 17.0 - uW.w * 0.8); }
#endif
varying vec2 vCap; varying vec4 vTu;
`,
 move:`float kd = mod(iR.y, 4.0), S = uB.x, r = kd < 0.5 ? 11.0 : kd < 1.5 ? 4.1 : kd < 2.5 ? 6.5 : 2.0, A0x = iR.x * 0.5 * S, x0 = A0x + iR.z, x1 = A0x + iR.w, id = iS.w / 255.0; vec2 seam = vec2(iR.y > 7.5 ? 1.0 : 0.0, iR.y > 3.5 && iR.y < 7.5 ? 1.0 : 0.0);
if (kd > 2.5) { float e = 0.5 * S; if (iR.z < 0.0) x0 = A0x - e; else x1 = A0x + e; seam = vec2(1.0); }
bool hero = abs(iS.x) < 2.0 && abs(iS.y) < 2.0; if (uH.x > 0.0 && hero) { float gap = uH.x; if (seam.y > 0.5) x1 = min(x1, uH.y - gap); else if (seam.x > 0.5) x0 = max(x0, uH.y + gap); }
{ float R9 = uH.w * (0.62 + 0.76 * fract(id * 7.31)), h9 = R9 * R9 - 2.0 * iS.x * iS.x; h9 = h9 > 0.0 ? sqrt(h9) : 0.0; if (x0 < uH.y - h9) { x0 = uH.y - h9; seam.x = 0.0; } if (x1 > uH.y + h9) { x1 = uH.y + h9; seam.y = 0.0; } }
if (x1 - x0 < 6.0 || iS.y < -uW.y - 14.0 * fract(iS.w * 0.37)) on = 0.0;
float along = mix(x0, x1, p.x), X9 = along - A0x, wv = kd < 1.5 && !hero ? uW.x * sway(along, id) * (kd < 0.5 ? 4.6 : 4.3) : 0.0;
vR = vec4(X9, p.y, r, kd); vI = vec4(iS.z, id, iS.y, along); vPool = iS.x; vEnd = vec4(p.x > 0.5 ? 1.0 : -1.0, (p.x > 0.5 ? seam.y : seam.x) > 0.5 ? 0.0 : n.x, n.y, wv); vCap = vec2(0.0);
float fl = 950.0 * max(abs(along - uH.y + 40.0 + stray(iS.x)) - 370.0, 0.0), dp = clamp(min(iS.z, fl - iS.y), 0.0, 400.0), op = 0.15 + 0.85 * exp(-max(dp - 18.0, 0.0) / 60.0); if (kd > 0.5 && kd < 2.5) op = mix(op, 0.32 + 0.68 * exp(-dp / 150.0), 1.0 - smoothstep(-40.0, 10.0, abs(X9) - 0.5 * S + 800.0)); vBake = vec4(op, op * op, 0.0, 0.0);
float own = uB.w; vCol.rgb = kd < 0.5 ? mix(vec3(0.300, 0.052, 0.040), ${c3(C.thick)}, own) * (0.86 + 0.28 * id) : kd < 1.5 ? mix(vec3(0.350, 0.235, 0.255), ${c3(C.thin)}, own) * (0.88 + 0.24 * id) : kd < 2.5 ? mix(vec3(0.070, 0.012, 0.020), ${c3(C.knot)}, own) : mix(vec3(0.300, 0.140, 0.120), ${c3(C.titin)}, own);
vTu = kd < 0.5 ? vec4(X9 / 171.6 + floor(id * 12.0) / 12.0, 0.125, 0.119, 1.0) : kd < 1.5 ? vec4((X9 - uB.z) / 145.08 + id * 11.3, 0.375, 0.119, 1.0) : vec4(0.0);
{ float e1 = vEnd.y == 0.0 && (p.x > 0.5 ? seam.y : seam.x) > 0.5 ? 23.0 : p.x > 0.5 ? 31.0 : 17.0; vec2 off = hero ? vec2(0.0) : 7.0 * (fract(vec2(iS.w * 0.1373, iS.w * 0.0719 + iS.x * 0.311) * e1) - 0.5); p = vec3(along, (iS.xy + off) * uB.y); }`,
 last:`vec3 ax = normalize(A[0]), te = normalize(eye - vP); vSide = normalize(cross(ax, te)); vFace = cross(vSide, ax); if (dot(vFace, te) < 0.0) vFace = -vFace; float k = length(A[0]), c = dot(ax, te) * vEnd.x, ac = min(abs(c), 0.9), r9 = vR.z, ext = r9 * ac / sqrt(1.0 - ac * ac);
if (vEnd.y > 0.0) { if (c > 0.0) { vCap = vec2(1.0, vEnd.z > 1.5 ? -vEnd.y : vEnd.y); vP += (ax * (vEnd.x * vCap.y * ext) + te * (0.5 * r9)) * k; } else if (vEnd.z < 1.5) vP += ax * (vEnd.x * vEnd.y * ext * k); } else if (vEnd.z > 0.5 && c > 0.0) vCap.x = 1.0;
vP += vSide * ((vR.y + vEnd.w / r9) * r9 * k); `+FLESH.LOWED,
 fhead:'uniform sampler2D uTile, uRope;\n'+HEAD_P+'float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }\n',
 body:`
float kd = vR.w, r = vR.z, v = clamp(vR.y, -1.0, 1.0), x = vR.x, X = abs(x), op = vBake.x; vec3 ax = normalize(cross(vFace, vSide)), n0 = normalize(vSide * v + vFace * sqrt(max(1.0 - v * v, 0.02))); m.n = n0;
float bare = kd < 0.5 ? 1.0 - smoothstep(72.0, 88.0, X) : 0.0; if (bare > 0.0) m.col = mix(m.col, mix(m.col * 1.2, ${c3(C.bare)}, uB.w), bare); vec3 plain = m.col;
vec4 q9 = texture2D(uRope, vec2(vTu.x, vTu.y + vTu.z * v)); float some = vTu.w * (1.0 - bare) * (kd < 0.5 ? 1.0 - 0.5 * uG.x : 1.0); m.n = normalize(n0 + (ax * (q9.r - 0.5) + vSide * (q9.g - 0.5)) * (1.55 * some)); m.col *= mix(1.0, 2.0 * q9.b, some);
if (uH.z > 0.0) {
float px = fwidth(vR.x) + fwidth(vR.y) * r * 0.7, w = asin(v), id = vI.y * 71.0; vec3 c = plain, n9 = n0;
if (kd < 0.5) {
float g = 0.0; vec2 to = vec2(0.0); for (int k = -1; k <= 1; k++) { float R0 = floor(x / 14.3) + float(k), a0 = R0 * 0.349 + id, c1 = (w - a0) / 1.0472, j = floor(c1 + 0.5), h = h1(R0 * 3.7 + j * 17.3 + id); vec2 at = vec2((R0 + 0.5 + (h - 0.5) * 0.35) * 14.3, j * 1.0472 + a0), d = vec2((x - at.x) / 7.4, (w - at.y) * 11.0 / 5.2); float b = 1.0 - dot(d, d); if (b > g) { g = b; to = d; } }
float knob = (1.0 - bare) * smoothstep(0.0, 0.35, g) * (1.0 - 0.55 * uG.x); n9 = normalize(n0 + (ax * to.x + vSide * to.y) * 0.75 * knob); c *= mix(1.0, 0.62 + 0.75 * g, (1.0 - bare) * (1.0 - 0.5 * uG.x)); float s = sin(x * 0.44 + w * 3.0 + id) * 0.5 + 0.5; c *= 1.0 - 0.28 * max(bare, uG.x) * s; n9 = normalize(n9 + ax * cos(x * 0.44 + w * 3.0 + id) * 0.25 * max(bare, uG.x));
float fine = 1.0 - smoothstep(0.10, 0.40, px); if (fine > 0.0) { vec2 u = vec2(x, w * 11.0); float st = (w * 11.0 + x * 0.16) / 4.4 + id, bulge = fract(st) - 0.5; vec4 a = texture2D(uTile, u * 0.055 + id), b = texture2D(uTile, u * 0.055 + id + vec2(0.005, 0.0)), c2 = texture2D(uTile, u * 0.055 + id + vec2(0.0, 0.005)); n9 = normalize(n9 + fine * (vSide * bulge * 1.0 + (ax * (b.r - a.r) + vSide * (c2.r - a.r)) * 0.8)); c *= mix(1.0, (1.0 - 1.1 * bulge * bulge) * (1.12 - 0.35 * a.r), fine); }
} else if (kd < 1.5) { float s = (x - uB.z) / 5.58, tw = s * 0.24166 + id, two = v - 0.42 * sin(tw), up = two > 0.0 ? 1.0 : -1.0; vec2 d = vec2((fract(s + (up > 0.0 ? 0.0 : 0.5)) - 0.5) * 2.0, (abs(two) - 0.45) * 2.1); float q = dot(d, d); n9 = normalize(n0 + 0.8 * (ax * d.x + vSide * d.y * up)); c *= 1.12 - 0.62 * smoothstep(0.35, 1.25, q); }
else n9 = normalize(n0 + ax * sin(x * 0.35 + id) * 0.4 + vSide * sin(x * 0.21 + id * 3.0) * 0.4);
m.n = normalize(mix(m.n, n9, uH.z)); m.col = mix(m.col, c, uH.z);
}
if (kd < 0.5) m.col *= 1.0 - 0.33 * exp2(-x * x / 500.0);
if (vCap.x > 0.5) { m.n = normalize(ax * sign(dot(ax, V)) + n0 * 0.35 * abs(vCap.y)); float g9 = texture2D(uTile, vec2(v, vCap.y) * 0.21 + vI.y * 71.0).b; m.col = plain * (0.95 + 0.5 * (g9 - 0.5)); m.open = op * 0.95; }
m.open *= 0.50 + 0.50 * clamp(m.n.z * 0.7 + 0.3, 0.0, 1.0); if (uG.w > 0.0) { float pl = pool(vec3(vI.w, vPool, vI.z)); m.col *= pl; m.open *= mix(0.6, 1.0, pl); m.emi += vBk * (1.0 - pl) * 0.8; }
`});
 const rods=gRs.map(rodsOf);
 const moA=arr('moA'),moB=arr('moB'),out=FLESH.lobes.edge(12),gF=(()=>{const P=[0,-1,0,0,1,0,.5,-1,0,.5,1,0,1,-1,0,1,1,0],I=[0,2,1,1,2,3,2,4,3,3,4,5];P.push(.04,.04,1);out.forEach(([x,y],i)=>{P.push(x,y,1);I.push(6,7+i,7+(i+1)%out.length);});return inst(P,I,{iP:moA,iQ0:moB});})();
 const gB=inst([0,-1,0,0,1,0,.34,-1,0,.34,1,0,.68,-1,0,.68,1,0,1,-1,0,1,1,0,-1,-1,1,-1,1,1,1,-1,1,1,1,1],[0,2,1,1,2,3,2,4,3,3,4,5,4,6,5,5,6,7,8,10,9,9,10,11],{iP:moA,iQ0:moB});
 const HEADS={rough:.60,wrap:.40,side:THREE.DoubleSide,uniforms:{uB,uG,uH,uW,uPress,uTile,uRope},head:'#ifdef attribute\nattribute vec4 iP, iQ0; vec3 hAx; float hR, hS;\n#endif\n'+FLESH.LOW+HEAD+HEAD_P,fhead:'uniform sampler2D uTile, uRope;\n',
 move:`vec4 iQ = vec4(iQ0.xy / 255.0, exp(-max(iQ0.z - 16.0, 0.0) / 46.0), iQ0.w); float far9 = iP.x < -${(o.rest/2).toFixed(1)} ? ${o.rest.toFixed(1)} - uB.x : 0.0, aw = iP.w * 0.0174533, sg = iP.x < 0.0 ? 1.0 : -1.0, grow = smoothstep(iQ.y * 0.5, iQ.y * 0.5 + 0.5, uG.x), ph = fract(uG.z * (0.6 + 0.5 * iQ.x) + iQ.y * 7.0), hold = iQ.w * smoothstep(iQ.x * 0.75, iQ.x * 0.75 + 0.25, uG.y), stroke = hold * smoothstep(0.15, 1.0, uG.y);
vec3 e = vec3(0.0, cos(aw), sin(aw)), wob = vec3(sin(uT * 2.1 + iQ.x * 40.0), sin(uT * 1.7 + iQ.y * 50.0), sin(uT * 2.6 + iQ.x * 70.0)); float a2 = aw + (iQ.x - 0.5) * 1.5 + 0.12 * wob.x; vec3 ef = vec3(0.0, cos(a2), sin(a2));
vec3 P0 = vec3(iP.x, iP.yz) + e * 4.0, Cf = vec3(iP.x - sg * (13.0 + 9.0 * iQ.y), iP.yz) + ef * (16.0 + 3.5 * iQ.x) + wob * 0.8, Ch = vec3(iP.x - sg * (17.0 - 6.0 * stroke), iP.yz) + e * 18.2, Cc = mix(Cf, Ch, hold);
vec3 xf = normalize(vec3(-sg * (0.9 - iQ.y), ef.yz * (0.5 + iQ.x))), xh = normalize(vec3(-sg * (0.75 - 0.9 * stroke), e.yz)); hAx = normalize(mix(xf, xh, hold));
vec3 P2 = Cc - hAx * 7.2, P1 = P0 + vec3(-sg * 3.0, 0.0, 0.0) + mix(ef, e, hold) * 3.5; float s = p.x; vec3 bez, tan_;
if (p.z < 0.5) { bez = mix(mix(P0, P1, s), mix(P1, P2, s), s); tan_ = normalize(mix(P1 - P0, P2 - P1, s) + 1e-3); hAx = tan_; hR = mix(2.6, 1.55, smoothstep(0.0, 0.5, s)); hS = 0.0; }
else { bez = Cc; hR = 6.2; hS = s; }
if (uH.x > 0.0 && abs(iP.z) < 2.0 && abs(iP.y + 26.0) < 2.0 && cos(aw) > 0.4 && abs(iP.x - uH.y - 14.0) < 30.0) on = 0.0; if (grow < 0.02 || iP.z < -uW.y || iQ0.z > uW.y * 0.72) on = 0.0; vPool = pool(vec3(Cc.x, Cc.yz));
vR = vec4(p.z < 0.5 ? s : p.x, p.y, iQ.x, p.z); vI = vec4(iQ.xy, hR, iQ.z); p = mix(P0, bez, grow); hR *= grow; p = vec3(p.x + far9, p.yz * uB.y); vBake = vec4(mix(iQ.z, 1.0, 0.25), iQ.z, 0.6, 0.0);`,
 last:`vec3 ax = normalize(A[0] * hAx.x + A[1] * hAx.y + A[2] * hAx.z), te = normalize(eye - vP); vec3 sd = cross(ax, te); float sl = length(sd); vSide = sl > 1e-3 ? sd / sl : normalize(cross(vec3(0.0, 1.0, 0.0), te)); vFace = te; float k = length(A[0]); if (vR.w < 0.5) { vFace = normalize(cross(vSide, ax)); if (dot(vFace, te) < 0.0) vFace = -vFace; vP += vSide * (vR.y * hR * k); } else { vec3 al = cross(te, vSide); if (dot(al, ax) < 0.0) al = -al; vP += (al * (hS * mix(hR, hR * 1.62, sl)) + vSide * (vR.y * hR * 1.08) + te * 4.0) * k; } `+FLESH.LOWED,};
 const heads=FX.solid(set,Object.assign({geo:gB,near:1,
 body:`
vec3 col = vI.x < 0.4 ? ${c3(C.head[0])} : vI.x < 0.75 ? ${c3(C.head[1])} : ${c3(C.head[2])}; col *= 0.78 + 0.44 * vI.y;
if (vR.w < 0.5) { float v = clamp(vR.y, -1.0, 1.0); vec3 ax = normalize(cross(vFace, vSide)); m.n = normalize(vSide * v + vFace * sqrt(max(1.0 - v * v, 0.02))); float tw = vR.x * 16.0 + vI.x * 9.0; m.n = normalize(m.n + ax * cos(tw + v * 1.4) * 0.35); m.col = col * mix(0.50, 0.95, vR.x) * (0.88 + 0.16 * sin(tw + v * 1.4)); }
else {
vec3 al = normalize(cross(vFace, vSide)); vec2 q = vR.xy; float px = fwidth(q.x) + fwidth(q.y), g = -9.0, sh = 1.0; vec3 nn = vFace; q += 0.035 * vec2(sin(q.y * 9.0 + vI.x * 30.0), sin(q.x * 11.0 + vI.y * 30.0));
vec3 B[4]; B[0] = vec3(0.10, 0.10, 0.62); B[1] = vec3(0.52, -0.28, 0.42); B[2] = vec3(0.34, 0.46, 0.40); B[3] = vec3(-0.55, -0.12, 0.38); float sm = 0.0; vec2 to = vec2(0.0); float hh = 0.0;
int most = vI.w < 0.45 ? 2 : 4; for (int i = 0; i < most; i++) { vec2 d = (q - B[i].xy) * vec2(1.0, 0.82); float r = B[i].z * (0.94 + 0.12 * fract(vI.y * 13.0 + float(i) * 0.37)), b = 1.0 - dot(d, d) / (r * r); g = max(g, b); float w = b > 0.0 ? r * sqrt(b) : 0.0; float ww = w * w * w; to += ww * d / r; hh += ww * sqrt(max(b, 0.0)); sm += ww; }
fxCov *= clamp(g / max(fwidth(g), 1e-4) + 0.5, 0.0, 1.0); if (sm > 0.0) { to /= sm; hh /= sm; }
float fine = 1.0 - smoothstep(0.05, 0.16, px); vec2 b1 = vec2(sin(q.x * 13.0 + 3.0 * sin(q.y * 7.0 + vI.x * 20.0)), sin(q.y * 14.0 + 3.0 * sin(q.x * 8.0 + vI.y * 20.0))); to += b1 * 0.13 * fine; m.n = normalize((al * to.x - vSide * -to.y) + vFace * max(hh, 0.18));
float atom = 1.0 - smoothstep(0.012, 0.05, px); if (atom > 0.0) { vec2 u = vR.xy * vec2(1.6, 1.0) * 0.62 + vI.xy * 7.0; vec4 a = texture2D(uTile, u), b = texture2D(uTile, u + vec2(0.006, 0.0)), c = texture2D(uTile, u + vec2(0.0, 0.006)); m.n = normalize(m.n + atom * 0.55 * (al * (b.r - a.r) + vSide * (c.r - a.r))); col *= mix(1.0, 1.08 - 0.28 * a.r, atom); }
m.col = mix(col, col * vec3(1.02, 1.30, 1.45), smoothstep(-0.15, -0.55, q.x) * 0.6) * (0.86 + 0.20 * hh + 0.05 * fine * (b1.x + b1.y)); m.open *= 0.45 + 0.55 * hh;
}
m.open *= 0.55 + 0.45 * clamp(m.n.z * 0.8 + 0.4, 0.0, 1.0); float pl = vPool; m.col *= pl; m.open *= mix(0.6, 1.0, pl); m.emi += vBk * (1.0 - pl) * 0.8;
`},HEADS)),flats=FX.solid(set,Object.assign({geo:gF,body:`
m.col = (vI.x < 0.4 ? ${c3(C.head[0])} : vI.x < 0.75 ? ${c3(C.head[1])} : ${c3(C.head[2])}) * (0.78 + 0.44 * vI.y);
if (vR.w < 0.5) { float v = clamp(vR.y, -1.0, 1.0); m.n = normalize(vSide * v + vFace * sqrt(max(1.0 - v * v, 0.02))); m.col *= mix(0.50, 0.95, vR.x); }
else { vec4 q = texture2D(uRope, vec2(vI.y > 0.5 ? 0.75 : 0.25, 0.75) + vR.xy * 0.244); m.n = normalize(cross(vFace, vSide) * (2.0 * q.r - 1.0) + vSide * (2.0 * q.g - 1.0) + vFace * max(q.b, 0.18)); m.col *= mix(vec3(1.0), vec3(1.02, 1.30, 1.45), smoothstep(-0.15, -0.55, vR.x) * 0.6) * (1.25 * q.a); m.open *= 0.45 + 0.55 * q.b; }
m.open *= 0.55 + 0.45 * clamp(m.n.z * 0.8 + 0.4, 0.0, 1.0);
`},HEADS));
 const R1=gRs.map((g,i)=>new THREE.Mesh(g,rods[i])),B1=new THREE.Mesh(gB,heads),F1=new THREE.Mesh(gF,flats);for(const e of[...R1,F1,B1]){e.frustumCulled=false;e.renderOrder=-2;}L.g.add(F1,B1,...R1);
 set.update=(S,t)=>{
 if(!L.put(S))return;const lw=L.lw,b=o.beat(t,lw),nm=L.w*1e9,sm=FLESH.smooth;
 const R=420*Math.pow(10,(-5.5-lw)*1.3);uB.value.set(o.sar*b[0],1,o.glide(t)%145.08,sm((-5.75-lw)/.75));uW.value.set(sm((-5.3-lw)/.3)*(1-sm((-6.45-lw)/.35)),lw>-6.3?1e4:60+60*(1-sm((-6.3-lw)/.35)),0,t);uPress.value.set(1,1,2.6,4.2);uG.value.set(sm((-5.95-lw)/.45),o.act(t),t,sm((-7.12-lw)/.5));uH.value.set(134*sm((-7.0-lw)/.1),F,sm((-6.55-lw)/.2),Math.min(R,1e6));
 const nR=upTo(far,Math.max(Math.min(5.2*nm,1.4*R),260));gRs[0].instanceCount=Math.min(nR,n1);gRs[1].instanceCount=Math.max(0,nR-n1);R1[1].visible=nR>n1;F1.visible=lw<-5.95&&lw>-6.72;B1.visible=lw<=-6.72;gB.instanceCount=gF.instanceCount=upTo(farB,Math.max(3.6*nm,210));fx.gain(1.25,1.0,.8).fog(3.75,.42);
 };
 return set;
};
SETS.sarco=inSlices(function*(K){
 const{THREE,clamp,lerp}=K;if(late())yield;const set=K.newSet('sarco');if(late())yield;const D=MUSCLE_DATA;if(late())yield;const J=D.join;if(late())yield;const C=D.colours;if(late())yield;const FB=J.fibre;if(late())yield;const TH=J.thread;if(late())yield;const M=MODELS.meta('sarco');if(late())yield;const fx=FX.of(set);if(late())yield;const PI=Math.PI;if(late())yield;const TAU=2*PI;if(late())yield;const D2R=PI/180;if(late())yield;const R=K.rng(23);if(late())yield;
 const A=n=>MODELS.arr('sarco',n);if(late())yield;const s01=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};if(late())yield;const seg=(a,b,x)=>s01((x-a)/(b-a));if(late())yield;const f=v=>Number(v).toFixed(5);if(late())yield;const u1=v=>({value:v});if(late())yield;const v3=(x,y,z)=>({value:new THREE.Vector3(x,y,z)});if(late())yield;const v4=(x,y,z,w)=>({value:new THREE.Vector4(x,y,z,w)});if(late())yield;const col=h=>`vec3(${FX.lin(h).map(f).join(', ')})`;if(late())yield;
 const root=new THREE.Group();if(late())yield;const fib=new THREE.Group();if(late())yield;set.group.add(root);if(late())yield;root.add(fib);if(late())yield;
 const{S0,SA,thick:LA,thin:LT,tri:TX,bare:BARE}=M;if(late())yield;const AT=M.at;if(late())yield;const FAT=1.2;if(late())yield;const SEC=A('sec').map((v,i)=>(i%4<2?v*FAT:v));if(late())yield;const RP=A('ropes');if(late())yield;const NR=RP.length/20;if(late())yield;
 const FT=3;if(late())yield;const LAT=M.a*FT;if(late())yield;const CROWN=M.crown*FT*1.5;if(late())yield;const SR=2.7;if(late())yield;const SP=2.05;if(late())yield;const FREE=13;if(late())yield;const SLIDE=8.45;if(late())yield;const FAR=5.75;if(late())yield;const DISC=.09;if(late())yield;
 const secAt=s=>{const x=(((s%1)+1)%1)*64,i=Math.floor(x),k=x-i,q=j=>SEC[4*i+j]+(SEC[4*((i+1)%64)+j]-SEC[4*i+j])*k;return[q(0),q(1),q(2),q(3)];};if(late())yield;
 const reach=(y,z,dy,dz)=>{let far=0;for(let i=0,j=63;i<64;j=i++){const ay=SEC[4*j]-y,az=SEC[4*j+1]-z,ey=SEC[4*i]-SEC[4*j],ez=SEC[4*i+1]-SEC[4*j+1],den=dy*ez-dz*ey;if(Math.abs(den)<1e-9)continue;const t=(ay*ez-az*ey)/den,u=(ay*dz-az*dy)/den;if(t>0&&u>=0&&u<=1)far=Math.max(far,t);}return far;};if(late())yield;
 const inside=(y,z)=>{let c=false;for(let i=0,j=63;i<64;j=i++){const y1=SEC[4*i],z1=SEC[4*i+1],y2=SEC[4*j],z2=SEC[4*j+1];if((z1>z)!==(z2>z)&&y<(y2-y1)*(z-z1)/(z2-z1)+y1)c=!c;}return c;};if(late())yield;
 const FRONT=.222;if(late())yield;const HALF=.245;if(late())yield;const uKey=v3(...FX.KEY);if(late())yield;const U={uKey,uG:v4(S0,1,0,0),uN:v4(1,1,1,0),uH:v4(9,0,9,0),uW:v4(0,0,0,0),uE:v4(0,0,0,0),uL:v4(1,1,1,1),uM:v4(-9,0,-9,0),uT2:v4(-1,1,0,0),uAp:v4(0,0,0,0),
 uSec:{value:Array.from({length:64},(_,i)=>new THREE.Vector4(...SEC.subarray(4*i,4*i+4)))},uFace:{value:MODELS.tex('sarco','face')},uBare:{value:MODELS.tex('sarco','bare',{repeat:true})},uLean:{value:MODELS.tex('sarco','lean',{repeat:true})},uNet:{value:MODELS.tex('sarco','net',{repeat:true})},uRope:{value:SETS.sarco.rope()}};if(late())yield;
 const HEAD=`
uniform vec4 uG, uH, uW, uE, uN, uL, uM, uT2, uAp; const float S0 = ${f(S0)}, LA = ${f(LA)}, LT = ${f(LT)};
float hash1(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
float hash2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise2(vec2 p) { vec2 i = floor(p), g = p - i; g = g * g * (3.0 - 2.0 * g); return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), g.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), g.x), g.y); }
#ifdef attribute
uniform vec4 uSec[64];

float haze(vec3 P, vec3 eye) { float h = max(-dot(P, normalize(eye)) - uH.x, 0.0) * uH.y, l = max(abs(P.x) - uH.z, 0.0) * uH.w; return exp2(-h * sqrt(h) - l * sqrt(l)); }

float along(float X) { float k = floor(X / S0 + 0.5), u = X - S0 * k, a = abs(u); return k * uG.x + sign(u) * (min(a, LA) + max(a - LA, 0.0) * (uG.x * 0.5 - LA) / ${f(S0/2-LA)}); }

vec4 section(float s) { float x = fract(s + ${f(FRONT)}) * 64.0, i = floor(x); int a = int(i), b = a == 63 ? 0 : a + 1; return mix(uSec[a], uSec[b], x - i); }

float swell(float X) { float u = abs(X - S0 * floor(X / S0 + 0.5)), z = S0 * 0.5 - u; return 1.0 + 0.035 * exp(-z * z * 260.0) - 0.050 * smoothstep(LA - 0.05, LA + 0.18, u) * (1.0 - exp(-z * z * 60.0)); }
#endif
`;if(late())yield;const HAZED='vOn = uA * haze(vP, eye);';if(late())yield;
 const own=(o,more)=>Object.assign({},o,{uniforms:Object.assign({},U,o.uniforms),head:HEAD+(o.head||''),last:(o.last||'')+(o.soft||HAZED)});if(late())yield;
 const add=(g,o,to)=>{const m=FX.solid(set,own(Object.assign({geo:g},o))),e=new THREE.Mesh(g,m);e.frustumCulled=false;(to||root).add(e);return e;};if(late())yield;
 const ball=new THREE.Sphere(new THREE.Vector3(),1e4);if(late())yield;const plain=(P,N,I)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);g.boundingSphere=ball;return g;};if(late())yield;
 const copies=(g0,n,attrs)=>{const g=new THREE.InstancedBufferGeometry();g.index=g0.index;for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);g.instanceCount=n;for(const k in attrs)g.setAttribute(k,new THREE.InstancedBufferAttribute(attrs[k],attrs[k].length/n));g.boundingSphere=ball;return g;};if(late())yield;
 const cols=(L,at,w)=>{const a=new Float32Array(L.length*w);L.forEach((e,i)=>{for(let k=0;k<w;k++)a[w*i+k]=e[at+k];});return a;};if(late())yield;
 const lit=(L,n)=>{const o={};for(let k=0;k<n;k++)o['i'+'ABCDEFG'[k]]=cols(L,4*k,4);return o;};if(late())yield;const IN=n=>`
#ifdef attribute
attribute vec4 ${'ABCDEFG'.slice(0,n).split('').map(c=>'i'+c).join(', ')};
#endif
`;if(late())yield;
 const grid=(rows,n,P)=>{const p=[],q=[],I=[];for(let j=0;j<rows;j++)for(let i=0;i<=n;i++){p.push(...P(j,i));q.push(0,0,1);if(j&&i){const a=j*(n+1)+i;I.push(a-n-2,a-n-1,a-1,a-n-1,a,a-1);}}return plain(p,q,I);};if(late())yield;
 const mesh=(n,index=n)=>{const g=new THREE.BufferGeometry(),a=(k,x,w)=>g.setAttribute(k,new THREE.BufferAttribute(x,4,w));a('position',A(n+'_p'),true);a('normal',A(n+'_n'),true);a('aMat',A(n+'_b'),true);g.setIndex(new THREE.BufferAttribute(A(index+'_i'),1));let more=null;try{more=A(n+'_m');}catch(e){more=null;}if(more)a('aM',more,false);g.boundingSphere=ball;g.name='sarco/'+n;return g;};if(late())yield;
 const tile=SETS.gap&&SETS.gap.skin?SETS.gap.skin():(yield*(function*(){const t=new THREE.DataTexture(new Uint8Array([150,50,128,40]),1,1);if(late())yield;t.needsUpdate=true;if(late())yield;return t;})());if(late())yield;
 U.uSk=v4(.5,.38,0,0);if(late())yield;
 const gS=mesh('skin');if(late())yield;const skin=add(gS,{col:'#5b241b',rough:.46,coat:.70,side:THREE.DoubleSide,uniforms:{uTile:{value:tile}},
 head:`
varying vec3 vO, vK; varying vec4 vSk; uniform vec4 uSk;
#ifdef attribute
attribute vec4 aM;
#else
uniform sampler2D uTile;
#endif
`,move:`p *= ${f(M.box.skin)}; n = normalize(n); { float th = aM.y * 0.001, r = length(p.yz), t = aM.x * 0.001, e = uE.x + 0.55 * sin(th * 2.0 + 1.0) + 0.30 * sin(th * 5.0) + 0.14 * sin(th * 11.0 + 2.0); vec2 o = p.yz / r;
if (t >= 0.0) { float g = t * 4.4, q = 0.20 + 0.05 * sin(th * 7.0); p.x = e + q * sin(g); r += q * (1.0 - cos(g)); n = vec3(-sin(g) , o * -cos(g)) * -1.0; } else p.x = min(p.x, e);
p.yz = o * r; vK = vec3(t, e - p.x, aM.z * 0.001); vO = vec3(p.x + ${f(M.gx)}, p.yz); vec2 q = vec2(vO.x, (th > 3.14159265 ? th - 6.2831853 : th) * 8.0); vSk = vec4(q.x / 19.2, th * 8.0 / 12.5663706, 0.42 * (noise2(vec2(q.x * 0.25, q.y * 0.55)) - 0.5), noise2(vec2(q.x * 0.55, q.y * 0.9)) - 0.5); }`,
 last:'vP += normalize(vP - eye) * (uE.y * length(W[1].xyz)); ',
 body:`
if (!gl_FrontFacing) { if (vK.x >= 0.0) { m.col = ${col('#8a5347')}; m.coat *= 0.12; m.rough = 0.6; m.open *= 0.85; } else { m.col *= 0.42; m.coat *= 0.3; m.sun *= 0.4; m.open *= 0.6; } }
else { vec4 s = texture(uTile, vSk.xy, uSk.x); m.coat *= s.a; m.col *= s.r * 1.6 * (1.0 + 0.30 * vSk.w); m.col = mix(m.col, ${col('#8d7387')} * 0.5, uSk.z * smoothstep(0.05, 0.5, vK.z)); m.n = normalize(m.n + normalize(vec3(0.0, -vO.z, vO.y)) * ((s.b - 0.5) * 0.9 * uSk.y + vSk.z)); }
{ float lip = (1.0 - smoothstep(0.0, 0.5, vK.y)) * smoothstep(0.0, -1.0, uE.x); m.col = mix(m.col, ${col("#a86a58")}, 0.65 * lip); } m.sun *= uT2.y; m.open *= uT2.y;`},fib);if(late())yield;
 skin.position.x=FREE;if(late())yield;
 const gB=mesh('bundle');if(late())yield;const bundle=add(gB,{rough:.60,wrap:.12,col:'#ffffff',grain:{tile:5,scale:2.2,bump:.36,col:.14,rough:.25},head:`varying vec3 vO, vX, vY; varying vec4 vF;
#ifndef attribute
uniform sampler2D uFace;
#else
attribute vec4 aM;
#endif
`,move:`p *= ${f(M.box.bundle)}; n = normalize(n); vO = p; { float kd = aM.z * 0.001, sd = aM.w * 0.001; vF = vec4(vec2(p.z / 0.016 + ${f(M.pic[1])}, p.y / 0.016 + ${f(M.pic[2])}) / 1120.0, 0.0, 1.0); vX = vec3(0.0); vY = vec3(0.0);
if (kd < 1.5) { vF.z = 0.62 * (0.86 + 0.28 * sd); vBake.x *= 0.85; } else if (kd < 2.5) vY = ${col('#4c2f3a')}; else if (kd < 3.5) vF.z = 0.9; else if (kd < 4.5) vY = ${col('#524058')}; else if (kd < 5.5) { vF.z = 0.40; vY = ${col('#4a3853')} * 0.35; } else { vF.z = 0.6; vF.w = 0.0; vBake.x *= 0.5; }
{ float q = length(p.yz - vec2(${f(AT[0])}, ${f(AT[1])})); vBake.xy *= uT2.y * mix(1.0, 0.45 + 0.055 * q, uG.w); } }`,
 body:`vec3 pic = texture2D(uFace, vF.xy).rgb; pic *= pic; m.col = (pic * vF.z + vX * dot(pic, vec3(0.333)) + vY * (0.6 + 0.8 * g.z)) * (0.93 + 0.14 * g.z); { float e = dot(m.n, normalize(vV)); m.rough = mix(1.0, m.rough, smoothstep(0.30, 0.75, e)); m.col *= 1.0 + 1.6 * smoothstep(0.65, 0.15, e); }`},fib);if(late())yield;
 const BARE_=`
#ifndef attribute
uniform sampler2D uBare, uLean, uNet, uFace;
void strandIs(inout Mat m, vec2 uv, float tone, vec3 T, vec3 S) { vec3 b = texture2D(uBare, uv).rgb, l = texture2D(uLean, uv).rgb; m.col = b * b * tone; vec2 e = (l.rg - 0.5) * 1.6; m.n = normalize(m.n + T * e.x + S * e.y); m.open *= 0.45 + 0.55 * l.b; m.rough += 0.18 * (0.5 - l.b); }
#endif
`;if(late())yield;
 const strands=add(mesh('bundle','strands'),{rough:.44,wrap:.12,col:'#ffffff',head:`varying vec4 vM; varying vec3 vT;
#ifdef attribute
attribute vec4 aM;
#endif
`+BARE_,move:`p *= ${f(M.box.bundle)}; n = normalize(n); { vec4 q = aM * 0.001; vM = vec4((p.x - q.y + 1.95) / S0 + 0.5, (q.x + q.w * 3.0) / ${f(M.round*FAT)}, 0.80 + 0.40 * q.w, 0.0); vT = normalize(cross(n, vec3(1.0, 0.0, 0.0))); vBake.xy *= uT2.y; }`,
 body:`strandIs(m, vM.xy, vM.z, vec3(1.0, 0.0, 0.0), vT);`},fib);if(late())yield;
 const bean=(a,b)=>{const P=[],I=[];for(let j=0;j<=b;j++)for(let i=0;i<a;i++){const v=PI*j/b,w=TAU*i/a;P.push(Math.cos(v),Math.sin(v)*Math.cos(w),Math.sin(v)*Math.sin(w));}for(let j=0;j<b;j++)for(let i=0;i<a;i++){const p=j*a+i,q=j*a+(i+1)%a;if(j)I.push(p,p+a,q);if(j<b-1)I.push(q,p+a,q+a);}return plain(P,P,I);};if(late())yield;
 const SD=A('side');if(late())yield;const ns=SD.length/8;if(late())yield;const nn=M.nuclei.length;if(late())yield;const OUTR=a=>{const n=M.outline.length;let u=a/TAU*n;u=((u%n)+n)%n;const i=Math.floor(u);return lerp(M.outline[i],M.outline[(i+1)%n],u-i);};if(late())yield;
 let beans;if(late())yield;let nuclei;if(late())yield;{const a=new Float32Array(4*ns);if(late())yield;const b=new Float32Array(4*ns);if(late())yield;yield*(function*(){for(let i=0;i<ns;i++){if(late())yield;const e=8*i,r=OUTR(SD[e+2])-SD[e+3];a.set([-.65-S0*SD[e]+SD[e+1],r,SD[e+2],SD[e+7]],4*i);b.set([SD[e+4],SD[e+5],SD[e+6],R()],4*i);}})();if(late())yield;
 const c=new Float32Array(4*nn);if(late())yield;const d=new Float32Array(4*nn);if(late())yield;yield*inTurn(M.nuclei,function*(q,i){c.set([q[0],Math.min(OUTR(q[1]-.13),OUTR(q[1]),OUTR(q[1]+.13))-.38,q[1],PI/2],4*i);d.set([q[2],q[4],q[3],2+i],4*i);});
 const LUMP={rough:.46,wrap:.3,grain:{tile:5,scale:3,bump:.35,col:.2,rough:.2},head:`varying vec4 vM; varying vec3 vO;
#ifdef attribute
attribute vec4 iB, iC;
#endif
`,move:`{ vec3 a = vec3(p.x * iC.x, p.y * iC.y, p.z * iC.z), e = n / iC.xyz; a.y += -0.10 * a.x * a.x / 8.0 * (1.0 - step(1.5, iC.w)); if (iC.w < 1.5) { a.yz *= 1.0 + 0.16 * sin(p.x * 5.0 + iC.w * 40.0); a.z += 0.35 * iC.z * sin(p.x * 2.6 + iC.w * 31.0); }
float c = cos(iB.w), s = sin(iB.w); vec3 q1 = vec3(s * a.x - c * a.z, a.y, c * a.x + s * a.z), n1 = vec3(s * e.x - c * e.z, e.y, c * e.x + s * e.z);
float th = iB.z + q1.z / iB.y, ct = cos(th), st = sin(th); p = vec3(iB.x + q1.x, vec2(ct, st) * (iB.y + q1.y)); n = normalize(vec3(n1.x, vec2(ct, st) * n1.y + vec2(-st, ct) * n1.z)); vO = p; vM = vec4(iC.w, clamp(n1.y / length(n1) * 0.5 + 0.5, 0.0, 1.0), 0.0, 0.0); vBake.x = mix(0.25, 1.0, vM.y) * uT2.y; vBake.y = mix(0.35, 1.0, vM.y) * uT2.y; }`,
 body:`if (vM.x > 1.5) { vec2 w = vec2(vO.x, atan(vO.z, vO.y) * 8.0); float c = texture(uGrain, vec3(w * 0.11, 5.0)).z * 0.7 + 0.3 * g.z; m.col = mix(${col('#3a2a40')}, ${col('#66526d')}, smoothstep(0.34, 0.66, c)); } else m.col = mix(${col('#50303c')}, ${col('#7b525f')}, fract(vM.x * 7.0)) * (0.80 + 0.4 * g.z);`};if(late())yield;beans=add(copies(bean(6,4),ns,{iB:a,iC:b}),LUMP,fib);if(late())yield;nuclei=add(copies(bean(18,12),nn,{iB:c,iC:d}),LUMP,fib);}if(late())yield;
 const OUTL=`
#ifdef attribute

vec3 way(vec4 a, vec4 b, vec4 c, float s, float len, out vec3 T, out vec3 N, out vec3 B) {
float th = b.y * uG.w, u = max(s - b.z, 0.0), L = max(len - b.z, 0.5), q = u / L; vec2 d = vec2(cos(b.x), sin(b.x));
float an = th * q, k = th / L, x = s, y = 0.0; if (abs(th) > 1e-3) { x = min(s, b.z) + sin(an) / k; y = (1.0 - cos(an)) / k; }
T = vec3(cos(an), d * sin(an)); N = vec3(-sin(an), d * cos(an)); B = vec3(0.0, -d.y, d.x);
vec2 e = vec2(cos(c.x), sin(c.x)); float v = max(s - c.z, 0.0), w = c.y * v * v * uG.w, dw = 2.0 * c.y * v * uG.w, h = a.w * 40.0, wob = 0.16 * uG.w * smoothstep(0.0, 3.0, s), ph = 0.35 * uW.w;
vec2 o = e * w + wob * vec2(sin(s * 0.75 + h) + 0.3 * sin(ph + h), cos(s * 0.62 + h * 1.7) + 0.3 * sin(ph * 0.8 + h * 2.0)), t = e * dw + wob * vec2(0.75 * cos(s * 0.75 + h), -0.62 * sin(s * 0.62 + h * 1.7));
vec3 P = vec3(x, a.xy * uG.y + d * y) + N * o.x + B * o.y; T = normalize(T + N * t.x + B * t.y); N = normalize(N - T * dot(N, T)); B = cross(T, N); return P;
}
#endif
`;if(late())yield;
 const ropeL=[];if(late())yield;const few=[];if(late())yield;{
 const r=K.rng(41);if(late())yield;
 yield*(function*(){for(let i=1;i<NR;i++){if(late())yield;
 const e=20*i,y=RP[e],z=RP[e+1],dy=y-AT[0],dz=z-AT[1],W=Array.from({length:12},(_,k)=>RP[e+8+k]),seed=r(),q1=r(),q2=r(),q3=r(),q4=r();
 if(y>1.6+1.6*Math.sin(z*.55+1.0)+1.3*(q1-.5))continue;
 const front=seg(.2,1.4,dz)*(1-seg(1.6+.5*dz,3.6+.5*dz,Math.abs(dy))),up=dy>1.1?1:-1,d=Math.hypot(dy,dz)||1,py=dy/d*(.10+.045*d)-.07+front*up*(.75+.5*q2),pz=dz/d*(.10+.050*d)+.10*(q3-.5)-front*.05,be=Math.atan2(pz,py+.16*(q2-.5)),th=Math.hypot(py,pz)*(.8+.5*q4);
 const len=front>.4?5.5+3.5*q1:7+6.2*Math.pow(q1,.8),fray=q3<.24&&len>6,near=(dz>-.6&&RP[e+4]<3.2||dz>1.4)&&(dy<3||front>.3);
 const row=(L,a2,amt,from,size,oa,ob,sd)=>(near?few:ropeL).push([y,z,L,sd,be,th,.5+1.4*q2,RP[e+3],a2,amt,from,size,RP[e+2],oa,ob,RP[e+4],...W]);
 if(!fray&&len>5&&r()<.42){const m=r(),at=be+(r()-.5)*2.2,o=RP[e+2]*.98+.13,st=1.2+(len-4.6)*r();ropeL.push([y,z,len,seed,be,th,.5+1.4*q2,st,q4*TAU,.014*q2,1.5,1,.135+.06*m,o*Math.cos(at),o*Math.sin(at),-1-RP[e+4],1.6+1.7*m,0,0,0,0,0,0,0,0,0,0,0]);}
 if(!fray)row(len,q4*TAU,.014*q2,1.5,.97,0,0,seed);else{const cut=len*(.50+.14*q4),n=3+Math.floor(3*q2);row(cut,0,0,2,.97,0,0,seed);for(let k=0;k<n;k++){if(late8())yield;const a=k/n*TAU+q4,o=RP[e+2]*.50;row(len*(.80+.35*r()),a+.5*r(),.015+.05*r(),cut-1.1,.40+.12*r(),o*Math.cos(a),o*Math.sin(a),r());}}
 }})();
 }if(late())yield;
 const ropeGrid=(NS,n)=>{const rows=[];for(let k=0;k<=n;k++)rows.push([k/n,0]);rows.push([1.1,0],[1.2,0],[99,1],[99,2]);return grid(rows.length,NS,(j,i)=>[rows[j][0],rows[j][1],i/NS]);};if(late())yield;
 const farL=[];if(late())yield;yield*(function*(){for(let k=0;k<11;k++){if(late())yield;farL.push([(k-5)*.92+.25*Math.sin(k*5.1),-4.2-1.3*Math.sin(k*2.3),.50+.10*Math.sin(k*3.7),(k*.37)%1]);}})();if(late())yield;
 const far=add(copies(grid(2,12,(j,i)=>[j,i/12,0]),farL.length,lit(farL,1)),{rough:.6,wrap:.3,head:IN(1)+`varying vec4 vM; varying vec3 vT;
uniform float uFar;
`+BARE_,move:`{ float X = (p.x - 0.5) * 24.0, g = p.y * 6.2831853, c = cos(g), s = sin(g), lagg = (iA.w - 0.5) * 0.045 * S0; p = vec3(along(X), iA.xy + vec2(c, s) * iA.z * (1.0 + 0.05 * sin(3.0 * g + iA.w * 40.0))); n = vec3(0.0, c, s); vT = vec3(0.0, -s, c); vM = vec4((X + lagg) / S0 + 0.5, p.y, 0.0, 0.0); vM.y = g / 6.2831853; if (uFar < 0.01 || uAR > 0.5) on = 0.0; }`,last:'',soft:'vOn = uA * 0.42 * uFar;',
 body:`{ vec3 b = texture2D(uBare, vM.xy, 3.0).rgb; m.col = b * b * 0.8; } m.open *= 0.45; m.sun *= 0.30;`,uniforms:{uFar:{value:0}}});if(late())yield;
 const ROPES={rough:.47,wrap:.14,col:'#ffffff',head:IN(7)+OUTL+`varying vec4 vM, vF; varying vec3 vT, vA;
`+BARE_,move:`{ float mi = step(iD.w, -0.5), lag = iB.w * (1.0 - mi), un = min(p.x, 1.0), s = mi > 0.5 ? iB.w + iE.x * un : p.x > 1.15 ? iA.z : p.x > 1.0 ? iA.z - 0.12 : mix(-0.25, iA.z - 0.32, p.x), end = p.x > 90.0 ? 1.0 : smoothstep(0.35, 0.0, iA.z - s), kind = p.y, ph = p.z * 6.2831853 - 1.5708, lx = -${f(SLIDE)} - lag, x0 = along(lx), sn = along(lx + s) - x0, ln = along(lx + iA.z) - x0, back = uN.w * (ln + 0.6);
float r = 1.0, dr = 0.0; { vec2 e = vec2(cos(ph), sin(ph)), c = e; vec2 w[6]; w[0] = iE.xy; w[1] = iE.zw; w[2] = iF.xy; w[3] = iF.zw; w[4] = iG.xy; w[5] = iG.zw; if (mi < 0.5) for (int k = 0; k < 6; k++) { r += dot(w[k], c); dr += float(k + 1) * dot(w[k], vec2(-c.y, c.x)); c = vec2(c.x * e.x - c.y * e.y, c.y * e.x + c.x * e.y); } float ro = mix(1.0, 0.45, uG.w * smoothstep(0.2, 2.0, s)); r = 1.0 + (r - 1.0) * ro; dr *= ro; }
vec2 er = vec2(cos(ph), sin(ph)), o = (er * r) * iD.x * iC.w, no = normalize(er * r - vec2(-er.y, er.x) * dr); float sw = swell(lx + s) * uG.y * mix(1.0, 0.86, end); if (kind > 0.5) { sw *= kind > 1.5 ? 0.0 : 0.80; sn += 0.05 * iC.w; } if (mi > 0.5) { sw = uG.y * pow(max(1.0 - pow(abs(2.0 * un - 1.0), 2.6), 0.0), 0.5) * (1.0 + 0.10 * sin(s * 6.0 + iA.w * 50.0)); kind = 0.0; no = normalize(no); } o = o * sw + iD.yz * (mi > 0.5 ? 1.0 : smoothstep(iC.z - 0.2, iC.z + 1.2, s));
float mt = 0.0; vec3 T, N, B; vec3 P = way(iA, iB, iC, sn - back, ln, T, N, B); if (mi > 0.5) { float q = 2.0 * un - 1.0; mt = 0.75 * q * q * q; } vec2 d = vec2(cos(iB.x), sin(iB.x)); vec2 l = vec2(dot(o, d), dot(o, vec2(-d.y, d.x))), nl = vec2(dot(no, d), dot(no, vec2(-d.y, d.x))); p = P + N * l.x + B * l.y; p = vec3(p.x + along(-${f(SLIDE)}), p.yz - vec2(${f(AT[0])}, ${f(AT[1])}) * uG.y); n = normalize(N * nl.x + B * nl.y + T * mt); if (kind > 0.5) n = normalize(T + n * (kind > 1.5 ? 0.0 : 0.6)); vT = normalize(cross(n, T)); vA = T;
if (sn - back < -0.3 && kind > 0.5) on = 0.0; if (uN.w > 0.985) on = 0.0; vM = vec4((lx + s) / S0 + 0.5, (ph + 1.5708) * iD.x * iC.w / ${f(M.round*FAT)} + iA.w, mi > 0.5 ? 3.0 : kind, 1.0); vF = vec4(vec2((iA.y + o.y) / 0.016 + ${f(M.pic[1])}, (iA.x + o.x) / 0.016 + ${f(M.pic[2])}) / 1120.0, 0.72 + 0.56 * fract(iA.w * 7.0), fract(iA.w * 13.0));
float near = exp(-max(sn - back, 0.0) * 0.55), glow = uM.y * exp(-pow((sn - uM.x) / 1.1, 2.0)); vBake.x = mix(1.0, 0.30, near) * mix(0.55, 1.0, uG.w) * mix(1.0, 0.70, clamp(abs(iD.w) * 0.12, 0.0, 1.0)); vBake.y = mix(1.0, 0.35, near) * mix(1.0, 0.72, clamp(abs(iD.w) * 0.12, 0.0, 1.0)); { vec2 od = p.yz - vec2(0.8, -1.6); float o2 = dot(n.yz, od / max(length(od), 0.2)); vBake.x *= 0.50 + 0.50 * smoothstep(-0.7, 0.7, o2); vBake.y *= 0.25 + 0.75 * smoothstep(-0.6, 0.35, o2 + 0.25 * n.x); } vBake.xy *= uT2.y; vM.w = 1.0 + glow; }`,
 body:`if (vM.z > 2.5) { m.col = mix(${col('#4b3040')}, ${col('#80586c')}, vF.w); m.rough = 0.42; m.coat = 0.25; } else if (vM.z > 0.5) { vec3 pic = texture2D(uFace, vF.xy).rgb; m.col = pic * pic * (0.42 * vF.z); m.rough = 0.7; } else { strandIs(m, vM.xy, vF.z, vA, vT); m.col = mix(m.col, m.col * vec3(1.12, 0.92, 0.86), vF.w); } m.col *= vM.w;`};if(late())yield;const ropes=add(copies(ropeGrid(6,8),ropeL.length,lit(ropeL,7)),ROPES);if(late())yield;const ropes2=add(copies(ropeGrid(9,15),few.length,lit(few,7)),ROPES);if(late())yield;
 const LACED=`
#ifndef attribute
void laced(inout Mat m, vec2 uv, vec3 T, vec3 S, float on) { vec3 t = texture2D(uNet, uv).rgb; float c = smoothstep(0.16, 0.42, t.b) * on, a = abs(fract(uv.x) - 0.5) * S0; vec2 e = (t.rg - 0.5) * 2.6; vec3 lace = mix(${col('#7d5a5f')}, ${col('#4f7280')}, smoothstep(0.034, 0.020, abs(a - ${f(TX)}))) * (0.42 + 0.75 * t.b); m.col = mix(m.col * (1.0 - 0.35 * on * smoothstep(0.02, 0.16, t.b)), lace, c); m.n = normalize(mix(m.n, normalize(vN + T * e.x + S * e.y), c)); m.rough = mix(m.rough, 0.42, c); }
#endif
`;if(late())yield;const ROLL=.030;if(late())yield;
 const alongs=(k0,k1,U)=>{const o=[];for(let k=k0;k<=k1;k++)for(const u of U)o.push(k*S0+u);return o;};if(late())yield;
 const tubeG=(yield*(function*(){const U=[-1.16,-1.0,-.8,-.4,0,.4,.8,1.0,1.16,1.3];if(late())yield;const a=[-SLIDE-.4,-7.8,-7.0,-6.64,-6.5].concat(alongs(-2,-1,U));if(late())yield;const b=[1.3].concat(alongs(1,1,U),[2*S0-1.16,2*S0-.8,2*S0-.3,FAR-.06]);if(late())yield;const P=[];if(late())yield;const N=[];if(late())yield;const I=[];if(late())yield;
 const part=(X,n,w)=>X.forEach((x,j)=>{for(let i=0;i<=n;i++){P.push(x,w? .5-.5*Math.cos(PI*i/n):i/n,w);N.push(0,0,1);if(i&&j){const q=P.length/3-1;I.push(q-n-2,q-n-1,q-1,q-n-1,q,q-1);}}});if(late())yield;
 part(a,36,0);if(late())yield;part(b,36,0);if(late())yield;{const q=P.length/3;if(late())yield;yield*(function*(){for(let i=0;i<=36;i++){if(late())yield;P.push(FAR,i/36,2);N.push(1,0,0);}})();if(late())yield;P.push(FAR,0,3);if(late())yield;N.push(1,0,0);if(late())yield;yield*(function*(){for(let i=0;i<36;i++){if(late())yield;I.push(q+i,q+i+1,q+37,q-37+i,q-36+i,q+i,q-36+i,q+i+1,q+i);}})();}if(late())yield;
 const wide=[];if(late())yield;yield*(function*(){for(let k=0;k<=22;k++){if(late())yield;wide.push(-1.3+2.6*k/22);}})();if(late())yield;part(wide,72,1);if(late())yield;return plain(P,N,I);})());if(late())yield;
 const tube=add(tubeG,{rough:.46,wrap:.12,side:THREE.DoubleSide,head:`varying vec4 vM, vF; varying vec3 vT;
`+BARE_+LACED,move:`{ float X = p.x, s = p.y, kd = p.z; vec4 q = section(s); vec2 at = q.xy, no = q.zw; float deepIn = 0.0;
if (kd > 0.5 && kd < 1.5) { float sd = s < 0.5 ? 1.0 : -1.0, e = min(s, 1.0 - s) * ${f(M.round*FAT)}, O = uG.z * ${f(M.round*FAT*HALF)} * (1.0 + 0.035 * sin(X * 5.0 + sd * 1.7) + 0.02 * sin(X * 13.0)); if (e < O) { float g = min((O - e) / ${f(ROLL)}, 4.6); vec4 r = section(0.5 - sd * (0.5 - O / ${f(M.round*FAT)})); vec2 N2 = r.zw, T2 = sd * vec2(N2.y, -N2.x); at = r.xy + N2 * ${f(ROLL)} * (1.0 - cos(g)) + T2 * ${f(ROLL)} * sin(g); no = N2 * cos(g) - T2 * sin(g); } }
float sw = swell(X) * uG.y; if (kd > 1.5) sw *= kd > 2.5 ? 0.0 : 0.82; p = vec3(along(X), at * sw); n = kd > 1.5 ? normalize(vec3(1.0, no * (kd > 2.5 ? 0.0 : 0.5))) : vec3(0.0, no); vT = vec3(0.0, -no.y, no.x);
float k = floor(X / S0 + 0.5), seen = uM.w * exp(-pow((k - uM.z) * 1.7, 2.0)); vM = vec4(X / S0 + 0.5, s, kd, (1.0 + 1.5 * seen + uM.y * exp(-pow((X + ${f(SLIDE)} - uM.x) / 1.1, 2.0))) * mix(max(uL.w, 0.55 * uAR), 1.0, seen)); vF = vec4(vec2((q.y * sw + ${f(AT[1])}) / 0.016 + ${f(M.pic[1])}, (q.x * sw + ${f(AT[0])}) / 0.016 + ${f(M.pic[2])}) / 1120.0, 0.0, 0.0); float near = exp(-max(X + ${f(SLIDE)}, 0.0) * 0.6); vBake.x = mix(1.0, 0.4, near); vBake.y = mix(1.0, 0.4, near); }`,
 body:`if (vM.z > 1.5) { vec3 pic = texture2D(uFace, vF.xy).rgb; m.col = pic * pic * 0.9; m.rough = 0.6; } else { strandIs(m, vM.xy, 1.0, vec3(1.0, 0.0, 0.0), vT); laced(m, vM.xy, vec3(1.0, 0.0, 0.0), vT, 1.0); } if (!gl_FrontFacing) { m.col = mix(${col('#5a2228')}, m.col, 0.25); m.sun *= 0.5; m.open *= 0.8; m.rough = 0.8; m.n = normalize(mix(-normalize(vN), m.n, 0.35)); } m.col *= vM.w;`});if(late())yield;
 const ringT=[0,.004,.010,.020,.036];if(late())yield;yield*(function*(){for(let k=1;k<40;k++){if(late())yield;ringT.push(.036+(1-.072)*k/40);}})();if(late())yield;yield*inTurn([.964,.980,.990,.996,1],function*(e){ringT.push(e)});
 const ringL=[];if(late())yield;yield*(function*(){for(const k of[0,-1,1]){if(late())yield;for(const s of[-1,1]){if(late8())yield;for(const e of[-1,1,0]){if(late8())yield;ringL.push([k*S0+s*TX+e*.070,e? .040:.036,e? .043:.021,e?0:1,k,R(),k?0:1,s]);}}}})();if(late())yield;
 const rings=add(copies(grid(ringT.length,8,(j,i)=>[ringT[j],i/8,0]),ringL.length,lit(ringL,2)),{rough:.66,wrap:.30,coat:.04,head:IN(2)+`varying vec4 vM;
`,move:`{ float gone = (1.0 - iB.z) * uG.z, O = iB.z * uG.z * 0.165 - 0.002 * iB.z, t = O + p.x * (1.0 - 2.0 * O), g = p.y * 6.2831853, L = min(p.x, 1.0 - p.x) * ${f(M.round*FAT)}, lump = iA.w > 0.5 ? 1.0 : 1.0 + mix(0.22, 0.09, iB.z) * sin(t * 43.9823 + iB.y * 30.0) + mix(0.14, 0.05, iB.z) * sin(t * 94.2478 + iB.y * 50.0), r = iA.z * lump, cap = iB.z * uG.z > 0.01 ? sqrt(clamp(L / iA.z * (2.0 - L / iA.z), 0.0, 1.0)) : 1.0; if (L > iA.z) cap = 1.0;
vec4 q = section(t); float X = iA.x + 0.012 * sin(t * 25.1327 + iB.y * 9.0 + iB.x), c = cos(g), s = sin(g); vec3 o = vec3(c * r * 1.05, q.zw * (s * r * 0.80)) * cap * (1.0 - gone); p = vec3(along(X), q.xy * uG.y * swell(X) + q.zw * (iA.y + 0.004)) + o; n = normalize(vec3(c, q.zw * s) + vec3(0.0, -q.w, q.z) * 0.25 * cos(t * 94.2478 + iB.y * 50.0) * (1.0 - iA.w) + (cap < 1.0 ? vec3(0.0, -q.w, q.z) * (p.x < 0.5 ? -1.0 : 1.0) * (1.0 - cap) : vec3(0.0)));
float back = 1.0 - abs(1.0 - 2.0 * t), u = 1.0 - min(t, 1.0 - t) * 2.0, w = (uT2.x * 1.75 - 0.35 - u) / 0.20 - 0.10 * iB.w; float sig = (exp(-w * w) + 0.25 * step(0.0, w)) * smoothstep(1.0, 0.75, uT2.x) * step(0.0, uT2.x); vM = vec4(iA.w, sig * step(-0.5, uT2.x), uE.w * (1.0 - iA.w) * iB.z, iB.z); vBake.x = 0.45 + 0.55 * (0.5 + 0.5 * s); vBake.y = mix(0.4, 1.0, 0.5 + 0.5 * s); if (gone > 0.97) on = 0.0; }`,
 body:`m.col = vM.x > 0.5 ? ${col('#4f7788')} : mix(${col('#84606c')}, ${col('#7d6aa6')}, 0.65 * vM.z); m.col *= mix(max(uL.w, 0.55 * uAR), 0.62 - 0.34 * uW.z, vM.w); float fr = 1.0 - clamp(dot(m.n, normalize(vV)), 0.0, 1.0); m.emi += vM.x > 0.5 ? ${col('#9fd2ff')} * (1.5 * vM.y) : ${col('#9fd2ff')} * ((0.03 + 0.5 * fr * fr) * vM.y) + ${col(C.calcium)} * (0.03 * vM.z);`});if(late())yield;
 const netL=[[.176,0],[.211,1],[.248,0],[.288,1]];if(late())yield;const netN=[];if(late())yield;{const r=K.rng(77);if(late())yield;const at=(o,i)=>(o? .133*i:.133*(i+.5))+.075*(r()-.5);if(late())yield;const node=netL.map(([s0,o])=>Array.from({length:22},(_,i)=>[at(o,i-11+(o?0:0)),s0+.018*(r()-.5)]));if(late())yield;const fat=x=>{const q=Math.abs(Math.abs(x)-TX);return q<.13? .025:Math.abs(x)<.1? .019:.0125+.004*r();};if(late())yield;
 yield*(function*(){for(const up of[0,1]){if(late())yield;for(let j=0;j<3;j++){if(late8())yield;for(let i=0;i<22;i++){if(late8())yield;for(const d of[0,netL[j][1]?-1:1]){if(late8())yield;const A=node[j][i],B=node[j+1][i+d];if(!B||Math.abs(A[0])>1.27||Math.abs(B[0])>1.27||r()<(j? .10:.22))continue;netN.push([A[0],up?1-A[1]:A[1],B[0],up?1-B[1]:B[1],fat(A[0]),fat(B[0]),r(),0]);}}}}})();}if(late())yield;
 const net=add(copies(grid(3,6,(j,i)=>[j/2,i/6,0]),netN.length,lit(netN,2)),{rough:.62,wrap:.3,coat:.05,head:IN(2)+`varying vec2 vM;
#ifdef attribute
vec3 netAt(float X, float t) { vec4 q = section(t); return vec3(along(X), q.xy * (uG.y * swell(X)) + q.zw * 0.040); }
#endif
`,move:`{ float u = p.x, g = p.y * 6.2831853; vec2 e = iA.zw - iA.xy, a = iA.xy + e * u; vec3 c = netAt(a.x, a.y), T = normalize(netAt(a.x + 0.1 * e.x, a.y + 0.1 * e.y) - netAt(a.x - 0.1 * e.x, a.y - 0.1 * e.y)), N = vec3(0.0, section(a.y).zw), B = normalize(cross(T, N)); N = cross(B, T);
float w = smoothstep(0.35, 1.0, uG.z), r = mix(iB.x, iB.y, u) * (1.0 - 0.28 * sin(3.14159265 * u)) * w; n = N * cos(g) + B * sin(g); p = c + (N * (0.75 * cos(g)) + B * sin(g)) * r; vM = vec2(iB.z, uE.w); vBake.x = 0.55 + 0.45 * cos(g); if (w < 0.02) on = 0.0; }`,
 body:`m.col = mix(${col('#84606c')}, ${col('#7d6aa6')}, 0.65 * vM.y) * ((0.50 + 0.25 * vM.x) * (1.0 - 0.6 * uW.z)); m.emi += ${col(C.calcium)} * (0.02 * vM.y);`});if(late())yield;
 const DP=[[-.5,0],[-.5,.35],[-.5,.7],[-.5,.98],[-.42,1.05],[-.18,1.085],[.18,1.085],[.42,1.05],[.5,.98],[.5,.7],[.5,.35],[.5,0]];if(late())yield;
 const discs=add(copies(grid(DP.length,56,(j,i)=>[DP[j][0],DP[j][1],i/56]),2,{iA:new Float32Array([-1,0,0,0,1,0,0,0])}),{rough:.55,wrap:.2,side:THREE.DoubleSide,head:`varying vec3 vO; varying float vR;
#ifdef attribute
attribute vec4 iA;
#endif
`,move:`{ vec4 q = section(p.z); float r = p.y * (1.0 + 0.010 * sin(p.z * 6.2831853 * 9.0) + 0.006 * sin(p.z * 6.2831853 * 23.0)) * mix(0.88, 1.0, smoothstep(0.0, 0.30, uG.z)); vO = vec3(p.x, q.xy * r); vR = p.y; n = abs(p.x) > 0.45 ? vec3(sign(p.x) * 1.0, q.zw * smoothstep(0.7, 1.0, p.y) * 0.5) : vec3(sign(p.x) * smoothstep(0.1, 0.45, abs(p.x)), q.zw); n = normalize(n); p = vec3(iA.x * uG.x * 0.5 + p.x * ${f(DISC)}, q.xy * r * uG.y); vBake.x = mix(0.62, 1.0, smoothstep(0.85, 1.05, vR)); }`,
 body:`{ vec2 q = mat2(0.976, 0.218, -0.218, 0.976) * vO.yz / 0.0215; float w = fwidth(q.x) + fwidth(q.y), on = (1.0 - smoothstep(0.5, 1.6, w)) * step(0.40, abs(vO.x)), a = sin(q.x), b = sin(q.y), ca = cos(q.x), cb = cos(q.y), over = step(0.0, a * b), h = mix(abs(a), abs(b), over); vec2 g = (mix(vec2(ca * sign(a), 0.0), vec2(0.0, cb * sign(b)), over)) * on; g = vec2(g.x * 0.976 + g.y * 0.218, -g.x * 0.218 + g.y * 0.976);
m.n = normalize(m.n - vec3(0.0, g) * 0.55); m.col = mix(${col('#4d5148')}, ${col('#a7a890')}, mix(0.72, 0.25 + 0.9 * h, on)); m.open *= mix(1.0, 0.45 + 0.6 * h, on); m.col *= uL.x * (1.0 - 0.45 * uW.z * (1.0 - uW.y)); m.emi += ${col('#a7a890')} * (0.10 * max(uL.x - 1.0, 0.0)); }`});if(late())yield;
 const strip=steps=>{const P=[],I=[];steps.forEach((s,i)=>{P.push(-1,s,0,1,s,0);if(i){const a=2*i-2;I.push(a,a+2,a+1,a+1,a+2,a+3);}});return plain(P,P.map((v,i)=>(i%3===2?1:0)),I);};if(late())yield;
 const BENDS=`
vec2 bend(vec2 a, float X) { float g = hash1(a.x * 7.13 + a.y * 3.31), h = hash1(a.x * 2.71 - a.y * 9.17 + 4.0), t = uW.w; return vec2(0.0095 * sin(X * 2.1 + g * 40.0) + 0.0045 * sin(X * 5.3 + h * 31.0) + 0.0022 * sin(t * 2.1 + g * 50.0 + X * 2.0), 0.0095 * sin(X * 1.8 + h * 47.0) + 0.0045 * sin(X * 4.7 + g * 23.0) + 0.0022 * sin(t * 2.6 + h * 50.0 + X * 2.4)); }

vec2 seat(vec4 a, float thick) { vec2 o = a.xy * uG.y; float dy = a.x - ${f(LAT/Math.sqrt(3))}; if (a.w < 0.5) o.x += (dy < 0.0 ? -1.0 : 1.0) * uAp.x * (0.36 + 2.4 * abs(dy)); else o.x -= uAp.y * thick; return o; }

vec2 fore(float hero) { return vec2(0.012, 0.085) * (hero * uW.z); }
`;if(late())yield;
 const ROD=`
varying vec3 vSide, vFace, vTan; varying vec4 vQ, vZ;
#ifdef attribute

float wash(vec3 c) { float x = (abs(c.x) - ${f(TX)}) / 0.17, w = (uT2.x * 1.9 - 0.25 - (1.0 - min(abs(c.y) / 0.55, 1.0))) / 0.30; return uT2.x < -0.5 ? 0.0 : exp(-x * x) * exp(-w * w); }
void rodAt(mat4 W, vec3 eye, vec3 c, vec3 t, float r, float side, out vec3 P, out vec3 E) {
P = (W * vec4(c, 1.0)).xyz; vTan = normalize(mat3(W) * t); E = eye - P; vSide = normalize(cross(E, vTan)); vFace = normalize(cross(vTan, vSide)); if (dot(vFace, E) < 0.0) vFace = -vFace;
float k = length(W[1].xyz), px = fxWide(fxClip(P)), big = max(r * k, 0.75 * px); vQ.x = side; vQ.z = r * k / big; vQ.w = wash(c); P += vSide * (big * side); E = eye - P;
}
${BENDS}#endif
`;if(late())yield;
 const RODEND='vV = eye - vP; vBk = fxBack(normalize(mat3(uS) * -vV));';if(late())yield;
 const MATT=`
#ifndef attribute
vec3 matt(Mat m, vec3 V) {
m.emi += (m.col * 1.6 + 0.05) * ${col('#cfe9ff')} * max(vQ.w, 0.0) * step(-0.5, uT2.x);
float nk = dot(m.n, uKey), w = m.wrap, e = 1.0 - clamp(dot(m.n, V), 0.0, 1.0), s = max(dot(m.n, normalize(V + uKey)), 0.0); s *= s; s *= s; s *= s; s *= s;
vec4 n1 = vec4(m.n, 1.0); vec3 k3 = clamp((vec3(nk) + w * vec3(1.0, 0.45, 0.3)) / (1.0 + w * vec3(1.0, 0.45, 0.3)), 0.0, 1.0), all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0);
return (m.col * (uKeyC * k3 * (m.sun * uGain.x) + all * (m.open * uGain.y)) + uKeyC * ((0.10 + m.coat) * s * m.sun * uGain.x) + all * (0.10 * e * e * e * m.open) + m.emi) * uGain.w;
}

void dim(inout Mat m, float deep, float hero, float light) { float d = deep * (1.0 - hero * uW.z), q = max(uW.z, uW.y), quiet = mix(1.0, mix(0.10, 0.13, uW.y), q * (1.0 - hero)); m.open *= (0.10 + 0.90 * exp(-d * 7.0)) * quiet * light; m.sun *= exp(-d * 8.0) * quiet * light; }
#endif
`;if(late())yield;
 const round=(g,o)=>{const e=add(g,Object.assign({rough:.55},o,{head:ROD+MATT+(o.head||''),body:'float cov = vQ.z; '+o.body+' if (cov < 0.03) discard;'})),m=e.material;m.fragmentShader=m.fragmentShader.replace(/gl_FragColor = uAR[^;]*;/,'gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) * cov : vec4(fxFin(mix(vBk, c, vOn)), cov);').replace('vec3 c = fxLight(m, V);','vec3 c = matt(m, V);');if(!/, cov\);/.test(m.fragmentShader)||!/= matt\(/.test(m.fragmentShader))throw new Error('sarco: the end of FX.solid has changed');m.alphaToCoverage=true;return e;};if(late())yield;
 const LIGHTWAY=[.34,.94];if(late())yield;const TK=[];if(late())yield;const TN=[];if(late())yield;const RY=LAT*Math.sqrt(3)/2;if(late())yield;const Z0=reach(0,0,0,1)-.062;if(late())yield;const rim=(y,z)=>{let m=9;for(let k=0;k<16;k++)m=Math.min(m,reach(y,z,Math.cos(k*PI/8),Math.sin(k*PI/8)));return m;};if(late())yield;
 yield*(function*(){for(let j=-9;j<=9;j++){if(late())yield;for(let i=-9;i<=9;i++){if(late8())yield;const y=j*RY,z=Z0+(i+(j&1? .5:0))*LAT,own0=!j&&!i;if(own0||(inside(y,z)&&rim(y,z)>.040))TK.push([y,z,own0?0:reach(y,z,...LIGHTWAY),own0?1:0]);for(const s of[1,-1]){if(late8())yield;const y2=y+s*LAT/Math.sqrt(3),h=own0&&s>0;if(h||(inside(y2,z)&&rim(y2,z)>.022&&!TN.some(t=>Math.hypot(t[0]-y2,t[1]-z)<.01)))TN.push([y2,z,h?0:reach(y2,z,...LIGHTWAY),h?1:0]);}}}})();if(late())yield;
 {const near=t=>TK.filter(k=>Math.hypot(k[0]-t[0],k[1]-t[1])<LAT*.62).length;if(late())yield;yield*(function*(){for(let i=TN.length-1;i>=0;i--){if(late())yield;if(!TN[i][3]&&near(TN[i])<2)TN.splice(i,1);}})();}if(late())yield;
 const HK=TK.find(e=>e[3]);if(late())yield;const HN=TN.find(e=>e[3]);if(late())yield;
 const thinL=[];if(late())yield;yield*(function*(){for(const d of[-1,1]){if(late())yield;for(const e of TN){if(late8())yield;thinL.push([...e,d,R(),0,0]);}}})();if(late())yield;thinL.sort((a,b)=>b[3]-a[3]||a[2]-b[2]);if(late())yield;
 const THIN=`
#ifdef attribute
vec3 thinAt(vec4 a, float d, float s) { float X = d * (uG.x * 0.5 - s), free = smoothstep(0.0, 0.5, s); return vec3(X, seat(a, 0.0) + bend(a.xy + d * 0.37, s * d) * free * (1.0 - 0.6 * a.w) + fore(a.w) * smoothstep(0.0, 0.30, s)); }
#endif
`;if(late())yield;
 const thin=round(copies(strip([0,.08,.17,.28,.45,.62,.80,.92,LT]),thinL.length,lit(thinL,2)),{head:IN(2)+THIN+`
#ifndef attribute
uniform sampler2D uRope;
#endif
`,last:`{ float s = position.y, d = iB.x; vec3 c = thinAt(iA, d, s), t = thinAt(iA, d, s + 0.02) - c; vec3 E; rodAt(W, eye, c, t, ${f(.0062*FT)} * uN.z * (1.0 + 0.10 * iA.w * uW.z), position.x, vP, E); if (uN.z < 0.12 || (uAp.x > 0.98 && iA.w < 0.5)) on = 0.0; ${RODEND} vQ.y = s * ${f(12.98701/FT)} + iB.y * 3.9; vZ = vec4(iA.z, iA.w, s, iB.y); }`,
 body:`{ vec4 r = texture2D(uRope, vec2(vQ.y, vQ.x * 0.5 + 0.5)); vec2 e = r.rg * 2.0 - 1.0; cov *= r.a; m.n = vSide * e.x + vTan * e.y + vFace * sqrt(max(1.0 - dot(e, e), 0.04)); m.col = mix(${col('#2c4a63')}, ${col('#86aeca')}, r.b); m.col *= 0.86 + 0.28 * vZ.w; float ca = smoothstep(0.55, 1.0, uE.w); m.col = mix(m.col, ${col('#a9c6e6')}, 0.30 * ca * r.b); m.open *= 0.55 + 0.45 * r.b; dim(m, vZ.x, vZ.y, uL.z * (1.0 + 0.35 * vZ.y * uW.z)); m.wrap = 0.2; m.coat = 0.12; }`});if(late())yield;
 const thickL=TK.map(e=>[...e,R(),0,0,0]).sort((a,b)=>b[3]-a[3]||a[2]-b[2]);if(late())yield;
 const THICK=`
#ifdef attribute
vec3 thickAt(vec4 a, float X) { return vec3(X, seat(a, 1.0) + bend(a.xy, X) * (1.0 - 0.6 * a.w) + fore(a.w)); }
#endif
`;if(late())yield;
 const thickRods=round(copies(strip([-LA,-.785,-.74,-.62,-.4,-.2,0,.2,.4,.62,.74,.785,LA]),thickL.length,lit(thickL,2)),{head:IN(2)+THICK,rough:.6,last:`{ float X = position.y, q = abs(X), r = uN.y * ${f(.0086*FT)} * mix(1.0, 0.45, smoothstep(${f(LA-.10)}, ${f(LA)}, q)) * mix(1.0, 0.86, 1.0 - smoothstep(0.07, 0.12, q)); vec3 c = thickAt(iA, X), t = thickAt(iA, X + 0.02) - c, E; rodAt(W, eye, c, t, r, position.x, vP, E); ${RODEND} vQ.y = X * ${f(1000/FT)}; if (uN.y < 0.12 || (uAp.x > 0.98 && iA.w < 0.5)) on = 0.0; vZ = vec4(iA.z, iA.w, iB.x, 0.0); }`,
 body:`{ float q = vQ.x, z = sqrt(max(1.0 - q * q, 0.0)), a = vQ.y, w = fwidth(a), th = asin(clamp(q, -1.0, 1.0)), g = (1.0 - smoothstep(4.0, 11.0, w)) * sin(th * 5.0 + a * 0.21 + vZ.z * 40.0); m.n = normalize(vSide * (q + 0.38 * g * z) + vFace * z); m.col = mix(${col('#6d2720')}, ${col('#8d4034')}, 0.5 + 0.5 * g); m.open *= 0.75 + 0.25 * g; dim(m, vZ.x, vZ.y, uL.y * (1.0 + 0.25 * vZ.y * uW.z)); m.wrap = 0.15; }`});if(late())yield;
 const headL=[];if(late())yield;yield*(function*(){for(const e of TK){if(late())yield;const NC=Math.floor((LA-BARE-.045)/CROWN);for(const dir of[-1,1]){if(late8())yield;for(let k=0;k<=NC;k++){if(late8())yield;for(let j=0;j<3;j++){if(late8())yield;const al=j*TAU/3+dir*k*40*D2R+(e[3]? .5:(e[0]*31+e[1]*17)),ch=R();if(Math.sin(al)<-.75&&!e[3])continue;for(let h=0;h<2;h++){if(late8())yield;const be=Math.round((al+(h? .5:-.5))/(PI/3))*PI/3,x0=dir*(BARE+.022+CROWN*k)+(R()-.5)*.006;for(const kind of e[2]<.30?[0,1]:[0]){if(late8())yield;headL.push([...e,x0,al+(R()-.5)*.18,be,(ch+h*.13)%1,h,kind,0,0]);}}}}}}})();if(late())yield;headL.sort((a,b)=>b[3]-a[3]||a[2]-b[2]);if(late())yield;
 const disc3=plain([0,2,0,-1.7320508,-1,0,1.7320508,-1,0],[0,0,1,0,0,1,0,0,1],[0,1,2]);if(late())yield;
 const heads=round(copies(disc3,headL.length,lit(headL,3)),{rough:.55,head:IN(3)+THICK+`
varying vec3 vN1, vN2, vN3;
`,last:`{ float dir = sign(iB.x), h = iC.x, t = uW.w, awake = uW.x, ch = iB.w, ph = fract(t * (0.42 + 0.20 * ch) + ch * 37.0), wake = smoothstep(0.0, 1.0, clamp(awake * 1.6 - 0.6 * fract(ch * 53.0), 0.0, 1.0)), F = ${f(FT)}, foot = 0.0076 * F * uG.y;
float hold = smoothstep(0.02, 0.10, ph) * (1.0 - smoothstep(0.40, 0.48, ph)), swing = smoothstep(0.10, 0.30, ph) * (1.0 - smoothstep(0.52, 0.85, ph));
float reach = F * mix(0.0150, 0.0186, hold) + 0.0010 * F * sin(t * 2.6 + ch * 60.0), dx = dir * F * mix(0.0080, -0.0040, swing);
vec2 a0 = vec2(cos(iB.y), sin(iB.y)), a1 = vec2(cos(iB.z), sin(iB.z)); float rest = iB.y + (h - 0.5) * 0.95; vec2 ar = vec2(cos(rest), sin(rest)), mid = normalize(a0 + a1 * 1.4 + ar * 0.3);
vec3 F0 = vec3(iB.x + dir * 0.004 * F, a0 * foot), tipR = vec3(iB.x - dir * (0.0125 - 0.004 * h) * F, ar * 0.0118 * F), tipW = vec3(iB.x + dx, mid * reach * uG.y), midR = vec3(iB.x - dir * (0.0040 - 0.004 * h) * F, ar * 0.0112 * F), midW = mix(F0, tipW, 0.68);
vec3 cc = mix(midR, midW, wake), ax = normalize(mix(tipR - midR, tipW - F0, wake)); float L = 0.0066 * F * uN.x, Rr = 0.0038 * F * uN.x; if (iC.y > 0.5) { vec3 e1 = cc - ax * L * 0.7; ax = e1 - F0 * vec3(1.0, 0.75, 0.75); cc = 0.5 * (e1 + F0 * vec3(1.0, 0.75, 0.75)); L = max(0.62 * length(ax), 0.002 * F) * uN.x; Rr = 0.0019 * F * uN.x; ax = normalize(ax); }
vec3 c = thickAt(iA, 0.0); c = vec3(cc.x, thickAt(iA, cc.x).yz + cc.yz) + 0.0005 * F * vec3(sin(t * 3.1 + ch * 40.0), sin(t * 3.7 + ch * 70.0), sin(t * 3.3 + ch * 90.0));
float k = length(W[1].xyz); L *= k; Rr *= k; vec3 P = (W * vec4(c, 1.0)).xyz, Av = normalize(mat3(W) * ax), Fv = normalize(eye - P); float px = fxWide(fxClip(P)), least = 0.7 * px, cv = min(1.0, Rr / least); Rr = max(Rr, least); L = max(L, least * 1.2);
vec3 n1 = normalize(cross(Av, Fv) + vec3(1e-6, 0.0, 0.0)), u1 = cross(Fv, n1), mm = cross(Av, n1); float af = dot(Av, Fv), Lp = sqrt(L * L * (1.0 - af * af) + Rr * Rr * af * af); if (dot(u1, Av) < 0.0) { u1 = -u1; n1 = -n1; mm = -mm; }
vec3 fh = normalize(vec3(af / L, 0.0, dot(mm, Fv) / Rr)), e2 = vec3(0.0, 1.0, 0.0), e1 = cross(e2, fh); if (dot(Av * e1.x * L + mm * e1.z * Rr, u1) < 0.0) e1 = -e1;
vN1 = Av * e1.x / L + mm * e1.z / Rr; vN2 = n1 / Rr; vN3 = Av * fh.x / L + mm * fh.z / Rr; vQ = vec4(position.xy, cv, wake * hold); vSide = Av; vTan = vec3(0.0, normalize(mat3(W) * vec3(0.0, cc.yz)).yz); vFace = Fv; vP = P + u1 * position.y * Lp + n1 * position.x * Rr; ${RODEND} vZ = vec4(iA.z, iA.w, iC.y, ch); if (uN.x < 0.12 || (uAp.x > 0.98 && iA.w < 0.5)) on = 0.0; }`,
 body:`{ float q = dot(vQ.xy, vQ.xy), w = fwidth(length(vQ.xy)); cov *= clamp((1.0 - sqrt(q)) / max(w, 1e-3) + 0.5, 0.0, 1.0); m.n = normalize(vN1 * vQ.y + vN2 * vQ.x + vN3 * sqrt(max(1.0 - q, 0.0))); float tip = 0.5 + 0.5 * vQ.y; m.col = vZ.z > 0.5 ? ${col('#8a3a2f')} : mix(${col('#98402f')}, ${col('#d0704f')}, 0.30 * vZ.w + 0.70 * tip); m.col = mix(m.col, ${col('#e8946c')}, 0.45 * vQ.w * (1.0 - vZ.z)); m.open *= mix(0.45, 1.0, 0.5 + 0.5 * dot(m.n, vTan)); dim(m, vZ.x, vZ.y, uL.y * (1.0 + 0.25 * vZ.y * uW.z)); m.wrap = 0.25; m.coat = 0.08; }`});if(late())yield;
 const tieL=[];if(late())yield;yield*(function*(){for(let i=0;i<TK.length;i++){if(late())yield;for(let j=i+1;j<TK.length;j++){if(late8())yield;if(Math.hypot(TK[i][0]-TK[j][0],TK[i][1]-TK[j][1])<LAT*1.1&&!TK[i][3]&&!TK[j][3])for(const x of[-.045,0,.045]){if(late8())yield;tieL.push([...TK[i],...TK[j],x,R(),0,0]);}}}})();if(late())yield;
 const ties=round(copies(strip([0,1]),tieL.length,lit(tieL,3)),{rough:.6,head:IN(3)+THICK,last:`{ float k = position.y; vec3 a = thickAt(iA, iC.x), b = thickAt(iB, iC.x), c = mix(a, b, k); vec3 E; rodAt(W, eye, c, b - a, ${f(.0021*FT)} * uN.y * (1.0 - smoothstep(0.0, 0.30, uAp.x)), position.x, vP, E); ${RODEND} vZ = vec4(0.5 * (iA.z + iB.z), 0.0, 0.0, 0.0); if (uN.y < 0.12 || (uAp.x > 0.98 && iA.w < 0.5)) on = 0.0; }`,
 body:`{ m.n = normalize(vSide * vQ.x + vFace * sqrt(max(1.0 - vQ.x * vQ.x, 0.0))); m.col = ${col('#6b3c30')}; dim(m, vZ.x, 0.0, uL.y); }`});if(late())yield;
 const TURNS=5;if(late())yield;const LONG_=.80;if(late())yield;const TITIN=`
#ifdef attribute
vec3 titinAt(vec4 a, float d, float w, float u, out vec3 way) {
float X1 = d * ${f(LA-.012)}, X0 = d * (uG.x * 0.5 - ${f(DISC*.5-.008)}), Li = abs(X0 - X1), rho = sqrt(max(${f(LONG_*LONG_)} - Li * Li, 0.0004)) / ${f(TAU*TURNS)}; vec3 e = thickAt(a, X1); float up = 1.20 + 0.25 * sin(w * 30.0);
if (u < 1.0) { float g = u * ${f(TAU*TURNS)} + w * 6.28 * (1.0 - a.w), env = smoothstep(0.0, 0.10, u) * smoothstep(1.0, 0.90, u); vec2 o = vec2(cos(g), sin(g)); way = vec3(0.0, o); vec2 y0 = seat(a, 1.0) + fore(a.w) * smoothstep(0.0, 0.5, u), at = mix(y0, e.yz, smoothstep(0.0, 1.0, u)), end = vec2(cos(up), sin(up)) * ${f(.0100*FT)} * smoothstep(0.86, 1.0, u); return vec3(mix(X0, X1, u), at + o * (rho * env) + end); }
float k = u - 1.0, X = mix(X1, 0.0, k); up += 0.30 * sin(X * 9.0 + w * 20.0) * (1.0 - a.w * 0.6); way = vec3(0.0, cos(up), sin(up)); vec3 c = thickAt(a, X); return vec3(X, c.yz + way.yz * (${f(.0100*FT)} + ${f(.0030*FT)} * a.w * uW.y));
}
#endif
`;if(late())yield;
 const GN=520;if(late())yield;const GW=6;if(late())yield;const golden=add(grid(GN+1,GW,(j,i)=>[2*j/GN,i/GW,0]),{rough:.34,wrap:.25,coat:.35,head:ROD+THICK+TITIN+`varying vec4 vG;
`,last:`{ vec4 a = vec4(${f(HK[0])}, ${f(HK[1])}, 0.0, 1.0); float u = position.x, g = position.y * 6.2831853; vec3 w0, w1, c = titinAt(a, -1.0, 0.0, u, w0), c1 = titinAt(a, -1.0, 0.0, u + 0.004, w1), T = normalize(c1 - c), N = normalize(w0 - T * dot(T, w0)), B = cross(T, N); float arc = u < 1.0 ? u * ${f(LONG_)} : ${f(LONG_)} + (u - 1.0) * ${f(LA)}, b = fract(arc / 0.0262) - 0.5, r = uN.x * mix(0.0045, 0.0082, uW.y) * (0.50 + 0.75 * sqrt(max(1.0 - 4.0 * b * b, 0.0))); vec3 no = N * cos(g) + B * sin(g); vP = (W * vec4(c + no * r, 1.0)).xyz; vN = normalize(mat3(W) * normalize(no + T * b * 1.6)); vV = eye - vP; vBk = fxBack(normalize(mat3(uS) * -vV)); vG = vec4(u, b, 0.0, 0.0); if (uN.x < 0.03) on = 0.0; }`,
 body:`{ m.col = mix(${col('#6e4f2c')}, ${col(C.titin)} * vec3(1.0, 0.86, 0.60), smoothstep(0.0, 0.7, uW.y)); m.open *= 0.6 + 0.4 * sqrt(max(1.0 - 4.0 * vG.y * vG.y, 0.0)); float q = max(uW.z * (1.0 - uW.y) * 0.75, 0.0), s = mix(0.45, 1.0, uW.y) * (1.0 - q) * uL.y; m.open *= s; m.sun *= s; m.emi += ${col(C.titin)} * (0.30 * uW.y); }`});if(late())yield;
 const titL=[];if(late())yield;yield*(function*(){for(const e of TK){if(late())yield;for(const d of[-1,1]){if(late8())yield;if(e[2]<.40&&!(e[3]&&d<0))titL.push([...e,d,R(),0,0]);}}})();if(late())yield;titL.sort((a,b)=>a[2]-b[2]);if(late())yield;
 const titin=round(copies(strip(Array.from({length:49},(_,k)=>k/48).concat([1.03,1.3,1.6,1.98])),titL.length,lit(titL,2)),{rough:.5,head:IN(2)+THICK+TITIN,last:`{ vec4 a = iA; a.w = iA.w; float u = position.y; vec3 w0, w1, c = titinAt(a, iB.x, iB.y, u, w0), c1 = titinAt(a, iB.x, iB.y, u + 0.01, w1), E; rodAt(W, eye, c, c1 - c, ${f(.0017*FT)} * uN.x, position.x, vP, E); ${RODEND} vZ = vec4(iA.z, iA.w, iB.y, 0.0); if (uN.x < 0.12 || uAp.x > 0.98) on = 0.0; }`,
 body:`{ m.n = normalize(vSide * vQ.x + vFace * sqrt(max(1.0 - vQ.x * vQ.x, 0.0))); m.col = ${col('#6e4f2c')}; dim(m, vZ.x, 0.0, uL.y * 0.75); }`});if(late())yield;
 const dotL=[];if(late())yield;yield*(function*(){for(const e of TN){if(late())yield;for(const d of[-1,1]){if(late8())yield;if(e[2]<.5)dotL.push([...e,0,d,e[3]? .0250:.0205,0]);}}})();if(late())yield;yield*(function*(){for(const e of TK){if(late())yield;if(e[3])for(const d of[-1,1]){if(late8())yield;dotL.push([...e,1,d,.0205,0]);}}})();if(late())yield;dotL.push([HK[0],HK[1],0,1,2,-1,.030,0],[HK[0],HK[1],0,1,3,-1,.022,0]);if(late())yield;dotL.sort((a,b)=>b[3]-a[3]||a[2]-b[2]);if(late())yield;
 const dots=round(copies(disc3,dotL.length,lit(dotL,2)),{rough:.4,head:IN(2)+THIN+THICK+TITIN+`varying vec4 vG;
`,last:`{ float kd = iB.x, d = iB.y, sz = kd < 0.5 ? uN.z : uN.x; vec3 c, w0; if (kd < 0.5) c = thinAt(iA, d, LT); else if (kd < 1.5) c = thickAt(iA, d * LA); else c = titinAt(iA, d, 0.0, kd < 2.5 ? 0.0 : 2.0, w0); float g = kd > 1.5 ? uW.y : 1.0, k = length(W[1].xyz); vec3 P = (W * vec4(c, 1.0)).xyz; vFace = normalize(eye - P); vSide = normalize(cross(vec3(0.0, 1.0, 0.0), vFace)); vTan = cross(vFace, vSide); float px = fxWide(fxClip(P)), r = iB.z * k * sz * g, big = max(r, 0.75 * px); vQ = vec4(position.xy, r / big, 0.0); vP = P + (vSide * position.x + vTan * position.y) * big; ${RODEND} vZ = vec4(iA.z, iA.w, 0.0, 0.0); vG = vec4(kd, 0.0, 0.0, 0.0); if (sz * g < 0.12 || (uAp.x > 0.98 && iA.w < 0.5)) on = 0.0; }`,
 body:`{ float q = dot(vQ.xy, vQ.xy); cov *= clamp((1.0 - sqrt(q)) / max(fwidth(length(vQ.xy)), 1e-3) + 0.5, 0.0, 1.0); m.n = normalize(vSide * vQ.x + vTan * vQ.y + vFace * sqrt(max(1.0 - q, 0.0))); vec3 e = vG.x < 0.5 ? ${col('#bfe0f2')} : vG.x < 1.5 ? ${col('#e07a52')} : ${col(C.titin)} * vec3(1.0, 0.88, 0.62); m.col = e; dim(m, vZ.x, vZ.y, vG.x < 0.5 ? uL.z : 1.0); m.emi += e * (vG.x > 1.5 ? 0.35 * uW.y : vZ.y * uW.z * 0.30); }`});if(late())yield;
 const GAP=.125;if(late())yield;const TOP=(yield*(function*(){let y=-9;if(late())yield;let z=0;if(late())yield;yield*(function*(){for(let k=0;k<64;k++){if(late())yield;const q=secAt(k/64);if(q[0]+q[2]*GAP>y){y=q[0]+q[2]*GAP;z=q[1]+q[3]*GAP;}}})();if(late())yield;return[y,z];})());if(late())yield;const TOPS=Math.atan2(TOP[1],TOP[0])/TAU;if(late())yield;
 const restG=(yield*(function*(){const P=[];if(late())yield;const N=[];if(late())yield;const I=[];if(late())yield;const piece=(rows,n,fn)=>{const o=P.length/3;for(let j=0;j<rows;j++)for(let i=0;i<=n;i++){P.push(...fn(j/(rows-1),i/n));N.push(0,0,1);if(j&&i){const a=o+j*(n+1)+i;I.push(a-n-2,a-n-1,a-1,a-n-1,a,a-1);}}};if(late())yield;yield*(function*(){for(const d of[-1,1]){if(late())yield;piece(97,6,(u,v)=>[d,u,v]);}})();if(late())yield;return plain(P,N,I);})());if(late())yield;
 const rest=add(restG,{rough:.5,wrap:.4,col:'#b9a98f',move:`{ float g = p.z * 6.2831853, r = 0.0052; vec2 a = vec2(cos(g), sin(g)); { float w = uE.z, s = (p.y - 0.5) * w; vec4 q = section(s + uTopp.x); p = vec3(p.x * ${f(SR/2)} + a.x * r, q.xy + q.zw * (${f(GAP)} + a.y * r)); n = vec3(a.x, q.zw * a.y); } if (uE.z < 0.01) on = 0.0; }`,head:`uniform vec4 uTopp;
`,uniforms:{uTopp:v4(0,TOP[0],TOP[1],0)},body:`m.emi += m.col * 0.05;`});if(late())yield;
 {let best=0;if(late())yield;let d=9;if(late())yield;yield*(function*(){for(let k=0;k<256;k++){if(late())yield;const q=secAt(k/256+FRONT),e=Math.hypot(q[0]+q[2]*GAP-TOP[0],q[1]+q[3]*GAP-TOP[1]);if(e<d){d=e;best=k/256;}}})();if(late())yield;rest.material.uniforms.uTopp.value.x=best;}if(late())yield;
 yield*inTurn([[dots,1],[golden,2],[heads,3],[thin,4],[thickRods,5],[titin,6],[ties,7],[rest,7],[rings,8],[net,8],[discs,8],[tube,9],[ropes2,9],[ropes,9],[bundle,10],[far,12],[strands,10],[beans,10],[nuclei,10],[skin,11]],function*([e,o]){e.renderOrder=o;});
 const NL=10+14+4;if(late())yield;const lines=FX.links(set,NL,{minPx:1.3,maxPx:4,light:1,hot:.15,order:61});if(late())yield;root.add(lines);if(late())yield;{const c=['#ff8a58','#a9d6f5'].map(h=>FX.lin(h).map(v=>Math.round(255*Math.sqrt(v))));if(late())yield;yield*(function*(){for(let i=0;i<NL;i++){if(late())yield;lines.at.iCol.set([...c[i<10||i===24||i===25?0:1],0],4*i);}})();}if(late())yield;
 const line=(i,x0,y0,z0,x1,y1,z1,w,light)=>{const P=lines.at.iA,Q=lines.at.iB,e=4*i;P[e]=x0;P[e+1]=y0;P[e+2]=z0;Q[e]=x1;Q[e+1]=y1;Q[e+2]=z1;P[e+3]=Q[e+3]=w;lines.at.iCol[e+3]=255*clamp(light,0,1);};if(late())yield;
 const nameThick=S=>s01(4*S.sarco_in-7)*(1-s01(2*S.sarco_hero))*(1-s01(1.6*S.sarco_ca))*(1-S.sarco_gold)*(S.sarco_disc>.02?S.sarco_thick:1);if(late())yield;const nameThin=S=>s01(4*S.sarco_in-7)*(1-s01(2*S.sarco_hero))*(1-s01(1.6*S.sarco_ca))*(1-S.sarco_gold)*(S.sarco_disc>.02?S.sarco_thin:1);if(late())yield;
 function drawLines(S,Sn,wide,near,inner){
 const rule=seg(0,.5,S.sarco_rest)*(1-S.sarco_gold)*(1-near),on=inner?Math.min(1,3*rule):0,na=inner?nameThick(S):0,nb=inner?nameThin(S):0;lines.visible=on>.003||na>.003||nb>.003;if(!lines.visible)return;
 const h=S.sarco_hero,zk=HK[1]*wide+.085*h+.045,zn=HN[1]*wide+.085*h+.045,yk=HK[0]*wide+.012*h,yn=HN[0]*wide+.012*h,a=yk-.070,b=yn+.052,L=LA*rule;
 line(0,-L,a,zk,L,a,zk,.0046,on);for(let i=0;i<9;i++){const X=-LA+.2*i,end=i===0||i===8,q=on*(Math.abs(X)<=L+1e-4?1:0);line(1+i,X,a-(end? .021:.010),zk,X,a+(end? .021:.010),zk,end? .0050:.0036,q);}
 for(let d=0;d<2;d++){const g=d?1:-1,o=10+7*d,x0=g*Sn/2,l=LT*rule;line(o,x0,b,zn,x0-g*l,b,zn,.0046,on);for(let i=0;i<6;i++){const s=i===5?LT:.2*i,end=i===0||i===5;line(o+1+i,x0-g*s,b-(end? .021:.010),zn,x0-g*s,b+(end? .021:.010),zn,end? .0050:.0036,s<=l+1e-4?on:0);}}
 const y=.66*wide,z=Z0+.10,xa=.30,xb=-.5*Sn+.30;line(24,xa,y-.028,z,xa,y+.028,z,.0042,na);line(25,xa,y-.028,z,xa-.06,yk+.012,zk,.0030,na);line(26,xb,y-.028,z,xb,y+.028,z,.0042,nb);line(27,xb,y-.028,z,xb+.06,yn+.004,zn,.0030,nb);lines.sent();
 }
 const NCA=1500;if(late())yield;const CA=FX.beads(set,NCA,{rough:.4,glow:1.0,minPx:.9,uniforms:U,head:HEAD+`
#ifdef attribute
attribute vec4 iF, iT, iV;
`+BENDS+THIN.replace('#ifdef attribute','').replace('#endif','')+`
#endif
`,move:`{ float ca = uE.w, t = uW.w, h = iF.w, e = clamp(ca * 1.5 - 0.5 * h, 0.0, 1.0), O = uG.z * ${f(HALF)}, sd = iF.z; vec4 q = section(sd * (O + iF.y * 0.10)); vec3 a = vec3(along(iF.x), q.xy * uG.y + q.zw * 0.04), b = thinAt(iV, iT.x, iT.y) + vec3(0.0, iT.zw * ${f(.0076*FT)});
float k = e * e * (3.0 - 2.0 * e), arc = 4.0 * k * (1.0 - k); vec3 w1 = vec3(sin(h * 91.0 + t * 0.7), sin(h * 57.0 + t * 0.9), cos(h * 73.0 + t * 0.8)), w2 = vec3(sin(h * 311.0), sin(h * 173.0), cos(h * 251.0)); P = mix(a, b, k) + arc * (vec3(0.0, 0.02, 0.13 + 0.10 * h) + w1 * 0.045 + w2 * vec3(0.13, 0.07, 0.05)); r = ${f(.0100)} * (0.75 + 0.5 * fract(h * 17.0)) * smoothstep(0.0, 0.06, e) * uN.z * (1.0 - min(uAp.y * 1.5, 1.0)); { float qt = max(uW.y, 0.8 * uW.z * (1.0 - 0.8 * arc)); r *= mix(1.0, iV.w > 0.5 ? 0.7 : 0.30, qt); lit = (0.55 + 0.45 * arc) * mix(1.0, iV.w > 0.5 ? 0.8 : 0.03, qt); } if (e < 0.003 || uN.z < 0.12 || (uAp.x > 0.55 && iV.w < 0.5)) on = 0.0; r *= iV.w > 0.5 ? 1.0 : 1.0 - smoothstep(0.15, 0.5, uAp.x); }`,last:'vOn = uA * haze(vP, eye);'});if(late())yield;CA.at.iPos.fill(1);if(late())yield;{const c=FX.lin(C.calcium).map(x=>Math.round(255*Math.sqrt(x)));if(late())yield;const a=new Float32Array(4*NCA);if(late())yield;const b=new Float32Array(4*NCA);if(late())yield;const v=new Float32Array(4*NCA);if(late())yield;const front=TN.filter(e=>e[2]<.34);if(late())yield;yield*(function*(){for(let i=0;i<NCA;i++){if(late())yield;CA.at.iCol.set([...c,200],4*i);const ours=i%11===0,e=ours?HN:front[Math.floor(R()*front.length)],d=R()<.5?-1:1,s=.10+(LT-.13)*Math.floor(R()*14+.5)/14,an=R()*TAU,X=d*(SR/2-s),sac=(X<0?-1:1)*TX+(R()<.5? .07:-.07);a.set([sac+(R()-.5)*.04,R(),R()<.62?1:-1,(i*.6180339)%1],4*i);b.set([d,s,Math.cos(an),Math.sin(an)],4*i);v.set(e,4*i);}})();if(late())yield;CA.geometry.setAttribute('iF',new THREE.InstancedBufferAttribute(a,4));if(late())yield;CA.geometry.setAttribute('iT',new THREE.InstancedBufferAttribute(b,4));if(late())yield;CA.geometry.setAttribute('iV',new THREE.InstancedBufferAttribute(v,4));}if(late())yield;
 root.add(CA);if(late())yield;CA.sent();if(late())yield;
 const K0=FB.r/8;if(late())yield;const U1=.068;if(late())yield;const U2=.36;if(late())yield;const U3=.80;if(late())yield;const U4=TH.r/(.0046*FT);if(late())yield;const face0=-3*SA-(SLIDE-3*S0);if(late())yield;const F1=[-1.2,1.2,0];if(late())yield;
 const W0=[.02+K0*(M.gx-face0-FREE*SA/S0),FB.at[1]+K0*AT[0],FB.at[2]+K0*AT[1]];if(late())yield;const Q=[-.40,HN[0],HN[1]];if(late())yield;
 const FWD=.14;if(late())yield;const TE=(yield*(function*(){const[az,el,d,x,y,z]=TH.view;if(late())yield;const a=az*D2R;if(late())yield;const e=el*D2R;if(late())yield;const c=[x+d*Math.sin(a)*Math.cos(e),y+d*Math.sin(e),z+d*Math.cos(a)*Math.cos(e)];if(late())yield;return TH.at.map((v,i)=>lerp(v,c[i],FWD));})());if(late())yield;
 const light=new THREE.Vector3();if(late())yield;const KA=new THREE.Vector3(...FX.KEY);if(late())yield;const KB=new THREE.Vector3(...M.key).normalize();if(late())yield;const AN={};if(late())yield;const G=U.uG.value;if(late())yield;const H=U.uH.value;if(late())yield;const WK=U.uW.value;if(late())yield;const E=U.uE.value;if(late())yield;const NN=U.uN.value;if(late())yield;const L=U.uL.value;if(late())yield;const MM=U.uM.value;if(late())yield;const T2=U.uT2.value;if(late())yield;yield*(function*(){for(const k of['fibre','fibril','lattice','titin','thick','thin','disc']){if(late())yield;AN[k]=[0,0,0];}})();if(late())yield;
 const alongNow=(X,Sn)=>{const k=Math.floor(X/S0+.5),u=X-S0*k,a=Math.abs(u);return k*Sn+Math.sign(u)*(Math.min(a,LA)+Math.max(a-LA,0)*(Sn/2-LA)/(S0/2-LA));};if(late())yield;
 const OURS=[[thin,thinL],[thickRods,thickL],[heads,headL],[dots,dotL]].map(([e,l])=>[e.geometry,l.filter(q=>q[3]===1).length,l.length]);if(late())yield;
 function update(S,t){
 const v=clamp(S.sarco_in,0,2),a=S.sarco_a===undefined?1:S.sarco_a,v1=clamp(v,0,1),v2=clamp(2*v-2,0,1),v3_=clamp(2*v-3,0,1),pull=S.sarco_pull,gold=S.sarco_gold,next=S.head_a||0,near=v<1.9?0:Math.max(s01(S.sarco_near||0),s01(next*1.4));
 const Sr=lerp(lerp(SA,S0,seg(.1,.9,v1)),SR,s01(v3_)),Sn=Sr*(1-(1-SP/SR)*pull),wide=Math.sqrt(Sr/Sn),e1=s01(v1),e2=s01(v2),e3=s01(v3_);
 let k=Math.exp(lerp(lerp(lerp(Math.log(K0),Math.log(U1),seg(.10,1,v1)),Math.log(U2),e2),Math.log(U3),e3)),x,y,z;const faceX=alongNow(-SLIDE,Sn);
 {const go=seg(0,.80,v1),q0=faceX+FREE*SA/S0-1.5,fx0=lerp(q0,F1[0],go),fy0=lerp(-AT[0],F1[1],go),fz0=lerp(-AT[1],F1[2],go),wx0=W0[0]+K0*(face0+FREE*SA/S0-1.5),wy0=W0[1]-K0*AT[0],wz0=W0[2]-K0*AT[1];
 const Fx=lerp(fx0,0,e2),Fy=lerp(fy0,0,e2),Fz=lerp(fz0,0,e2);x=lerp(lerp(wx0,0,go),0,e2)-k*Fx;y=lerp(wy0,0,go)-k*Fy;z=lerp(wz0,0,go)-k*Fz;}
 if(near>0){const kn=Math.exp(lerp(Math.log(k),Math.log(U4*(1-FWD)),near)),qx=Q[0]+(SR-Sn)/2,qy=Q[1]*wide+.012,qz=Q[2]*wide+.085;x=lerp(k*qx,TE[0],near)-kn*qx;y=lerp(k*qy,TE[1],near)-kn*qy;z=lerp(k*qz,TE[2],near)-kn*qz;k=kn;}
 root.scale.setScalar(k);root.position.set(x,y,z);
 const open=seg(.05,.80,v3_),part=seg(.30,1,v1),back=seg(.10,.95,v2),edge=-17.6*seg(.06,.80,v1),behind=lerp(5,-.35,s01((a-.62)/.33));{const q=seg(.2,.8,v1);U.uSk.value.set(.5-1.1*q,.38+.62*q,.35*seg(0,.25,v1),0);}
 G.set(Sn,wide,open,part);NN.set(1-seg(.62,.92,next),1-seg(.62,.92,next),1-seg(.38,.80,next),back);
 fib.scale.set(Sn/S0,wide,wide);fib.position.set(faceX,-AT[0]*wide,-AT[1]*wide);skin.scale.x=S0/SA;E.set(edge,v<.05?behind:0,seg(.55,1,S.sarco_rest),S.sarco_ca);
 const dark=1-.94*seg(0,.75,v2);T2.set(S.sarco_sig>0&&S.sarco_sig<1?S.sarco_sig:-1,dark,0,0);
 H.set(lerp(lerp(9,1.5,e1),lerp(.8,.55,e3),e2),lerp(.35,1.5,e2),lerp(lerp(9,1.6,e2),lerp(1.24,1.0,near),e3),lerp(.6,3.2,e3));
 {const q=seg(.15,.7,v1);fx.gain(lerp(1.0,1.62,q),lerp(.95,.50,q),lerp(1,.55,q),lerp(1.05,1,q));}WK.set(S.sarco_ca,gold,S.sarco_hero,t);light.copy(KA).lerp(KB,seg(.12,.8,v1)*(1-near)).normalize();uKey.value.copy(light);
 {const d=S.sarco_disc,tk=S.sarco_thick,tn=S.sarco_thin,some=Math.max(d,tk,tn)*(1-Math.min(d,tk,tn));L.set(lerp(1,.55+1.05*d,some),lerp(1,.22+1.13*tk,some),lerp(1,.22+1.13*tn,some),lerp(1,.15,e3));}
 {const q=S.sarco_sweep;MM.set(lerp(-3,16,q),1.5*s01(4*q)*s01(4*(1-q)),0,0);const p=S.sarco_beat;if(p>0&&p<3){const w=p-Math.floor(p);MM.z=Math.floor(p)-1;MM.w=s01(w*4)*s01((1-w)*3);}else MM.w=0;}
 {const q=seg(.55,1,v3_)*(1-seg(.2,.8,near));far.material.uniforms.uFar.value=q;far.visible=q>.01;}const inner=v>1.52,share=1-near,wasIn=NN;fib.visible=v<1.42;strands.visible=beans.visible=v>.002;bundle.visible=nuclei.visible=v>.002||a>.999;ropes.visible=ropes2.visible=v>.02&&back<.99;tube.visible=v>.02&&near<.97;rings.visible=v>.3&&near<.97;net.visible=v>1.6&&near<.5;discs.visible=inner&&near<.97;
 thin.visible=inner&&wasIn.z>.03;thickRods.visible=inner&&wasIn.y>.03;ties.visible=thickRods.visible&&share>.03&&WK.z<.98;heads.visible=golden.visible=titin.visible=inner&&wasIn.x>.03;dots.visible=inner&&wasIn.z>.03;CA.visible=v>1.8&&S.sarco_ca>.003&&wasIn.z>.03;rest.visible=S.sarco_rest>.56&&v>1.9&&near<.5;U.uAp.value.set(seg(.50,1,near),.18*seg(.25,1,near)+.58*seg(0,1,next),0,0);
 {const alone=U.uAp.value.x>.98;for(let i=0;i<OURS.length;i++){const q=OURS[i];q[0].instanceCount=alone?q[1]:q[2];}if(alone)titin.visible=ties.visible=false;}
 const at=(o,X,Y,Z)=>{o[0]=x+k*X;o[1]=y+k*Y;o[2]=z+k*Z;};if(v<.5){AN.fibre[0]=FB.at[0];AN.fibre[1]=FB.at[1];AN.fibre[2]=FB.at[2];}else at(AN.fibre,0,.62,.1);
 at(AN.fibril,4.6,-1.0,.4);at(AN.lattice,0,.2,.3);at(AN.titin,-.5*Sn+.20,HK[0]-.085,HK[1]+.09);at(AN.thick,.30,.66*wide,Z0+.10);at(AN.thin,-.5*Sn+.30,.66*wide,Z0+.10);drawLines(S,Sn,wide,near,inner);at(AN.disc,.5*Sn,.60*wide,0);
 }
 return Object.assign(set,{
 params:{sarco_in:0,sarco_ca:0,sarco_pull:0,sarco_gold:0,sarco_near:0,sarco_hero:0,sarco_disc:0,sarco_thick:0,sarco_thin:0,sarco_rest:0,sarco_sig:0,sarco_sweep:0,sarco_beat:0},mood:{top:'#120a0f',low:'#080406',pool:'#33171d',size:1.0,up:.04},update,
 cam:{default:[26,12,2.7,0,0,0],fibre:FB.view,fibril:[34,13,2.8,0,0,0],bundle:[26,9,2.5,.06,-.04,0],strand:[25,9,3.0,-.30,0,0],rope:[24,10,2.9,0,0,0],lattice:[60,13,1.5,1.42,0,0],stripe:[36,13,3.0,-.05,0,0],stripe2:[19,9,3.05,-.07,0,0],threads:[2,6,3.0,-.15,.03,0],titin:[-4,8,1.8,-.60,.02,.25],titin2:[-10,6,1.62,-.60,.02,.25],thread:TH.view},
 anchors:{fibre:()=>AN.fibre,fibril:()=>AN.fibril,lattice:()=>AN.lattice,titin:()=>AN.titin,thick:()=>AN.thick,thin:()=>AN.thin,disc:()=>AN.disc},
 labels:[{text:()=>[T('lbl.fibril'),''],at:'fibril',alpha:S=>s01(3*S.sarco_in-2)*(1-s01(3*S.sarco_in-3))},{text:()=>[T('lbl.thick'),''],at:'thick',alpha:nameThick},{text:()=>[T('lbl.thin'),''],at:'thin',cls:'cyn',alpha:nameThin},{text:()=>[T('lbl.titin'),''],at:'titin',cls:'amb',alpha:S=>S.sarco_gold*(1-s01(2*(S.sarco_near||0)))}],
 controls:[{key:'view',label:T('ctl.view'),options:[['fibre',T('ctl.sarco.fibre')],['fibril',T('ctl.sarco.fibril')],['stripe',T('ctl.sarco.stripe')],['titin',T('ctl.sarco.titin')]]},{key:'pull',label:T('ctl.sarco.pull'),options:[['work',T('ctl.sarco.work')],['long',T('ctl.sarco.long')],['short',T('ctl.sarco.short')]]}],
 explore(c){const p=(c.t%7)/7,w=c.pull==='work',ti=c.view==='titin',eng=c.view==='stripe'||ti;return{sarco_in:c.view==='fibre'?0:c.view==='fibril'?1:2,sarco_pull:w?s01((p-.04)/.40)*(1-s01((p-.54)/.34)):c.pull==='short'?1:0,sarco_ca:w?s01(p/.14)*(1-s01((p-.46)/.16)):c.pull==='short'?1:0,sarco_gold:ti?1:0,sarco_hero:eng&&!ti? .5:0,sarco_rest:eng&&!ti?1:0};},
 });
});
SETS.sarco.fit={fibril:[0,0,.5,0,0,0],bundle:[0,0,.5,0,0,0],strand:[0,0,.5,0,0,0],rope:[0,0,.9,0,0,0],stripe:[0,0,1.45,0,0,0],stripe2:[0,0,1.45,0,0,0],threads:[0,0,1.45,0,0,0],titin:[0,0,.25,0,0,0],titin2:[0,0,.25,0,0,0]};
SETS.sarco.narrow={stripe:1.3,stripe2:1.3,threads:1.3};
{
 let made=null;SETS.sarco.rope=()=>{if(!made){const[W,H]=MODELS.meta('sarco').rope;made=new THREE.DataTexture(new Uint8Array(MODELS.arr('sarco','rope')),W,H,THREE.RGBAFormat,THREE.UnsignedByteType);made.wrapS=THREE.RepeatWrapping;made.wrapT=THREE.ClampToEdgeWrapping;made.minFilter=THREE.LinearMipmapLinearFilter;made.magFilter=THREE.LinearFilter;made.generateMipmaps=true;made.anisotropy=4;made.needsUpdate=true;made.name='sarco/rope';}return made;};
 SETS.sarco.prep=ms=>MODELS.prep('sarco',ms)&&!!(!SETS.gap||!SETS.gap.skin||SETS.gap.skin(Math.max(4,ms||8)));SETS.sarco.pics=true;
}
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
 const engM_=FX.solid(set,{geo:G.eng,rough:0.55,wrap:0.2,uniforms:{uEng,uShow,uPort,uFar,uRope:{value:SETS.sarco.rope()}},head:`#ifdef attribute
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
 if(SETS.heart.got)return true;if(!MODELS.prep(MODELS.twin?'heart':'heart sarco',ms))return false;const t=performance.now(),most=Math.max(4,ms||8);job=job||MODELS.away('heart/geo',make)();
 while(performance.now()-t<most){const r=job.next();if(r.done){SETS.heart.got=r.value;job=null;return true;}}return false;
 };
 SETS.heart.heavy=true;SETS.heart.fit={heart:[0,0,0.3,0,0,0],lens:[0,0,0.35,0,0,0],open:[0,0,0.1,0,0,0],twist:[0,0,0.1,0,0,0],home:MUSCLE_DATA.join.home.fit};SETS.heart.narrow={heart:1.15,lens:1.35,open:1.1,twist:1.1,home:1.2};
})();
SETS.ht_wall=inSlices(function*(K){
 const{THREE,clamp}=K;if(late())yield;const set=SETS.heart(K);if(late())yield;const was=set.update;if(late())yield;const[root,tis]=[...set.group.children];if(late())yield;const[hrt]=root.children;if(late())yield;const H=SETS.heart;if(late())yield;const D=MODELS.meta('heart');if(late())yield;const F0=D.focus;if(late())yield;const PIT=H.pit;if(late())yield;const G=H.got;if(late())yield;
 set.key='ht_wall';if(late())yield;set.params={trip_at:0};if(late())yield;set.labels=[];if(late())yield;set.controls=[];if(late())yield;set.anchors={origin:[0,0,0]};if(late())yield;set.explore=()=>({});if(late())yield;set.cam={default:[0,0,3.6,0,0,0]};if(late())yield;
 const L=TRIP.level(set,SETS.ht_wall.world);if(late())yield;const wrap=new THREE.Group();if(late())yield;L.g.add(wrap);if(late())yield;wrap.add(root,tis);if(late())yield;
 const V=a=>new THREE.Vector3(...a);if(late())yield;const ou=V(F0.out).normalize();if(late())yield;const al=V(F0.along).normalize();if(late())yield;al.addScaledVector(ou,-al.dot(ou)).normalize();if(late())yield;const ac=new THREE.Vector3().crossVectors(ou,al);if(late())yield;const F=V(F0.at);if(late())yield;const FP=F.clone().addScaledVector(ou,-PIT.deep);if(late())yield;
 const roll=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),HT.roll*Math.PI/180);if(late())yield;const flat=new THREE.Matrix4().makeBasis(al,ac,ou).transpose();if(late())yield;const qh=new THREE.Quaternion().setFromRotationMatrix(flat).premultiply(roll);if(late())yield;
 const want=new THREE.Matrix4();if(late())yield;const at=new THREE.Vector3();if(late())yield;const one=new THREE.Vector3(1,1,1);if(late())yield;const w=new THREE.Vector3();if(late())yield;const B={c:0,w:0,a:0,v:0,s:0,p:0};if(late())yield;const S0={heart_a:1,heart_rate:62,heart_life:.45,heart_cut:0,heart_ghost:0,heart_gold:0,heart_home:0,heart_tell:0,heart_slow:0,heart_wring:0,heart_window:0,heart_in:0,heart_motor:0,heart_layers:0,heart_cells:0};if(late())yield;
 const K0=D.view.k;if(late())yield;const BIG=Math.log(.0152*1000/K0);if(late())yield;const inv=x=>{let a=0,b=1;for(let i=0;i<30;i++){const m=(a+b)/2;if(H.out(m)<x)a=m;else b=m;}return(a+b)/2;};if(late())yield;
 const TWK=D.twist===undefined?1:D.twist;if(late())yield;const go=(o,P,g)=>{const x0=P.x+g[0]*B.c,y0=P.y+g[1]*B.c,r=-g[3]*Math.PI/180*B.w,c=Math.cos(r),s=Math.sin(r);return o.set(x0*c-y0*s+g[4]*B.a,x0*s+y0*c+g[5]*B.a,P.z+g[2]*B.c+g[6]*B.a);};if(late())yield;
 let U=null;if(late())yield;
 tis.traverse(m=>{const s=m.material;if(!s||!s.vertexShader||!/attribute vec4 aNN, aS, aBk; uniform vec4 uC/.test(s.vertexShader))return;
 U=s.uniforms;s.uniforms.uOpenK={value:new THREE.Vector4(...HT.open)};
 s.vertexShader=s.vertexShader.replace('varying vec4 vG;','varying vec4 vG, vHero;').replace('; n = normalize(aNN.xyz);','; vHero = vec4(p, 1.0 - step(0.5, abs(aS.w - 66.0))); n = normalize(aNN.xyz);');
 s.fragmentShader=s.fragmentShader.replace('varying vec4 vG;','varying vec4 vG, vHero; uniform vec4 uOpenK;\n'+HT.TEAR).replace('vec3 V = normalize(vV), N = normalize(vN); vec4 k','float tear = vHero.w > 0.99 && vHero.z > 0.0 ? htTear(vHero.xy, uOpenK) : 9.0; if (tear < 0.0) discard;\n  vec3 V = normalize(vV), N = normalize(vN); vec4 k');
 });if(late())yield;
 set.mood=HT.mood;if(late())yield;const uPress={value:new THREE.Vector4(0,0,1.8,3)};if(late())yield;const uRim={value:new THREE.Vector4(0,0,1,2)};if(late())yield;let hairs=null;if(late())yield;let sheet=null;if(late())yield;const uSheet={value:new THREE.Vector4(0,0,1,2)};if(late())yield;const uClose={value:0};if(late())yield;const uTile={value:FLESH.tile()};if(late())yield;const uFur={value:FLESH.fur()};if(late())yield;
 const done=new Set();if(late())yield;set.group.traverse(m=>{const s=m.material,end='gl_Position = on > 0.5 ? fxClip(vP)';if(!s||!s.vertexShader)return;if(!s.vertexShader.includes(end)){if(m.parent===tis)hairs=m;return;}if(done.has(s))return;done.add(s);
 if(m.geometry.attributes.aPit&&m.parent===tis)sheet=m;s.uniforms.uPress=m===sheet?uSheet:m.parent===hrt&&m.renderOrder!==-1?uRim:uPress;s.vertexShader=s.vertexShader.replace(/void main\(\) *\{/,FLESH.LOW+'void main() {').replace(end,FLESH.LOWED+'\n'+end);
 s.fragmentShader=s.fragmentShader.replace('vec3(0.02, 0.12, 0.12)','vec3(0.10, 0.034, 0.020)').replace('vec3(0.005, 0.026, 0.029)','vec3(0.034, 0.011, 0.008)')
 .replace('return c * c; }','c *= c; c.r = max(c.r, 0.42 * (c.g + c.b)); c.g = min(c.g, c.r * mix(0.30, 0.80, smoothstep(0.25, 0.60, c.r))); c.b = min(c.b, 0.80 * c.g); return c; }');});if(late())yield;
 const LIT='n = normalize(n); float nv = clamp(dot(n, V), 0.0, 1.0), e1';if(late())yield;{const s=tis.children.find(m=>m.material&&m.material.fragmentShader&&m.material.fragmentShader.includes(LIT)).material;if(late())yield;Object.assign(s.uniforms,{uClose,uTile,uFur});if(late())yield;
 s.fragmentShader=s.fragmentShader.replace('varying vec4 vG, vHero;','varying vec4 vG, vHero; uniform float uClose; uniform sampler2D uTile, uFur;\n'+FLESH.FUR).replace(LIT,`if (uClose > 0.0 && vS.w > 0.0) {
vec2 u = vHero.xy; float px = length(fwidth(vHero.xyz)) * 0.6, ph = vS.x * 0.5 + (k.r - 0.5) * 1.5 * uC.w, row = floor(ph), off = fract(ph) - 0.5, sd = fract(sin(row * 12.9898) * 43758.5453); vec4 a = texture2D(uTile, u * 0.13), f = flFur(uFur, u, px);
vec2 o = vec2(off * 2.0, (fract(u.y / 2.1 + sd) - 0.5) * 2.1 + 0.5 * (a.a - 0.5)); float hole = length(o * vec2(1.0, 0.8)), pit = 1.0 - smoothstep(0.085, 0.150, hole), brim = smoothstep(0.10, 0.17, hole) * (1.0 - smoothstep(0.17, 0.34, hole)), in_ = exp2(-off * off * 90.0);
vec3 c9 = mix(vec3(0.150, 0.024, 0.021), vec3(0.285, 0.070, 0.056), 0.55 * a.a + 0.45 * f.b) * vX.x * (1.0 - 0.32 * in_) + vec3(0.07, 0.030, 0.024) * brim; c = mix(c, mix(c9, c, 0.14), uClose); c = mix(c, vec3(0.030, 0.006, 0.008), pit * uClose);
float flat9 = smoothstep(0.10, 0.45, dot(N, V)); n = mix(n, N + flat9 * (vec3(0.55 * off * 2.0 * in_ * 2.4, 0.0, 0.0) + vec3(o / max(hole, 0.02), 0.0) * (0.45 * brim) + vec3(f.rg - 0.5, 0.0) * 1.1), uClose); }
n = mix(n, N, (1.0 - smoothstep(0.10, 0.45, dot(N, V))) * min(uClose * 4.0, 1.0));
`+LIT);}if(late())yield;
 root.traverse(m=>{const s=m.material;if(s&&s.fragmentShader&&/float cov = 1\.0; vec3 tk/.test(s.fragmentShader))s.fragmentShader=s.fragmentShader.replace('float cov = uMelt * uPart;','cov *= uMelt * uPart;');});if(late())yield;
 set.update=(S,t)=>{
 if(!L.put(S))return;const lw=L.lw,sm=FLESH.smooth,net=sm((-3.5-lw)/.5);uPress.value.set(sm((-1.5-lw)/.5),sm((-2.7-lw)/.4),1.7+.7*net,2.8+1.0*net);uRim.value.set(uPress.value.x,sm((-2.55-lw)/.5),1.0,2.1);{const f=sm((-4.05-lw)/.5);uClose.value=sm((-4.2-lw)/.6);uSheet.value.set(uPress.value.x,uPress.value.y,uPress.value.z*(1-f)-2*f,uPress.value.w*(1-f)-f);}
 const cl=clamp(Math.log(1e-3/L.w/K0)/BIG,0,1);S0.heart_cells=inv(cl);H.curves(B,t,62);was(S0,t);set.mood=lw<-4.1?HT.cave:HT.mood;if(hairs)hairs.visible=hairs.visible&&lw>-4.05;if(sheet)sheet.visible=sheet.visible&&lw>-4.55;
 const f=1-FLESH.smooth(cl/.5);go(w,FP,G.at);at.copy(w).sub(FP).multiplyScalar(f).applyQuaternion(qh);at.z-=PIT.deep;
 if(tis.visible){
 const g=FLESH.smooth((-3.4-lw)/.4),b=HT.beat(t,lw),T=HT.fall;U.uE1.value.lerp(w.set(b[0],0,0),g);U.uE2.value.lerp(w.set(0,b[1],0),g);U.uE3.value+=(b[1]-U.uE3.value)*g;U.uWave.value.w*=1-g;
 w.set(HT.mline*(1-b[0]),T[1]*(1-b[1]),T[2]*(1-b[1])).multiplyScalar(1e-3*g).applyQuaternion(roll);at.add(w);want.compose(at,roll,one.setScalar(1e-3));FLESH.fitTo(wrap,want,tis.matrix);}
 else{w.applyQuaternion(qh);at.sub(w);want.compose(at,qh,one.setScalar(1));FLESH.fitTo(wrap,want,hrt.matrix);}
 };if(late())yield;
 return set;
});
SETS.ht_wall.world={unit:1e-3,lw:[-1.02,-1.2,-5.2,-5.35]};
SETS.ht_wall.prep=ms=>SETS.heart.prep(ms)&&!!FLESH.tile(ms||8)&&!!FLESH.fur(ms||8);
SETS.ht_wall.heavy=true;
SETS.ht_cell=inSlices(function*(K){return FLESH.cell(K,'ht_cell',{model:'ht_cell',sar:2,beat:HT.beat,mood:HT.cave});});
SETS.ht_cell.world={unit:1e-6,at:HT.place(0,0,0),q:FLESH.about([0,0,1],HT.roll),lw:[-3.2,-3.35,-6.58,-6.78]};
SETS.ht_cell.prep=ms=>FLESH.file('ht_cell').prep()&&!!FLESH.tile(ms||8)&&!!FLESH.fur(ms||8);
SETS.ht_rods=inSlices(function*(K){
 return FLESH.rods(K,'ht_rods',{model:'ht_cell',at:HT.fall[0]-HT.mline,sar:2000,rest:2200,beat:HT.beat,glide:HT.glide,act:HT.act,mood:HT.night});
});
SETS.ht_rods.world={unit:1e-9,at:HT.place(HT.mline,HT.fall[1],HT.fall[2]),q:FLESH.about([0,0,1],HT.roll),lw:[-5.3,-5.5,-12,-12.1]};
SETS.ht_rods.prep=ms=>FLESH.file('ht_cell').prep()&&!!FLESH.tile(ms||8)&&!!FLESH.ropes(ms||8);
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
 const MIDA=(yield*(function*(){const g=geo('actin',0);if(late())yield;const P=g.attributes.position;if(late())yield;const[a,b]=g.userData.box;if(late())yield;const m=[0,0,0];if(late())yield;const top=P.array instanceof Uint16Array?65535:32767;if(late())yield;yield*(function*(){for(let i=0;i<P.count;i++){if(late())yield;for(let k=0;k<3;k++){if(late8())yield;m[k]+=(a[k]+(b[k]-a[k])*P.array[P.itemSize*i+k]/top)/P.count;}}})();if(late())yield;return m;})());if(late())yield;const bead=v=>`vec3(${v.map(x=>x.toFixed(3)).join(', ')})`;if(late())yield;const ALONE=['#8fb0d0','#5583b4'].map(c=>bead(FX.lin(c).map(x=>2*x)));if(late())yield;
 const actin=(l,n)=>protein(copies('actin',l,n,[['iA',1]]),{pal:INK.act,uniforms:{uFil,uFil2,uHold,uTone,uRoom:{value:room('actin')}},head:FIL,place:`rod = 0.0; vec3 bd; { vec3 mb = normalize(p - ${bead(MIDA)}); n = normalize(mix(n, mb, 0.50 * uTone.w)); bd = mb; float i = iA, id = uFil2.y + iA - uFil2.x, ours = 1.0 - min(abs(id - uFil2.z), 1.0); vTx = roomAt(uRoom, p); vFine = 1.0; pal = int(mod(id, 2.0) + 0.5); vec3 h = fract(vec3(0.1031, 0.1130, 0.1377) * (id + 113.0)); h = fract(h * (h.yzx + 33.33) * 17.7); pal3 = vec3(0.93 + 0.14 * h.x) * (1.0 + 0.05 * (h.yzx - 0.5)) * mix(vec3(1.0), (pal == 0 ? ${ALONE[0]} : ${ALONE[1]}) / uPal[pal], uTone.w) * mix(vec3(1.0), vec3(2.3, 2.05, 1.75), ours * uFil2.w) * mix(vec3(1.0), vec3(1.5, 1.6, 1.65), uHold.w * (1.0 - min(abs(i - uHold.z), 1.0))); vHot = 0.30 * uHold.y * (1.0 - min(abs(i - uHold.x), 1.0)); vec3 j = 0.045 * sin(h * 40.0 + uT8 * (2.2 + 2.0 * h.zxy)); q = qMul(vec4(j.yzx * 0.5, 1.0), qX(${TWs} * i + ${A0s})); q /= length(q); float x = uFil.z + ${RISE} * i, st = stays(vec3(x, uFil.xy)); if (st < 0.02) on = 0.0; p = turnBy(q, p) * st + vec3(x, uFil.xy + sway(x, 0.0)) + j; n = turnBy(q, n); bd = turnBy(q, bd); }`,
 after:'if (uTone.w > 0.0) { vec3 ev = normalize((fxEye() - uRoot.xyz) / uRoot.w - p); float c = clamp(dot(bd, ev), 0.0, 1.0); c = 0.13 + 0.87 * c * c * (3.0 - 2.0 * c); vBake.x = mix(vBake.x, c, 0.85 * uTone.w); vBake.y = mix(vBake.y, c * (0.35 + 0.65 * vBake.y), uTone.w); }'});if(late())yield;
 const NEAR=16;if(late())yield;const actA=actin(0,NEAR);if(late())yield;const actB=actin(1,60);if(late())yield;
 const cordOf=(l,n)=>protein(copies('cord',l,n,[['iA',1]]),{pal:[...INK.tm,...INK.tn],kinds:true,uniforms:{uFil,uFil2,uHold,uTone,uRoom:{value:room('tn')}},head:FIL,place:`rod = 0.0; { p.yz *= 1.0 - 0.55 * uTone.w; vFine = pal > 1 ? 1.0 : 2.0; vTx = pal > 1 ? roomAt(uRoom, p) : p * 0.25; q = qX(${TWs} * iA + ${A0s}); p = turnBy(q, p); p.x += uFil.z + ${RISE} * iA; float st = stays(vec3(p.x, uFil.xy)); if (st < 0.02) on = 0.0; p.yz = p.yz * st + uFil.xy + sway(p.x, 0.0); n = turnBy(q, n); }`});if(late())yield;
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
 const slid=turns=>{const m=Math.floor(turns/3),c=turns-3*m;return PER*m+SWING*(spring((c-.25)/.3)+spring((c-1.25)/.3)+spring((c-2.25)/.3))+REST*step(2.55,2.97,c);};if(late())yield;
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
 const site=-13*m-2*odd+13*w,next=last?-13*(m+1)+13*w:site-2,idle=all*step(.58,.95,c)*(1-step(2.62,3,c));state.site=site;state.next=next;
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
 const MARK=1;if(late())yield;const TICK=[4.6,6.8];if(late())yield;const HZ=1.2;if(late())yield;const NLINE=5;if(late())yield;const HOLD=[-1.0,-3.6,1.6];if(late())yield;const lines=FX.links(set,NLINE,{minPx:.9,maxPx:5,light:.9,hot:.2,order:61});if(late())yield;root.add(lines);if(late())yield;yield*(function*(){for(let i=0;i<NLINE;i++){if(late())yield;lines.at.iCol.set([240,250,255,0],4*i);}})();if(late())yield;
 const line=(i,x0,y0,x1,y1,w,light)=>{const A=lines.at.iA,E=lines.at.iB,k=4*i;A[k]=x0;A[k+1]=y0;E[k]=x1;E[k+1]=y1;A[k+2]=E[k+2]=HZ;A[k+3]=E[k+3]=w;lines.at.iCol[k+3]=255*clamp(light,0,1);};if(late())yield;
 function drawLines(mark,hold){
 const p=state.p,s=spring((p-.25)/.3),m=mark*hold*(1-step(.80,.95,p)),x0=state.x-SWING*s+RISE*(state.site+MARK),far=x0+SWING*s,wide=s01(3*mark-1.4)*m*step(.5,.9,s),y=TICK[1]-.55;lines.visible=m>.003;if(m<=.003)return 0;
 line(0,x0,TICK[0],x0,TICK[1],.16,.85*m);line(1,far,TICK[0],far,TICK[1],.16,m*step(.02,.2,s));line(2,x0+.3,y,lerp(x0+.3,far-.3,s01(wide*1.2)),y,.11,wide);line(3,far-.3,y,far-1.0,y+.5,.11,wide*step(.7,1,wide));line(4,far-.3,y,far-1.0,y-.5,.11,wide*step(.7,1,wide));lines.sent();return m;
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
 {const p=state.p,grip=(p<OFF?1-step(.0,.24,p)*.6:step(.94,1,p))*(p<OFF?1-step(.50,.57,p):1)*(1-all),dock=step(.47,.54,p)*(1-step(.62,.80,p))*(1-all);uHold.value.set(p<OFF?state.site:state.next,grip,state.next,step(.68,.80,p)*(1-step(.95,1,p))*(1-all));V[0]=0;V[1]=0;V[2]=0;at(G,HOLD[0],HOLD[1],HOLD[2],V);uPt.value[0].set(rp.x+U*V[0],rp.y+U*V[1],rp.z+U*V[2],1/(1.9*1.9*U*U));uPtC.value[0].set(4.6*grip,2.7*grip,1.4*grip);const g=uGp.value[2],fuel=g.w/1.25*(1-step(.52,.60,p))*(1-all);spark.visible=grip>.01||fuel>.01;if(spark.visible){const P=spark.at.iPos;P[0]=V[0];P[1]=V[1]+.8;P[2]=V[2]+2.2;P[3]=3.8;spark.at.iCol[3]=120*Math.min(1,grip);P[4]=g.x;P[5]=g.y;P[6]=g.z-.8;P[7]=3.6;spark.at.iCol[7]=lerp(110,60,close)*fuel;spark.sent();}uPt.value[1].set(rp.x+U*g.x,rp.y+U*g.y,rp.z+U*g.z,1/(1.5*1.5*U*U));uPtC.value[1].set(6.0*dock,3.6*dock,1.2*dock);}
 if(!mols){actA.visible=actB.visible=cordA.visible=cordB.visible=neckA.visible=neckB.visible=neckC.visible=false;for(const e of RIGID)e.visible=false;for(const e of HEADS)e.visible=false;return;}
 const x=state.x,w=state.w,seg=14*RISE,k0=Math.round((-x+RISE*13*0)/seg-.5),base=14*(k0-1),i0=Math.round(-x/RISE)-NEAR/2;uFil.value.set(0,0,x,0);uFil2.value.set(base,((base-13*w)%4096+4096)%4096,0,0);uFil2.value.z=uFil2.value.y+state.site+MARK-base;uFil2.value.w=lit;
 const cs=((13*w)%14+14)%14,c0=Math.round((-x/RISE-cs)/14-.5)*14+cs;
 const mine=spread(0,0);{let na=0,nb=0;const A=actA.geometry.attributes.iA,B=actB.geometry.attributes.iA;const L0=fine?1:0;for(let i=c0-14*L0;i<c0+14+14*L0;i++){if(Math.abs(x+RISE*i)>patch||Math.abs(x+RISE*i)<inner+mine-4)continue;if(fine&&i>=i0&&i<i0+NEAR)A.array[na++]=i;else B.array[nb++]=i;}A.needsUpdate=B.needsUpdate=true;upto(actA,na);upto(actB,nb);
 let ca=0,cb=0;const C=cordA.geometry.attributes.iA,E=cordB.geometry.attributes.iA;for(let k=-L0;k<=L0;k++)for(let j=0;j<2;j++)if(fine&&!k)C.array[ca++]=c0+j;else E.array[cb++]=c0+14*k+j;C.needsUpdate=E.needsUpdate=true;upto(cordA,solo>.99?0:ca);upto(cordB,solo>.99?0:cb);}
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
 SETS.head.prep=ms=>MODELS.prep('head',ms)&&!!made('atoms',atomJob,Math.max(4,ms||8));
}
SETS.ht_motor=inSlices(function*(K){
 const lit=SETS.head.lights;if(late())yield;SETS.head.lights=FLESH.dark;if(late())yield;const set=SETS.head(K);if(late())yield;SETS.head.lights=lit;if(late())yield;
 return FLESH.motor(K,set,'ht_motor',HT.night,HT.turns);
});
SETS.ht_motor.world={unit:1e-9,at:HT.place(...HT.fall),q:FLESH.about([0,0,1],HT.roll),lw:[-7.02,-7.18,-12,-12.1]};
SETS.ht_motor.prep=ms=>SETS.head.prep(ms);
SETS.ht_motor.heavy=true;
SETS.net_small=inSlices(function*(K){return netSmallSet(K,SETS.net_small.with());});
SETS.net_small.with=()=>({TRIP,net:'heart',front:90,world:SETS.net_small.world,pull:(t,lw)=>1100-1000*HT.beat(t,lw)[0]});
SETS.net_small.bits=function*(K){return yield*netSmallSet.bits(K,SETS.net_small.with());};
SETS.net_small.world=Object.assign({},SETS.ht_rods.world,{lw:[-5.55,-5.75,-7.45,-7.6]});
yield;const WING_D = { sets: {"ht_wall":{"lw":[-1.02,-1.2,-5.2,-5.35]},"ht_cell":{"lw":[-3.2,-3.35,-6.58,-6.78]},"ht_rods":{"lw":[-5.3,-5.5,-99,-100]},"ht_motor":{"lw":[-7,-7.18,-99,-100]},"net_small":{"lw":[-5.55,-5.75,-7.45,-7.6],"net":true}}, tracks: {"sarco_in":[0,[115.2,3.4,0,1],[121.2,2.5,1,1.5],[125,2,1.5,2]],"sarco_ca":[0,[133.4,2.4,0,1],[142.8,1.4,1,0],[147.8,1.4,0,1]],"sarco_gold":[0,[146.8,1.2,0,1],[157.2,0.8,1,0]],"sarco_pull":[0,[139,2.9,0,1],[143,2.4,1,0],[148.8,2.1,0,1],[151.1,1.7,1,0],[153.2,1.6,0,0.6]],"sarco_near":[0,[154,2.6,0,1]],"heart_rate":[62],"heart_cells":[1,[183.6,2.4,1,0.915],[190.1,4.3,0.915,0]],"heart_home":[0,[220.4,1.8,0,0.65],[224.3,1.7,0.65,1]],"heart_cut":[0,[202.3,1.9,0,1],[208.5,1.05,1,0]],"heart_ghost":[0,[203.6,0.8,0,1],[206.2,0.6,1,2],[208.2,0.45,2,0]],"heart_gold":[0,[218,1,0,1],[224.2,0.9,1,0]],"head_all":[0,[172,1.8,0,1]],"head_turns":[0,[156.5,0.1,0.86,0.86],[158.6,0.85,0.86,1],[159.55,0.5,1,1.25],[160.05,0.6,1.25,1.42],[160.65,0.6,1.42,1.55],[161.25,0.5,1.55,1.67],[161.95,1.2,1.67,2],[163.6,3.3,2,3],[167.4,1.2,3,3.25],[169,1,3.25,3.45],[172,8.7,3.45,5.4]]}, site: [0,0,0], turn: [0,0,0,1], unit: 1, params: null };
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
