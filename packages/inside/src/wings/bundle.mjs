// The two outer wings put together, each giver's program in a scope of its own (src/SPEC.md, section 5): for the driver page (outside.html) and the
// pictures (shoot.mjs) until the build writes them; the texts it changes in a giver (EDITS) are the ones the build must change too.
//   node packages/inside/src/wings/bundle.mjs [<folder>]     -> <folder>/outside-wings.js (packages/inside/src/shots, git-ignored)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..', '..'), read = f => fs.readFileSync(path.join(here, f), 'utf8').replace(/^if \(typeof module !== 'undefined'\).*\n?/m, '');
// what is changed in a giver's program as it is pasted: [its text, the text instead, why]. A text that is not there exactly once stops the build
export const EDITS = {
  vienna: [
    // (dive3's page has a dusk of its own over the plain, for a sun on the horizon; ours is one evening on every device: the headset's)
    ['const onPage=()=>D3.u.uSeat.value.length()<3.7;', 'const onPage=()=>false;'],
    // (one evening: its sun stands still)
    ['const rows=D3_MOOD.map(m=>{', 'const rows=viennaMood(D3_MOOD).map(m=>{'],
    // (no ember in the light round the town: that sun stands too high for it)
    ['EMBER=[[6.2,0],[5.75,.35],[4.9,.35],[3.6,.40],[2.6,0]]', 'EMBER=[[6.2,0],[2.6,0]]'],
    // (no pool of light round the town with the rest in shade: the evening lies on all of the land alike)
    ['SHADY=[[6.36,1],[5.9,.66]],SHADE=[.76,.90,1.03]', 'SHADY=[[6.36,1],[5.9,.999]],SHADE=[1,1,1]'],
    // (the land within 300 km is a picture of its own, a yellower green than the one round it: brought to the same green, but for the town, whose streets are painted to go with it)
    ['vOver = vec4(lOver, 1.0); vSun = lSun; vAmb = lAmb;', 'vOver = vec4(lOver, 1.0); { float r = uReach.x * dot(p.xz, p.xz) * m2; vec3 c = mix(vec3(1.0), vec3(1.045, 0.975, 1.19), smoothstep(0.000006, 0.000025, r) * (1.0 - smoothstep(0.0051, 0.0144, r))); vSun = lSun * c; vAmb = lAmb * c; }'],
    // (from high up the land is clear: a thinner veil of air over it, and the bright line of air round it stays)
    ['VEIL=[[7.3,1],[4.4,1],', 'VEIL=[[7.3,.5],[6.1,.5],[5.4,.75],[4.6,1],[4.4,1],'],
    ['RIM=[[7.3,1.1],[6.4,.8],[5.4,.28],', 'RIM=[[7.3,1.5],[6.2,1.5],[5.4,.75],'],
    // (the meadow the hall stands on: a picture of ours over all three of the park's grounds, src/models/meadow.mjs; it is as fine as the lawn round the blanket was, so that level is not needed)
    ['uniform sampler2D uLawn, uTurf, uTuft;', 'uniform sampler2D uLawn, uTurf, uTuft, uHall;'],
    ['vec4 c = texture2D(uLawn, L.xz * uSpan.xy + uSpan.zw);', 'vec4 c = texture2D(uLawn, L.xz * uSpan.xy + uSpan.zw); { vec2 m = L.xz - vec2(62.0, -90.0) * clamp(dot(L.xz, vec2(0.00519, -0.00754)), 0.0, 1.0); c = mix(c, texture2D(uHall, clamp((L.xz + vec2(78.0, 134.0)) / 212.0, 0.0, 1.0)), smoothstep(5000.0, 3300.0, dot(m, m))); }'],
    // (the clover's own leaves only once one is so near that they are more than a pixel)
    ['w = clamp(50.0 * (0.46 * c.g - c.r)', 'w = t * clamp(50.0 * (0.46 * c.g - c.r)'],
    // (a copper beech is a dark thing, plum and brown: not red)
    ['all=FORMS.crowd(name),FOUR', 'all=viennaCopper(FORMS.crowd(name)),FOUR'],
    ['uLawn:{value:FORMS.tex(name)}', "uLawn:{value:FORMS.tex(name)},uHall:{value:FORMS.tex('park.hall')}"],
    ['HAND=1.8,OUT=PARK_OUT', 'HAND=-9,OUT=PARK_OUT'],
    // (and what stood where the house is, and twenty metres round it: trees, people, their blankets)
    ['const r=some?Math.hypot(all.pos[4*i],all.pos[4*i+2]):0;if(', 'const r=some?Math.hypot(all.pos[4*i],all.pos[4*i+2]):0;if(OUTSIDE.clear(all.pos[4*i],all.pos[4*i+2])>=OUTSIDE.CLEAR&&('],
    ['r<some[1]))I.push(i);}', 'r<some[1])))I.push(i);}'],
    ["const all=FORMS.geo('park.people'),", "const all=viennaClear(FORMS.geo('park.people'),3*FORMS.anchor('park.whole')),"],
    ["whole=3*FORMS.anchor('park.whole'),", 'whole=all.userData.whole,'],
    ["const g=FORMS.geo('park.specks');", "const g=viennaClear(FORMS.geo('park.specks'));"],
  ],
  globe: [
    ['W.xr = !!(r.xr && r.xr.isPresenting);', 'W.xr = WING.xr;'],
    ['opens(cam);', ''],
    // (the mountains sink on the way down)
    ['attribute float aH; varying vec3 vP, vV; varying float vH;', 'attribute float aH; uniform float uRelief; varying vec3 vP, vV; varying float vH;'],
    ['vec3 p = position; float h = aH;', 'vec3 p = position; float h = aH * uRelief;'],
    ["uTime: { value: 0 }, uA: set.uA,", "uTime: { value: 0 }, uRelief: WING.uRelief, uGain: WING.uGain, uVeil: WING.uVeil, uOpen1: WING.uOpen1, uOpen2: WING.uOpen2, uA: set.uA,"],
    // (its light eases to the other Earth's before that one takes over)
    ['vec3 finish(vec3 c) { c *= 0.82; c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(0.4545)); }',
      'uniform vec3 uGain, uVeil;\nvec3 film(vec3 c) { c *= 0.82; c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(0.4545)); }\nvec3 finish(vec3 c) { return film(c * (1.0 + uGain / (1.0 + 6.0 * c)) + uVeil); }'],
    // (the red of the day's edge in the air goes with it: the other Earth has none so far round)
    ['gl_FragColor = vec4(finish(dimmed(L * 1.15)), al) * uA;', 'gl_FragColor = vec4(film(dimmed(L * 1.15) * (vec3(1.0) - uGain * vec3(0.55, 0.45, 0.0) * (1.0 - smoothstep(-0.12, 0.30, mu)))), al) * uA;'],
    // (and its clouds open where that one's are open, over the Alps, the Danube and Italy: the same two ellipses, earth-bake.mjs CLEAR)
    ['uniform vec2 uCl, uThin; uniform vec4 uClear; uniform float uClearR;', 'uniform vec2 uCl, uThin; uniform vec4 uClear; uniform float uClearR; uniform mat3 uOpen1, uOpen2;'],
    ['vec3 d = q - uClear.xyz; float w = dot(d, d) * uClearR;', 'vec3 d = uOpen1 * q, e = uOpen2 * q; float w = sqrt(min(d.z > 0.0 ? dot(d.xy, d.xy) : 9.0, e.z > 0.0 ? dot(e.xy, e.xy) : 9.0));'],
    ['w *= 1.0 + 0.45 * sin(dot(q, vec3(19.0, 31.0, -13.0)) + 2.2 * sin(dot(q, vec3(-27.0, 11.0, 37.0))));', 'w *= 1.0;'],
    ['return uClear.w * (1.0 - smoothstep(0.10, 1.70, w));', 'return uClear.w * (1.0 - smoothstep(0.95, 2.0, w));'],
  ],
};
const edit = (t, list) => list.reduce((s, [a, b]) => { const n = s.split(a).length - 1; if (n !== 1) { console.log(`a giver no longer has this line once (${n} times): ${a}`); process.exit(1); } return s.replace(a, () => b); }, t);
export function bundle(out = path.join(here, '..', 'shots')) {
  fs.mkdirSync(out, { recursive: true });
  const run = (k, ...a) => execFileSync(process.execPath, [path.join(root, 'packages', k, 'src', 'build.mjs'), ...a], { stdio: ['ignore', 'ignore', 'inherit'] }), D = path.join(out, 'giver-dive3.js'), A = path.join(out, 'giver-airports3d.js');
  run('dive3', '--harness', '--out', D); run('airports3d', '--sets', A);
  const dive = edit(fs.readFileSync(D, 'utf8'), EDITS.vienna), air = edit(fs.readFileSync(A, 'utf8'), EDITS.globe).replace(/^[\s\S]*?HOST\.register\('airports3d', function \(HOST\) \{\n'use strict';\n/, '').replace(/\/\/ what the harness asks of the program[\s\S]*$/, '');
  const text = `// written by packages/inside/src/wings/bundle.mjs: the outer wings, each giver in its own scope; never committed\n${read('outside.js')}
const WINGS = {};
WINGS.vienna = function (THREE, HOST, GL, XR, giverUrl) {
'use strict';
const pkgUrl = f => (/(^|\\/)data\\/meadow\\.bin$/.test(f) ? HOST.pkgUrl('inside', f) : giverUrl(f));
${dive}
${read('vienna.js')}
return VIENNA;
};
WINGS.globe = function (THREE, HOST) {
'use strict';
const WING = { xr: false, uRelief: { value: 1 }, uGain: { value: new THREE.Vector3() }, uVeil: { value: new THREE.Vector3() }, uOpen1: { value: new THREE.Matrix3() }, uOpen2: { value: new THREE.Matrix3() } };
${air}
${read('globe.js')}
return LIVING;
};
`;
  const f = path.join(out, 'outside-wings.js'); fs.writeFileSync(f, text); return f;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const f = bundle(process.argv[2] ? path.resolve(process.argv[2]) : undefined); console.log(`wrote ${f} (${(fs.statSync(f).size / 1024).toFixed(0)} KB)`); }
