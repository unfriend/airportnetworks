//#from e1_head
HOST.register('greenleaf',(function STORY(HOST){
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
const KEY='greenleaf';
const pkgUrl=file=>(HOST.pkgUrl?HOST.pkgUrl(KEY,file):`packages/${KEY}/${file}`);
const pkgMeta=()=>(HOST.packages&&HOST.packages.get(KEY))||(HOST.meta&&HOST.meta(KEY))||null;
//#use CARD TURN MODELS LENS FXK fxMakers FXMELT wayPath wayRuler wayHand fxLight
const SETS={};
const WAY=({CELL,GRAIN,PILE,SITE,down})=>[
 [0,CELL,0.000036,down(20,-34)],
 [13.93,CELL,0.000032,down(16,-12)],
 [14.98,CELL,0.000031,down(18,-8)],
 [21.3,GRAIN,0.000003,down(34,0)],
 [24.05,PILE,5.6e-7,down(24,10)],
 [27.12,PILE,4.8e-7,down(22,18)],
 [34.22,SITE,1.7e-8,down(30,16)],
 [38.5,SITE,4.7e-9,down(36,4)],
 [44.6,SITE,4.4e-9,down(32,-4)],
 [56.35,SITE,4.2e-9,down(31,-10)],
 [66.3,SITE,4.2e-9,down(36,-16)],
 [72.17,CELL,0.000033,down(16,8)],
 [78,CELL,0.000031,down(14,14)],
];
const TEMPO=[[37.5,'slow'],[68.3,'']];
const STOPS={"cell":9.9,"plates":27.12,"protein":41.66,"light":62.75};
const MARK={"meal":1.9,"wall":9.65,"grains":12.47,"dive":15.58,"piles":25.42,"one":36.9,"open":39.04,"meal2":44.6};
const FACTS=(()=>{
 const chain={a:8,b:6,yellow:4},chains=3;
 const cell={tall:60,wide:20,grains:40};
 const pile={least:10,most:20,wide:.46,step:.0175};
 return{...cell,pile,plates:(pile.least+pile.most)/2,chlorophylls:chains*(chain.a+chain.b),a:chains*chain.a,b:chains*chain.b,yellow:chains*chain.yellow,wave:530};
})();
const CELL=[0,0,0],GRAIN=[1.2e-6,27.9e-6,2.5e-6],SITE=[1.48e-6,28.25e-6,3.34e-6],PILE=[1.45e-6,28.13e-6,3.3e-6];
const TRIP=wayPath(WAY({CELL,GRAIN,PILE,SITE,down:wayPath.ground}),{far:40});
const FX=fxLight({cuts:FXMELT});
function lookMore(o,xr){if(!xr)o.back*=GL.fit;}
const RULER=wayRuler(TRIP,{marks:[['hair',7e-5],['grain',5.6e-6],['bug',1e-6],['wave',5.3e-7],['virus',1.2e-7],['protein',7.3e-9]],tempo:TEMPO,top:-3,bot:-9});
SETS.trip=RULER.set;
const GREEN={uLamp:{value:[1,1,1]},uChl:{value:1},set(S){const l=S.plate_lamp,v=GREEN.uLamp.value;v[0]=l?(l===2? .3:0):1;v[1]=l&&l!==3?0:1;v[2]=l?(l===1? .3:0):1;
 GREEN.uChl.value=S.plate_chl/100;}};
const GREENS={uniforms:{uLamp:GREEN.uLamp,uChl:GREEN.uChl},head:'uniform vec3 uLamp; uniform float uChl;',body:'m.col = mix(vec3(0.62, 0.42, 0.05) * (m.col.g + 0.25), m.col, uChl) * uLamp;'};
SETS.leaf=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('leaf');if(late())yield;const L=TRIP.level(set,SETS.leaf.world);if(late())yield;const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};if(late())yield;
 const f=FX.of(set).gain(1,1,1).fog(3.55,.95);if(late())yield;const add=(m,name)=>{m.name=name;m.frustumCulled=false;L.g.add(m);return m;};if(late())yield;
 const lens={...GREENS,rough:.42,coat:.25,thin:.35,wrap:.35,near:1};if(late())yield;const far={value:1};if(late())yield;const seen={value:1};if(late())yield;const pane={col:'#e6f7dc',cover:.03,edge:.42,uniforms:GREENS.uniforms,head:GREENS.head,body:'m.col *= uLamp;'};if(late())yield;
 const wall=MODELS.geo('leaf','wall',0);if(late())yield;const own=MODELS.geo('leaf','lens',0);if(late())yield;const hero=add(new THREE.Mesh(own,(late()?(yield):0,FX.solid(set,{...lens,geo:own,near:2.05}))),'grain');if(late())yield;const glass=add(new THREE.Mesh(wall,(late()?(yield):0,FX.glass(set,{...pane,geo:wall,near:1,part:seen}))),'wall');if(late())yield;
 hero.position.set(...GRAIN.map(v=>v*1e6));if(late())yield;
 const CELLS=[[24,-13],[-23.5,-15],[1.5,-25],[44,-24],[-44,-26],[25,-38],[-21,-41]].map(([x,z],i)=>[x,7*(hash(i)-.5),z,6.3*hash(i+40)]);if(late())yield;
 const wg=FX.inst(MODELS.geo('leaf','wall',1),CELLS.length);if(late())yield;yield*inTurn(CELLS,function*([x,y,z,a],i){wg.attributes.iPos.setXYZW(i,x,y,z,1);wg.attributes.iQuat.setXYZW(i,0,Math.sin(a/2),0,Math.cos(a/2));});
 const walls=add(new THREE.Mesh(wg,(late()?(yield):0,FX.glass(set,{...pane,geo:wg,part:far}))),'walls');if(late())yield;
 const P=MODELS.arr('leaf','grains');if(late())yield;const N=P.length/4;if(late())yield;const q=new THREE.Quaternion();if(late())yield;const s=new THREE.Quaternion();if(late())yield;const Y=new THREE.Vector3(0,1,0);if(late())yield;const out=new THREE.Vector3();if(late())yield;
 const grains=(level,cells,o,name,dim=1)=>{
 const g=FX.inst(MODELS.geo('leaf','lens',level),cells.length*N),A=g.attributes;let k=0;
 for(const[x,y,z,turn]of cells)for(let i=0;i<N;i++){
 const[px,py,pz,a]=[P[4*i]/100,P[4*i+1]/100,P[4*i+2]/100,P[4*i+3]/100],c=Math.cos(turn),d=Math.sin(turn),t=dim*(.8+.2*hash(k+3));
 A.iPos.setXYZW(k,x+c*px+d*pz,y+py,z-d*px+c*pz,.86+.22*hash(k));q.setFromUnitVectors(Y,out.set(Math.cos(a-turn),.12*(hash(k+5)-.5),Math.sin(a-turn)).normalize()).multiply(s.setFromAxisAngle(Y,6.3*hash(k+9)));A.iQuat.setXYZW(k,q.x,q.y,q.z,q.w);A.iTint.setXYZW(k++,t,.5+.5*t,t,1);
 }
 return add(new THREE.Mesh(g,FX.solid(set,{...lens,geo:g,...o})),name);
 };if(late())yield;
 const mine=grains(1,[[0,0,0,0]],{},'grains');if(late())yield;const rest=grains(2,CELLS,{part:far},'others',.72);if(late())yield;
 const sun=new THREE.Vector3(.3,-1,-.16).normalize();if(late())yield;const HIT=[2,7,15,20,23,28,36];if(late())yield;const M=HIT.length;if(late())yield;const rays=FX.links(set,4*M,{minPx:.7,maxPx:3,light:1.15,hot:.1,part:seen,pulse:[.4,2,4,.6],uniforms:{uLamp:GREEN.uLamp,uOut:{value:0}},head:'uniform vec3 uLamp; uniform float uOut;',move:'light *= iAux.w < 0.1 ? sign(uLamp.x) : iAux.w < 0.5 ? uLamp.y : iAux.w < 0.9 ? sign(uLamp.z) : uLamp.y * uOut;'});if(late())yield;
 const COL=[[255,70,50],[60,255,80],[80,120,255],[70,255,90]];if(late())yield;add(rays,'rays');if(late())yield;
 let was=-1;if(late())yield;const beams=(split,go)=>{
 if(was===split+2*go)return;was=split+2*go;rays.material.uniforms.uOut.value=go;const{iA,iB,iCol,iAux}=rays.at;
 HIT.forEach((h,i)=>{const x=P[4*h]/100*.94,y=P[4*h+1]/100,z=P[4*h+2]/100*.94,o=[x*.5+30*(hash(i+70)-.5),16+34*hash(i+80),22+16*hash(i+90)],l=Math.hypot(...o);
 for(let c=0;c<4;c++){const k=4*i+c,w=c<3?(c-1)*.8*split:0,len=62;iCol.set([...COL[c],c<3?130*(1-.6*go):255],4*k);iAux.set([0,255,255*hash(i+20),[0,80,170,255][c]],4*k);iB.set([x+w,y,z,.09],4*k);iA.set([x+w-len*sun.x,y-len*sun.y,z-len*sun.z,.09],4*k);if(c===3){iA.set([x,y,z,.2],4*k);iB.set([x+46*go*o[0]/l,y+46*go*o[1]/l,z+46*go*o[2]/l,.2],4*k);}}});
 rays.sent();
 };if(late())yield;
 const n=TRIP.names(L,[['grain',[8.4,8,5],MARK.grains,MARK.dive],['wall',[-9.8,15,3],MARK.wall,MARK.dive]]);if(late())yield;
 return Object.assign(set,{
 mood:{top:'#3b4f2b',low:'#0b1309',pool:'#8b9850',size:1.2},
 params:{leaf_a:1,leaf_split:0,leaf_out:0},
 update(S){GREEN.set(S);if(!L.put(S))return;beams(S.leaf_split,S.leaf_out);hero.material.uniforms.uNearK.value.x=(XR.on?2.05:2.85)+7*(1-L.win(9,9,-6,-6.3));
 far.value=L.win(9,9,-5,-5.4);rest.visible=walls.visible=far.value>0;seen.value=L.win(9,9,-5.1,-5.7);rays.visible=glass.visible=seen.value>0;mine.visible=L.lw>-6;},
 anchors:n.anchors,labels:n.labels,
 });
});
SETS.leaf.world={unit:1e-6,at:CELL,lw:[9,9,-6.4,-6.7]};
SETS.leaf.prep=ms=>MODELS.prep('leaf',ms);
SETS.grana=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('grana');if(late())yield;const L=TRIP.level(set,SETS.grana.world);if(late())yield;const hash=i=>{const x=Math.sin(i*91.7+47.3)*43758.5453;return x-Math.floor(x);};if(late())yield;
 const f=FX.of(set).gain(1,1,1).fog(3.2,.3);if(late())yield;f.panel=true;if(late())yield;
 const add=(m,name)=>{m.name=name;m.frustumCulled=false;L.g.add(m);return m;};if(late())yield;const green={...GREENS,rough:.42,coat:.3,thin:.3,wrap:.3,near:1};if(late())yield;
 const P=MODELS.arr('leaf','piles');if(late())yield;const N=P.length/4;if(late())yield;const at=i=>[P[4*i]/1000,P[4*i+1]/1000,P[4*i+2]/1000,P[4*i+3]/1000];if(late())yield;const[hx,hy,hz]=at(0);if(late())yield;
 const geo=MODELS.geo('leaf','pile',0);if(late())yield;const hero=add(new THREE.Mesh(geo,(late()?(yield):0,FX.solid(set,{...green,geo}))),'pile');if(late())yield;hero.position.set(hx,hy,hz);if(late())yield;
 for(const[name,plates,from]of[['low',11,0],['pile',15,1],['high',19,0]]){if(late())yield;for(const l of[0,1]){if(late8())yield;
 const mine=[...Array(N).keys()].slice(1).filter(i=>at(i)[3]===plates&&(Math.hypot(at(i)[0]-hx,at(i)[1]-hy,at(i)[2]-hz)<1.15)===!l);if(!mine.length)continue;
 const g=FX.inst(MODELS.geo('leaf',name,from+l),mine.length),A=g.attributes;yield*inTurn(mine,function*(i,k){const[x,y,z]=at(i),a=6.3*hash(i),t=.78+.22*hash(i+30);A.iPos.setXYZW(k,x,y,z,1);A.iQuat.setXYZW(k,0,Math.sin(a/2),0,Math.cos(a/2));A.iTint.setXYZW(k,t,.5+.5*t,t,1);});
 add(new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{...green,geo:g}))),'piles');
 }}if(late())yield;
 const sg=MODELS.geo('leaf','skins',0);if(late())yield;add(new THREE.Mesh(sg,(late()?(yield):0,FX.solid(set,{...green,geo:sg,side:THREE.DoubleSide}))),'skins');if(late())yield;
 const n=2200;if(late())yield;const dust=FX.beads(set,n,{rough:.6,uniforms:GREENS.uniforms,head:GREENS.head,move:'P += 0.02 * sin(uT * vec3(0.31, 0.27, 0.23) + float(gl_InstanceID) * vec3(1.0, 2.0, 3.0)); r *= smoothstep(0.9, 1.4, length(fxSeat() - (uSI * modelMatrix * vec4(P, 1.0)).xyz));',body:''});if(late())yield;
 for(let i=0;i<n;i++){if(late())yield;const a=6.283*hash(i),z=2*hash(i+.37)-1,r=Math.cbrt(hash(i+.71)),c=Math.sqrt(1-z*z);dust.at.iPos.set([2.6*r*c*Math.cos(a),1.1*r*z,2.1*r*c*Math.sin(a),.0045+.003*hash(i+.9)],4*i);dust.at.iCol.set([120,150,84,0],4*i);}if(late())yield;
 add(dust.sent(),'dust');if(late())yield;
 const names=TRIP.names(L,[['pile',[hx+.1,hy+.07,hz],MARK.piles,MARK.piles+5]]);if(late())yield;
 return Object.assign(set,{
 mood:{top:'#1c3014',low:'#0a1407',pool:'#5d7a2c',size:1.4},
 params:{grana_a:1},
 update(S){GREEN.set(S);if(!L.put(S))return;dust.visible=L.lw>-6.95;},
 anchors:names.anchors,labels:names.labels,
 });
});
SETS.grana.world={unit:1e-6,at:GRAIN,lw:[-5.6,-5.8,-7.05,-7.35]};
SETS.grana.prep=ms=>MODELS.prep('leaf',ms);
SETS.plate=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('plate');if(late())yield;const L=TRIP.level(set,SETS.plate.world);if(late())yield;const M=MODELS.meta('leaf');if(late())yield;const A=.1;if(late())yield;const hash=i=>{const x=Math.sin(i*91.7+47.3)*43758.5453;return x-Math.floor(x);};if(late())yield;
 const f=FX.of(set).gain(1,1,1).fog(3.4,.3);if(late())yield;f.panel=true;if(late())yield;
 const add=(m,name,to=L.g)=>{m.name=name;m.frustumCulled=false;to.add(m);return m;};if(late())yield;const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};if(late())yield;
 const green={...GREENS,rough:.5,wrap:.3,coat:.15};if(late())yield;const TOP=1.25;if(late())yield;const LAMP=['','blue','red','green'];if(late())yield;
 const flat=(R,cx,cz)=>{
 const nr=44,ns=84,p=[0,0,0],ix=[];
 for(let i=1;i<=nr;i++)for(let j=0;j<ns;j++){const a=j/ns*2*Math.PI,x=Math.cos(a),z=Math.sin(a),b=x*cx+z*cz,r=(b+Math.sqrt(b*b-cx*cx-cz*cz+R*R))*(i/nr)**2.6;p.push(r*x,0,r*z);const k=1+(i-1)*ns+j,l=1+(i-1)*ns+(j+1)%ns;if(i===1)ix.push(0,l,k);if(i<nr)ix.push(k,l,k+ns,l,l+ns,k+ns);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>(i%3===1?1:0)),3));g.setIndex(ix);return g;
 };if(late())yield;
 const hole={value:new THREE.Vector4(0,0,0,0)};if(late())yield;const skin=add(new THREE.Mesh(flat(226,-30,-40),(late()?(yield):0,FX.solid(set,{...green,col:'#86a865',hole,grain:{tile:5,scale:.55,bump:.9,col:.35}}))),'skin');if(late())yield;skin.position.y=TOP;if(late())yield;
 const NL=78;if(late())yield;const rim={value:0};if(late())yield;const edge=add(new THREE.Mesh(new THREE.CylinderGeometry(1,1,2*TOP,96,1,true),(late()?(yield):0,FX.solid(set,{...green,col:'#6d7f4f',side:THREE.DoubleSide}))),'edge');if(late())yield;
 const fat=FX.beads(set,6*NL,{rough:.5,wrap:.4,uniforms:{...GREENS.uniforms,uRim:rim},head:GREENS.head+' uniform float uRim;',move:'P.xz *= uRim + P.y * 0.0; P.xz += 0.06 * sin(uT * 0.8 + float(gl_InstanceID) * vec2(1.7, 2.9)); col *= uLamp;'});if(late())yield;
 for(let i=0;i<6*NL;i++){if(late())yield;const l=Math.floor(i/NL),a=6.2832*((i%NL)+.5*(l&1)+.3*hash(i))/NL,head=l===0||l===5,y=[TOP-.1,.7,.3,-.3,-.7,.1-TOP][l];fat.at.iPos.set([Math.cos(a),y,Math.sin(a),head? .34:.24],4*i);fat.at.iCol.set(head?[214,206,150,0]:[168,176,118,0],4*i);}if(late())yield;
 add(fat.sent(),'fat');if(late())yield;
 const low=add(new THREE.Mesh(flat(60,0,0),(late()?(yield):0,FX.solid(set,{...green,col:'#4d6b38',grain:{tile:5,scale:.35,bump:1,col:.5}}))),'below');if(late())yield;low.position.y=-15;if(late())yield;
 const P=MODELS.arr('leaf','crowd');if(late())yield;const N=P.length/2;if(late())yield;const NEAR=[0,10,40,180,N];if(late())yield;const room={value:0};if(late())yield;const to='length(fxSeat() - (uSI * modelMatrix * vec4(at.xyz, 1.0)).xyz)';if(late())yield;const crowd=[];if(late())yield;
 for(const l of[0,1,2,3,4]){if(late())yield;
 const a=l<4?NEAR[l]:0,n=l<4?NEAR[l+1]-a:NEAR[3],g=FX.inst(MODELS.geo('leaf','copy',Math.min(l,3)),n),{iPos,iQuat,iTint}=g.attributes;
 for(let i=0;i<n;i++){if(late8())yield;const w=6.3*hash(a+i),t=.7+.3*hash(a+i+.4);iPos.setXYZW(i,P[2*(a+i)]/100,0,P[2*(a+i)+1]/100,A);iQuat.setXYZW(i,0,Math.sin(w/2),0,Math.cos(w/2));iTint.setXYZW(i,t,.5+.5*t,t,1);}
 crowd.push(add(new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{...green,geo:g,uniforms:{...GREENS.uniforms,uRoom:room},head:GREENS.head+' uniform float uRoom;',move:`at.y += 0.12 * sin(uT * 0.7 + float(gl_InstanceID)); at.w *= smoothstep(0.85, 1.35, ${to}) * smoothstep(uRoom, uRoom + 2.5, length(at.xz) - 3.0); if (at.w < 0.001) on = 0.0;`}))),'crowd'));
 }if(late())yield;
 const one=new THREE.Group();if(late())yield;const solid={value:1};if(late())yield;const shell={value:0};if(late())yield;const geo=MODELS.geo('leaf','body',0);if(late())yield;const inner=new THREE.Group();if(late())yield;one.scale.setScalar(A);if(late())yield;L.g.add(one);if(late())yield;
 const body=add(new THREE.Mesh(geo,(late()?(yield):0,FX.solid(set,{...green,geo,part:solid}))),'body',one);if(late())yield;const glass=add(new THREE.Mesh(geo,(late()?(yield):0,FX.glass(set,{geo,cover:.03,edge:.32,part:shell,uniforms:GREENS.uniforms,head:GREENS.head,body:'m.col *= uLamp;'}))),'glass',one);if(late())yield;add(inner,'pigments',one);if(late())yield;
 const third=(name,o)=>{const g=FX.inst(MODELS.geo('leaf',name,0),3),B=g.attributes;for(let j=0;j<3;j++){const a=M.turn*j*Math.PI*2/3;B.iPos.setXYZW(j,0,0,0,1);B.iQuat.setXYZW(j,0,Math.sin(a/2),0,Math.cos(a/2));}add(new THREE.Mesh(g,FX.solid(set,{geo:g,rough:.35,wrap:.4,...o})),name,inner);return B;};if(late())yield;
 third('yellow',{col:'#e8a21c'});if(late())yield;
 const TONE={CLA:[66,150,104],CHL:[112,158,52]};if(late())yield;const HOT=[255,196,84];if(late())yield;const WARM=[255,92,48];if(late())yield;const chls=M.kind.map((k,i)=>third('chl'+i,{body:'m.emi = m.col * 0.8 * smoothstep(0.2, 0.95, m.col.r);'}));if(late())yield;const glow=new Float32Array(42);if(late())yield;const size=new Float32Array(42).fill(1);if(late())yield;
 const C=[0,1,2].flatMap(j=>M.centre.map(([x,y,z])=>{const a=M.turn*j*Math.PI*2/3;return[A*(x*Math.cos(a)+z*Math.sin(a)),A*y,A*(z*Math.cos(a)-x*Math.sin(a))];}));if(late())yield;const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);if(late())yield;
 const way=i=>{const j=Math.floor(i/14),end=C[14*j+11],l=[i];for(let k=0;k<7;k++){const a=l[l.length-1];if(a===14*j+11)break;let best=-1,b=1e9;for(let c=14*j;c<14*j+14;c++)if(!l.includes(c)&&dist(C[c],end)<dist(C[a],end)){const w=dist(C[a],C[c]);if(w<b){b=w;best=c;}}l.push(best);}return l;};if(late())yield;
 const sun=new THREE.Vector3(.38,-1,-.3).normalize();if(late())yield;const COL={blue:[70,110,255],red:[255,62,44],green:[70,255,96]};if(late())yield;const KEYS=['blue','red','green'];if(late())yield;const DRY=17;if(late())yield;const PER=5.2;if(late())yield;const light=[];if(late())yield;
 yield*inTurn(KEYS,function*(c,n){for(let i=0;i<(c==='green'?7:4);i++){if(late8())yield;const t=(i*17+n*5+2)%42;light.push({c,lead:!i,at:c==='green'?[6.4*(hash(i+n)-.5),0,6.4*(hash(i+n+.5)-.5)]:C[t],way:c==='green'?null:way(t),turn:(c==='green'?i*.618:i/4+.07*i*i+n*.13)%1});}});
 const LN=light.length;if(late())yield;const line=FX.links(set,LN,{minPx:1,maxPx:5,light:1.2,hot:.5});if(late())yield;const head=FX.glow(set,LN,{light:1.1,fall:9});if(late())yield;const run=FX.glow(set,LN,{light:1.3,fall:10});if(late())yield;yield*inTurn([line,head,run],function*(m,i){add(m,['light','heads','energy'][i])});
 yield*inTurn(light,function*(l,i){line.at.iCol.set([...COL[l.c],255],4*i);head.at.iCol.set([...COL[l.c],255],4*i);run.at.iCol.set([...HOT,255],4*i);});
 const names=TRIP.names(L,[['protein',[0,3.6,0],MARK.one,MARK.open],['chl',C[12].map((v,k)=>v+(k===1? .5:0)),MARK.open+1,MARK.meal2]]);if(late())yield;
 return Object.assign(set,{
 mood:{top:'#142510',low:'#070f05',pool:'#48682a',size:1.3},
 params:{plate_a:1,plate_open:0,plate_rain:0,plate_blue:1,plate_green:1,plate_red:1,plate_hand:0,plate_lamp:0,plate_chl:100,plate_full:0},
 update(S,t){
 GREEN.set(S);if(!L.put(S))return;
 const open=S.plate_open,close=L.win(-7.6,-8.1),wide=7.2*ss(0,.8,open),s=L.g.scale.x,o=L.g.position;one.visible=L.lw<-7.2;room.value=5.2*open;f.fog(3.4+.3*open,.3+.25*open);
 hole.value.set(o.x,o.y,o.z,wide*s);edge.visible=fat.visible=low.visible=open>.01;if(open>.01){const r=Math.sqrt(Math.max(.01,wide*wide-TOP*TOP));edge.scale.set(r+.1,1,r+.1);rim.value=r;}
 solid.value=1-open;shell.value=open;body.visible=open<1;glass.visible=inner.visible=open>0;crowd[3].visible=L.lw>-8.2;crowd[2].visible=L.lw<-7.4&&L.lw>-8.36;crowd[0].visible=crowd[1].visible=L.lw<-7.4;crowd[4].visible=!crowd[0].visible;
 const full=S.plate_full,tight=1-.06*full;inner.scale.set(tight,1,tight);
 const rain=S.plate_rain,on=rain>.01&&open>.5;line.visible=head.visible=on;run.visible=on&&S.plate_hand+full>.01;glow.fill(0);
 for(let i=0;i<LN&&on;i++){
 const l=light[i],amount=S.plate_lamp?+(LAMP[S.plate_lamp]===l.c):S['plate_'+l.c],some=l.c==='green',first=amount>.001&&amount<.999,u=l.lead&&first?amount*(some?1:.5):first||amount<.5?-1:(t/PER+l.turn)%1;
 const fly=some?u*1.7:u*2,there=u>=0&&fly<(some?1.7:1),d=DRY*(fly-1),w=there?1:0,k=4*i,[x,y,z]=l.at,tail=Math.min(5,d+DRY);
 const X=x+sun.x*d,Y0=y+sun.y*d,Z=z+sun.z*d;line.at.iB.set([X,Y0,Z,.05*w],k);line.at.iA.set([X-sun.x*tail,Y0-sun.y*tail,Z-sun.z*tail,.012*w],k);line.at.iCol[k+3]=w*255*ss(.12,.3,some?u*.9:u)*(some?ss(.99,.85,u):1);head.at.iPos.set([X,Y0,Z,.75*w],k);head.at.iCol[k+3]=line.at.iCol[k+3];
 run.at.iPos[k+3]=0;if(some||u<.5)continue;
 const v=(u-.5)*2,W=l.way,n=W.length,hand=S.plate_hand*(1-full),h=v*(n+1.5),a=Math.min(n-1,Math.floor(h)),still=(1-hand)*ss(1,.6,v);
 glow[W[0]]=Math.max(glow[W[0]],still);for(let j=0;j<n;j++)glow[W[j]]=Math.max(glow[W[j]],hand*ss(1.1,.15,Math.abs(h-j-.4)));
 if(full>.01){const c=C[W[0]],q=ss(0,.25,v)*ss(1,.5,v);run.at.iPos.set([c[0]*tight,c[1],c[2]*tight,(1+1.6*v)*full*q],k);}
 else if(h>n-.4){const e=Math.min(1,(h-n+.4)/1.7),c=C[W[n-1]],q=1+1.6*e;run.at.iPos.set([c[0]*q,c[1]*(1-.5*e),c[2]*q,1.1*hand*ss(0,.2,e)*ss(1,.7,e)],k);}
 }
 for(let i=0;i<LN;i++)for(let k=0;k<3;k++)run.at.iCol[4*i+k]=HOT[k]+(WARM[k]-HOT[k])*full;
 line.sent();head.sent();run.sent();
 const left=42*S.plate_chl/100;for(let i=0;i<42;i++)size[(i*19)%42]=ss(i,i+1,left);
 for(let i=0;i<14;i++){const B=chls[i],c=TONE[M.kind[i]],T=B.iTint.array;for(let j=0;j<3;j++){const g=glow[14*j+i];for(let k=0;k<3;k++)T[4*j+k]=c[k]+(HOT[k]+(WARM[k]-HOT[k])*full-c[k])*g;B.iPos.array[4*j+3]=size[14*j+i];}B.iTint.needsUpdate=B.iPos.needsUpdate=true;}
 },
 anchors:names.anchors,labels:names.labels,
 });
});
SETS.plate.world={unit:1e-9,at:SITE,lw:[-6.4,-6.8,-12,-12]};
SETS.plate.prep=ms=>MODELS.prep('leaf',ms);
const TIMELINE={"v":1,"chapters":[{"key":"eater","name":"A picky eater","a":0,"b":20.5},{"key":"plates","name":"Piles of plates","a":20.5,"b":36.5},{"key":"bite","name":"Red, blue, green","a":36.5,"b":78}],"start":{"trip_at":0,"leaf_split":0,"leaf_out":0,"plate_open":0,"plate_rain":0,"plate_blue":1,"plate_green":1,"plate_red":1,"plate_hand":0},"ev":[{"t":0,"on":"camera","what":"cam","set":"trip","view":"default"},{"t":0,"on":"trip_at","what":"ramp","dur":78,"from":0,"to":78,"note":"the way itself: story seconds, at an even pace"},{"t":0.3,"on":"panel","what":"line","line":"eater.title"},{"t":0.3,"on":"panel","what":"line","line":"eater.lede"},{"t":1.2,"on":"panel","what":"line","line":"eater.credits"},{"t":1.4,"on":"panel","what":"line","line":"eater.food"},{"t":3.37,"on":"leaf_split","what":"ramp","dur":2.6,"from":0,"to":1,"note":"the white rays part into their colours"},{"t":3.37,"on":"sound","what":"cue","name":"rise","set":"trip","at":"origin","opt":{"gain":0.2},"note":"white light parts"},{"t":7.9,"on":"panel","what":"line","line":"eater.inside"},{"t":14.98,"on":"panel","what":"line","line":"eater.in"},{"t":16.95,"on":"sound","what":"cue","name":"whoosh","set":"trip","at":"origin","opt":{"gain":0.3,"dur":5,"pitch":0.9},"note":"down into the cell"},{"t":20.8,"on":"panel","what":"line","line":"plates.title"},{"t":21.9,"on":"panel","what":"line","line":"plates.grain"},{"t":28.17,"on":"panel","what":"line","line":"plates.skin"},{"t":36.8,"on":"panel","what":"line","line":"bite.title"},{"t":37.9,"on":"panel","what":"line","line":"bite.green"},{"t":39.04,"on":"plate_open","what":"ramp","dur":2.2,"from":0,"to":1},{"t":39.04,"on":"sound","what":"cue","name":"rise","set":"trip","at":"origin","opt":{"gain":0.16},"note":"the body clears"},{"t":44.2,"on":"plate_blue","what":"jump","from":1,"to":0},{"t":44.2,"on":"plate_red","what":"jump","from":1,"to":0},{"t":44.2,"on":"plate_green","what":"jump","from":1,"to":0},{"t":44.3,"on":"plate_rain","what":"jump","from":0,"to":1},{"t":44.6,"on":"panel","what":"line","line":"bite.take"},{"t":49.84,"on":"plate_blue","what":"ramp","dur":0.6,"from":0,"to":1,"note":"blue comes in"},{"t":50.94,"on":"sound","what":"cue","name":"snap","set":"trip","at":"origin","opt":{"gain":0.3},"note":"a blue one is taken"},{"t":51.07,"on":"plate_red","what":"ramp","dur":0.6,"from":0,"to":1,"note":"red comes in"},{"t":51.83,"on":"plate_green","what":"ramp","dur":0.8,"from":0,"to":1,"note":"green comes in, and goes on"},{"t":52.17,"on":"sound","what":"cue","name":"snap","set":"trip","at":"origin","opt":{"gain":0.3,"pitch":0.8},"note":"a red one is taken"},{"t":57.4,"on":"panel","what":"line","line":"bite.pass"},{"t":59.75,"on":"plate_hand","what":"ramp","dur":1.5,"from":0,"to":1,"note":"the glow runs on, from one to the next"},{"t":60.15,"on":"sound","what":"cue","name":"spark","set":"trip","at":"origin","opt":{"gain":0.3},"note":"handed on"},{"t":66.5,"on":"sound","what":"cue","name":"whoosh","set":"trip","at":"origin","opt":{"gain":0.3,"dur":5,"pitch":1.1},"note":"back out"},{"t":69.93,"on":"panel","what":"line","line":"bite.left"},{"t":71.97,"on":"leaf_out","what":"ramp","dur":3,"from":0,"to":1,"note":"green light leaves the cell"},{"t":75.09,"on":"panel","what":"line","line":"bite.go"},{"t":75.09,"on":"panel","what":"line","line":"bite.credits"}],"fp":"998cc1ae","narration":{"sync":[[0,0],[22.55,20.5],[40.15,36.5],[85.8,78]],"ends":{"eater":20.35,"plates":37.95,"bite":81.5}}};
const TEXT={"langs":["en"],"strings":{"ch.eater":{"en":"A picky eater"},"ch.plates":{"en":"Piles of plates"},"ch.bite":{"en":"Red, blue, green"},"eater.title":{"en":"Why a leaf is green"},"eater.lede":{"en":"What it takes from the light, and what it leaves"},"eater.food":{"en":"Sunlight is a leaf's food. It looks white, but it is <b>all colours at once</b>."},"eater.food.say":{"en":"Sunlight is a leaf's food. It looks white, but it is all colours at once. And a leaf is a picky eater."},"eater.inside":{"en":"One cell of a leaf, {0} micrometres tall. <b>Only its grains are green.</b>"},"eater.inside.say":{"en":"Here we are inside one. This is one of its cells, and it's as clear as water. Only the little grains in it are green."},"eater.in":{"en":"So what does it <b>leave on the plate</b>?"},"eater.in.say":{"en":"So what does it leave on the plate? Let's go into one of those grains."},"eater.credits":{"en":"Drawn to scale. The rays and the strong colours are ours; the cell is round-numbered from textbooks."},"plates.title":{"en":"A grain full of plates"},"plates.grain":{"en":"The grain is a <b>chloroplast</b>. Inside: green plates, some {0} to a pile."},"plates.grain.say":{"en":"It's called a chloroplast. And it really is full of plates. Thin green ones, pile after pile."},"plates.skin":{"en":"Each plate is packed with <b>one protein</b> that catches light."},"plates.skin.say":{"en":"Each plate is packed with a protein that catches light. It may well be the commonest protein of its kind on Earth."},"bite.title":{"en":"What it takes, what it leaves"},"bite.green":{"en":"One of them, and in it <b>{0} molecules of chlorophyll</b>: the green of every leaf."},"bite.green.say":{"en":"Here is one. Look right through it: forty-two small molecules. Chlorophyll. That's the green of every leaf."},"bite.take":{"en":"Blue: taken. Red: taken. <b>Green goes on.</b>"},"bite.take.say":{"en":"Now let the light in, just as it falls on every leaf on a summer morning, red and green and blue together. Blue: gone. Red: gone. And green? Green goes straight on. Hardly anyone here has a taste for it."},"bite.pass":{"en":"What stays is the light's <b>energy</b>. It is handed on, to where it splits water."},"bite.pass.say":{"en":"This food leaves no crumbs, though. The light is gone, and only its energy stays, handed on from one to the next. In the end it pulls water apart. That's how a leaf makes its sugar, and the oxygen you breathe."},"bite.left":{"en":"The green you see is <b>what the leaf leaves on its plate</b>."},"bite.left.say":{"en":"So the green you see is not what a leaf likes. It is what it leaves on the plate."},"bite.go":{"en":"Try it yourself"},"bite.credits":{"en":"Light has no size like this: its waves are some seventy times as long as the protein. A whole leaf keeps much of the green too, but lets far more of it go. The protein: Protein Data Bank 1RWT."},"ch.explore":{"en":"Explore"},"scene.trip":{"en":"The way"},"scene.trip.about":{"en":"From one cell of a leaf down to the protein that catches its light."},"tab.way":{"en":"The way"},"ctl.cell":{"en":"The cell"},"ctl.plates":{"en":"The plates"},"ctl.protein":{"en":"The protein"},"ctl.light":{"en":"In the light"},"x.way":{"en":"Along the way"},"x.wide":{"en":"{0} across"},"x.way.page":{"en":"Zoom with the wheel, or pick a place. Drag to look around."},"x.way.xr":{"en":"Zoom with the right stick, or press a place."},"x.lamp":{"en":"The lamp over the leaf"},"x.lamp.white":{"en":"White"},"x.lamp.blue":{"en":"Blue"},"x.lamp.red":{"en":"Red"},"x.lamp.green":{"en":"Green"},"x.lamp.note":{"en":"Make it green and watch the protein: nothing lights up. Make it red and go to the cell: nearly black."},"x.chl":{"en":"Chlorophyll left"},"x.pc":{"en":"{0} %"},"x.full":{"en":"Full sun"},"x.full.note":{"en":"More light than it can use. Watch the protein: it draws together (less than we show) and lets the rest go as warmth."},"x.chl.note":{"en":"In autumn a leaf takes its chlorophyll apart. The yellow was there all along."},"mark.hair":{"en":"the width of a hair"},"mark.grain":{"en":"a chloroplast"},"mark.bug":{"en":"a bacterium"},"mark.wave":{"en":"a wave of green light"},"mark.virus":{"en":"a flu virus"},"mark.protein":{"en":"the protein"},"pace.slow":{"en":"far slower than life"},"lbl.grain":{"en":"Chloroplast"},"lbl.wall":{"en":"Cell wall"},"lbl.pile":{"en":"A pile of plates"},"lbl.pile.is":{"en":"a granum of thylakoids"},"lbl.chl":{"en":"Chlorophyll"},"lbl.yellow":{"en":"Carotenoid"},"lbl.protein":{"en":"LHCII"},"lbl.protein.is":{"en":"light-harvesting complex II"}}};
const SET_ORDER=['trip','leaf','grana','plate'];
const SETS_END=true;
//#from e2_scene
//#use head GL
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
//#use LOOK
//#from e3_story
//#use head
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE~2 C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT~2 narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
//#use storyHTML
const panelSays=()=>({
 amber:['eater.in','plates.skin','bite.left'],
 values:{'eater.inside':[FACTS.tall],'plates.grain':[FACTS.plates],'bite.green':[FACTS.chlorophylls]},
});
function buildStory(){
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
const SCENES=[['trip',T('scene.trip'),T('scene.trip.about')]];
const TABS=[['way',T('tab.way')]];
const HAND=wayHand({label:T('x.way')});
const LAMPS=['white','blue','red','green'],LAMPCOL=['#f4f1e6','#6f8dff','#ff6a55','#58d566'];
const STEP=new Set(['plate_lamp']);
const XDEF={
 way:{first:STOPS.light,kind:'num',num:HAND.num,set:HAND.set},
 lamp:{first:0,kind:'int',in:[0,1,2,3],param:'plate_lamp'},
 chl:{first:100,kind:'int',num:{label:T('x.chl'),min:0,max:100,step:5,col:'#58d566',text:v=>T('x.pc',v)},param:'plate_chl'},
 full:{first:false,kind:'bool',toggle:()=>T('x.full'),param:'plate_full'},
};
const COLLAB_V=2;
function setLamp(v){X.lamp=v;sfxAct('pick','trip','origin');renderAll();}
const PANES={
 way:()=>[
 {sub:{page:T('x.way.page'),xr:T('x.way.xr')}},
 {chips:HAND.stops},{field:'way'},
 {head:T('x.lamp'),chips:()=>LAMPS.map((c,i)=>({id:'lamp:'+c,label:T('x.lamp.'+c),col:LAMPCOL[i],on:X.lamp===i,act:()=>setLamp(i)}))},
 {note:T('x.lamp.note'),room:40,lines:3},
 {field:'chl'},
 {note:T('x.chl.note'),room:40,lines:3},
 {field:'full'},
 {note:T('x.full.note'),room:40,lines:3},
 ],
};
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
//#use pickWith pickPos pickText choosePick
//#use _rc pickAt bindCanvas
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#use xrZoom~2
const xrSize=d=>1.25*XR.baseR*clamp(Math.pow(3.6/d,0.85),0.12,10);
const XR_NEAREST=1.2;
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
//#use sigMainS
//#use sigMainX
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint drawMain
//#use drawMainFoot
//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
//#use drawTabPane drawPane flow head~2 vSlider
//#use sigFoot drawFoot drawFootX
//#use stats~3
//#use numRow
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
//#use frameLife pageIdle frame applyTheme LOAD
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
//#use frameSets frameDraw labelEnd benchHide
//#use loadTurns loadSend loadFilm
})),void(function(){
});
