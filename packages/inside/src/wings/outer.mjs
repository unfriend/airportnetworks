// The text of the two outer wings' programs (vienna.mjs and globe.mjs describe them for the story's build, src/SPEC.md, section 9.3): what is taken of each giver, what is changed in it as it is
// pasted (EDITS), and our own part after it (vienna.js; routes.js, globe.js). bundle.mjs puts both into one file for the driver page.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FILL } from '../models/town-plan.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..', '..'), read = f => fs.readFileSync(path.join(here, f), 'utf8').replace(/^if \(typeof module !== 'undefined'\).*\n?/m, '');
// the weather as every shader reads it, at a place u (360 km the unit). How cloudy it is there says the cover (Europe on one real afternoon), read a little to one side and the other (weBank: c), so that its rims are
// torn and not round; where it is thick there is a sheet in billows (q; q1 the same two kilometres nearer the sun, for its lit side and for its shade on the land), and among and round it the heaps of the photographed
// clouds, each with its number against c. Together they have a depth, and what lies under them shows through as through so much mist (weOn): with an edge of its own for each they were white pebbles on a map.
// (the same sum says where the sheet has squares: src/models/vienna/cells.py; after a change here, there too)
const WEATHER_IN = `uniform sampler2D uCov; float weFar = 0.0, weRel = 0.0; float weCover(highp vec2 m) { highp vec2 g = m / 1.4e6; return texture2D(uCov, 0.5 + g / (1.0 + abs(g))).r; }
vec2 weSun() { return uKey.xz / max(length(uKey.xz), 0.01); }
vec4 weBank(highp vec2 u) { vec2 A = texture2D(uNoise, vec2(0.8 * u.x + 0.6 * u.y, 0.8 * u.y - 0.6 * u.x) * 0.43).rg, B = texture2D(uNoise, vec2(0.8 * u.x - 0.6 * u.y, 0.8 * u.y + 0.6 * u.x) * 1.9).rg;
  float c = weCover(u * 3.6e5 + (6.5e4 * (A - 0.5) + 2.6e4 * (B - 0.5)) * smoothstep(0.139, 0.472, length(u))), k = 2.2 * smoothstep(0.06, 0.40, c), n = 0.40 * A.r + 0.34 * B.r - 0.5; highp vec2 v = u + 0.006 * weSun();
  // (far from the town whole decks lie over the land, and the one fine noise was a plaster with flat plates in it, as it ran against its ceiling, and came round again every 37 km: weFar. There broad billows carry it, two patterns of them that never fall on each other, and its thickness has no ceiling, only less and less to add)
  highp vec2 d = vec2(0.6 * u.x + 0.8 * u.y, 0.6 * u.y - 0.8 * u.x), d1 = vec2(0.6 * v.x + 0.8 * v.y, 0.6 * v.y - 0.8 * v.x), e = vec2(0.28 * u.x - 0.96 * u.y, 0.28 * u.y + 0.96 * u.x), s = weSun(), e1 = e + 0.018 * vec2(0.28 * s.x - 0.96 * s.y, 0.28 * s.y + 0.96 * s.x);
  weFar = smoothstep(0.40, 1.10, length(u)); vec3 D = texture2D(uNoise, d * 9.7).rgb; vec2 r = 1.30 * c - 0.26 + k * (n + mix(0.26, 0.08, weFar) * vec2(D.r, texture2D(uNoise, d1 * 9.7).r) + 0.27 * weFar * vec2(dot(texture2D(uNoise, e * 2.1).rg, vec2(1.0)), dot(texture2D(uNoise, e1 * 2.1).rg, vec2(1.0)))), m = max(r, 0.0); weRel = r.x - r.y;
  return vec4(mix(min(m, 1.2), 1.2 - 1.2 * exp(-0.833 * m * (1.0 + 0.35 * m)), weFar), c, D.b); }
float weGate(float a, float c) { return smoothstep(-0.15, 0.45, 1.3 * c + 0.06 * min(20.0 * c, 1.0) - 0.60 * a); }
float weDeep(float q, float r, float h, float b) { return 1.7 * q * q * (0.55 + 0.9 * r + 0.25 * b) + 2.0 * h * h + 0.30 * h; }
float weOn(float t) { float a = 1.0 - exp(-t); return a * smoothstep(0.015, 0.20, a); }
`;
const WEATHER_LIT = `vec2 weAll(highp vec2 u, vec4 k) { vec4 w = texture2D(uWea, u), b = texture2D(uWea, u, 2.0); float g = weGate(w.a, k.z), d = weFar * smoothstep(0.30, 1.0, k.x), z = mix(w.r, b.r, 0.5 * d);
  return vec2(weDeep(k.x, z, (0.75 * z + 0.45 * b.r) * g, k.w), dot(mix(w.gb, b.gb, 0.45 * weFar) - 0.5, weSun()) * g * (1.0 - 0.6 * d) * (1.0 + 0.1 * weFar) + mix(k.x - k.y, weRel * (0.28 + 0.43 * k.x), weFar)); }   // (how deep the cloud is; how its top leans to the sun)
vec3 weLit(vec2 t, vec3 sun, vec3 sky) { float T = mix(min(t.x / 2.2, 1.0), 1.15 - 1.3 * exp(-t.x / 2.2), weFar);   // (in a deck the thick parts are the white ones)
  return sun * vec3(1.0, 0.99, 0.97) * ((0.02 + 0.20 * clamp(0.46 + 2.0 * t.y, 0.06, 1.1)) * (0.50 + 0.50 * T)) + sky * (0.26 + 0.14 * T); }
`;
// Water as one sees it at evening from a height, a pixel at a time, one text for the town's waters, the land's and the great river: down into it dark blue-green, along it the colour of the sky low down, and
// brighter on the sun's side; in it the broad lanes the wind draws (ruffled water throws back less of the low sky than still water), and where the waves lean right the sun, broken up. V: to the eye; m: metres;
// px: metres a pixel; open: 0 where the bank stands in it and not the sky; sunny: 0 in the bank's shade
const WATER_LIT = `uniform highp vec3 uAir, uAmb; uniform highp vec4 uGl;
vec3 waterLit(highp vec3 V, highp vec2 m, float px, float open, float sunny) {
  vec2 r = vec2(dot(m, vec2(0.8, 0.6)), dot(m, vec2(-0.6, 0.8))); float near = smoothstep(36.0, 5.0, px), c = texture2D(uNoise, r / vec2(310.0, 90.0)).b - 0.5, wind = clamp(0.5 + 1.7 * (texture2D(uNoise, m / 2900.0).r - 0.5) + 1.5 * (texture2D(uNoise, r / vec2(1900.0, 430.0)).g - 0.5) + 0.9 * near * c, 0.0, 1.0); wind = mix(0.5, wind, 0.30 + 0.70 * near);   // (from far off the lanes are finer than a dot of the picture: the sun in them came out as brown planks laid across the river)
  float k = 1.0 - clamp(V.y + 0.03 * near * c, 0.015, 1.0), f = 0.02 + mix(0.80, 0.44, wind) * pow(k, mix(4.8, 3.9, wind)), h = 1.0 - clamp(V.y + 0.05 + 0.13 * wind, 0.0, 1.0), s = 0.5 + 0.5 * dot(normalize(vec2(1e-5) - V.xz), normalize(uKey.xz));
  vec3 sky = uAir * mix(vec3(0.34, 0.66, 1.16), vec3(0.88, 1.06, 1.30), h * h * h * h) * (0.66 + 0.62 * s * s) + uSun * vec3(0.30, 0.17, 0.070) * (s * s * s * s * s * k * k * (0.5 + 0.8 * wind)); sky = mix(vec3(0.036, 0.046, 0.028) * (0.30 * uSun + uAmb), sky, open);
  vec3 H = normalize(V + uKey); vec2 q = H.xz / H.y - uGl.xy; float v = 0.004 + 0.020 * wind, g = exp2(-0.72 * dot(q, q) / v) * smoothstep(0.42, 0.72, texture2D(uNoise, r / vec2(46.0, 21.0)).a * near + (0.5 + 0.5 * c) * (1.0 - near) + 0.10);
  // (while the network's evening lies on it the water keeps the sky: a river that goes dark with its land is a black wire across it)
  vec3 c1 = vec3(0.0105, 0.0225, 0.0245) * (uAmb * 0.75 + uSun * (0.30 + 1.1 * uKey.y) * sunny) * (1.0 - f) + sky * f + uSun * mix(vec3(0.46, 0.74, 1.12), vec3(1.0, 0.80, 0.50), near) * (mix(0.085, 0.30, near) * g * sunny * open); return c1 + (1.0 - uNetD.r) * (c1 * 0.9 + uAir * vec3(0.10, 0.15, 0.20));
}
`;
// what is changed in a giver's program as it is pasted: [its text, the text instead, why]. A text that is not there exactly once stops the build
export const EDITS = {
  vienna: [
    // (the network's evening: all that is drawn here, the sky with it, times one colour, vienna.js `town`; 1 while the switch is off)
    ['uniform highp float uFin, uNigh, uFarD', 'uniform highp vec3 uNetD;\nuniform highp float uFin, uNigh, uFarD'], ['uFin:v1(1),uNigh:v1(1),', 'uFin:v1(1),uNigh:v1(1),uNetD:v3(1,1,1),'],
    ['c = mix(c, vFar.rgb, d3Hz.x);', 'c = mix(c, vFar.rgb, d3Hz.x) * uNetD;'], ['c = mix(c, vFar.rgb * a, d3Hz.x);', 'c = mix(c, vFar.rgb * a, d3Hz.x) * uNetD;'], ['if (uFin > 0.5) c = d3Curve(c) + (fract(52.9829', 'c *= uNetD; if (uFin > 0.5) c = d3Curve(c) + (fract(52.9829'],
    // (the measured town's long lists stay in the card's own kind: as plain lists their making alone cost a headset frames)
    ["const a=Array.from(t.view(v.$));if(!v.n)return a;", "if(!v.n&&name.startsWith('town.'))return t.view(v.$).slice();const a=Array.from(t.view(v.$));if(!v.n)return a;"],
    // (dive3's page has a dusk of its own over the plain, for a sun on the horizon; ours is one evening on every device: the headset's)
    ['const onPage=()=>D3.u.uSeat.value.length()<3.7;', 'const onPage=()=>false;'],
    // (while the city with its park is not there yet the region stands whole, with no hole where they belong: vienna.js, put)
    // (the painted town lay over the land from far off, a round patch with an edge of its own: the land's picture of ours has the real town in it, and that serves until its texels show. Only then does the
    // painted one come in, by height, over eight tenths of a decade, as one goes down)
    ['REGION_CITY={from:5.7,hand:4.9,slow:.1,', 'REGION_CITY={solid:3.95,from:4.42,hand:4.9,slow:.1,'], ['under:3300', 'under:1300'],
    // (and until it is solid, and while it is not loaded at all, the ring of land round it is a whole piece, and so is the river: under it once it is)
    ['[far]=yield*outer(g,g.index.array.subarray(q.start,q.start+q.count),9500)', '[far,near]=yield*outer(g,g.index.array.subarray(q.start,q.start+q.count),9500)'],
    ['new THREE.BufferAttribute(Uint32Array.from(far),1)', 'new THREE.BufferAttribute(Uint32Array.from(far.concat(near)),1)'],
    ['{tris:far.length/3})', '{tris:(far.length+near.length)/3,far:far.length,all:far.length+near.length})'],
    ['ring.visible=here.ring(Z);', 'if((ring.visible=here.ring(Z))){const q=ring.geometry,d=q.userData;q.setDrawRange(0,Z<=REGION_CITY.solid?d.far:d.all);}'],
    ['run=Z=>(Z<=GONE?runs.out:runs.all)', 'run=Z=>(Z<=REGION_CITY.solid?runs.out:runs.all)'],
    ['const GONE=REGION_CITY.hand-REGION_CITY.slow;', 'const GONE=REGION_CITY.hand-REGION_CITY.slow;REGION_CITY.alone=x=>{REGION_CITY.solid=x?-99:3.95;};'],
    // (its clouds in the round were puffs, which looked like broken limestone; ours are one sheet drawn up out of the painted weather: weather.js)
    ['puffs:Z=>Z<6.1&&Z>3.98', 'puffs:Z=>Z<5.5&&Z>3.95'],
    ["for(const k of['land','river','clouds','lamps']){G[k]=FORMS.geo('earth.'+k);yield;}const{land:g,river:r,clouds:c,lamps:s}=G;", "for(const k of['land','river','lamps']){G[k]=FORMS.geo('earth.'+k);yield;}const{land:g,river:r,lamps:s}=G;"],
    ["yield;puffs=EARTH.mesh(set,c,EARTH.puff(c,{uPuff:{value:new THREE.Vector4()}}),'cloud',10);shade=EARTH.mesh(set,c,EARTH.puff(c,{uPuff:{value:new THREE.Vector4()}}),'cloud shade',3);shade.material.depthTest=false;", 'yield;puffs=yield*viennaSheet(set,UNIT);'],
    ["if((puffs.visible=here.puffs(Z)))puffs.material.uniforms.uPuff.value.set(1.35*FORMS.anchor('earth.clouds').size,EARTH.at(CLOUD,Z),UNIT/EARTH.at(THIN,Z),px);", 'for(const o of puffs.list)if((o.visible=here.puffs(Z)))o.material.uniforms.uPuff.value.set(EARTH.at(SHEET,Z),EARTH.at(CLOUD,Z),0,0);'],
    ["if((shade.visible=puffs.visible&&EARTH.onPage()))shade.material.uniforms.uPuff.value.set(1.35*FORMS.anchor('earth.clouds').size,-.5*EARTH.at(CLOUD,Z),Math.min(6500,Math.max(2200,.085*u))/UNIT,px);", ''],
    ['c.draws++;c.tris+=puffs.geometry.userData.tris;if(EARTH.onPage()){c.draws++;c.tris+=puffs.geometry.userData.tris;}', 'c.draws+=3;c.tris+=puffs.tris;'],
    ["family:'dry',share:here.puffs(Z)? .08:0,over:4,ops:f(puffs),name:'cloud'", "family:'dry',share:here.puffs(Z)? .06:0,over:1,ops:D3.ops(puffs.mats[0]).f,name:'cloud'"],
    ['const puff=(geo,own)=>over(D3.mat(\'dry\',{geo,pull:true,side:\'both\',move:PUFF_MOVE,body:PUFF_BODY,uniforms:Object.assign(some(\'uSun\',\'uAmb\',\'uAir\'),{uSkin:{value:FORMS.tex(\'earth.puff\')}},own)}));', ''], ['ground,air,puff,river,', 'ground,air,river,'],
    // (one evening: its sun stands still)
    ['const rows=D3_MOOD.map(m=>{', 'const rows=viennaMood(D3_MOOD).map(m=>{'],
    // (no ember in the light round the town: that sun stands too high for it)
    ['EMBER=[[6.2,0],[5.75,.35],[4.9,.35],[3.6,.40],[2.6,0]]', 'EMBER=[[6.2,0],[2.6,0]]'],
    // (no pool of light round the town with the rest in shade: the evening lies on all of the land alike)
    ['SHADY=[[6.36,1],[5.9,.66]],SHADE=[.76,.90,1.03]', 'SHADY=[[6.36,1],[5.9,.999]],SHADE=[1,1,1]'],
    // (the land within 300 km is a picture of its own, a yellower green than the one round it: brought to the same green, but for the town, whose streets are painted to go with it)
    ['vOver = vec4(lOver, 1.0); vSun = lSun; vAmb = lAmb;', 'vOver = vec4(lOver, 1.0); { float r = uReach.x * dot(p.xz, p.xz) * m2; vec3 c = mix(vec3(1.0), vec3(1.045, 0.975, 1.19), smoothstep(0.000006, 0.000025, r) * (1.0 - smoothstep(0.0051, 0.0144, r))); vSun = lSun * c; vAmb = lAmb * c; }'],
    // (from high up the land is clear: a thinner veil of air over it, and the bright line of air round it stays)
    ['VEIL=[[7.3,1],[4.4,1],[3.4,.95],', 'VEIL=[[7.3,.5],[6.1,.5],[5.4,.6],[4.6,.75],[4.2,.72],[3.4,.62],'],
    ['RIM=[[7.3,1.1],[6.4,.8],[5.4,.28],[4.4,.20],[3.3,0]]', 'RIM=[[7.3,0],[3.3,0]]'],
    // (the evening's weather from Z 6.1 down to 5. dive3's ground has its clouds painted in, blots of one size once one is near: under them now lies the same land without a cloud (src/models/clear.mjs),
    // and over it the clouds of a picture of ours (src/models/weather.mjs): where the giver's stood, in streets, of all sizes, lit from the west, their long shadows on the land; over them wide thin sheets.
    // vWe: a place in the picture of the clouds, how much of all this is there, and how much of the clear land)
    ['uniform highp vec4 uAirR, uGr, uTi;', 'uniform highp vec4 uAirR, uGr, uTi, uWe; varying highp vec4 vWe, vEs; varying highp vec2 vSh;'],
    // (the lakes mirror the sun as the river does, and the land grows blue with the air towards the rim of the picture. From under eighty kilometres the haze of a summer's evening lies in the plain: forty
    // kilometres off half the land is gone in it, blue, and at the skyline as pale as the sky; hills stand out of it, line behind line)
    ['vHalf -= n; vLs.y = -24.0 * dot(vHalf, vHalf);', 'vEs = vec4(e - p, o); vHalf -= n; vLs.y = -24.0 * dot(vHalf, vHalf); if (abs(uGl.x) + abs(uGl.y) > 0.0) { vec2 g = d3Glint(V); float k = smoothstep(5.95, 5.45, uZ); vLs.y = mix(vLs.y, -0.5 * dot(g, g), k); vLs.x *= 1.0 + 0.5 * k; } { vec2 z = p.xz * sqrt(m2); float f = uWe.z * smoothstep(6.16, 5.9, uZ) * (0.09 * smoothstep(0.3, 1.9, length(z)) + 0.15 * smoothstep(0.1, -1.4, z.y)); vSun *= 1.0 - f; vAmb *= 1.0 - f; vRef *= 1.0 - f; vEs.w *= 1.0 - f; vOver.rgb += uAir * mix(vec3(1.0, 0.98, 0.94), vec3(0.87, 0.95, 1.07), clamp((uZ - 4.0) * 2.0, 0.0, 1.0)) * (f * day); } { float w = smoothstep(4.9, 4.2, uZ); if (w > 0.0) { float k = sqrt(m2) * exp2(3.3219281 * uZ) * 0.5, up = (length(p + vec3(0.0, uAirR.y, 0.0)) - uAirR.y) * k, f = 1.0 - exp(-max(distance(p, e) * k * (1.0 - exp(-exp2(3.3219281 * uZ - 12.5508))) / exp2(3.3219281 * uZ - 12.5508) - 13500.0, 0.0) / 30000.0 * exp(-clamp((up - 190.0) / 420.0, 0.0, 0.8) * smoothstep(1.0e5, 3.5e4, distance(p, e) * k))); vec3 c = uAir * mix(vec3(0.54, 0.69, 1.02), vec3(0.70, 0.72, 0.76), smoothstep(0.74, 0.99, f)); f *= w; vSun *= 1.0 - f; vAmb *= 1.0 - f; vRef *= 1.0 - f; vEs.w *= 1.0 - f; vLs.x *= 1.0 - f; vOver.rgb += c * (f * day); } }'],
    // (in a headset one looks along the water and not down on it, and then a river at evening is as bright as the low sky in it)
    ['f = 0.055 + 0.52 * f;', 'f = 0.055 + 0.52 * f; f *= 1.0 + 0.6 * step(abs(uGl.x) + abs(uGl.y), 0.0) * smoothstep(2.6, 3.0, uZ) * smoothstep(4.8, 4.2, uZ);'],
    // (one river from the park to the ball, dark water as wide as it is: a page's glint in it, which the giver lays along all of it wherever one stands, was a road of sand that ended half way. The sun is too high
    // for its own picture in a river one looks down on; what is left of it is a breath on the lanes the wind draws)
    ['(uGl.w * (1.0 - air))', '(uGl.w * 0.006 * (1.0 - air))'], ['mix(0.9, -0.8, gold)', 'mix(0.15, -0.8, gold)'],
    // (from where the clouds are the weather's picture on the ground, they lie on the river too)
    ['p += n * (aBake.z * uThickMax * uLift);', 'p += n * (aBake.z * uThickMax * uLift); { float k = sqrt(m2) * exp2(3.3219281 * uZ) * 0.5, r = dot(p.xz, p.xz), x = smoothstep(12000.0, 60000.0, sqrt(r) * k), R = 6371000.0 / k; if (r * k * k < 1.6e11) p.y -= (p.y + 0.5 * r / R) * (x / (1.0 + x)) * 1.1 * smoothstep(6.0, 5.1, uZ) * smoothstep(3.9e5, 2.6e5, sqrt(r) * k); } { vec2 m = p.xz * (sqrt(m2) * exp2(3.3219281 * uZ) * 0.5); float r = length(m); vWr = vec3(m / 3.6e5, uWe.x * (1.0 - smoothstep(8.0e5, 1.3e6, r)) * (1.0 - uWe.y * smoothstep(3.3e5, 2.9e5, r))); }'],
    ['uniform highp vec4 uWide, uBand; uniform highp float uLift, uWind;', 'uniform highp vec4 uWide, uBand, uWe; uniform highp float uLift, uWind; varying highp vec3 vWr; varying highp vec4 vWv;'],
    ['uniform sampler2D uRiver; uniform highp vec4 uWide;', `uniform sampler2D uRiver, uWea; uniform highp float uBy; uniform highp vec4 uWide; uniform highp vec3 uSun; varying highp vec3 vWr; varying highp vec4 vWv; ${WEATHER_IN}${WEATHER_LIT}${WATER_LIT}`],
    ['s.glow = mix(vBar, c, mix(1.0, clamp(d, 0.0, 1.0), vRiv.w)) + vVeil.rgb;', '{ float k = smoothstep(5.85, 5.4, uZ); if (k > 0.0) c = mix(c, waterLit(normalize(vWv.xyz), vWr.xy * 3.6e5, 1.0 / vRiv.z, 1.0, 1.0) * vWv.w, k); } s.glow = mix(vBar, c, mix(1.0, clamp(d, 0.0, 1.0), vRiv.w)) + vVeil.rgb;'],
    // (as far as the picture of the land round the town reaches, 15 km, the river is its water, with its true banks and its second arm: the giver's ribbon, one width all along, was a line drawn with a pen, and from above it lay so near its ground that the two showed by turns, in bars)
    ['clamp(min(d, 10.0 - o * vUv.y), 0.0, 1.0), vRiv.w) * uWide.w;', 'clamp(min(d, 10.0 - o * vUv.y), 0.0, 1.0), vRiv.w) * uWide.w; { vec2 m = abs(vWr.xy * 3.6e5 - vec2(-2600.0, 2300.0)); d3Hz.y *= 1.0 - uBy * smoothstep(17500.0, 14500.0, max(m.x, m.y)); } if (vWr.z > 0.004) d3Hz.y *= 1.0 - vWr.z * smoothstep(0.10, 0.50, weOn(weAll(vWr.xy, weBank(vWr.xy)).x));'],
    ["'uSh','uReach'),{uRiver", "'uSh','uReach','uWe','uWea','uCov','uBy'),{uRiver"],
    // (the river goes into that haze with its land: it shone through it, a white line before the hills)
    ['vUv = vec2(sqrt(own / l), 10.0 / uBand.x);', 'vUv = vec2(sqrt(own / l), 10.0 / uBand.x); { float f = (1.0 - exp(-max(d * sqrt(m2) * exp2(3.3219281 * uZ) * 0.5 * (1.0 - exp(-exp2(3.3219281 * uZ - 12.5508))) / exp2(3.3219281 * uZ - 12.5508) - 13500.0, 0.0) / 30000.0)) * smoothstep(4.9, 4.2, uZ); vWat.rgb *= 1.0 - f; vGl *= (1.0 - f) * (1.0 - f); vBar *= 1.0 - f; vWv = vec4(e - p, (1.0 - air) * (1.0 - f)); vVeil.rgb = vVeil.rgb * (1.0 - f) + uAir * mix(vec3(0.54, 0.69, 1.02), vec3(0.70, 0.72, 0.76), smoothstep(0.74, 0.99, f)) * f; }'],
    // (the giver draws its hills up to twice as steep, to be seen from space: from under a hundred kilometres they stand as they are)
    ['vSun = vec3(0.0); vAmb = vec3(0.0); vRef = vec3(0.0); vLs = vec4(0.0);', 'vSun = vec3(0.0); vAmb = vec3(0.0); vRef = vec3(0.0); vLs = vec4(0.0); vEs = vec4(0.0, 1.0, 0.0, 0.0); if (vKind.x < 0.5) { float k = sqrt(m2) * exp2(3.3219281 * uZ) * 0.5, r = dot(p.xz, p.xz), x = smoothstep(12000.0, 60000.0, sqrt(r) * k); if (r * k * k < 1.6e11) p.y -= (p.y + 0.5 * r / uAirR.y) * (x / (1.0 + x)) * 1.1 * smoothstep(6.0, 5.1, uZ) * smoothstep(3.9e5, 2.6e5, sqrt(r) * k); } { vec2 m = p.xz * (sqrt(m2) * exp2(3.3219281 * uZ) * 0.5); float r = length(m); float all = uWe.x * (1.0 - smoothstep(8.0e5, 1.3e6, r)); vSh = vec2(all * smoothstep(4.2e4, 5.0e4, r), 0.0); vWe = vec4(m / 3.6e5, all * (1.0 - uWe.y * smoothstep(3.3e5, 2.9e5, r)), uWe.z * (1.0 - smoothstep(8.0e5, 1.3e6, r)) * smoothstep(5.2e4, 7.0e4, r)); if (vKind.x < 0.5) p.y -= 60.0 * smoothstep(2700.0, 1700.0, r) * smoothstep(3.95, 3.7, uZ) / (sqrt(m2) * exp2(3.3219281 * uZ) * 0.5); }'],
    ['uniform highp vec3 uSun; uniform highp vec4 uTi; uniform highp float uSoft;', `uniform highp vec3 uSun; uniform highp vec4 uTi, uWe; uniform highp float uSoft; varying highp vec4 vWe, vEs; uniform sampler2D uWea, uLandC, uFineC, uAround; uniform highp vec2 uRing; uniform highp float uBy, uByW; uniform sampler2D uWide; varying highp vec2 vSh;
${WEATHER_IN}${WEATHER_LIT}${WATER_LIT}`],
    ['float d = 5.0 * texture2D(uFine, u, uSoft).r - 2.5;', `float d = texture2D(uFine, u, uSoft).r, cv = 0.0;
  if (vWe.w > 0.004) { vec2 e = vec2(u.x, (u.y - uRing.x) * uRing.y); a = mix(a, texture2D(uLandC, e), vWe.w); vec2 f = texture2D(uFineC, e, uSoft).rg; d = mix(d, f.r, vWe.w); cv = f.g; } d = 5.0 * d - 2.5;
  { float q = (1.0 - vWe.w) * smoothstep(1.5, 2.6, length(vWe.xy)) * smoothstep(0.10, 0.42, min(a.r, min(a.g, a.b))); if (q > 0.01) { vec4 n = texture2D(uNoise, vWe.xy * 7.1), m = texture2D(uNoise, (vWe.xy + 0.010 * uKey.xz / max(length(uKey.xz), 0.01)) * 7.1); a.rgb *= 1.0 + q * clamp(1.15 * (0.5 * texture2D(uNoise, vWe.xy * 2.3).g + 0.7 * n.r + 0.5 * n.b - 0.85) + 2.6 * (n.r - m.r) + 1.7 * (n.b - m.b), -0.62, 0.32); } }   // (its painted clouds in billows with a lit side)
  // (the land under the seat as it was photographed, its woods, fields and towns told apart, in our evening: src/models/vienna/wide.py, 104 km across, its alpha how much of it is there; around_mix.py, 48 km across, its alpha water)
  float wd = 0.0; if (uByW > 0.002) { vec2 g = (vWe.xy * 3.6e5 - vec2(-22000.0, 22000.0)) / 52000.0, h = abs(g); if (max(h.x, h.y) < 1.0) { vec4 c = texture2D(uWide, 0.5 + g / (1.0 + h)); wd = uByW * c.a; a.rgb = mix(a.rgb, c.rgb, wd); d *= 1.0 - 0.94 * wd; } }
  float by = 0.0, wa = 0.0; if (uBy > 0.002) { vec2 g = (vWe.xy * 3.6e5 - vec2(-2600.0, 2300.0)) / 24000.0, h = abs(g); by = uBy * smoothstep(0.96, 0.62, max(h.x, h.y)); vec4 c = texture2D(uAround, 0.5 + 2.0 * g / (1.0 + 3.0 * h)); a.rgb = mix(a.rgb, c.rgb, by); wa = by * smoothstep(0.24, 0.76, c.a); d *= 1.0 - by; wd *= 1.0 - by; }
  a.rgb *= mix(vec3(1.0), vec3(0.72, 0.77, 0.92), smoothstep(4.25, 4.95, uZ) * (by + wd));   // (from high up in the tone of the land it is laid into, as measured over the same ground: in its own evening colours it lay there as a yellow patch)`],
    // (round the town, seen from near: fields calmer and larger, and the suburbs what they are, roofs among gardens, not a crumble of sand)
    ['mix(d, clamp(2.8 * d, -0.7, 0.7), vLs.z) + q * clamp(9.0 * a.g, 0.25, 1.0)', 'mix(d, clamp(1.7 * d, -0.48, 0.48), vLs.z) * (1.0 - 0.45 * uWe.w) + q * (1.0 - 0.72 * uWe.w) * (1.0 - 0.80 * max(by, wd)) * clamp(9.0 * a.g, 0.25, 1.0)'],
    ['s.sun = 0.0; s.ao = 0.0; s.glow = a.rgb * (vSun * (a.a * a.a) + vAmb)', `vec3 cl = vec3(0.0); float on = 0.0, sh = 0.0;
  { vec2 m = vWe.xy * 360.0 - vec2(-1.5, 1.0); float t = uWe.w * (1.0 - max(by, wd)) * smoothstep(14.0, 8.0, length(m)) * smoothstep(0.90, 1.0, a.r / (a.g + 0.0001)), y = clamp(dot(a.rgb, vec3(0.3, 0.6, 0.1)) / 0.105, 0.66, 1.25);
    a.rgb = mix(a.rgb, y * mix(vec3(0.046, 0.076, 0.030), mix(vec3(0.205, 0.100, 0.068), vec3(0.155, 0.142, 0.122), smoothstep(0.40, 0.60, b)), smoothstep(-0.35, 0.45, d + 1.2 * (c - 0.5))), 0.92 * t);
    // (an August plain under an evening sun: straw and green, not khaki; the fields' own colours a little further apart, their brightest ones held back)
    y = dot(a.rgb, vec3(0.3, 0.6, 0.1)); a.rgb = mix(a.rgb, max(mix(vec3(y), a.rgb, 1.30), vec3(0.0)) * vec3(0.90, 1.03, 0.84) / (0.86 + 0.14 * max(y / 0.12, 1.0)), uWe.w * (1.0 - max(by, wd))); }
  if (vSh.x > 0.004) {   // (the clouds, or only their shadows where they stand as a sheet: weather.js. The sun is 22 degrees high, so what is a kilometre up lies in the shade two and a half to the east)
    vec4 k = weBank(vWe.xy), o = texture2D(uWea, vWe.xy + 0.006 * weSun(), 2.0); sh = weOn(weDeep(k.y, o.r, 1.15 * o.r * weGate(o.a, k.z), k.w)) * vSh.x;
    if (vWe.z > 0.004) { vec2 t = weAll(vWe.xy, k); on = weOn(t.x) * vWe.z; cl = weLit(t, vSun, vAmb); }
  }
  a.rgb *= mix(vec3(1.0), vec3(0.90, 1.0, 1.06), uWe.z * (1.0 - max(by, wd * smoothstep(4.95, 4.45, uZ))));
  s.sun = 0.0; s.ao = 0.0; float hl = a.a * a.a; hl = mix(hl, 0.115 + 0.27 * a.a, 0.85 * smoothstep(6.05, 5.35, uZ)); hl = mix(hl, 0.25, max(by, 0.82 * wd));   // (the giver's hills are steeper than hills are, to be seen from space: from near they are not)
  s.glow = a.rgb * (vSun * (hl * (1.0 - 0.90 * sh)) + vAmb * (1.0 - 0.2 * sh))`],
    ['clamp(a.b / (a.r + 0.004) - 1.46, 0.0, 0.77) + vec3(1.0, 0.58, 0.27) * (b * b * vQ.w) + vOver.rgb;', 'clamp(a.b / (a.r + 0.004) - 1.46, 0.0, 0.77) * (1.0 - wd) + vec3(1.0, 0.58, 0.27) * (b * b * vQ.w); if (wa > 0.004) s.glow = mix(s.glow, waterLit(normalize(vEs.xyz), vWe.xy * 3.6e5, 40.0, 1.0, 1.0 - 0.8 * sh) * vEs.w, wa); s.glow = mix(s.glow, cl, on) + vOver.rgb;'],
    ['U={uDay:{value:day}', "for(const n of['evening.clouds','evening.cover','evening.land','evening.fine']){const w=FORMS.tex(n);w.wrapS=THREE.RepeatWrapping;if(n==='evening.clouds')w.wrapT=THREE.RepeatWrapping;w.anisotropy=n==='evening.clouds'?4:n==='evening.cover'?1:16;if(n!=='evening.land'){if('colorSpace'in w)w.colorSpace=THREE.NoColorSpace;else w.encoding=THREE.LinearEncoding;}w.needsUpdate=true;}U={uWe:{value:new THREE.Vector4()},uBy:{value:0},uAround:{get value(){return FORMS.has('tex','evening.around')?FORMS.tex('evening.around'):null;}},uByW:{value:0},uWide:{get value(){return FORMS.has('tex','evening.wide')?FORMS.tex('evening.wide'):null;}},uWea:{value:FORMS.tex('evening.clouds')},uCov:{value:FORMS.tex('evening.cover')},uLandC:{value:FORMS.tex('evening.land')},uFineC:{value:FORMS.tex('evening.fine')},uRing:{value:(a=>new THREE.Vector2(a.v0,1/(a.v1-a.v0)))(FORMS.anchor('evening.land'))},uDay:{value:day}"],
    ['{const w=U.uGl.value;', "U.uBy.value=FORMS.has('tex','evening.around')?at([[5.55,0],[5.2,1]],Z):0;U.uByW.value=FORMS.has('tex','evening.wide')?at([[5.45,0],[5.05,1]],Z):0;U.uWe.value.set(at([[6.26,0],[6.02,1],[4.3,1],[3.95,0]],Z),at([[5.5,0],[5.42,1]],Z),at([[4.9,1],[4.2,.75],[3.6,.35],[3.2,0]],Z),at([[4.7,0],[4.2,1]],Z));{const w=U.uGl.value;"],
    ['CLOUD=[[6.1,0],[5.75,1],[4.35,1],[3.98,0]]', 'CLOUD=[[5.4,0],[4.9,1]],SHEET=[[5.5,0],[5.42,1],[4.3,1],[3.95,0]]'],
    ['WIND=[[5.7,.10],[4.9,.035],[4.4,.0045]]', 'WIND=[[5.9,.035],[5.4,.016],[4.9,.012],[4.4,.0045]]'],
    ['GOLDEN=[[6.25,0],[5.8,3.4],[5.4,2.4]', 'GOLDEN=[[6.25,0],[5.8,3.0],[5.4,1.9]'],
    // (a low sun: more of its light, less of the sky's)
    ['LIT=[[7.3,1.45],[6.4,1.85],[5.7,2.45],[5.4,2.35],[4.6,2.35],[4.2,2.45],[3.6,2.25],[3.3,2.0],[3,1.9],[2.6,1.96]],SKYLIT=[[6.4,1],[5.7,1.2],[5.4,1.25],[4.6,1.45],[4.2,1.6],[3.6,2.0],[3.3,2.7],[3,3.3]]', 'LIT=[[7.3,1.45],[6.4,2.75],[6.25,2.95],[6.1,2.85],[5.7,3.15],[5.3,2.85],[4.6,2.75],[4.2,2.55],[3.6,2.3],[3.3,2.1],[3,1.95],[2.6,1.95]],SKYLIT=[[6.4,1],[6.1,1.08],[5.7,.95],[5.4,.95],[4.6,1.1],[4.2,1.0],[3.6,1.05],[3.3,1.5],[3,2.1]]'],
    // (on a page, which looks straight down, the river and the lakes would never mirror the sun: they lean a little, as dive3's do)
    ['w.set(0,0,page?at(WIND,Z):RIPPLE,at(GLINT,Z)*(page?at(GOLDEN,Z):1));if(page&&w.w>0)', 'const flat=!DIVE.xr;w.set(0,0,flat?at(WIND,Z):RIPPLE,at(GLINT,Z)*(flat?at(GOLDEN,Z):1));if(flat&&w.w>0)'],
    // (the meadow the hall stands on: a picture of ours over all three of the park's grounds, src/models/meadow.mjs; it is as fine as the lawn round the blanket was, so that level is not needed)
    ['vec4 c = texture2D(uLawn, L.xz * uSpan.xy + uSpan.zw);', 'vec4 c = texture2D(uLawn, L.xz * uSpan.xy + uSpan.zw); { vec2 m; if (uWst > 0.0) { m = abs((L.xz - vec2(-240.0, 20.0)) / 800.0); c = mix(c, texture2D(uWest, (L.xz + vec2(640.0, 380.0)) / 800.0), uWst * smoothstep(0.499, 0.475, max(m.x, m.y))); } m = L.xz - vec2(62.0, -90.0) * clamp(dot(L.xz, vec2(0.00519, -0.00754)), 0.0, 1.0); c = mix(c, texture2D(uHall, clamp((L.xz + vec2(78.0, 134.0)) / 212.0, 0.0, 1.0)), smoothstep(5000.0, 3300.0, dot(m, m))); { float a = smoothstep(1.2, 2.2, uZ) * smoothstep(7200.0, 4200.0, dot(m, m)); if (a > 0.0) { vec4 n = texture2D(uNoise, L.xz / 67.0), k = texture2D(uNoise, L.zx / 23.0 + 0.3); float row = sin(0.75 * dot(L.xz, vec2(0.84, 0.54)) + 3.0 * n.r); c.rgb *= mix(vec3(1.0), mix(vec3(0.70, 0.84, 0.72), vec3(1.30, 1.16, 1.02), smoothstep(0.30, 0.72, 0.6 * n.g + 0.4 * k.b + 0.045 * row)), a); c.rgb = mix(c.rgb, vec3(0.20, 0.165, 0.105), a * 0.55 * smoothstep(0.66, 0.80, 0.5 * n.b + 0.5 * k.r)); } } }'],
    // (the clover's own leaves only once one is so near that they are more than a pixel)
    ['w = clamp(50.0 * (0.46 * c.g - c.r)', 'w = t * clamp(50.0 * (0.46 * c.g - c.r)'],
    // (an evening's lawn is olive)
    ['c.r += 0.034 * w;', 'c.r = min(c.r + 0.034 * w, 1.20 * c.g); { float y = dot(c.rgb, vec3(0.3, 0.6, 0.1)); c.rgb = mix(vec3(y), c.rgb, 0.76) * vec3(1.08, 0.97, 0.88); c.rgb = mix(c.rgb, y * mix(vec3(1.0, 1.0, 0.84), vec3(0.50, 0.86, 0.36), uAway), (0.8 + 0.2 * uAway) * clamp(9.0 * (c.r - 1.06 * c.g) / y, 0.0, 1.0) * smoothstep(1.85, 1.55, c.r / (c.g + 0.001)) * smoothstep(0.48, 0.58, c.b / (c.g + 0.001))); } if (uReal.x > 0.0) { vec4 r = texture2D(uPark, vec2((L.x + 632.0) / 1640.0, (L.z + 688.0) / 1366.667)); vec2 m = abs((L.xz - vec2(-240.0, 20.0)) / 800.0); c = mix(c, vec4(r.rgb, mix(c.a, 1.0, uReal.y)), r.a * uReal.x * (1.0 - uWst * smoothstep(0.499, 0.475, max(m.x, m.y)))); }'],
    // (the finer picture of the park in the south-west, where a headset's seat hangs: as the trees there stand up in the round)
    ['uniform sampler2D uLawn, uTurf, uTuft;', 'uniform sampler2D uLawn, uTurf, uTuft, uHall, uWest, uPark; uniform float uWst, uAway; uniform vec2 uReal;'],
    // (the clouds hang eleven kilometres up: who goes up comes nearer to them, and they spread and sink away to the sides; uRise: how much of that height is still over the eye. Low down on the skyline stand
    // the hills round Vienna, in the picture's blue: seen from the meadow; from forty metres up the land itself is there, and its own hills)
    ['uClouds:v1(null),', 'uClouds:v1(null),uRise:v1(1),uLimb:v4(1,1,0,0),'],
    // (the air on the Earth's edge, which the giver leaves out over its black: a thin blue light on the skyline, white and a little warm at its foot, forty kilometres of it however far off it is. uLimb: the
    // Earth's radius in this level's units, how broad that light is, how much of it. It is measured from the Earth itself, not from the level: it keeps to the edge all the way round, and is rose where the sun is low)
    // In a real room (uLimb.w) there is no sky: only this air stands over the land's edge, two hand's breadths of it low down, thinning out into the room, so that nothing ends in a sawn line.
    // Far under the edge it is not drawn at all, for the land lies over it. Where it is drawn last, in the hall (uLimb.y below 0, vienna.js), it ends a finger under the edge: the ground further out is set back so far
    // for the town's sake (polygonOffset) that it lies as deep as this does, and the air stood in a flat band before it
    ['vec3 c = d3Far(normalize(vV));', 'vec3 D = normalize(vN); highp vec3 o = uEyeC + vec3(0.0, uLimb.x, 0.0); highp float l = length(o), q = uLimb.x / l, dip = sqrt(max(1.0 - q * q, 1.0e-6)); float h = dot(D, o) / l + dip; if (h < (uLimb.y > 0.0 ? -0.06 : -0.012)) discard; vec3 c = d3Far(normalize(vV)); if (uLimb.z + uLimb.w > 0.0) { vec3 g = vec3(0.0); h = max(h, 0.0); float e = h * max(0.03, dip) / abs(uLimb.y), m = dot(o + D * (l * dip), uKey) / uLimb.x, k = smoothstep(-0.16, 0.34, m), r = smoothstep(0.30, 0.02, m); g = (mix(vec3(0.20, 0.40, 0.88), vec3(0.34, 0.30, 0.50), r) * exp2(-1.6 * e) + mix(vec3(0.62, 0.52, 0.42), vec3(0.66, 0.34, 0.16), r) * exp2(-6.0 * e)) * (uLimb.z * k); if (uLimb.w > 0.0) { float a = exp2(-24.0 * h) * smoothstep(0.32, 0.0, h) * (1.0 - 0.8 * min(uLimb.z, 1.0)), A = clamp(a + max(g.r, max(g.g, g.b)), 0.0, 1.0); c = (c * a + g) / max(A, 0.001); c = uFin > 0.5 ? d3Curve(c) : min(c, vec3(8.0)); gl_FragColor = vec4(c * A, A) * uLimb.w; return; } c += g; }'],
    ['gl_Position = uMed.w > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : g;', 'gl_Position = g;'],
    ['uniform sampler2D uClouds;', 'uniform sampler2D uClouds; uniform highp float uRise; uniform highp vec4 uLimb;'],
    ['vec4 a = texture2D(uClouds, D.xz * (0.47 / (1.0001 + D.y)) + 0.5),', 'vec3 E = normalize(vec3(D.x * uRise, D.y, D.z * uRise)); vec4 a = texture2D(uClouds, E.xz * (0.47 / (1.0001 + E.y)) + 0.5); a.a *= mix(smoothstep(0.42, 0.84, uRise), 1.0, 0.7 * smoothstep(0.16, 0.03, abs(D.y)) * smoothstep(0.02, 0.45, uRise)); vec4'],
    ['r = mix(a.y, 0.6, low),', 'r = a.y,'],
    ['+ 0.25 * m * g.x);', '+ 0.25 * m * g.x); c *= mix(vec3(1.0), vec3(0.52, 0.62, 0.76), texture2D(uClouds, D.xz * (0.47 / (1.0001 + D.y)) + 0.5).b * smoothstep(0.9945, 0.9968, uRise));'],
    // (one town from its edge to the park's middle: src/models/town.mjs. Its painted ground has the real park in it, and lies there until one is near enough for standing trees; blocks where the giver keeps a ring
    // of wood round the park; the park's own houses from as far off as the town's. LAND: where the park's own ground takes over from the painted town. It comes at once, a step under the town's picture of the same place, and only then that picture goes, town.js: with both half there one looked through them at the coarse land from space)
    ['BORN=4.05,NEARER=2.88,WIDE=.2,', 'BORN=4.05,LAND=3.16,NEARER=2.88,WIDE=.2,'],
    ["mat:parkLawn(g,'P0',0,1),to:.55,melt:Z=>[BORN-Z,-Infinity],", "mat:parkLawn(g,'P0',0,1),from:LAND,to:.55,melt:Z=>[1,-Infinity],"],
    ["from:9,to:NEARER-WIDE,melt:Z=>[BORN-Z,NEARER-Z],slow:Z=>(Z>3.5?0:WIDE),", "from:LAND,to:NEARER-WIDE,melt:Z=>[1,NEARER-Z],slow:()=>WIDE,"],
    ["from:3.2,to:END,melt:Z=>[3.2-Z,END+soon(1)-Z]", "from:3.9,to:END,melt:Z=>[3.9-Z,END+soon(1)-Z]"], ['rise:Z=>.35+.65*up(3.2)(Z)', 'rise:Z=>.35+.65*sm(3.9,3.5,Z)'],
    // (Vienna's roofs are old tiles, browner than bricks, on the houses as in the ground's picture of them; the old town inside its ring no darker than the rest, and the ring a street, no band of gold)
    // (from three kilometres up its roofs would be a glitter of single points: the picture's smaller copies; and Saint Stephen's, by which one knows the town, half as large again from up there)
    // (plaster is light: the walls that face the evening are the brightest thing in a town, and they went dark with the distance)
    // (the far town goes into the same air as the land round it, or it is a brown island in a blue country)
    // (the city's woods: greener, tree by tree lighter and darker, with lawns between the trees)
    // (a copper beech is a dark thing, plum and brown: not red)
    // (the leaves of the trees one passes, read a little sharper than they are far: as soft as the giver has them each spray was one flat green card)
    ['vKind.w = 0.0; vBake.w = 5.0; vec2 e =', 'vKind.w = uWind.w > 0.0 ? -0.6 : 0.0; vBake.w = 5.0; vec2 e ='],
    ['all=FORMS.crowd(name),FOUR', 'all=yield*viennaCards(name,yield*viennaCopper(FORMS.crowd(name),name)),FOUR'],
    // (the wheel as it is: grey-white steel, spokes as thin as wire, big red cabins with a light band of windows and a dark roof. The giver has it nearly black, for a silhouette; its bars are told by their colour. The cabins half as large
    // again about the pin they hang from: a step that keeps them to be seen from the park's edge)
    ['float k = vKind.x, a = uT * 0.02464; vec2 h = vec2(0.0, 34.27), r = vec2(cos(a), sin(a));', 'float k = vKind.x, a = uT * 0.02464, hi = max(vCol.r, max(vCol.g, vCol.b)), wire = 0.0; vec2 h = vec2(0.0, 34.27), r = vec2(cos(a), sin(a)); if (hi < 0.075 && vCol.r > vCol.b && (k < 0.5 || vCol.r > 0.030)) { wire = 1.0; vCol.rgb = vec3(0.500, 0.495, 0.475) * mix(0.82, 1.0, smoothstep(0.036, 0.055, vCol.r)); } else if (k > 0.5 && k < 16.0) vCol.rgb = vCol.r > 3.0 * vCol.g ? vec3(0.520, 0.036, 0.022) * mix(0.72, 1.0, smoothstep(0.2, 0.4, vCol.r)) : vCol.b > vCol.r && hi < 0.10 ? vec3(0.235, 0.265, 0.290) : abs(vCol.r - vCol.b) < 0.09 ? vec3(0.060, 0.052, 0.050) : vCol.rgb;'],
    ['vec2 d = p.xy - h - 30.48 * vec2(cos(b), sin(b)); p.xy =', 'vec2 d = 1.4 * (p.xy - h - 30.48 * vec2(cos(b), sin(b))); p.z *= 1.4; p.xy ='],
    ['w = max(v * (1.0 + 0.8 * d), 1.0);', 'w = max(v * (1.0 + 0.8 * d) * (t < 0.12 && k < 0.5 ? 0.62 : 1.0), 1.0);'],
    ['vCol.rgb = mix(vCol.rgb, vec3(0.076, 0.070, 0.052), max(o, smoothstep(1.1, 2.6, v)) * d);', 'vCol.rgb = mix(vCol.rgb, mix(vec3(0.076, 0.070, 0.052), vec3(0.250, 0.246, 0.232), wire), max(o, smoothstep(1.1, 2.6, v)) * d);'],
    ['vBake.z = 0.55 * o * (1.0 - d);', 'vBake.z = (t < 0.12 && k < 0.5 ? 0.80 : 0.45) * o * (1.0 - d);'],
    // (the clock's rates each as it is first asked for: all 158 of them were 8 ms in the middle of the program)
    ['if(!WZ[0])for(let i=0;i<158;i++){const z=Math.max(-8.4,7.3-i*.1);WZ[i]=Math.min(.035,Math.max(.008,MELT_S*diveRate(diveTAt(z))));}', 'const w_=i=>WZ[i]||(WZ[i]=Math.min(.035,Math.max(.008,MELT_S*diveRate(diveTAt(Math.max(-8.4,7.3-i*.1))))));'],
    ['i=Math.floor(x);return WZ[i]+(WZ[i+1]-WZ[i])*(x-i);', 'i=Math.floor(x);return w_(i)+(w_(i+1)-w_(i))*(x-i);'],
    ['uLawn:{value:FORMS.tex(name)}', "uLawn:{value:FORMS.tex(name)},uHall:{value:FORMS.tex('park.hall')},uWest:{value:FORMS.tex('park.west')},uPark:{value:FORMS.tex('park.real')},uReal:parkReal,uWst:name==='P0'||turf?{get value(){const Z=D3.u.uZ.value,s=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));return s((2.86-Z)/.36)*s((Z-1.45)/.4);}}:{value:0},uAway:{get value(){const t=Math.min(1,Math.max(0,(D3.u.uZ.value-2.7)/.7));return t*t*(3-2*t);}}"],
    ['HAND=1.8,OUT=PARK_OUT', 'HAND=-9,OUT=PARK_OUT'],
    // (the real park's picture over the painted ground: x how much of it, all of it from high up, less among the trees, none on foot; y how much of the painted evening's shade it takes away)
    ['const parkTrim={', 'const parkReal={v:new THREE.Vector2(),get value(){const Z=D3.u.uZ.value,s=(a,b)=>{const t=Math.min(1,Math.max(0,(Z-a)/(b-a)));return t*t*(3-2*t);};return this.v.set(s(1.3,2.2)*(.78+.22*s(2.5,2.95)),.10+.90*s(2.4,2.95));}};const parkTrim={'],
    // (the light all four levels share is made once: the globe made it anew, so a level that stood before it kept a light that nobody set, and was black)
    ['EARTH.forget();EARTH.shared();yield;', 'EARTH.shared();yield;'],
    // (its picture may be here before that light is made: the park, asked for its colours in between, broke off)
    ['light,level,mesh,shared,over,some,at,TILE,forget()', 'light,level,mesh,shared,over,some,at,TILE,get up(){return !!U;},forget()'],
    ["w&&FORMS.has('tex','earth.day')?w*EARTH", "w&&EARTH.up&&FORMS.has('tex','earth.day')?w*EARTH"], ["(FORMS.has('tex','earth.day')?100:0)", "(EARTH.up&&FORMS.has('tex','earth.day')?100:0)"], ["if(!w||!FORMS.has('tex','earth.day'))return c;", "if(!w||!EARTH.up||!FORMS.has('tex','earth.day'))return c;"],
    // (one evening sky from the hall up to forty kilometres over it: its warm low light and its long clouds, which the giver has only over the park; the clouds are a picture of ours, sets/vienna.js)
    ['[4.6,.20,.110,.040,0],[3.8,.377,.205,.067,0],[3.3,.46,.250,.080,.6],[2.7,.50,.275,.095,1]', '[4.6,.30,.165,.056,0],[4.15,.40,.219,.073,.6],[3.7,.47,.256,.083,1],[2.7,.50,.275,.095,1]'],
    ["()=>{const t=FORMS.tex('park.sky');t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;if(D3.u.uClouds)D3.u.uClouds.value=t;},", '()=>{},'],
    // (the houses in the park are the measured ones, with the town's: town.js, sector 6; of the giver's block of them only the fair's rides are left)
    ["add({name:'houses',geo,mat:street(parkLawn(geo,'P1',512,0)),from:3.9,to:END,melt:Z=>[3.9-Z,END+soon(1)-Z],share:Z=>.10*sm(1.6,2.4,Z),rise:Z=>.35+.65*sm(3.9,3.5,Z),count:Z=>(one(Z)?all:fair)});", ''], ["from:RIDE,to:LAST,on:Z=>!one(Z),", 'from:RIDE,to:LAST,'],
    // (the trees next to the seat, all the way down, in the round and not as pictures: they stand round their own pictures, src/models/grove.mjs)
    ["function*(){for(const[n,of]of[['cards','card'],", "function*(){for(const k of['a','b','c','s','o']){if(!FORMS.has('crowd','grove.at.'+k))continue;const geo=yield*parkCopies('grove.at.'+k,'grove.'+k,0),mat=parkGreen(geo,null,'grove.leaf');for(const G of[geo,geo.userData.born]){const w=G.userData.win;for(let i=0;i<w.length;i+=2)w[i]-=k==='o'?.3:.12;}add({name:'near '+k,geo,mat,crowd:true,order:-1,to:1,share:.03,over:1.6});yield;}},function*(){for(const[n,of]of[['cards','card'],"],
    // (four kinds of tree were four trees: each one now has a crown of its own, by where it stands: leaning, one side fuller, the waist high or low, taller or broader; its picture is as broad as it is)
    ['p.y *= 1.0 + k.x; vBake.y *= 1.0 - abs(k.z);', 'p.y *= 1.0 + k.x; vBake.y *= 1.0 - abs(k.z); { float g = at.x * 0.73 + at.z * 1.31, c = smoothstep(2.0, 7.0, p.y), r = dot(p.xz, p.xz) + 1.0; p.xz *= 1.0 + c * (0.04 + 0.15 * sin(p.y * 0.36 + g * 2.1) + 0.17 * (cos(g * 1.7) * (p.x * p.x - p.z * p.z) + 2.0 * sin(g * 1.7) * p.x * p.z) / r + 0.10 * sin(g * 3.1)); p.xz += c * 0.045 * p.y * vec2(sin(g * 4.3), cos(g * 2.7)); p.y *= 1.0 + 0.10 * sin(g * 5.3); }'],
    ['(r * p.x + u * p.y * (1.0 + k.x) + e * p.z) * A', '(r * p.x * (1.06 + 0.20 * sin(at.x * 2.26 + at.z * 4.06)) + u * p.y * (1.0 + k.x) + e * p.z) * A'],
    // (and what stood where the house is, and twenty metres round it: trees, people, their blankets)
    ['const r=some?Math.hypot(all.pos[4*i],all.pos[4*i+2]):0;if(', 'const r=some?Math.hypot(all.pos[4*i],all.pos[4*i+2]):0;if(OUTSIDE.clear(all.pos[4*i],all.pos[4*i+2])>=OUTSIDE.CLEAR&&!viennaFill(all.pos[4*i],-all.pos[4*i+2])&&('],
    ['r<some[1]))I.push(i);}', 'r<some[1])))I.push(i);}'],
    ["const all=FORMS.geo('park.people'),", "const all=yield*viennaClear(FORMS.geo('park.people'),3*FORMS.anchor('park.whole')),"],
    // (2 ms here and 5 on a Quest 3 between two rests)
    ['if(i%1536===1533)yield;L[i>=whole', 'if(i%384===381)yield;L[i>=whole'],
    ["whole=3*FORMS.anchor('park.whole'),", 'whole=all.userData.whole,'],
    ["const g=FORMS.geo('park.specks');", "const g=yield*viennaClear(FORMS.geo('park.specks'));"],
  ],
  globe: [
    // (it is made while a picture runs: a part a turn, not all of it in one)
    ['SETS.world = K => {', 'SETS.world = function* (K) {'],
    ["W = ARCS.make(LG.make(K, set)),", "W = ARCS.make(yield* rest(LG.make(K, set))),"],
    ['const earth = EARTH(W), ports = PORTS(W), routes = ROUTES(W), planes = PLANES(W), life = LIFE(W),', 'const earth = EARTH(yield* balls(W)), ports = PORTS(yield* rest(W)), routes = ROUTES(yield* rest(W)), planes = PLANES(yield* rest(W)), life = LIFE(yield* rest(W)),'],
    // (each part's turn to prepare by itself, and the longest of their pieces in two; which airports a closure cuts off, worked out a step a turn before the airports are made)
    ['SETS.world.prep = ms => LG.prep(ms) && ARCS.prep(Math.min(ms || 10, 12)) && [PORTS, ROUTES, PLANES, LIFE].every(p => p.prep(Math.min(ms || 10, 12)));',
      'SETS.world.prep = (() => { let cut = null; const L = [LG, ARCS, PORTS, ROUTES, PLANES, LIFE, { prep: () => (cut = cut || NETGL.shuts()).next().done }]; return ms => { const t = performance.now(), e = .4 * Math.min(ms || 10, 12); do if (L.length && L[0].prep(Math.max(1, Math.min(ms || 10, 12) - performance.now() + t))) L.shift(); while (L.length && L[0] !== LG && performance.now() - t < e); return !L.length; }; })();'],
    // (each looks at the clock more often: 512 triangles between two looks were 5 ms)
    ['if (!(D.tri & 511) && performance.now()', 'if (!(D.tri & 63) && performance.now()'], ['if (!(D.k & 63) && performance.now()', 'if (!(D.k & 15) && performance.now()'], ['if (!(D.tries & 31) && performance.now()', 'if (!(D.tries & 3) && performance.now()'], ['if (!(tri & 511) && late())', 'if (!(tri & 63) && late())'], ['if (!(i0 & 31) && late())', 'if (!(i0 & 7) && late())'],
    // (the stars, the ground's height under what smokes, the steep routes, the small models: each was one piece of 5 to 14 ms on a headset)
    ['  function prep() {\n    if (D.P) return true;', '  let run = null; function prep() { return (run = run || fill()).next().done; }\n  function* fill() {'], ['N = 3400, r = AIRNET.mulberry(41), P = D.P = new Float32Array(3 * N), C = D.C = new Float32Array(4 * N);\n    for (let i = 0; i < N; i++) {', 'N = 3400, r = AIRNET.mulberry(41), P = D.P = new Float32Array(3 * N), C = D.C = new Float32Array(4 * N);\n    for (let i = 0; i < N; i++) { if (i % 400 === 0) yield;'],
    ["() => {   // the drawn ground's height at the places that stand on it: its nearest corner", 'inPieces(function* () {'], ['for (let i = 0; i < H.length; i++) for (let k = 0; k < spots.length; k++) {', 'for (let i = 0; i < H.length; i++) for (let k = i & 4095 ? 0 : (yield, 0); k < spots.length; k++) {'], ['D.high[k] = H[i]; } }\n      return true;\n    },', 'D.high[k] = H[i]; } }\n      return true;\n    }),'],
    ['  function steep() {', '  const steep = inPieces(steeps); function* steeps() { let n = 0;'], ['for (const { e, end, d, h } of D.near) {', 'for (const { e, end, d, h } of D.near) { if (!(++n & 127)) yield;'],
    ['.slice(all.length, all.length + 3)', '.slice(all.length, all.length + 1)'],
    // (its network and what is counted in it: a rest after each count. The two held a headset's picture up for 18 ms each)
    ['const AIRNET = (() => {', '// (a long piece of a preparation, a part a call: true once all of it is done)\nconst inPieces = f => { let g = null; return () => (g = g || f()).next().done; };\nconst AIRNET = yield* (function* () {'], ['const NET = (() => {\n  const u8 = bytes(NET_B64), dv', 'const NET = yield* (function* () {\n  const u8 = bytes(NET_B64); yield; const dv'], ['const parts = new TextDecoder()', 'yield; const parts = new TextDecoder()'], ['const cnt = new Int32Array(N + 1);', 'yield; const cnt = new Int32Array(N + 1);'],
    ['const dR = rankOf(deg), bR = rankOf(btw);', 'yield; const dR = rankOf(deg); yield; const bR = rankOf(btw); yield;'],
    ['const AIRPORTS3D_DATA = (() => {', 'const AIRPORTS3D_DATA = yield* (function* () {'], ["const path = bestPath(A('USH'), A('IKS')).path,", "yield; const path = bestPath(A('USH'), A('IKS')).path,"],
    ['const rob = { base: closed([]), rnd: connectivity(NET.rndFlag).pairs, tgt: [25, 50, 75, 100].map(k => closed(NET.btwOrd.slice(0, k))) };', 'const rob = { base: 0, rnd: 0, tgt: [] }; yield; rob.base = closed([]); yield; rob.rnd = connectivity(NET.rndFlag).pairs; for (const k of [25, 50, 75, 100]) { yield; rob.tgt.push(closed(NET.btwOrd.slice(0, k))); } yield;'],
    // (whether the card is a real one is asked of the story's own drawing surface: another one made for the question alone is 10 ms and more)
    ["const g = document.createElement('canvas').getContext('webgl2'), i = g &&", "const g = GL.renderer && GL.renderer.getContext(), i = g &&"], [" : '', x = g && g.getExtension('WEBGL_lose_context');\n    if (x) x.loseContext(); return", " : ''; return"],
    // (the routes' preparation in smaller steps. Which are the trunk routes: only the first 700 of the order count, so only those are put in order)
    ['den[at(e, (k + 0.5) / n)] += th[e] / n; e++; if (!(e & 255) && late()) return false; }', 'den[at(e, (k + 0.5) / n)] += th[e] / n; e++; if (!(e & 31) && late()) return false; } if (e === E) { e++; return false; }'],
    ['ord = Array.from({ length: E }, (_, i) => i), v = Float32Array.from(ord, of_);\n      ord.sort(', 'v = sums || new Float32Array(E); if (!sums) { for (let i = 0; i < E; i++) v[i] = of_(i); sums = v; return false; } const cut = v.slice().sort()[Math.max(0, E - 700)], ord = []; for (let i = 0; i < E; i++) if (v[i] >= cut) ord.push(i);\n      ord.sort('],
    ['D = ROUTES.D; let e = 0, step = 0,', 'D = ROUTES.D; let row = 0, one = 0, sums = null, m = null, e = 0, step = 0,'], ['soft = new Float32Array(den.length); const area', 'soft = soft || new Float32Array(den.length); const area'],
    ['for (let f = 0; f < 6; f++) for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {\n        let s = 0, c = 0;', 'for (; row < 6 * G; row++) { if (!(row & 15) && late()) return false; const f = Math.floor(row / G), j = row % G; for (let i = 0; i < G; i++) {\n        let s = 0, c = 0;'], ['+ i] = s / c / area;\n      }', '+ i] = s / c / area;\n      } }'],
    ['w = new Uint8Array(E); of = new Uint32Array(E); const m = NS.map(() => 0);\n      for (let i = 0; i < E; i++) {', 'if (!m) { w = new Uint8Array(E); of = new Uint32Array(E); m = NS.map(() => 0); }\n      for (; one < E; one++) { if (!(one & 255) && late()) return false; const i = one;'], ['      D.b = NS.map((n, k) => ({ n, m: m[k]', '      if (one === E) { one++; return false; }\n      D.b = NS.map((n, k) => ({ n, m: m[k]'],
    // (the airports' order, then the cells they stand in; their sizes, then their lists)
    ['D.h[i] = NETGL.h1(i);\n      nrm', 'D.h[i] = NETGL.h1(i);\n      step = .5; return false;\n    }\n    if (step === .5) {\n      nrm'], ['      const lmax = Math.log1p(maxDeg), rng', '      if (i0 === N) { i0++; return false; }\n      const lmax = Math.log1p(maxDeg), rng'], ['D.lanes = lanes(D.lanes, 4);', 'D.lanes = lanes(D.lanes, 2);'],
    ['trunk[i] = x * x * (3 - 2 * x); });', 'trunk[i] = x * x * (3 - 2 * x); }); step = 1.5; return false;\n    }\n    if (step === 1.5) {'],
    ['e++; if (!(e & 255) && late()) return false;\n      }\n      soft', 'e++; if (!(e & 15) && late()) return false;\n      }\n      soft'],
    ['ms => { D.jets = JETS.make(PAGE); D.hero = JETS.hero(PAGE); D.air', 'inPieces(function* () { D.jets = yield* JETS.make(PAGE); }), ms => { D.hero = JETS.hero(PAGE); D.air'],
    ['  function make(page) {\n    const foil', '  function* make(page) {\n    const foil'], ['const N = KINDS.map(k => mesh(k, q)), F = KINDS.map(k => farMesh(k, !page)), n =', 'const N = [], F = []; for (const k of KINDS) { yield; N.push(mesh(k, q)); yield; F.push(farMesh(k, !page)); } yield; const n ='],
    // (the noise of its clouds and waters, a row at a time; its ground's corners)
    ['while (vol.k < 2 * N && performance.now() - t0 < ms) {\n      const z = vol.k % N, first = vol.k < N; vol.k++;\n      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {', 'while (vol.k < 2 * N * N && performance.now() - t0 < .8 * ms) {\n      const row = vol.k++, y = row % N, z = Math.floor(row / N) % N, first = row < N * N;\n      for (let x = 0; x < N; x++) {'], ['if (vol.k < 2 * N) return false;', 'if (vol.k < 2 * N * N) return false;'],
    ["() => {   // the ground's mesh: directions folded", 'inPieces(function* () {   // the ground\'s mesh: directions folded'], ['for (let i = 0; i < n; i++) {\n        let x = a[3 * i] / 32767', 'for (let i = 0; i < n; i++) { if (!(i & 4095)) yield;\n        let x = a[3 * i] / 32767'], ['1.06); L.ground = null; return true;\n    },', '1.06); L.ground = null; return true;\n    }),'],
    ['const a = cuts(rnd), b = cuts(tgt); for (let i = 0; i < N; i++) { d[at(i) + 2]', 'yield; const a = cuts(rnd); yield; const b = cuts(tgt); yield; for (let i = 0; i < N; i++) { d[at(i) + 2]'],
    ['LOST.tgt[q + 1] = lost(m); }', 'LOST.tgt[q + 1] = lost(m); yield; }'],
    ['  function prep() {\n    const { N, rndFlag } = NET, rnd', '  function prep() { for (const _ of shuts()); }\n  function* shuts() {\n    if (base) return; const { N, rndFlag } = NET, rnd'],
    ['closed, prep, cuts, rows,', 'closed, prep, shuts, cuts, rows,'],
    ['W.xr = !!(r.xr && r.xr.isPresenting);', 'W.xr = WING.xr;'],
    ['opens(cam);', ''],
    // (in a headset its planes and ships had one size, made for a ball one holds; ours grows till it fills the room, and they were debris three hundred kilometres long: points of light on fine arcs, a few
    // pixels each at any height)
    ['F.uK.value = W.xr ? 1 : Math.max(0.10, Math.pow(Math.max(0.04, W.dist - 1) / 2.6, 0.55));', 'F.uK.value = W.xr ? Math.min(.8, Math.max(.03, .21 * (W.dist - 1))) : Math.max(.06, .62 * Math.pow(Math.max(.04, W.dist - 1) / 2.6, .7));'],
    // (and no trails: a ball of which one sees a thousand kilometres and more has none, they were scratches on its glass; what flies is a grain of light)
    ['trailed[nt++] = i;', 'trailed[nt] = i;'], ['F.uMin.value = W.xr ? 0 : 6.4 * px / 0.0202;', 'F.uMin.value = W.xr ? 0 : 2.6 * px / 0.0202;'],
    // (the towns by night: warm white, fine grains with dark between them; the measured light is a soft patch, and in the giver's rust it burned)
    ['vec3 far1 = mix(vec3(1.0, 0.47, 0.15), vec3(1.0, 0.68, 0.34), smoothstep(0.10, 0.60, glow)) * glow * 1.35, soft = vec3(1.0, 0.42, 0.13) *', 'float grain = smoothstep(0.50, 0.66, texture(tVol, up * 67.0).a) * (0.35 + 1.3 * smoothstep(0.46, 0.62, n2.b)); vec3 far1 = mix(vec3(1.0, 0.72, 0.44), vec3(1.0, 0.88, 0.70), smoothstep(0.10, 0.60, glow)) * (glow * (0.10 + 1.15 * grain)), soft = vec3(1.0, 0.70, 0.42) *'],
    ['mix(vec3(1.0, 0.46, 0.15), vec3(1.0, 0.74, 0.44), heart) * road', 'mix(vec3(1.0, 0.74, 0.48), vec3(1.0, 0.86, 0.66), heart) * road'], ['mix(vec3(1.0, 0.54, 0.20), vec3(1.0, 0.88, 0.68), heart) * lamp', 'mix(vec3(1.0, 0.80, 0.56), vec3(1.0, 0.92, 0.78), heart) * lamp'],
    ['vec3 m = mix(vec3(1.0, 0.40, 0.11), vec3(1.0, 0.60, 0.25), smoothstep(0.04, 0.70, li)); m = mix(m, vec3(1.0, 0.86, 0.64), hot) * (', 'vec3 m = mix(vec3(1.0, 0.70, 0.42), vec3(1.0, 0.86, 0.66), smoothstep(0.04, 0.70, li)); m = mix(m, vec3(1.0, 0.94, 0.84), hot) * ((0.12 + 0.88 * grain) * 0.85) * ('],
    ['c += mix(vec3(1.0, 0.47, 0.15), vec3(1.0, 0.68, 0.34), smoothstep(0.10, 0.60, li)) * (li * 1.35);', 'c += mix(vec3(1.0, 0.72, 0.44), vec3(1.0, 0.88, 0.70), smoothstep(0.10, 0.60, li)) * (li * (0.12 + 1.3 * smoothstep(0.44, 0.64, n2.b)));'],
    ['X.uSmall.value = W.xr ? 0.75 :', 'X.uSmall.value = W.xr ? Math.min(.75, Math.max(.05, .22 * near)) :'],
    // (the thinned ground, src/models/globe.mjs, comes zipped; a headset's sheet of clouds with half the triangles)
    ["take('ground.bin', r => r.arrayBuffer().then(b => { L.ground = b; }));", "take('ground.bin', r => r.arrayBuffer().then(async b => { L.ground = new Uint8Array(b)[0] === 0x1f ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; }));"],
    ['sg = new THREE.IcosahedronGeometry(1, PAGE ? 40 : 24);', 'sg = W.balls[0];'],
    ['new THREE.Mesh(new THREE.IcosahedronGeometry(1, PAGE ? 20 : 14), air)', 'new THREE.Mesh(W.balls[1], air)'],
    // (the mountains sink on the way down)
    ['attribute float aH; varying vec3 vP, vV; varying float vH;', 'attribute float aH; uniform float uRelief; varying vec3 vP, vV; varying float vH;'],
    ['vec3 p = position; float h = aH;', 'vec3 p = position; float h = aH * uRelief;'],
    ["uTime: { value: 0 }, uA: set.uA,", "uTime: { value: 0 }, uRelief: WING.uRelief, uGain: WING.uGain, uVeil: WING.uVeil, uOpen1: WING.uOpen1, uOpen2: WING.uOpen2, uA: set.uA,"],
    // (its light eases to the other Earth's before that one takes over)
    ['vec3 finish(vec3 c) { c *= 0.82; c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(0.4545)); }',
      'uniform vec3 uGain, uVeil;\nvec3 film(vec3 c) { c *= 0.82; c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(0.4545)); }\nvec3 finish(vec3 c) { return film(c * (1.0 + uGain / (1.0 + 6.0 * c)) + uVeil); }'],
    // (the evening's broad belt of land, which a camera set for the noon side would leave nearly black: the eye that looks at it has got used to it)
    ['vec3 land = alb * (sun * nl * shade * lit.x', 'vec3 land = alb * (sun * (nl * (1.0 + 1.1 * smoothstep(0.03, 0.24, mu) * (1.0 - smoothstep(0.34, 0.72, mu)))) * shade * lit.x'],
    ['land = alb * (vSu * (max(dot(n, S), 0.0) * shade)', 'land = alb * (vSu * (max(dot(n, S), 0.0) * shade * (1.0 + 1.1 * smoothstep(0.03, 0.24, mu) * (1.0 - smoothstep(0.34, 0.72, mu))))'],
    // (the red of the day's edge in the air goes with it: the other Earth has none so far round)
    ['gl_FragColor = vec4(finish(dimmed(L * 1.15)), al) * uA;', 'gl_FragColor = vec4(film(dimmed(L * 1.15) * (vec3(1.0) - uGain * vec3(0.55, 0.45, 0.0) * (1.0 - smoothstep(-0.12, 0.30, mu)))), al) * uA;'],
    // (a headset's clouds, seen from a thousand kilometres: a finer grain in them, in what is open of them and in their light; they were a smear)
    ['c1 = clamp(c1 + (textureLod(tVol, xm * 24.0 - uTime * 0.0030, lod).a - 0.5) * 0.85 * smoothstep(0.02, 0.35, c1) * (1.0 - 0.6 * c1), 0.0, 1.0);', 'float n1 = textureLod(tVol, xm * 24.0 - uTime * 0.0030, lod).a - 0.5, n2 = textureLod(tVol, xm * 101.0 + 0.3, lod + 2.07).a - 0.5, n3 = (0.8 * n1 + n2) * smoothstep(0.25, 0.75, c1); c1 = clamp(c1 + (0.85 * n1 + 0.75 * n2) * smoothstep(0.02, 0.35, c1) * (1.0 - 0.45 * c1) - (1.0 - uA) * (0.95 - 2.2 * n1 - 1.7 * n2), 0.0, 1.0); n3 = 0.55 * n3 + 1.5 * (n2 - textureLod(tVol, xm * 101.0 + 0.3 + vT * 16.0, lod + 2.07).a + 0.5) * smoothstep(0.25, 0.75, c1);'],   // (its billows have a lit side; and as it gives way to the weather under it, it opens into fields of them: it went as one white blur)
    ['* smoothstep(0.02, 0.20, g), 0.35, 1.35);', '* smoothstep(0.02, 0.20, g) + n3, 0.35, 1.35);'],
    // (and its clouds open where that one's are open, over the Alps, the Danube and Italy: the same two ellipses, earth-bake.mjs CLEAR)
    ['uniform vec2 uCl, uThin; uniform vec4 uClear; uniform float uClearR;', 'uniform vec2 uCl, uThin; uniform vec4 uClear; uniform float uClearR; uniform mat3 uOpen1, uOpen2;'],
    ['vec3 d = q - uClear.xyz; float w = dot(d, d) * uClearR;', 'vec3 d = uOpen1 * q, e = uOpen2 * q; float w = sqrt(min(d.z > 0.0 ? dot(d.xy, d.xy) : 9.0, e.z > 0.0 ? dot(e.xy, e.xy) : 9.0));'],
    ['w *= 1.0 + 0.45 * sin(dot(q, vec3(19.0, 31.0, -13.0)) + 2.2 * sin(dot(q, vec3(-27.0, 11.0, 37.0))));', 'w *= 1.0;'],
    ['return uClear.w * (1.0 - smoothstep(0.10, 1.70, w));', 'return uClear.w * (1.0 - smoothstep(0.95, 2.0, w));'],
  ],
};
// a text without what stands from `from` to the first line that is `to`
const without = (t, from, to = '};') => { const a = t.search(from); if (a < 0) { console.log(`a giver no longer has ${from}`); process.exit(1); } const b = t.indexOf('\n' + to + '\n', a); return t.slice(0, a) + t.slice(b + to.length + 2); };
const edit = (t, list) => list.reduce((s, [a, b]) => { const n = s.split(a).length - 1; if (n !== 1) { console.log(`a giver no longer has this line once (${n} times): ${a}`); process.exit(1); } return s.replace(a, () => b); }, t);
const own = (k, ...a) => { const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'inside-')), 'giver.js'); execFileSync(process.execPath, [path.join(root, 'packages', k, 'src', 'build.mjs'), ...a, f], { stdio: ['ignore', 'ignore', 'inherit'] }); return fs.readFileSync(f, 'utf8'); };
const MINE = names => `const fileUrl = f => HOST.pkgUrl(/(^|\\/)data\\/(${names})\\.bin$/.test(f) ? 'inside' : `;
// ---- the wing `vienna`: of dive3's program its four outer levels, and of the rest what these name
const LEVELS = ['globe', 'region', 'city', 'park'];
export function viennaProgram(slim, pick) {
  let t = edit(own('dive3', '--harness', '--out'), EDITS.vienna); t = without(t, /^ ?function makeKit\(/m, '}');
  for (const m of [...t.matchAll(/^SETS\.(\w+)\s*=/gm)]) if (!LEVELS.includes(m[1])) t = without(t, new RegExp('^SETS\\.' + m[1] + '\\s*=', 'm'));
  { const a = t.indexOf('\nconst CITY_U='), b = t.indexOf('\n};\n', t.search(/^SETS\.city=/m)); if (a < 0 || b < a) { console.log('the giver no longer has its city where it was'); process.exit(1); } t = t.slice(0, a + 1) + `const WATER_LIT = ${JSON.stringify(WATER_LIT)};\n` + slim(read('town.js')) + `const WEATHER_IN = ${JSON.stringify(WEATHER_IN)};\nconst WEATHER_LIT = ${JSON.stringify(WEATHER_LIT)};\n` + slim(read('weather.js')) + t.slice(b + 4); }
  { const a = t.indexOf('const PUFF_MOVE=`'), b = t.indexOf('const LAMP_MOVE=`'); if (a < 0 || b < a) { console.log('the giver no longer has its puffs where they were'); process.exit(1); } t = t.slice(0, a) + t.slice(b); }
  const glue = slim(read('citynet.js')) + slim(read('lines.js')) + slim(read('vienna.js')); t = t.replace(/\bHOST\.pkgUrl\b/g, 'HOST.pkgUrl').replace(/(?<![.\w])pkgUrl\b/g, 'fileUrl');
  return `// The light follows methods of Cloud Forest by Robin Witzner (MIT), written anew: LICENSE-cloud-forest.txt in packages/dive3\n${slim(read('outside.js'))}const VIENNA_FILL = ${JSON.stringify(FILL.map(f => f[3]))};
${MINE('meadow|town|grove|weather|clear|clouds|around|outside_sh|net_city')}'dive3', f);\n` + pick(t, new Set([...pick.names(glue), 'SETS'])).text + '\n' + glue;
}
// ---- the wing `globe`: the airports' living Earth and its network
const WING = `const WING = { xr: false, uRelief: { value: 1 }, uGain: { value: new THREE.Vector3() }, uVeil: { value: new THREE.Vector3() }, uOpen1: { value: new THREE.Matrix3() }, uOpen2: { value: new THREE.Matrix3() } };\nfunction* rest(x) { yield; return x; }
// the sheet of clouds and the shell of air (IcosahedronGeometry, as three.js makes it), a face of its twenty a turn: whole, the two held a headset's picture up for fifty milliseconds
function* balls(W) {
  const t = (1 + Math.sqrt(5)) / 2, V = [-1, t, 0, 1, t, 0, -1, -t, 0, 1, -t, 0, 0, -1, t, 0, 1, t, 0, -1, -t, 0, 1, -t, t, 0, -1, t, 0, 1, -t, 0, -1, -t, 0, 1], I = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1]; W.balls = [];
  for (const n of LG.PAGE ? [40, 20] : [16, 14]) {
    const g = new THREE.BufferGeometry(), P = new Float32Array(180 * (n + 1) * (n + 1)); for (let f = 0; f < 20; f++) { const o = new THREE.PolyhedronGeometry(V, I.slice(3 * f, 3 * f + 3), 1, n); P.set(o.attributes.position.array, f * P.length / 20); yield; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); W.balls.push(g);
  }
  return W;
}\n`;
export function globeProgram(slim, pick) {
  let t = own('airports3d', '--sets'); t = edit(t, EDITS.globe).replace(/^[\s\S]*?HOST\.register\('airports3d', function \(HOST\) \{\n'use strict';\n/, '').replace(/\/\/ what the harness asks of the program[\s\S]*$/, '');
  t = without(t, /^function makeKit\(/m, '}').replace(/^const GL = \{\};$/m, ''); t = t.replace(/^const pkgUrl = .*$/m, "const fileUrl = f => HOST.pkgUrl(/(^|\\/)data\\/ground\\.bin$/.test(f) ? 'inside' : KEY, f.replace(/ground\\.bin$/, 'globe.bin'));").replace(/(?<![.\w])pkgUrl\b/g, 'fileUrl').replace(/^const K = makeKit\(THREE\);$/m, 'const K = makeKit(THREE);');
  const glue = slim(read('routes.js')) + slim(read('globe.js'));
  return slim(read('outside.js')) + WING + slim(pick(slim(t), new Set([...pick.names(glue), 'SETS'])).text) + '\n' + glue;
}
