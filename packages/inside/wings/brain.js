// Written by packages/inside/src/build.mjs from src/wings/brain.mjs: never edited by hand
document.dispatchEvent(new CustomEvent('inside-wing', { detail: { name: 'brain', make: function (O) {
'use strict';
const { FX, HOST, KEY, NETKIT, T, TEXT, THREE, inSlices, late, late8 } = O;
const SETS = {};
const pkgUrl = f => HOST.pkgUrl('inside', f);
const wayPath=Object.assign(function(keys,o={}){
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
const MODELS=(()=>{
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
 return{open,twins,get twin(){return!!AW.give;},refused:AW.no,due,away,pack,unpack,end:()=>{for(const f of[...AW.crew])f();AW.got.clear();AW.due.clear();},beTwin:(pics,give)=>{AW.pics=pics;AW.give=give;AW.fx=true;},gift:(name,v)=>AW.give(name,v),
 lazyFX:v=>{AW.fx=v;},set sender(f){AW.sender=f;},set asker(f){AW.asker=f;},ask:(o,m)=>!AW.asker||AW.asker(o,m),send:(t,r)=>{if(!t)return true;if(AW.sender)return AW.sender(t);r.initTexture(t);return true;},
 get,prep,geo,tex,levels:(n,m)=>(file(n).head.meshes[m]||[]).length,names:n=>Object.keys(file(n).head.meshes),has:(n,m)=>!!file(n).head.meshes[m],arr:(n,a)=>{const f=file(n),v=f.head.arrays[a];if(!v)throw new Error(`MODELS: ${n} has no array ${a}`);return view(f,v);},meta:n=>file(n).head.meta,free:n=>{const f=files[n];if(f)f.ab=null;},
 dispose(){MODELS.end();for(const k in texs){const b=texs[k].image;texs[k].dispose();if(b&&b.close)b.close();delete texs[k];}for(const k in geos){geos[k].dispose();delete geos[k];}for(const k in files)delete files[k];}};
})();
const TRIP = wayPath([[0, [0, 0, 0], 1, wayPath.ground(0)], [1, [0, 0, 0], 1, wayPath.ground(0)]], { far: 40 });
const BR=(()=>{
 const UM=1e-6,TILT=40,D=Math.PI/180,q=[Math.sin(TILT*D/2),0,0,Math.cos(TILT*D/2)];
 const of=(x,y,z)=>{const o=[0,0,0];wayPath.turn(q,[x*UM,y*UM,z*UM],o);return o;},T=[110.1,-774.6,.3];
 const hi=!/OculusBrowser|Quest|Pico|Wolvic|Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)&&!/[?#&]headset\b/.test(location.href)&&(navigator.deviceMemory||8)>=4;
 const files={},KIND={int16:Int16Array,uint8:Uint8Array,float32:Float32Array,uint16:Uint16Array,int32:Int32Array,uint32:Uint32Array,int8:Int8Array};
 function cel(giver,file){
 const k=giver+'/'+file;if(files[k])return files[k];const F=files[k]={ready:false,error:null};
 fetch(HOST.pkgUrl(giver,'data/'+file+'.bin')).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();}).then(b=>{const n=new DataView(b).getUint32(4,true);F.head=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,n)));F.at=8+n;F.b=b;F.ready=true;}).catch(e=>{F.error=new Error(`${giver}'s ${file} could not be read: ${e.message}`);});
 F.array=n=>{const a=F.head.arrays[n];return new KIND[a.t](F.b,F.at+a.o,a.n);};
 F.mesh=n=>{const m=F.head.meshes[n],A=(T,o)=>new T(F.b,F.at+o,m.n*4),ix=new Uint32Array(m.i),b=new Uint8Array(F.b,F.at+m.ix,m.ib);for(let i=0,p=0,h=0;i<m.i;i++){let v=b[p++],c=v&127,s=7;while(v>127){v=b[p++];c|=(v&127)<<s;s+=7;}const x=h-(c&1?-(c+1)/2:c/2);ix[i]=x;if(x>=h)h=x+1;}return{n:m.n,s:m.s,c:m.c,p:A(Int16Array,m.p),nr:A(Int8Array,m.nr),col:A(Uint8Array,m.co),lit:A(Uint8Array,m.l),ix};};
 return F;
 }
 return{UM,q,of,T,hi,cel};
})();
SETS.br_block=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const set=K.newSet('br_block');if(late())yield;const L=TRIP.level(set,SETS.br_block.world);if(late())yield;const F=BR.hi?'br_wall':'br_wall_s';if(late())yield;const M=MODELS.meta(F);if(late())yield;const P=M.plates;if(late())yield;const N=P.length;if(late())yield;const D=Math.PI/180;if(late())yield;const s=Math.sin(M.pitch*D);if(late())yield;const c=Math.cos(M.pitch*D);if(late())yield;
 FX.of(set).gain(1,1,.9);if(late())yield;
 const tex=(k,n)=>{const t=MODELS.tex(F,k+P[n].k);t.anisotropy=8;return t;};if(late())yield;const C=P.map((p,i)=>tex('c',i));if(late())yield;const H=P.map((p,i)=>tex('n',i));if(late())yield;
 const nx=BR.hi?256:208;if(late())yield;const ny=BR.hi?184:152;if(late())yield;const pos=new Float32Array((nx+1)*(ny+1)*3);if(late())yield;const nor=new Float32Array(pos.length);if(late())yield;const ix=new Uint32Array(nx*ny*6);if(late())yield;const bow=(u,w)=>w*(.42*u+.58*u*u*u);if(late())yield;
 for(let j=0,i=0;j<=ny;j++){if(late())yield;for(let k=0;k<=nx;k++,i+=3){if(late8())yield;pos[i]=bow(k/nx*2-1,6.2);pos[i+1]=bow(1-j/ny*2,4.6);nor[i+2]=1;}}if(late())yield;
 for(let j=0,i=0;j<ny;j++){if(late())yield;for(let k=0;k<nx;k++){if(late8())yield;const a=j*(nx+1)+k,b=a+1,d=a+nx+1,e=d+1;ix[i++]=a;ix[i++]=d;ix[i++]=b;ix[i++]=b;ix[i++]=d;ix[i++]=e;}}if(late())yield;
 const geo=new THREE.BufferGeometry();if(late())yield;geo.setAttribute('position',new THREE.BufferAttribute(pos,3));if(late())yield;geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(late())yield;geo.setIndex(new THREE.BufferAttribute(ix,1));if(late())yield;
 const U={uC0:{value:C[0]},uC1:{value:C[0]},uH0:{value:H[0]},uH1:{value:H[0]},uA0:{value:new THREE.Vector4()},uA1:{value:new THREE.Vector4()},uHt:{value:new THREE.Vector4()},uMix:{value:0},uLod:{value:new THREE.Vector2()},uBr:{value:new THREE.Matrix3()}};if(late())yield;
 const wall=new THREE.Mesh(geo,(late()?(yield):0,FX.solid(set,{col:'#000000',rough:.42,near:1,uniforms:U,
 head:'uniform highp sampler2D uC0, uC1, uH0, uH1; uniform highp vec4 uA0, uA1, uHt; uniform highp float uMix; uniform highp vec2 uLod; uniform highp mat3 uBr; varying highp vec2 vG; float brIn(vec2 q) { vec2 u = q - 0.5, w = u * u; return smoothstep(1.0, 0.8, 2.0 * sqrt(sqrt(dot(w, w))) + 0.075 * sin(u.x * 23.0 + 1.3 + 2.0 * sin(u.y * 17.0)) * sin(u.y * 29.0 + 2.0 * sin(u.x * 13.0))) * uMix; }',
 move:`vG = p.xy; vec2 u0 = uA0.xy + vec2(p.x, -p.y) * uA0.zw, u1 = uA1.xy + vec2(p.x, -p.y) * uA1.zw; float h = uHt.x + uHt.y * textureLod(uH0, u0, uLod.x).b, h1 = uHt.z + uHt.w * textureLod(uH1, u1, uLod.y).b; h = mix(h, h1, brIn(u1)); h = h < 0.0 ? -0.17 * (1.0 - exp(h / 0.17)) : min(h, 0.08); p += vec3(0.0, ${s.toFixed(5)}, ${c.toFixed(5)}) * h;`,
 body:`vec2 u0 = uA0.xy + vec2(vG.x, -vG.y) * uA0.zw, u1 = uA1.xy + vec2(vG.x, -vG.y) * uA1.zw; float w1 = brIn(u1); vec3 c0 = texture2D(uC0, u0).rgb, n0 = texture2D(uH0, u0).rgb; vec4 one = vec4(1.0);
if (w1 > 0.002) { vec3 c1 = texture2D(uC1, u1).rgb, n1 = texture2D(uH1, u1).rgb; c0 = mix(c0, c1, w1); n0 = mix(n0, n1, w1); }
if (n0.b < 0.03 || max(abs(u0.x - 0.5), abs(u0.y - 0.5)) > 0.5) discard;
m.emi = c0 * c0; vec2 t = n0.xy * 2.0 - 1.0; float tz = sqrt(max(1.0 - dot(t, t), 0.05)); m.n = normalize(vec3(t.x, t.y * ${c.toFixed(5)} + tz * ${s.toFixed(5)}, tz * ${c.toFixed(5)} - t.y * ${s.toFixed(5)})); m.n = normalize(uBr * m.n); m.sun = clamp(dot(c0, vec3(0.6)), 0.0, 1.0); m.open = m.sun;`})));if(late())yield;
 wall.frustumCulled=false;if(late())yield;wall.name='wall';if(late())yield;L.g.add(wall);if(late())yield;
 const f=[0,0,0];if(late())yield;const e=[0,0,0];if(late())yield;const m4=new THREE.Matrix4();if(late())yield;const W=2.2*1.6;if(late())yield;let now=-1;if(late())yield;
 const lay=(p,x,y,k,a)=>a.set(.5+(x-p.x)/p.w,.5-(y-p.y)/p.h,1/(k*p.w),1/(k*p.h));if(late())yield;
 return Object.assign(set,{
 mood:{top:'#17181d',low:'#0f1013',pool:'#3a3c44',size:1.2},params:{},
 update(S){
 if(!L.put(S))return;L.focus(e);wayPath.back(BR.q,e,f);const k=L.k,y=f[1]+(M.zt-f[2])*(s/c),x=f[0];wall.scale.setScalar(1/k);wall.position.set(x,y,M.zt);
 const w=W/k;let i=0;while(i<N-2&&w<P[i+1].w*.5)i++;const a=P[i],b=P[Math.min(i+1,N-1)],u=Math.log(w/b.w)/Math.LN2;
 U.uMix.value=N<2?0:'EF'.includes(b.k)?1-smooth(.85,1.45,u):1-smooth(.9,1.9,u);if(i!==now){now=i;U.uC0.value=C[i];U.uH0.value=H[i];const j=Math.min(i+1,N-1);U.uC1.value=C[j];U.uH1.value=H[j];}
 lay(a,x,y,k,U.uA0.value);lay(b,x,y,k,U.uA1.value);{const l=p=>Math.max(1,1.2+Math.log2(.075*H[0].image.width/(k*p.w)));U.uLod.value.set(l(a),l(b));}U.uHt.value.set(a.lo*k,(a.hi-a.lo)*k,b.lo*k,(b.hi-b.lo)*k);U.uBr.value.setFromMatrix4(m4.makeRotationFromQuaternion(L.g.quaternion));
 },
 });
});
SETS.br_block.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-1.9,-2.3,-99,-99]};
SETS.br_block.prep=ms=>MODELS.prep(BR.hi?'br_wall':'br_wall_s',ms);
SETS.br_cell=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('br_cell');if(late())yield;const L=TRIP.level(set,SETS.br_cell.world);if(late())yield;const G=BR.cel('cdk5live','neuron');if(late())yield;const H=G.head;if(late())yield;const A=G.mesh('hero');if(late())yield;const M=MODELS.meta('br_cell');if(late())yield;const far=MODELS.arr('br_cell','far');if(late())yield;
 FX.of(set).gain(.95,.55,.95);if(late())yield;
 const put=m=>{m.rotation.y=Math.PI;m.scale.setScalar(A.s/H.unit);m.position.set(M.soma[0]+H.at[0]/H.unit,M.soma[1]-H.at[1]/H.unit,M.soma[2]+H.at[2]/H.unit);return m;};if(late())yield;
 const at=(T,a,n,norm,w=4,o=0)=>new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a,w),n,o,norm);if(late())yield;const pos=at(THREE,A.p,3,true);if(late())yield;const nor=at(THREE,A.nr,3,true);if(late())yield;const mat=new Uint8Array(A.n*4);if(late())yield;
 for(let i=0;i<A.n;i++){if(late())yield;const o=A.lit[4*i];mat[4*i]=98;mat[4*i+1]=far[i];mat[4*i+2]=60+o*.76;mat[4*i+3]=40+o*.84;}if(late())yield;
 const aMat=new THREE.BufferAttribute(mat,4,true);if(late())yield;const uWave={value:-9};if(late())yield;const uBite={value:0};if(late())yield;
 const look=(o,geo)=>FX.solid(set,Object.assign({geo:geo||undefined,col:'#e4cbab',rough:.44,coat:.35,thin:.40,wrap:.30,grain:{tile:4,scale:geo? .42:.05,bump:.16,col:.10,rough:.2},near:1},o));if(late())yield;
 const lit=(far,geo)=>look({uniforms:{uWave,uBite,uFar:{value:far}},head:'uniform highp float uWave, uFar, uBite; varying highp vec2 vT;',move:geo?`vT = p.xy - vec2(${BR.T[0].toFixed(1)}, ${BR.T[1].toFixed(1)});`:'vT = vec2(99.0);',body:'float bt = length(vT) + 0.05 * uBite * (sin(vT.x * 5.0 + 2.0 * sin(vT.y * 3.0)) + sin(vT.y * 7.0)) - uBite; if (bt < 0.0) discard; m.emi += vec3(0.30, 0.24, 0.18) * smoothstep(0.10, 0.0, bt) * step(0.001, uBite); float w = exp2(-abs((uFar < 0.0 ? m.metal : uFar) - uWave) * 26.0); m.metal = 0.0; m.emi += vec3(1.0, 0.56, 0.16) * (w * 0.55);'},geo);if(late())yield;const skin=lit(-1);if(late())yield;
 const lev=M.levels.map((n,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setAttribute('aMat',aMat);g.setIndex(new THREE.BufferAttribute(MODELS.arr('br_cell','l'+i),1));const m=put(new THREE.Mesh(g,skin));m.frustumCulled=false;m.name='cell'+i;L.g.add(m);return m;});if(late())yield;
 const own=(n,i,far)=>{const geo=MODELS.geo('br_cell',n,i);return new THREE.Mesh(geo,lit(far,geo));};if(late())yield;const body=own('body',0,.01);if(late())yield;const bough=own('bough',0,.12);if(late())yield;const arm=[0,1].map(i=>own('arm',i,.12));if(late())yield;for(const m of[body,bough,...arm]){if(late())yield;m.frustumCulled=false;L.g.add(m);}if(late())yield;
 return Object.assign(set,{
 mood:SETS.br_block.mood,params:{},
 update(S){
 if(!L.put(S))return;const lw=L.lw,i=lw>-3.15?0:lw>-3.75?1:2,t=FX.u.uT.value%9/9;
 lev.forEach((m,k)=>{m.visible=k===i&&lw>-5.0;});body.visible=i>0&&lw>-4.9;bough.visible=i===2;arm[0].visible=i===2&&lw<-4.35;arm[1].visible=i===2&&lw>=-4.35;
 {const q=(-4.72-lw)/.5;uBite.value=q<=0?0:1.1*(Math.pow(10,Math.min(q,1.6)*1.05)-1);}uWave.value=1.1-2.2*t;
 },
 });
});
SETS.br_cell.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-2.55,-2.95,-5.0,-5.3]};
SETS.br_cell.prep=ms=>{const G=BR.cel('cdk5live','neuron');if(G.error)throw G.error;return MODELS.prep('br_cell',ms)&&G.ready;};
SETS.br_cell.touch=()=>{const G=BR.cel('cdk5live','neuron'),H=G.head,a=Float32Array.from(G.array('syn')),M=MODELS.meta('br_cell');for(let i=0;i<a.length;i+=3){a[i]=M.soma[0]-(a[i]-H.at[0])/H.unit;a[i+1]=M.soma[1]+(a[i+1]-H.at[1])/H.unit;a[i+2]=M.soma[2]-(a[i+2]-H.at[2])/H.unit;}return a;};
SETS.net_touch=inSlices(function*(K){const it=SETS.net_touch.bits(K);if(late())yield;let r;if(late())yield;while(!(r=it.next()).done);if(late())yield;return r.value;});
SETS.net_touch.bits=function*(K){
 const{THREE}=K,set=K.newSet('net_touch'),L=TRIP.level(set,SETS.net_touch.world),G=BR.cel('cdk5live','neuron'),H=G.head,M=MODELS.meta('br_cell'),U=NETKIT.uni(),pos=SETS.br_cell.touch(),n=pos.length/3,W=G.array('way'),from=G.array('from'),nw=W.length/4,rnd=NETKIT.dice(5);
 const own=k=>[M.soma[0]-(W[4*k]-H.at[0])/H.unit,M.soma[1]+(W[4*k+1]-H.at[1])/H.unit,M.soma[2]-(W[4*k+2]-H.at[2])/H.unit],P=[];for(let k=0;k<nw;k++)P.push(own(k));
 const next=k=>W[4*k+3],gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),dn=new Float32Array(nw),many=new Uint16Array(nw),kids=new Uint16Array(nw);for(let k=1;k<nw;k++){dn[k]=dn[next(k)]+gap(P[k],P[next(k)]);kids[next(k)]++;}
 for(let i=0;i<n;i++)for(let k=from[i];;k=next(k)){many[k]++;if(k===0)break;}
 const V=i=>[pos[3*i],pos[3*i+1],pos[3*i+2]],far=new Float32Array(n);let most=0;for(let i=0;i<n;i++){far[i]=dn[from[i]]+gap(V(i),P[from[i]]);most=Math.max(most,far[i]);}
 yield true;
 const seen=new Uint8Array(nw),ways=[],order=Array.from({length:n},(_,i)=>i).sort((a,b)=>far[b]-far[a]);seen[0]=1;
 for(const i of order){const Q=[];let k=from[i];if(seen[k])continue;while(!seen[k]){seen[k]=1;const l=Q[Q.length-1];if(!Q.length||gap(P[l],P[k])>5||kids[k]>1)Q.push(k);k=next(k);}Q.push(k);if(Q.length>1)ways.push(Q.reverse());}
 const hairs=Q=>{const m=many[Q[1]];return m>70?6:m>25?4:m>8?3:m>2?2:1;};let total=n;for(const Q of ways)total+=hairs(Q)*(Q.length-1);yield true;
 FX.of(set).fog(4.2,.05);
 const HEAD='uniform vec4 uSee;',uSee={value:new THREE.Vector4(1,1,0,0)},more={uSee},rad=k=>.30*Math.pow(many[k],.40),WARM=['#ffd596','#ffc27a','#ffe6bf','#f9b56c'],end=new Int32Array(total),when=d=>.62*Math.pow(d/most,.8);
 const th=NETKIT.silk(set,total,U,{sub:2,mid:true,base:.5,sheen:.9,lit:.7,uniforms:more,head:HEAD,move:'{ float ch = uNet.w * iSee, w9 = uSee.x * (1.0 + 1.6 * ch); wa *= w9; wb *= w9; light = min(1.0, light + 0.5 * ch); }',last:'D = P + V * (iMid.x * 14.0 * sc);'});let at=0;
 let done=0;for(const Q of ways){
 if(++done%60===0)yield true;const N=hairs(Q),pts=Q.map(k=>P[k]);
 for(let n=0;n<3;n++)for(let j=1,l=pts[0];j<pts.length-1;j++){const p=pts[j];pts[j]=[0,1,2].map(c=>.5*p[c]+.25*(l[c]+pts[j+1][c]));l=p;}
 for(let h=0;h<N;h++){
 const a0=2*Math.PI*(h/N+.1*rnd()),off=Q.map((k,j)=>{const r=N<2?0:rad(k)*.62*(.75+.30*Math.sin(2.4*h+dn[k]/21)),a=a0+dn[k]/34,T=[0,1,2].map(c=>pts[Math.min(j+1,pts.length-1)][c]-pts[Math.max(0,j-1)][c]),l=Math.hypot(...T)||1,t=T.map(v=>v/l),u=[t[1],-t[0],0],ul=Math.hypot(...u)||1,x=u.map(v=>v/ul),y=[t[1]*x[2]-t[2]*x[1],t[2]*x[0]-t[0]*x[2],t[0]*x[1]-t[1]*x[0]];return x.map((v,c)=>r*(Math.cos(a)*v+Math.sin(a)*y[c]));}),a=at;
 at=NETKIT.lay(th,at,{pts,off,w:1,col:WARM[Math.floor(rnd()*4)],light:.35+.35*rnd(),when:Math.min(.6,when(dn[Q[0]])),seed:rnd(),mid:[0,0,0,0]});
 for(let j=0;j<Q.length-1;j++){const w=k=>rad(k)/Math.sqrt(N)*.62;th.at.iA[4*(a+j)+3]=w(Q[Math.max(1,j)]);th.at.iB[4*(a+j)+3]=w(Q[j+1]);th.at.iMid[4*(a+j)]=Math.min(255,255*(1.5+2.6*rad(Q[j+1]))/14);end[a+j]=Q[j+1];}
 }
 }
 yield true;
 for(let i=0;i<n;i++){const a=at;at=NETKIT.lay(th,at,{pts:[P[from[i]],V(i)],w:.20,col:'#ffdca6',light:.4,when:Math.min(.6,when(far[i])),seed:.3,mid:[255*2/14,0,0,0]});end[a]=-1-i;}
 const pe=NETKIT.pearls(set,n,U,{uniforms:more,head:HEAD,key:1,shine:.6,lit:.8,move:'r *= uSee.y * (1.0 + 1.2 * iAux.y * uNet.w);',last:'D += F * (2.5 * length(W[0].xyz));'});for(let i=0;i<n;i++)NETKIT.pearl(pe,i,V(i),.72+.25*rnd(),FX.lin(['#a9c8ff','#c3d6ff','#8fb4f2'][Math.floor(3*rnd())]),.35,Math.min(.66,when(far[i])),0,0);
 L.g.add(th,pe);let was='',kept=0;
 function choose(sel){if(sel===was)return;was=sel;const i=/^touch:\d+$/.test(sel)?+sel.slice(6):-1;if(!(i>=0&&i<n)){kept=0;return;}kept=1;const mine=new Set();for(let k=from[i];k;k=next(k))mine.add(k);const w=U.uNet.value.w;NETKIT.choose(U,pe,th,k=>k===i,k=>end[k]===-1-i||mine.has(end[k]));U.uNet.value.w=w;}
 return Object.assign(set,{
 params:{net_touch:0,net_node:0,net_link:0,net_sel:''},U,pos,n,pe,th,far,near:.012,nameOf:i=>'touch:'+i,facts:{all:H.incoming,shown:n},
 update(S,t,dt){
 const a=S.net_touch||0;if(!L.put(S)||a<=0){L.g.visible=false;return;}FX.of(set).uMelt.value=Math.min(FX.of(set).uMelt.value,a);choose(S.net_sel||'');
 const u=U.uNet.value,h=Math.min(.1,dt||.016),w=Math.pow(10,L.lw+6.30);u.x=S.net_node;u.y=S.net_link;u.z=.10;u.w+=Math.max(-h/.3,Math.min(h/.3,kept-u.w));uSee.value.x=Math.max(.55,Math.min(2.2,Math.pow(w/260,.55)));uSee.value.y=Math.max(.45,Math.min(5.0,Math.pow(w/170,.82)));
 },
 });
};
SETS.net_touch.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-2.4,-2.7,-4.8,-5.05]};
SETS.net_touch.prep=ms=>SETS.br_cell.prep(ms);
const WING_D = { sets: {"br_block":{"lw":[-1.9,-2.3,-99,-100]},"br_cell":{"lw":[-2.55,-2.95,-5,-5.3]},"net_touch":{"lw":[-2.4,-2.7,-4.8,-5.05],"net":true}}, tracks: {}, site: [0,0,0], turn: [0,0,0,1], unit: 1, params: null };
const WING=(()=>{
 const{sets,tracks,site,turn,unit,params}=WING_D,order=Object.keys(sets),S={},on={},own=TRIP.own,un=Math.log10(unit),v=[0,0,0],d=[0,0,0],names=Object.keys(tracks),was={};
 for(const k of order){
 if(!SETS[k])throw Error(`a wing's description names the set ${k}, and none of its files gives it`);
 const D=sets[k],w=SETS[k].world=SETS[k].world||{};w.lw=D.lw;w.when=null;for(const f of['near','far'])if(D[f]!==undefined)w[f]=D[f];S[k]={trip_at:0};on[k]=0;
 }
 const ease=x=>(x<=0?0:x>=1?1:x*x*(3-2*x)),track=(T,t)=>{let r=T[0];for(let i=1;i<T.length;i++){const e=T[i];if(t<e[0])break;r=e[2]+(e[3]-e[2])*ease((t-e[0])/(e[1]||1e-9));}return r;};
 const second=(a,lw)=>{if(!Array.isArray(a))return a||0;if(lw>=a[0][0])return a[0][1];for(let i=1;i<a.length;i++)if(lw>=a[i][0]){const p=a[i-1],q=a[i];return p[1]+(q[1]-p[1])*(p[0]-lw)/(p[0]-q[0]);}return a[a.length-1][1];};
 const lay=(k,V)=>{const s=S[k],t=second(sets[k].at,V.lw);if(was[k]!==t){was[k]=s.trip_at=t;}for(let i=0;i<names.length;i++)s[names[i]]=track(tracks[names[i]],t);if(sets[k].net){if(V.nets)Object.assign(s,V.nets);}else if(params)params(s,V,k);return s;};
 for(const k of order)lay(k,{lw:0,who:'w',organ:'',fork:'',look:'closed',net:false,netOn:0,xr:false,t:0,dt:0});
 return{
 order,S,on,SETS,models:typeof MODELS==='object'?MODELS:null,
 drive(V){
 for(let c=0;c<3;c++)d[c]=V.f[c]/unit;wayPath.back(turn,d,v);const[ax,ay,az,aw]=V.q,[bx,by,bz,bw]=turn;
 own.u=1;own.n++;for(let c=0;c<3;c++)own.f[c]=site[c]+v[c];own.lw=V.lw-un;own.q[0]=aw*bx+ax*bw+ay*bz-az*by;own.q[1]=aw*by-ax*bz+ay*bw+az*bx;own.q[2]=aw*bz+ax*by-ay*bx+az*bw;own.q[3]=aw*bw-ax*bx-ay*by-az*bz;
 for(const k of order){const l=sets[k].lw;if(V.lw>=l[0]||V.lw<=l[3]||(sets[k].fork&&sets[k].fork!==V.fork)){on[k]=0;continue;}const s=lay(k,V);on[k]=TRIP.share(SETS[k].world,TRIP.pose(s.trip_at))>0?1:0;}
 },
 };
})();
return WING;
} } }));
