// Written by packages/inside/src/build.mjs from src/wings/brain.mjs: never edited by hand
document.dispatchEvent(new CustomEvent('inside-wing', { detail: { name: 'brain', make: (function* (O) {
'use strict';
const { D2R, FITS, FX, GL, HOST, KEY, NETKIT, NETMAP, NETSHOW, PORTER, T, TEXT, THREE, VIEW, createImageBitmap, fetch, inSlices, inTurn, late, late8, netSmallSet } = O;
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
 return{hand:(n,v)=>{AW.got.set(n,v);},open:names=>{for(const n of names)if(!files[n])files[n]=PORTER.read(pkgUrl('data/'+n+'.bin'),`the models of '${n}'`,true);},twins,get twin(){return!!AW.give;},refused:AW.no,due,away,pack,unpack,end:()=>{for(const f of[...AW.crew])f();AW.got.clear();AW.due.clear();},beTwin:(pics,give)=>{AW.pics=pics;AW.give=give;AW.fx=true;},gift:(name,v)=>AW.give(name,v),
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
 const RIND=`uniform sampler2D uRind, uCore, uTang, uSilk; uniform highp sampler2D uWay; uniform highp vec4 uRk, uRp, uTk, uFl; uniform highp float uCalm;

vec3 even_(vec3 c, float few, float w) { const vec3 E_ = vec3(0.452, 0.268, 0.222); float l_ = dot(c, vec3(0.3, 0.5, 0.2)) / 0.314; return mix(c, E_ * (1.0 + (l_ - 1.0) * mix(0.26, 0.10, few)), max(uCalm, few * (1.0 - uTk.x)) * (1.0 - w)); }
highp float few_(highp vec2 q, highp vec2 x) { highp float a = length(vec2(dFdx(q.x), dFdy(q.x))), b = length(vec2(dFdx(q.y), dFdy(q.y))), s = 0.7 * length(fwidth(x)); return 1.0 - smoothstep(0.34, 0.70, min(a, b) / max(s, 1e-6)); }
vec3 core_(highp vec2 q) { q += 520.0 * sin(q.yx * vec2(0.00061, 0.00047) + vec2(0.7, 2.1)); vec3 c = texture2D(uCore, q / 2400.0).rgb; return c * c; }

vec3 tang_(highp vec2 x) { float f = sin(x.x * 0.0131 + 2.1 * sin(x.y * 0.0047)) + sin(x.y * 0.0109 + 1.7 * sin(x.x * 0.0061) + 1.3); f = smoothstep(-0.10, 0.10, f); vec3 a = vec3(0.0); if (f < 1.0) a = texture2D(uTang, vec2(x.x, -x.y) / 256.0, uTk.z).rgb * (1.0 - f); if (f > 0.0) a += texture2D(uTang, vec2(x.x, -x.y) / 236.0 + vec2(0.37, 0.61), uTk.z).rgb * f; return a * a; }
vec3 rindAt(highp vec2 q, highp vec2 x, vec3 fresh) { float r_ = 0.0, i_ = smoothstep(1500.0, 3000.0, q.y); if (i_ > 0.0) r_ = (texture2D(uSilk, vec2(q.x / 330.0, q.y / 7000.0)).r - 0.5) * i_; float w = smoothstep(2920.0, 3230.0, q.y + 420.0 * r_); vec3 c = texture2D(uRind, vec2(q.x / 4096.0, min(q.y, 3270.0) / 3280.0), uRk.z).rgb; c = mix(c * c, fresh, uRk.x); c += vec3(0.30, 0.27, 0.21) * max(r_, 0.0) * i_ * (1.0 - uTk.x); if (w > 0.0) { c = mix(c, core_(x) * (1.0 + 0.045 * sin(x.x * 0.00071 + 2.0 * sin(x.y * 0.00043)) + 0.045 * sin(x.y * 0.00093 + 1.7 * sin(x.x * 0.00057))), w); } c *= mix(uRk.y, min(uRk.y, 1.0), w); if (uTk.x > 0.001) c = mix(c, tang_(x) * uTk.y, uTk.x * (1.0 - w)); return c; }

vec4 cable_(highp vec2 x, vec3 N, vec3 V, highp mat3 B, out vec3 n) {
highp vec4 w = texture2D(uWay, (x - uFl.xz) / (uFl.yw - uFl.xz)); float a = smoothstep(0.03, 0.30, w.x); vec3 s1 = texture2D(uSilk, vec2(w.y * 0.25, w.x * 0.7)).rgb - 0.5, s2 = texture2D(uSilk, vec2(w.y * 1.03 + 0.31, w.x * 1.9 + 0.2)).rgb - 0.5, s3 = texture2D(uSilk, vec2(w.y * 4.1 + 0.77, w.x * 4.6 + 0.6)).rgb - 0.5;
highp vec2 g = w.zw / max(length(w.zw), 1e-4); vec3 t = B * vec3(1.0, 0.0, 0.0); t = normalize(t - N * dot(t, N)); vec3 u = cross(N, t), c = t * g.x + u * g.y, l = t * -g.y + u * g.x; float k = (s1.g * 1.0 + s2.g * 0.9 + s3.g * 0.6) * a;
n = normalize(N + c * k * 0.22); vec3 h = normalize(V + B * vec3(-0.37, 0.50, 0.783)); float f = dot(h, l) + 0.25 * s1.r + 0.12 * s2.r, v = (s1.r * 1.1 + s2.r * 0.8 + s3.r * 0.5) * a; if (uRp.w > 0.0) v += (texture2D(uSilk, vec2(w.y * 11.0 + 0.13, w.x * 7.0)).r - 0.5) * 2.4 * uRp.w * smoothstep(-0.02, 0.10, w.x);
return vec4(mix(vec3(1.0), vec3(1.03, 0.95, 0.90), clamp(0.35 - 0.6 * s1.b * a, 0.0, 1.0)) * (1.0 + 0.12 * v), a * (0.035 + 0.05 * s2.r + 0.05 * s1.r) * exp2(-26.0 * f * f)); }

vec3 spots_(highp vec2 x, vec3 c, float w) { highp vec2 g = x / 2.3, i = floor(g), f = g - i, h = fract(sin(vec2(dot(i, vec2(127.1, 311.7)), dot(i, vec2(269.5, 183.3)))) * 4375.85); float k = fract(h.x * 17.3 + h.y * 5.7), r = mix(0.05, 0.13, k * k), d = length((f - 0.15 - 0.7 * h) * vec2(1.0, 0.8 + 0.5 * h.x)) * 2.3, e = 0.6 * (abs(dFdx(x.x)) + abs(dFdy(x.x)) + abs(dFdx(x.y)) + abs(dFdy(x.y))), m = smoothstep(r + e, max(r - e, 0.0), d) * min(1.0, 1.6 * r / e) * step(0.36, k) * uRk.w * 7.0; return mix(c, vec3(0.30, 0.035, 0.028), clamp(m, 0.0, 1.0) * mix(0.35, 0.85, w)); }
float lit_(vec3 n, highp mat3 B) { return 0.60 + 0.52 * max(dot(n, B * vec3(-0.37, 0.50, 0.783)), 0.0); }
float pool_(highp vec3 P) { return mix(1.0, uRp.z, smoothstep(uRp.x, uRp.y, length(P.xy))); }
vec3 wet_(vec3 n, vec3 V, highp mat3 B) { float w = dot(reflect(-V, n), B * vec3(-0.37, 0.50, 0.783)) - 1.0; return vec3(1.0, 0.93, 0.84) * (0.5 * exp2(30.0 * w) + exp2(170.0 * w)) * uRk.w; }
`;
 const crown=()=>{const c=MODELS.meta('br_rim').crown,n=c.length;return`const float CROWN[${n}] = float[${n}](${c.map(x=>x.toFixed(1)).join(', ')});\nfloat crown_(highp float x) { highp float u = clamp((x + 4000.0) / 250.0, 0.0, ${(n-1.001).toFixed(3)}); int i = int(u); return mix(CROWN[i], CROWN[i + 1], u - float(i)); }\nhighp vec3 under_(highp vec3 p) { highp float t = crown_(p.x) - 92.0 - max(0.0, p.z + 150.0) * 0.42, e = p.y - t; if (e > 0.0) p.y = t + 70.0 * (1.0 - exp(-e / 70.0)); return p; }\n`;};
 const ways=inSlices(function*(THREE,O){
 const[h,w]=O.nw;if(late())yield;const n=w*h;if(late())yield;const a=MODELS.arr('br_rim','way');if(late())yield;const R=O.ways;if(late())yield;const o=new Float32Array(4*n);if(late())yield;const f=O.flat;if(late())yield;const px=(f[1]-f[0])/w;if(late())yield;const py=(f[3]-f[2])/h;if(late())yield;for(let c=0,i=0;c<2;c++){if(late())yield;for(let k=0,v=0;k<n;k++,i++){if(late8())yield;o[4*k+c]=R[2*c]+(v=v+a[i]&65535)/65535*(R[2*c+1]-R[2*c]);}}if(late())yield;
 for(let y=0;y<h;y++){if(late())yield;for(let x=0;x<w;x++){if(late8())yield;const k=4*(y*w+x),l=x?k-4:k,r=x<w-1?k+4:k,u=y?k-4*w:k,d=y<h-1?k+4*w:k;let gx=(o[r+1]-o[l+1])/px,gy=(o[d+1]-o[u+1])/py,g=Math.hypot(gx,gy);if(g>40||g<.01){gx=(o[d]-o[u])/py;gy=-(o[r]-o[l])/px;g=Math.hypot(gx,gy)||1;}o[k+2]=gx/g;o[k+3]=gy/g;}}if(late())yield;
 const fine=GL.renderer.extensions.has('OES_texture_float_linear');if(late())yield;return new THREE.DataTexture(fine?o:Uint16Array.from(o,THREE.DataUtils.toHalfFloat),w,h,THREE.RGBAFormat,fine?THREE.FloatType:THREE.HalfFloatType);
 });
 let made=null;const rind=inSlices(function*(THREE){if(made)return made;if(late())yield;const t=(n,a)=>{const q=MODELS.tex('br_rim',n,{repeat:true});q.anisotropy=a;return q;};if(late())yield;const V4=THREE.Vector4;if(late())yield;const O=MODELS.meta('br_rim');if(late())yield;const way=(yield*ways.bits(THREE,O));if(late())yield;const u={uCalm:{value:0},uFl:{value:new V4(...O.flat)},uWay:{value:way},uSilk:{value:t('silk',2)},uRind:{value:t('rind',4)},uCore:{value:t('core',1)},uTang:{value:t('tangle',4)},uTk:{value:new V4(0,1,0,0)},uRk:{value:new V4(0,1,0,0)},uRp:{value:new V4(1,4,.6,0)}};if(late())yield;u.uRind.value.wrapT=THREE.ClampToEdgeWrapping;if(late())yield;way.minFilter=way.magFilter=THREE.LinearFilter;if(late())yield;way.needsUpdate=true;if(late())yield;const s=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;
 return made={u,nr:t('rindn',4),tune(lw){const far=s(-3.05,-3.75,lw);u.uCalm.value=.88-.58*s(-2.05,-2.5,lw)-.30*s(-2.6,-3.0,lw);u.uTk.value.set(s(-3.22,-3.76,lw),1.42,.4,0);u.uRk.value.set(.80-.30*s(-1.6,-2.2,lw)-.50*s(-2.2,-2.75,lw),1.02+.22*s(-2.0,-2.8,lw)-.39*far,.9*far,.14*s(-1.1,-1.5,lw)*(1-s(-2.6,-3.3,lw)));u.uRp.value.set(1.6,4.6,.74+.10*far,s(-2.2,-2.8,lw));}};});
 const LINE='#ifdef attribute\nattribute vec4 aR, aC;\n#endif\n',THICK=(least,grown,most=12)=>`float thin_ = 1.0; { float k_ = length(modelMatrix[0].xyz), r_ = aR.w * aR.w * ${most.toFixed(1)}; vec4 c_ = projectionMatrix * (viewMatrix * (modelMatrix * vec4(p, 1.0))); float w_ = ${least} * max(c_.w, 0.01) / (uPx * projectionMatrix[1][1]) / k_; thin_ = min(1.0, r_ / w_); p += aR.xyz * (max(r_, w_) * (${grown})); }`;
 const EVER=THREE=>new THREE.Sphere(new THREE.Vector3(),1e12),free=(THREE,root)=>{const s=EVER(THREE);root.traverse(o=>{if(o.geometry&&!o.frustumCulled&&!o.geometry.boundingSphere)o.geometry.boundingSphere=s;});};
 const lines=inSlices(function*(THREE,{p,x,r,n,s,c,step,most=12}){
 const m=n.length;if(late())yield;const N=(x||p).length/3;if(late())yield;const S=i=>(s.length?s[i]:s);if(late())yield;const X=x||new Float32Array(N*3);if(late())yield;if(!x)for(let k=0;k<3;k++){if(late())yield;for(let i=0,j=0;i<m;i++){if(late8())yield;for(let e=0,v=0;e<n[i];e++,j++){if(late8())yield;v+=p[k*N+j];X[3*j+k]=v/step;}}}if(late())yield;
 let nv=0;if(late())yield;for(let i=0;i<m;i++){if(late())yield;nv+=n[i]*S(i);}if(late())yield;const P=new Float32Array(nv*3);if(late())yield;const Q=new Int8Array(nv*4);if(late())yield;const R=new Int8Array(nv*4);if(late())yield;const C=new Uint8Array(nv*4);if(late())yield;const first=new Uint32Array(m);if(late())yield;const at=new Uint32Array(m);if(late())yield;const H=r.BYTES_PER_ELEMENT===2?x=>THREE.DataUtils.fromHalfFloat(x):r.BYTES_PER_ELEMENT===1?x=>x*x/65025*most:x=>x;if(late())yield;
 const W=new Uint8Array(nv);if(late())yield;
 for(let i=0,j=0,v=0,was=0;i<m;i++){if(late())yield;if(v-was>2400){was=v;yield;}const a=j,b=j+n[i],sd=S(i);first[i]=v;at[i]=a;let nx=0,ny=0,nz=0;
 for(;j<b;j++){if(late8())yield;const j0=3*Math.max(j-1,a),j1=3*Math.min(j+1,b-1);let tx=X[j1]-X[j0],ty=X[j1+1]-X[j0+1],tz=X[j1+2]-X[j0+2],l=Math.hypot(tx,ty,tz)||1e-9;const run=l;tx/=l;ty/=l;tz/=l;if(j===a){if(Math.abs(ty)<.9){nx=tz;ny=0;nz=-tx;}else{nx=0;ny=-tz;nz=ty;}}
 const d=nx*tx+ny*ty+nz*tz;nx-=d*tx;ny-=d*ty;nz-=d*tz;l=Math.hypot(nx,ny,nz)||1e-9;nx/=l;ny/=l;nz/=l;const bx=ty*nz-tz*ny,by=tz*nx-tx*nz,bz=tx*ny-ty*nx,ra=H(r[j]),up=Math.max(-2,Math.min(2,(H(r[j1/3])-H(r[j0/3]))/run)),w=Math.min(255,Math.round(Math.sqrt(ra/most)*255));
 for(let e=0;e<sd;e++,v++){if(late8())yield;const g=e/sd*2*Math.PI,u=Math.cos(g),z=Math.sin(g),ox=nx*u+bx*z,oy=ny*u+by*z,oz=nz*u+bz*z,f=127/Math.hypot(1,up);P[3*v]=X[3*j];P[3*v+1]=X[3*j+1];P[3*v+2]=X[3*j+2];R[4*v]=ox*127;R[4*v+1]=oy*127;R[4*v+2]=oz*127;W[v]=w;Q[4*v]=(ox-up*tx)*f;Q[4*v+1]=(oy-up*ty)*f;Q[4*v+2]=(oz-up*tz)*f;C[4*v]=c[3*i]===undefined?255:c[3*i];C[4*v+1]=c[3*i+1]===undefined?255:c[3*i+1];C[4*v+2]=c[3*i+2]===undefined?255:c[3*i+2];}}}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;const RR=new Float32Array(nv*4);if(late())yield;yield;if(late())yield;for(let v=0;v<nv;v++){if(late())yield;RR[4*v]=R[4*v]/127;RR[4*v+1]=R[4*v+1]/127;RR[4*v+2]=R[4*v+2]/127;RR[4*v+3]=W[v]/255;if(v%12288===12287)yield;}if(late())yield;
 g.setAttribute('position',new THREE.BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.BufferAttribute(Q,4,true));if(late())yield;g.setAttribute('aR',new THREE.BufferAttribute(RR,4));if(late())yield;g.setAttribute('aC',new THREE.BufferAttribute(C,4,true));if(late())yield;
 const pick=inSlices(function*(near){const o=[];if(late())yield;for(let i=0;i<m;i++){if(late())yield;let k=0;for(let j=at[i];j<at[i]+n[i]&&!k;j++){if(late8())yield;k=near(X[3*j],X[3*j+1],X[3*j+2],i);}if(!k)continue;const sd=S(i),F=first[i],e=n[i]<11&&sd>6?1:k;for(let j=0;j<n[i]-1;j+=e){if(late8())yield;const j1=Math.min(j+e,n[i]-1),a=F+j*sd,b=F+j1*sd;for(let q=0;q<sd;q++){if(late8())yield;const t=(q+1)%sd;o.push(a+q,a+t,b+q,a+t,b+t,b+q);}}}if(late())yield;return new Uint32Array(o);});if(late())yield;g.userData.pick=pick;if(late())yield;
 return g;
 });
 const EDGE=[-.829,-.559],edge=lw=>{const t=Math.max(0,Math.min(1,(-5.135-lw)/.235));return-27+54*(t*(1.35-.35*t));};
 const last=lw=>(lw>-5.365?-99:-8+16*Math.min(1,(-5.365-lw)/.125));
 let leaf=null;const page=THREE=>{if(leaf)return leaf;const v4=()=>({value:new THREE.Vector4()}),t=new THREE.DataTexture(new Uint8Array(4),1,1),f=x=>x.toFixed(5);t.needsUpdate=true;const at=m=>`{ highp vec3 q_ = p.xyz${m}; vPg = vec2(q_.x, q_.y - q_.z * ${f(Math.tan(12*D))}); }`;
 return leaf={u:{uPg:{value:t},uPf:{value:t},uPga:v4(),uPfa:v4(),uPt:v4(),uPp:{value:new THREE.Vector4(0,0,9,10)}},head:'uniform highp vec4 uPga, uPfa, uPt, uPp; varying highp vec2 vPg;',fhead:'uniform sampler2D uPg, uPf;\nvec3 page_() { highp vec2 u = uPga.xy + vec2(vPg.x, -vPg.y) * uPga.zw, e = abs(u - 0.5); vec3 c = max(e.x, e.y) < 0.496 ? textureLod(uPg, u, 0.0).rgb : textureLod(uPf, uPfa.xy + vec2(vPg.x, -vPg.y) * uPfa.zw, 0.0).rgb; c *= uPt.rgb * mix(1.0, uPp.w, smoothstep(uPp.x, uPp.y, length(vPg) * uPp.z)); return c * c; }\n',
 at:at(` - vec3(${f(T[0])}, ${f(T[1])}, ${f(T[2])})`),at0:at('')};};
 const sweep=inSlices(function*(m,off,whole){off=off||[0,0,0];if(late())yield;
 const g=m.geometry;if(late())yield;const ix=g.index.array;if(late())yield;const P=g.attributes.position.array;if(late())yield;const W=g.attributes.aR&&g.attributes.aR.array;if(late())yield;const n=ix.length/3;if(late())yield;const BIN=1.5;if(late())yield;const A=Math.tan(12*D);if(late())yield;const key=new Uint8Array(n);if(late())yield;const deep=new Float32Array(n);if(late())yield;const many=new Uint32Array(65);if(late())yield;const Z=32;if(late())yield;const out=new ix.constructor(ix.length);if(late())yield;const B=P instanceof Uint16Array&&g.userData.box;if(late())yield;const S=g.attributes.position.itemSize;if(late())yield;const at_=B?(v,c)=>B[0][c]+B[1][c]*P[S*v+c]/65535-T[c]:(v,c)=>P[S*v+c]+off[c]-T[c];if(late())yield;
 for(let i=0;i<n;i++){if(late())yield;let k=-1e9,z0=0;for(let c=0;c<3;c++){if(late8())yield;const v=ix[3*i+c],x=at_(v,0),y=at_(v,1),z=at_(v,2),r=W?W[4*v+3]**2*12:0;k=Math.max(k,whole&&(Math.max(Math.abs(x),Math.abs(y-z*A))>23||y-z*A+11+.25*x<0)?99:x*EDGE[0]+(y-z*A)*EDGE[1]+r);z0+=z/3;}key[i]=Math.max(0,Math.min(63,Math.floor(32-k/BIN)));many[key[i]+1]++;deep[i]=z0;}if(late())yield;
 for(let b=0;b<64;b++){if(late())yield;many[b+1]+=many[b];}if(late())yield;const at=new Uint32Array(64*Z+1);if(late())yield;const row=i=>key[i]*Z+Math.max(0,Math.min(Z-1,Math.floor((14-deep[i])*Z/44)));if(late())yield;for(let i=0;i<n;i++){if(late())yield;at[row(i)+1]++;}if(late())yield;for(let b=0;b<64*Z;b++){if(late())yield;at[b+1]+=at[b];}if(late())yield;for(let i=0;i<n;i++){if(late())yield;const o=3*at[row(i)]++;out[o]=ix[3*i];out[o+1]=ix[3*i+1];out[o+2]=ix[3*i+2];}if(late())yield;ix.set(out);if(late())yield;g.index.needsUpdate=true;if(late())yield;
 m.userData.sweep=cut=>{g.setDrawRange(0,cut<-90?Infinity:3*many[Math.max(0,Math.min(64,Math.floor(32-cut/BIN)+1))]);};if(late())yield;return m;
 });
 let low=null;const sink=THREE=>{if(low)return low;const M=MODELS.meta('br_cell'),[LN,LW,L0,LH]=M.lie,half=new Uint16Array(LN*LN),raw=MODELS.arr('br_cell','lie'),f=x=>x.toFixed(5),A=12*D;for(let i=0;i<half.length;i++)half[i]=THREE.DataUtils.toHalfFloat(L0+LH*raw[i]/65535);
 const t=new THREE.DataTexture(half,LN,LN,THREE.RedFormat,THREE.HalfFloatType),uCut={value:-99},uBed={value:-1e6};t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
 return low={nigh:' if (nigh_ > 0.0) { p.xyz += normalize(inverse(viewMatrix * modelMatrix)[3].xyz - p.xyz) * nigh_; }',u:{uCut,uBed,uLie:{value:t}},head:'uniform highp float uCut, uBed; uniform highp sampler2D uLie; varying highp float vLow;',move:(at,deep=0,slope=0)=>`vLow = 0.0; ${slope?'vLay = 0.0; float nigh_ = 0.0; ':''}if (uCut > -90.0) { vec3 q = p.xyz - ${at||`vec3(${f(T[0])}, ${f(T[1])}, ${f(M.thorn[2])})`}; float h = q.z / ${f(Math.cos(A))}; vec2 g = vec2(q.x, q.y - q.z * ${f(Math.tan(A))}); float to_ = max(0.0, dot(g, vec2(${f(EDGE[0])}, ${f(EDGE[1])})) - uCut), m_ = max(abs(g.x), abs(g.y))${slope?', own_ = smoothstep(1.0, -1.0, g.y + 12.0 + 0.25 * g.x)':''}, low_ = textureLod(uLie, g / ${LW.toFixed(1)} * ${f((LN-1)/LN)} + 0.5, 0.0).r - ${f(.14+deep)}, d; ${slope?'low_ = mix(low_, max(low_, uBed - 1.5 * smoothstep(24.6, 23.0, m_)) + 0.3 + 0.5 * smoothstep(8.0, 22.0, uCut) * smoothstep(22.3, 24.0, m_), own_); ':''}d = ${slope?`min(0.0, low_ + to_ * ${f(slope)} - h) * 0.996 * (1.0 - smoothstep(23.0, 28.0, m_) * (1.0 - own_)) - 12.0 * smoothstep(23.6, 24.6, m_) * smoothstep(25.0, 27.0, uCut)`:'min(0.0, low_ + to_ * 1.3 - 12.0 * smoothstep(23.6, 24.6, m_) * smoothstep(5.0, 0.0, to_) - h) * 0.996'}; p.y += ${f(Math.sin(A))} * d; p.z += ${f(Math.cos(A))} * d; vLow = -d;${slope?` nigh_ = 2.0 * own_ * (1.0 - smoothstep(0.0, 6.0, to_)) * smoothstep(22.3, 24.0, m_); vLay = max(clamp(d / min(-0.02, low_ - h), 0.0, 1.0), 1.0 - smoothstep(0.35, 1.6, to_)) * (1.0 - smoothstep(24.0, 25.0, m_));`:''} }`,
 tune(lw){uCut.value=lw>-5.135?-99:edge(lw);}};};
 return{free,last,crown,page,sweep,UM,q,of,T,hi,cel,lean,RIND,rind,LINE,THICK,lines,sink,EDGE,edge};
})();
SETS.br_fold=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const set=K.newSet('br_fold');if(late())yield;const L=TRIP.level(set,SETS.br_fold.world);if(late())yield;const FILE=SETS.br_fold.file();if(late())yield;const M=MODELS.meta(FILE);if(late())yield;const P=M.plates;if(late())yield;const R0=M.r0;if(late())yield;
 FX.of(set).gain(1,1,.32,1).fog(9,.05).uDeep.value=1;if(late())yield;
 const tex=n=>{const t=MODELS.tex(FILE,n);t.anisotropy=n[0]==='c'?3:1;return t;};if(late())yield;const C=P.map(p=>tex('c'+p.k));if(late())yield;const H=P.map(p=>tex('n'+p.k));if(late())yield;const G=P.map(p=>{const a=MODELS.arr(FILE,'h'+p.k),t=new THREE.DataTexture(a.subarray(0,65536),256,256,THREE.RedFormat,THREE.HalfFloatType);let o=0;for(let n=256;n;n>>=1){t.mipmaps.push({data:a.subarray(o,o+n*n),width:n,height:n});o+=n*n;}t.generateMipmaps=false;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;if(set.own)set.own(t);return t;});if(late())yield;const v4=(a=0,b=0,c=0,d=0)=>({value:new THREE.Vector4(a,b,c,d)});if(late())yield;
 const U={uFr:{value:new THREE.Matrix3()},uAt:v4(),uCut:v4(),uWe:v4(.2,1,.02,0),uLd:v4(),uEye:v4(),uTint:{value:new THREE.Vector3(1,1,1)},uMk:{value:tex('mask')},uNet:{value:1},uLip:v4(),uFar:{value:0},uSoft:{value:0},uSeam:{value:null}};if(late())yield;
 {const a=MODELS.arr(FILE,'seam');if(late())yield;const x=new THREE.DataTexture(new Uint8Array(a),a.length,1,THREE.RedFormat,THREE.UnsignedByteType);if(late())yield;x.wrapS=THREE.RepeatWrapping;if(late())yield;x.minFilter=x.magFilter=THREE.LinearFilter;if(late())yield;x.unpackAlignment=1;if(late())yield;x.needsUpdate=true;if(late())yield;if(set.own)set.own(x);if(late())yield;U.uSeam.value=x;}if(late())yield;yield*inTurn(P,function*(p,i){U['uC'+i]={value:C[i]};U['uH'+i]={value:H[i]};U['uZ'+i]={value:G[i]};U['uP'+i]=v4(p.u,p.v,1/p.w,0);});
 let deep;if(late())yield;{const O=MODELS.meta('br_rim');if(late())yield;const n=O.nd[0]*O.nd[1];if(late())yield;const b=new Uint8Array(2*n);if(late())yield;yield*inTurn(['deep','slit'],function*(q,c){const a=MODELS.arr('br_rim',q);for(let i=0,v=0;i<n;i++){if(late8())yield;b[2*i+c]=v=v+a[i]&255;}});const t=new THREE.DataTexture(b,O.nd[1],O.nd[0],THREE.RGFormat,THREE.UnsignedByteType);if(late())yield;t.minFilter=t.magFilter=THREE.LinearFilter;if(late())yield;t.unpackAlignment=1;if(late())yield;t.needsUpdate=true;if(late())yield;if(set.own)set.own(t);if(late())yield;deep=t;}if(late())yield;
 const each=(f,s=', ')=>P.map((p,i)=>f(i)).join(s);if(late())yield;const O=MODELS.meta('br_rim');if(late())yield;
 const WE=O.wedge.map(x=>x.toFixed(6));if(late())yield;const RC=O.wedge[3];if(late())yield;const UP=O.wedge[4];if(late())yield;
 const head=`uniform highp mat3 uFr; uniform highp vec4 uAt, uCut, uWe, uLd, uEye, ${each(i=>'uP'+i)}; uniform highp sampler2D ${each(i=>`uH${i}, uZ${i}`)}, uMk, uSeam; uniform highp float uNet; uniform highp vec4 uLip; varying highp vec2 vG; varying highp vec3 vQ; varying highp float vLip;
vec2 plq(vec2 g, vec4 q) { return vec2(0.5 + (g.x - q.x) * q.z, 0.5 + (g.y - q.y) * q.z); }
float plin(vec2 q) { vec2 u = q - 0.5, w = u * u; return smoothstep(1.0, 0.86, 2.0 * sqrt(sqrt(dot(w, w)))); }
float bend_(highp sampler2D t, vec2 q, float l) { float s = 256.0 * exp2(-l); vec2 p = q * s - 0.5, i = floor(p), f = p - i, e = 1.0 - f, w0 = e * e * e / 6.0, w1 = (4.0 + f * f * (3.0 * f - 6.0)) / 6.0, w3 = f * f * f / 6.0, g1 = 1.0 - w0 - w1, a = (i - 0.5 + w1 / (w0 + w1)) / s, b = (i + 1.5 + w3 / g1) / s; return mix(mix(textureLod(t, a, l).r, textureLod(t, vec2(b.x, a.y), l).r, g1.x), mix(textureLod(t, vec2(a.x, b.y), l).r, textureLod(t, b, l).r, g1.x), g1.y); }
float lN = -9.0;
float surf_(vec2 g) { vec2 q; float h = 0.0, l = 1.0; ${P.slice(1).map((p,j)=>`if (l > 0.0) { q = plq(g, uP${j+1}); float w = plin(q); if (w > 0.0) { h += l * w * bend_(uZ${j+1}, q, max(uLd.${'yzw'[j]}, lN + ${Math.log2(256/p.w).toFixed(3)})); l *= 1.0 - w; } }`).reverse().join(' ')} if (l > 0.0) h += l * bend_(uZ0, plq(g, uP0), max(uLd.x, lN + ${Math.log2(256/P[0].w).toFixed(3)})); return h; }
vec3 lift_(vec2 g, float h) { float a = max(length(g), 1e-5), th = a * ${(1/R0).toFixed(8)}, sA = sin(th), sB = sin(th * 0.5); return vec3(g.x / a * sA * (${R0.toFixed(3)} + h), h * cos(th) - ${(2*R0).toFixed(3)} * sB * sB, g.y / a * sA * (${R0.toFixed(3)} + h)); }
highp float seam_(highp vec2 g) { return uCut.z * 1.28788 * textureLod(uSeam, vec2(atan(g.y, g.x) * 0.15915494 + ${(.5/512).toFixed(6)}, 0.5), 0.0).r; }
float foot_(highp float x) { highp float u = (x - ${WE[0]}) / ${WE[1]}; return ${WE[5]} - x * x * ${WE[6]} - ${WE[2]} * (1.0 - abs(u * u * u)); }
highp float wedge_(highp vec2 x) { highp float z = max(x.y, 0.0), r = uWe.x, e = r * (1.0 + uWe.y), y = foot_(x.x) + (z < e ? -sqrt(max(r * r - (z - r) * (z - r), 0.0)) : (z - e) * uWe.y / uWe.z - r * uWe.z); return y + uWe.w * smoothstep(2.0, 7.0, z) * (0.42 * sin(0.42 * x.x + 0.30 * z + 1.0) * sin(0.37 * z - 0.21 * x.x + 0.4) + 0.22 * sin(0.95 * x.x + 1.7 * sin(0.33 * z))); }`;if(late())yield;
 const fhead=`uniform highp sampler2D ${each(i=>`uC${i}`)}; uniform vec3 uTint; uniform float uFar, uSoft;
vec3 pia_(vec2 g, out vec3 b) { vec3 c = vec3(0.0); float l = 1.0; highp vec2 q, x = dFdx(g), y = dFdy(g); b = vec3(0.0); ${P.slice(1).map((p,j)=>`if (l > 0.004) { q = plq(g, uP${j+1}); float w = plin(q); if (w > 0.002) { c += l * w * textureGrad(uC${j+1}, q, x * uP${j+1}.z, y * uP${j+1}.z).rgb; b += l * w * textureGrad(uH${j+1}, q, x * uP${j+1}.z, y * uP${j+1}.z).rgb; l *= 1.0 - w; } }`).reverse().join(' ')} if (l > 0.004) { q = plq(g, uP0); c += l * textureGrad(uC0, q, x * uP0.z, y * uP0.z).rgb; b += l * textureGrad(uH0, q, x * uP0.z, y * uP0.z).rgb; } else { c /= 1.0 - l; b /= 1.0 - l; } return c * c * mix(uTint, vec3(1.0), smoothstep(34.0, 60.0, length(g))); }
vec3 wet_(vec3 W, vec3 V, float k, float open) { vec3 r = 2.0 * dot(W, V) * W - V; float e = 1.0 - max(dot(W, V), 0.0), a1 = dot(r, vec3(-0.300, 0.620, 0.725)) - 1.0, a2 = dot(r, vec3(0.560, 0.300, 0.772)) - 1.0; return vec3(1.0, 0.96, 0.92) * (0.34 * exp2(380.0 * a1) + 0.055 * exp2(30.0 * a1) + 0.13 * exp2(240.0 * a2)) * (0.75 + 2.0 * e * e * e) * k * smoothstep(0.15, 0.65, open); }`;if(late())yield;
 const skin=(g,own='0.0',n0='vec3(0.0)')=>`{ vec3 b_, a_ = texture2D(uMk, vec2(0.5) + ${g} * ${(1/M.maskW).toFixed(7)}).rgb; m.col = pia_(${g}, b_); vec2 t_ = b_.xy * 2.0 - 1.0, u_ = textureLod(uH0, plq(${g}, uP0), 2.5).rg * 2.0 - 1.0; vec3 N_ = normalize(uFr * vec3(t_.x, sqrt(max(1.0 - dot(t_, t_), 0.02)), t_.y)), S_ = normalize(uFr * vec3(u_.x, sqrt(max(1.0 - dot(u_, u_), 0.02)), u_.y)); float o_ = ${own};
if (o_ > 0.0) { N_ = normalize(mix(N_, ${n0}, o_)); S_ = normalize(mix(S_, ${n0}, o_)); } float f_ = max(dot(S_, V), 0.0); { vec3 g_ = cross(dFdx(vQ), dFdy(vQ)); float st_ = max(smoothstep(0.50, 0.85, dot(u_, u_)), smoothstep(0.38, 0.16, abs(dot(g_, normalize(vQ + vec3(0.0, ${R0.toFixed(3)}, 0.0)))) / max(length(g_), 1e-9))) * (1.0 - o_) * smoothstep(74.0, 70.0, length(${g})); if (st_ > 0.01) { vec3 c_ = textureLod(uC0, plq(${g}, uP0), 4.5).rgb; m.col = mix(m.col, c_ * c_ * mix(uTint, vec3(1.0), smoothstep(34.0, 60.0, length(${g}))) * vec3(0.88, 0.74, 0.72), st_ * 0.92); N_ = normalize(mix(N_, S_, st_ * 0.85)); } }
m.n = N_; m.rough = 0.45 + 0.10 * uCut.y; m.open = max(a_.r, 0.14 + 0.16 * f_); m.sun = max(a_.g, 0.14 * f_ * f_); m.thin = a_.b * 0.7; m.col *= mix(vec3(1.0, 0.80, 0.78), vec3(1.0), smoothstep(0.1, 0.7, m.open)); m.emi += m.col * vec3(0.055, 0.040, 0.038) + wet_(normalize(mix(S_, N_, 0.8)), V, (1.0 - 0.42 * uCut.y) * smoothstep(0.50, 0.25, dot(u_, u_)) * smoothstep(0.03, 0.16, m.col.g), m.open); }`;if(late())yield;
 const move=`vG = uAt.xy + vec2(p.x, p.z) * (uAt.z * uNet); lN = log2(p.y * uAt.z * uNet); vLip = n.x; if (n.y < 0.0) vG.y -= uLip.y; { highp float k_ = uCut.z / 66.0, s_ = min(seam_(vG), uCut.z - 0.5); p = lift_(vG, surf_(vG) - 1.35 * k_ * smoothstep(s_ - 8.0 * k_, s_ - 1.0 * k_, length(vG))); } vQ = p; if (n.y < 0.0) p.y -= uLip.z * smoothstep(0.0, 1.0, (-p.z - uLip.y) * 1.25); if (vLip > 0.0) { float a_ = min(vLip / 0.6, 1.0) * 1.9, b_ = max(vLip - 0.6, 0.0) / 0.4; p += vec3(0.0, cos(a_) - 1.0, sin(a_)) * uLip.x; p.z = mix(p.z, -0.152, b_); p.y -= 0.022 * b_; } p *= 1000.0; n = vec3(0.0, 1.0, 0.0);`;if(late())yield;
 const body=`highp float far_ = length(vG); if (far_ > uCut.z || far_ > 50.0 * uCut.z / 66.0 && far_ > seam_(vG) || uCut.x > 0.0 && vQ.z > 0.0 && vQ.y > wedge_(vQ.xz)) discard;
${skin('vG','smoothstep(0.0, 0.3, vLip)','normalize(uFr * vec3(0.0, cos(min(vLip * 3.17, 2.1)), sin(min(vLip * 3.17, 2.1))))')}
if (uSoft > 0.0) { highp vec2 x_ = vQ.xz; float a_ = sin(x_.x * 5.1 + 2.0 * sin(x_.y * 3.3)) + sin(x_.y * 6.3 + 1.8 * sin(x_.x * 4.1 + 1.0)), b_ = sin(x_.x * 13.0 + 2.2 * sin(x_.y * 9.0 + a_)), o_ = 1.0 - smoothstep(0.0, 0.3, vLip); vec3 c_ = vec3(0.70, 0.47, 0.41) * (0.94 + 0.05 * a_ + 0.03 * b_), n_ = normalize(uFr * vec3(0.05 * a_ + 0.03 * b_, 1.0, 0.06 * sin(x_.y * 7.0 + a_))); m.col = mix(m.col, c_, 0.92 * uSoft); m.n = normalize(mix(m.n, n_, uSoft * o_)); m.open = mix(m.open, 0.85, uSoft); m.emi = mix(m.emi, c_ * 0.10 + wet_(m.n, V, 0.6, 0.9), uSoft); }
{ float b_ = max(0.0, -vQ.z) * uEye.w, d_ = mix(1.0, 0.30, smoothstep(0.25, 2.6, b_) * uFar), e_ = 0.5 * uSoft * smoothstep(0.5, 3.0, b_); m.col *= d_ * (1.0 - e_); m.open *= 1.0 - e_; m.sun *= 1.0 - e_; m.thin *= 1.0 - e_; m.rough = mix(m.rough, 1.0, e_); m.emi = mix(m.emi * d_, vec3(0.020, 0.012, 0.010), e_); }`;if(late())yield;
 const RI=yield*BR.rind.bits(THREE);if(late())yield;const V=BR.hi?[300,180]:[104,64];if(late())yield;const WX=11;if(late())yield;const WZ=sg=>(sg<0?13:9.5);if(late())yield;const bow=(u,w,b=.30)=>w*(b*u+(1-b)*u*u*u);if(late())yield;const slope=(u,w,d,b=.30)=>w*d*(b+3*(1-b)*u*u);if(late())yield;const netOf=inSlices(function*(sg){
 const[nx,n0]=V;if(late())yield;const lip=sg<0?8:0;if(late())yield;const nz=n0+lip;if(late())yield;const pos=new Float32Array((nx+1)*(nz+1)*3);if(late())yield;const nor=new Float32Array(pos.length);if(late())yield;const ix=new Uint32Array(nx*nz*6);if(late())yield;
 for(let j=0,i=0;j<=nz;j++){if(late())yield;for(let k=0,f=Math.max(0,j-lip)/n0;k<=nx;k++,i+=3){if(late8())yield;pos[i]=bow(k/nx*2-1,WX);pos[i+1]=.8*Math.max(slope(k/nx*2-1,WX,2/nx),slope(f,WZ(sg),1/n0,.12));pos[i+2]=sg*bow(f,WZ(sg),.12);nor[i]=Math.max(0,1-j/lip)||0;nor[i+1]=sg;}}if(late())yield;
 for(let j=0,i=0;j<nz;j++){if(late())yield;for(let k=0;k<nx;k++){if(late8())yield;const a=j*(nx+1)+k,b=a+1,d=a+nx+1,e=d+1;const t=sg>0?[a,d,b,b,d,e]:[a,b,d,b,e,d];for(const v of t){if(late8())yield;ix[i++]=v;}}}if(late())yield;
 const geo=new THREE.BufferGeometry();if(late())yield;geo.setAttribute('position',new THREE.BufferAttribute(pos,3));if(late())yield;geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(late())yield;geo.setIndex(new THREE.BufferAttribute(ix,1));if(late())yield;
 const m=new THREE.Mesh(geo,(late()?(yield):0,FX.solid(set,{col:'#ffffff',rough:.45,wrap:.30,thin:.7,near:1,uniforms:U,head,fhead,move,body})));if(late())yield;m.frustumCulled=false;if(late())yield;m.name=sg<0?'folds behind':'folds before';if(late())yield;m.renderOrder=-1;if(late())yield;L.g.add(m);if(late())yield;return m;
 });if(late())yield;
 const nets=[(yield*netOf.bits(-1)),(yield*netOf.bits(1))];if(late())yield;
 let notch;if(late())yield;{
 const{n,m,flat,far}=O;if(late())yield;const l=MODELS.arr('br_rim','fl');if(late())yield;const P=new Float32Array(n*m*3);if(late())yield;const N=new Int8Array(n*m*3);if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;yield*(function*(){for(let i=0,k=0;i<n;i++){if(late())yield;for(let j=0;j<m;j++,k++){if(late8())yield;P[3*k]=O.wedge[0]+(i/(n-1)*2-1)*21;P[3*k+1]=j/(m-1)*far;P[3*k+2]=l[k]/127;N[3*k+1]=127;}}})();if(late())yield;
 g.setAttribute('position',new THREE.BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));if(late())yield;g.setIndex(new THREE.BufferAttribute(MODELS.arr('br_rim','fi'),1));if(late())yield;
 const more={col:'#ffffff',rough:.5,near:1,side:THREE.DoubleSide,head:'varying highp vec3 vW; varying highp vec2 vX;\n'+head+`\nhighp vec3 face_(highp vec2 q) { highp float r = uWe.x, a = r * (1.570796 + asin(uWe.y)), z = q.y < a ? r * (1.0 - cos(max(q.y, 0.0) / r)) : r * (1.0 + uWe.y) + (q.y - a) * uWe.z; return vec3(q.x, wedge_(vec2(q.x, z)), z + ${O.z.toFixed(3)} * exp(-z / 0.8)); }`,fhead:'uniform sampler2D uUnder;\n'+BR.RIND+fhead.replace(/vec3 wet_\(/,'vec3 dew_('),
 move:`{ highp vec3 a_ = p, b_; vX = vec2(p.x, foot_(p.x) - p.y); p = face_(a_.xy); b_ = face_(a_.xy + vec2(0.0, 0.06)) - face_(a_.xy - vec2(0.0, 0.06)); n = normalize(cross(b_, face_(a_.xy + vec2(0.06, 0.0)) - face_(a_.xy - vec2(0.06, 0.0)))); vec3 q_ = p + vec3(0.0, ${R0.toFixed(3)}, 0.0); float c_ = max(length(q_.xz), 1e-5), r_ = length(q_); vG = q_.xz * (atan(c_, q_.y) * ${R0.toFixed(3)} / c_); vW = vec3(mix(a_.z, max(a_.z, 0.90), uLip.w), surf_(vG) + ${R0.toFixed(3)} - r_, a_.y); } vQ = p; p *= 1000.0;`,
 body:`{ if (uCut.x <= 0.0 || vW.y < -0.10) discard; vec3 N = normalize(vN); if (dot(N, V) < 0.0) N = -N;

vec2 o_ = texture2D(uUnder, vec2((vX.x - ${flat[0].toFixed(3)}) / ${(flat[1]-flat[0]).toFixed(3)}, (vX.y - ${flat[2].toFixed(3)}) / ${(flat[3]-flat[2]).toFixed(3)})).rg; float d = o_.r * 4.5, e_ = abs((o_.g * 255.0 - 128.0) * 0.00944882 + 0.03 * sin(vX.y * 1.9 + sin(vX.x * 1.3))); d = min(d, max(vW.y, 0.0) + 0.16 + 9.0 * smoothstep(1.2, 3.4, vW.y));
highp vec2 q_ = vec2((vX.x * 0.6 + vX.y * 0.8) * 1000.0, max(d, 0.0) * 1000.0 + 60.0 * sin(vQ.x * 1.7 + 2.0 * sin(vQ.z * 0.9))); float w_ = smoothstep(2920.0, 3230.0, q_.y); vec3 f_ = textureLod(uRind, vec2(q_.x / 4096.0, min(q_.y, 2800.0) / 3280.0), 5.5).rgb; f_ *= f_ * 1.92; vec3 c = rindAt(q_, vX * 1000.0, f_), n_ = N; c = even_(mix(c, f_ * uRk.y, 0.35 * (1.0 - w_)), few_(q_, vX * 1000.0), w_); vec4 k_ = cable_(vX, N, V, uFr, n_); c *= mix(vec3(1.0), k_.rgb, w_); n_ = normalize(mix(N, n_, w_)); c = spots_(vX, c, w_);

float s_ = smoothstep(0.3, 0.9, vW.y), z_ = 0.7 * (abs(dFdx(vX.x)) + abs(dFdy(vX.x)) + abs(dFdx(vX.y)) + abs(dFdy(vX.y))), h_ = 0.045 + 0.02 * sin(vX.y * 2.7) * sin(vX.y * 0.9 + 1.0), b_ = (d - 0.33) / 0.10; c = mix(c, vec3(0.66, 0.42, 0.36), 0.35 * (1.0 - 0.8 * uCalm) * exp(-b_ * b_)); c = mix(c, vec3(0.70, 0.48, 0.38), 0.85 * smoothstep(0.16, 0.02, d) * s_); float g_ = smoothstep(h_ + z_, h_ - z_, e_) * smoothstep(0.30, 0.10, d) * s_ * min(1.0, 1.3 * h_ / z_); c = mix(c, vec3(0.045, 0.012, 0.010), g_); c *= vW.x * mix(lit_(n_, uFr), 1.0, uTk.x * exp(-vW.z * vW.z / 12.0)) * mix(vec3(0.62, 0.42, 0.38), vec3(1.0), smoothstep(-0.05, 0.30, vW.y));
float l_ = sqrt(dot(c, vec3(0.35, 0.45, 0.2))); m.col = vec3(0.0); m.n = n_; m.open = m.sun = l_; m.emi = c * pool_(vP) + wet_(n_, V, uFr) * 0.9 * (1.0 - g_) * vW.x + vec3(1.0, 0.94, 0.86) * k_.a * w_; }`};if(late())yield;const V_=Object.assign({uUnder:{value:deep}},RI.u,U);if(late())yield;
 notch=new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,Object.assign({uniforms:V_},more))));if(late())yield;notch.frustumCulled=false;if(late())yield;notch.name='the opening';if(late())yield;notch.renderOrder=1;if(late())yield;L.g.add(notch);
 }if(late())yield;
 const uBack={value:new THREE.Vector2(1,0)};if(late())yield;const far=FX.solid(set,{col:'#000000',rough:1,side:THREE.BackSide,uniforms:{uHall:{value:tex('hall')},uBack,uFogK:{value:new THREE.Vector4(1e6,0,0,0)}},head:'varying highp vec3 vD, vF;',fhead:'uniform sampler2D uHall; uniform vec2 uBack;',move:'vD = p; vF = mat3(modelMatrix) * p;',
 body:`{ vec3 d = normalize(vD), f = normalize(vF), c = vec3(0.0); if (uBack.x > 0.0) { c = textureLod(uHall, vec2(atan(d.x, -d.z) * 0.15915494 + 0.5, 0.5 - asin(clamp(d.y, -1.0, 1.0)) * 0.31830989), 3.2 * uBack.y).rgb; c *= c * uBack.x; } float w_ = max(0.0, dot(f, normalize(vec3(0.0, -0.10, -1.0)))); m.col = vec3(0.0); m.open = 0.0; m.sun = 0.0; m.n = -d; m.emi = c + (mix(vec3(0.0055, 0.0034, 0.0032), vec3(0.0130, 0.0082, 0.0078), smoothstep(-0.9, 0.9, f.y)) + vec3(0.0300, 0.0178, 0.0150) * w_ * w_ * w_ * w_) * uBack.y; }`});if(late())yield;const sky=new THREE.Mesh(new THREE.SphereGeometry(40,28,18),(late()?(yield):0,far));if(late())yield;
 far.vertexShader=far.vertexShader.replace(/}\s*$/,'gl_Position.z = gl_Position.w * 0.9999998; }');if(late())yield;
 sky.frustumCulled=false;if(late())yield;sky.renderOrder=49;if(late())yield;sky.name='the hall behind';if(late())yield;set.group.add(sky);if(late())yield;
 const f=[0,0,0];if(late())yield;const e=[0,0,0];if(late())yield;const m4=new THREE.Matrix4();if(late())yield;
 BR.free(THREE,set.group);if(late())yield;return Object.assign(set,{
 mood:{top:'#2a1b19',low:'#0e0908',pool:'#65443a',size:1.0},params:{brain_who:0},
 update(S){
 if(!L.put(S))return;if(L.lw<-1.12)FX.hide(false);
 BR.lean(L,S.brain_who>.5?'m':'w');L.focus(e);wayPath.back(BR.q,e,f);const lw=L.lw,k=L.k,mm=1/k/1000,up=TRIP.own.n-(SETS.br_rim.at||-99)<9?Math.max(0,Math.min(1,(-1.20-lw)/.30)):0,open=up>0?1:0;
 VIEW.foldsAt=VIEW.ticks||0;
 {const q=TRIP.last.q;sky.quaternion.set(q[0],q[1],q[2],q[3]);uBack.value.set(1-smooth(-1.10,-1.44,lw),smooth(-1.08,-1.42,lw));sky.visible=!VIEW.ar;sky.scale.setScalar(GL.camera.far*.0225);}
 U.uAt.value.set(f[0]/1000,0,mm,0);U.uCut.value.set(open,smooth(-1.3,-1.8,lw),lw<-1.4?66:VIEW.brim||0,0);{const o=up*up*(3-2*up),a=(88+(UP/D2R-88)*o)*D2R;U.uWe.value.set(.12+(RC-.12)*o,Math.sin(a),Math.cos(a),o);}
 U.uNet.value=Math.min(1,85/(11*mm));nets.forEach((n,i)=>{const far=1.11*U.uCut.value.z/(mm*U.uNet.value)/WZ(i?1:-1);let k=lw<-3.2&&!i?lw<-3.5? .22:.3:1;if(far<.999){let u=1;for(let c=0;c<6;c++)u-=(bow(u,1,.12)-far)/(.12+2.64*u*u);k=Math.min(k,Math.max(.05,u));}n.geometry.setDrawRange(0,(Math.ceil(k*V[1])+(i?0:8))*V[0]*6);});
 U.uLip.value.set(open*Math.min(.045,.035*mm),open*.132,.5*smooth(-2.76,-3.10,lw),smooth(-1.95,-2.35,lw));
 U.uFar.value=smooth(-1.9,-2.5,lw);U.uSoft.value=smooth(-2.62,-2.98,lw);
 {const w=smooth(-1.25,-1.8,lw);U.uTint.value.set(1-.06*w,1-.17*w,1-.23*w);}
 U.uEye.value.set(f[0]/1000,f[1]/1000,f[2]/1000,1/mm);{const l=i=>Math.max(0,Math.log2(.03*mm*256/P[i].w));U.uLd.value.set(l(0),l(1),l(2),l(3));}U.uFr.value.setFromMatrix4(m4.makeRotationFromQuaternion(L.g.quaternion));notch.visible=open>0&&lw>-3.24;nets[1].visible=lw>-2.6;
 if(VIEW.brim<.5&&lw>-1.46)L.g.visible=false;
 },
 });
});
SETS.br_fold.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-.92,-1.05,-3.74,-3.80]};
SETS.br_fold.file=()=>(BR.hi?'br_fold':'br_fold_s');
SETS.br_fold.prep=ms=>MODELS.prep(SETS.br_fold.file(),ms)&&MODELS.prep('br_rim',ms);
SETS.br_rim=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const set=K.newSet('br_rim');if(late())yield;const L=TRIP.level(set,SETS.br_rim.world);if(late())yield;const M=MODELS.meta('br_rim');if(late())yield;const A=n=>MODELS.arr('br_rim',n);if(late())yield;
 FX.of(set).gain(1,1,.9);if(late())yield;
 const S_=yield*BR.rind.bits(THREE);if(late())yield;const U=Object.assign({uBr:{value:new THREE.Matrix3()},uNr:{value:S_.nr},uFoot:{value:0}},S_.u);if(late())yield;const un=inSlices(function*(a,lo,hi,n){const o=new Float32Array(a.length/n*3);if(late())yield;for(let i=0,j=0;i<a.length;i+=n,j+=3){if(late())yield;for(let c=0;c<3;c++){if(late8())yield;o[j+c]=c<n?(lo[c]+(hi[c]-lo[c])*a[i+c]/65535)*1000:M.z*1000;}}if(late())yield;return o;});if(late())yield;
 const near=inSlices(function*(ix,P,w,h){const o=new ix.constructor(ix.length);if(late())yield;let n=0;if(late())yield;for(let j=0;j<ix.length;j+=3000){if(late())yield;for(let i=j;i<ix.length&&i<j+3000;i+=3){if(late8())yield;const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;if(Math.abs(P[a])<w&&P[a+1]>-h||Math.abs(P[b])<w&&P[b+1]>-h||Math.abs(P[c])<w&&P[c+1]>-h){o[n++]=ix[i];o[n++]=ix[i+1];o[n++]=ix[i+2];}}}if(late())yield;return o.slice(0,n);});if(late())yield;
 const duo=inSlices(function*(g,ix,P,mat,name,far){const a=(yield*near.bits(ix,P,25500,13500));if(late())yield;const b=(yield*near.bits(ix,P,13000,13500));if(late())yield;const L_=[a,b,(yield*near.bits(b,P,4600,6500))];if(late())yield;if(far){const c=(yield*near.bits(far,P,25500,13500));if(late())yield;L_.push(c);}if(late())yield;return L_.map((x,i)=>{const q=i?new THREE.BufferGeometry():g;if(i)for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(x,1));const m=new THREE.Mesh(q,mat);m.frustumCulled=false;m.name=name+['',' near',' next',' far'][i];L.g.add(m);return m;});});if(late())yield;
 let wall;if(late())yield;let on;if(late())yield;let few=0;if(late())yield;
 {
 const P=(yield*un.bits(A('wp'),M.lo,M.hi,2));if(late())yield;const n=P.length/3;if(late())yield;const w=new Float32Array(n*2);if(late())yield;const u=A('wu');if(late())yield;const d=A('wd');if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;const nor=new Int8Array(n*3);if(late())yield;yield*(function*(){for(let i=0;i<n;i++){if(late())yield;w[2*i]=u[i];w[2*i+1]=d[i];nor[3*i+2]=127;}})();if(late())yield;
 g.setAttribute('position',new THREE.BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.BufferAttribute(nor,3,true));if(late())yield;g.setAttribute('aW',new THREE.BufferAttribute(w,2));if(late())yield;g.setAttribute('aC',new THREE.BufferAttribute(A('wc'),4,true));if(late())yield;
 wall=(yield*duo.bits(g,A('wi'),P,FX.solid(set,{col:'#000000',rough:.5,near:1,uniforms:U,head:'#ifdef attribute\nattribute highp vec2 aW; attribute vec4 aC;\n#endif\nuniform highp float uFoot; varying highp vec2 vW, vX; varying vec4 vC;',fhead:BR.RIND+'uniform sampler2D uNr; uniform highp mat3 uBr;',move:'vW = aW; vX = p.xy; vC = vec4(aC.rgb * aC.rgb, mix(aC.a * 2.0, max(aC.a * 2.0, 0.90), uFoot));',body:`{ vec3 c = rindAt(vW, vX, vC.rgb), N = uBr * vec3(0.0, 0.0, 1.0), n_ = N; float w_ = smoothstep(2920.0, 3230.0, vW.y);
c = even_(c, few_(vW, vX), w_); c *= vC.a; vec4 k_ = vec4(1.0, 1.0, 1.0, 0.0); if (w_ > 0.0) k_ = cable_(vX * 0.001, N, V, uBr, n_); c *= mix(vec3(1.0), k_.rgb, w_); c = spots_(vX * 0.001, c, w_);
vec2 t = (texture2D(uNr, vec2(vW.x / 4096.0, min(vW.y, 3270.0) / 3280.0), 0.5).rg * 2.0 - 1.0) * (1.0 - w_); vec3 n = normalize(uBr * vec3(t.x * 0.8, -t.y * 0.8, 1.0)); n = normalize(mix(n, n_, w_));

float e_ = 1.0 - clamp(vW.y / 210.0, 0.0, 1.0); if (e_ > 0.0) { highp vec2 p_ = dFdx(vX), q_ = dFdy(vX), g_ = vec2(dFdx(vW.y) * q_.y - dFdy(vW.y) * p_.y, dFdy(vW.y) * p_.x - dFdx(vW.y) * q_.x) * sign(p_.x * q_.y - p_.y * q_.x); g_ /= max(length(g_), 1e-9); n = normalize(n - uBr * vec3(g_, 0.0) * e_ * e_ * 1.5 * (1.0 - uTk.x)); c = mix(c, vec3(0.62, 0.40, 0.34), 0.5 * e_ * e_ * (1.0 - uTk.x)); }
c *= mix(lit_(n, uBr), 1.0, uTk.x); m.col = vec3(0.0); m.emi = c * pool_(vP); float l = dot(c, vec3(0.35, 0.45, 0.2)); m.open = m.sun = sqrt(l); m.n = n; m.emi += wet_(n, V, uBr) * (0.4 + l) + vec3(1.0, 0.94, 0.86) * k_.a * w_; }`}),'the cut',A('wf')));
 }if(late())yield;
 {
 const P=(yield*un.bits(A('bp'),M.lo3,M.hi3,3));if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.BufferAttribute(A('bn'),3,true));if(late())yield;g.setAttribute('aC',new THREE.BufferAttribute(A('bc'),4,true));if(late())yield;
 {const q=A('bi').subarray(0,M.first);if(late())yield;few=(yield*near.bits(q,P,25500,13500));if(late())yield;few=few.length;}if(late())yield;on=(yield*duo.bits(g,A('bi'),P,FX.solid(set,{col:'#ffffff',rough:.6,wrap:.4,thin:.5,near:1,uniforms:U,head:'#ifdef attribute\nattribute vec4 aC;\n#endif\nvarying vec4 vC;',fhead:BR.RIND+'uniform highp mat3 uBr;',move:'vC = aC;',body:'m.col = mix(vC.rgb * vC.rgb, vec3(0.34, 0.19, 0.165), uRk.z * 0.95); m.open = m.sun = 0.85; m.emi += m.col * 0.06 + wet_(m.n, V, uBr) * 0.3; m.col *= pool_(vP);'}),'on the cut'));
 }if(late())yield;
 const e=[0,0,0];if(late())yield;const f=[0,0,0];if(late())yield;const m4=new THREE.Matrix4();if(late())yield;
 BR.free(THREE,set.group);if(late())yield;return Object.assign(set,{
 spot:(v,x,y,h)=>{L.g.updateWorldMatrix(true,false);return v.set(x,y,M.z*1000+h).applyMatrix4(L.g.matrixWorld);},
 mood:{top:'#2a1b19',low:'#0e0908',pool:'#65443a',size:1.0},params:{brain_who:0},
 update(S){
 if(!L.put(S))return;SETS.br_rim.at=TRIP.own.n;BR.lean(L,S.brain_who>.5?'m':'w');L.focus(e);wayPath.back(BR.q,e,f);const lw=L.lw,c=lw<-3.04;S_.tune(lw);U.uFoot.value=smooth(-1.95,-2.35,lw);U.uBr.value.setFromMatrix4(m4.makeRotationFromQuaternion(L.g.quaternion));
 const d=lw<-3.42;on[0].visible=!c;wall[1].visible=on[1].visible=c&&!d;wall[2].visible=on[2].visible=d;wall[0].visible=!c&&lw<=-1.88;wall[3].visible=lw>-1.88;on[0].geometry.setDrawRange(0,lw>-1.95?few:1e9);
 if(VIEW.brim<.5&&lw>-1.46)L.g.visible=false;
 },
 });
});
SETS.br_rim.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-.95,-1.08,-3.93,-3.94]};
SETS.br_rim.prep=ms=>MODELS.prep('br_rim',ms);
SETS.br_pia=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const set=K.newSet('br_pia');if(late())yield;const L=TRIP.level(set,SETS.br_pia.world);if(late())yield;const M=MODELS.meta('br_pia');if(late())yield;const A=n=>MODELS.arr('br_pia',n);if(late())yield;
 FX.of(set).gain(1,1,.32,1).fog(9,.05).uDeep.value=1;if(late())yield;
 const uPia={value:new THREE.Vector4(0,1,0,0)};if(late())yield;const uSink={value:0};if(late())yield;const g=yield*BR.lines.bits(THREE,{p:A('p'),r:A('r'),n:A('n'),s:A('s'),c:A('c'),step:M.unit});if(late())yield;
 const mat=FX.solid(set,{col:'#ffffff',rough:.32,wrap:.30,thin:.5,near:1,uniforms:{uPia,uSink},head:BR.LINE+'uniform highp vec4 uPia; uniform highp float uSink; varying float vBack, vT;',move:'p.y -= uSink * smoothstep(0.0, 1.0, (-p.z * 0.0125 - 0.132) * 1.25); '+BR.THICK('0.8','uPia.x')+' vT = thin_; vBack = max(0.0, -p.z) * uPia.y; vCol.rgb = aC.rgb * aC.rgb;',
 body:'{ vec3 r_ = reflect(-V, m.n); float a_ = dot(r_, vec3(-0.300, 0.620, 0.725)) - 1.0, d_ = mix(1.0, 0.30, smoothstep(0.25, 2.6, vBack) * uPia.z); m.col = mix(vec3(0.60, 0.40, 0.34), m.col, 0.35 + 0.65 * vT); m.open = 0.9; m.sun = 0.8; m.emi += m.col * 0.05 + vec3(1.0, 0.95, 0.9) * (0.30 * exp2(220.0 * a_) + 0.05 * exp2(24.0 * a_)) * vT; float e_ = smoothstep(0.5, 3.0, vBack) * uPia.w; m.col *= d_ * (1.0 - e_); m.emi = mix(m.emi * d_, vec3(0.020, 0.012, 0.010), e_); }'});if(late())yield;
 g.setIndex(new THREE.BufferAttribute(g.userData.pick(()=>1),1));if(late())yield;const m=new THREE.Mesh(g,(late()?(yield):0,mat));if(late())yield;m.frustumCulled=false;if(late())yield;m.name='vessels on the skin';if(late())yield;m.scale.setScalar(M.unit);if(late())yield;L.g.add(m);if(late())yield;
 BR.free(THREE,set.group);if(late())yield;return Object.assign(set,{
 mood:{top:'#2a1b19',low:'#0e0908',pool:'#65443a',size:1.0},params:{},
 update(S){if(!L.put(S))return;const lw=L.lw;uSink.value=500/M.unit*smooth(-2.76,-3.10,lw);
 uPia.value.set(smooth(-2.30,-2.55,lw)*(1-smooth(-3.16,-3.34,lw)),L.k*M.unit,smooth(-1.9,-2.5,lw),.5*smooth(-2.62,-2.98,lw));},
 });
});
SETS.br_pia.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-2.26,-2.30,-3.34,-3.36]};
SETS.br_pia.prep=ms=>MODELS.prep('br_pia',ms);
SETS.br_lit=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const set=K.newSet('br_lit');if(late())yield;const L=TRIP.level(set,SETS.br_lit.world);if(late())yield;const M=MODELS.meta('br_lit');if(late())yield;const A=n=>MODELS.arr('br_lit',n);if(late())yield;
 FX.of(set).gain(1.2,.6,.8);if(late())yield;
 const uLit={value:new THREE.Vector2(0,1)};if(late())yield;const mat=FX.solid(set,{col:'#ffffff',rough:.55,wrap:.45,thin:.4,near:1,uniforms:{uLit},head:BR.LINE+'#ifdef attribute\nattribute float aFar;\n'+BR.crown()+'#endif\nuniform highp vec2 uLit; varying float vT;',move:'p = under_(p); '+BR.THICK('0.85','smoothstep(0.0, 160.0, uLit.x - aFar) * smoothstep(0.16, 0.42, r_ / w_)',M.thick)+' vT = thin_; vCol.rgb = aC.rgb * aC.rgb;',body:'m.emi += m.col * (0.85 * uLit.y); m.col *= mix(0.6, 1.0, vT); m.emi *= mix(0.72, 1.0, vT);'});if(late())yield;
 const g=yield*BR.lines.bits(THREE,{p:A('p'),r:A('r'),n:A('n'),s:A('s'),c:A('c'),step:M.step,most:M.thick});if(late())yield;
 {const of=A('w');if(late())yield;const n=A('n');if(late())yield;const s=A('s');if(late())yield;const P=g.attributes.position.array;if(late())yield;const far=new Float32Array(P.length/3);if(late())yield;const at=[];if(late())yield;yield*(function*(){for(let i=0,k=0;i<n.length;i++){if(late())yield;const v=3*(k+s[i]*(n[i]>>1));if(at[of[i]]===undefined)at[of[i]]=[P[v],P[v+1],P[v+2]];const b=at[of[i]];for(const e=k+n[i]*s[i];k<e;k++){if(late8())yield;far[k]=Math.hypot(P[3*k]-b[0],P[3*k+1]-b[1],P[3*k+2]-b[2]);}}})();if(late())yield;g.setAttribute('aFar',new THREE.BufferAttribute(far,1));}if(late())yield;
 const all=[2,1].map((every,i)=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(g.userData.pick(()=>every),1));const m=new THREE.Mesh(q,mat);m.frustumCulled=false;m.visible=false;m.name='lit cells'+['',', from nearer'][i];L.g.add(m);return m;});if(late())yield;
 BR.free(THREE,set.group);if(late())yield;return Object.assign(set,{
 mood:{top:'#2a1b19',low:'#0e0908',pool:'#65443a',size:1.0},params:{},
 update(S){if(!L.put(S))return;const lw=L.lw;all[0].visible=lw>-2.86;all[1].visible=!all[0].visible;uLit.value.set(2700*smooth(-2.32,-2.62,lw),1-.75*smooth(-3.05,-3.6,lw));},
 });
});
SETS.br_lit.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-2.3,-2.34,-3.86,-3.9]};
SETS.br_lit.prep=ms=>MODELS.prep('br_lit',ms);
SETS.br_block=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const set=K.newSet('br_block');if(late())yield;const L=TRIP.level(set,SETS.br_block.world);if(late())yield;const F=BR.hi?'br_wall':'br_wall_s';if(late())yield;const M=MODELS.meta(F);if(late())yield;const P=M.plates;if(late())yield;const N=P.length;if(late())yield;const D=Math.PI/180;if(late())yield;const s=Math.sin(M.pitch*D);if(late())yield;const c=Math.cos(M.pitch*D);if(late())yield;
 const PG=BR.page(THREE);if(late())yield;FX.of(set).gain(1,1,.9);if(late())yield;
 const tex=(k,n)=>{const t=MODELS.tex(F,k+P[n].k);t.anisotropy=8;return t;};if(late())yield;const C=P.map((p,i)=>tex('c',i));if(late())yield;const Q=P.map(p=>{const t=new THREE.DataTexture(MODELS.arr(F,'f'+p.k),p.far[0],p.far[1],THREE.RedFormat,THREE.UnsignedByteType);t.unpackAlignment=1;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;if(set.own)set.own(t);return t;});if(late())yield;
 const v4=(a=0,b=0,c=0,d=0)=>({value:new THREE.Vector4(a,b,c,d)});if(late())yield;const SL=['a','b','m','n'];if(late())yield;const RI=yield*BR.rind.bits(THREE);if(late())yield;const RM=MODELS.meta('br_rim');if(late())yield;const FACE=RM.z*1000;if(late())yield;const U={uStr:v4(0,0,1,0),uFk:v4(0,1,M.felt,0),uFelt:{value:(t=>{t.anisotropy=4;return t;})(MODELS.tex(F,'felt',{repeat:true}))},uMix:{value:0},uPool_:{value:new THREE.Vector3(2.0,7.0,.74)},uBr:{value:new THREE.Matrix3()},uHush:{value:1},uFloor:{value:new THREE.Vector3(0,1,0)},uOut:{value:1},uTone:{value:new THREE.Vector4(1,1,1,0)},uLamp:v4(),uWet:{value:1},uWash:v4(),uEye:v4()};if(late())yield;Object.assign(U,RI.u);if(late())yield;yield*inTurn(P,function*(p,i){U['xC'+i]={value:C[i]};U['xF'+i]={value:Q[i]};});U.uBowl={value:0};if(late())yield;U.uEdge=v4(0,0,-1e6,0);if(late())yield;
 yield*(function*(){for(const q of SL){if(late())yield;Object.assign(U,{['uC'+q]:{value:C[0]},['uF'+q]:{value:Q[0]},['uA'+q]:v4(),['uR'+q]:v4()});}})();if(late())yield;
 const HEAD=`uniform highp sampler2D uCa, uCb, uCm, uCn, uFa, uFb, uFm; uniform highp vec4 uAa, uAb, uAm, uAn, uRa, uRb, uRm, uStr, uFk; uniform highp float uMix, uHush, uOut, uBowl; uniform highp vec4 uTone, uLamp; uniform highp float uWet; uniform highp vec4 uEdge, uWash, uEye; uniform highp vec3 uPool_, uFloor; uniform highp mat3 uBr; varying highp vec3 vG;
vec2 at_(vec4 A, vec2 g) { return A.xy + vec2(g.x, -g.y) * A.zw; }

float torn(vec2 q) { vec2 u = abs(q - 0.5) * 2.0; return smoothstep(0.995, 0.93, max(u.x, u.y)); }
float under_(vec2 g) { return clamp((dot(g, uEdge.xy) - uEdge.z) * 0.8, 0.0, uEdge.w); }`;if(late())yield;
 const LOOK=`vec2 ua = at_(uAa, vG.xy), ub = at_(uAb, vG.xy), um = at_(uAm, vG.xy); float in_ = smoothstep(0.55, 0.05, under_(vG.xy) / max(uEdge.w, 1e-6)), wa = torn(ua) * uStr.z * in_, wb = torn(ub) * uMix * uStr.z * in_; vec3 far_ = vec3(0.0); float fr_ = 0.0;
vec3 c0 = texture2D(uCa, ua).rgb;
if (wa < 0.998) { float wm = uStr.x > 0.75 ? 0.0 : torn(um) * in_; vec3 cm = vec3(0.0); if (wm > 0.002) cm = texture2D(uCm, um).rgb; if (uStr.x < 0.25) { if (wm < 0.998) cm = mix(texture2D(uCn, at_(uAn, vG.xy)).rgb, cm, wm); wm = 1.0; } if (wm > 0.002) c0 = mix(cm * uOut, c0, wa / (wa + (1.0 - wa) * wm));
if (wm < 0.998) { vec2 uf = uStr.x > 0.75 ? ua : um; highp vec2 X = vec2((uf.x - 0.5) * PW + PX, (0.5 - uf.y) * PH + PY); fr_ = (1.0 - wa) * (1.0 - wb) * (1.0 - wm); far_ = rindAt(vec2(JU.x + dot(JU.yz, X), JD.x + dot(JD.yz, X)), X, vec3(0.0)) * SH; if (uFk.x > 0.001) { highp vec2 q_ = vec2(X.x, -X.y) / uFk.z; float g_ = sin(X.x * 0.047 + 2.0 * sin(X.y * 0.021)) + sin(X.y * 0.053 + 1.8 * sin(X.x * 0.027) + 1.3); g_ = smoothstep(-0.12, 0.12, g_); vec3 f_ = vec3(0.0); if (g_ < 1.0) f_ = texture2D(uFelt, q_, 1.3).rgb * (1.0 - g_); if (g_ > 0.0) f_ += texture2D(uFelt, q_ * 0.93 + vec2(0.41, 0.23), 1.3).rgb * g_; g_ = 0.5 + 0.25 * sin(X.x * 0.061 + 2.3 * sin(X.y * 0.037 + 0.6)) + 0.25 * sin(X.y * 0.083 + 2.0 * sin(X.x * 0.029)); far_ = mix(far_, f_ * f_ * uFk.y * mix(vec3(0.62, 0.52, 0.56), vec3(1.22, 1.06, 1.04), g_), uFk.x); } } }
if (wb > 0.002) { c0 = mix(c0, texture2D(uCb, ub).rgb, wb); }
if (uWash.w > 0.0) { highp vec2 q_ = (vG.xy - uWash.xy) * uWash.z; float w_ = uWash.w * smoothstep(0.8, 2.6, length(q_ * vec2(0.85, 1.0))) * smoothstep(0.34, 0.20, max(c0.r, c0.b) - min(c0.g, min(c0.r, c0.b))); c0 = mix(c0, vec3(0.90, 0.87, 0.88) * dot(c0, vec3(0.30, 0.55, 0.15)), w_); }
c0 *= uTone.rgb * mix(1.0, uPool_.z, smoothstep(uPool_.x, uPool_.y, length(vG.xy - uLamp.xy)) * (1.0 + 0.6 * uBowl)) * uHush * (1.0 - uFloor.z * smoothstep(0.03, 0.15, (uFloor.x - vG.y) * uFloor.y));
m.emi = c0 * c0; m.n = normalize(uBr * vec3(0.0, ${s.toFixed(5)}, ${c.toFixed(5)})); m.sun = clamp(dot(c0, vec3(0.6)), 0.0, 1.0) * uWet; if (fr_ > 0.0) { m.emi = mix(m.emi, far_ * pool_(vP), fr_); m.sun = mix(m.sun, sqrt(dot(far_, vec3(0.35, 0.45, 0.2))), fr_); m.n = normalize(mix(m.n, uBr * vec3(0.0, 0.0, 1.0), fr_)); } m.open = m.sun; if (uLamp.z > 0.0) { highp float w_ = dot(reflect(-V, m.n), uBr * vec3(-0.37, 0.50, 0.783)) - 1.0; m.emi += vec3(1.0, 0.93, 0.84) * (uLamp.w * exp2(30.0 * w_) + uLamp.z * exp2(170.0 * w_)); }
`;if(late())yield;const
 OUT=`vG.z -= under_(vG.xy); { vec2 q_ = vG.xy - vec2(-0.3, 0.2); float r_ = length(q_), f_ = min(max(r_ - 2.7, 0.0) * uBowl, 1.9); vec3 d_ = vec3(0.0, ${s.toFixed(5)}, ${c.toFixed(5)}); p.xyz = vec3(vG.xy, 0.0); if (f_ > 0.0005) { vec2 o_ = q_ / r_; p.xyz = vec3(vec2(-0.3, 0.2) + o_ * (2.7 + sin(f_) / uBowl), (1.0 - cos(f_)) / uBowl); d_ = normalize(vec3(-o_ * sin(f_) * ${c.toFixed(5)} + vec2(0.0, ${s.toFixed(5)}) * cos(f_), cos(f_) * ${c.toFixed(5)})); } if (uEye.w > 0.0) { vec3 r_ = uEye.xyz - p.xyz; d_ = mix(d_, r_ / dot(r_, d_), uEye.w); } p.xyz += d_ * vG.z; }`;if(late())yield;
 const nx=BR.hi?170:140;if(late())yield;const ny=BR.hi?150:124;if(late())yield;const pos=new Float32Array((nx+1)*(ny+1)*3);if(late())yield;const nor=new Float32Array(pos.length);if(late())yield;const ix=new Uint32Array(nx*ny*7.5);if(late())yield;const bow=(u,w)=>w*(.30*u+.70*u*u*u);if(late())yield;
 yield*(function*(){for(let j=0,i=0;j<=ny;j++){if(late())yield;for(let k=0;k<=nx;k++,i+=3){if(late8())yield;pos[i]=bow(k/nx*2-1,12);pos[i+1]=bow(1-j/ny*2,12);nor[i+2]=1;}}})();if(late())yield;
 const few=nx*ny*6;if(late())yield;const ix2=nx*ny*1.5;if(late())yield;yield*(function*(){for(let j=0,i=few;j<ny;j+=2){if(late())yield;for(let k=0;k<nx;k+=2){if(late8())yield;const a=j*(nx+1)+k,b=a+2,d=a+2*nx+2,e=d+2;ix[i++]=a;ix[i++]=d;ix[i++]=b;ix[i++]=b;ix[i++]=d;ix[i++]=e;}}})();if(late())yield;
 yield*(function*(){for(let j=0,i=0;j<ny;j++){if(late())yield;for(let k=0;k<nx;k++){if(late8())yield;const a=j*(nx+1)+k,b=a+1,d=a+nx+1,e=d+1;ix[i++]=a;ix[i++]=d;ix[i++]=b;ix[i++]=b;ix[i++]=d;ix[i++]=e;}}})();if(late())yield;
 const geo=new THREE.BufferGeometry();if(late())yield;geo.setAttribute('position',new THREE.BufferAttribute(pos,3));if(late())yield;geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(late())yield;geo.setIndex(new THREE.BufferAttribute(ix,1));if(late())yield;
 const under=`float hm = uStr.x > 0.75 ? uStr.y : uRm.x + uRm.y * textureLod(uFm, um, 0.0).r; if (uStr.x > 0.25 && uStr.x < 0.75) hm = mix(uStr.y, hm, torn(um));`;if(late())yield;
 const vec=a=>`vec3(${a.map(x=>x.toFixed(5)).join(', ')})`;if(late())yield;const FAR=BR.RIND+`uniform sampler2D uFelt;
#define PX ${P[0].x.toFixed(2)}\n#define PY ${P[0].y.toFixed(2)}\n#define PW ${P[0].w.toFixed(2)}\n#define PH ${P[0].h.toFixed(2)}\n#define JU ${vec(RM.ju)}\n#define JD ${vec(RM.jd)}\n#define SH ${RM.shade.toFixed(4)}\n`;if(late())yield;const ground=()=>FX.half(FX.solid(set,{col:'#000000',rough:.42,near:1,uniforms:U,head:HEAD,fhead:FAR,move:`vG = vec3(p.xy, 0.0); { vec2 ua = at_(uAa, p.xy), ub = at_(uAb, p.xy), um = at_(uAm, p.xy); float wa = torn(ua) * uStr.z, wb = torn(ub) * uMix * uStr.z; ${under} vG.z = mix(mix(max(hm, uFk.w), uRa.x + uRa.y * textureLod(uFa, ua, 0.0).r, wa), uRb.x + uRb.y * textureLod(uFb, ub, 0.0).r, wb); vG.z = max(vG.z, uFk.w); } ${OUT}`,body:LOOK}),'V vV vG ua ub um uf at_ A g q_ u');if(late())yield;
 const wall=new THREE.Mesh(geo,(late()?(yield):0,ground()));if(late())yield;
 wall.frustumCulled=false;if(late())yield;wall.name='the depths';if(late())yield;wall.userData.pics=[...C,...Q];if(late())yield;
 wall.renderOrder=1;if(late())yield;L.g.add(wall);if(late())yield;
 const WHO=[['thorn',.34,-.36,.20,-.15],['axon',.36,.66,.20,.17],['smallvessel',-.35,-12.1,0,0]];if(late())yield;const WHITE=[1,1,1];if(late())yield;const say=NETKIT.names(set,3,(u=>{u.uNet.value.set(1,1,1,0);return u;})(NETKIT.uni()),{cols:2,order:52,lines:4,ground:true});if(late())yield;const clear=[1,1,1];if(late())yield;const pt=new THREE.Vector3();if(late())yield;const back=new THREE.Matrix4();if(late())yield;let asked=0;if(late())yield;let told='';if(late())yield;say.material.uniforms.uA={value:1};if(late())yield;set.group.add(say);if(late())yield;say.visible=false;if(late())yield;
 function names(lw){
 const a=smooth(-5.30,-5.36,lw)*(1-smooth(-6.28,-6.36,lw))*(1-(VIEW.netOn||0));say.visible=a>.004;if(a<=.004)return;const xr=VIEW.xr,now=performance.now(),look=now-asked>200;set.group.updateWorldMatrix(true,false);L.g.updateWorldMatrix(true,false);back.copy(set.group.matrixWorld).invert();say.uName.x=xr?NETKIT.degrees(1.6):Math.max(NETKIT.degrees(.74),NETKIT.pixels(15));say.uName.z=1;
 const h=say.uName.x*Math.max(.35,Math.min(1.2,NETKIT.seat()/3.6));if(look)asked=now;
 const at=WHO.map(([w,x,y,dx,dy],i)=>{const p=pt.set(BR.T[0]+x,BR.T[1]+y,BR.T[2]).applyMatrix4(L.g.matrixWorld).applyMatrix4(back),c=[p.x,p.y,p.z];if(look){const x=c[0]+dx+(.4+(i>1? .25:.5)*T('tag.'+w).length)*h;let ok=x/NETKIT.seat()<(dy>0? .8:.35);if(!xr){pt.set(x,c[1]+dy,c[2]).applyMatrix4(set.group.matrixWorld).project(GL.camera);ok=pt.x<.80&&Math.abs(pt.y)<.78;}clear[i]=ok?1:0;}return[c,[c[0]+dx,c[1]+dy,c[2]]];});
 if(told!==T('tag.thorn')){told=T('tag.thorn');say.say(WHO.map((q,i)=>[T('tag.'+q[0]),at[i][1],0,i>1?2:1,1]));say.visible=true;}
 at.forEach(([c,to],i)=>{const b=a*clear[i]*(i>1?1-smooth(-5.56,-5.64,lw):1),j=4*(say.base+i);if(i<2){say.line(i,c,to,.0025,WHITE,b);say.dot(2+i,c,.0115,WHITE,b);}say.at.iPos[j]=to[0];say.at.iPos[j+1]=to[1];say.at.iPos[j+2]=to[2];say.at.iAux[j+1]=Math.round(255*b);});say.sent('iPos','iAux','iTo','iCol');
 }
 const f=[0,0,0];if(late())yield;const e=[0,0,0];if(late())yield;const m4=new THREE.Matrix4();if(late())yield;const eye=new THREE.Vector3();if(late())yield;const W=2.2*1.6;if(late())yield;let now=-1;if(late())yield;let base=0;if(late())yield;
 const lay=(q,p,x,y,k)=>{U['uA'+q].value.set(.5+(x-p.x)/p.w,.5-(y-p.y)/p.h,1/(k*p.w),1/(k*p.h));U['uR'+q].value.set((p.lo+base)*k,(p.hi-p.lo)*k,0,0);};if(late())yield;
 BR.free(THREE,set.group);if(late())yield;return Object.assign(set,{
 spot:(v,x,y,h)=>{L.g.updateWorldMatrix(true,false);return v.set(x,y+h*.2079,.3+h*.9781).applyMatrix4(L.g.matrixWorld);},
 mood:{top:'#2a1b19',low:'#0e0908',pool:'#65443a',size:1.0},params:{brain_who:0},
 update(S){
 if(!L.put(S))return;SETS.br_block.at=TRIP.own.n;base=FACE*(1-smooth(-4.12,-4.60,L.lw))-9*smooth(-4.4,-4.6,L.lw)*(1-smooth(-4.66,-5.0,L.lw));const low=SETS.br_block.base=base-1.7*smooth(-4.4,-4.6,L.lw)*(1-smooth(-5.12,-5.36,L.lw));U.uFk.value.x=smooth(-4.30,-4.62,L.lw);U.uFk.value.y=.92-.50*smooth(-4.2,-4.6,L.lw);U.uFk.value.w=L.lw>-5.37?(low-1.5)*L.k:-1e6;RI.tune(L.lw);BR.lean(L,S.brain_who>.5?'m':'w');L.focus(e);wayPath.back(BR.q,e,f);const k=L.k,y=f[1]+(M.zt-f[2])*(s/c),x=f[0];wall.scale.setScalar(1/k);wall.position.set(x,y,M.zt);
 const w=W/k;let i=0;if(L.lw<-5.13)while(i<N-(P[N-1].deep?3:2)&&w<P[i+1].w*1.15)i++;if(P[N-1].deep&&L.lw<-6.62)i=N-2;const j=Math.min(i+1,N-1),o=Math.max(i-1,0),a=P[i],b=P[j],u=Math.log(w/b.w)/Math.LN2,mix=N<2?0:b.deep?smooth(-6.63,-6.86,L.lw):1-smooth(.5,1.32,u);
 U.uMix.value=mix;{const u=BR.edge(L.lw),g=U.uEdge.value;g.set(BR.EDGE[0],BR.EDGE[1],((BR.T[0]-x)*BR.EDGE[0]+(BR.T[1]-y)*BR.EDGE[1]+u)*k,1.7*k);}
 {const w=1-smooth(-3.7,-4.5,L.lw);U.uTone.value.set(1+.045*w,1-.015*w,1-.02*w,0);}
 {const lw=L.lw,a=smooth(-2.5,-3.2,lw),b=smooth(-4.5,-5.1,lw),c=smooth(-5.7,-6.3,lw),at=(p,q,r,s)=>p+(q-p)*a+(r-q)*b+(s-r)*c;U.uWet.value=1-.72*smooth(-2.2,-2.9,lw)*(1-smooth(-5.2,-5.7,lw));U.uPool_.value.set(at(.9,1.6,1.0,2.0),at(4.2,4.6,4.0,7.0),at(.52,.84,.66,.74));U.uLamp.value.set(-.8*(1-a),.6*(1-a)+.1*a*(1-b),.13*smooth(-1.1,-1.5,lw)*(1-.9*a*(1-b))*(1-.5*b)*(1-c),.040*smooth(-1.1,-1.5,lw)*(1-a));}
 {const w=.62*smooth(-5.40,-5.60,L.lw)*(1-smooth(-6.25,-6.45,L.lw));U.uWash.value.set((BR.T[0]-x)*k,(BR.T[1]+.1-y)*k,1/k,w);}names(L.lw);
 {const w=P[N-1].deep?smooth(-6.50,-6.62,L.lw):0,g=U.uEye.value;if(w>0){L.g.updateMatrix();wall.updateMatrix();eye.set(0,0,NETKIT.seat()).applyMatrix4(m4.multiplyMatrices(L.g.matrix,wall.matrix).invert());g.set(eye.x,eye.y,eye.z,w);}else g.w=0;}
 U.uHush.value=P[N-1].deep?1-.15*smooth(-6.72,-7.05,L.lw):1;U.uFloor.value.set((BR.T[1]-y)*k,1/k,.26*smooth(-6.72,-7.05,L.lw));wall.renderOrder=L.lw<-5.22&&L.lw>-5.6?-20:1;
 U.uOut.value=1-.25*smooth(0,.6,Math.log(a.w*.5/w)/Math.LN2);
 if(i!==now){now=i;SL.forEach((q,n)=>{const z=[i,j,o,Math.max(i-2,0)][n];U['uC'+q].value=C[z];U['uF'+q].value=Q[z];});}
 if(L.lw<-6.5||L.lw>-5.38)wall.geometry.setDrawRange(few,ix2);else wall.geometry.setDrawRange(0,few);
 {const u=PG.u,w_=(q,p)=>q.value.set(.5+(BR.T[0]-p.x)/p.w,.5-(BR.T[1]-p.y)/p.h,1/p.w,1/p.h);const near=L.lw<-6&&P[N-1].deep,G=near?P[N-2]:P[1];u.uPg.value=near?C[N-2]:C[1];u.uPf.value=C[0];w_(u.uPga,G);w_(u.uPfa,P[0]);u.uPt.value.copy(U.uTone.value).multiplyScalar(U.uHush.value);u.uPp.value.set(U.uPool_.value.x,U.uPool_.value.y,k,U.uPool_.value.z);}
 lay('a',a,x,y,k);lay('b',b,x,y,k);lay('m',P[o],x,y,k);lay('n',P[Math.max(i-2,0)],x,y,k);U.uStr.value.set(i>1?0:i? .5:1,low*k,i||L.lw<-5.13?1:0,0);U.uBowl.value=.2*smooth(-5.1,-5.5,L.lw);U.uBr.value.setFromMatrix4(m4.makeRotationFromQuaternion(L.g.quaternion));
 },
 });
});
SETS.br_block.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-3.9,-3.93,-99,-99]};
SETS.br_block.prep=ms=>MODELS.prep(BR.hi?'br_wall':'br_wall_s',ms)&&MODELS.prep('br_rim',ms);
SETS.br_grove=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const set=K.newSet('br_grove');if(late())yield;const L=TRIP.level(set,SETS.br_grove.world);if(late())yield;const M=MODELS.meta('br_grove');if(late())yield;const A=n=>MODELS.arr('br_grove',n);if(late())yield;const S_=BR.sink(THREE);if(late())yield;const PG=BR.page(THREE);if(late())yield;const T=BR.T;if(late())yield;
 FX.of(set).gain(1.15,.95,.5);if(late())yield;
 const mid=[T[0]*.5,T[1]+8];if(late())yield;const uHz={value:new THREE.Vector3()};if(late())yield;
 const uSpot={value:0};if(late())yield;
 const skin=(uG,uSpan,uRise)=>FX.half(FX.solid(set,{col:'#ffffff',rough:.68,wrap:.5,thin:.5,near:1,uniforms:{uG,uHz,uSpan,uRise:uRise||{value:1},uSpot,...S_.u,...PG.u},fhead:PG.fhead,head:BR.LINE+PG.head+'\n#ifdef attribute\n'+BR.crown()+'#endif\nuniform highp vec4 uG; uniform highp float uRise, uSpot; uniform vec3 uHz; uniform highp vec2 uSpan; varying float vD, vT;'+S_.head,move:'vec2 own9_ = p.xy; float own_ = p.z; p.z = mix(-148.0 + 0.03 * (p.z + 150.0), p.z, uRise); '+(uRise?'if (p.y > -420.0) p = under_(p); ':'')+'float far_ = length((p.xy - vec2(uG.z, uG.w)) * vec2(1.0, 0.8)); '+BR.THICK('0.62','smoothstep(0.0, 260.0, uG.x - far_)')+' p.z -= uG.y; vD = own_ - uG.y; vT = mix(max(thin_, 0.7), thin_, uRise) * (1.0 - uSpot * smoothstep(1.5, 9.0, length(own9_))); vCol.rgb = aC.rgb * aC.rgb; '+S_.move('vec3(0.0)',.9)+PG.at0,
 body:'float z_ = mix(0.85, smoothstep(uSpan.x, uSpan.y, vD), uRise), w_ = vT * (0.30 + 0.70 * z_); vec3 haze_ = uHz; m.col = mix(haze_ * 1.4, m.col, 0.35 + 0.65 * z_); m.open = 0.50 + 0.50 * z_; m.sun = 0.40 + 0.60 * z_; m.emi = haze_ * 0.55 * (1.0 - w_) + m.col * 0.16; m.col *= w_; m.rough = 0.74 - 0.10 * z_; { float l_ = smoothstep(0.02, 0.5, vLow); if (l_ > 0.002) m.emi = mix(m.emi, page_(), l_); m.col *= 1.0 - l_; }'}),'vPg');if(late())yield;
 const hang=inSlices(function*(g,mat,pick,name){const q=new THREE.BufferGeometry();if(late())yield;for(const k in g.attributes){if(late())yield;q.setAttribute(k,g.attributes[k]);}if(late())yield;q.setIndex(new THREE.BufferAttribute(yield*g.userData.pick.bits(pick),1));if(late())yield;const m=new THREE.Mesh(q,(late()?(yield):0,mat));if(late())yield;m.frustumCulled=false;if(late())yield;m.visible=false;if(late())yield;m.name=name;if(late())yield;m.renderOrder={'what touches the branch':-5,'tissue about the thorn':-3,tissue:-2,'in the felt':-1}[name]||0;if(late())yield;L.g.add(m);if(late())yield;return m;});if(late())yield;
 const g=yield*BR.lines.bits(THREE,{p:A('p'),r:A('r'),n:A('n'),s:A('s'),c:A('c'),step:M.step});if(late())yield;const uG={value:new THREE.Vector4(0,0,mid[0],mid[1])};if(late())yield;const uSpan={value:new THREE.Vector2(-150,45)};if(late())yield;const uRise={value:0};if(late())yield;const own=skin(uG,uSpan,uRise);if(late())yield;const ships=M.vessels;if(late())yield;
 const part=[];if(late())yield;yield*(function*(){for(const[w,h,fine,more,deep=-1e3]of[[430,420,10,0],[1e5,1e5,10,0],[1250,1150,9,0],[780,740,9,160,-80],[480,480,14,170,-75],[330,330,-45,110],[190,190,-60,100]]){if(late())yield;const o=(yield*hang.bits(g,own,(x,y,z,l)=>{const m=l<ships?more:0;return Math.abs(x-mid[0])<w+m&&Math.abs(y-mid[1])<h+m?(fine>9&&fine<11&&l>=ships||z<deep?3:fine!==9&&z>fine?1:2):0;},'neighbours '+part.length));part.push(o);}})();if(late())yield;
 const f=yield*BR.lines.bits(THREE,{p:A('mp'),r:A('mr'),n:A('mn'),s:A('ms'),c:A('mc'),step:M.fine});if(late())yield;const of=A('mg');if(late())yield;const four=x=>({value:new THREE.Vector4(x,0,0,0)});if(late())yield;const G=[four(1e5),four(0),four(0)];if(late())yield;const D=[new THREE.Vector2(-5,1.6),new THREE.Vector2(-8,4),new THREE.Vector2(-4,2.6)].map(value=>({value}));if(late())yield;const coat=G.map((u,i)=>skin(u,D[i]));if(late())yield;
 const mat=[(yield*hang.bits(f,coat[0],(x,y,z,l)=>(of[l]===1?1:0),'in the felt')),(yield*hang.bits(f,coat[1],(x,y,z,l)=>(of[l]?0:1),'tissue')),(yield*hang.bits(f,coat[2],(x,y,z,l)=>(of[l]===2?1:0),'tissue about the thorn')),(yield*hang.bits(f,coat[2],(x,y,z,l)=>(of[l]===3?1:0),'what touches the branch'))];if(late())yield;
 yield*(function*(){for(const m of mat){if(late())yield;m.position.set(...T);}})();if(late())yield;yield*(function*(){for(const k of[0,1,2,3]){if(late())yield;const s=yield*BR.sweep.bits(mat[k],T);if(!s)break;}})();if(late())yield;
 const spot=(v,x,y,z)=>{L.g.updateWorldMatrix(true,false);return v.set(x,y,z).applyMatrix4(L.g.matrixWorld);};if(late())yield;
 BR.free(THREE,set.group);if(late())yield;return Object.assign(set,{
 spot:(v,what)=>spot(v,...M.names[what]),
 mood:{top:'#2a1b19',low:'#0e0908',pool:'#65443a',size:1.0},params:{},
 update(S){
 if(!L.put(S))return;const lw=L.lw,i=lw>-3.2?0:lw>-3.45?1:lw>-3.67?2:lw>-3.86?3:lw>-4.07?4:lw>-4.32?5:lw>-4.46?6:-1,wall=SETS.br_block.base!==undefined&&lw<-4?SETS.br_block.base-1:-150;S_.tune(lw);
 uG.value.x=1500*smooth(-3.08,-3.52,lw);uRise.value=smooth(-3.24,-3.9,lw);uG.value.y=60*smooth(-4.32,-4.55,lw);uSpan.value.x=wall;part.forEach((m,k)=>{m.visible=k===i;});
 {const a=1-smooth(-3.3,-3.75,lw),b=smooth(-3.9,-4.4,lw);uHz.value.set(.110+.220*a+.090*b,.068+.112*a+.055*b,.064+.101*a+.049*b);}
 uSpot.value=lw<-4.5? .56*smooth(-4.86,-5.10,lw):0;G[1].value.x=330*smooth(-4.50,-4.74,lw);G[2].value.x=290*smooth(-4.82,-4.98,lw);D[1].value.x=Math.max(wall-.4,-8);D[2].value.x=Math.max(wall-.4,-4);mat[0].position.z=T[2]+(SETS.br_block.base===undefined?-150:SETS.br_block.base)-14*(1-smooth(-4.42,-4.58,lw));
 const on=[lw<-4.42&&lw>-5.375,lw<=-4.50&&lw>-5.375,lw<=-4.82&&lw>-5.375,lw<-4.44&&lw>-5.375];mat.forEach((m,k)=>{m.visible=on[k];if(on[k]&&m.userData.sweep)m.userData.sweep(S_.u.uCut.value);});
 },
 });
});
SETS.br_grove.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-3.02,-3.06,-5.52,-5.55]};
SETS.br_grove.prep=ms=>MODELS.prep('br_grove',ms)&&MODELS.prep('br_rim',ms)&&MODELS.prep('br_cell',ms);
SETS.br_cell=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('br_cell');if(late())yield;const L=TRIP.level(set,SETS.br_cell.world);if(late())yield;const M=MODELS.meta('br_cell');if(late())yield;const A=n=>MODELS.arr('br_cell',n);if(late())yield;const T=BR.T;if(late())yield;const V3=v=>`vec3(${v.map(x=>x.toFixed(3)).join(', ')})`;if(late())yield;const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;
 const light=FX.of(set);if(late())yield;light.gain(1.28,.50,.85);if(late())yield;
 const S_=BR.sink(THREE);if(late())yield;const PG=BR.page(THREE);if(late())yield;const uLast={value:-99};if(late())yield;const uWave={value:-9};if(late())yield;const uGlow={value:.45};if(late())yield;const uGold={value:0};if(late())yield;const WARM='m.emi += m.col * vec3(0.13, 0.085, 0.05);';if(late())yield;const GO=far=>`m.emi += vec3(1.0, 0.56, 0.16) * (exp2(-abs(${far} - uWave) * 26.0) * uGlow);`;if(late())yield;const LAID='{ float l_ = smoothstep(0.12, 0.94, vLay); m.col *= 1.0 - l_; m.emi = l_ > 0.002 ? mix(m.emi, page_(), l_) : m.emi; m.n = normalize(mix(m.n, V, l_)); }';if(late())yield;
 const QUIET=d=>`vCol.rgb = mix(vCol.rgb, vec3(0.222, 0.142, 0.086), 1.20 * uGold * smoothstep(1.0, 3.2, ${d})); `;if(late())yield;
 const uG={value:1};if(late())yield;const uNeck={value:0};if(late())yield;const uRich={value:0};if(late())yield;const uWall={value:-1e6};if(late())yield;const rope=(least,uGrown)=>FX.half(FX.solid(set,{col:'#ffffff',rough:.50,coat:.16,thin:.4,wrap:.34,near:1,uniforms:{uG:uGrown,uLeast:{value:least},uNeck,uRich,uWall,uWave,uGlow,uGold,...S_.u,...PG.u},fhead:PG.fhead,head:BR.LINE+PG.head+'uniform highp float uG, uLeast, uNeck, uRich, uWave, uWall, uGlow, uGold; varying highp float vT, vFar, vLay;'+S_.head,
 move:`vFar = length(p - ${V3(M.soma)}) / 330.0; float by_ = distance(p, ${V3(T)}); { float d_ = uWall + 1.3 - p.z; if (d_ > 0.0) { d_ *= 1.0 - smoothstep(9.0, 17.0, d_); p.z += d_; p.y += 0.2126 * d_; } } `+BR.THICK('uLeast','uG * mix(1.0, 0.45 + 0.55 * smoothstep(13.0, 15.0, by_), uNeck) * mix(1.0, smoothstep(0.10, 0.36, r_ / w_), uRich)')+' vT = thin_; vCol.rgb = mix(aC.rgb * aC.rgb, vec3(0.90, 0.51, 0.15), uGold); '+QUIET('by_')+S_.move('',0,.42)+PG.at+S_.nigh+' p.z -= 0.6 * uNeck * (1.0 - smoothstep(12.0, 14.0, by_));',body:'m.col = mix(m.col, vec3(0.96, 0.50, 0.11), uRich); m.emi += m.col * (0.34 * uRich); m.col *= mix(0.66, 1.0, vT); '+WARM+GO('vFar')+LAID}),'vPg');if(late())yield;
 const hang=inSlices(function*(g,m,near,name){const q=new THREE.BufferGeometry();if(late())yield;for(const k in g.attributes){if(late())yield;q.setAttribute(k,g.attributes[k]);}if(late())yield;q.setIndex(new THREE.BufferAttribute(yield*g.userData.pick.bits(near),1));if(late())yield;const o=new THREE.Mesh(q,(late()?(yield):0,m));if(late())yield;o.frustumCulled=false;if(late())yield;o.visible=false;if(late())yield;o.renderOrder=-4;if(late())yield;o.name=name;if(late())yield;L.g.add(o);if(late())yield;return o;});if(late())yield;const by=(x,y,z)=>Math.hypot(x-T[0],y-T[1],z-T[2]);if(late())yield;
 const G=yield*BR.lines.bits(THREE,{p:A('gp'),r:A('gr'),n:A('gn'),s:A('gs'),c:A('gc'),step:M.step});if(late())yield;const gm=rope(.85,uG);if(late())yield;const ropes=[(yield*hang.bits(G,gm,()=>2,'its branches')),(yield*hang.bits(G,gm,(x,y,z)=>(by(x,y,z)<128?1:0),'its branches about the thorn')),(yield*hang.bits(G,gm,(x,y,z)=>(by(x,y,z)<62?1:0),'its branches next to it'))];if(late())yield;
 const N=A('tv').length/3;if(late())yield;const foot=new Float32Array(3*N);if(late())yield;const to=A('tv');if(late())yield;const size=A('tr');if(late())yield;{const d=A('ta');if(late())yield;yield*(function*(){for(let c=0;c<3;c++){if(late())yield;for(let i=0,v=0;i<N;i++){if(late8())yield;foot[3*i+c]=(v+=d[c*N+i])/M.step;}}})();}if(late())yield;
 const thorns=inSlices(function*(near,rows,sides,name){const X=[];if(late())yield;const R=[];if(late())yield;const n=[];if(late())yield;const C=[];if(late())yield;for(let i=0;i<N;i++){if(late())yield;const a=[foot[3*i],foot[3*i+1],foot[3*i+2]];if(!near(...a))continue;let v=[0,1,2].map(c=>to[c*N+i]/M.step);const l=Math.hypot(...v),ra=size[i]/80,q=size[N+i]/80,k=Math.max(.075,Math.min(.13,q*.36));v=v.map(x=>x/l);let last=0;for(const[at,thick]of rows(l,ra,q,k)){if(late8())yield;const h=last=Math.max(last+.001,at);X.push(a[0]+v[0]*h,a[1]+v[1]*h,a[2]+v[2]*h);R.push(thick);}n.push(rows(1,1,1,1).length);const w=by(...a)<60?1:0;C.push(238,206-6*w,156-16*w);}if(late())yield;
 const g=yield*BR.lines.bits(THREE,{x:new Float32Array(X),r:new Float32Array(R),n,s:sides,c:C});if(late())yield;return(yield*hang.bits(g,tm,()=>1,name));});if(late())yield;const uTG={value:0};if(late())yield;const tm=rope(.5,uTG);if(late())yield;
 const T1=(l,r,q,k)=>[[r*.6,k],[l-q*.5,q*.8],[l+q*.9,q*.3]];if(late())yield;const T2=(l,r,q,k)=>[[r*.6,k*1.4],[l-q*.95,k],[l-q*.1,q],[l+q*.92,q*.25]];if(late())yield;const T3=(l,r,q,k)=>[[r*.55,k*1.7],[Math.max(r+.1,l-q*1.05),k],[l-q*.62,q*.80],[l+q*.1,q],[l+q*.75,q*.66],[l+q*.97,q*.12]];if(late())yield;const T4=(l,r,q,k)=>[[r*.55,k*1.8],[r+.12,k*1.1],[Math.max(r+.2,l-q*1.08),k],[l-q*.80,q*.62],[l-q*.38,q*.93],[l+q*.12,q],[l+q*.60,q*.79],[l+q*.90,q*.42],[l+q*.99,q*.06]];if(late())yield;
 const far_=r=>(x,y,z)=>by(x,y,z)<r&&by(x,y,z)>14.6;if(late())yield;const spines=[(yield*thorns.bits(()=>true,T1,3,'its thorns')),(yield*thorns.bits((x,y)=>Math.abs(x-45)<205&&Math.abs(y+775)<180,T2,3,'its thorns, nearer')),(yield*thorns.bits(far_(105),T3,5,'thorns about the one')),(yield*thorns.bits(far_(46),T4,9,'thorns next to it'))];if(late())yield;
 const lit=(geo,cut=S_.u.uCut,cool=0)=>FX.half(FX.solid(set,{geo,col:'#ffffff',rough:.50,coat:.16,thin:.40,wrap:.34,near:1,uniforms:{uWave,uGlow,uRich,uGold,uFar:{value:0},...S_.u,...PG.u,uCut:cut},fhead:PG.fhead,head:PG.head+'uniform highp float uWave, uFar, uRich, uGlow, uGold; varying highp float vLay;'+S_.head,move:(cool?'':QUIET(`distance(p, ${V3(T)})`))+S_.move('',0,cut===uLast?1.3:.42)+PG.at+S_.nigh,body:'m.col = mix(m.col, vec3(0.96, 0.50, 0.11), uRich); m.emi += m.col * (0.34 * uRich); '+(cool?'m.emi += m.col * vec3(0.20, 0.30, 0.50);':WARM)+GO('uFar')+'m.metal = 0.0; '+LAID}),'vPg');if(late())yield;
 const own=(n,i,far,cut)=>{const geo=MODELS.geo('br_cell',n,i),m=new THREE.Mesh(geo,lit(geo,cut,n==='ending'));m.material.uniforms.uFar.value=far;m.frustumCulled=false;m.visible=false;m.renderOrder=-4;m.name=n+i;L.g.add(m);return m;};if(late())yield;const body=own('body',0,.01);if(late())yield;const arm=[0,1].map(i=>own('arm',i,.34));if(late())yield;const pair=[own('thorn',0,.34,uLast),own('ending',0,9,uLast)];if(late())yield;const swept=[];if(late())yield;yield*(function*(){for(const m of[ropes[2],spines[3],arm[0]]){if(late())yield;const s=yield*BR.sweep.bits(m,undefined,true);swept.push(s);}})();if(late())yield;
 BR.free(THREE,set.group);if(late())yield;return Object.assign(set,{
 spot:(v,x,y,h)=>{L.g.updateWorldMatrix(true,false);return v.set(x,y+h*.2079,.3+h*.9781).applyMatrix4(L.g.matrixWorld);},
 mood:SETS.br_block.mood,params:{},
 update(S){
 if(!L.put(S))return;const lw=L.lw,t=FX.u.uT.value%9/9,r=lw>-4.52?0:lw>-4.71?1:2,s=lw>-3.72?-1:lw>-4.10?0:lw>-4.50?1:lw>-4.80?2:3;S_.tune(lw);
 ropes.forEach((m,k)=>{m.visible=k===r;});spines.forEach((m,k)=>{m.visible=k===s;});body.visible=lw>-4.68;arm[0].visible=lw<-4.78&&lw>-5.375;uLast.value=BR.last(lw);for(const m of pair)m.visible=lw<-4.50&&lw>-5.489;if(lw<-5.375)for(const m of[ropes[2],spines[3]])m.visible=false;for(const m of swept)if(m.visible)m.userData.sweep(S_.u.uCut.value);arm[1].visible=lw<-4.50&&lw>=-4.78;
 uG.value=Math.min(1,Math.max(0,(-2.34-lw)/.4));uTG.value=smooth(-3.60,-3.84,lw);uNeck.value=smooth(-4.50,-4.56,lw);uRich.value=Math.max(0,Math.min(1,(lw+3.75)/.45));uWall.value=lw<-4.2&&SETS.br_block.base!==undefined?SETS.br_block.base:-1e6;S_.u.uBed.value=lw>-5.37?uWall.value:-1e6;uWave.value=1.1-2.2*t;uGlow.value=.45-.36*smooth(-4.3,-4.8,lw);uGold.value=.8*smooth(-4.7,-5.12,lw);light.gain(1.28,.50,.85-.73*smooth(-4.45,-4.8,lw));
 },
 });
});
SETS.br_cell.world={unit:1e-6,at:[0,0,0],q:BR.q,lw:[-2.3,-2.34,-5.56,-5.6]};
SETS.br_cell.prep=ms=>{const G=BR.cel('cdk5live','neuron');if(G.error)throw G.error;return MODELS.prep('br_cell',ms)&&G.ready;};
SETS.br_cell.touch=()=>{const G=BR.cel('cdk5live','neuron'),H=G.head,a=Float32Array.from(G.array('syn')),M=MODELS.meta('br_cell');for(let i=0;i<a.length;i+=3){a[i]=M.soma[0]-(a[i]-H.at[0])/H.unit;a[i+1]=M.soma[1]+(a[i+1]-H.at[1])/H.unit;a[i+2]=M.soma[2]-(a[i+2]-H.at[2])/H.unit;}return a;};
SETS.br_syn=inSlices(function*(K){const g=SETS.br_syn.bits(K);if(late())yield;let r;if(late())yield;do r=g.next();while(!r.done);if(late())yield;return r.value;});
SETS.br_syn.bits=function*(K){
 const{THREE}=K,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);},set=K.newSet('br_syn'),L=TRIP.level(set,SETS.br_syn.world),r=K.rng(12),hi=BR.hi;
 const F=SETS.br_syn.file(),A=n=>MODELS.arr(F,n),M=MODELS.meta(F),mid=MODELS.arr('br_syn','mid'),rec=MODELS.arr('br_syn','rec'),nm=mid.length/4,lin=FX.lin,HALF=10,FAT=4.6;
 FX.of(set).gain(1.15,1.45,.8);
 const on=(s,h)=>{const q=clamp((s-mid[0])/(mid[4*(nm-1)]-mid[0]),0,1)*(nm-1),i=Math.min(nm-2,Math.floor(q)),u=q-i,g=k=>mid[4*i+k]*(1-u)+mid[4*i+4+k]*u,a=g(3);return[g(1)+Math.sin(a)*h,g(2)+Math.cos(a)*h,a];};
 const UP=36.1,b0=on(0,UP),lean=b0[2],box=new THREE.Group();box.position.set(b0[0],b0[1],0);box.rotation.z=-lean;L.g.add(box);SETS.br_syn.bag=[b0[0]/1e3,b0[1]/1e3];
 const inBox=(x,y,z)=>{const c=Math.cos(lean),s=Math.sin(lean),u=x-b0[0],v=y-b0[1];return[u*c-v*s,u*s+v*c,z];};
 const uFire={value:new THREE.Vector4()},uGo={value:new THREE.Vector4()},uBr={value:new THREE.Matrix3()},uDusk={value:0},sq=c=>Math.round(255*Math.sqrt(clamp(c,0,1))),vary=(c,k)=>{const v=1+(r()-.5)*k;return c.map(e=>clamp(e*v,0,255));},add=(m,name,to=L.g)=>{m.frustumCulled=false;m.name=name;m.renderOrder={heads:-6,messenger:-5,ampa:-4,nmda:-4,'the crowd':-3,'the bag':-2,'the skins':-1}[name]||0;for(const c of m.children)c.renderOrder=m.renderOrder;to.add(m);return m;};
 const FAR=M.far.map(c=>c.map(v=>v*.74)),side=(x,y)=>{const q=clamp((x-mid[1])/(mid[4*(nm-1)+1]-mid[1]),0,1)*(nm-1),i=Math.min(nm-2,Math.floor(q));return y-mid[4*i+2]*(1-q+i)-mid[4*i+6]*(q-i);},in_=(x,y)=>{const h=side(x,y);return h<-HALF?0:h>HALF?2:1;},fog=(c,z,k)=>{const t=.94*smooth(-5,-50,z),f=FAR[k];return c.map((v,i)=>v*(1-t)+f[i]*t);};
 const v4=()=>({value:new THREE.Vector4()}),PG=BR.page(THREE),uFlat={value:new THREE.Vector3(1,0,0)},RISE={u:{uZ:v4(),uKu:v4(),uKv:v4(),uDir:{value:new THREE.Vector3()},uFlat,uPg:PG.u.uPg,uPt:PG.u.uPt},head:'uniform highp vec4 uZ, uKu, uKv; uniform highp vec3 uDir, uFlat;\n',fhead:'uniform sampler2D uPg; uniform highp vec4 uPt;\n',last:'if (uFlat.x < 0.999) vP += uDir * (dot(uZ, vec4(vP, 1.0)) * (uFlat.x - 1.0) + uFlat.y);',
 body:'\nif (uFlat.z > 0.002) { vec3 c_ = textureLod(uPg, vec2(dot(uKu, vec4(vP, 1.0)), dot(uKv, vec4(vP, 1.0))), 0.0).rgb * uPt.rgb; float w_ = 1.0 - uFlat.z; m.emi = mix(m.emi, c_ * c_, uFlat.z); m.col *= w_; m.sun *= w_; m.open *= w_; m.rough = mix(1.0, m.rough, w_); }'},rises=(o,beads)=>Object.assign(o,{uniforms:Object.assign(o.uniforms||{},RISE.u),head:RISE.head+(o.head||''),fhead:RISE.fhead+(o.fhead||''),last:RISE.last+(beads?' if (uFlat.x < 0.999) P += uDir * (dot(uZ, vec4(P, 1.0)) * (uFlat.x - 1.0) + uFlat.y); if (uFlat.z > fract(sin(dot(iPos.xyz, vec3(12.7, 78.2, 37.7))) * 437.5)) on = 0.0;':''),body:(o.body||'')+RISE.body});
 const TIER=[[[1.03,1.2,1.25],[.967,.818,.633],[.75,.557,.42]],[[1.10,1.336,1.256],[.94,.716,.814],[.668,.455,.583]]],tier=(nmda,y,i)=>{const T=TIER[+nmda],a=smooth(8.1,9.1,y),b=smooth(2.6,3.4,y);return(T[2][i]*(1-b)+T[1][i]*b)*(1-a)+T[0][i]*a;};
 const uSeen=v4(),v3_=(c,k=1)=>'vec3('+c.map(v=>(v*k).toFixed(4)).join(', ')+')',SUNK='vSunk = 0.0; if (uSeen.w > 0.0) { highp vec2 g_ = uSeen.xy + (p.xy - uSeen.xy) * uSeen.z / (uSeen.z - p.z) - vec2(-37.0, 10.0); highp float a_ = abs(g_.y), n_ = (1.0 - smoothstep(0.80, 1.0 + 0.9 * smoothstep(18.0, 95.0, a_), abs(g_.x) / 236.0)) * (1.0 - smoothstep(0.92, 1.80, a_ / (g_.y < 0.0 ? 120.0 : 132.0))); vSunk = (1.0 - smoothstep(4.0, 14.0, p.z + 78.0 * n_)) * smoothstep(30.0, 60.0, a_); }',
 MELT=`if (vSunk > 0.004) { float w_ = 1.0 - vSunk; m.emi = mix(m.emi, vM.y < 0.0 ? ${v3_(FAR[0])} * (1.0 - uDusk * smoothstep(-40.0, -140.0, vM.y)) : ${v3_(FAR[2],1.35)}, vSunk); m.col *= w_; m.sun *= w_; m.open *= w_; m.rough = mix(1.0, m.rough, w_); }`;
 {
 const sv=A('sv'),sn=A('sn'),si=A('si'),ip=A('ip'),iq=A('iq'),ic=A('ic'),ik=A('ik'),il=A('il'),rp=A('rp'),rn=A('rn'),rr=A('rr'),rc=A('rc'),rl=A('rl'),av=A('av'),an=A('an'),at_=A('at'),ac=A('ac'),al=A('al'),sd=M.strand[1],n=ik.length,nv=il.length+rl.length+al.length;let nt=6*(rl.length+al.length);for(let i=0;i<n;i++)nt+=M.shapes[ik[i]][3];
 const P=new Uint16Array(3*nv),N=new Int8Array(2*nv),C=new Uint8Array(4*nv),B=new Uint8Array(4*nv),I=new Uint32Array(nt),lo=[-300,-310,-100],size=[530,480,110];let v=0,t=0;
 const corner=(x,y,z,a,b,c,col,j,l,rough,own=-1,up=0)=>{const s=1/(Math.abs(a)+Math.abs(b)+Math.abs(c)||1);a*=s;b*=s;if(c<0){const e=(1-Math.abs(b))*(a<0?-1:1);b=(1-Math.abs(a))*(b<0?-1:1);a=e;}P[3*v]=clamp((x-lo[0])/size[0],0,1)*65535;P[3*v+1]=clamp((y-lo[1])/size[1],0,1)*65535;P[3*v+2]=clamp((z-lo[2])/size[2],0,1)*65535;N[2*v]=Math.round(a*127);N[2*v+1]=Math.round(b*127);
 const q=fog([0,1,2].map(k=>(col[j+k]/255*(own<0?1:tier(own,up,k)))**2),z,in_(x,y));for(let k=0;k<3;k++)C[4*v+k]=255*Math.sqrt(Math.min(1,q[k]));C[4*v+3]=rough;const o=(l>>4)/15;B[4*v]=255*(.10+.90*o*o);B[4*v+1]=30+(l&15)*15;B[4*v+2]=255;v++;};
 const from=new Uint32Array(n),row=Array.from(from,(_,i)=>i);for(let i=1;i<n;i++)from[i]=from[i-1]+M.shapes[ik[i-1]][1];{const far=row.map(i=>Math.hypot(ip[3*i]/100+35,ip[3*i+1]/100-45,ip[3*i+2]/100-120));row.sort((a,b)=>far[a]-far[b]);}
 for(let u=0;u<n;u++){
 const i=row[u],[v0,m,i0,k,big]=M.shapes[ik[i]],e=big/32767,qx=iq[4*i]/32767,qy=iq[4*i+1]/32767,qz=iq[4*i+2]/32767,qw=iq[4*i+3]/32767,x0=ip[3*i]/100,y0=ip[3*i+1]/100,z0=ip[3*i+2]/100,o=[0,0,0],at=v,rough=176+r()*30,own=/^ampa/.test(M.names[ik[i]])?0:/^nmda/.test(M.names[ik[i]])?1:-1;
 const turn=(x,y,z)=>{const a=2*(qy*z-qz*y),b=2*(qz*x-qx*z),c=2*(qx*y-qy*x);o[0]=x+qw*a+qy*c-qz*b;o[1]=y+qw*b+qz*a-qx*c;o[2]=z+qw*c+qx*b-qy*a;};
 if(y0>14&&z0<-3&&Math.hypot(...inBox(x0,y0,z0))<15.9+big){let in_=false;for(let j=0;j<m&&!in_;j++){const w=3*(v0+j);turn(sv[w]*e,sv[w+1]*e,sv[w+2]*e);const b=Math.hypot(...inBox(o[0]+x0,o[1]+y0,o[2]+z0));in_=b<15.9;}if(in_)continue;}
 for(let j=0;j<m;j++){const w=3*(v0+j);turn(sv[w]*e,sv[w+1]*e,sv[w+2]*e);const x=o[0]+x0,y=o[1]+y0,z=o[2]+z0;turn(sn[w],sn[w+1],sn[w+2]);corner(x,y,z,o[0],o[1],o[2],ic,3*i,il[from[i]+j],rough,own,sv[w+1]*e);}
 for(let j=0;j<k;j++)I[t++]=at+si[i0+j];if(u%6===5)yield;
 }
 const lay=(q,col,i,l,l0,rough)=>{const v0=v;for(let j=0;j<q.n;j++)corner(q.p[3*j],q.p[3*j+1],q.p[3*j+2],q.w[3*j],q.w[3*j+1],q.w[3*j+2],col,3*i,l[l0+j],rough);for(let j=0;j<q.i.length;j++)I[t++]=v0+q.i[j];return l0+q.n;};
 for(let i=0,p0=0,l0=0;i<rn.length;p0+=rn[i++]){l0=lay(SETS.br_syn.rod(rp.subarray(3*p0,3*(p0+rn[i])),rr[i]/100,M.rod),rc,i,rl,l0,190);if(i%12===11)yield;}yield;
 for(let i=0,p0=0,l0=0;i<an.length;p0+=an[i++]){{const q=SETS.br_syn.strand(av.subarray(3*p0,3*(p0+an[i])),at_[i]/255*6.2832,M.strand[0],sd);yield;l0=lay(q,ac,i,al,l0,180);}yield;}yield;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3,true));g.setAttribute('aN',new THREE.BufferAttribute(N,2,true));g.setAttribute('aCol',new THREE.BufferAttribute(C,4,true));g.setAttribute('aBake',new THREE.BufferAttribute(B,4,true));g.setIndex(new THREE.BufferAttribute(I.subarray(0,t),1));g.userData.box=[lo,size];
 add(new THREE.Mesh(g,FX.solid(set,rises({geo:g,thin:.3,wrap:.4,uniforms:{uBr,uFire,uDusk,uSeen},head:'varying highp vec3 vM; varying float vSunk; uniform highp mat3 uBr; uniform highp vec4 uFire, uSeen; uniform highp float uDusk;',move:'vM = p; '+SUNK,body:SETS.br_syn.knobs(.15)+'m.col *= 1.0 - uDusk * smoothstep(-40.0, -140.0, vM.y); '+'if (vM.y < 19.0) { highp vec3 w_ = vM - vec3(-37.0, 12.0, -7.0); m.emi += (m.col + 0.03) * vec3(1.0, 0.66, 0.27) * (uFire.z * 1.5 * exp(-dot(w_, w_) / 170.0)); } '+MELT}))),'the crowd');
 }
 yield;
 const HASH='highp float h1(highp vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }\n';
 const TAILS=`highp vec3 tails(highp float a, highp float d, highp float ang, out float shade) { highp float x = a / 0.46 + 0.32 * sin(d * 3.1 + 4.0 * h1(vec2(floor(a / 0.92), 3.0))), f = fract(x) * 2.0 - 1.0; float q = sqrt(max(1.0 - f * f, 0.0)); shade = (0.35 + 0.65 * q) * (0.55 + 0.45 * smoothstep(0.0, 0.5, abs(d))) * (0.8 + 0.4 * h1(vec2(floor(x), 7.0))); return normalize(vec3(f * 0.8 * cos(ang), -f * 0.8 * sin(ang), 0.35 + q)); }\n`;
 {
 const P=[],N=[],C=[],MM=[],S=[],I=[],put=(p,n,c,open,sun,s,rough=105)=>{P.push(...p);N.push(n[0]*127,n[1]*127,n[2]*127,0);C.push(c[0]*255,c[1]*255,c[2]*255,255);MM.push(rough,0,open*255,sun*255);S.push(...s);},blue=lin('#cdd7ef'),cream=lin('#f3dfc1'),bagc=lin('#a9b9de').map(v=>v*.72),warm=lin('#c9a77c').map(v=>v*.80),kl=A('kl'),bl=A('bl'),bg=A('bg'),bv=A('bv'),bi=A('bi');
 let k=0;for(const[h,up,deep,na,nb]of M.faces){const at=P.length/3,shut=[],tri=[];for(let j=0;j<nb;j++)for(let i=0;i<na;i++){
 let s=M.s0+i*M.ds,z=-Math.pow(j/(nb-1),1.25)*-deep;const e0=Math.hypot(s,z),hole=h>0&&e0<14.9;shut.push(+hole);if(hole){const f=14.9/Math.max(e0,.01);s*=f;z*=f;}const q=on(s,h-up*.28),l=kl[k++],o=(l>>4)/15,c_=fog(h>0?blue:cream,z*.8,1);put([q[0],q[1],z-.5],[Math.sin(q[2])*up,Math.cos(q[2])*up,0],c_,.06+.94*o*o,(l&15)/15,[s,z,q[2],up>0?-1:-1.5]);if(i<na-1&&j<nb-1){const a=at+j*na+i;for(const t of[[a,a+1,a+na],[a+1,a+na+1,a+na]])tri.push(t);}if(i===na-1&&j%2)yield;}for(const t of tri)if(!t.every(v=>shut[v-at]))I.push(...t);yield;}
 for(const sg of[1,-1]){const at=P.length/3,n=M.faces[0][3];for(let i=0;i<n;i++)for(const d of[-1.85,1.85]){const s0=M.s0+i*M.ds,in_=sg>0&&Math.abs(s0)<15.2,s=in_?(s0<0?-15.2:15.2):s0,q=on(s,sg*(HALF+FAT/2)+d);put([q[0],q[1],-.95],[0,0,1],sg>0?lin('#97a0c0'):lin('#c2a583'),.7,.8,[s,d,q[2],sg>0?-2:-2.5]);if(i&&d>0&&!(sg>0&&Math.abs(s0-M.ds/2)<15.2-M.ds/2)){const a=at+2*i-2;I.push(a,a+1,a+2,a+1,a+3,a+2);}}yield;}
 for(let b=0;b<bg.length/4-1;b++){const x=bg[4*b],y=bg[4*b+1],z=bg[4*b+2],Ro=bg[4*b+3]+.2,Ri=Ro-4.7,whole=z<-.75*Ro;
 for(const[R,out]of whole?[[Ro,1]]:[[Ro,1],[Ri,-1]]){const at=P.length/3;for(let i=0;i<bv.length/3;i++){const d=[bv[3*i]/32767,bv[3*i+1]/32767,bv[3*i+2]/32767];if(z+d[2]*R>0){const w=-z/R,f=Math.sqrt(Math.max(0,1-w*w))/(Math.hypot(d[0],d[1])||1);d[0]*=f;d[1]*=f;d[2]=w;}const l=out>0?bl[642*b+i]:0,o=(l>>4)/15,q=.5+.28*d[1]*-1+.2*d[2];put([x+d[0]*R,y+d[1]*R,z+d[2]*R],d.map(v=>v*out),fog(out>0?bagc:warm,z+d[2]*R,2),out>0? .06+.94*o*o:clamp(q+.1,.4,.85),out>0?(l&15)/15:clamp(.55-.7*d[0]-.5*d[1],.2,1)*.8,[...d,R*out]);if(i%160===159)yield;}yield;
 for(let i=0;i<bi.length;i+=3){const zz=[0,1,2].map(c=>bv[3*bi[i+c]+2]/32767);if(Math.min(...zz)<-z/R&&(out<0||Math.max(...zz)>-.42))I.push(at+bi[i],at+bi[i+(out>0?1:2)],at+bi[i+(out>0?2:1)]);}}
 if(whole){yield;continue;}const at=P.length/3,r0=Math.sqrt(Math.max(.1,(Ri+.2)**2-z*z))+.3,r1=Math.sqrt((Ro-.2)**2-z*z)-.3;for(let i=0;i<=72;i++)for(let j=0;j<2;j++){const a=i/72*2*Math.PI,R=j?r1:r0;put([x+R*Math.cos(a),y+R*Math.sin(a),-.95],[0,0,1],lin('#97a0c0'),.7,.8,[a*18,(j-.5)*3.7,Math.PI/2-a,-2]);if(i){const q=at+2*i-2;I.push(q,q+1,q+2,q+1,q+3,q+2);}}yield;}
 yield;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));yield;g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(N),4,true));yield;g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(C),4,true));g.setAttribute('aMat',new THREE.BufferAttribute(new Uint8Array(MM),4,true));yield;g.setAttribute('aS',new THREE.Float32BufferAttribute(S,4));yield;g.setIndex(I);
 add(new THREE.Mesh(g,FX.solid(set,rises({geo:g,side:THREE.DoubleSide,coat:.3,thin:.2,wrap:.35,uniforms:{uBr},head:`#ifdef attribute\nattribute vec4 aS;\n#endif\nvarying highp vec4 vS; varying highp vec3 vM; uniform highp mat3 uBr;`,fhead:HASH+TAILS,move:'vS = aS; vM = p;',body:`
highp float px_ = length(fwidth(vM)); float see = smoothstep(0.50, 0.20, px_);
if (vS.w > 2.0 || vS.w < -3.0) { highp vec3 d = normalize(vS.xyz), D = vec3(0.0); highp float R = abs(vS.w), dt = 0.82 / R, th = acos(clamp(d.y, -1.0, 1.0)), ph = atan(d.z, d.x), best = 0.0; for (int k = 0; k < 2; k++) { highp float w = floor(th / dt - 0.5) + float(k), tc = (w + 0.5) * dt, n = max(1.0, floor(6.28318 * sin(clamp(tc, 0.0, 3.14159)) * R / 0.95)), dp = 6.28318 / n, o = h1(vec2(w, 1.0)), pc = (floor(ph / dp + o) + 0.5 - o) * dp; highp vec3 e = (vec3(sin(tc) * cos(pc), cos(tc), sin(tc) * sin(pc)) - d) * R; highp float q = 0.36 - dot(e, e); if (q > best) { best = q; D = -e; } }
float h_ = sqrt(best); m.n = normalize(mix(m.n, normalize(uBr * (D + d * sign(vS.w) * (h_ + 0.12))), see)); m.col *= mix(0.86, 0.42 + 0.85 * h_ / 0.6, see); }
else if (vS.w > -1.8) { highp vec2 c = vec2(0.98, 0.86), g = vS.xy / c, D = vec2(0.0); highp float best = 0.0; for (int k = 0; k < 2; k++) { highp float y = floor(g.y - 0.5) + float(k), o = 0.5 * mod(y, 2.0), x = floor(g.x - o); highp vec2 e = (vec2(x + 0.5 + o + 0.16 * (h1(vec2(x, y)) - 0.5), y + 0.5 + 0.16 * (h1(vec2(y, x)) - 0.5)) - g) * c; highp float q = 0.31 - dot(e, e); if (q > best) { best = q; D = -e; } }
float h_ = sqrt(best), u_ = vS.w > -1.2 ? 1.0 : -1.0; highp vec3 t1 = vec3(cos(vS.z), -sin(vS.z), 0.0), nn = vec3(sin(vS.z), cos(vS.z), 0.0) * u_; m.n = normalize(mix(m.n, normalize(uBr * (t1 * D.x + vec3(0.0, 0.0, D.y) + nn * (h_ + 0.12))), see)); m.col *= mix(0.86, 0.42 + 0.85 * h_ / 0.56, see) * (0.92 + 0.16 * h1(floor(g))); }
else { float s_; highp vec3 n_ = tails(vS.x, vS.y, vS.z, s_); m.n = normalize(uBr * mix(vec3(0.0, 0.0, 1.0), n_, see)); m.col *= mix(0.55, s_, see); m.rough = 0.6; }`}))),'the skins');
 }
 yield;
 const R=18.05,DOWN=23.8,OUTER=15.2,RHO=[2.98,4.6],OM=`const highp float R_ = ${R}, D_ = ${DOWN}, E_ = ${OUTER.toFixed(1)};
highp vec4 om(highp vec2 t, float door, highp float d, highp float o) { highp float rho = mix(${RHO[0]}, ${RHO[1].toFixed(1)}, clamp(o - 1.0, 0.0, 1.0)), y = D_ - rho, xc = sqrt((R_ + rho) * (R_ + rho) - y * y), b = atan(y, xc), l, a; highp vec2 p, n, p0, n0;
if (door < 0.5) { highp float lb = rho * b; l = t.y * (lb + R_ * (1.5708 + b)); if (l < lb) { a = l / rho; n = vec2(cos(a), -sin(a)); p = vec2(xc, -y) - rho * n; } else { a = 1.5708 - b + (l - lb) / R_; n = vec2(sin(a), -cos(a)); p = R_ * n; } a = t.x * 3.14159; n0 = vec2(sin(a), -cos(a)); p0 = R_ * n0; }
else { l = t.y * (rho * 1.5708 + E_ - xc); a = min(l / rho, 1.5708); n = vec2(cos(a), sin(a)); p = vec2(xc, -y) - rho * n + vec2(max(l - rho * 1.5708, 0.0), 0.0); n0 = vec2(0.0, 1.0); p0 = vec2(E_ * t.x, -D_); }
highp float k = clamp(o, 0.0, 1.0); n = normalize(mix(n0, n, k)); p = mix(p0, p, k) + n * d; return vec4(max(p.x, 0.0), p.y, n); }\n`;
 const open=(door,t)=>{const rho=RHO[1],y=DOWN-rho,xc=Math.sqrt((R+rho)**2-y*y),b=Math.atan2(y,xc);if(!door){const lb=rho*b,l=t*(lb+R*(Math.PI/2+b));return l<lb?xc-rho*Math.cos(l/rho):R*Math.sin(Math.PI/2-b+(l-lb)/R);}const l=t*(rho*Math.PI/2+OUTER-xc),a=Math.min(l/rho,Math.PI/2);return xc-rho*Math.cos(a)+Math.max(0,l-rho*Math.PI/2);};
 const share=[0,1].map(door=>{const n=256,a=[0];for(let i=0;i<n;i++)a.push(a[i]+open(door,(i+.5)/n));return u=>{const w=u*a[n];let i=0;while(i<n-1&&a[i+1]<w)i++;return(i+(w-a[i])/(a[i+1]-a[i]))/n;};});
 {
 const P=[],H=[],I=[],sheet=(nu,nv,f)=>{const at=P.length/3;for(let j=0;j<=nv;j++)for(let k=0;k<=nu;k++){const q=f(k/nu,j/nv);P.push(q[0],q[1],q[2]);H.push(...q.slice(3));if(j<nv&&k<nu){const a=at+j*(nu+1)+k;I.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2);}}};
 for(const door of[0,1]){for(const d of[1.75,-1.75])sheet(hi?40:22,hi?30:18,(a,b)=>{const w=Math.PI*(1+a),t=Math.pow(b,1.5);return[Math.cos(w),Math.sin(w),d,t,door?t:t,door,0];});for(const w of[Math.PI,2*Math.PI])sheet(1,60,(a,b)=>{const t=Math.pow(b,1.25);return[Math.cos(w),0,(a*2-1)*1.85,t,t,door,1];});}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aH',new THREE.Float32BufferAttribute(H,4));g.setIndex(I);
 add(new THREE.Mesh(g,FX.solid(set,rises({col:'#7c88ac',side:THREE.DoubleSide,rough:.55,wrap:.3,uniforms:{uFire,uBr},head:'#ifdef attribute\nattribute vec4 aH;\n#endif\nvarying highp vec4 vS; varying highp vec3 vM; uniform highp mat3 uBr; uniform highp vec4 uFire;',fhead:HASH+TAILS,
 move:OM.replace(/^[\s\S]*$/,'')+`{ highp vec4 q = om(aH.xy, aH.z, p.z, uFire.x); vS = vec4((aH.z < 0.5 ? 56.0 : 15.2) * aH.x, p.z, atan(-q.w * p.x, q.z * p.x) + (p.x < 0.0 ? 0.0 : 0.0), aH.w); vS.z = atan(q.z * p.x, q.w); n = aH.w > 0.5 ? vec3(0.0, 0.0, 1.0) : vec3(q.z * p.x, q.w, q.z * p.y) * sign(p.z); p = vec3(q.x * p.x, q.y, aH.w > 0.5 ? -0.95 : q.x * p.y - 0.3); vM = p; }`,body:`m.n = normalize(vN); if (vS.w > 0.5) { float s_, see = smoothstep(0.50, 0.20, length(fwidth(vM))); highp vec3 n_ = tails(vS.x, vS.y, vS.z, s_); m.n = normalize(uBr * mix(vec3(0.0, 0.0, 1.0), n_, see)); m.col = mix(m.col, vec3(0.309, 0.352, 0.527), 0.7) * mix(0.55, s_, see); m.open = 0.7; m.sun = 0.8; } else { if (dot(m.n, V) < 0.0) m.n = -m.n; m.col *= 0.9; m.open = 0.62; m.sun = 0.6; }`}))),'the bag',box);
 const m=box.children[box.children.length-1].material;m.vertexShader=m.vertexShader.replace('attribute vec4 aH;','attribute vec4 aH;\n'+OM);
 }
 yield;
 {
 const HEAD=[158,172,206],H=[],still=(x,y,z,rad,c,sh)=>{const q=inBox(x,y,z);H.push([q[0],q[1],q[2],rad,c,sh,255,0]);};
 for(const door of[0,1])for(const d of[2.15,-2.15]){const Q=door?OUTER:R+d,n=Math.floor((door?Math.PI:4*Math.PI)*Q*Q/.84),c=d>0?HEAD:[148,160,196];for(let i=0;i<n;i++){const w=i*2.39996%(2*Math.PI);if(!(w>Math.PI-.02&&w<2*Math.PI+.02))continue;const u=(i+.5)/n,t=door?Math.sqrt(u):Math.acos(1-2*u)/Math.PI;if(!hi&&t>.3&&!door&&(d>0&&-Math.cos(t*Math.PI)*.5+Math.sin(t*Math.PI)*Math.sin(w)*.87<-.2))continue;
 H.push([t,share[door](u),w,.56,c,255*(d>0? .55+.45*Math.min(1,.35+t):.62),door*100,d>0?200:60]);}}
 yield;const s0=M.s0,s1=M.s0+(M.faces[0][3]-1)*M.ds;for(const sg of[1,-1])for(const h of[HALF+.5,HALF+FAT-.5])for(let k=0;k<2;k++)for(let s=s0+k*.49;s<s1;s+=.98){if(sg>0&&Math.abs(s)<15.4||sg<0&&Math.abs(s-3)<3.5)continue;const q=on(s+(r()-.5)*.2,sg*h);still(q[0],q[1],-.3-k*.86,.56,sg>0?HEAD:[247,236,218],235);}
 const bg=A('bg');for(let b=0;b<bg.length/4-1;b++){const x=bg[4*b],y=bg[4*b+1],z=bg[4*b+2],Ro=bg[4*b+3],Ri=Ro-4.3;if(z<-.75*Ro)continue;const near_=Math.hypot(x+35,y-45)<(hi?150:105);if(near_)for(const Q of[Ro,Ri])for(let k=0;k<2;k++){const zz=-.3-k*.86,q=Math.sqrt(Math.max(.1,Q*Q-(zz-z)**2)),n=Math.floor(2*Math.PI*q/.95);for(let i=0;i<n;i++){const a=(i+k*.5)/n*2*Math.PI;still(x+q*Math.cos(a),y+q*Math.sin(a),zz,.56,HEAD,235);}}
 for(let i=0,n=0;i<900&&n<(near_?hi?300:230:110);i++){const u=K.unit(r),q=(Ri-1.6)*Math.cbrt(r()),p=[u[0]*q,u[1]*q,u[2]*q+z];if(p[2]>-.8||p[2]<-10.5||Math.hypot(p[0],p[1],p[2]-z)>Ri-1.5)continue;n++;still(x+p[0],y+p[1],p[2],.74,[243,176,76],255*(.55+.45*smooth(-10,-1,p[2])));}}
 yield;const e=FX.beads(set,H.length,rises({rough:.42,coat:.25,wrap:.3,thin:.25,uniforms:{uFire},head:`uniform highp vec4 uFire;`,move:`if (iAux.y < 0.9) { highp float w = P.z; highp vec4 q = om(P.xy, step(0.2, iAux.y), iAux.z > 0.5 ? 2.15 : -2.15, uFire.x); if (q.x < 0.25) on = 0.0; float h_ = fract(sin(dot(P.xz, vec2(91.7, 37.3))) * 4373.0) - 0.5, g_ = fract(h_ * 71.0 + 9.0) - 0.5; P = vec3(q.x * cos(w) + 0.2 * h_, q.y + 0.2 * g_, q.x * sin(w) - 0.3 + 0.15 * h_); }`},true));
 e.traverse(o=>{if(o.material)o.material.vertexShader=o.material.vertexShader.replace('uniform highp vec4 uFire;','uniform highp vec4 uFire;\n'+OM);});
 const zOf=h=>h[6]>200?h[2]:(h[6]>50?OUTER*h[1]:18*Math.sin(Math.PI*h[1]))*Math.sin(h[2]);for(const h of H)h.push(zOf(h));yield;H.sort((p,q)=>q[8]-p[8]);yield;
 for(let i=0;i<H.length;i++){const h=H[i];e.at.iPos.set(h.slice(0,4),4*i);e.at.iCol.set([...vary(h[4],.18),0],4*i);e.at.iAux.set([h[5],h[6],h[7],0],4*i);if(i%48===47)yield;}add(e,'heads',box);
 }
 yield;
 const REC=[];for(let i=0;i<rec.length;i+=8)REC.push(Array.from(rec.slice(i,i+8)));const near=REC.filter(q=>Math.hypot(q[0]+40,q[2]+8)<20.2),back_=(q,v)=>{const[x,y,z,w]=[-q[4],-q[5],-q[6],q[7]],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return[v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a];};
 const first=REC[0],cut0=back_(first,[0,0,1]),cut1=back_(first,[1,0,0]);
 {
 const sv=A('sv'),sn=A('sn'),si=A('si'),G=n=>{const[v0,m,i0,k,big]=M.shapes[M.names.indexOf(n)],g=new THREE.BufferGeometry(),p=new Float32Array(3*m),a=new Uint8Array(4*m),cl=new Float32Array(3*m);for(let i=0;i<3*m;i++)p[i]=sv[3*v0+i]/32767*big;for(let i=0;i<m;i++){const x=p[3*i],y=p[3*i+1],z=p[3*i+2],out=(sn[3*(v0+i)]*x+sn[3*(v0+i)+2]*z)/127/(Math.hypot(x,z)+.5),o=clamp(.62+.38*out,.15,1)*(.45+.55*smooth(1.5,9,y));a.set([102,0,o*255,clamp(o*1.1,0,1)*235],4*i);for(let c=0;c<3;c++)cl[3*i+c]=tier(n==='nmda',y,c)**2;}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(sn.slice(3*v0,3*(v0+m)),3,true));g.setAttribute('aMat',new THREE.BufferAttribute(a,4,true));g.setAttribute('color',new THREE.BufferAttribute(cl,3));g.setIndex(new THREE.BufferAttribute(si.slice(i0,i0+k),1));return g;};
 let mat=null;for(const[k,n,tone]of[[0,'ampa','#f0b096'],[1,'nmda','#d6869c']]){const l=REC.filter(q=>q[3]===k);if(!l.length)continue;const g=FX.inst(G(n),l.length),c=lin(tone);l.forEach((q,i)=>{g.attributes.iPos.array.set([q[0],q[1],q[2],1],4*i);g.attributes.iQuat.array.set(q.slice(4),4*i);g.attributes.iTint.array.set([...fog(c,q[2],1).map(sq),255],4*i);});
 const V3=v=>`vec3(${v.map(e=>e.toFixed(5)).join(', ')})`;
 mat=mat||FX.solid(set,rises({geo:g,coat:.18,thin:.3,wrap:.4,uniforms:{uFire,uBr},head:'uniform highp vec4 uFire; varying highp vec3 vM; varying highp float vUp, vOwn, vCut; uniform highp mat3 uBr;',move:`vOwn = uFire.z * step(distance(at.xz, vec2(-40.0, -8.0)), 20.2); vUp = p.y; { float w = smoothstep(1.0, 4.5, p.y) * smoothstep(10.5, 7.5, p.y), a = 0.30 * vOwn * w; p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz; p.xz *= 1.0 + vOwn * (0.13 * w + 0.22 * smoothstep(2.5, -1.0, p.y)); p.y -= 0.5 * vOwn * smoothstep(3.0, 12.0, p.y); } vCut = 0.0; if (distance(at.xz, vec2(${first[0].toFixed(4)}, ${first[2].toFixed(4)})) < 0.05) { highp vec3 z_ = ${V3(cut0)}; highp float d = dot(p, z_) - ${(-.2-first[2]).toFixed(4)} - 7.0 * smoothstep(2.6, 4.8, p.y); if (d > 0.0) { p -= z_ * d; vCut = 1.0; } } vM = p;`,
 body:SETS.br_syn.knobs(.13)+`if (vCut > 0.5) { highp float l = dot(vM, ${V3(cut1)}), y = vM.y, w_ = mix(0.42, 1.35, smoothstep(1.2, 3.2, y)) + vOwn * 0.55 * smoothstep(3.0, 1.0, y) + 0.35 * smoothstep(-0.8, -2.4, y), in_ = smoothstep(0.14, -0.14, abs(l) - w_); m.n = normalize(uBr * vec3(0.0, 0.0, 1.0) + 0.35 * uBr[0] * sin(l * 5.2 + 0.7 * sin(y))); m.col *= 0.80 + 0.30 * cos(l * 5.2 + 0.7 * sin(y)); m.open = 0.8; m.sun = 0.8; m.col = mix(m.col, vec3(0.020, 0.024, 0.055), in_); m.emi += vec3(0.30, 0.42, 0.62) * (in_ * vOwn * 0.45); }
m.emi += (m.col + 0.04) * vec3(1.0, 0.62, 0.22) * (vOwn * (0.12 + 0.75 * smoothstep(9.0, 4.0, vUp) * smoothstep(2.0, 4.0, vUp)));`}));
 add(new THREE.Mesh(g,mat),n);}
 }
 yield;
 {
 const N=hi?520:360,SALT=3*(hi?22:14),dock=[],sv=A('sv');
 const seat=(q,a)=>{if(Math.sin(a)<.1)return 3.5;const[v0,m,,,big]=M.shapes[M.names.indexOf(q[3]?'nmda':'ampa')],d=back_(q,[Math.cos(a),0,Math.sin(a)]);let e=3.5;for(let i=0;i<m;i++){const x=sv[3*(v0+i)]/32767*big,y=sv[3*(v0+i)+1]/32767*big,z=sv[3*(v0+i)+2]/32767*big;if(Math.abs(y-6.1)>.9)continue;const f=x*d[0]+z*d[2];if(f>e&&Math.abs(x*d[2]-z*d[0])<.9)e=f;}return e+.1;};for(const q of near){const p=inBox(q[0],q[1],q[2]),yaw=2*Math.atan2(q[5],q[7]);for(let j=0;j<4;j++){const a=yaw+Math.PI/4+j*Math.PI/2;const e=seat(q,a);dock.push([p[0]+e*Math.cos(a),p[1]+6.1,p[2]+e*Math.sin(a)]);}}
 const e=FX.beads(set,N+SALT,rises({rough:.4,glow:.9,minPx:1.1,uniforms:{uFire,uGo},head:'#ifdef attribute\nattribute vec4 aGo;\n#endif\nuniform highp vec4 uFire, uGo;',move:`{ highp float a = iAux.x * 6.2832, b = iAux.y * 6.2832; highp vec3 jig = vec3(sin(uT * 2.1 + a * 3.0), sin(uT * 1.7 + b * 2.0), sin(uT * 2.6 + a + b)); shade = 1.0;
if (aGo.w < 1.5) { highp float t = uGo.x - iAux.z * 1.7, a1 = smoothstep(0.0, 0.6, t), a2 = smoothstep(0.45, 0.8, t), rest = step(0.5, aGo.w); highp vec3 bag = P, neck = vec3(bag.x * 0.22, -15.0, bag.z * 0.22), low = vec3(bag.x * 0.24, -26.0, bag.z * 0.24); highp float a3 = mix(1.0 - exp(-1.1 * max(t - 0.7, 0.0)), smoothstep(0.7, 2.2, t), rest);
P = mix(mix(mix(bag, neck, a1), low, a2), aGo.xyz, a3) + jig * mix(mix(0.42, 2.2, a3), 0.12, rest * a3); float gone = mix(smoothstep(3.6, 1.8, t), smoothstep(6.6, 6.0, uGo.x), rest); r *= clamp(t > 0.0 ? gone : 1.0, 0.0, 1.0) * mix(1.0, uGo.y, step(8.0, uGo.x)); if (uGo.x >= 8.0) P = bag + jig * 0.42; lit *= 1.0 + 1.2 * rest * a3; r *= mix(1.0, uGo.z, step(0.001, a1)); }
else { highp float s = fract(iAux.x * 7.31 + iAux.y * 3.77), f = fract(uT * (0.30 + 0.26 * s) + iAux.z), g1 = smoothstep(0.0, 0.34, f), g2 = clamp((f - 0.34) / 0.11, 0.0, 1.0), g3 = clamp((f - 0.45) / 0.55, 0.0, 1.0); highp vec3 c = aGo.xyz; P = f < 0.34 ? c + vec3(cos(a) * 9.0 * (1.0 - g1), mix(8.0 + 3.0 * sin(b), 2.0, g1), abs(sin(a)) * 7.0 * (1.0 - g1) + 1.75) : f < 0.45 ? c + vec3(0.0, mix(2.0, -4.5, g2), 1.75) : c + vec3(cos(a) * (0.20 + 0.80 * iAux.y) * 15.0 * pow(g3, 0.62), -4.5 - (8.0 + 12.0 * s) * pow(g3, 0.62), 1.75 + abs(sin(a)) * 9.0 * g3); P += jig * (0.12 + 0.9 * g3); r *= uFire.z * smoothstep(0.0, 0.08, f) * smoothstep(1.0, 0.45, g3); lit *= smoothstep(1.0, 0.3, g3); }
if (r < 0.03) on = 0.0; }`},true));
 const go=new THREE.InstancedBufferAttribute(new Float32Array(4*(N+SALT)),4);e.geometry.setAttribute('aGo',go);
 for(let i=0;i<N;i++){const u=K.unit(r),q=14.0*Math.cbrt(r()),rest=i<dock.length;e.at.iPos.set([u[0]*q,u[1]*q,-Math.abs(u[2]*q)-.5,.74],4*i);e.at.iCol.set([...vary([243,176,76],.2),60],4*i);e.at.iAux.set([r()*255,r()*255,(rest? .15+.5*r():r())*255,255],4*i);const w=r()*6.2832,d=8+46*Math.sqrt(r());go.array.set(rest?[...dock[i],1]:[d*Math.cos(w),-UP+(r()-.5)*15,-Math.abs(d*Math.sin(w))*.8+4,0],4*i);}
 for(let i=N;i<N+SALT;i++){const p=i%4?first:near[i%near.length],q=inBox(p[0],p[1],p[2]);e.at.iPos.set([0,0,0,.44],4*i);e.at.iCol.set([214,236,255,150],4*i);e.at.iAux.set([r()*255,r()*255,r()*255,255],4*i);go.array.set([...q,2],4*i);}add(e,'messenger',box);
 }
 const m4=new THREE.Matrix4(),TA=Math.tan(12*Math.PI/180);
 const eye_=new THREE.Vector3(),rise=()=>{L.g.updateMatrix();const e=m4.copy(L.g.matrix).invert().elements,w=L.g.matrix.elements,
 U=RISE.u,a=PG.u.uPga.value,row=i=>[e[i],e[4+i],e[8+i],e[12+i]],X=row(0),Y=row(1),Z=row(2);U.uZ.value.set(...Z);U.uDir.value.set(w[8]+TA*w[4],w[9]+TA*w[5],w[10]+TA*w[6]);U.uKu.value.set(...X.map((v,i)=>v*a.z/1e3+(i===3?a.x:0)));U.uKv.value.set(...Y.map((v,i)=>-(v-TA*Z[i])*a.w/1e3+(i===3?a.y:0)));};
 const SPOT=[on(-15,UP+13.5),on(19.5,3)].map((q,i)=>new THREE.Vector3(q[0],q[1],i?-3:-1));
 BR.free(THREE,set.group);return Object.assign(set,{
 spot:(i,v)=>{L.g.updateWorldMatrix(true,false);return v.copy(SPOT[i]).applyMatrix4(L.g.matrixWorld);},
 mood:SETS.br_block.mood,params:{},
 update(S){
 L.put(S);if(!L.on)return;const t=FX.u.uT.value%13;uBr.value.setFromMatrix4(m4.makeRotationFromQuaternion(L.g.quaternion));
 const lw=L.lw,x=smooth(-6.66,-6.95,lw),gate=smooth(-6.90,-6.99,lw);uFlat.value.set(.02+.98*x,1.2*(1-x),1-smooth(-6.74,-7.0,lw));if(x<1)rise();if(lw<-6.625){L.g.updateMatrix();eye_.set(0,0,NETKIT.seat()).applyMatrix4(m4.copy(L.g.matrix).invert());uSeen.value.set(eye_.x,eye_.y,eye_.z,x>0?1:0);}uDusk.value=.45*smooth(-6.72,-7.05,L.lw);for(const m of L.g.children)m.visible=lw<-6.625;
 uFire.value.set(smooth(1.6,2.4,t)+smooth(2.4,3.6,t)-smooth(9.6,10.6,t)-smooth(10.6,11.4,t),0,smooth(5.2,6.0,t)*(1-smooth(8.6,9.6,t)),0).multiplyScalar(gate);uGo.value.set(t<11.2?Math.min(7.9,Math.max(0,t-2.8)):8.5,smooth(11.3,12.7,t),gate,0);if(t<1.6)uGo.value.set(0,1,gate,0);
 },
 });
};
SETS.br_syn.strand=(q,turn,step,sides)=>{
 const n=q.length/3,end=(n-1)*2.75,m=Math.ceil((end+2.21+2.2)/step-1e-9),nor=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],at=(i,c)=>q[3*i+c]/100;
 const D=Array.from({length:n},(_,i)=>{const a=Math.max(0,i-1),b=Math.min(n-1,i+1);return nor([0,1,2].map(c=>at(b,c)-at(a,c)));}),R=new Float32Array(m*sides),p=new Float32Array(3*m*sides),w=new Float32Array(3*m*sides),ix=[],F=[];let x=null;
 for(let i=0;i<m;i++){const u=-2.2+i*step,s=Math.max(0,Math.min(end,u))/2.75,k=Math.min(n-2,Math.floor(s)),f=s-k,d=nor([0,1,2].map(c=>D[k][c]*(1-f)+D[k+1][c]*f)),over=u<0?u:Math.max(0,u-end);if(!x){const a=d.map(Math.abs),k=a.indexOf(Math.min(...a));x=cross(d,[0,1,2].map(c=>+(c===k)));}const l_=x[0]*d[0]+x[1]*d[1]+x[2]*d[2];x=nor(x.map((v,c)=>v-d[c]*l_));F.push([[0,1,2].map(c=>at(k,c)*(1-f)+at(k+1,c)*f+d[c]*over),x,cross(d,x),d]);
 for(let j=0;j<sides;j++){let e=0;const a=j*2*Math.PI/sides,k0=Math.trunc(u/2.75);for(let b=Math.max(0,k0-2);b<Math.min(n,k0+4);b++){const h=u-b*2.75,g=a-turn-b*2.909,o=1.6*Math.cos(g),r=2.35**2-h*h-(1.6*Math.sin(g))**2;if(r>0&&o+Math.sqrt(r)>0)e+=(o+Math.sqrt(r))**5;}R[i*sides+j]=Math.max(e**.2,.5);}}
 for(let i=0;i<m;i++)for(let j=0;j<sides;j++){const[o,x,y,d]=F[i],v=i*sides+j,a=j*2*Math.PI/sides,c=Math.cos(a),s=Math.sin(a),i0=Math.max(0,i-1),i1=Math.min(m-1,i+1),du=(R[i1*sides+j]-R[i0*sides+j])/((i1-i0)*step),da=(R[i*sides+(j+1)%sides]-R[i*sides+(j+sides-1)%sides])/(4*Math.PI/sides)/Math.max(R[v],.8);const N=nor([0,1,2].map(k=>x[k]*c+y[k]*s-(y[k]*c-x[k]*s)*da-d[k]*du));for(let k=0;k<3;k++){p[3*v+k]=o[k]+(x[k]*c+y[k]*s)*R[v];w[3*v+k]=N[k];}if(i<m-1){const b=i*sides+(j+1)%sides;ix.push(v,b,v+sides,b,b+sides,v+sides);}}
 const last=(m-1)*sides;for(let j=2;j<sides;j++)ix.push(0,j,j-1,last,last+j-1,last+j);return{n:m*sides,p,w,i:ix};
};
SETS.br_syn.rod=(q,rad,sides)=>{
 const n=q.length/3,N=n+1,at=(i,c)=>q[3*i+c]/100,p=new Float32Array(3*(N*sides+1)),w=new Float32Array(p.length),ix=[],nor=v=>{const l=Math.hypot(v[0],v[1],v[2])||1e-12;return[v[0]/l,v[1]/l,v[2]/l];},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];let t,a,b;
 for(let i=0;i<N;i++){const cap=i===n,k=Math.min(i,n-1),i0=Math.max(0,k-1),i1=Math.min(n-1,k+1);if(!cap){t=nor([0,1,2].map(c=>at(i1,c)-at(i0,c)));a=nor(cross(t,[.31,.2,.93]));b=cross(t,a);}const r=cap?rad*.74:rad,on=cap?rad*.62:0;
 for(let j=0;j<sides;j++){const g=j*2*Math.PI/sides,c=Math.cos(g),s=Math.sin(g),v=3*(i*sides+j),e=[0,1,2].map(k_=>a[k_]*c+b[k_]*s),m=cap?nor(e.map((x,k_)=>x*.74+t[k_]*.62)):e;for(let k_=0;k_<3;k_++){p[v+k_]=at(k,k_)+t[k_]*on+e[k_]*r;w[v+k_]=m[k_];}if(i<N-1){const A=i*sides+j,B=i*sides+(j+1)%sides;ix.push(A,B,A+sides,B,B+sides,A+sides);}else ix.push(i*sides+j,i*sides+(j+1)%sides,N*sides);}}
 for(let k=0;k<3;k++){p[3*N*sides+k]=at(n-1,k)+t[k]*rad*.98;w[3*N*sides+k]=t[k];}return{n:N*sides+1,p,w,i:ix};
};
SETS.br_syn.knobs=k=>`{ highp float px_ = length(fwidth(vM)); float see = ${k.toFixed(2)} * smoothstep(0.60, 0.22, px_); if (see > 0.01) { highp vec3 q = vM * 5.1, s = q + 1.6 * sin(q.yzx * 0.63 + 1.0), S = sin(s), C = cos(s), g = C * C.yzx - S.zxy * S; float f = dot(S, C.yzx); ${BR.hi?'highp vec3 q2 = vM.zxy * 10.7, s2 = q2 + 1.4 * sin(q2.yzx * 0.57), S2 = sin(s2), C2 = cos(s2); g += 0.55 * (C2 * C2.yzx - S2.zxy * S2).yzx; f += 0.4 * dot(S2, C2.yzx);':''} g = uBr * g; m.n = normalize(m.n - see * (g - m.n * dot(g, m.n))); m.col *= 1.0 + 0.5 * see * f; m.open *= 1.0 - 0.6 * see * max(-f, 0.0); } }\n`;
SETS.br_syn.file=()=>(BR.hi?'br_near':'br_near_s');
SETS.br_syn.world={unit:1e-9,at:BR.of(...BR.T),q:BR.q,lw:[-6.1,-6.22,-99,-99]};
SETS.br_syn.prep=ms=>{const a=MODELS.prep('br_syn',ms),b=MODELS.prep(SETS.br_syn.file(),ms);return a&&b;};
SETS.net_touch=inSlices(function*(K){const it=SETS.net_touch.bits(K);if(late())yield;let r;if(late())yield;while(!(r=it.next()).done);if(late())yield;return r.value;});
SETS.net_touch.bits=function*(K){
 const{THREE}=K,set=K.newSet('net_touch'),L=TRIP.level(set,SETS.net_touch.world),G=BR.cel('cdk5live','neuron'),H=G.head,M=MODELS.meta('br_cell'),U=NETKIT.uni(),pos=SETS.br_cell.touch(),n=pos.length/3,W=G.array('way'),from=G.array('from'),nw=W.length/4,rnd=NETKIT.dice(5);
 const own=k=>[M.soma[0]-(W[4*k]-H.at[0])/H.unit,M.soma[1]+(W[4*k+1]-H.at[1])/H.unit,M.soma[2]-(W[4*k+2]-H.at[2])/H.unit],P=[];for(let k=0;k<nw;k++){P.push(own(k));if(k%1500===1499)yield true;}yield true;
 const next=k=>W[4*k+3],gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),dn=new Float32Array(nw),many=new Uint16Array(nw),kids=new Uint16Array(nw);for(let k=1;k<nw;k++){dn[k]=dn[next(k)]+gap(P[k],P[next(k)]);kids[next(k)]++;if(k%2500===2499)yield true;}yield true;
 for(let i=0;i<n;i++)for(let k=from[i];;k=next(k)){many[k]++;if(k===0){if(i%150===149)yield true;break;}}
 const V=i=>[pos[3*i],pos[3*i+1],pos[3*i+2]],far=new Float32Array(n);let most=0;for(let i=0;i<n;i++){far[i]=dn[from[i]]+gap(V(i),P[from[i]]);most=Math.max(most,far[i]);}
 yield true;
 const seen=new Uint8Array(nw),ways=[],order=Array.from({length:n},(_,i)=>i).sort((a,b)=>far[b]-far[a]);seen[0]=1;
 let far1=0;for(const i of order){if(++far1%120===0)yield true;const Q=[];let k=from[i];if(seen[k])continue;while(!seen[k]){seen[k]=1;const l=Q[Q.length-1];if(!Q.length||gap(P[l],P[k])>5||kids[k]>1)Q.push(k);k=next(k);}Q.push(k);if(Q.length>1)ways.push(Q.reverse());}
 const hairs=Q=>{const m=many[Q[1]];return m>70?5:m>25?3:m>8?2:1;};let total=n;for(const Q of ways)total+=hairs(Q)*(Q.length-1);yield true;
 FX.of(set).fog(4.2,.05);
 const HEAD='uniform vec4 uSee;',uSee={value:new THREE.Vector4(1,1,0,0)},more={uSee},rad=k=>.30*Math.pow(many[k],.40),WARM=['#ffd596','#ffc27a','#ffe6bf','#f9b56c'],end=new Int32Array(total),when=d=>.62*Math.pow(d/most,.8);
 const th=NETKIT.silk(set,total,U,{sub:1,mid:true,base:.5,sheen:.9,lit:.7,uniforms:more,head:HEAD,move:'{ float ch = uNet.w * iSee, w9 = uSee.x * (1.0 + 1.6 * ch); wa *= w9; wb *= w9; light = min(1.0, light + 0.5 * ch); float q9 = fract(mix(iMid.y, iMid.z, k) * 3.0 + uSee.z) - 0.5, wv = exp(-70.0 * q9 * q9) * (1.0 - uNet.w) * uSee.w; light += 1.5 * wv; col = mix(col, vec3(0.62, 0.86, 1.0), 0.85 * wv); wa *= 1.0 + 0.9 * wv; wb *= 1.0 + 0.9 * wv; }',last:'D = P + V * ((26.0 + iMid.x * 14.0) * sc);'});let at=0;
 yield true;let done=0;for(const Q of ways){
 if((done+=hairs(Q)*Q.length)>160){done=0;yield true;}const N=hairs(Q),pts=Q.map(k=>P[k]);
 for(let n=0;n<3;n++)for(let j=1,l=pts[0];j<pts.length-1;j++){const p=pts[j];pts[j]=[0,1,2].map(c=>.5*p[c]+.25*(l[c]+pts[j+1][c]));l=p;}
 for(let h=0;h<N;h++){
 const a0=2*Math.PI*(h/N+.1*rnd()),off=Q.map((k,j)=>{const r=N<2?0:rad(k)*.62*(.75+.30*Math.sin(2.4*h+dn[k]/21)),a=a0+dn[k]/34,T=[0,1,2].map(c=>pts[Math.min(j+1,pts.length-1)][c]-pts[Math.max(0,j-1)][c]),l=Math.hypot(...T)||1,t=T.map(v=>v/l),u=[t[1],-t[0],0],ul=Math.hypot(...u)||1,x=u.map(v=>v/ul),y=[t[1]*x[2]-t[2]*x[1],t[2]*x[0]-t[0]*x[2],t[0]*x[1]-t[1]*x[0]];return x.map((v,c)=>r*(Math.cos(a)*v+Math.sin(a)*y[c]));}),a=at;
 at=NETKIT.lay(th,at,{pts,off,w:1,col:WARM[Math.floor(rnd()*4)],light:.35+.35*rnd(),when:Math.min(.6,when(dn[Q[0]])),seed:rnd(),mid:[0,0,0,0]});
 for(let j=0;j<Q.length-1;j++){const w=k=>rad(k)/Math.sqrt(N)*.62;th.at.iA[4*(a+j)+3]=w(Q[Math.max(1,j)])*(j?1:.2);th.at.iB[4*(a+j)+3]=w(Q[j+1]);th.at.iMid.set([Math.min(255,255*(1.5+2.6*rad(Q[j+1]))/14),255*dn[Q[j]]/most,255*dn[Q[j+1]]/most,0],4*(a+j));end[a+j]=Q[j+1];}
 }
 }
 yield true;
 for(let i=0;i<n;i++){if(i%150===149)yield true;const a=at;at=NETKIT.lay(th,at,{pts:[P[from[i]],V(i)],w:.20,col:'#ffdca6',light:.4,when:Math.min(.6,when(far[i])),seed:.3,mid:[255*2/14,255*dn[from[i]]/most,255*far[i]/most,0]});end[a]=-1-i;}yield true;
 const pe=NETKIT.pearls(set,n,U,{uniforms:more,head:HEAD,key:1,shine:.6,lit:.8,move:'r *= uSee.y * (1.0 + 1.2 * iAux.y * uNet.w);',last:'D += F * (41.0 * length(W[0].xyz));'});yield true;for(let i=0;i<n;i++){if(i%200===199)yield true;NETKIT.pearl(pe,i,V(i),.72+.25*rnd(),FX.lin(['#a9c8ff','#c3d6ff','#8fb4f2'][Math.floor(3*rnd())]),.35,Math.min(.66,when(far[i])),0,0);}yield true;
 L.g.add(th,pe);let was='',kept=0,one=-1,m1=null;
 const mat=new THREE.Matrix4(),_p=new THREE.Vector3(),right=i=>{const p=V(i);return Math.hypot(p[0]-P[0][0]-52,p[1]-P[0][1]+6,.3*(p[2]-P[0][2]));},shown=order.reduce((b,i)=>(right(i)<right(b)?i:b),0),WARM1=FX.lin('#ffd596'),COLD1=FX.lin('#c3d6ff'),plates={key:'touch',mode:'near',n:2,all:62,a:0,dt:0,name:i=>(i?'one touch':'the cell\'s body'),what:i=>(i?'another cell meets it here':'every touch is felt here'),col:i=>(i?COLD1:WARM1),at(i,to){const k=one>=0?one:shown,q=i>1?V(Math.floor((i-2)*n/60)):i?V(k):P[0];_p.set(q[0],q[1],q[2]).applyMatrix4(m1);to[0]=_p.x;to[1]=_p.y;to[2]=_p.z;to[3]=(i?1.6*uSee.value.y:9)*m1.size;}};
 function choose(sel){if(sel===was)return;was=sel;const i=/^touch:\d+$/.test(sel)?+sel.slice(6):-1;one=i>=0&&i<n?i:-1;plates.key='touch|'+one;if(one<0){kept=0;return;}kept=1;const mine=new Set();for(let k=from[i];k;k=next(k))mine.add(k);const w=U.uNet.value.w;NETKIT.choose(U,pe,th,k=>k===i,k=>end[k]===-1-i||mine.has(end[k]));U.uNet.value.w=w;}
 return Object.assign(set,{
 params:{net_touch:0,net_node:0,net_link:0,net_sel:''},U,pos,n,pe,th,far,near:.012,nameOf:i=>'touch:'+i,facts:{all:H.incoming,shown:n},
 update(S,t,dt){
 const a=S.net_touch||0;if(!L.put(S)||a<=0){L.g.visible=false;return;}FX.of(set).uMelt.value=a;choose(S.net_sel||'');
 const u=U.uNet.value,h=Math.min(.1,dt||.016),w=Math.pow(10,L.lw+6.30);u.x=S.net_node;u.y=S.net_link;u.z=.10;u.w+=Math.max(-h/.3,Math.min(h/.3,kept-u.w));uSee.value.x=Math.max(.26,Math.min(2.2,Math.pow(w/260,w<260? .95:.55)));uSee.value.y=Math.max(.45,Math.min(5.0,Math.pow(w/170,.82)));m1=NETKIT.say.from(L.g,mat);plates.a=a*S.net_link*(w>90?1:0);plates.dt=h;uSee.value.z=t*.42%1;uSee.value.w=Math.max(0,Math.min(1,2*S.net_link-1));NETKIT.say.show(plates);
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
 return{TRIP,net:'synapse',fill:[.5,3],front:45,bend,mid:bend(5,0,20),world:SETS.net_small.world};
};
SETS.net_small.world=Object.assign({},SETS.br_syn.world,{lw:[-5.35,-5.6,-7.62,-7.8]});
SETS.net_small.prep=ms=>MODELS.prep('br_syn',ms);
SETS.net_regions=inSlices(function*(K){const it=SETS.net_regions.bits(K);if(late())yield;let r;if(late())yield;while(!(r=it.next()).done);if(late())yield;return r.value;});
SETS.net_regions.bits=function*(K){
 const{THREE}=K,set=K.newSet('net_regions'),L=TRIP.level(set,SETS.net_regions.world),D=MODELS.meta('net_regions'),Q=MODELS.arr('net_regions','str'),who=MODELS.arr('net_regions','who'),B=MODELS.arr('net_regions','ball'),N=D.n,ns=who.length,nb=B.length/3,U=NETKIT.uni(),rnd=NETKIT.dice(7),BRAIN=GL.sets.organs_brain,sm=x=>(x<=0?0:x>=1?1:x*x*(3-2*x));
 const H=new THREE.Group();H.matrixAutoUpdate=false;L.g.add(H);FX.of(set).gain(1,1,.5,1).fog(9,.05);yield true;
 const uSpot={value:new THREE.Vector4(...BRAIN.site,0)},uSpotC={value:new THREE.Vector3(1,.62,.2)};
 const{geo,far,fine,col,rel}=BRAIN.shape(),RING=8,GA=geo.attributes,kindAt=GA.aKind.array,openAt=GA.aBake.array,posAt=GA.position.array,box=geo.userData.box;
 const rings=function*(ix,keep){const n=ix.length/3,of=new Uint8Array(n),start=new Uint32Array(33),S=BRAIN.site,k=box[1].map(x=>x/65535);for(let t=0;t<n;t++){const v=ix[3*t];if(keep(v)){of[t]=1+Math.min(30,Math.hypot(box[0][0]+k[0]*posAt[3*v]-S[0],box[0][1]+k[1]*posAt[3*v+1]-S[1],box[0][2]+k[2]*posAt[3*v+2]-S[2])/RING|0);start[of[t]+1]++;}if(t%4500===4499)yield true;}
 for(let i=1;i<33;i++)start[i]+=start[i-1];const at=start.slice(),I=new Uint16Array(3*start[32]);for(let t=0;t<n;t++){if(of[t]){const q=3*at[of[t]]++;I[q]=ix[3*t];I[q+1]=ix[3*t+1];I[q+2]=ix[3*t+2];}if(t%12000===11999)yield true;}return{I,start:Array.from(start.subarray(1),v=>3*v)};};
 if(!geo.userData.rings){const o=yield*rings(fine,()=>true);fine.set(o.I);geo.index.needsUpdate=true;geo.userData.rings=o.start;yield true;}
 const folds=v=>kindAt[4*v]!==1&&kindAt[4*v]!==2,near=yield*rings(fine,v=>folds(v)&&openAt[4*v]>95),wall=far.filter((v,i)=>folds(far[i-i%3]));yield true;
 const part=function*(ix,both){const n=ix.length,at=new Int32Array(GA.position.count).fill(-1),I=new Uint16Array(both?2*n:n),of=[],o=new THREE.BufferGeometry();for(let i=0;i<n;i++){const v=ix[i];if(at[v]<0){at[v]=of.length;of.push(v);}I[i]=at[v];if(i%30000===29999)yield true;}if(both)for(let i=0;i<n;i+=3){I[n+i]=I[i];I[n+i+1]=I[i+2];I[n+i+2]=I[i+1];}yield true;
 o.setIndex(new THREE.BufferAttribute(I,1));o.userData={...geo.userData,rings:null};for(const k in GA){const a=GA[k],w=a.itemSize,A=new a.array.constructor(of.length*w);const from=a.array;for(let i=0;i<of.length;i++){const p=i*w,q=of[i]*w;for(let c=0;c<w;c++)A[p+c]=from[q+c];if(i%8000===7999)yield true;}o.setAttribute(k,new THREE.BufferAttribute(A,w,a.normalized));yield true;}return o;};
 const g=[yield*part(near.I),yield*part(wall,true)];
 const glass=(()=>{
 const make=back=>{const uMind={value:new THREE.Vector4(back,0,0,1)},m=new THREE.Mesh(g[back],FX.glass(set,{geo:g[back],uv:true,near:1,cover:back?1:0,edge:back?1:.62,shine:0,uniforms:{uMind,uSpot,uSpotC,uFurrow:{value:col},uFold:{value:rel}},head:'uniform vec4 uMind, uSpot; varying highp float vD; varying highp vec3 vM;',fhead:'uniform sampler2D uFurrow, uFold; uniform vec3 uSpotC;',move:`vD = distance(p, vec3(${BRAIN.site.map(x=>x.toFixed(3))})); vM = p; p -= normalize(p) * uMind.x;`,
 body:`if (uMind.x < 0.5 && vD > uMind.y) discard;
{ bool flat9 = uMind.x > 0.5 && dot(m.n, V) > 0.0; if (flat9 && vD > uMind.y) discard; vec3 q1 = dFdx(vP), q2 = dFdy(vP); vec2 u1 = dFdx(vUv), u2 = dFdy(vUv);
if (flat9) { float e = 1.0 - dot(m.n, V); m.col = vec3(0.0); m.emi = vec3(0.009, 0.012, 0.020) * uMind.z / (e * e + 0.1); } else { vec3 nn = m.n * (uMind.x > 0.5 ? -1.0 : 1.0), c = texture2DGradEXT(uFurrow, vUv, u1, u2).rgb; vec2 h = texture2DGradEXT(uFold, vUv, u1, u2).rg * 2.0 - 1.0; vec3 a9 = cross(q2, nn), b9 = cross(nn, q1), tu = a9 * u1.x + b9 * u2.x, tv = a9 * u1.y + b9 * u2.y; float iv = inversesqrt(max(max(dot(tu, tu), dot(tv, tv)), 1e-20)); m.n = normalize(nn - (tu * h.x + tv * h.y) * iv * 0.8);
float rim = 1.0 - abs(dot(nn, V)); rim = 0.12 + 0.88 * rim * rim; float e = 1.0 - abs(dot(m.n, V)), e3 = e * e * e, dark = 1.0 - dot(c * c, vec3(0.6, 0.3, 0.1)), key = max(dot(m.n, uKey), 0.0); vec3 wr = 2.0 * dot(m.n, V) * m.n - V; float gl = exp2(60.0 * (dot(wr, vec3(-0.300, 0.620, 0.725)) - 1.0));
m.col = vec3(0.0); m.emi = uMind.x > 0.5 ? vec3(0.007, 0.009, 0.015) + vec3(0.024, 0.034, 0.054) * (0.35 * key + 0.7 * e3) * (0.4 + 0.6 * m.open) : vec3(0.30, 0.44, 0.66) * (0.62 * e3 * rim + 0.04 * gl) + vec3(0.012, 0.018, 0.030) * dark * e;
if (uSpot.w > 0.0) { float q9 = length(vM - uSpot.xyz) / uSpot.w; m.emi += uSpotC * exp(-q9 * q9) * (uMind.x > 0.5 ? 0.10 + 0.25 * e3 : 0.10 + 0.75 * e * e + 0.30 * gl); }
m.emi *= uMind.z / (e * e + 0.1); } }`}));m.frustumCulled=false;m.name=back?'glass brain, far wall':'glass brain, edge';m.renderOrder=back?41:48;m.u=uMind.value;H.add(m);if(back){const q=m.material.clone();q.uniforms=m.material.uniforms;q.colorWrite=false;q.depthWrite=true;set.mats.push(q);const front=new THREE.BufferGeometry();for(const k in g[1].attributes)front.setAttribute(k,g[1].attributes[k]);front.setIndex(g[1].index);front.userData=g[1].userData;front.setDrawRange(0,g[1].index.count/2);const w=new THREE.Mesh(front,q);w.frustumCulled=false;w.renderOrder=49;w.name='its depth';Object.defineProperty(w,'visible',{configurable:true,get:()=>FX.u.uAR.value<.5,set(){}});m.add(w);}return m;};
 return[make(1),make(0)];
 })();yield true;
 const V=i=>[B[3*i],B[3*i+1],B[3*i+2]],pos=B.slice?new Float32Array(B):Float32Array.from(B),links=D.links,n=ns*(N-1),end=new Uint8Array(n),long=new Float32Array(links.length),most=Math.sqrt(links[0][2]);let at=0;
 const RED=FX.lin('#f0583c'),GREEN=FX.lin('#4fbf74'),BLUE=FX.lin('#5c86f5'),g3=c=>`vec3(${c.map(x=>x.toFixed(4))})`;
 const DEEP='float deep9 = smoothstep(-34.0, 8.0, dot(P - (W * vec4(0.0, 12.0, 4.0, 1.0)).xyz, V) / sc);';
 const LIFT=`(1.0 - smoothstep(uIris - 40.0, uIris - 12.0, distance(P, (W * vec4(${BRAIN.site.map(x=>x.toFixed(3))}, 1.0)).xyz) / length(W[0].xyz)))`;
 const LOOK={sub:2,mid:true,base:.22,sheen:.34,lit:.40,head:'uniform vec4 uCord; uniform float uIris;',move:`float quiet = uNet.w * (1.0 - iSee), pulse = 0.0, hem = uCord.w, iBridge = iMid.w;
{ float told = uNet.w * iSee, runs = max(iMid.x * (1.0 - uNet.w), told), f9 = uCord.x * (1.0 - 0.60 * quiet) * (1.0 + 0.8 * told); wa *= f9; wb *= f9; if (runs > 0.0) { float s9 = mix(s0, s1, k), c9 = abs(fract(uCord.y + iMid.z) * 2.0 - 1.0) * 1.24 - 0.12, q9 = (s9 - c9) * iMid.y * 25.5; pulse = exp(-0.42 * q9 * q9) * runs * uCord.z; f9 = 1.0 + 0.35 * pulse; wa *= f9; wb *= f9; } if (hem > 0.0) { wa = wa * 1.35 + 0.42; wb = wb * 1.35 + 0.42; more = 1.0 - quiet; } }`,
 last:`{ vec3 q9 = T * mat3(W); q9 *= q9; q9 /= dot(q9, vec3(1.0)); col = q9.x * ${g3(RED)} + q9.y * ${g3(BLUE)} + q9.z * ${g3(GREEN)}; col = mix(col, vec3(0.20, 0.23, 0.29) * (0.25 + dot(col, vec3(0.4, 0.4, 0.2))), 0.92 * quiet) * (1.0 - 0.22 * iBridge); col = mix(col, col * 0.5 + vec3(0.55, 0.42, 0.22), 0.85 * pulse); light = light * (1.0 - quiet) * (1.0 - iBridge) + 2.2 * pulse; ${DEEP} deep9 = mix(0.13 + 0.87 * deep9, 1.0, uNet.w * iSee); col *= deep9; light *= deep9; D += V * (38.0 * sc * uNet.w * iSee * ${LIFT}); if (hem > 0.0) { col = col * 0.09 + vec3(0.003, 0.004, 0.007); light = 0.0; D -= V * (2.3 * sc); } }`};
 const uIris={value:0},uCord={value:new THREE.Vector4(1,0,0,0)},uHem={value:new THREE.Vector4(1,0,0,1)},th=NETKIT.silk(set,n,U,Object.assign({},LOOK,{order:46,uniforms:{uIris,uCord}}));yield true;
 const THICK=[[/^(AF|SLF)/,1.4],[/^(IFOF|ILF|UF|CST|DRTT|C_|MdLF|PAT)/,1.18],[/^(CC|ours|EMC)/,.82]],thick=links.map(q=>(THICK.find(p=>p[0].test(q[5]))||[0,1])[1]);
 for(let i=0;i<ns;i++){
 if(i%40===39)yield true;const l=who[i],bridge=l===255,pts=[];for(let k=0;k<N;k++){const j=3*(i*N+k);pts.push([Q[j]*D.step,Q[j+1]*D.step,Q[j+2]*D.step]);}
 let len=0;for(let k=1;k<N;k++)len+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1],pts[k][2]-pts[k-1][2]);if(!bridge)long[l]=Math.max(long[l],len);const s=bridge?0:links[l][2]?Math.sqrt(links[l][2])/most:.5,w=bridge?1.05:(.60+.5*s)*thick[l],a=at;
 at=NETKIT.lay(th,at,{pts,w:bridge?[w*.55,w*.55,w]:[w*.36,w*.36,w],col:'#ffffff',light:.25+.35*rnd(),when:bridge? .1:.55*l/links.length,seed:rnd(),mid:[0,Math.min(255,len),bridge?0:(l*97+23)%256,bridge?255:0]});for(let j=a;j<at;j++)end[j]=l;
 }
 const lit=links.map((q,l)=>l).filter(l=>long[l]>90).sort((a,b)=>links[b][2]-links[a][2]||long[b]-long[a]).filter((l,i)=>i%3===0||!links[l][2]).slice(0,7);for(let i=0;i<n;i++){const k=lit.indexOf(end[i]);if(k>=0){th.at.iMid[4*i]=255;th.at.iMid[4*i+2]=(k*97+23)%256;}}
 th.material.depthWrite=true;th.name='bundles';th.clear();
 const hem=NETKIT.silk(set,1,U,Object.assign({},LOOK,{sub:1,sheen:0,base:1,lit:0,order:45,uniforms:{uIris,uCord:uHem}}));for(const k in th.geometry.attributes)if(k!=='position')hem.geometry.setAttribute(k,th.geometry.attributes[k]);hem.geometry.instanceCount=n;hem.material.depthWrite=true;hem.clear();hem.name='hems of the bundles';yield true;
 const of=Array.from({length:nb},()=>[]);links.forEach((q,l)=>{of[q[0]].push(l);of[q[1]].push(l);});const HAND=D.names.findIndex((k,i)=>k==='precentral'&&D.side[i]<0),R=i=>(i===HAND?3.7:named(i)?2.7:1.35+.11*Math.min(6,of[i].length)),named=i=>NETMAP.REGIONS.first.some(q=>q[0]===D.names[i]&&q[1]===D.side[i]),IVORY=FX.lin('#f4ecdc'),PALE=FX.lin('#aeb9cc'),GOLD=FX.lin('#ffc65c');
 const pe=NETKIT.pearls(set,nb,U,{key:.85,shine:.5,lit:.5,order:47,head:'uniform vec4 uCord; uniform float uIris;',uniforms:{uIris,uCord},last:DEEP.replace('V)','F)').replace('/ sc','/ length(W[0].xyz)')+' deep9 = mix(0.16 + 0.84 * deep9, 1.0, max(uNet.w * iAux.y, 0.7 * iAux.z * (1.0 - uNet.w))); vC *= deep9; vBk *= deep9; D += F * (length(W[0].xyz) * mix(22.0 * iAux.z, 38.0 * iAux.y, uNet.w) * '+LIFT+');',move:'float q9 = uNet.w * (1.0 - iAux.y); r *= (0.55 + 0.45 * uCord.x) * (1.0 - 0.35 * q9) * (1.0 + 0.45 * uNet.w * iAux.y); col *= 1.0 - 0.72 * q9; lit *= 1.0 - q9;'});for(let i=0;i<nb;i++)NETKIT.pearl(pe,i,V(i),R(i),i===HAND?GOLD:named(i)?IVORY:PALE,i===HAND? .9:named(i)? .35:.12,.5*Math.min(1,Math.hypot(pos[3*i]-B[3*HAND],pos[3*i+1]-B[3*HAND+1],pos[3*i+2]-B[3*HAND+2])/170),named(i)?255:0,0);
 H.add(hem,th,pe);const LAYERS=[[glass[0],41],[hem,45],[th,46],[pe,47],[glass[1],48]];let was='',kept=0,one=-1,m1=null,turn=0,hold=0;const mat=new THREE.Matrix4(),inv=new THREE.Matrix4(),_p=new THREE.Vector3();
 const W=NETMAP.REGIONS,say=i=>W.say(D.names[i],D.side[i]),id=(k,s)=>D.names.findIndex((q,i)=>q===k&&D.side[i]===s),REST=W.first.map(([k,s])=>id(k,s)).filter(i=>i>=0);let NOW=REST;
 const mates=i=>of[i].slice().sort((a,b)=>(links[b][2]||1e3)-(links[a][2]||1e3)).map(l=>(links[l][0]===i?links[l][1]:links[l][0]));
 const plates={key:'',mode:'near',n:0,all:0,a:0,dt:0,name:i=>(one>=0&&i?told(NOW[i],one):say(NOW[i])[0]),what:i=>(NOW[i]===HAND&&one<0?'our way goes in here':''),col:i=>(NOW[i]===HAND?GOLD:IVORY),at(i,to){const k=i<NOW.length?NOW[i]:i-NOW.length;_p.set(B[3*k],B[3*k+1],B[3*k+2]).applyMatrix4(m1);to[0]=_p.x;to[1]=_p.y;to[2]=_p.z;to[3]=R(k)*m1.size;}};
 const told=(i,by)=>(D.names[i]===D.names[by]&&D.side[i]!==D.side[by]?`Its twin on the ${D.side[i]<0?'left':'right'}`:say(i)[0]+(D.side[i]*D.side[by]<0?`, ${D.side[i]<0?'left':'right'} half`:''));
 function choose(sel){
 if(sel===was)return;was=sel;const i=/^regions:\d+$/.test(sel)?+sel.slice(8):-1;one=i>=0&&i<nb?i:-1;NOW=one<0?REST:[one,...mates(one).slice(0,7)];plates.key='';if(one<0){kept=0;return;}
 kept=1;const mine=new Set(of[i]),w=U.uNet.value.w,by=new Set([i,...mates(i)]);NETKIT.choose(U,pe,th,k=>by.has(k),k=>mine.has(end[k]));U.uNet.value.w=w;
 }
 yield true;
 return Object.assign(set,{
 params:{net_regions:0,net_node:0,net_link:0,net_sel:'',net_xr:0,net_shut:0},U,pos,n:nb,pe,th,near:.028,nameOf:i=>'regions:'+i,plateOf:i=>(NOW[i]===undefined?'':'regions:'+NOW[i]),names:D.names,side:D.side,told,of:i=>of[i].length,mates,link:(a,b)=>links.find(q=>(q[0]===a&&q[1]===b)||(q[0]===b&&q[1]===a)),
 facts:{regions:D.regions,links:D.drawn,bundles:D.drawn+D.own,own:D.own,balls:nb-D.regions,ways:links.length-D.drawn-D.own,people:D.people,found:D.found,pairs:D.pairs,known:D.known,atlas:D.atlas},
 update(S,t,dt){
 const a=S.net_regions||0,F=BRAIN&&BRAIN.figure(VIEW.who);if(!L.put(S)||a<=0||!F||F.iris<.5){L.g.visible=false;hold=0;return;}
 hold=S.net_shut?Math.min(hold,F.iris/40):Math.max(hold,a);const x=a*S.net_node,h=Math.min(.1,dt||.016),u=U.uNet.value;choose(S.net_sel||'');
 F.inn.updateWorldMatrix(true,false);L.g.updateWorldMatrix(true,false);H.matrix.multiplyMatrices(inv.copy(L.g.matrixWorld).invert(),F.inn.matrixWorld);H.matrixWorldNeedsUpdate=true;
 {const k=one<0?HAND:one;uSpot.value.set(B[3*k],B[3*k+1],B[3*k+2],15*sm(2*x-1));uSpotC.value.set(...(k===HAND?[.62,.37,.10]:[.40,.46,.55]));}
 u.x=hold*S.net_node;u.y=hold*S.net_link;u.z=1;u.w+=Math.max(-h/.3,Math.min(h/.3,kept-u.w));const wide=Math.pow(10,L.lw+.30103)*1000;uCord.value.x=uHem.value.x=Math.max(.6,Math.min(1.5,Math.pow(wide/200,.5)));uCord.value.y=turn=t/9%1;uCord.value.z=sm(2*hold*S.net_link-1);
 const low=NETSHOW.glass>.5?20:0;for(const[m,o]of LAYERS)m.renderOrder=o-low;
 uIris.value=F.iris>184?999:F.iris;g[0].setDrawRange(0,near.start[Math.min(31,Math.ceil(F.iris/RING)+2)]);for(const m of glass){m.u.y=F.iris;m.u.z=1+.6*u.w;m.visible=F.iris>.5;}m1=NETKIT.say.from(H,mat);plates.key='regions|'+one+VIEW.who;plates.n=NOW.length;plates.all=NOW.length+nb;plates.a=S.net_shut?0:sm(2.5*x-1.4)*S.net_link;
 plates.dt=h;plates.big=one<0?1.15:1;NETKIT.say.show(plates);
 },
 });
};
SETS.net_regions.world={unit:1e-3,at:[0,0,0],q:BR.q,lw:[0,-.3,-1.5,-1.7]};
SETS.net_regions.prep=ms=>MODELS.prep('net_regions',ms)&&!!(GL.sets.organs_brain&&GL.sets.organs_brain.shape());
yield;const WING_D = { sets: {"br_fold":{"lw":[-0.92,-1.05,-3.74,-3.8]},"br_rim":{"lw":[-0.95,-1.08,-3.93,-3.94]},"br_block":{"lw":[-3.9,-3.93,-99,-100]},"br_pia":{"lw":[-2.26,-2.3,-3.34,-3.36]},"br_lit":{"lw":[-2.3,-2.34,-3.86,-3.9]},"br_grove":{"lw":[-3.02,-3.06,-5.37,-5.376]},"br_cell":{"lw":[-2.3,-2.34,-5.492,-5.5]},"br_syn":{"lw":[-6.1,-6.22,-99,-100]},"net_regions":{"lw":[0,-0.3,-1.5,-1.7],"net":true},"net_touch":{"lw":[-2.9,-3,-5,-5.2],"net":true},"net_small":{"lw":[-6.35,-6.57,-7.62,-7.8],"net":true}}, tracks: {}, site: [0,0,0], turn: [0,0,0,1], unit: 1, params: function (S, V) { S.brain_who = V.who === 'm' ? 1 : 0; } };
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
