// Written by packages/inside/src/build.mjs from src/wings/brain.mjs: never edited by hand
document.dispatchEvent(new CustomEvent('inside-wing', { detail: { name: 'brain', make: (function* (O) {
'use strict';
const { FITS, FX, GL, HOST, KEY, NETKIT, T, TEXT, THREE, VIEW, inSlices, inTurn, late, late8, netSmallSet } = O;
yield;const SETS = {};
const pkgUrl = f => HOST.pkgUrl('inside', f);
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
yield;const TRIP = wayPath([[0, [0, 0, 0], 1, wayPath.ground(0)], [1, [0, 0, 0], 1, wayPath.ground(0)]], { far: 40 });
yield;const BR=(()=>{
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
 const C105=Math.cos(105*D),S105=Math.sin(105*D),LEAN=Object.fromEntries(['w','m'].map(k=>{const l=FITS[k].lean;return[k,[l[0]*C105-l[2]*S105,l[1],l[0]*S105+l[2]*C105,l[3]]];})),back=[-q[0],0,0,q[3]],a=[0,0,0,1],times=(g,b)=>{const x=g.x,y=g.y,z=g.z,w=g.w;g.set(w*b[0]+x*b[3]+y*b[2]-z*b[1],w*b[1]-x*b[2]+y*b[3]+z*b[0],w*b[2]+x*b[1]-y*b[0]+z*b[3],w*b[3]-x*b[0]-y*b[1]-z*b[2]);};
 function lean(L,who){let e=Math.max(0,Math.min(1,(-1.15-L.lw)/.95));e=e*e*(3-2*e);if(e>=1)return;const l=LEAN[who==='m'?'m':'w'],h=Math.acos(l[3]),n=Math.sin(h),k=Math.sin(h*(1-e))/n,g=L.g.quaternion;a[0]=l[0]*k;a[1]=l[1]*k;a[2]=l[2]*k;a[3]=Math.cos(h*(1-e));times(g,back);times(g,a);times(g,q);}
 return{UM,q,of,T,hi,cel,lean};
})();
SETS.br_fold=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const set=K.newSet('br_fold');if(late())yield;const L=TRIP.level(set,SETS.br_fold.world);if(late())yield;const FILE=SETS.br_fold.file();if(late())yield;const M=MODELS.meta(FILE);if(late())yield;const P=M.plates;if(late())yield;const R0=M.r0;if(late())yield;
 FX.of(set).gain(1,1,.32,1).fog(9,.05);if(late())yield;
 const tex=n=>{const t=MODELS.tex(FILE,n);t.anisotropy=8;return t;};if(late())yield;const C=P.map(p=>tex('c'+p.k));if(late())yield;const H=P.map(p=>tex('n'+p.k));if(late())yield;const G=P.map(p=>{const a=MODELS.arr(FILE,'h'+p.k),t=new THREE.DataTexture(a.subarray(0,65536),256,256,THREE.RedFormat,THREE.HalfFloatType);let o=0;for(let n=256;n;n>>=1){t.mipmaps.push({data:a.subarray(o,o+n*n),width:n,height:n});o+=n*n;}t.generateMipmaps=false;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;if(set.own)set.own(t);return t;});if(late())yield;const v4=(a=0,b=0,c=0,d=0)=>({value:new THREE.Vector4(a,b,c,d)});if(late())yield;
 const U={uFr:{value:new THREE.Matrix3()},uAt:v4(),uCut:v4(),uLd:v4(),uEye:v4(),uTint:{value:new THREE.Vector3(1,1,1)},uMk:{value:tex('mask')},uNet:{value:1},uTab:{value:(yield*(function*(){const t=new THREE.DataTexture(MODELS.arr(FILE,'tab'),512,1,THREE.RedFormat,THREE.HalfFloatType);if(late())yield;t.wrapS=THREE.RepeatWrapping;if(late())yield;t.minFilter=t.magFilter=THREE.LinearFilter;if(late())yield;t.needsUpdate=true;if(late())yield;if(set.own)set.own(t);if(late())yield;return t;})())}};if(late())yield;yield*inTurn(P,function*(p,i){U['uC'+i]={value:C[i]};U['uH'+i]={value:H[i]};U['uZ'+i]={value:G[i]};U['uP'+i]=v4(p.u,p.v,1/p.w,0);});
 const each=(f,s=', ')=>P.map((p,i)=>f(i)).join(s);if(late())yield;const O=M.open;if(late())yield;
 const head=`uniform highp mat3 uFr; uniform highp vec4 uAt, uCut, uLd, uEye, ${each(i=>'uP'+i)}; uniform highp sampler2D ${each(i=>`uH${i}, uZ${i}`)}, uMk, uTab; uniform highp float uNet; varying highp vec2 vG; varying highp float vR, vY;
vec2 plq(vec2 g, vec4 q) { return vec2(0.5 + (g.x - q.x) * q.z, 0.5 + (g.y - q.y) * q.z); }
float plin(vec2 q) { vec2 u = q - 0.5, w = u * u; return smoothstep(1.0, 0.86, 2.0 * sqrt(sqrt(dot(w, w)))); }
float bend_(highp sampler2D t, vec2 q, float l) { float s = 256.0 * exp2(-l); vec2 p = q * s - 0.5, i = floor(p), f = p - i, e = 1.0 - f, w0 = e * e * e / 6.0, w1 = (4.0 + f * f * (3.0 * f - 6.0)) / 6.0, w3 = f * f * f / 6.0, g1 = 1.0 - w0 - w1, a = (i - 0.5 + w1 / (w0 + w1)) / s, b = (i + 1.5 + w3 / g1) / s; return mix(mix(textureLod(t, a, l).r, textureLod(t, vec2(b.x, a.y), l).r, g1.x), mix(textureLod(t, vec2(a.x, b.y), l).r, textureLod(t, b, l).r, g1.x), g1.y); }
float surf_(vec2 g) { vec2 q = plq(g, uP0); float h = bend_(uZ0, q, uLd.x); ${P.slice(1).map((p,j)=>`q = plq(g, uP${j+1}); { float w = plin(q); if (w > 0.0) h = mix(h, bend_(uZ${j+1}, q, uLd.${'yzw'[j]}), w); }`).join(' ')} return h; }
vec3 lift_(vec2 g, float h) { float a = max(length(g), 1e-5), th = a * ${(1/R0).toFixed(8)}, sA = sin(th), sB = sin(th * 0.5); return vec3(g.x / a * sA * (${R0.toFixed(3)} + h), h * cos(th) - ${(2*R0).toFixed(3)} * sB * sB, g.y / a * sA * (${R0.toFixed(3)} + h)); }
float rim_(vec2 g) { vec2 e = g - vec2(${O.cx.toFixed(3)}, ${O.cz.toFixed(3)}); return length(e) - texture2D(uTab, vec2(atan(e.y, e.x) * 0.15915494 + 0.5, 0.5)).r; }`;if(late())yield;
 const fhead=`uniform highp sampler2D ${each(i=>`uC${i}`)}; uniform vec3 uTint;
vec3 pia_(vec2 g, out vec3 b) { vec2 q = plq(g, uP0); vec3 c = texture2D(uC0, q).rgb; b = texture2D(uH0, q).rgb; ${P.slice(1).map((p,j)=>`q = plq(g, uP${j+1}); { float w = plin(q); if (w > 0.002) { c = mix(c, texture2D(uC${j+1}, q).rgb, w); b = mix(b, texture2D(uH${j+1}, q).rgb, w); } }`).join(' ')} return c * c * mix(uTint, vec3(1.0), smoothstep(34.0, 60.0, length(g))); }
vec3 wet_(vec3 W, vec3 V, float k, float open) { vec3 r = 2.0 * dot(W, V) * W - V; float e = 1.0 - max(dot(W, V), 0.0), a1 = dot(r, vec3(-0.300, 0.620, 0.725)) - 1.0, a2 = dot(r, vec3(0.560, 0.300, 0.772)) - 1.0; return vec3(1.0, 0.96, 0.92) * (0.80 * exp2(460.0 * a1) + 0.045 * exp2(40.0 * a1) + 0.32 * exp2(300.0 * a2)) * (0.75 + 2.0 * e * e * e) * k * smoothstep(0.15, 0.65, open); }`;if(late())yield;
 const skin=(g,own='0.0',n0='vec3(0.0)')=>`{ vec3 b_, a_ = texture2D(uMk, vec2(0.5) + ${g} * ${(1/M.maskW).toFixed(7)}).rgb; m.col = pia_(${g}, b_); vec2 t_ = b_.xy * 2.0 - 1.0, u_ = textureLod(uH0, plq(${g}, uP0), 2.5).rg * 2.0 - 1.0; vec3 N_ = normalize(uFr * vec3(t_.x, sqrt(max(1.0 - dot(t_, t_), 0.02)), t_.y)), S_ = normalize(uFr * vec3(u_.x, sqrt(max(1.0 - dot(u_, u_), 0.02)), u_.y)); float o_ = ${own};
if (o_ > 0.0) { N_ = normalize(mix(N_, ${n0}, o_)); S_ = normalize(mix(S_, ${n0}, o_)); } float f_ = max(dot(S_, V), 0.0); m.n = N_; m.rough = 0.45; m.open = max(a_.r, 0.14 + 0.16 * f_); m.sun = max(a_.g, 0.14 * f_ * f_); m.thin = a_.b * 0.7; m.col *= mix(vec3(1.0, 0.80, 0.78), vec3(1.0), smoothstep(0.1, 0.7, m.open)); m.emi += m.col * vec3(0.055, 0.040, 0.038) + wet_(normalize(mix(S_, N_, 0.8)), V, 1.0, m.open); }`;if(late())yield;
 const move=`vG = uAt.xy + vec2(p.x, p.z) * (uAt.z * uNet); vG.y *= step(0.0, p.y); p = lift_(vG, surf_(vG)); vR = length(p); vY = p.y - (uCut.x * ${O.y.toFixed(3)} + ${O.z.toFixed(3)} * p.z); p *= 1000.0; n = vec3(0.0, 1.0, 0.0);`;if(late())yield;
 const body=`if (vR > uCut.z || dot(vG, vG) > 8100.0 || vG.y > 0.0 && uCut.x > 0.02 && vY > 0.0 && rim_(vG / uCut.x) < 0.0) discard;
${skin('vG')}`;if(late())yield;
 const V=BR.hi?[300,180]:[164,100];if(late())yield;const WX=11;if(late())yield;const WZ=sg=>(sg<0?13:9.5);if(late())yield;const bow=(u,w,b=.24)=>w*(b*u+(1-b)*u*u*u);if(late())yield;const netOf=inSlices(function*(sg){
 const[nx,nz]=V;if(late())yield;const pos=new Float32Array((nx+1)*(nz+1)*3);if(late())yield;const nor=new Float32Array(pos.length);if(late())yield;const ix=new Uint32Array(nx*nz*6);if(late())yield;for(let j=0,i=0;j<=nz;j++){if(late())yield;for(let k=0;k<=nx;k++,i+=3){if(late8())yield;pos[i]=bow(k/nx*2-1,WX);pos[i+1]=1;pos[i+2]=sg*bow(j/nz,WZ(sg),.12);nor[i+1]=1;}}if(late())yield;
 for(let j=0,i=0;j<nz;j++){if(late())yield;for(let k=0;k<nx;k++){if(late8())yield;const a=j*(nx+1)+k,b=a+1,d=a+nx+1,e=d+1;const t=sg>0?[a,d,b,b,d,e]:[a,b,d,b,e,d];for(const v of t){if(late8())yield;ix[i++]=v;}}}if(late())yield;
 const geo=new THREE.BufferGeometry();if(late())yield;geo.setAttribute('position',new THREE.BufferAttribute(pos,3));if(late())yield;geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(late())yield;geo.setIndex(new THREE.BufferAttribute(ix,1));if(late())yield;
 const m=new THREE.Mesh(geo,(late()?(yield):0,FX.solid(set,{col:'#ffffff',rough:.45,wrap:.30,thin:.7,near:1,uniforms:U,head,fhead,move,body})));if(late())yield;m.frustumCulled=false;if(late())yield;m.name=sg<0?'folds behind':'folds before';if(late())yield;L.g.add(m);if(late())yield;return m;
 });if(late())yield;
 const nets=[(yield*netOf.bits(-1)),(yield*netOf.bits(1))];if(late())yield;
 const notch=(yield*(function*(){
 const pos=[];if(late())yield;const nor=[];if(late())yield;const aW=[];if(late())yield;const aV=[];if(late())yield;const ix=[];if(late())yield;const LIP=[[1.7,-.06],[1.25,.02],[.92,.12],[.66,.26],[.42,.36],[.18,.37],[.0,.26],[-.09,.11],[-.08,-.03],[-.01,-.16]];if(late())yield;const put=(p,n,w,v)=>{pos.push(...p);nor.push(...n);aW.push(...w);aV.push(...v);};if(late())yield;const net=(o,n,m,flip)=>{for(let i=1;i<n;i++)for(let j=1;j<m;j++){const a=o+(i-1)*m+j-1,b=a+m;flip?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,a+1,b,b+1);}};if(late())yield;
 const lipN=LIP.map((p,i)=>{const a=LIP[Math.max(0,i-1)],b=LIP[Math.min(LIP.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return[y/l,-x/l];});if(late())yield;const amp=s=>.78+.26*Math.sin(s*1.9+1.1*Math.sin(s*.7))+.16*Math.sin(s*4.3+2);if(late())yield;const X0=-10.9;if(late())yield;const X1=10.6;if(late())yield;const nl=BR.hi?221:151;if(late())yield;
 yield*(function*(){for(let i=0;i<nl;i++){if(late())yield;const x=X0+i/(nl-1)*(X1-X0);yield*inTurn(LIP,function*(p,j){put([x,0,lipN[j][0]],[lipN[j][1],amp(60+x),0],[0,p[1],p[0],0],[0,0,0,0])});}})();if(late())yield;net(0,nl,LIP.length,false);if(late())yield;
 const B=MODELS.arr(FILE,'bank');if(late())yield;const T=MODELS.arr(FILE,'top');if(late())yield;const{n,m,tt}=O;if(late())yield;let o=pos.length/3;if(late())yield;yield*(function*(){for(let i=0;i<n;i++){if(late())yield;for(let j=0;j<m;j++){if(late8())yield;const k=6*(i*m+j);put([B[k],B[k+1],B[k+2]],[B[k+3],B[k+4],B[k+5]],[(i+.5)/n,tt[j],0,tt[j]],[T[3*i],T[3*i+1],T[3*i+2],1]);}}})();if(late())yield;net(o,n,m,false);if(late())yield;
 const FW=BR.hi?110:80;if(late())yield;const FD=BR.hi?80:56;if(late())yield;const[fx,fz,fw,fd]=O.fl;if(late())yield;o=pos.length/3;if(late())yield;yield*(function*(){for(let i=0;i<=FW;i++){if(late())yield;for(let j=0;j<=FD;j++){if(late8())yield;const x=fx+i/FW*fw,z=Math.max(0,fz+j/FD*fd),y=O.y+O.z*z,q=R0+y,a=Math.hypot(x,z),th=Math.atan2(a,q),k=a>1e-6?th*R0/a:R0/q;put([x,y,z],[0,1,0],[i/FW,(z-fz)/fd,0,0],[x*k,z*k,0,2]);}}})();if(late())yield;net(o,FW+1,FD+1,true);if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;const at=(n,a,k)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));if(late())yield;at('position',pos,3);if(late())yield;at('normal',nor,3);if(late())yield;at('aW',aW,4);if(late())yield;at('aV',aV,4);if(late())yield;g.setIndex(ix);if(late())yield;
 const m_=new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{col:'#ffffff',rough:.45,wrap:.3,thin:.7,near:1,side:THREE.DoubleSide,uniforms:Object.assign({uFl:{value:tex('floor')},uFn:{value:tex('floorn')},uBk:{value:tex('bank')}},U),head:'#ifdef attribute\nattribute vec4 aW, aV;\n#endif\nvarying highp vec4 vW; varying highp vec3 vAt; varying highp float vF;\n'+head,fhead:'uniform sampler2D uFl, uFn, uBk;\n'+fhead,
 move:`vF = -1.0; vY = 0.0; if (aV.w < 0.5) { vec2 g0_ = p.xy * uCut.x, dr_ = vec2(0.0, -1.0); float li_ = uCut.y * n.y * smoothstep(0.0, 1.6, min(p.x + 10.9, 10.6 - p.x)), no_ = p.z, nh_ = n.x; vG = g0_ + dr_ * aW.z * li_; p = lift_(vG, surf_(vG) + aW.y * li_); n = normalize(vec3(0.0, nh_, -no_)); vW = vec4(0.0, aW.y, smoothstep(1.15, 0.60, aW.z), 0.0); }
else { vG = aV.xy * uCut.x; float top_ = lift_(vG, surf_(vG)).y; p *= uCut.x; if (aV.w < 1.5) p.y += (1.0 - aW.w) * (top_ - uCut.x * aV.z); else vF = p.y - top_; vW = vec4(aV.w, aW.xy, 0.0); }
vAt = p; vR = 0.0; p *= 1000.0;`,
 body:`{ vec3 N = normalize(vN); if (dot(N, V) < 0.0) N = -N; if (uCut.x < 0.03 || vF > 0.02) discard;
if (vW.x < 0.5) { ${skin('vG','vW.z','N')} m.col = mix(m.col * mix(vec3(1.0), vec3(1.02, 0.90, 0.88), vW.z), vec3(0.30, 0.075, 0.06), smoothstep(0.10, -0.12, vW.y) * vW.z * 0.75); { float o = mix(0.55, 1.0, smoothstep(-0.1, 0.2, vW.y)); o = mix(1.0, o, vW.z); m.open *= o; m.sun *= o; } }
else { bool f_ = vW.x > 1.5; vec3 c = f_ ? texture2D(uFl, vW.yz).rgb : texture2D(uBk, vW.yz).rgb; if (!f_) { vec3 b_, s_ = sqrt(pia_(vG, b_)); c = mix(s_ * 0.92, c, smoothstep(0.02, 0.42, vW.z)) * mix(1.0, 0.72, smoothstep(0.0, 0.8, vW.z)); } if (f_) { vec3 t = texture2D(uFn, vW.yz).rgb * 2.0 - 1.0; N = normalize(uFr * vec3(t.x, t.z, -t.y)); } else { float l = dot(c, vec3(0.4)); vec3 T = normalize(cross(N, vec3(0.31, 0.2, 0.93))); N = normalize(N + T * dFdx(l) * 0.6 + cross(N, T) * dFdy(l) * 0.6); }
vec3 o = (vAt - uEye.xyz) * uEye.w; c *= mix(1.0, 0.62, smoothstep(1.4, 6.5, length(o))) * mix(0.70, 1.0, smoothstep(0.0, 1.8 * uCut.x, f_ ? vAt.z : 9.0)); float g_ = dot(c, vec3(0.45)); m.col = vec3(0.0); m.n = N; m.open = g_; m.sun = g_; m.emi = c * c * 1.12 + wet_(N, V, 0.42, 0.35 + g_); } }`})));if(late())yield;
 m_.frustumCulled=false;if(late())yield;m_.name='the opening';if(late())yield;m_.renderOrder=1;if(late())yield;L.g.add(m_);if(late())yield;return m_;
 })());if(late())yield;
 const uBack={value:new THREE.Vector2(1,0)};if(late())yield;const sky=new THREE.Mesh(new THREE.SphereGeometry(40,28,18),(late()?(yield):0,FX.solid(set,{col:'#000000',rough:1,side:THREE.BackSide,uniforms:{uHall:{value:tex('hall')},uBack,uFogK:{value:new THREE.Vector4(1e6,0,0,0)}},head:'varying highp vec3 vD;',fhead:'uniform sampler2D uHall; uniform vec2 uBack;',move:'vD = p;',
 body:`{ vec3 d = normalize(vD), c = textureLod(uHall, vec2(atan(d.x, -d.z) * 0.15915494 + 0.5, 0.5 - asin(clamp(d.y, -1.0, 1.0)) * 0.31830989), 3.2 * uBack.y).rgb; c *= c; c = mix(c, dot(c, vec3(0.3, 0.55, 0.15)) * vec3(1.16, 0.93, 0.80), uBack.y); m.col = vec3(0.0); m.open = 0.0; m.sun = 0.0; m.n = -d; m.emi = c * uBack.x + vec3(0.010, 0.0065, 0.0055) * uBack.y; }`})));if(late())yield;sky.frustumCulled=false;if(late())yield;sky.renderOrder=49;if(late())yield;sky.name='the hall behind';if(late())yield;set.group.add(sky);if(late())yield;
 const f=[0,0,0];if(late())yield;const e=[0,0,0];if(late())yield;const m4=new THREE.Matrix4();if(late())yield;
 return Object.assign(set,{
 mood:{top:'#2a1b19',low:'#0e0908',pool:'#65443a',size:1.0},params:{brain_who:0},
 update(S){
 if(!L.put(S))return;if(L.lw<-1.12)FX.hide(false);
 BR.lean(L,S.brain_who>.5?'m':'w');L.focus(e);wayPath.back(BR.q,e,f);const lw=L.lw,k=L.k,mm=1/k/1000,open=TRIP.own.n-(SETS.br_block.at||-99)<9?smooth(-1.12,-1.5,lw):0;
 VIEW.foldsAt=VIEW.ticks||0;
 {const q=TRIP.last.q,w=smooth(-1.2,-1.9,lw);sky.quaternion.set(q[0],q[1],q[2],q[3]);uBack.value.set(1-.52*smooth(-1.1,-1.55,lw)-.34*smooth(-1.6,-2.25,lw)-.11*smooth(-2.25,-2.8,lw),.75*w);sky.visible=!VIEW.ar;sky.scale.setScalar(GL.camera.far*.0225);}
 U.uAt.value.set(f[0]/1000,0,mm,0);U.uCut.value.set(open,Math.min(1,.12*Math.pow(mm,1.2))*smooth(0,.3,open),1.045*(lw<-1.4?66:VIEW.brim||0),0);U.uNet.value=Math.min(1,85/(11*mm));{const n=nets[0].geometry,k=lw<-3.2?Math.round(V[1]*.3):V[1];n.setDrawRange(0,k*V[0]*6);}
 {const w=smooth(-1.25,-1.8,lw);U.uTint.value.set(1-.06*w,1-.17*w,1-.23*w);}
 U.uEye.value.set(f[0]/1000,f[1]/1000,f[2]/1000,1/mm);{const l=i=>Math.max(0,Math.log2(.03*mm*256/P[i].w));U.uLd.value.set(l(0),l(1),l(2),l(3));}U.uFr.value.setFromMatrix4(m4.makeRotationFromQuaternion(L.g.quaternion));notch.visible=open>.02;nets[1].visible=lw>-3.35;
 },
 });
});
SETS.br_fold.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-.92,-1.05,-4.05,-4.2]};
SETS.br_fold.file=()=>(BR.hi?'br_fold':'br_fold_s');
SETS.br_fold.prep=ms=>MODELS.prep(SETS.br_fold.file(),ms);
SETS.br_block=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const set=K.newSet('br_block');if(late())yield;const L=TRIP.level(set,SETS.br_block.world);if(late())yield;const F=BR.hi?'br_wall':'br_wall_s';if(late())yield;const M=MODELS.meta(F);if(late())yield;const P=M.plates;if(late())yield;const N=P.length;if(late())yield;const D=Math.PI/180;if(late())yield;const s=Math.sin(M.pitch*D);if(late())yield;const c=Math.cos(M.pitch*D);if(late())yield;
 FX.of(set).gain(1,1,.9);if(late())yield;
 const tex=(k,n)=>{const t=MODELS.tex(F,k+P[n].k);t.anisotropy=8;return t;};if(late())yield;const C=P.map((p,i)=>tex('c',i));if(late())yield;const H=P.map((p,i)=>tex('n',i));if(late())yield;const Q=P.map(p=>{const t=new THREE.DataTexture(MODELS.arr(F,'f'+p.k),p.far[0],p.far[1],THREE.RedFormat,THREE.UnsignedByteType);t.unpackAlignment=1;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;if(set.own)set.own(t);return t;});if(late())yield;
 const Z=P.map((p,i)=>(p.front===1?tex('h',i):null));if(late())yield;const v4=(a=0,b=0,c=0,d=0)=>({value:new THREE.Vector4(a,b,c,d)});if(late())yield;const SL=['a','b','m','l'];if(late())yield;const U={uMix:{value:0},uRim:{value:new THREE.Vector2()},uFill:{value:new THREE.Vector2()},uAir:{value:.25},uPool_:{value:new THREE.Vector3(1.4,6.5,.70)},uBr:{value:new THREE.Matrix3()},uLd:v4(),uHush:{value:1},uOut:{value:1},uNot:v4()};if(late())yield;yield*inTurn(P,function*(p,i){U['xC'+i]={value:C[i]};U['xH'+i]={value:H[i]};U['xF'+i]={value:Q[i]};if(Z[i])U['xZ'+i]={value:Z[i]};});U.uBowl={value:0};if(late())yield;U.uZa={value:null};if(late())yield;U.uSk={value:new THREE.Vector2()};if(late())yield;U.uZb={value:null};if(late())yield;
 yield*(function*(){for(const q of SL){if(late())yield;Object.assign(U,{['uC'+q]:{value:C[0]},['uH'+q]:{value:H[0]},['uF'+q]:{value:Q[0]},['uA'+q]:v4(),['uR'+q]:v4()});}})();if(late())yield;
 const HEAD=`float fill_(float w, vec3 c) { return smoothstep(0.0, 1.0, 1.8 * w - 0.8 * smoothstep(0.24, 0.52, dot(c, vec3(0.34)))); }
uniform highp sampler2D uCa, uCb, uCm, uCl, uHa, uHb, uHm, uHl, uFa, uFb, uFm, uFl; uniform highp vec4 uAa, uAb, uAm, uAl, uRa, uRb, uRm, uRl, uLd, uNot; uniform highp float uMix, uHush, uOut, uBowl; uniform highp vec2 uRim, uFill, uSk; uniform highp float uAir; uniform highp vec3 uPool_; uniform highp mat3 uBr; varying highp vec3 vG;
vec2 at_(vec4 A, vec2 g) { return A.xy + vec2(g.x, -g.y) * A.zw; }

float torn(vec2 q, float o) { vec2 u = q - 0.5; return smoothstep(1.0, 0.8 - 0.35 * o, 2.0 * length(u) + 0.045 * (1.0 + sin(u.x * 11.0 + 4.0 * u.y + 2.0) * sin(u.y * 9.0 - 3.0 * u.x)) + 0.075 * sin(u.x * 23.0 + 1.3 + 2.0 * sin(u.y * 17.0)) * sin(u.y * 29.0 + 2.0 * sin(u.x * 13.0))); }`;if(late())yield;
 const FILL=`if (uFill.x > 0.5 && wa < 0.998) wa = fill_(wa, textureLod(uCm, um, 1.0).rgb); if (uFill.y > 0.5 && wb > 0.002 && wb < 0.998) wb = fill_(wb, textureLod(uCa, ua, 1.0).rgb);`;if(late())yield;
 const RIM=(c,u,a)=>`{ float r_ = ${a} * smoothstep(0.50, 0.96, 2.0 * length(${u} - 0.5)); ${c} = mix(${c}, ${c} * 0.42 + vec3(0.075, 0.042, 0.038), r_); }`;if(late())yield;
 const LOOK=back=>`if (abs(vG.x + uNot.x) > uNot.y) discard; vec2 ua = at_(uAa, vG.xy), ub = at_(uAb, vG.xy), um = at_(uAm, vG.xy); float wa = max(torn(ua, uFill.x), uLd.x), wb = torn(ub, uFill.y) * uMix; ${FILL}
float nn = 0.5 + 0.22 * sin(vG.x * 21.0 + 2.0 * sin(vG.y * 13.0)) * sin(vG.y * 19.0 + 2.0 * sin(vG.x * 11.0));
${back?'':`if (uSl < 0.5 ? wb > nn + 0.04 || wa < nn : wb <= nn) discard;
{ vec2 u = uSl < 0.5 ? ua : ub; if (max(abs(u.x - 0.5), abs(u.y - 0.5)) > 0.5) discard; if ((uSl < 0.5 ? uSk.x : uSk.y) < 1.5) { float z = uSl < 0.5 ? texture2D(uZa, u).r * uRa.y + uRa.x : texture2D(uZb, u).r * uRb.y + uRb.x; if (abs(vZ - z) > 0.007 / (uSl < 0.5 ? uAa.z : uAb.z) + 1.5 * fwidth(vZ)) discard; } }`}
vec3 c0 = texture2D(uCa, ua).rgb, n0 = texture2D(uHa, ua).rgb; float there = n0.b; ${back?'if (wb <= nn && wa >= nn) c0 = mix(c0, textureLod(uCa, ua, uLd.y).rgb * 0.62, uLd.w * smoothstep(0.62, 0.86, n0.b));':''}
${RIM('c0','ua','uRim.x')} if (wa < 0.998) { vec3 c1 = texture2D(uCm, um).rgb, n1 = texture2D(uHm, um).rgb; { float wm = torn(um, 0.0); if (wm < 0.998) { vec2 ul = at_(uAl, vG.xy); vec3 c2 = texture2D(uCl, ul).rgb, n2 = texture2D(uHl, ul).rgb; if (max(abs(ul.x - 0.5), abs(ul.y - 0.5)) > 0.5) n2.b = 0.0; c1 = mix(c2 * uOut, c1, wm); n1 = mix(n2, n1, wm); } } c0 = mix(c1 * uOut, c0, wa); there = mix(n1.b, there, wa); n0 = mix(n1, n0, wa); } else if (max(abs(ua.x - 0.5), abs(ua.y - 0.5)) > 0.5) there = 0.0;
if (wb > 0.002) { vec3 c1 = texture2D(uCb, ub).rgb, n1 = texture2D(uHb, ub).rgb; ${back?'if (wb > nn && uSk.y < 1.5) c1 = mix(c1, textureLod(uCb, ub, uLd.z).rgb * 0.62, smoothstep(0.62, 0.86, n1.b));':''} ${RIM('c1','ub','uRim.y')} c0 = mix(c0, c1, wb); n0 = mix(n0, n1, wb); there = mix(there, n1.b, wb); }
float flat_ = 1.0; ${back?'':`if ((uSl < 0.5 ? uSk.x : uSk.y) > 1.5) { float e_ = 0.88 * smoothstep(0.58, 0.18, vS); flat_ = 1.0 - e_; if (e_ > 0.0) c0 = mix(c0, (uSl < 0.5 ? textureLod(uCa, ua, uLd.y + 0.5) : textureLod(uCb, ub, uLd.z + 0.5)).rgb * 0.72, e_); }`}
if (there < uAir) discard;
c0 *= mix(1.0, uPool_.z, smoothstep(uPool_.x, uPool_.y, length(vG.xy - vec2(-0.4, 0.3) * smoothstep(0.55, 1.4, uPool_.x))) * (1.0 + uBowl)) * uHush * mix(0.70, 1.0, smoothstep(0.0, 1.0, (vG.y + uNot.z) * uNot.w));
c0 *= 1.0 - (1.0 - uHush) * 1.5 * smoothstep(0.30, 0.72, dot(c0, vec3(0.35, 0.50, 0.15)));
m.emi = c0 * c0; vec2 t = n0.xy * 2.0 - 1.0; float tz = sqrt(max(1.0 - dot(t, t), 0.05)); m.n = normalize(uBr * vec3(t.x, t.y * ${c.toFixed(5)} + tz * ${s.toFixed(5)}, tz * ${c.toFixed(5)} - t.y * ${s.toFixed(5)})); m.sun = clamp(dot(c0, vec3(0.6)), 0.0, 1.0) * flat_; m.open = m.sun;`;if(late())yield;const
 OUT=`{ vec2 q_ = vG.xy - vec2(-0.3, 0.2); float r_ = length(q_), f_ = min(max(r_ - 2.7, 0.0) * uBowl, 1.9); vec3 d_ = vec3(0.0, ${s.toFixed(5)}, ${c.toFixed(5)}); p.xyz = vec3(vG.xy, 0.0); if (f_ > 0.0005) { vec2 o_ = q_ / r_; p.xyz = vec3(vec2(-0.3, 0.2) + o_ * (2.7 + sin(f_) / uBowl), (1.0 - cos(f_)) / uBowl); d_ = normalize(vec3(-o_ * sin(f_) * ${c.toFixed(5)} + vec2(0.0, ${s.toFixed(5)}) * cos(f_), cos(f_) * ${c.toFixed(5)})); } p.xyz += d_ * vG.z; }`;if(late())yield;
 const nx=BR.hi?170:140;if(late())yield;const ny=BR.hi?150:124;if(late())yield;const pos=new Float32Array((nx+1)*(ny+1)*3);if(late())yield;const nor=new Float32Array(pos.length);if(late())yield;const ix=new Uint32Array(nx*ny*6);if(late())yield;const bow=(u,w)=>w*(.30*u+.70*u*u*u);if(late())yield;
 yield*(function*(){for(let j=0,i=0;j<=ny;j++){if(late())yield;for(let k=0;k<=nx;k++,i+=3){if(late8())yield;pos[i]=bow(k/nx*2-1,12);pos[i+1]=bow(1-j/ny*2,12);nor[i+2]=1;}}})();if(late())yield;
 yield*(function*(){for(let j=0,i=0;j<ny;j++){if(late())yield;for(let k=0;k<nx;k++){if(late8())yield;const a=j*(nx+1)+k,b=a+1,d=a+nx+1,e=d+1;ix[i++]=a;ix[i++]=d;ix[i++]=b;ix[i++]=b;ix[i++]=d;ix[i++]=e;}}})();if(late())yield;
 const geo=new THREE.BufferGeometry();if(late())yield;geo.setAttribute('position',new THREE.BufferAttribute(pos,3));if(late())yield;geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(late())yield;geo.setIndex(new THREE.BufferAttribute(ix,1));if(late())yield;
 const wall=new THREE.Mesh(geo,(late()?(yield):0,FX.solid(set,{col:'#000000',rough:.42,near:1,uniforms:U,head:HEAD,
 move:`vG = vec3(p.xy, 0.0); { vec2 ua = at_(uAa, p.xy), ub = at_(uAb, p.xy), um = at_(uAm, p.xy); float wa = max(torn(ua, uFill.x), uLd.x), wb = torn(ub, uFill.y) * uMix; vG.z = mix(mix(mix(uRl.x + uRl.y * textureLod(uFl, at_(uAl, p.xy), 0.0).r, uRm.x + uRm.y * textureLod(uFm, um, 0.0).r, torn(um, 0.0)), uRa.x + uRa.y * textureLod(uFa, ua, 0.0).r, wa), uRb.x + uRb.y * textureLod(uFb, ub, 0.0).r, wb); } ${OUT}`,body:LOOK(true)})));if(late())yield;
 wall.frustumCulled=false;if(late())yield;wall.name='the depths';if(late())yield;wall.userData.pics=[...C,...H,...Q,...Z.filter(Boolean)];if(late())yield;
 wall.renderOrder=1;if(late())yield;L.g.add(wall);if(late())yield;
 const mats=[0,1].map(i=>FX.solid(set,{col:'#000000',rough:.42,near:1,uniforms:Object.assign({uSl:{value:i}},U),head:HEAD+' varying highp float vZ, vS; uniform highp float uSl; uniform highp sampler2D uZa, uZb;',move:`{ vec4 A = uSl < 0.5 ? uAa : uAb, R = uSl < 0.5 ? uRa : uRb; vG = vec3((p.x - A.x) / A.z, -(p.y - A.y) / A.w, R.x + R.y * p.z); vZ = vG.z; vS = n.x;

vec2 ua = at_(uAa, vG.xy); if (uSl < 0.5) { vG.z = mix(uRm.x + uRm.y * textureLod(uFm, at_(uAm, vG.xy), 0.0).r, vG.z, smoothstep(0.25, 1.0, torn(ua, uFill.x))); } else { vec2 ub = at_(uAb, vG.xy); vG.z = mix(uRa.x + uRa.y * textureLod(uFa, ua, 0.0).r, vG.z, smoothstep(0.25, 1.0, torn(ub, uFill.y) * uMix)); } } ${OUT}`,body:LOOK(false)}));if(late())yield;
 const nearOf=inSlices(function*(p){if(!p.front)return null;if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;const d=MODELS.arr(F,'q'+p.k);if(late())yield;const nv=d.length/3;if(late())yield;const q=new Uint16Array(d.length);if(late())yield;const r=MODELS.arr(F,'i'+p.k);if(late())yield;const ix=new Uint32Array(r.length);if(late())yield;for(let c=0;c<3;c++){if(late())yield;for(let v=0,a=0;v<nv;v++){if(late8())yield;q[v*3+c]=a=a+d[c*nv+v]&65535;}}if(late())yield;for(let j=0,top=0;j<r.length;j++){if(late())yield;ix[j]=top-r[j];if(!r[j])top++;}if(late())yield;
 g.setAttribute('position',new THREE.BufferAttribute(q,3,true));if(late())yield;{const s=MODELS.arr(F,'s'+p.k);if(late())yield;const n=new Int8Array(q.length);if(late())yield;for(let v=0;v<nv;v++){if(late())yield;n[3*v]=s[v];n[3*v+2]=127;}if(late())yield;g.setAttribute('normal',new THREE.BufferAttribute(n,3,true));}if(late())yield;
 g.setIndex(new THREE.BufferAttribute(ix,1));if(late())yield;const m=new THREE.Mesh(g,(late()?(yield):0,mats[0]));if(late())yield;m.frustumCulled=false;if(late())yield;m.visible=false;if(late())yield;m.name='before '+p.k;if(late())yield;L.g.add(m);if(late())yield;return m;});if(late())yield;const near=[];if(late())yield;yield*(function*(){for(const p of P){if(late())yield;const m=(yield*nearOf.bits(p));near.push(m);}})();if(late())yield;
 const f=[0,0,0];if(late())yield;const e=[0,0,0];if(late())yield;const m4=new THREE.Matrix4();if(late())yield;const W=2.2*1.6;if(late())yield;let now=-1;if(late())yield;let flat=1;if(late())yield;
 const lay=(q,p,x,y,k)=>{U['uA'+q].value.set(.5+(x-p.x)/p.w,.5-(y-p.y)/p.h,1/(k*p.w),1/(k*p.h));const z=p.w>100?k*flat:k;U['uR'+q].value.set(p.lo*z,(p.hi-p.lo)*z,0,0);};if(late())yield;
 return Object.assign(set,{
 mood:{top:'#2a1b19',low:'#0e0908',pool:'#65443a',size:1.0},params:{brain_who:0},
 update(S){
 if(!L.put(S))return;SETS.br_block.at=TRIP.own.n;flat=1-.91*smooth(-4.3,-4.85,L.lw);BR.lean(L,S.brain_who>.5?'m':'w');L.focus(e);wayPath.back(BR.q,e,f);const k=L.k,y=f[1]+(M.zt-f[2])*(s/c),x=f[0],at=[x,y,M.zt];for(const m of[wall,...near])if(m){m.scale.setScalar(1/k);m.position.set(at[0],at[1],at[2]);}
 const w=W/k;let i=0;while(i<N-2&&w<P[i+1].w*.5)i++;const j=Math.min(i+1,N-1),o=Math.max(i-1,0),a=P[i],b=P[j],u=Math.log(w/b.w)/Math.LN2,mix=N<2?0:b.k==='E'?1-smooth(-.05,.55,u):1-smooth(.9,1.9,u);
 U.uMix.value=mix;U.uFill.value.set(+(a.k==='E'),+(b.k==='E'));{const r=q=>('GHIJ'.includes(q.k)?0:q.k==='F'? .4:1);U.uRim.value.set(i?r(a):0,r(b)*(b.k==='E'?1:smooth(-.45,-1,u)));}
 {const p=smooth(-4.95,-5.25,L.lw)*(1-smooth(-5.6,-5.85,L.lw));U.uPool_.value.set(1.4-.85*p,6.5-3.6*p,.70-.02*p);}
 U.uAir.value=L.lw<-4.3?-1:.25;
 U.uHush.value=1-.27*smooth(-2.9,-3.35,L.lw)*(1-smooth(-4.35,-4.75,L.lw));
 {const o=smooth(-1.12,-1.5,L.lw);U.uNot.value.set((x+900*o)*k,(13000*o+40)*k,(y+6600*o)*k,1/(1800*k));}
 U.uOut.value=1-.5*smooth(0,.6,Math.log(a.w*.5/w)/Math.LN2);
 if(i!==now){now=i;SL.forEach((q,n)=>{const z=[i,j,o,Math.max(o-1,0)][n];U['uC'+q].value=C[z];U['uH'+q].value=H[z];U['uF'+q].value=Q[z];});U.uSk.value.set(P[i].front,P[j].front);U.uZa.value=Z[i]||Z[1];U.uZb.value=Z[j]||Z[1];}
 if(i)wall.geometry.setDrawRange(0,Infinity);else{let j0=0,j1=ny;const hi=(1800-y)*k+.3,lo=(-7600-y)*k-.3;while(j0<ny&&bow(1-(j0+1)/ny*2,12)>hi)j0++;while(j1>j0+1&&bow(1-(j1-1)/ny*2,12)<lo)j1--;wall.geometry.setDrawRange(j0*nx*6,(j1-j0)*nx*6);}
 near.forEach((m,n)=>{if(!m)return;m.visible=n===i?!(mix>.99&&w<b.w*.5):n===j&&j!==i&&mix>.2;if(m.visible)m.material=mats[n===i?0:1];});
 lay('a',a,x,y,k);lay('b',b,x,y,k);lay('m',P[o],x,y,k);lay('l',P[Math.max(o-1,0)],x,y,k);U.uBowl.value=.2*smooth(-3.85,-4.45,L.lw);{const l=p=>Math.max(0,Math.log2(.10*C[0].image.width/(k*p.w)));U.uLd.value.set(i?0:1,l(a),l(b),a.front===1?1:0);}U.uBr.value.setFromMatrix4(m4.makeRotationFromQuaternion(L.g.quaternion));
 },
 });
});
SETS.br_block.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-.95,-1.08,-99,-99]};
SETS.br_block.prep=ms=>MODELS.prep(BR.hi?'br_wall':'br_wall_s',ms);
SETS.br_cell=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('br_cell');if(late())yield;const L=TRIP.level(set,SETS.br_cell.world);if(late())yield;const G=BR.cel('cdk5live','neuron');if(late())yield;const H=G.head;if(late())yield;const A=G.mesh('hero');if(late())yield;const M=MODELS.meta('br_cell');if(late())yield;const far=MODELS.arr('br_cell','far');if(late())yield;
 FX.of(set).gain(1.3,.66,1.05);if(late())yield;
 const put=m=>{m.rotation.y=Math.PI;m.scale.setScalar(A.s/H.unit);m.position.set(M.soma[0]+H.at[0]/H.unit,M.soma[1]-H.at[1]/H.unit,M.soma[2]+H.at[2]/H.unit);return m;};if(late())yield;
 const at=(T,a,n,norm,w=4,o=0)=>new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a,w),n,o,norm);if(late())yield;const pos=at(THREE,A.p,3,true);if(late())yield;const nor=at(THREE,A.nr,3,true);if(late())yield;const mat=new Uint8Array(A.n*4);if(late())yield;
 yield*(function*(){for(let i=0;i<A.n;i++){if(late())yield;const o=A.lit[4*i];mat[4*i]=98;mat[4*i+1]=far[i];mat[4*i+2]=60+o*.76;mat[4*i+3]=40+o*.84;}})();if(late())yield;
 const aMat=new THREE.BufferAttribute(mat,4,true);if(late())yield;const uWave={value:-9};if(late())yield;const uBite={value:0};if(late())yield;
 const look=(o,geo)=>FX.solid(set,Object.assign({geo:geo||undefined,col:'#e4cbab',rough:.44,coat:.35,thin:.40,wrap:.30,grain:{tile:4,scale:geo? .42:.05,bump:.16,col:.10,rough:.2},near:1},o));if(late())yield;
 const lit=(far,geo)=>look({uniforms:{uWave,uBite,uFar:{value:far}},head:'uniform highp float uWave, uFar, uBite; varying highp vec2 vT;',move:geo?`vT = p.xy - vec2(${BR.T[0].toFixed(1)}, ${BR.T[1].toFixed(1)});`:'vT = vec2(99.0);',body:'float bt = length(vT) + 0.05 * uBite * (sin(vT.x * 5.0 + 2.0 * sin(vT.y * 3.0)) + sin(vT.y * 7.0)) - uBite; if (bt < 0.0) discard; m.emi += vec3(0.13, 0.10, 0.075) * smoothstep(0.10, 0.0, bt) * step(0.001, uBite); float w = exp2(-abs((uFar < 0.0 ? m.metal : uFar) - uWave) * 26.0); m.metal = 0.0; m.emi += vec3(1.0, 0.56, 0.16) * (w * 0.55);'},geo);if(late())yield;const skin=lit(-1);if(late())yield;
 const lev=M.levels.map((n,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setAttribute('aMat',aMat);g.setIndex(new THREE.BufferAttribute(MODELS.arr('br_cell','l'+i),1));const m=put(new THREE.Mesh(g,skin));m.frustumCulled=false;m.name='cell'+i;L.g.add(m);return m;});if(late())yield;
 const own=(n,i,far)=>{const geo=MODELS.geo('br_cell',n,i);return new THREE.Mesh(geo,lit(far,geo));};if(late())yield;const body=own('body',0,.01);if(late())yield;const bough=own('bough',0,.12);if(late())yield;const arm=[0,1].map(i=>own('arm',i,.12));if(late())yield;yield*(function*(){for(const m of[body,bough,...arm]){if(late())yield;m.frustumCulled=false;L.g.add(m);}})();if(late())yield;
 return Object.assign(set,{
 mood:SETS.br_block.mood,params:{},
 update(S){
 if(!L.put(S))return;const lw=L.lw,i=lw>-3.15?0:lw>(BR.hi?-3.75:-4.15)?1:2,t=FX.u.uT.value%9/9;
 lev.forEach((m,k)=>{m.visible=k===i&&lw>-5.0;});body.visible=i>0&&lw>-4.9;bough.visible=i===2;arm[0].visible=i===2&&lw<-4.35;arm[1].visible=i===2&&lw>=-4.35;
 {const q=(-4.80-lw)/.36;uBite.value=q<=0?0:1.1*(Math.pow(10,Math.min(q,1.6)*1.05)-1);}uWave.value=1.1-2.2*t;
 },
 });
});
SETS.br_cell.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-2.55,-2.95,-5.0,-5.3]};
SETS.br_cell.prep=ms=>{const G=BR.cel('cdk5live','neuron');if(G.error)throw G.error;return MODELS.prep('br_cell',ms)&&G.ready;};
SETS.br_cell.touch=()=>{const G=BR.cel('cdk5live','neuron'),H=G.head,a=Float32Array.from(G.array('syn')),M=MODELS.meta('br_cell');for(let i=0;i<a.length;i+=3){a[i]=M.soma[0]-(a[i]-H.at[0])/H.unit;a[i+1]=M.soma[1]+(a[i+1]-H.at[1])/H.unit;a[i+2]=M.soma[2]-(a[i+2]-H.at[2])/H.unit;}return a;};
SETS.br_syn=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const set=K.newSet('br_syn');if(late())yield;const L=TRIP.level(set,SETS.br_syn.world);if(late())yield;const r=K.rng(12);if(late())yield;const G=BR.cel('cdk5live','mols');if(late())yield;const hi=BR.hi;if(late())yield;const mid=MODELS.arr('br_syn','mid');if(late())yield;const rec=MODELS.arr('br_syn','rec');if(late())yield;const nm=mid.length/4;if(late())yield;
 FX.of(set).gain(1.05,.8,1);if(late())yield;
 const q0=(0-mid[0])/(mid[4*(nm-1)]-mid[0])*(nm-1);if(late())yield;const i0=Math.floor(q0);if(late())yield;const mg=k=>mid[4*i0+k]*(1-q0+i0)+mid[4*i0+4+k]*(q0-i0);if(late())yield;const lean=mg(3);if(late())yield;const UP=36.1;if(late())yield;const box=new THREE.Group();if(late())yield;box.position.set(mg(1)+Math.sin(lean)*UP,mg(2)+Math.cos(lean)*UP,0);if(late())yield;box.rotation.z=-lean;if(late())yield;L.g.add(box);if(late())yield;
 const uFire={value:new THREE.Vector4(0,0,0,0)};if(late())yield;const vary=(c,k)=>c.map(v=>Math.max(0,Math.min(255,v*(1+(r()-.5)*k))));if(late())yield;const add=(m,name,to=box)=>{m.frustumCulled=false;m.name=name;to.add(m);return m;};if(late())yield;
 const R=18.05;if(late())yield;const NECK=7.5;if(late())yield;const A0=Math.asin(NECK/R);if(late())yield;const ball=(t,o)=>{const a=o?A0+t*(Math.PI-A0):t*Math.PI;return[R*Math.sin(a),-R*Math.cos(a)];};if(late())yield;const patch=(t,o)=>o?[NECK+8.2*t*t,-R*Math.cos(A0)-5.6*Math.min(1,t*1.6)]:[15.2*t,-23.8];if(late())yield;
 const off=(f,t,o,d)=>{const a=f(Math.max(0,t-.01),o),b=f(Math.min(1,t+.01),o),x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1,p=f(t,o);return[p[0]+y/l*d,p[1]-x/l*d,y/l,-x/l];};if(late())yield;
 const net=(nu,nv,f)=>{const n=(nu+1)*(nv+1),p=new Float32Array(3*n),nr=new Float32Array(3*n),w=new Float32Array(4*n),ix=[];for(let j=0,i=0;j<=nv;j++)for(let k=0;k<=nu;k++,i++){const q=f(k/nu,j/nv);p.set(q[0],3*i);nr.set(q[1],3*i);w.set(q[2],4*i);if(j<nv&&k<nu){const a=j*(nu+1)+k;ix.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nr,3));g.setAttribute('aW',new THREE.BufferAttribute(w,4));g.setIndex(ix);return g;};if(late())yield;
 const HEAD='#ifdef attribute\nattribute vec4 aW;\n#endif\nvarying highp vec4 vW; uniform highp vec4 uFire;';if(late())yield;const MOVE='vW = aW; p = mix(p, aW.xyz, uFire.x);';if(late())yield;const SEEN='m.n = normalize(vN); if (dot(m.n, V) < 0.0) m.n = -m.n; ';if(late())yield;
 yield*(function*(){for(const[f,name]of[[ball,'the bag'],[patch,'its door']]){if(late())yield;
 for(const d of[1.75,-1.75]){if(late8())yield;add(new THREE.Mesh(net(30,20,(a,b)=>{const w=Math.PI*(1+a),s=off(f,b,0,d),o=off(f,b,1,d),c=Math.cos(w),z=Math.sin(w),k=Math.sign(d);return[[s[0]*c,s[1],s[0]*z-.3],[s[2]*c*k,s[3]*k,s[2]*z*k],[o[0]*c,o[1],o[0]*z-.3,0]];}),(late()?(yield):0,FX.solid(set,{col:'#8c94ad',rough:.6,wrap:.3,near:1,side:THREE.DoubleSide,uniforms:{uFire},head:HEAD,move:MOVE,body:SEEN+'m.open = 0.6; m.sun = 0.7;'}))),name);}
 for(const k of[-1,1]){if(late8())yield;add(new THREE.Mesh(net(6,60,(a,b)=>{const d=(a*2-1)*1.9,s=off(f,b,0,d),o=off(f,b,1,d);return[[s[0]*k,s[1],-.9],[0,0,1],[o[0]*k,o[1],-.9,b*60+a*.3]];}),(late()?(yield):0,FX.solid(set,{col:'#8a90ab',rough:.7,near:1,side:THREE.DoubleSide,uniforms:{uFire},head:HEAD,move:MOVE,body:SEEN+'m.col *= 0.45 + 0.65 * smoothstep(-0.6, 0.7, sin(vW.w * 9.4)); m.open = 0.7; m.sun = 0.75;'}))),name+', cut');}
 }})();if(late())yield;
 const H=[];if(late())yield;const head=(f,t,d,w,c)=>{const s=off(f,t,0,d),o=off(f,t,1,d),x=Math.cos(w),z=Math.sin(w),j=()=>(r()-.5)*.22;H.push([s[0]*x+j(),s[1]+j(),s[0]*z+j(),o[0]*x+j(),o[1]+j(),o[0]*z+j(),c]);};if(late())yield;
 yield*(function*(){for(const d of[2.15,-2.15]){if(late())yield;
 const Q=R+d,n=Math.floor(4*Math.PI*Q*Q/.84);for(let i=0;i<n;i++){if(late8())yield;const w=i*2.39996%(2*Math.PI);if(w>Math.PI-.02&&w<2*Math.PI+.02)head(ball,Math.acos(1-2*(i+.5)/n)/Math.PI,d,w,d>0?[221,229,247]:[198,206,226]);}
 const m=Math.floor(Math.PI*15.2*15.2/.84);for(let i=0;i<m;i++){if(late8())yield;const w=i*2.39996%(2*Math.PI);if(w>Math.PI)head(patch,Math.sqrt((i+.5)/m),d,w,[205,215,239]);}
 }})();if(late())yield;
 const e=FX.beads(set,H.length,{rough:.42,coat:.22,wrap:.3,thin:.25,near:1,uniforms:{uFire},head:'#ifdef attribute\nattribute vec3 aTo;\n#endif\nuniform highp vec4 uFire;',move:'P = mix(P, aTo, uFire.x);'});if(late())yield;const to=new THREE.InstancedBufferAttribute(new Float32Array(3*H.length),3);if(late())yield;e.geometry.setAttribute('aTo',to);if(late())yield;
 yield*inTurn(H,function*(h,i){e.at.iPos.set([h[0],h[1],h[2],.56],4*i);to.array.set([h[3],h[4],h[5]],3*i);e.at.iCol.set([...vary(h[6],.2),0],4*i);e.at.iAux.set([255,0,0,0],4*i);});add(e,'heads');if(late())yield;
 const from=n=>{const m=G.mesh(n),g=new THREE.BufferGeometry(),p=new Float32Array(3*m.n),q=new Float32Array(3*m.n),a=new Uint8Array(4*m.n);for(let i=0;i<m.n;i++){for(let c=0;c<3;c++){p[3*i+c]=(m.p[4*i+c]/32767*m.s+m.c[c])*(c===0?1:-1);q[3*i+c]=m.nr[4*i+c]/127*(c===0?1:-1);}a[4*i]=100;a[4*i+1]=0;a[4*i+2]=50+m.lit[4*i]*.8;a[4*i+3]=60+m.lit[4*i]*.76;}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('aMat',new THREE.BufferAttribute(a,4,true));g.setIndex(new THREE.BufferAttribute(m.ix,1));return g;};if(late())yield;const REC=[];if(late())yield;yield*(function*(){for(let i=0;i<rec.length;i+=8){if(late())yield;REC.push(Array.from(rec.slice(i,i+8)));}})();if(late())yield;
 yield*(function*(){for(const[k,n,tone]of[[0,'ampa','#f0b096'],[1,'nmda','#d6869c']]){if(late())yield;const l=REC.filter(q=>q[3]===k);if(!l.length)continue;const g=FX.inst(from(n),l.length);yield*inTurn(l,function*(q,i){g.attributes.iPos.array.set([q[0],q[1],q[2],1],4*i);g.attributes.iQuat.array.set(q.slice(4),4*i);g.attributes.iTint.array.set([...vary([246,246,246],.08),255],4*i);});
 add(new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{geo:g,col:tone,rough:.5,coat:.2,thin:.3,wrap:.3,near:1,uniforms:{uFire},head:'uniform highp vec4 uFire; varying highp float vUp;',move:'vUp = p.y; p.xz *= 1.0 + 0.06 * uFire.z * smoothstep(-2.0, 6.0, p.y);',body:'m.emi += vec3(1.0, 0.62, 0.22) * (uFire.z * 0.26 * smoothstep(0.0, 12.0, vUp));'}))),n,L.g);}})();if(late())yield;
 const N=hi?520:380;if(late())yield;const near=REC.map(q=>{const x=q[0]-mg(1),y=q[1]-mg(2);return[x*Math.cos(lean)-y*Math.sin(lean),q[2]];});if(late())yield;const gl=FX.beads(set,N,{rough:.4,glow:.9,near:1,minPx:1.1,uniforms:{uFire},head:'#ifdef attribute\nattribute vec4 aGo;\n#endif\nuniform highp vec4 uFire;',move:`float a = iAux.x * 6.2832, b = iAux.y * 6.2832, T = uFire.y, go = clamp(T * 2.6 - iAux.z * 1.5, 0.0, 1.0), out1 = clamp(T * 1.5 - iAux.z * 0.6 - 0.25, 0.0, 1.0); vec3 jig = vec3(sin(uT * 2.1 + a * 3.0), sin(uT * 1.7 + b * 2.0), sin(uT * 2.6 + a + b)) * 0.45, bag = P, pore = vec3(bag.x * 0.18, -21.0, bag.z * 0.18), gap = aGo.xyz; vec3 q = go < 0.5 ? mix(bag, pore, smoothstep(0.0, 1.0, go * 2.0)) : mix(pore, vec3(gap.x, gap.y, gap.z), smoothstep(0.0, 1.0, go * 2.0 - 1.0)); vec3 w = vec3(cos(a) * 1.0, 0.0, -abs(sin(a))) * (90.0 * out1 * out1 * (1.0 - aGo.w)); P = q + w + jig; shade = 1.0; float gone = mix(smoothstep(0.75, 0.25, out1), 1.0, aGo.w * smoothstep(1.0, 0.8, uFire.w)); on = gone * smoothstep(0.0, 0.2, 1.0 - uFire.w) > 0.02 ? 1.0 : 0.0; r *= clamp(gone * (1.0 - uFire.w), 0.0, 1.0);`});if(late())yield;
 const aGo=new THREE.InstancedBufferAttribute(new Float32Array(4*N),4);if(late())yield;gl.geometry.setAttribute('aGo',aGo);if(late())yield;yield*(function*(){for(let i=0;i<N;i++){if(late())yield;const u=K.unit(r),q=14.2*Math.cbrt(r());gl.at.iPos.set([u[0]*q,u[1]*q,-Math.abs(u[2]*q)-.4,.74],4*i);gl.at.iCol.set([...vary([243,176,76],.24),60],4*i);gl.at.iAux.set([r()*255,r()*255,r()*255,255],4*i);const t=near[i%near.length],on=i<N*.25?1:0;aGo.array.set(on?[t[0]+(r()-.5)*7,1.5+2*r()-UP,t[1]+(r()-.5)*7,1]:[(r()-.5)*60,(r()-.5)*13-UP,-4-40*r(),0],4*i);}})();if(late())yield;add(gl,'messenger');if(late())yield;
 return Object.assign(set,{
 mood:SETS.br_block.mood,params:{},
 update(S){
 L.put(S);if(!L.on)return;const t=FX.u.uT.value%11;
 uFire.value.set(smooth(3.0,3.25,t)*(1-smooth(8.6,9.6,t)),smooth(3.1,7.4,t)*(t<10.4?1:0),smooth(3.7,4.4,t)*(1-smooth(6.0,8.2,t)),smooth(9.0,10.2,t)*(1-smooth(10.4,11,t)));
 },
 });
});
SETS.br_syn.world={unit:1e-9,at:BR.of(...BR.T),q:BR.q,lw:[-5.45,-5.6,-99,-99]};
SETS.br_syn.prep=ms=>{const G=BR.cel('cdk5live','mols');if(G.error)throw G.error;return MODELS.prep('br_syn',ms)&&G.ready;};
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
 const th=NETKIT.silk(set,total,U,{sub:2,mid:true,base:.5,sheen:.9,lit:.7,uniforms:more,head:HEAD,move:'{ float ch = uNet.w * iSee, w9 = uSee.x * (1.0 + 1.6 * ch); wa *= w9; wb *= w9; light = min(1.0, light + 0.5 * ch); }',last:'D = P + V * ((26.0 + iMid.x * 14.0) * sc);'});let at=0;
 let done=0;for(const Q of ways){
 if(++done%60===0)yield true;const N=hairs(Q),pts=Q.map(k=>P[k]);
 for(let n=0;n<3;n++)for(let j=1,l=pts[0];j<pts.length-1;j++){const p=pts[j];pts[j]=[0,1,2].map(c=>.5*p[c]+.25*(l[c]+pts[j+1][c]));l=p;}
 for(let h=0;h<N;h++){
 const a0=2*Math.PI*(h/N+.1*rnd()),off=Q.map((k,j)=>{const r=N<2?0:rad(k)*.62*(.75+.30*Math.sin(2.4*h+dn[k]/21)),a=a0+dn[k]/34,T=[0,1,2].map(c=>pts[Math.min(j+1,pts.length-1)][c]-pts[Math.max(0,j-1)][c]),l=Math.hypot(...T)||1,t=T.map(v=>v/l),u=[t[1],-t[0],0],ul=Math.hypot(...u)||1,x=u.map(v=>v/ul),y=[t[1]*x[2]-t[2]*x[1],t[2]*x[0]-t[0]*x[2],t[0]*x[1]-t[1]*x[0]];return x.map((v,c)=>r*(Math.cos(a)*v+Math.sin(a)*y[c]));}),a=at;
 at=NETKIT.lay(th,at,{pts,off,w:1,col:WARM[Math.floor(rnd()*4)],light:.35+.35*rnd(),when:Math.min(.6,when(dn[Q[0]])),seed:rnd(),mid:[0,0,0,0]});
 for(let j=0;j<Q.length-1;j++){const w=k=>rad(k)/Math.sqrt(N)*.62;th.at.iA[4*(a+j)+3]=w(Q[Math.max(1,j)])*(j?1:.2);th.at.iB[4*(a+j)+3]=w(Q[j+1]);th.at.iMid[4*(a+j)]=Math.min(255,255*(1.5+2.6*rad(Q[j+1]))/14);end[a+j]=Q[j+1];}
 }
 }
 yield true;
 for(let i=0;i<n;i++){const a=at;at=NETKIT.lay(th,at,{pts:[P[from[i]],V(i)],w:.20,col:'#ffdca6',light:.4,when:Math.min(.6,when(far[i])),seed:.3,mid:[255*2/14,0,0,0]});end[a]=-1-i;}
 const pe=NETKIT.pearls(set,n,U,{uniforms:more,head:HEAD,key:1,shine:.6,lit:.8,move:'r *= uSee.y * (1.0 + 1.2 * iAux.y * uNet.w);',last:'D += F * (41.0 * length(W[0].xyz));'});for(let i=0;i<n;i++)NETKIT.pearl(pe,i,V(i),.72+.25*rnd(),FX.lin(['#a9c8ff','#c3d6ff','#8fb4f2'][Math.floor(3*rnd())]),.35,Math.min(.66,when(far[i])),0,0);
 L.g.add(th,pe);let was='',kept=0;
 function choose(sel){if(sel===was)return;was=sel;const i=/^touch:\d+$/.test(sel)?+sel.slice(6):-1;if(!(i>=0&&i<n)){kept=0;return;}kept=1;const mine=new Set();for(let k=from[i];k;k=next(k))mine.add(k);const w=U.uNet.value.w;NETKIT.choose(U,pe,th,k=>k===i,k=>end[k]===-1-i||mine.has(end[k]));U.uNet.value.w=w;}
 return Object.assign(set,{
 params:{net_touch:0,net_node:0,net_link:0,net_sel:''},U,pos,n,pe,th,far,near:.012,nameOf:i=>'touch:'+i,facts:{all:H.incoming,shown:n},
 update(S,t,dt){
 const a=S.net_touch||0;if(!L.put(S)||a<=0){L.g.visible=false;return;}FX.of(set).uMelt.value=a;choose(S.net_sel||'');
 const u=U.uNet.value,h=Math.min(.1,dt||.016),w=Math.pow(10,L.lw+6.30);u.x=S.net_node;u.y=S.net_link;u.z=.10;u.w+=Math.max(-h/.3,Math.min(h/.3,kept-u.w));uSee.value.x=Math.max(.26,Math.min(2.2,Math.pow(w/260,w<260? .95:.55)));uSee.value.y=Math.max(.45,Math.min(5.0,Math.pow(w/170,.82)));
 },
 });
};
SETS.net_touch.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-2.4,-2.7,-4.8,-5.05]};
SETS.net_touch.prep=ms=>SETS.br_cell.prep(ms);
SETS.net_small=inSlices(function*(K){return netSmallSet(K,SETS.net_small.with());});
SETS.net_small.bits=function*(K){return yield*netSmallSet.bits(K,SETS.net_small.with());};
SETS.net_small.with=()=>{
 const mid=MODELS.arr('br_syn','mid'),n=mid.length/4,S0=mid[0],S1=mid[4*(n-1)];
 const bend=(x,y,z)=>{const q=Math.max(0,Math.min(n-1.001,(x-S0)/(S1-S0)*(n-1))),i=Math.floor(q),f=q-i,g=k=>mid[4*i+k]*(1-f)+mid[4*i+4+k]*f,a=g(3);return[g(1)+y*Math.sin(a),g(2)+y*Math.cos(a),z];};
 return{TRIP,net:'synapse',front:45,bend,world:SETS.net_small.world};
};
SETS.net_small.world=Object.assign({},SETS.br_syn.world,{lw:[-5.35,-5.6,-7.2,-7.4]});
SETS.net_small.prep=ms=>MODELS.prep('br_syn',ms);
yield;const WING_D = { sets: {"br_fold":{"lw":[-0.92,-1.05,-4.05,-4.2]},"br_block":{"lw":[-0.95,-1.08,-99,-100]},"br_cell":{"lw":[-2.55,-2.95,-5,-5.3]},"br_syn":{"lw":[-5.45,-5.6,-99,-100]},"net_touch":{"lw":[-2.5,-2.72,-5,-5.2],"net":true},"net_small":{"lw":[-6.35,-6.57,-7.45,-7.6],"net":true}}, tracks: {}, site: [0,0,0], turn: [0,0,0,1], unit: 1, params: function (S, V) { S.brain_who = V.who === 'm' ? 1 : 0; } };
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
