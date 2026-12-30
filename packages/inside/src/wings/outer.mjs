// The text of the two outer wings' programs (vienna.mjs and globe.mjs describe them for the story's build, src/SPEC.md, section 9.3): what is taken of each giver, what is changed in it as it is
// pasted (EDITS), and our own part after it (vienna.js; routes.js, globe.js). bundle.mjs puts both into one file for the driver page.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FILL } from '../models/town-plan.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..', '..'), read = f => fs.readFileSync(path.join(here, f), 'utf8').replace(/^if \(typeof module !== 'undefined'\).*\n?/m, '');
// what is changed in a giver's program as it is pasted: [its text, the text instead, why]. A text that is not there exactly once stops the build
export const EDITS = {
  vienna: [
    // (dive3's page has a dusk of its own over the plain, for a sun on the horizon; ours is one evening on every device: the headset's)
    ['const onPage=()=>D3.u.uSeat.value.length()<3.7;', 'const onPage=()=>false;'],
    // (while the city with its park is not there yet the region stands whole, with no hole where they belong: vienna.js, put)
    // (the painted town lay over the land from far off, a round patch with an edge of its own: the land's picture of ours has the real town in it, and that serves until its texels show. Only then does the
    // painted one come in, by height, over eight tenths of a decade, as one goes down)
    ['REGION_CITY={from:5.7,hand:4.9,slow:.1,', 'REGION_CITY={solid:3.95,from:4.42,hand:4.9,slow:.1,'],
    ['uOut.value.w=Math.min(1,Math.max(0,(HAND-Z)/REGION_CITY.slow));', 'uOut.value.w=Math.min(1,Math.max(0,(HAND-Z)/(HAND-REGION_CITY.solid)));'],
    // (and until it is solid, and while it is not loaded at all, the ring of land round it is a whole piece, and so is the river: under it once it is)
    ['[far]=yield*outer(g,g.index.array.subarray(q.start,q.start+q.count),9500)', '[far,near]=yield*outer(g,g.index.array.subarray(q.start,q.start+q.count),9500)'],
    ['new THREE.BufferAttribute(Uint32Array.from(far),1)', 'new THREE.BufferAttribute(Uint32Array.from(far.concat(near)),1)'],
    ['{tris:far.length/3})', '{tris:(far.length+near.length)/3,far:far.length,all:far.length+near.length})'],
    ['ring.visible=here.ring(Z);', 'if((ring.visible=here.ring(Z))){const q=ring.geometry,d=q.userData;q.setDrawRange(0,Z<=REGION_CITY.solid?d.far:d.all);}'],
    ['run=Z=>(Z<=GONE?runs.out:runs.all)', 'run=Z=>(Z<=REGION_CITY.solid?runs.out:runs.all)'],
    ['const GONE=REGION_CITY.hand-REGION_CITY.slow;', 'const GONE=REGION_CITY.hand-REGION_CITY.slow;REGION_CITY.alone=x=>{REGION_CITY.solid=x?-99:3.95;};'],
    // (and they are lit from one side by a low sun: bright flanks, grey ones, not white all over)
    ['vC = uSun * vec3(4.0, 3.2, 2.15)', 'vC = uSun * vec3(3.7, 2.95, 2.05)'],
    ['l = clamp(0.36 + dot(m.rg - 0.5, vK.xy) * 1.9 + 0.20 * vK.z, 0.0, 1.35);', 'l = clamp(0.18 + dot(m.rg - 0.5, vK.xy) * 2.9 + 0.14 * vK.z + 0.16 * min(vE.x, 1.0), 0.02, 1.35);'],
    ['puffs:Z=>Z<6.1&&Z>3.98', 'puffs:Z=>Z<5.35&&Z>3.98'],
    // (and they are ours, src/models/clouds.mjs, each where one of the painted weather lies, none near Vienna; those at the skyline stand in the same evening haze as the land under them, a little over the thick of it)
    ["for(const k of['land','river','clouds','lamps']){G[k]=FORMS.geo('earth.'+k);yield;}", "for(const k of['land','river','clouds','lamps']){G[k]=FORMS.geo(k==='clouds'?'evening.puffs':'earth.'+k);yield;}"],
    ["set(1.35*FORMS.anchor('earth.clouds').size,EARTH.at(CLOUD,Z)", "set(1.35*FORMS.anchor('evening.puffs').size,EARTH.at(CLOUD,Z)"], ["set(1.35*FORMS.anchor('earth.clouds').size,-.5*", "set(1.35*FORMS.anchor('evening.puffs').size,-.5*"],
    ['float air = 1.0 - exp2(-d * uPuff.z), z = max(-vK.z, 0.0);', 'float air = 1.0 - exp2(-d * uPuff.z), z = max(-vK.z, 0.0); { float w = smoothstep(4.9, 4.2, uZ), h = exp2(3.3219281 * uZ - 12.5508); if (w > 0.0) air = max(air, w * (1.0 - exp(-0.55 * max(d * sqrt(m2) * exp2(3.3219281 * uZ) * 0.5 * (1.0 - exp(-h)) / h - 13500.0, 0.0) / 30000.0))); }'],
    // (the small clouds' shadows on the land, which the giver keeps for a page: without them they are flecks lying on it)
    ['shade.visible=puffs.visible&&EARTH.onPage()', 'shade.visible=puffs.visible'],
    // (one evening: its sun stands still)
    ['const rows=D3_MOOD.map(m=>{', 'const rows=viennaMood(D3_MOOD).map(m=>{'],
    // (no ember in the light round the town: that sun stands too high for it)
    ['EMBER=[[6.2,0],[5.75,.35],[4.9,.35],[3.6,.40],[2.6,0]]', 'EMBER=[[6.2,0],[2.6,0]]'],
    // (no pool of light round the town with the rest in shade: the evening lies on all of the land alike)
    ['SHADY=[[6.36,1],[5.9,.66]],SHADE=[.76,.90,1.03]', 'SHADY=[[6.36,1],[5.9,.999]],SHADE=[1,1,1]'],
    // (the land within 300 km is a picture of its own, a yellower green than the one round it: brought to the same green, but for the town, whose streets are painted to go with it)
    ['vOver = vec4(lOver, 1.0); vSun = lSun; vAmb = lAmb;', 'vOver = vec4(lOver, 1.0); { float r = uReach.x * dot(p.xz, p.xz) * m2; vec3 c = mix(vec3(1.0), vec3(1.045, 0.975, 1.19), smoothstep(0.000006, 0.000025, r) * (1.0 - smoothstep(0.0051, 0.0144, r))); vSun = lSun * c; vAmb = lAmb * c; }'],
    // (from high up the land is clear: a thinner veil of air over it, and the bright line of air round it stays)
    ['VEIL=[[7.3,1],[4.4,1],', 'VEIL=[[7.3,.5],[6.1,.5],[5.4,.6],[4.6,.9],[4.4,1],'],
    ['RIM=[[7.3,1.1],[6.4,.8],[5.4,.28],', 'RIM=[[7.3,1.5],[6.2,1.5],[5.4,.75],'],
    // (the evening's weather from Z 6.1 down to 5. dive3's ground has its clouds painted in, blots of one size once one is near: under them now lies the same land without a cloud (src/models/clear.mjs),
    // and over it the clouds of a picture of ours (src/models/weather.mjs): where the giver's stood, in streets, of all sizes, lit from the west, their long shadows on the land; over them wide thin sheets.
    // vWe: a place in the picture of the clouds, how much of all this is there, and how much of the clear land)
    ['uniform highp vec4 uAirR, uGr, uTi;', 'uniform highp vec4 uAirR, uGr, uTi, uWe; varying highp vec4 vWe;'],
    // (the lakes mirror the sun as the river does, and the land grows blue with the air towards the rim of the picture. From under eighty kilometres the haze of a summer's evening lies in the plain: forty
    // kilometres off half the land is gone in it, blue, and at the skyline as pale as the sky; hills stand out of it, line behind line)
    ['vHalf -= n; vLs.y = -24.0 * dot(vHalf, vHalf);', 'vHalf -= n; vLs.y = -24.0 * dot(vHalf, vHalf); if (abs(uGl.x) + abs(uGl.y) > 0.0) { vec2 g = d3Glint(V); float k = smoothstep(5.95, 5.45, uZ); vLs.y = mix(vLs.y, -0.5 * dot(g, g), k); vLs.x *= 1.0 + 0.5 * k; } { vec2 z = p.xz * sqrt(m2); float f = uWe.z * smoothstep(6.16, 5.9, uZ) * (0.09 * smoothstep(0.3, 1.9, length(z)) + 0.15 * smoothstep(0.1, -1.4, z.y)); vSun *= 1.0 - f; vAmb *= 1.0 - f; vRef *= 1.0 - f; vOver.rgb += uAir * mix(vec3(1.0, 0.98, 0.94), vec3(0.87, 0.95, 1.07), clamp((uZ - 4.0) * 2.0, 0.0, 1.0)) * (f * day); } { float w = smoothstep(4.9, 4.2, uZ); if (w > 0.0) { float k = sqrt(m2) * exp2(3.3219281 * uZ) * 0.5, up = (length(p + vec3(0.0, uAirR.y, 0.0)) - uAirR.y) * k, f = 1.0 - exp(-max(distance(p, e) * k * (1.0 - exp(-exp2(3.3219281 * uZ - 12.5508))) / exp2(3.3219281 * uZ - 12.5508) - 13500.0, 0.0) / 30000.0 * exp(-clamp((up - 190.0) / 420.0, 0.0, 0.8))); vec3 c = uAir * mix(vec3(0.54, 0.69, 1.02), vec3(0.70, 0.72, 0.76), smoothstep(0.74, 0.99, f)); f *= w; vSun *= 1.0 - f; vAmb *= 1.0 - f; vRef *= 1.0 - f; vLs.x *= 1.0 - f; vOver.rgb += c * (f * day); } }'],
    // (in a headset one looks along the water and not down on it, and then a river at evening is as bright as the low sky in it)
    ['f = 0.055 + 0.52 * f;', 'f = 0.055 + 0.52 * f; f *= 1.0 + 0.6 * step(abs(uGl.x) + abs(uGl.y), 0.0) * smoothstep(2.6, 3.0, uZ) * smoothstep(4.8, 4.2, uZ);'],
    // (one river from the park to the ball, dark water as wide as it is: a page's glint in it, which the giver lays along all of it wherever one stands, was a road of sand that ended half way. The sun is too high
    // for its own picture in a river one looks down on; what is left of it is a breath on the lanes the wind draws)
    ['(uGl.w * (1.0 - air))', '(uGl.w * 0.006 * (1.0 - air))'], ['mix(0.9, -0.8, gold)', 'mix(0.15, -0.8, gold)'], ['(0.29 * V.w * uGl.w)', '(0.004 * V.w * uGl.w)'], ['(0.66 * V.w * uGl.w * exp2(-dot(gl, gl)))', '(0.012 * V.w * uGl.w * exp2(-dot(gl, gl)))'],
    // (from where the clouds are the weather's picture on the ground, they lie on the river too)
    ['p += n * (aBake.z * uThickMax * uLift);', 'p += n * (aBake.z * uThickMax * uLift); { vec2 m = p.xz * (sqrt(m2) * exp2(3.3219281 * uZ) * 0.5); vWr = vec3(m / 3.6e5, uWe.x * (1.0 - smoothstep(8.0e5, 1.3e6, length(m)))); }'],
    ['uniform highp vec4 uWide, uBand; uniform highp float uLift, uWind;', 'uniform highp vec4 uWide, uBand, uWe; uniform highp float uLift, uWind; varying highp vec3 vWr;'],
    ['uniform sampler2D uRiver; uniform highp vec4 uWide;', 'uniform sampler2D uRiver, uWea; uniform highp vec4 uWide; varying highp vec3 vWr; float weAt(vec4 w, float c) { float k = max(0.05, 2.2 * (w.a - c) + 0.10); return smoothstep(k, k + 0.62, w.r); }'],
    ['clamp(min(d, 10.0 - o * vUv.y), 0.0, 1.0), vRiv.w) * uWide.w;', 'clamp(min(d, 10.0 - o * vUv.y), 0.0, 1.0), vRiv.w) * uWide.w; if (vWr.z > 0.004) d3Hz.y *= 1.0 - vWr.z * smoothstep(0.10, 0.50, weAt(texture2D(uWea, vWr.xy), clamp(3.0 * (texture2D(uWea, vWr.xy * 0.21 + vec2(0.61, 0.15), 5.2).r - 0.17), 0.0, 0.94)));'],
    ["'uSh','uReach'),{uRiver", "'uSh','uReach','uWe','uWea'),{uRiver"],
    // (the river goes into that haze with its land: it shone through it, a white line before the hills)
    ['vUv = vec2(sqrt(own / l), 10.0 / uBand.x);', 'vUv = vec2(sqrt(own / l), 10.0 / uBand.x); { float f = (1.0 - exp(-max(d * sqrt(m2) * exp2(3.3219281 * uZ) * 0.5 * (1.0 - exp(-exp2(3.3219281 * uZ - 12.5508))) / exp2(3.3219281 * uZ - 12.5508) - 13500.0, 0.0) / 30000.0)) * smoothstep(4.9, 4.2, uZ); vWat.rgb *= 1.0 - f; vGl *= (1.0 - f) * (1.0 - f); vBar *= 1.0 - f; vVeil.rgb = vVeil.rgb * (1.0 - f) + uAir * mix(vec3(0.54, 0.69, 1.02), vec3(0.70, 0.72, 0.76), smoothstep(0.74, 0.99, f)) * f; }'],
    ['vSun = vec3(0.0); vAmb = vec3(0.0); vRef = vec3(0.0); vLs = vec4(0.0);', 'vSun = vec3(0.0); vAmb = vec3(0.0); vRef = vec3(0.0); vLs = vec4(0.0); { vec2 m = p.xz * (sqrt(m2) * exp2(3.3219281 * uZ) * 0.5); float r = length(m); vWe = vec4(m / 3.6e5, uWe.x * (1.0 - smoothstep(8.0e5, 1.3e6, r)), uWe.z * (1.0 - smoothstep(8.0e5, 1.3e6, r)) * smoothstep(5.2e4, 7.0e4, r)); }'],
    ['uniform highp vec3 uSun; uniform highp vec4 uTi; uniform highp float uSoft;', `uniform highp vec3 uSun; uniform highp vec4 uTi, uWe; uniform highp float uSoft; varying highp vec4 vWe; uniform sampler2D uWea, uLandC, uFineC, uAround, uWood; uniform highp vec2 uRing; uniform highp float uBy;
float weAt(vec4 w, float c) { float k = max(0.05, 2.2 * (w.a - c) + 0.10); return smoothstep(k, k + 0.62, w.r); }`],
    ['float d = 5.0 * texture2D(uFine, u, uSoft).r - 2.5;', `float d = texture2D(uFine, u, uSoft).r, cv = 0.0;
  if (vWe.w > 0.004) { vec2 e = vec2(u.x, (u.y - uRing.x) * uRing.y); a = mix(a, texture2D(uLandC, e), vWe.w); vec2 f = texture2D(uFineC, e, uSoft).rg; d = mix(d, f.r, vWe.w); cv = f.g; } d = 5.0 * d - 2.5;
  // (the land under the seat, from an aeroplane: src/models/around.mjs, WARP)
  float by = 0.0, tw = 0.0, wd = 0.0; if (uBy > 0.002) { vec2 g = (vWe.xy * 3.6e5 - vec2(-3600.0, 3400.0)) / 24000.0, h = abs(g); by = uBy * smoothstep(1.0, 0.76, max(h.x, h.y)); { vec2 w = 0.5 + 1.1 * g / (1.0 + 1.2 * h); vec3 c = texture2D(uAround, w).rgb, m = texture2D(uAround, w, 3.5).rgb; const vec3 Y = vec3(0.3, 0.6, 0.1); a.rgb = mix(a.rgb, c * pow(clamp((dot(c, Y) + 0.002) / (dot(m, Y) + 0.002), 0.35, 2.6), 0.60), by); }   // (it was taken at noon, and has little light and shade: more of its own)
    d *= 1.0 - by;
    // (its woods crown by crown, laid twice; a wood from above is dark and even, and what stands dark in a town is no wood: greener than it is red)
    float y = dot(a.rgb, vec3(0.3, 0.6, 0.1)), gr = a.g / (a.r + 0.0006); wd = by * smoothstep(0.050, 0.030, y) * smoothstep(1.0, 1.25, gr);
    // (what is not green is town: its roofs and streets keep the photograph's own hues, a little further apart, and near the middle it is as dark as the town that stands there in the round)
    tw = by * smoothstep(1.24, 1.06, gr); a.rgb = mix(a.rgb, max(mix(y * vec3(1.03, 0.99, 0.96), a.rgb * vec3(1.03, 0.99, 0.96), 1.55), vec3(0.0)) * (1.0 - 0.30 * smoothstep(16.0, 8.0, length(vWe.xy * 360.0 - vec2(-1.5, 1.0)))), tw);
    a.rgb = mix(a.rgb, y * vec3(0.72, 1.10, 0.50), 0.5 * wd); { vec2 m = vWe.xy * 3.6e5; float t = texture2D(uWood, m / 407.0).g * (0.4 + 1.2 * texture2D(uWood, vec2(0.8 * m.x + 0.6 * m.y, 0.8 * m.y - 0.6 * m.x) / 1730.0).g); a.rgb *= mix(vec3(1.0), 0.45 + 1.15 * t * vec3(1.0, 1.06, 0.8), wd); } }`],
    // (round the town, seen from near: fields calmer and larger, and the suburbs what they are, roofs among gardens, not a crumble of sand)
    ['mix(d, clamp(2.8 * d, -0.7, 0.7), vLs.z) + q * clamp(9.0 * a.g, 0.25, 1.0)', 'mix(d, clamp(1.7 * d, -0.48, 0.48), vLs.z) * (1.0 - 0.45 * uWe.w) + q * (1.0 - 0.72 * uWe.w) * (1.0 - 0.80 * by) * clamp(9.0 * a.g, 0.25, 1.0)'],
    ['s.sun = 0.0; s.ao = 0.0; s.glow = a.rgb * (vSun * (a.a * a.a) + vAmb)', `vec3 cl = vec3(0.0); float on = 0.0, sh = 0.0;
  { vec2 m = vWe.xy * 360.0 - vec2(-1.5, 1.0); float t = uWe.w * (1.0 - by) * smoothstep(14.0, 8.0, length(m)) * smoothstep(0.90, 1.0, a.r / (a.g + 0.0001)), y = clamp(dot(a.rgb, vec3(0.3, 0.6, 0.1)) / 0.105, 0.66, 1.25);
    a.rgb = mix(a.rgb, y * mix(vec3(0.046, 0.076, 0.030), mix(vec3(0.205, 0.100, 0.068), vec3(0.155, 0.142, 0.122), smoothstep(0.40, 0.60, b)), smoothstep(-0.35, 0.45, d + 1.2 * (c - 0.5))), 0.92 * t);
    // (an August plain under an evening sun: straw and green, not khaki; the fields' own colours a little further apart, their brightest ones held back)
    y = dot(a.rgb, vec3(0.3, 0.6, 0.1)); a.rgb = mix(a.rgb, max(mix(vec3(y), a.rgb, 1.30), vec3(0.0)) * vec3(0.90, 1.03, 0.84) / (0.86 + 0.14 * max(y / 0.12, 1.0)), uWe.w * (1.0 - max(tw, 0.7 * wd))); }
  if (vWe.z > 0.004) {
    float hi = texture2D(uWea, vWe.xy * 0.21 + vec2(0.61, 0.15), 5.2).r, c = clamp(3.0 * (hi - 0.17) + 1.0 * cv, 0.0, 0.94); vec4 w = texture2D(uWea, vWe.xy); { float b = texture2D(uWea, vWe.xy, 2.6).r, h = texture2D(uWea, vWe.xy, 3.9).r; on = weAt(w, c) * (0.30 + 0.62 * smoothstep(0.10, 0.60, b)) + 0.34 * weAt(vec4(1.5 * h, 0.0, 0.0, w.a), c) * (1.0 - smoothstep(0.10, 0.60, b)); } vec2 q = uKey.xz / max(length(uKey.xz), 0.01) * uWe.y;
    sh = max(weAt(texture2D(uWea, vWe.xy + q, 1.3), c), max(0.85 * weAt(texture2D(uWea, vWe.xy + 1.7 * q, 2.0), c), 0.6 * weAt(texture2D(uWea, vWe.xy + 2.6 * q, 2.6), c))) * vWe.z;
    vec3 n = vec3(w.g - 0.5, 0.0, w.b - 0.5) * 2.0; n.y = sqrt(max(1.0 - dot(n, n), 0.04)); float l = clamp((dot(n, uKey) + 0.02) * 1.3, 0.0, 1.0) * (0.50 + 0.75 * w.r), t = texture2D(uWea, vWe.xy * 0.21 + 0.37, 2.5).r * smoothstep(0.10, 0.55, cv) * 0.55;
    cl = vSun * vec3(0.98, 1.02, 1.0) * (0.02 + 0.38 * l) + vAmb * (0.30 + 0.16 * n.y); cl = mix(vSun * 0.16 + vAmb * 0.52, cl, on / max(on + t * (1.0 - on), 0.001)); on = (on + t * (1.0 - on)) * vWe.z;
  }
  a.rgb *= mix(vec3(1.0), vec3(0.90, 1.0, 1.06), uWe.z);
  s.sun = 0.0; s.ao = 0.0; float hl = a.a * a.a; hl = mix(hl, sqrt(hl * 0.25), 0.85 * by);   // (the giver's hills are steeper than hills are, to be seen from space: from near they are not)
  s.glow = a.rgb * (vSun * (hl * (1.0 - 0.90 * sh)) + vAmb * (1.0 - 0.2 * sh))`],
    ['clamp(a.b / (a.r + 0.004) - 1.46, 0.0, 0.77) + vec3(1.0, 0.58, 0.27) * (b * b * vQ.w) + vOver.rgb;', 'clamp(a.b / (a.r + 0.004) - 1.46, 0.0, 0.77) + vec3(1.0, 0.58, 0.27) * (b * b * vQ.w); s.glow = mix(s.glow, cl, on) + vOver.rgb;'],
    ['U={uDay:{value:day}', "for(const n of['evening.clouds','evening.land','evening.fine']){const w=FORMS.tex(n);w.wrapS=THREE.RepeatWrapping;if(n==='evening.clouds')w.wrapT=THREE.RepeatWrapping;w.anisotropy=n==='evening.clouds'?8:16;if(n!=='evening.land'){if('colorSpace'in w)w.colorSpace=THREE.NoColorSpace;else w.encoding=THREE.LinearEncoding;}w.needsUpdate=true;}U={uWe:{value:new THREE.Vector4()},uBy:{value:0},uAround:{get value(){return FORMS.has('tex','evening.around')?FORMS.tex('evening.around'):null;}},uWood:{get value(){if(!FORMS.has('tex','evening.wood'))return null;const w=FORMS.tex('evening.wood');if(!w.vWood){w.vWood=1;w.wrapS=w.wrapT=THREE.RepeatWrapping;w.anisotropy=8;if('colorSpace'in w)w.colorSpace=THREE.NoColorSpace;else w.encoding=THREE.LinearEncoding;w.needsUpdate=true;}return w;}},uWea:{value:FORMS.tex('evening.clouds')},uLandC:{value:FORMS.tex('evening.land')},uFineC:{value:FORMS.tex('evening.fine')},uRing:{value:(a=>new THREE.Vector2(a.v0,1/(a.v1-a.v0)))(FORMS.anchor('evening.land'))},uDay:{value:day}"],
    ['{const w=U.uGl.value;', "U.uBy.value=FORMS.has('tex','evening.around')?at([[5.0,0],[4.5,1]],Z):0;U.uWe.value.set(at([[6.12,0],[5.8,1],[5.35,1],[4.98,0]],Z),at([[6.0,.020],[5.2,.010],[4.7,.007]],Z),at([[4.9,1],[4.2,.75],[3.6,.35],[3.2,0]],Z),at([[4.7,0],[4.2,1]],Z));{const w=U.uGl.value;"],
    ['CLOUD=[[6.1,0],[5.75,1],[4.35,1],[3.98,0]]', 'CLOUD=[[5.35,0],[5.0,1],[4.35,1],[3.98,0]]'],
    ['WIND=[[5.7,.10],[4.9,.035],[4.4,.0045]]', 'WIND=[[5.9,.035],[5.4,.016],[4.9,.012],[4.4,.0045]]'],
    ['GOLDEN=[[6.25,0],[5.8,3.4],[5.4,2.4]', 'GOLDEN=[[6.25,0],[5.8,3.0],[5.4,1.9]'],
    // (a low sun: more of its light, less of the sky's)
    ['LIT=[[7.3,1.45],[6.4,1.85],[5.7,2.45],[5.4,2.35],[4.6,2.35],[4.2,2.45],[3.6,2.25],[3.3,2.0],[3,1.9],[2.6,1.96]],SKYLIT=[[6.4,1],[5.7,1.2],[5.4,1.25],[4.6,1.45],[4.2,1.6],[3.6,2.0],[3.3,2.7],[3,3.3]]', 'LIT=[[7.3,1.45],[6.4,2.75],[6.25,2.95],[6.1,2.85],[5.7,3.15],[5.3,2.85],[4.6,2.75],[4.2,2.75],[3.6,2.75],[3.3,2.4],[3,2.05],[2.6,2.05]],SKYLIT=[[6.4,1],[6.1,1.08],[5.7,.95],[5.4,.95],[4.6,1.1],[4.2,1.0],[3.6,1.05],[3.3,1.8],[3,2.6]]'],
    // (on a page, which looks straight down, the river and the lakes would never mirror the sun: they lean a little, as dive3's do)
    ['w.set(0,0,page?at(WIND,Z):RIPPLE,at(GLINT,Z)*(page?at(GOLDEN,Z):1));if(page&&w.w>0)', 'const flat=!DIVE.xr;w.set(0,0,flat?at(WIND,Z):RIPPLE,at(GLINT,Z)*(flat?at(GOLDEN,Z):1));if(flat&&w.w>0)'],
    // (the meadow the hall stands on: a picture of ours over all three of the park's grounds, src/models/meadow.mjs; it is as fine as the lawn round the blanket was, so that level is not needed)
    ['vec4 c = texture2D(uLawn, L.xz * uSpan.xy + uSpan.zw);', 'vec4 c = texture2D(uLawn, L.xz * uSpan.xy + uSpan.zw); { vec2 m; if (uWst > 0.0) { m = abs((L.xz - vec2(-240.0, 20.0)) / 800.0); c = mix(c, texture2D(uWest, (L.xz + vec2(640.0, 380.0)) / 800.0), uWst * smoothstep(0.499, 0.475, max(m.x, m.y))); } m = L.xz - vec2(62.0, -90.0) * clamp(dot(L.xz, vec2(0.00519, -0.00754)), 0.0, 1.0); c = mix(c, texture2D(uHall, clamp((L.xz + vec2(78.0, 134.0)) / 212.0, 0.0, 1.0)), smoothstep(5000.0, 3300.0, dot(m, m))); }'],
    // (the clover's own leaves only once one is so near that they are more than a pixel)
    ['w = clamp(50.0 * (0.46 * c.g - c.r)', 'w = t * clamp(50.0 * (0.46 * c.g - c.r)'],
    ['float k = 1.1 * smoothstep(2200.0, 4200.0', 'float k = 0.6 * smoothstep(2200.0, 4200.0'],
    // (an evening's lawn is olive)
    ['c.r += 0.034 * w;', 'c.r = min(c.r + 0.034 * w, 1.20 * c.g); { float y = dot(c.rgb, vec3(0.3, 0.6, 0.1)); c.rgb = mix(vec3(y), c.rgb, 0.76) * vec3(1.08, 0.97, 0.88); c.rgb = mix(c.rgb, y * mix(vec3(1.0, 1.0, 0.84), vec3(0.50, 0.86, 0.36), uAway), (0.8 + 0.2 * uAway) * clamp(9.0 * (c.r - 1.06 * c.g) / y, 0.0, 1.0) * smoothstep(1.85, 1.55, c.r / (c.g + 0.001)) * smoothstep(0.48, 0.58, c.b / (c.g + 0.001))); } if (uReal.x > 0.0) { vec4 r = texture2D(uPark, vec2((L.x + 632.0) / 1640.0, (L.z + 688.0) / 1366.667)); vec2 m = abs((L.xz - vec2(-240.0, 20.0)) / 800.0); c = mix(c, vec4(r.rgb, mix(c.a, 1.0, uReal.y)), r.a * uReal.x * (1.0 - uWst * smoothstep(0.499, 0.475, max(m.x, m.y)))); }'],
    // (the finer picture of the park in the south-west, where a headset's seat hangs: as the trees there stand up in the round)
    ['uniform sampler2D uLawn, uTurf, uTuft;', 'uniform sampler2D uLawn, uTurf, uTuft, uHall, uWest, uPark; uniform float uWst, uAway; uniform vec2 uReal;'],
    // (the clouds hang eleven kilometres up: who goes up comes nearer to them, and they spread and sink away to the sides; uRise: how much of that height is still over the eye. Low down on the skyline stand
    // the hills round Vienna, in the picture's blue: seen from the meadow; from forty metres up the land itself is there, and its own hills)
    ['uClouds:v1(null),', 'uClouds:v1(null),uRise:v1(1),uLimb:v4(1,1,0,0),'],
    // (the air on the Earth's edge, which the giver leaves out over its black: a thin blue light on the skyline, white and a little warm at its foot, forty kilometres of it however far off it is. uLimb: how far
    // the skyline lies under the level, how broad that light, how much of it)
    ['vec3 c = d3Far(normalize(vV));', 'vec3 c = d3Far(normalize(vV)); if (uLimb.z > 0.0) { vec3 D = normalize(vN); float e = max(D.y + uLimb.x, 0.0) / uLimb.y, k = dot(D, uKey) * 0.5 + 0.5; c += (vec3(0.20, 0.40, 0.88) * exp2(-1.6 * e) + vec3(0.62, 0.52, 0.42) * exp2(-6.0 * e)) * (uLimb.z * (0.45 + 0.75 * k)); }'],
    ['uniform sampler2D uClouds;', 'uniform sampler2D uClouds; uniform highp float uRise; uniform highp vec4 uLimb;'],
    ['vec4 a = texture2D(uClouds, D.xz * (0.47 / (1.0001 + D.y)) + 0.5),', 'vec3 E = normalize(vec3(D.x * uRise, D.y, D.z * uRise)); vec4 a = texture2D(uClouds, E.xz * (0.47 / (1.0001 + E.y)) + 0.5); a.a *= mix(smoothstep(0.42, 0.84, uRise), 1.0, 0.7 * smoothstep(0.16, 0.03, abs(D.y)) * smoothstep(0.02, 0.45, uRise)); vec4'],
    ['r = mix(a.y, 0.6, low),', 'r = a.y,'],
    ['+ 0.25 * m * g.x);', '+ 0.25 * m * g.x); c *= mix(vec3(1.0), vec3(0.52, 0.62, 0.76), texture2D(uClouds, D.xz * (0.47 / (1.0001 + D.y)) + 0.5).b * smoothstep(0.9945, 0.9968, uRise));'],
    // (one town from its edge to the park's middle: src/models/town.mjs. Its painted ground has the real park in it, and lies there until one is near enough for standing trees; blocks where the giver keeps a ring
    // of wood round the park; the park's own houses from as far off as the town's. LAND: where the park's own ground takes over from the painted town)
    ["for(const[n,from,to]of[['core',HAND,3.95],['ground',HAND,zAt(2300)]]){const g=cityGeo('city.'+n);yield;add('ground',g,laid(g,'C2'),", "for(const[n,from,to]of[['core',HAND,2.6],['ground',HAND,zAt(2300)]]){const g=cityGeo('city.'+n);yield;const m=laid(g,n==='core'?'town.park':'town.near');if(n==='core')m.uniforms.uPi.value.set(3,-1.525,-.78125);add('ground',g,m,"],
    ["uTown:{value:FORMS.tex(i?'C1':'C2')}", "uTown:{value:FORMS.tex(i?'C1':'town.near')}"],
    ["far=Z>3.72;u.uPic.value=FORMS.tex(far?'C1':'C2');if(far)u.uPi.value.set(4800/11800,2850/11800,3850/11800);else u.uPi", "far=Z>3.72,k=p.up<0;u.uPic.value=FORMS.tex(far?'C1':k?'town.park':'town.near');if(far)u.uPi.value.set(4800/11800,2850/11800,3850/11800);else if(k)u.uPi.value.set(3,-1.525,-.78125);else u.uPi"],
    ["{const c=yield*cityFans(cityGeo('city.coarse'));", "{const g=cityGeo('town.fill');g.userData.reach=[[-.06,0,-.04],[-.004,0,.04]];yield;add('fill',g,solid(g),{from:UP[0],to:.9,share:.02,over:1.2,born});yield;}{const c=yield*cityFans(cityGeo('city.coarse'));"],
    ['BORN=4.05,NEARER=2.88,WIDE=.2,', 'BORN=4.05,LAND=3.05,NEARER=2.88,WIDE=.2,'],
    ["mat:parkLawn(g,'P0',0,1),to:.55,melt:Z=>[BORN-Z,-Infinity],", "mat:parkLawn(g,'P0',0,1),from:LAND,to:.55,melt:Z=>[LAND-Z,-Infinity],slow:()=>.3,"],
    ["from:9,to:NEARER-WIDE,melt:Z=>[BORN-Z,NEARER-Z],slow:Z=>(Z>3.5?0:WIDE),", "from:LAND,to:NEARER-WIDE,melt:Z=>[LAND-Z,NEARER-Z],slow:Z=>(Z>LAND-.1?.3:WIDE),"],
    ["from:3.2,to:END,melt:Z=>[3.2-Z,END+soon(1)-Z]", "from:3.9,to:END,melt:Z=>[3.9-Z,END+soon(1)-Z]"], ['rise:Z=>.35+.65*up(3.2)(Z)', 'rise:Z=>.35+.65*sm(3.9,3.5,Z)'],
    // (Vienna's roofs are old tiles, browner than bricks, on the houses as in the ground's picture of them; the old town inside its ring no darker than the rest, and the ring a street, no band of gold)
    ['varying highp vec2 vPic; uniform sampler2D uPic, uTown, uRoof;', 'varying highp vec2 vPic; vec3 vTile(vec3 c, vec3 L) { float y = dot(c, vec3(0.3, 0.6, 0.1)), r = length(L.xz * 15000.0 - vec2(-1600.0, 780.0)), o = smoothstep(820.0, 540.0, r); c = mix(c, y * vec3(1.22, 0.95, 0.83), min(0.52 + 0.24 * o, 0.74) * clamp(1.6 * (c.r / (y + 0.001) - 1.2), 0.0, 1.0)); return c * (1.0 + 0.35 * o) * (1.0 - 0.38 * smoothstep(0.17, 0.27, y) * smoothstep(540.0, 700.0, r) * smoothstep(1300.0, 1050.0, r)); } uniform sampler2D uPic, uTown, uRoof;'],
    ['s.alb = mix(s.alb * b, c.rgb, vWorn.x);', 's.alb = vTile(mix(s.alb * b, c.rgb, vWorn.x), L);'],
    ['s.sun = clamp(vKind.z, 0.0, 1.0); s.alb *= b;', 's.sun = clamp(vKind.z, 0.0, 1.0); s.alb = vTile(s.alb * b, L);'],
    ['varying highp vec4 vWater, vGl, vN2, vMix, vRag; uniform sampler2D uPic, uTile;', 'varying highp vec4 vWater, vGl, vN2, vMix, vRag; vec3 vTile(vec3 c, vec3 L) { float y = dot(c, vec3(0.3, 0.6, 0.1)), r = length(L.xz * 15000.0 - vec2(-1600.0, 780.0)), o = smoothstep(820.0, 540.0, r); c = mix(c, y * vec3(1.22, 0.95, 0.83), min(0.52 + 0.24 * o, 0.74) * clamp(1.6 * (c.r / (y + 0.001) - 1.2), 0.0, 1.0)); return c * (1.0 + 0.35 * o) * (1.0 - 0.38 * smoothstep(0.17, 0.27, y) * smoothstep(540.0, 700.0, r) * smoothstep(1300.0, 1050.0, r)); } uniform sampler2D uPic, uTile;'],
    // (from three kilometres up its roofs would be a glitter of single points: the picture's smaller copies; and Saint Stephen's, by which one knows the town, half as large again from up there)
    ['vRag.zw -= 0.5; vGl =', 'vBake.z += 0.75 * smoothstep(3.2, 3.6, uZ); vRag.zw -= 0.5; vGl ='],
    // (plaster is light: the walls that face the evening are the brightest thing in a town, and they went dark with the distance)
    ['- 0.24 * smoothstep(0.5, 1.4, w)) * (1.0 - 0.6 * smoothstep(1.2, 3.2, w));', '- 0.10 * smoothstep(0.5, 1.4, w)) * (1.0 - 0.22 * smoothstep(1.2, 3.2, w)) * mix(vec3(1.0), vec3(1.16, 1.12, 1.02), smoothstep(0.5, 1.6, w)) * mix(1.0, mix(0.40, 1.0, smoothstep(0.0, 18.0, low)), smoothstep(0.4, 1.2, w));'],   // (and a street between them is a soft dark, its light only comes in from above)
    ['if (strip) vBake.w = 1.4 * smoothstep(0.9, 2.9, w);', 'if (strip) { vBake.w = 1.0 * smoothstep(0.9, 3.0, w); float y = dot(vCol.rgb, vec3(0.3, 0.6, 0.1)); vCol.rgb = mix(vCol.rgb, y * vec3(1.08, 0.99, 0.90), 0.66); }'],   // (one brown for all: town-paint.mjs, cast)
    ["{value:FORMS.tex('roofs')}", "{value:FORMS.tex('town.roofs')}"], ["['crowns','roofs']", "['crowns','town.roofs']"], ["FORMS.tex('roofs').anisotropy", "FORMS.tex('town.roofs').anisotropy"],
    ['strip ? vec3(1.20, 1.25, 1.12) :', 'strip ? vec3(1.36, 1.44, 1.36) :'],
    ['float low = p.y * 15000.0, w = cityLift(p),', 'vec2 own = p.xz; { vec2 c = vec2(-1601.0, 780.0) / 15000.0, d = p.xz - c; if (dot(d, d) < 4.6e-5) { float s = 1.0 + 0.55 * smoothstep(2.9, 3.4, uZ); p.xz = c + d * s; p.y *= s; } } float low = p.y * 15000.0, w = cityLift(p),'],
    ['vPic = p.xz * uWin.x + uWin.yz;', 'vPic = own * uWin.x + uWin.yz;'],
    // (the far town goes into the same air as the land round it, or it is a brown island in a blue country)
    ['vHaze = lOver * r; so = 1.0 - r;', 'vHaze = lOver * r; so = 1.0 - r; { float f = r * (1.0 - exp(-max(length((uEyeC - uDraw[3].xyz) * B / dot(B[0], B[0]) - p) * length(B[0]) * exp2(3.3219281 * uZ) * 0.5 * (1.0 - exp(-exp2(3.3219281 * uZ - 12.5508))) / exp2(3.3219281 * uZ - 12.5508) - 13500.0, 0.0) / 30000.0)) * smoothstep(4.9, 4.2, uZ); vAir *= 1.0 - f; o *= 1.0 - f; vHaze = vHaze * (1.0 - f) + uAir * mix(vec3(0.54, 0.69, 1.02), vec3(0.70, 0.72, 0.76), smoothstep(0.74, 0.99, f)) * f; }'],
    ['c.rgb *= vMix.x * t + vMix.y * h.b + vMix.z;', 'c.rgb = vTile(c.rgb, L) * (vMix.x * t + vMix.y * h.b + vMix.z);'],
    // (the city's woods: greener, tree by tree lighter and darker, with lawns between the trees)
    ['k > 4.5 ? vec3(3.3, 2.6, 2.8) : vec3(', 'k > 4.5 ? vec3(2.55, 2.55, 2.45) : vec3('],
    ['bool strip = k < 1.5 && vKind.y > 0.5;', 'bool strip = k < 1.5 && vKind.y > 0.5; if (k > 4.5 && aKind.z * D3_KINDK < 0.5) p = vec3(0.0, -0.01, 0.0);'],   // (its woods as one cloth over the crowns are not drawn: the painted ones and the standing trees are the wood. A block's garden and its trees are faces with corners, aKind.z, and stay)
    // (a copper beech is a dark thing, plum and brown: not red)
    ['all=FORMS.crowd(name),FOUR', 'all=yield*viennaCopper(FORMS.crowd(name),name),FOUR'],
    // (the clock's rates each as it is first asked for: all 158 of them were 8 ms in the middle of the program)
    ['if(!WZ[0])for(let i=0;i<158;i++){const z=Math.max(-8.4,7.3-i*.1);WZ[i]=Math.min(.035,Math.max(.008,MELT_S*diveRate(diveTAt(z))));}', 'const w_=i=>WZ[i]||(WZ[i]=Math.min(.035,Math.max(.008,MELT_S*diveRate(diveTAt(Math.max(-8.4,7.3-i*.1))))));'],
    ['i=Math.floor(x);return WZ[i]+(WZ[i+1]-WZ[i])*(x-i);', 'i=Math.floor(x);return w_(i)+(w_(i+1)-w_(i))*(x-i);'],
    ['uLawn:{value:FORMS.tex(name)}', "uLawn:{value:FORMS.tex(name)},uHall:{value:FORMS.tex('park.hall')},uWest:{value:FORMS.tex('park.west')},uPark:{value:FORMS.tex('park.real')},uReal:parkReal,uWst:name==='P0'||turf?{get value(){const Z=D3.u.uZ.value,s=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));return s((3.24-Z)/.22)*s((Z-1.45)/.4);}}:{value:0},uAway:{get value(){const t=Math.min(1,Math.max(0,(D3.u.uZ.value-2.7)/.7));return t*t*(3-2*t);}}"],
    ['HAND=1.8,OUT=PARK_OUT', 'HAND=-9,OUT=PARK_OUT'],
    // (the real park's picture over the painted ground: x how much of it, all of it from high up, less among the trees, none on foot; y how much of the painted evening's shade it takes away)
    ['const parkTrim={', 'const parkReal={v:new THREE.Vector2(),get value(){const Z=D3.u.uZ.value,s=(a,b)=>{const t=Math.min(1,Math.max(0,(Z-a)/(b-a)));return t*t*(3-2*t);};return this.v.set(s(1.3,2.2)*(.78+.16*s(2.6,3.3)),.10+.30*s(2.6,3.3));}};const parkTrim={'],
    // (the light all four levels share is made once: the globe made it anew, so a level that stood before it kept a light that nobody set, and was black)
    ['EARTH.forget();EARTH.shared();yield;', 'EARTH.shared();yield;'],
    // (its picture may be here before that light is made: the park, asked for its colours in between, broke off)
    ['light,level,mesh,shared,over,some,at,TILE,forget()', 'light,level,mesh,shared,over,some,at,TILE,get up(){return !!U;},forget()'],
    ["w&&FORMS.has('tex','earth.day')?w*EARTH", "w&&EARTH.up&&FORMS.has('tex','earth.day')?w*EARTH"], ["(FORMS.has('tex','earth.day')?100:0)", "(EARTH.up&&FORMS.has('tex','earth.day')?100:0)"], ["if(!w||!FORMS.has('tex','earth.day'))return c;", "if(!w||!EARTH.up||!FORMS.has('tex','earth.day'))return c;"],
    // (one evening sky from the hall up to forty kilometres over it: its warm low light and its long clouds, which the giver has only over the park; the clouds are a picture of ours, sets/vienna.js)
    ['[4.6,.20,.110,.040,0],[3.8,.377,.205,.067,0],[3.3,.46,.250,.080,.6],[2.7,.50,.275,.095,1]', '[4.6,.30,.165,.056,0],[4.15,.40,.219,.073,.6],[3.7,.47,.256,.083,1],[2.7,.50,.275,.095,1]'],
    ["()=>{const t=FORMS.tex('park.sky');t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;if(D3.u.uClouds)D3.u.uClouds.value=t;},", '()=>{},'],
    // (the trees next to the seat, all the way down, in the round and not as pictures: they stand round their own pictures, src/models/grove.mjs)
    ["function*(){for(const[n,of]of[['cards','card'],", "function*(){for(const k of['a','b','c','s','o']){if(!FORMS.has('crowd','grove.at.'+k))continue;const geo=yield*parkCopies('grove.at.'+k,'grove.'+k,0),mat=parkGreen(geo,null,null);add({name:'near '+k,geo,mat,crowd:true,order:-1,to:1,share:.03,over:1.6});yield;}},function*(){for(const[n,of]of[['cards','card'],"],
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
  const glue = slim(read('vienna.js')); t = t.replace(/\bHOST\.pkgUrl\b/g, 'HOST.pkgUrl').replace(/(?<![.\w])pkgUrl\b/g, 'fileUrl');
  return `// The light follows methods of Cloud Forest by Robin Witzner (MIT), written anew: LICENSE-cloud-forest.txt in packages/dive3\n${slim(read('outside.js'))}const VIENNA_FILL = ${JSON.stringify(FILL.map(f => f[3]))};
${MINE('meadow|town|grove|weather|clear|clouds|around|outside_sh')}'dive3', f);\n` + pick(t, new Set([...pick.names(glue), 'SETS'])).text + '\n' + glue;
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
