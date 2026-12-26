//#from e1_head
HOST.register('inside',(function STORY(HOST){
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
const KEY='inside';
const pkgUrl=file=>(HOST.pkgUrl?HOST.pkgUrl(KEY,file):`packages/${KEY}/${file}`);
const pkgMeta=()=>(HOST.packages&&HOST.packages.get(KEY))||(HOST.meta&&HOST.meta(KEY))||null;
//#use CARD TURN MODELS LENS FXK fxMakers FXMELT wayPath wayRuler wayHand fxLight
const SETS={};
const WAY=({CELL,SITE,down})=>[
 [0,CELL,0.0000047,down(40,-30)],
 [14.72,CELL,0.0000042,down(30,-8)],
 [17.37,CELL,0.0000042,down(30,-6)],
 [22.2,SITE,6e-8,down(34,0)],
 [24.4,SITE,1.7e-8,down(12,4)],
 [36.18,SITE,1.5e-8,down(9,16)],
 [41.9,SITE,3.5e-9,down(5,8)],
 [61.96,SITE,3.3e-9,down(5,-8)],
 [67.23,CELL,0.0000044,down(28,6)],
 [73,CELL,0.0000042,down(34,18)],
];
const TEMPO=[[22.6,'slow'],[62.56,'']];
const STOPS={"cell":10.78,"crowd":31.66,"seats":54.45};
const MARK={"dive":17.87,"bench":39.1,"open":42,"full":61.96};
const FACTS=(()=>{
 const across=7.82;
 const gram=29e-12,litre=90e-15;
 const weight=64500,mole=6.022e23,sheet=100;
 const many=gram/weight*mole,room=litre*1e24/many;
 return{across,row:Math.round(sheet/across),millions:10*Math.round(many/1e7),seats:4,room:Math.round(room),apart:Math.cbrt(room)};
})();
const CELL=[0,0,0],SITE=[0,1.23e-6,2.7e-6];
const TRIP=wayPath(WAY({CELL,SITE,down:wayPath.ground}),{far:40});
const FX=fxLight({cuts:FXMELT});
function lookMore(o,xr){if(!xr)o.back*=GL.fit;}
const RULER=wayRuler(TRIP,{marks:[['paper',1e-4],['cell',7.82e-6],['bug',1e-6],['virus',1.2e-7],['globin',6.4e-9],['haem',1.4e-9]],tempo:TEMPO,top:-3,bot:-9});
SETS.trip=RULER.set;
const HALL={
 who:{w:[[0,1.545,.015,.095,0,1.50,.01,.085],[0,1.40,-.01,.052,0,1.30,-.015,.14],[0,1.26,-.01,.135,0,1.03,0,.115],[0,.95,0,.145,0,.84,-.01,.150],[-.085,.80,0,.085,-.085,.47,.01,.055],[.085,.80,0,.085,.085,.47,.01,.055],[-.085,.45,0,.052,-.09,.07,-.02,.036],[.085,.45,0,.052,.09,.07,-.02,.036],[-.205,1.30,-.02,.045,-.27,.78,.04,.030],[.205,1.30,-.02,.045,.27,.78,.04,.030]]},
 title:'Arrivals',groups:['All the way down','Part of the way','Seen close'],
 rows:[[0,'Liver','25 cm'],[0,'Nose','5 cm',''],[0,'Brain','17 cm',''],[0,'Heart','12 cm',''],[0,'Muscle and nerve','30 cm',''],[1,'Ovary','3 cm',''],[1,'Bowel','1.5 m',''],[1,'Lung','25 cm',''],[1,'Blood','5 l',''],[1,'Skin','2 m²',''],[2,'Kidneys','11 cm'],[2,'Stomach','25 cm'],[2,'Pancreas','15 cm'],[2,'Spleen','11 cm'],[2,'Bladder','10 cm'],[2,'Eyes','24 mm']],
};
HALL.who.m=HALL.who.w.map(c=>c.map((v,i)=>v*1.094*(i%4===0?1.05:1)));
SETS.hall=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('hall');if(late())yield;const f=FX.of(set);if(late())yield;const L=TRIP.level(set,SETS.hall.world);if(late())yield;const G=L.g;if(late())yield;f.fog(1e6,1e-6);if(late())yield;
 const{sin,cos,max,min,abs,PI}=Math;if(late())yield;const sm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);};if(late())yield;
 const M=MODELS.meta('hall');if(late())yield;const pic=(n,o)=>({value:MODELS.tex('hall',n,o)});if(late())yield;const fx=v=>v.toFixed(5);if(late())yield;const rect=r=>'vec4('+r.map(fx).join(', ')+')';if(late())yield;
 const light=(yield*(function*(){const n=M.light.size;if(late())yield;const a=MODELS.arr('hall','light');if(late())yield;const d=new Uint8Array(4*n*n);if(late())yield;const q=new Uint8Array(n*n);if(late())yield;for(let c=0;c<4;c++){if(late())yield;q.set(a.subarray(c*n*n,(c+1)*n*n));for(let y=0;y<n;y++){if(late8())yield;for(let x=0,i=y*n;x<n;x++,i++){if(late8())yield;const v=(q[i]+(x?q[i-1]-(y?q[i-n-1]:0):0)+(y?q[i-n]:0))&255;q[i]=v;d[4*i+c]=v;}}}if(late())yield;const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);if(late())yield;t.minFilter=t.magFilter=THREE.LinearFilter;if(late())yield;t.needsUpdate=true;if(late())yield;return t;})());if(late())yield;
 const BD=M.board;if(late())yield;const BH=1272;if(late())yield;const BT0=1344;if(late())yield;const cv=document.createElement('canvas');if(late())yield;cv.width=1024;if(late())yield;cv.height=BT0;if(late())yield;const bt=new THREE.CanvasTexture(cv);if(late())yield;bt.anisotropy=8;if(late())yield;bt.generateMipmaps=true;if(late())yield;bt.minFilter=THREE.LinearMipmapLinearFilter;if(late())yield;const CLOCK={x:[762,816,886,940],y:38,w:50,h:70};if(late())yield;let shown=null;if(late())yield;
 const paint=rows=>{
 shown=rows;const c=cv.getContext('2d'),F=(px,b)=>`${b?700:400} ${px}px B612, sans-serif`,ink='#f1ebdd',dim='#a9a59c',gold='#e6b05a';c.fillStyle='#131416';c.fillRect(0,0,1024,BT0);c.textBaseline='alphabetic';
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);},leaf=(x,y,w,h)=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#34353a');g.addColorStop(.49,'#28292d');g.addColorStop(.5,'#393a3f');g.addColorStop(1,'#2b2c30');box(x-1.5,y-1.5,w+3,h+8,'#060607');box(x+2,y+h+1.5,w-4,1.5,'#3a3b3f');box(x+4,y+h+4,w-8,1.5,'#2b2c2f');c.fillStyle=g;c.fillRect(x,y,w,h);};
 const hinge=(x,y,w,h)=>{const m=y+h/2;box(x,m-1.6,w,3.2,'rgba(6,6,7,.85)');box(x,m+1.6,w,1.2,'rgba(255,255,255,.10)');box(x,m-6,4,12,'#060607');box(x+w-4,m-6,4,12,'#060607');};
 const say=(s,x,y,px,b,col,al,wide)=>{c.font=F(px,b);c.fillStyle=col;c.textAlign=al||'left';if(wide>0)c.fillText(s,x,y,wide);else c.fillText(s,x,y);},cell=(s,x,y,w,h,px,al,col,b)=>{leaf(x,y,w,h);if(s)say(s,al==='left'?x+px*.30:x+w/2,y+h/2+px*.365,px,b,col||ink,al||'center',w-px*(al==='left'? .45:.1));hinge(x,y,w,h);};
 const sign=(g,x,y,h)=>{leaf(x,y,h*.78,h);x+=h*.39;y+=h/2;c.strokeStyle=c.fillStyle=gold;c.lineWidth=h*.10;c.beginPath();if(g===2){c.arc(x,y,h*.19,0,7);c.stroke();}else{const a=h*(g? .20:.31);c.moveTo(x,y-a);c.lineTo(x,y+a*.5);c.stroke();c.beginPath();c.moveTo(x-h*.17,y+a-h*.21);c.lineTo(x+h*.17,y+a-h*.21);c.lineTo(x,y+a);c.fill();if(!g)c.fillRect(x-h*.21,y+a+h*.035,h*.42,h*.07);}hinge(x-h*.39,y-h/2,h*.78,h);};
 const put=(r,x,y,w,h,px,few)=>{
 const m=/^([\d.,]+)\s*(.*)$/.exec(r[2])||[0,'',r[2]],n=few,cw=px*.74,uw=px*1.55,g=5,x1=x+h*.78+g,x2=x+w-uw-n*(cw+g);sign(r[0],x,y,h);cell(r[1],x1,y,x2-x1-g,h,px,'left');if(r[3])say(r[3],x2-g-px*.3,y+h/2+px*.22,px*.55,0,dim,'right');
 const d=m[1].match(/\d[.,]?/g)||[];while(d.length<n)d.unshift('');for(let i=0;i<n;i++)cell(d[i],x2+i*(cw+g),y,cw,h,px);cell(m[2],x+w-uw,y,uw,h,px*.92);};
 const by=g=>rows.filter(r=>r[0]===g),head=(g,x,y)=>{say(HALL.groups[g],x,y,36,1,gold);};
 say(HALL.title,32,100,78,1,ink);for(const[i,d]of[[0,'1'],[1,'8'],[2,''],[3,'']])cell(d,CLOCK.x[i],CLOCK.y,CLOCK.w,CLOCK.h,56,'center',ink,1);box(CLOCK.x[2]-14,60,8,8,ink);box(CLOCK.x[2]-14,82,8,8,ink);box(32,126,960,2,'#4a4538');
 const n0=max(1,by(0).length),n1=max(1,by(1).length,by(2).length),free=BH-188-74-26,u=min(96,free/(n0*1.06+n1)),a0=188;head(0,32,a0-14);by(0).forEach((r,i)=>put(r,32,a0+u*1.06*i,960,u*1.06-13,min(62,u*.64),3));const a1=a0+u*1.06*n0+74;for(const g of[1,2]){const x=g===1?32:522;head(g,x,a1-14);by(g).forEach((r,i)=>put(r,x,a1+u*i,470,u-13,min(48,u*.52),3));}
 for(let i=0;i<10;i++)cell(String(i),8+56*i,BH+2,CLOCK.w,CLOCK.h-2,56,'center',ink,1);
 bt.needsUpdate=true;
 };if(late())yield;
 const own=v=>({value:v});if(late())yield;const U={uOut:pic('out',{repeat:false}),uBits:pic('bits',{repeat:false}),uAbove:pic('above',{repeat:false}),uMirror:pic('mirror',{repeat:false}),uLeaves:pic('leaves',{repeat:true}),uTrees:pic('trees',{repeat:false}),uTree:own([4,1,2,3,0].flatMap(i=>{const t=M.trees[i];return[new THREE.Vector4(...t.slice(0,4)),new THREE.Vector4(...t.slice(4))];})),uLight:own(light),uBoard:own(bt),uDim:own(new THREE.Vector4(1,1,1,0)),uDark:own(0),uSpin:own(0),uOpenR:own(0),uUp:own(.06),uTurn:own(new THREE.Vector2()),uCap:own([...HALL.who.w,...HALL.who.m].flatMap(c=>[new THREE.Vector4(...c.slice(0,4)),new THREE.Vector4(...c.slice(4))])),uFigs:own(1),uBack:own(1),uAside:own(0)};if(late())yield;
 const NC=HALL.who.w.length;if(late())yield;const O=M.out;if(late())yield;const BT=M.bits;if(late())yield;
 const HEAD=`flat varying vec3 vEye; varying vec3 vMet, vNo; uniform sampler2D uOut, uBits, uAbove, uMirror, uLeaves, uLight, uBoard; uniform vec4 uDim, uCap[${4*NC}]; uniform sampler2D uTrees; uniform vec4 uTree[10]; uniform float uDark, uSpin, uOpenR, uUp, uFigs, uBack, uAside; uniform vec2 uTurn; uniform float uHs;
const vec3 HE = vec3(0.0, 1.45, 2.0), H_SUN = vec3(-0.71515, 0.21644, 0.66457), H_SUNO = vec3(-0.63234, 0.37461, 0.67810);
const float H_S = ${M.scale.toFixed(3)};
vec3 hSq(vec3 c) { return c * c * H_S; }
`;if(late())yield;const PIC=`
float hNo(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec4 k = i.xyxy + vec4(0.0, 0.0, 1.0, 1.0); vec4 q = fract(vec4(k.x * 0.1031 + k.y * 0.11369, k.z * 0.1031 + k.y * 0.11369, k.x * 0.1031 + k.w * 0.11369, k.z * 0.1031 + k.w * 0.11369)); q = fract(q * (q + 33.33) * 17.17); return mix(mix(q.x, q.y, f.x), mix(q.z, q.w, f.x), f.y); }

float hLeaf(vec2 zy, float lod) { vec4 r = ${rect(BT.wall)}; vec2 u = clamp(vec2((zy.x + 14.0) / 32.0, 1.0 - zy.y / 7.0), 0.004, 0.996); vec2 w = vec2(sin(uT * 0.83 + zy.x * 1.7), sin(uT * 1.13 + zy.y * 2.3 + zy.x)) * vec2(0.0030, 0.011) + vec2(sin(uT * 0.31), 0.0) * 0.0025; float a = textureLod(uBits, r.xy + clamp(u + w, 0.004, 0.996) * r.zw, lod).g, b = textureLod(uBits, r.xy + clamp(u - w.yx * vec2(0.25, 3.0), 0.004, 0.996) * r.zw, lod).g; return a * b; }

float hBough(vec2 zy) { vec2 dx = dFdx(zy) / vec2(9.6, 13.8), dy = dFdy(zy) / vec2(9.6, 13.8); float k = floor((zy.x + 14.0) / 4.0), on = k < 0.5 ? 0.5 : k < 1.5 ? 1.0 : k < 2.5 ? 0.0 : k < 3.5 ? 0.75 : k < 4.5 ? 1.0 : k < 5.5 ? 0.2 : 0.9; if (on < 0.05) return 1.0; float z = zy.x + 2.3 * k; vec2 u = vec2(z / 9.6, (6.9 - zy.y) / 6.9); u.x = mod(k, 2.0) < 0.5 ? u.x : -u.x;
float w = 0.6 + 0.4 * sin(uT * 0.37 + k); vec2 a = vec2(0.0042, 0.0016) * w * vec2(sin(uT * 1.27 + zy.y * 1.9 + k * 2.0), sin(uT * 1.9 + z * 2.3)), b = vec2(0.0062, 0.0020) * w * vec2(sin(uT * 0.93 + zy.y * 1.3 + k), sin(uT * 1.4 + z * 1.7 + 1.0)); u.y = clamp(u.y, 0.01, 0.99);
float f = textureGrad(uLeaves, vec2(u.x + a.x, (u.y + a.y) * 0.5), dx, dy).g, g = textureGrad(uLeaves, vec2(u.x + b.x, clamp(u.y + b.y, 0.005, 0.995) * 0.5 + 0.5), dx, dy).g; return 1.0 - on * (1.0 - f * g); }
float hSlot(float z) { return mod(z + 14.0, 4.0); }
float hClr(float z) { return z > 14.0 ? 2.2 : 1.2; }

float hFleck(vec2 zy, float w) { float k = floor((zy.x + 14.0) / 4.0), on = k > 6.5 ? 0.45 : 0.55 + 0.35 * sin(k * 2.4), l = log2(max(w, 0.01) * 80.0); vec2 u = vec2((zy.x + 1.7 * k) / 9.6 + 0.004 * sin(uT * 0.7 + k), clamp((6.9 - zy.y) / 6.9 + 0.002 * sin(uT * 1.1 + zy.x), 0.02, 0.98)); return 1.0 - on * (1.0 - textureLod(uLeaves, vec2(u.x, u.y * 0.5), l).g * textureLod(uLeaves, vec2(u.x + 0.003 * sin(uT * 0.9), u.y * 0.5 + 0.5), l).g); }

float hSunny(vec3 p, float far) {
float t = (-16.12 - p.x) / H_SUN.x, s = 0.0; vec3 q = p + H_SUN * t; float w = 0.006 + 0.0062 * t + far;
if (t > 0.0 && q.y < 7.2 && q.z > -14.5 && q.z < 18.2) { float z = hSlot(q.z), c = hClr(q.z); s = smoothstep(-w, w, z < 2.0 + 0.5 * c ? min(z, c - z) : z - 4.0) * smoothstep(6.9 + w, 6.9 - w, q.y); if (s > 0.0) s *= hLeaf(q.zy, 0.0) * hFleck(q.zy, w); }
t = (7.2 - p.y) / H_SUN.y; q = p + H_SUN * t; w = 0.0062 * t + far; vec2 e = 4.0 - abs(q.xz - vec2(0.0, 10.0)); if (min(e.x, e.y) > -0.5) { vec4 r = ${rect(BT.roof)}; vec2 u = clamp((q.xz - vec2(-4.0, 6.0)) / 8.0 + 0.008 * vec2(sin(uT * 0.9), sin(uT * 0.7)), 0.01, 0.99); float g = textureLod(uBits, r.xy + u * r.zw, 0.0).g; vec2 l = abs(vec2(mod(q.x + 1.0, 2.0) - 1.0, mod(q.z + 1.0, 2.0) - 1.0)), b = clamp(0.09 / w, 0.0, 1.0) * smoothstep(0.045 + w, 0.045 - w, l) * (1.0 - uOpenR); s += smoothstep(-w, w, e.x) * smoothstep(-w, w, e.y) * g * g * 1.15 * (1.0 - 0.8 * b.x) * (1.0 - 0.8 * b.y); }
return s; }
const vec3 H_WARM = vec3(1.0, 0.63, 0.33), H_COOL = vec3(0.955, 0.995, 1.05), H_NIGHT = vec3(0.45, 0.63, 0.96), H_LEFT = vec3(0.007, 0.011, 0.018);
vec3 hLit(vec4 e) { return e.x * vec3(1.02, 0.77, 0.53) * uDim.x + e.y * vec3(0.76, 0.93, 1.16) * uDim.y + e.z * H_COOL * uDim.z + e.w * H_NIGHT * uDim.w; }
float hSkin(vec2 q) { q = (q - vec2(0.0, 1.5)) / vec2(8.5, 8.0); return 0.34 + 0.66 * exp(-dot(q, q)); }
vec4 hLm(vec2 u) { vec4 c = texture2D(uLight, u); return c * c * H_S; }

float hU(float a) { float s = abs(a), q = s < 40.0 ? s * 19.0 : 760.0 + (s - 40.0) * 11.0; if (a < 0.0 && s > 80.0) q = 1200.0 + (s - 80.0) * 7.9; return clamp((1810.0 + sign(a) * q) / 3072.0, 0.001, 0.999); }
vec3 hHaze(vec3 c, float k) { return mix(c, vec3(0.70, 0.70, 0.67), k); }
vec2 hCyl(vec3 o, vec3 d, float R) { vec2 q = o.xz - HE.xz; float a = max(dot(d.xz, d.xz), 1e-6), b = dot(q, d.xz), c = dot(q, q) - R * R, t = (-b + sqrt(max(b * b - a * c, 0.0))) / a; vec3 p = o + d * t - HE; return vec2(hU(degrees(atan(p.x, -p.z))), p.y / R); }
vec4 hBand(vec2 b, float u, float f, float lod) { float e = min(0.5 * exp2(lod) / 1024.0, b.y * 0.45); return textureLod(uOut, vec2(u, clamp(b.x + b.y * f, b.x + e, b.x + b.y - e)), lod); }
vec4 hBit(vec4 r, vec2 u, float lod) { if (max(abs(u.x - 0.5), abs(u.y - 0.5)) > 0.5) return vec4(0.0); return textureLod(uBits, r.xy + clamp(u, 0.006, 0.994) * r.zw, lod); }
vec3 hOut(vec3 o, vec3 d, float px, float soft, bool fine) {
float lod = max(log2(px * 960.0) + soft, soft); vec2 c = hCyl(o, d, 190.0); vec3 col = textureLod(uOut, vec2(c.x, clamp(${fx(O.far[0])} + ${fx(O.far[1])} * (0.40 - c.y) / 0.422, 0.004 + 0.5 * exp2(lod) / 1024.0, ${fx(O.far[0]+O.far[1])} - 0.5 * exp2(lod) / 1024.0)), lod).rgb; col = hSq(col);
if (fine) {
vec3 w = vec3(-30.57, 34.12, -146.1), n = vec3(-0.2048, 0.0, -0.9788), q = o + d * (dot(w - o, n) / dot(d, n)) - w; vec2 m = vec2(dot(q, vec3(0.9788, 0.0, -0.2048)), q.y); float r = length(m), l2 = max(log2(px * 149.0 / 0.148) + soft + 0.35, 0.0); vec3 lit = mix(vec3(1.0), vec3(2.0, 1.45, 0.92), smoothstep(12.0, -30.0, m.x));
if (abs(m.x) < 34.0 && m.y > -34.3 && m.y < 34.0) {
vec4 t = hBit(${rect(BT.tower)}, vec2((m.x + 34.0) / 68.0, (5.0 - m.y) / 39.27), l2); col = mix(col, hHaze(hSq(t.rgb) * lit, 0.32), t.a);
float cs = cos(uSpin), sn = sin(uSpin); vec2 k = vec2(cs * m.x + sn * m.y, cs * m.y - sn * m.x); vec4 g = hBit(${rect(BT.ring)}, vec2(k.x, -k.y) / 61.6 + 0.5, l2); col = mix(col, hHaze(hSq(g.rgb) * lit, 0.40), g.a);
if (r > 25.5) { float a = atan(k.y, k.x) / 0.4188790, i = floor(a + 0.5); for (int j = -1; j < 2; j++) { float h = (i + float(j)) * 0.4188790 + uSpin; vec2 e = m - 30.48 * vec2(cos(h), sin(h)); vec4 b = hBit(${rect(BT.cabin)}, vec2((e.x + 1.75) / 3.5, (0.25 - e.y) / 4.3), max(l2 - 1.0, 0.0)); col = mix(col, hHaze(hSq(b.rgb) * mix(vec3(1.0), lit, 0.5), 0.30), b.a); } }
} }
if (d.y < -0.001) { vec3 p = o + d * ((-0.15 - o.y) / d.y) - HE; float s = 1.6 / max(length(p.xz), 0.1); if (s > 0.0128) { float g = (sqrt(s) - 0.113137) / 0.274161; col = mix(col, hSq(hBand(vec2(${O.ground.map(fx).join(', ')}), hU(degrees(atan(p.x, -p.z))), g, lod).rgb), smoothstep(0.0128, 0.0140, s)); } }
float near = smoothstep(0.448, 0.396, c.x); c = hCyl(o, d, mix(102.0, 48.0, near)); { float g = (0.245 - c.y) / 0.267; if (g > 0.0 && g < 1.0) { vec4 t = hBand(vec2(${O.wood.map(fx).join(', ')}), c.x, g, lod); col = mix(col, hSq(t.rgb), t.a); } }
if (fine) for (int i = 0; i < 5; i++) { vec4 a = uTree[2 * i], r = uTree[2 * i + 1]; vec2 n = normalize(a.xy - HE.xz), g = vec2(-n.y, n.x); float t = dot(a.xy - o.xz, n) / dot(d.xz, n), y = (o.y + d.y * t + 0.15) / a.w, x = dot(o.xz + d.xz * t - a.xy, g) / (2.0 * a.z) + 0.5; x += 0.0035 * y * sin(uT * 0.8 + float(i) * 2.0 + y * 2.0); if (t > 0.0 && min(x, y) > 0.003 && max(x, y) < 0.997) { vec4 k = textureLod(uTrees, r.xy + vec2(x, 1.0 - y) * r.zw, max(log2(px * t * 48.0) + soft, 0.0)); col = mix(col, hSq(k.rgb), k.a); } }
c = hCyl(o, d, 31.0); { float g = (0.36 - c.y) / 0.426667; if (g > 0.0 && g < 1.0) { vec4 t = hBand(vec2(${O.garden.map(fx).join(', ')}), c.x + 0.0006 * sin(uT * 0.9 + c.y * 9.0) * smoothstep(0.0, 0.3, c.y), g, lod); col = mix(col, hSq(t.rgb), t.a); } }
return col; }

vec3 hTint(vec3 c, float away) { float k = smoothstep(0.0, 1.0, clamp(uDark * 1.9 - 0.9 * away, 0.0, 1.0)); float y = dot(c, vec3(0.25, 0.6, 0.15)); return mix(c * vec3(0.405, 0.408, 0.400), vec3(0.013, 0.019, 0.030) + y * vec3(0.013, 0.020, 0.034), k); }

float hBox(vec3 p, vec3 a, vec3 b) { vec3 u = (a - p) / H_SUNO, v = (b - p) / H_SUNO, n = min(u, v), f = max(u, v); float t0 = max(max(n.x, n.y), max(n.z, 0.0)), t1 = min(min(f.x, f.y), f.z); return smoothstep(0.05, -0.05 - 0.02 * t0, t1 - t0); }
float hRoofSun(vec3 p, vec3 n) { p += n * 0.015; float s = 1.0, o = 4.1 * uOpenR; s *= hBox(p, vec3(-16.5, 7.4, -17.0), vec3(-16.06, 7.72, 19.0)) * hBox(p, vec3(-17.0, 7.4, 18.06), vec3(17.0, 7.72, 18.5)); s *= hBox(p, vec3(-14.6, 7.4, 15.0), vec3(-13.2, 8.12, 17.0)) * hBox(p, vec3(-11.4, 7.4, 15.0), vec3(-10.0, 8.12, 17.0)); if (p.y < 7.76) s *= hBox(p, vec3(-4.2, 7.4, 5.8), vec3(4.2, 7.78, 14.2)); s *= hBox(p, vec3(-4.12 - o, 7.81, 5.9), vec3(-o, 7.86, 14.1)) * hBox(p, vec3(o, 7.81, 5.9), vec3(4.12 + o, 7.86, 14.1)); return s; }
float hPanel(vec2 q) { vec2 e = vec2(12.0, 12.0) - abs(q - vec2(0.0, 2.0)), r = abs(q - vec2(0.0, 10.0)) - 4.0; return smoothstep(-0.02, 0.02, min(e.x, e.y)) * smoothstep(-0.02, 0.02, max(r.x, r.y)); }
float hChip(vec2 q, float s, float px) { float see = smoothstep(0.55, 0.20, px / s); if (see <= 0.0) return 0.0; q /= s; vec2 i = floor(q), f = fract(q) - 0.5; float h = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453), g = fract(h * 57.31), a = h * 40.0, c = cos(a), n = sin(a), r = 0.16 + 0.20 * g; f = mat2(c, n, -n, c) * (f - 0.12 * vec2(c, n)); return see * (fract(h * 91.7) > 0.5 ? 0.085 : -0.11) * smoothstep(r + px / s, r - px / s, length(f * vec2(1.0, 1.3 + 0.8 * g)) + 0.05 * sin(a + 5.0 * f.x / 0.3)); }
float hLine(float x, float w, float px) { return clamp((w * 0.5 - abs(x)) / px + 0.5, 0.0, 1.0) * min(1.0, w / px); }
`;if(late())yield;
 const FLAPS=`

vec3 hDigit(float n, vec2 u) { return textureGrad(uBoard, vec2((8.0 + 56.0 * n + u.x) / 1024.0, 1.0 - (${fx(BH)} + 1.0 + u.y) / ${fx(BT0)}), dFdx(vUv) * vec2(0.7, 0.66), dFdy(vUv) * vec2(0.7, 0.66)).rgb; }
vec3 hBoard(vec2 q) { vec3 t = textureGrad(uBoard, vec2(q.x / 1024.0, 1.0 - q.y / ${fx(BT0)}), dFdx(vUv) * vec2(0.7, 0.66), dFdy(vUv) * vec2(0.7, 0.66)).rgb; float y = q.y - 38.0; if (y < 0.0 || y > 68.0 || q.x < 886.0 || q.x > 990.0) return t; bool last = q.x > 939.0; float x = q.x - 886.0 - (last ? 54.0 : 0.0); if (x > 50.0) return t;
float m = 40.0 + mod(floor(uT / 60.0), 20.0), p = m < 40.5 ? 59.0 : m - 1.0, a = last ? mod(m, 10.0) : floor(m / 10.0), b = last ? mod(p, 10.0) : floor(p / 10.0), f = clamp(fract(uT / 60.0) * 60.0 / 0.5, 0.0, 1.0), h = 35.0, k = y - h; if (uT < 1.0 || a == b) f = 1.0;
if (k < 0.0) { float c = cos(f * 3.1416); return c > 0.02 && -k < h * c ? hDigit(b, vec2(x, h + k / c)) * (1.0 - 0.5 * f) : hDigit(a, vec2(x, y)); }
float c = -cos(f * 3.1416); return c > 0.02 && k < h * c ? hDigit(a, vec2(x, h + k / c)) : hDigit(b, vec2(x, y)); }
`;if(late())yield;
 const TOEYE='vEye = (eye - W[3].xyz) * mat3(W) / dot(W[0].xyz, W[0].xyz);';if(late())yield;const NOLIGHT='m.col = vec3(0.0); m.open = 0.0; m.sun = 0.0; m.rough = 1.0;';if(late())yield;const add=(g,m,o)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;if(o)e.renderOrder=o;G.add(e);return e;};if(late())yield;
 const form=n=>{const g=new THREE.BufferGeometry();for(const[k,w,q]of[['position',3,true],['aN',2,true],['aCol',4,true],['aBake',4,true],['aUv',2,true]])g.setAttribute(k,new THREE.BufferAttribute(MODELS.arr('hall',n+'.'+k),w,q));g.setIndex(new THREE.BufferAttribute(MODELS.arr('hall',n+'.index'),1));g.userData={box:M[n].box};return g;};if(late())yield;const hg=form('hall');if(late())yield;
 const house=add(hg,FX.solid(set,{geo:hg,col:'#ffffff',uv:true,near:1,uniforms:U,head:HEAD+'varying vec4 vLamp; flat varying float vKind;',fhead:PIC+FLAPS,move:'vKind = floor(aCol.a * 12.75 + 0.5); if (vKind > 8.5 && vKind < 9.5 || vKind > 10.5) p.x += (aUv.x < 0.5 ? -4.1 : 4.1) * uOpenR; if (vKind > 0.5 && vKind < 1.5 || vKind > 2.5 && vKind < 3.5) p.x += uAside; vMet = p; vNo = n; vLamp = aBake * aBake * '+M.scale.toFixed(3)+';',last:TOEYE,body:`{
vec3 D = normalize(vMet - vEye), N = normalize(vNo), c; float px = max(length(fwidth(vMet)), 1e-4); ${NOLIGHT}
if (vKind < 4.5) {
vec3 e = hLit(vLamp); float s = uDim.x > 0.001 ? max(dot(N, H_SUN), 0.0) : 0.0; if (s > 0.0) s *= hSunny(vMet + N * 0.02, 0.0); e += H_WARM * (1.25 * s * uDim.x); c = vCol.rgb * e;
if (vKind > 0.5 && vKind < 1.5) { vec3 t = hBoard(vec2(vUv.x * 1024.0, (1.0 - vUv.y) * ${fx(BH)})); t *= t; c = t * (0.30 + 0.55 * e) * (1.0 - 0.45 * uDark); }
else if (vKind > 1.5 && vKind < 2.5) { c = c * 0.45 + mix(vec3(0.40, 0.37, 0.32), vec3(0.62, 0.60, 0.55), smoothstep(0.0, 0.9, vUv.y)) * (0.95 * uDim.z + 0.02 * uDim.w) * (0.80 + 0.20 * sin(3.1416 * vUv.x)); }
float F = pow(1.0 - max(dot(N, -D), 0.0), 5.0); if (vKind > 3.5) { float rib = abs(fract(vUv.x * 1.4 / 0.028) - 0.5) * 2.0; c *= 1.0 - (0.30 * smoothstep(0.55, 1.0, rib) - 0.10 * smoothstep(0.45, 0.0, rib)) * smoothstep(0.012, 0.003, px); c *= 1.0 - 0.7 * hLine((vUv.y - 0.5) * 0.6, 0.006, px); c += e * 0.10 * pow(max(N.y, 0.0), 3.0); } c += e * (0.03 + 0.22 * F) * (vKind > 0.5 && vKind < 1.5 ? 0.12 : vKind > 1.5 ? 1.0 : 0.6);
} else if (vKind < 5.5) {
float a = abs(N.x) > 0.5 ? vMet.z : vMet.x; float j = max(hLine(mod(a + 1.0, 2.0) - 1.0, 0.014, px), hLine(vMet.y - 2.72, 0.014, px)), k = floor((a + 32.0) * 0.5) + 17.0 * step(2.72, vMet.y); c = vCol.rgb * hLit(hLm(vUv)); c *= 0.985 + 0.03 * fract(sin(k * 12.9898) * 43758.5453); float s = max(dot(N, H_SUN), 0.0); if (s > 0.0 && uDim.x > 0.001) c += vCol.rgb * H_WARM * (1.25 * s * uDim.x * hSunny(vMet, 0.0));
c *= 1.0 - 0.62 * j; float g = smoothstep(px, -px, vMet.y - 0.045); c = mix(c, c * 0.16 + H_NIGHT * 1.1 * uDim.w, g); c *= 1.0 - 0.10 * exp(-vMet.y * 14.0) * (1.0 - uDim.w);
} else if (vKind < 6.5) {
vec2 q = vMet.xz; float on = hPanel(q), dim = uDim.z; vec2 g = abs(mod(q + 2.0, 4.0) - 2.0); float j = max(hLine(g.x, 0.03, px), hLine(g.y, 0.03, px)); vec2 w = (q - vec2(0.0, 2.0)) / 12.0; c = vCol.rgb * hLit(hLm(vUv)); vec2 b = 1.0 - g / 2.0; float glow = 0.90 + 0.10 * (1.0 - pow(max(1.0 - g.x / 2.0, 1.0 - g.y / 2.0), 6.0)); c = mix(c, H_COOL * (hSkin(q) * glow * dim) * (1.0 - 0.32 * j) + c * 0.25, on);
vec2 e = abs(vec2(12.0, 12.0) - abs(q - vec2(0.0, 2.0))); vec2 ins = step(abs(q - vec2(0.0, 2.0)), vec2(12.06)); float rim = max(hLine(e.x, 0.05, px) * ins.y, hLine(e.y, 0.05, px) * ins.x); c *= 1.0 - 0.45 * rim;
} else if (vKind < 9.5) {
float s = max(dot(N, H_SUNO), 0.0); if (s > 0.0 && vMet.y > 7.2 && vKind < 9.0) s *= hRoofSun(vMet, N); vec3 sky = vec3(0.22, 0.28, 0.40) * (0.62 + 0.38 * N.y); if (vKind > 7.5 && vKind < 8.5) { vec2 g = abs(mod(vMet.xz + 2.0, 4.0) - 2.0), e = vec2(16.06, 17.0) - abs(vMet.xz - vec2(0.0, 1.0)); vec2 r = max(abs(vMet.xz - vec2(0.0, 10.0)) - 4.2, 0.0); sky *= 1.0 - 0.45 * exp(-max(min(e.x, e.y), 0.0) / 0.20) - 0.40 * exp(-length(r) / 0.16); s *= 1.0 - 0.25 * hLine(g.x, 0.06, px); sky *= 1.0 - 0.18 * hLine(g.x, 0.06, px); float n = hNo(vMet.xz * vec2(0.5, 0.22)) * 0.6 + hNo(vMet.xz * vec2(3.0, 1.2)) * 0.4; s *= 0.90 + 0.16 * n; sky *= 0.93 + 0.12 * n; }
c = vCol.rgb * (H_WARM * vec3(1.0, 1.08, 1.25) * 1.55 * s + sky); if (vKind > 8.5) { vec3 e = vCol.rgb * hLit(vLamp); c = N.y < -0.5 ? e : vEye.y < 7.0 ? mix(e, c, 0.5) : c; }
} else if (vKind < 10.5) { vec2 u = (vMet.xz + 70.0) / 140.0; c = hSq(texture2D(uAbove, u).rgb); float gy = dot(c, vec3(0.3, 0.6, 0.1)); c = mix(vec3(gy) * vec3(0.95, 1.0, 0.86), c, 0.62) * 0.52; float n1 = hNo(vMet.xz * 3.1), n2 = hNo(vMet.xz * 11.0) * smoothstep(0.12, 0.03, px), n3 = hNo(vMet.xz * 0.45); c *= 0.72 + 0.26 * n1 + 0.24 * n2 + 0.10 * n3; fxCov *= smoothstep(69.0, 48.0, length(vMet.xz)); }
else { vec3 R = reflect(D, N); float up = clamp(R.y, 0.0, 1.0), k = 0.10 + 0.75 * pow(1.0 - up, 3.0); c = mix(vec3(0.30, 0.34, 0.42), vec3(0.10, 0.16, 0.27), up) * k * 1.6; c += vec3(0.16, 0.165, 0.165) * uDim.z * up * up + vec3(0.010, 0.014, 0.016); c += H_WARM * 0.10 * smoothstep(0.55, 0.8, hNo(R.xz * 5.0 + vMet.xz * 0.05)) * k; }
m.emi = c * uBack; }`}));if(late())yield;const house0=add(form('hall0'),house.material);if(late())yield;
 const flat=(x0,x1,z0,z1,y)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x0,y,z1,x1,y,z1,x1,y,z0,x0,y,z0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);return g;};if(late())yield;
 const FIGS=`

vec2 hSeg(vec3 o, vec3 d, vec4 a, vec4 b, float blur) { vec3 u = b.xyz - a.xyz, w = o - a.xyz; float uu = dot(u, u), ud = dot(u, d), wu = dot(w, u), wd = dot(w, d), k = uu - ud * ud, s = clamp((wu - ud * wd) / max(k, 1e-5), 0.0, 1.0), t = max(dot(a.xyz + u * s - o, d), 0.0); float e = length(o + d * t - a.xyz - u * s), r = mix(a.w, b.w, s), w2 = blur * t + 0.004; return vec2(smoothstep(r + w2, r - w2, e), t); }
vec3 hIn(vec3 p, int i) { p.x -= i == 0 ? -0.55 : 0.55; p.y -= uUp; float a = radians(i == 0 ? uTurn.x : uTurn.y), c = cos(a), s = sin(a); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }
vec3 hTurnD(vec3 d, int i) { float a = radians(i == 0 ? uTurn.x : uTurn.y), c = cos(a), s = sin(a); return vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); }

vec3 hSide(vec3 p, vec3 R, float t, bool ends, float bl) {
vec3 h = p + R * t, b;
if (ends && R.z < 0.0) { vec2 m = hCyl(p, R, 90.0); float far = p.z + 14.0; b = hTint(hSq(textureLod(uMirror, vec2(m.x, clamp((0.48 - m.y) / 0.50, 0.004, 0.996)), 0.4 + 2.0 * smoothstep(0.5, 16.0, far)).rgb), abs(h.x) / 16.0); b = mix(b, vec3(0.24, 0.23, 0.22) * (0.1 + 0.9 * uDim.y), smoothstep(-0.25, 0.25, h.y + R.y * 2.4 / max(-R.z, 0.02) - 6.9));
b = mix(b, vec3(0.20) * uDim.z + H_LEFT, smoothstep(0.05 + 0.03 * far, 0.02, h.y) * smoothstep(3.0, 0.0, far)); float tc = (-13.5 - p.z) / R.z; if (tc > 0.0) { float x = p.x + R.x * tc, e = abs(mod(x, 4.0) - 2.0), w = 0.004 + 0.030 * tc; b = mix(b, vec3(0.46) * uDim.z + H_LEFT, 0.94 * clamp(0.16 / (0.16 + w), 0.0, 1.0) * smoothstep(0.08 + w, 0.08 - w, e)); } }
else if (!ends && R.x < 0.0) { float cl = 0.5 * hClr(h.z), z = abs(mod(h.z + 16.0 - cl, 4.0) - 2.0), g = smoothstep(cl - bl, cl + bl, z); vec2 m = hCyl(p, R, 70.0); b = hTint(mix(hSq(textureLod(uMirror, vec2(m.x, clamp((0.48 - m.y) / 0.50, 0.004, 0.996)), 1.5).rgb), vec3(0.0), g), 0.5); b += g * uDim.x * (H_WARM * (0.44 * hLeaf(h.zy, 3.0)) + vec3(0.13, 0.15, 0.18)); }
else { vec2 u = ends ? vec2((h.x + 16.0) * 4.0, 160.0 + h.y * 4.058) : vec2(128.0 + (h.z + 14.0) * 4.0, 160.0 + h.y * 4.058); b = 0.82 * hLit(hLm(clamp(u, vec2(ends ? 0.5 : 128.5, 160.5), vec2(ends ? 127.5 : 255.5, 187.5)) / 256.0)); if (!ends) b += H_WARM * 0.45 * uDim.x * hSunny(vec3(15.98, h.yz), bl * 0.5); }
return b; }
vec2 hFigure(vec3 p, vec3 R, float blur) {
vec2 best = vec2(0.0, 1e3); for (int i = 0; i < 2; i++) { vec3 o = hIn(p, i), d = hTurnD(R, i); float t0 = -dot(o.xz, d.xz) / max(dot(d.xz, d.xz), 1e-5), e = length(o.xz + d.xz * t0); if (e > 0.75 || t0 < -0.5) continue; float a = 0.0, far = 1e3; for (int k = 0; k < ${NC}; k++) { int n = 2 * (k + i * ${NC}); vec2 h = hSeg(o, d, uCap[n], uCap[n + 1], blur); a = 1.0 - (1.0 - a) * (1.0 - h.x); if (h.x > 0.05) far = min(far, h.y); } a *= uFigs; float w = 0.45 - e, b = blur * max(t0, 0.0) + 0.004, y0 = o.y + d.y * (t0 - sqrt(max(0.2025 - e * e, 0.0))); float te = t0 - sqrt(max(0.2025 - e * e, 0.0)), pl = smoothstep(-b, b, w) * smoothstep(b, -b, y0) * smoothstep(-0.01, 0.01, te); a = max(a, pl); if (a > best.x) best = vec2(a, min(far, max(t0 - 0.45, 0.05))); } return best; }
float hShade(vec3 p) {
float s = 1.0; for (int i = 0; i < 2; i++) { vec3 o = hIn(p, i); float r = length(o.xz), h = uUp; s *= 1.0 - 0.80 * exp(-max(r - 0.42, 0.0) / (0.016 + 0.05 * h)) * step(0.40, r) - (0.20 + 0.10 * min(h, 1.0)) * exp(-max(r - 0.45, 0.0) / (0.10 + 0.35 * h)) - 0.10 * uFigs * exp(-r * r / 1.6); s *= 1.0 - 0.95 * step(r, 0.41); } return s; }
`;if(late())yield;
 const FL=`{
vec3 D = normalize(vMet - vEye), p = vMet; vec2 q = p.xz; float px = max(length(fwidth(vMet)), 1e-4); ${NOLIGHT}
float shade = hShade(p);
if (uAR > 0.5) { float r = min(length(q - vec2(-0.55, 0.0)), length(q - vec2(0.55, 0.0))); float a = (1.0 - shade) * 0.8 * smoothstep(2.2, 1.0, r); if (a < 0.004) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, a); return; }
if (p.z < -14.0) discard;
vec3 irr = hLit(hLm(vec2(0.5 + clamp((q.x + 16.0) * 5.0, 0.5, 159.5) - 0.5, clamp((q.y + 14.0) * 5.0, 0.5, 159.5)) / 256.0)) * shade; float sun = uDim.x > 0.001 ? hSunny(p, 0.0) : 0.0; { vec2 u = (q - vec2(${fx(M.patch[0])}, ${fx(M.patch[2])})) / vec2(${fx(M.patch[1]-M.patch[0])}, ${fx(M.patch[3]-M.patch[2])}); if (max(abs(u.x - 0.5), abs(u.y - 0.5)) < 0.495) { vec4 r = ${rect(BT.patch)}; vec3 k = textureLod(uBits, r.xy + u * r.zw, 0.0).rgb; vec2 e = smoothstep(0.5, 0.46, abs(u - 0.5)); float on = e.x * e.y; sun *= mix(1.0, k.r, on); irr *= mix(1.0, k.g, on); } } if (sun > 0.002) sun *= 1.0 - hFigure(p + vec3(0.0, 0.002, 0.0), H_SUN, 0.014).x; irr += H_WARM * (0.98 * sun * uDim.x) * mix(1.0, shade, 0.5);
vec3 alb = vec3(0.495, 0.492, 0.485) * (0.965 + 0.05 * hNo(q * 1.7) + 0.02 * hNo(q * 9.0)); { float g = max(hChip(q, 0.026, px), hChip(q + 3.7, 0.015, px)) + min(hChip(q + 9.1, 0.026, px), hChip(q + 5.3, 0.012, px)); alb *= 1.0 + g; vec2 j = mod(q, 4.0) - 2.0; alb *= 1.0 - 0.34 * max(hLine(j.x, 0.007, px), hLine(j.y, 0.007, px)); }
for (int i = 0; i < 2; i++) { vec2 g = abs(q - vec2(${fx(BD[0])} + uAside + (i == 0 ? -1.0 : 1.0) * ${fx(BD[3]/2+.03)}, ${fx(BD[2])})) - vec2(0.08, 0.26); irr *= 1.0 - 0.45 * exp(-length(max(g, 0.0)) / 0.05); }
vec3 c = alb * irr;

float nv = clamp(-D.y, 0.0, 1.0), F = 0.045 + 0.72 * pow(1.0 - nv, 3.6); vec3 R = normalize(vec3(D.x, max(-D.y, 0.002), D.z)), b; vec3 iv = 1.0 / (abs(R) + 1e-5); float ty = (6.9 - p.y) * iv.y, tz = (R.z < 0.0 ? p.z + 14.0 : 18.0 - p.z) * iv.z, tx = (R.x < 0.0 ? p.x + 16.0 : 16.0 - p.x) * iv.x, t = min(tx, tz), bl = 0.02 + 0.05 * min(t, ty), hy = p.y + R.y * t, up = smoothstep(-bl, bl, hy - 6.9);
if (up < 1.0) { b = hSide(p, R, tz < tx ? tz : tx, tz < tx, bl); float e = (tz < tx ? tx - tz : tz - tx) * (tz < tx ? abs(R.x) : abs(R.z)); if (e < bl * 2.0) b = mix(hSide(p, R, tz < tx ? tx : tz, tz >= tx, bl), b, 0.5 + 0.5 * smoothstep(0.0, bl * 2.0, e)); } else b = vec3(0.0);
t = min(t, ty); if (up > 0.0) b = mix(b, mix(vec3(0.42), H_COOL * hSkin(p.xz + R.xz * ty), hPanel(p.xz + R.xz * ty)) * uDim.z + H_LEFT, up);
{ float tb = (${fx(BD[2])} - p.z) / R.z; if (tb > 0.0 && tb < t) { vec2 k = p.xy + R.xy * tb - vec2(${fx(BD[0])} + uAside, ${fx(BD[1])}), g = abs(k) - vec2(${fx(BD[3]/2)}, ${fx(BD[4]/2)}); float w = 0.025 * tb + 0.004; vec3 f = textureLod(uBoard, vec2(k.x / ${fx(BD[3])} + 0.5, (k.y / ${fx(BD[4])} + 0.5) * 0.946 + 0.054), 2.5 + 0.35 * tb).rgb; float e = abs(abs(k.x) - ${fx(BD[3]/2+.028)}) - 0.024; b = mix(b, (vec3(0.03) + f * f * 0.7) * uDim.z, smoothstep(w, -w, g.x) * smoothstep(w, -w, g.y)); b = mix(b, vec3(0.42) * uDim.z, smoothstep(w, -w, e) * smoothstep(w, -w, g.y - 0.06) * 0.9); b = mix(b, vec3(0.42) * uDim.z, smoothstep(w, -w, e) * smoothstep(${fx(-BD[1]+BD[4]/2)}, ${fx(-BD[4]/2)}, k.y) * 0.9 * clamp(0.05 / (0.05 + w), 0.0, 1.0)); } }
{ float ts = (-8.85 - p.z) / R.z; if (ts > 0.0 && ts < t) { vec2 h2 = p.xy + R.xy * ts; float w = 0.06 * ts + 0.01, x = abs(mod(h2.x + 6.1 + 0.28, 0.56) - 0.28), a = smoothstep(0.235 + w, 0.235 - w, x) * smoothstep(-6.4 - w, -6.4 + w, h2.x) * smoothstep(-3.6 + w, -3.6 - w, h2.x) * smoothstep(0.38 - w, 0.38 + w, h2.y) * smoothstep(0.84 + w, 0.84 - w, h2.y); b = mix(b, vec3(0.50) * uDim.z + H_LEFT, a); vec2 k = abs(h2 - vec2(-3.12, 0.38)) - vec2(0.24, 0.30); b = mix(b, vec3(0.52) * uDim.z + H_LEFT, smoothstep(w, -w, k.x) * smoothstep(w, -w, k.y)); } }
{ vec2 g = hFigure(p, R, 0.05); b = mix(b, (vec3(0.60, 0.585, 0.56) * uDim.z + H_LEFT) * (0.55 + 0.45 * smoothstep(0.0, 0.5, g.y)), g.x); }
c = c * (1.0 - 0.9 * F) + b * F; m.emi = c * uBack; }`;if(late())yield;
 const FM=FX.solid(set,{geo:flat(-16,16,-14,18,0),col:'#ffffff',uniforms:U,head:HEAD,fhead:PIC+FIGS,move:'vMet = p; vNo = n;',last:TOEYE,body:FL});if(late())yield;const floor=add(flat(-16,16,-14,18,0),FM,1);if(late())yield;floor.name='hall-floor';if(late())yield;
 for(const[k,v]of[['transparent',true],['blending',THREE.CustomBlending],['blendSrc',THREE.OneFactor],['blendDst',THREE.OneMinusSrcAlphaFactor],['blendSrcAlpha',THREE.OneFactor],['blendDstAlpha',THREE.OneMinusSrcAlphaFactor],['depthWrite',false]]){if(late())yield;const d=Object.getOwnPropertyDescriptor(FM,k),own=d&&d.get?d.get:()=>d.value,set0=d&&d.set?d.set:x=>{d.value=x;};Object.defineProperty(FM,k,{configurable:true,enumerable:true,get:()=>(FX.u.uAR.value>.5?v:own.call(FM)),set:set0});}if(late())yield;
 const gg=(yield*(function*(){const p=[];if(late())yield;const ix=[];if(late())yield;const quad=(...q)=>{const n=p.length/3;p.push(...q.flat());ix.push(n,n+1,n+2,n,n+2,n+3);};if(late())yield;quad([-16.3,-.1,-14],[16.3,-.1,-14],[16.3,6.95,-14],[-16.3,6.95,-14]);if(late())yield;for(let k=0;k<8;k++){if(late())yield;const z=-14+4*k,e=z+(k===7?2.2:1.2);quad([-16.24,0,e],[-16.24,0,z],[-16.24,6.9,z],[-16.24,6.9,e]);quad([-16,0,z+4],[-16,0,e],[-16,6.9,e],[-16,6.9,z+4]);}if(late())yield;quad([-4.2,7.77,5.8],[4.2,7.77,5.8],[4.2,7.77,14.2],[-4.2,7.77,14.2]);if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(late())yield;g.setIndex(ix);if(late())yield;g.computeVertexNormals();if(late())yield;return g;})());if(late())yield;
 const glass=add(gg,FX.solid(set,{geo:gg,col:'#ffffff',near:1,uniforms:U,head:HEAD,fhead:PIC,move:'vMet = p; vNo = n;',last:TOEYE,body:`{
vec3 D = normalize(vMet - vEye), c; float px = max(length(fwidth(vMet)), 1e-4), an = max(length(fwidth(D)), 1e-5); ${NOLIGHT}
if (vMet.y > 7.5) { c = mix(vec3(0.44, 0.50, 0.58), vec3(0.15, 0.24, 0.42), smoothstep(0.2, 1.0, D.y)); float f1 = hNo(vMet.xz * 0.35 + D.xz * 6.0) * 0.6 + hNo(vMet.xz * 0.9 + D.xz * 14.0) * 0.4; c = mix(c, vec3(0.92, 0.76, 0.64), 0.35 * smoothstep(0.5, 0.85, f1)); c = mix(c, vec3(0.014, 0.022, 0.038), smoothstep(0.0, 1.0, uDark)); }
else if (vMet.z < -13.9) {
vec3 o = vEye, d = D; float tr = (-16.4 - o.z) / min(d.z, -1e-4), yo = o.y + d.y * tr, away = abs(floor(vMet.x * 0.5) + 0.5) / 8.0; c = hOut(o, d, an, uHs > 0.5 ? 0.15 : 0.7, true);
if (yo > 6.9) { vec3 q = o + d * ((6.9 - o.y) / d.y); float g = max(hLine(mod(q.x + 2.0, 4.0) - 2.0, 0.03, px * 1.3), hLine(q.z + 16.3, 0.04, px * 1.3)); c = vec3(0.66, 0.62, 0.56) * (0.70 + 0.10 * (q.z + 16.4)) * (1.0 - 0.4 * g); }
else if (yo < 0.0) { vec3 q = o + d * (-o.y / d.y); float g = max(hLine(mod(q.x, 2.0) - 1.0, 0.012, px * 2.0), hLine(q.z + 15.2, 0.012, px * 2.0)); c = vec3(0.30, 0.32, 0.36) * (1.0 - 0.35 * g) * (0.94 + 0.08 * hNo(q.xz * 2.0)); }
c = hTint(c, away);
float F = 0.075 + 0.60 * pow(1.0 - abs(D.z), 4.0); vec3 R = vec3(D.x, D.y, -D.z), h = vMet + R * ((6.9 - vMet.y) / max(R.y, 1e-3)); float zb = vMet.y + R.y / max(R.z, 0.02) * 32.0; vec3 back = R.y > 0.0 && zb > 6.9 ? H_COOL * mix(0.40, hSkin(h.xz), hPanel(h.xz)) : zb > 0.0 ? vec3(0.36, 0.36, 0.37) : vec3(0.27, 0.27, 0.28); c = c * (1.0 - F) + back * (F * uDim.z);
float jx = mod(vMet.x + 1.0, 2.0) - 1.0; c = mix(c, vec3(0.13, 0.20, 0.165) * (0.08 + uDim.z), 0.75 * hLine(jx, 0.026, px)); c = mix(c, vec3(0.012, 0.016, 0.015), 0.92 * hLine(jx, 0.009, px));
float e = min(vMet.y - 0.03, 6.86 - vMet.y); c = mix(vec3(0.26, 0.27, 0.27) * (0.06 + uDim.z) * (0.75 + 0.5 * smoothstep(0.0, 0.03, vMet.y)), c, smoothstep(-px, px, e));
c = mix(c, H_NIGHT * uDim.w, smoothstep(px, -px, vMet.y - 0.018) * uDim.w);
} else if (vMet.x < -16.1) { c = hTint(hOut(vEye, D, an, uHs > 0.5 ? 0.15 : 0.7, false), 0.3); if (vMet.y < 0.03) c = vec3(0.05); float F = 0.075 + 0.55 * pow(1.0 - abs(D.x), 4.0); c = c * (1.0 - F) + vec3(0.40) * uDim.z * F; }
else {
float cl = hClr(vMet.z), z = hSlot(vMet.z) - cl, l = hLeaf(vMet.zy, 0.0) * hBough(vMet.zy), e = min(z, 4.0 - cl - z) - 0.025, y = vMet.y / 6.9; vec3 lamp = hLit(hLm(vec2((vMet.z + 14.0) * 4.0, 190.0 + vMet.y * 4.0) / 256.0));
c = H_WARM * (0.40 * l * (0.82 + 0.30 * y)) + vec3(0.125, 0.155, 0.170) * (0.72 + 0.60 * y); c *= 0.80 + 0.20 * smoothstep(0.0, 0.35, e); c = mix(c, vec3(0.010, 0.015, 0.024), smoothstep(0.0, 1.0, clamp(uDark * 1.9 - 0.5, 0.0, 1.0))) + lamp * 0.10;
c *= 1.0 - 0.45 * exp(-max(e, 0.0) * 60.0) - 0.40 * exp(-max(6.85 - vMet.y, 0.0) * 30.0); }
m.emi = c * uBack; }`}),2);if(late())yield;
 const drum=S=>{const p=[],n=[],k=[],ix=[];[-.55,.55].forEach((x0,w)=>{const prof=[[.415,0,1,0,0],[.415,.012,1,0,0],[.437,.012,0,-1,1],[.437,.02,1,0,1],[.437,1,1,0,1],[.415,1,1,0,2],[.415,1.008,1,0,2],[.4465,1.008,0,-1,3],[.45,1.0115,1,0,3],[.45,1.0545,1,0,3],[.4488,1.0588,.7,.7,3],[.4445,1.06,0,1,3],[0,1.06,0,1,3]];const b=p.length/3;prof.forEach(([r,y,nr,ny,kind])=>{for(let i=0;i<=S;i++){const a=i/S*2*PI;p.push(x0+r*sin(a),y,r*cos(a));n.push(nr*sin(a),ny,nr*cos(a));k.push(w,kind);}});const R=S+1;for(const j of[0,2,3,5,7,8,9,10,11])for(let i=0;i<S;i++){const q=b+j*R+i;if(j!==11)ix.push(q,q+1,q+R+1);if(j===11)ix.push(q,q+1,q+R);else ix.push(q,q+R+1,q+R);}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aUv',new THREE.Float32BufferAttribute(k,2));g.setIndex(ix);return g;};if(late())yield;const pg=drum(72);if(late())yield;
 const PR=M.probe[0][0];if(late())yield;const amb=`(${[0,1,2,3,4,5].map(i=>`hLit(vec4(${PR[i].map(fx).join(', ')})) * max(${['N.x','-N.x','N.y','-N.y','N.z','-N.z'][i]}, 0.0) * abs(${['N.x','N.x','N.y','N.y','N.z','N.z'][i]})`).join(' + ')})`;if(late())yield;
 const plinths=add(pg,FX.solid(set,{geo:pg,col:'#ffffff',near:1,uv:true,uniforms:U,head:'flat varying vec2 vPl;'+HEAD,fhead:PIC+FIGS,move:'vPl = aUv; { float y = p.y, up = uUp; p.y = y >= 0.999 ? up + y - 1.06 : y > 0.5 ? max(up - 0.06, 0.012) : min(y, max(up - 0.06, 0.012)); } vMet = p; vNo = n;',last:TOEYE,body:`{
vec3 N = normalize(vNo), D = normalize(vMet - vEye); float px = max(length(fwidth(vMet)), 1e-4), kd = vPl.y; vec2 o = vMet.xz - vec2(vPl.x < 0.5 ? -0.55 : 0.55, 0.0); float r = length(o), an = radians(vPl.x < 0.5 ? uTurn.x : uTurn.y), a = atan(o.x, o.y) - an; ${NOLIGHT}
vec3 e = ${amb}, c = vec3(0.80, 0.80, 0.79) * e; float side = smoothstep(0.75, 0.2, abs(N.y)); c *= 1.0 - side * (0.10 + 0.22 * smoothstep(0.045, 0.0, vMet.y - uUp + 0.06)); c += e * 0.30 * smoothstep(0.35, 0.62, N.y) * smoothstep(0.98, 0.80, N.y); float top = step(0.5, N.y) * step(2.5, kd), sn = max(dot(N, H_SUN), 0.0); if (sn > 0.0 && uDim.x > 0.001 && uAR < 0.5) { vec3 q = vMet + N * 0.004; sn *= hSunny(q, 0.0); if (sn > 0.001) c += vec3(0.80, 0.80, 0.79) * H_WARM * (1.0 * sn * mix(1.0, 2.2, top) * uDim.x * (1.0 - hFigure(q, H_SUN, 0.010).x)); }
if (kd > 0.5 && kd < 1.5 && N.y > -0.5) { float t = a * 48.0 / 6.2831853, w = abs(fract(t) - 0.5) * 2.0, fw = length(vec2(dFdx(o).x * o.y - dFdx(o).y * o.x, dFdy(o).x * o.y - dFdy(o).y * o.x)) / (r * r) * 7.64, near = smoothstep(0.75, 0.20, fw); c *= mix(0.93, 0.66 + 0.40 * smoothstep(0.0, 0.55 + fw, w) - 0.05 * smoothstep(0.6, 1.0, w) * sign(fract(t) - 0.5), near); c *= 0.80 + 0.20 * smoothstep(0.0, 0.25, vMet.y) * smoothstep(0.0, 0.10, uUp - 0.06 - vMet.y); }
if (kd < 0.5 || kd > 1.5 && kd < 2.5) c = vec3(0.045) * e + H_NIGHT * uDim.w * 1.2;
if (kd > 2.5 && N.y < 0.6 && N.y > -0.5) { float t = degrees(a) / 10.0, s = abs(fract(t + 0.5) - 0.5) * 0.17453 * 0.45, h = vMet.y - uUp + 0.06, lng = abs(mod(floor(t + 0.5), 9.0)) < 0.5 ? 0.020 : 0.010; c *= 1.0 - 0.45 * hLine(s, 0.0014, px) * smoothstep(px, -px, abs(h - 0.036) - lng * 0.5); }
if (top > 0.5) { vec2 q = vec2(cos(an) * o.x - sin(an) * o.y, sin(an) * o.x + cos(an) * o.y); float s = 0.0; for (int i = 0; i < 2; i++) { vec2 g = (q - vec2(i == 0 ? -0.095 : 0.095, 0.03)) / vec2(0.05, 0.125); float l = length(g); s = max(s, exp(-max(l - 0.7, 0.0) * 1.9)); } c *= 1.0 - (0.62 * s + 0.16 * exp(-dot(q, q) / 0.05)) * uFigs; c *= 1.0 - 0.10 * smoothstep(px, -px, abs(r - 0.425) - 0.0008); }
c += H_NIGHT * uDim.w * 0.10 * smoothstep(0.40, 0.45, r) * (1.0 - top * 0.4); m.emi = c * mix(1.0, uBack, 0.5); }`}));if(late())yield;const plinths0=add(drum(60),plinths.material);if(late())yield;
 return Object.assign(set,{params:{hall_glass:0,hall_roof:0,plinth_w:0,plinth_m:0,plinth_up:.06},mood:{top:'#8f9499',low:'#a9a8a4',pool:'#c9c6bf',size:1.2},
 update(S,t){
 if(!L.put(S))return;const rows=SETS.hall.board||HALL.rows;if(rows!==shown)paint(rows);const g=S.hall_glass;
 U.uDark.value=sm(0,.62,g);U.uDim.value.set(1-sm(0,.40,g),.85*(1-.97*sm(.05,.60,g)),(1-.965*sm(.22,.80,g))*.74,sm(.62,1,g));U.uSpin.value=-t*2*PI/255;U.uOpenR.value=S.hall_roof;U.uTurn.value.set(S.plinth_w,S.plinth_m);U.uUp.value=max(.06,S.plinth_up);
 const ar=FX.u.uAR.value>.5,few=L.lw<-.5;glass.visible=!ar;house.visible=!ar&&!few;house0.visible=!ar&&few;plinths.visible=!few;plinths0.visible=few;
 U.uAside.value=XR.on||HALL.aside?1.5:0;
 U.uBack.value=1-.5*sm(-.25,-.75,L.lw);
 },anchors:{origin:[0,0,0]},labels:[],cam:{default:[0,0,3.6,0,0,0]}});
});
SETS.hall.prep=()=>MODELS.prep('hall')&&FX.prep();
SETS.hall.world={unit:1,at:[0,0,0],lw:[1.5,1.2,-1.15,-1.35]};
SETS.cell=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('cell');if(late())yield;const L=TRIP.level(set,SETS.cell.world);if(late())yield;const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};if(late())yield;
 FX.of(set).gain(1,1,1).fog(5,.12);if(late())yield;
 const full={value:0};if(late())yield;const others={value:1};if(late())yield;const blood={rough:.36,coat:.3,wrap:.35,thin:.25,grain:{tile:3,scale:3,bump:.1,col:.12},uniforms:{uFull:full},head:'uniform float uFull;',body:'m.col *= mix(vec3(0.21, 0.012, 0.022), vec3(0.52, 0.02, 0.018), uFull);'};if(late())yield;
 const geo=MODELS.geo('blood','cell',0);if(late())yield;const hero=new THREE.Mesh(geo,(late()?(yield):0,FX.solid(set,{...blood,geo,near:1})));if(late())yield;
 const n=22;if(late())yield;const g=FX.inst(MODELS.geo('blood','cell',1),n);if(late())yield;const{iPos,iQuat}=g.attributes;if(late())yield;const q=new THREE.Quaternion();if(late())yield;
 for(let i=0;i<n;i++){if(late())yield;const a=5.6+i*2.4,r=12+17*hash(i);iPos.setXYZW(i,r*Math.cos(a),11*(hash(i+50)-.5)-.12*r,r*Math.sin(a)-20,1);q.setFromEuler(new THREE.Euler(6*hash(i+9),6*hash(i+19),0));iQuat.setXYZW(i,q.x,q.y,q.z,q.w);}if(late())yield;
 const rest=new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{...blood,geo:g,part:others,near:1,move:'at.xyz += 0.5 * sin(uT * 0.13 + vec3(0.0, 2.0, 4.0) + float(gl_InstanceID)); q = normalize(q + 0.35 * sin(uT * 0.09 + float(gl_InstanceID) + vec4(0.0, 1.0, 2.0, 3.0)));'})));if(late())yield;
 hero.name='cell';if(late())yield;rest.name='others';if(late())yield;rest.frustumCulled=false;if(late())yield;L.g.add(hero,rest);if(late())yield;
 const N=TRIP.names(L,[['cell',[2.4,1.6,1.6],1,MARK.dive]]);if(late())yield;
 return Object.assign(set,{
 mood:{top:'#1a1420',low:'#0c080b',pool:'#5a3a34',size:1.1},
 params:{cell_a:1},
 update(S){if(!L.put(S))return;full.value=S.globin_o2/4;others.value=L.win(9,9,-6.2,-6.6);rest.visible=others.value>0;},
 anchors:N.anchors,labels:N.labels,
 });
});
SETS.cell.world={unit:1e-6,at:CELL,lw:[9,9,-7.5,-7.75]};
SETS.cell.prep=ms=>MODELS.prep('blood',ms);
SETS.globin=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('globin');if(late())yield;const L=TRIP.level(set,SETS.globin.world);if(late())yield;const M=MODELS.meta('blood');if(late())yield;const A=.1;if(late())yield;const hash=i=>{const x=Math.sin(i*91.7+47.3)*43758.5453;return x-Math.floor(x);};if(late())yield;
 const f=FX.of(set).gain(1,1,1).fog(3.4,.3);if(late())yield;f.panel=true;if(late())yield;
 const add=(m,name)=>{m.name=name;m.frustumCulled=false;L.g.add(m);return m;};if(late())yield;const free={value:-2.3};if(late())yield;const crowd={uniforms:{uClear:free},head:'uniform float uClear;'};if(late())yield;
 const to=p=>`length(fxSeat() - (uSI * modelMatrix * vec4(${p}, 1.0)).xyz)`;if(late())yield;const clear=p=>`smoothstep(0.9, 1.4, ${to(p)}) * smoothstep(uClear, uClear + 0.9, ${to(p)} - ${to('vec3(0.0)')})`;if(late())yield;
 const P=MODELS.arr('blood','crowd');if(late())yield;const N=P.length/3;if(late())yield;const NEAR=[0,40,340];if(late())yield;const drift='0.45 * sin(uT * vec3(0.7, 0.9, 0.8) + float(gl_InstanceID) * vec3(1.0, 2.0, 3.0))';if(late())yield;const put=(a,i,r)=>a.set([P[3*i]/100,P[3*i+1]/100,P[3*i+2]/100,r]);if(late())yield;
 for(const l of[0,1]){if(late())yield;
 const from=NEAR[l],n=NEAR[l+1]-from,g=FX.inst(MODELS.geo('blood','copy',l),n),q=new THREE.Quaternion();
 for(let i=0;i<n;i++){if(late8())yield;put(g.attributes.iPos.array.subarray(4*i,4*i+4),from+i,A);q.setFromEuler(new THREE.Euler(6*hash(i),6*hash(i+.3),6*hash(i+.6)));g.attributes.iQuat.array.set([q.x,q.y,q.z,q.w],4*i);}
 add(new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{...crowd,geo:g,wrap:.3,coat:.15,move:`at.xyz += ${drift}; at.w *= ${clear('at.xyz')}; if (at.w < 0.001) on = 0.0;`}))),'crowd');
 }if(late())yield;
 const balls=FX.beads(set,N-NEAR[2],{...crowd,rough:.55,wrap:.3,move:`P += ${drift}; r *= ${clear('P')};`});if(late())yield;
 for(let i=0;i<N-NEAR[2];i++){if(late())yield;put(balls.at.iPos.subarray(4*i,4*i+4),i+NEAR[2],2.7);balls.at.iCol.set([i%2?180:196,i%2?52:86,i%2?62:84,0],4*i);}if(late())yield;
 add(balls.sent(),'balls');if(late())yield;
 add(new THREE.Mesh(new THREE.SphereGeometry(1000,64,32),(late()?(yield):0,FX.solid(set,{col:'#a03038',rough:.5,wrap:.3,grain:{tile:5,scale:.011,bump:1,col:.5}}))),'ground').position.y=-1030;if(late())yield;
 const one=new THREE.Group();if(late())yield;const solid={value:1};if(late())yield;const shell={value:0};if(late())yield;const geo=MODELS.geo('blood','body',0);if(late())yield;L.g.add(one);if(late())yield;
 const body=new THREE.Mesh(geo,(late()?(yield):0,FX.solid(set,{geo,wrap:.3,coat:.15,part:solid})));if(late())yield;const glass=new THREE.Mesh(geo,(late()?(yield):0,FX.glass(set,{geo,cover:.05,edge:.5,part:shell})));if(late())yield;const inner=new THREE.Group();if(late())yield;
 const taken=M.iron.map((p,i)=>{const g=MODELS.geo('blood','haem',i),u={value:0};inner.add(new THREE.Mesh(g,FX.solid(set,{geo:g,rough:.4,wrap:.4,uniforms:{uTaken:u},head:'uniform float uTaken;',body:'m.col *= mix(vec3(0.20, 0.03, 0.09), vec3(0.95, 0.05, 0.02), uTaken); m.emi = m.col * (0.25 + 0.9 * uTaken);'})));return u;});if(late())yield;
 const NO=30;if(late())yield;const dots=FX.beads(set,4+2*NO,{rough:.3,glow:1.3});if(late())yield;const at=dots.at.iPos;if(late())yield;const way=Array.from({length:NO},(_,i)=>{const a=i*2.4,z=1.8*hash(i+7)-.9,r=Math.sqrt(1-z*z),d=38+26*hash(i+70);return[d*r*Math.cos(a),d*z,d*r*Math.sin(a)*(i<4? .2:1)];});if(late())yield;
 for(let i=0;i<4+2*NO;i++){if(late())yield;dots.at.iCol.set(i<4?[255,205,120,90]:[190,235,255,200],4*i);}if(late())yield;
 yield*inTurn(M.iron,function*(p,i){at.set([...p,1.1],4*i)});inner.add(dots);if(late())yield;one.scale.setScalar(A);if(late())yield;one.add(body,glass,inner);if(late())yield;body.name='body';if(late())yield;glass.name='glass';if(late())yield;inner.name='seats';if(late())yield;
 const names=TRIP.names(L,[['globin',[0,3.3,0],MARK.bench,MARK.open],['haem',M.iron[0].map(v=>v*A),MARK.open+1,MARK.full]]);if(late())yield;
 return Object.assign(set,{
 mood:{top:'#22090e',low:'#120507',pool:'#5c1a20',size:1.2},
 params:{globin_a:1,globin_open:0,globin_o2:0},
 update(S,t){
 if(!L.put(S))return;const open=S.globin_open;one.visible=L.lw<-7.6;free.value=3.1*L.win(-7.8,-8.3)-2.3;f.fog(3.4+.5*open,.3+.7*open);
 solid.value=1-open;shell.value=open;body.visible=open<1;glass.visible=inner.visible=open>0;dots.visible=open>.5;
 one.rotation.set(.12*Math.sin(.31*t),.3*Math.sin(.17*t),0);
 for(let i=0;i<NO;i++){
 const x=i<4?Math.max(0,Math.min(1,S.globin_o2-i)):0,u=x*x*(3-2*x),w=way[i],s=M.seat[i%4];if(i<4)taken[i].value=Math.max(0,2*x-1);
 for(let k=0;k<2;k++)for(let c=0;c<3;c++)at[4*(4+2*i+k)+c]=u*s[k][c]+(1-u)*(w[c]+4*Math.sin(.6*t+2.1*c+i)+(k? .6:-.6)*Math.sin(1.3*t+i+1.6*c));
 at[4*(4+2*i)+3]=at[4*(5+2*i)+3]=1.2;
 }
 dots.geometry.attributes.iPos.needsUpdate=true;
 },
 anchors:names.anchors,labels:names.labels,
 });
});
SETS.globin.world={unit:1e-9,at:SITE,lw:[-6.5,-6.8,-12,-12]};
SETS.globin.prep=ms=>MODELS.prep('blood',ms);
const TIMELINE={"v":1,"chapters":[{"key":"cell","name":"The ferry","a":0,"b":21},{"key":"crowd","name":"Packed full","a":21,"b":38.5},{"key":"seats","name":"Four seats","a":38.5,"b":73}],"start":{"trip_at":0,"globin_open":0,"globin_o2":0},"ev":[{"t":0,"on":"camera","what":"cam","set":"trip","view":"default"},{"t":0,"on":"trip_at","what":"ramp","dur":73,"from":0,"to":73,"note":"the way itself: story seconds, at an even pace"},{"t":0.3,"on":"panel","what":"line","line":"cell.title"},{"t":0.3,"on":"panel","what":"line","line":"cell.lede"},{"t":1.2,"on":"panel","what":"line","line":"cell.credits"},{"t":1.4,"on":"panel","what":"line","line":"cell.hero"},{"t":8.78,"on":"panel","what":"line","line":"cell.ferry"},{"t":15.87,"on":"panel","what":"line","line":"cell.in"},{"t":17.87,"on":"sound","what":"cue","name":"whoosh","set":"trip","at":"origin","opt":{"gain":0.3,"dur":5,"pitch":0.9},"note":"down into the cell"},{"t":21.3,"on":"panel","what":"line","line":"crowd.title"},{"t":22.4,"on":"panel","what":"line","line":"crowd.full"},{"t":29.66,"on":"panel","what":"line","line":"crowd.many"},{"t":38.8,"on":"panel","what":"line","line":"seats.title"},{"t":39.9,"on":"panel","what":"line","line":"seats.iron"},{"t":42,"on":"globin_open","what":"ramp","dur":2.6,"from":0,"to":1},{"t":42,"on":"sound","what":"cue","name":"rise","set":"trip","at":"origin","opt":{"gain":0.16},"note":"the body clears"},{"t":49.95,"on":"panel","what":"line","line":"seats.first"},{"t":49.95,"on":"globin_o2","what":"ramp","dur":3.6,"from":0,"to":1},{"t":53.45,"on":"sound","what":"cue","name":"snap","set":"trip","at":"origin","opt":{"gain":0.3},"note":"the first seat"},{"t":57.21,"on":"globin_o2","what":"ramp","dur":0.7,"from":1,"to":2,"note":"two"},{"t":57.81,"on":"sound","what":"cue","name":"snap","set":"trip","at":"origin","opt":{"gain":0.3,"pitch":1.12},"note":"the second"},{"t":57.96,"on":"globin_o2","what":"ramp","dur":0.5,"from":2,"to":3,"note":"three"},{"t":58.36,"on":"sound","what":"cue","name":"snap","set":"trip","at":"origin","opt":{"gain":0.3,"pitch":1.26},"note":"the third"},{"t":58.55,"on":"globin_o2","what":"ramp","dur":0.6,"from":3,"to":4,"note":"four"},{"t":59.05,"on":"sound","what":"cue","name":"snap","set":"trip","at":"origin","opt":{"gain":0.34,"pitch":1.5},"note":"the fourth"},{"t":59.96,"on":"panel","what":"line","line":"seats.full"},{"t":62.36,"on":"sound","what":"cue","name":"whoosh","set":"trip","at":"origin","opt":{"gain":0.3,"dur":5,"pitch":1.1},"note":"back out"},{"t":71.21,"on":"panel","what":"line","line":"seats.go"},{"t":71.21,"on":"panel","what":"line","line":"seats.credits"}],"fp":"4ba191d8","narration":{"sync":[[0,0],[80.3,73]],"ends":{}}};
const TEXT={"langs":["en"],"strings":{"ch.cell":{"en":"The ferry"},"ch.crowd":{"en":"Packed full"},"ch.seats":{"en":"Four seats"},"cell.title":{"en":"Four seats for oxygen"},"cell.lede":{"en":"What a red blood cell is full of"},"cell.hero":{"en":"A red blood cell, <b>{0}</b> micrometres across. {1} in a row are as wide as a sheet of paper is thick."},"cell.hero.say":{"en":"This is a red blood cell. Put thirteen of them side by side, and they are just as wide as a sheet of paper is thick."},"cell.ferry":{"en":"It is a <b>ferry</b>, and its passengers are oxygen."},"cell.ferry.say":{"en":"Think of it as a ferry. Its passengers are oxygen. And about once a minute, it sails right round your body."},"cell.in":{"en":"So where do they <b>sit</b>?"},"cell.in.say":{"en":"But where do the passengers sit? Let's go in, and have a look."},"cell.credits":{"en":"The cell's shape: Evans and Fung 1972. Haemoglobin: Protein Data Bank 2DN1. Colours are for telling apart."},"crowd.title":{"en":"Packed with one protein"},"crowd.full":{"en":"Of all the proteins in it, nearly every one is the same: <b>haemoglobin</b>."},"crowd.full.say":{"en":"Under its thin skin, nearly every protein is one and the same. Haemoglobin. That is what makes your blood red."},"crowd.many":{"en":"About <b>{0} million</b> in this one cell, some {1} nanometres from one to the next."},"crowd.many.say":{"en":"There are about two hundred and seventy million of them in here, shoulder to shoulder. And each of them is a bench, with four seats."},"seats.title":{"en":"A bench with four seats"},"seats.iron":{"en":"In each seat sits one atom of <b>iron</b>. The oxygen holds on to it."},"seats.iron.say":{"en":"Here is one of those benches. Look right through it, and there are the seats. In the middle of each one sits a single atom of iron. That's what the oxygen holds on to."},"seats.first":{"en":"The first one finds it hard. Then the others get in <b>more easily</b>."},"seats.first.say":{"en":"The first passenger finds it hard to get in. But once it sits, the whole bench shifts a little. And now the others get in more easily. Two. Three. Four."},"seats.full":{"en":"{0} million benches, {1} seats each: about <b>a billion</b> oxygens in one cell. Full, it turns bright red."},"seats.full.say":{"en":"Two hundred and seventy million benches, with four seats each. That's about a billion passengers, on one small ferry. And with every seat taken, the whole cell turns a brighter red."},"seats.go":{"en":"Try it yourself"},"seats.credits":{"en":"The molecule is drawn full all along; in life its shape shifts as the seats fill, and all of this is over in a blink."},"ch.explore":{"en":"Explore"},"scene.trip":{"en":"The way"},"scene.trip.about":{"en":"From a red blood cell down to one of its proteins."},"tab.way":{"en":"The way"},"ctl.cell":{"en":"The cell"},"ctl.crowd":{"en":"The crowd"},"ctl.seats":{"en":"Four seats"},"x.way":{"en":"Along the way"},"x.wide":{"en":"{0} across"},"x.way.page":{"en":"Zoom with the wheel, or pick a place. Drag to look around."},"x.way.xr":{"en":"Zoom with the right stick, or press a place."},"x.o2":{"en":"Seats taken"},"x.of":{"en":"{0} of {1}"},"x.o2.note":{"en":"Empty the seats, then go back to the cell: it turns dark, as blood does on its way back to the lungs."},"mark.paper":{"en":"a sheet of paper"},"mark.cell":{"en":"a red blood cell"},"mark.bug":{"en":"a bacterium"},"mark.virus":{"en":"a flu virus"},"mark.globin":{"en":"haemoglobin"},"mark.haem":{"en":"one seat"},"pace.slow":{"en":"far slower than life"},"lbl.cell":{"en":"Red blood cell"},"lbl.globin":{"en":"Haemoglobin"},"lbl.globin.is":{"en":"one protein, four parts"},"lbl.haem":{"en":"A seat"},"lbl.haem.is":{"en":"a haem, iron in its middle"}}};
const SET_ORDER=['trip','hall','cell','globin'];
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
 amber:['cell.in','crowd.many','seats.full'],
 values:{'cell.hero':[FACTS.across.toFixed(1),FACTS.row],'crowd.many':[FACTS.millions,FACTS.apart.toFixed(0)],'seats.full':[FACTS.millions,FACTS.seats]},
});
function buildStory(){
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
const SCENES=[['trip',T('scene.trip'),T('scene.trip.about')]];
const TABS=[['way',T('tab.way')]];
const HAND=wayHand({label:T('x.way')});
const XDEF={
 way:{first:STOPS.seats,kind:'num',num:HAND.num,set:HAND.set},
 o2:{first:4,kind:'num',num:{label:T('x.o2'),min:0,max:4,step:1,text:v=>T('x.of',v,FACTS.seats)},param:'globin_o2'},
};
const COLLAB_V=1;
const PANES={
 way:()=>[
 {sub:{page:T('x.way.page'),xr:T('x.way.xr')}},
 {chips:HAND.stops},{field:'way'},{field:'o2'},
 {note:T('x.o2.note'),room:40,lines:3},
 ],
};
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS STEP orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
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
