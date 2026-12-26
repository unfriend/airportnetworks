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
  ],
  globe: [
    ['W.xr = !!(r.xr && r.xr.isPresenting);', 'W.xr = WING.xr;'],
    ['opens(cam);', 'if (!WING.opens) opens(cam);'],
    // (the mountains sink on the way down)
    ['attribute float aH; varying vec3 vP, vV; varying float vH;', 'attribute float aH; uniform float uRelief; varying vec3 vP, vV; varying float vH;'],
    ['vec3 p = position; float h = aH;', 'vec3 p = position; float h = aH * uRelief;'],
    ["uTime: { value: 0 }, uA: set.uA,", "uTime: { value: 0 }, uRelief: WING.uRelief, uA: set.uA,"],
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
WINGS.vienna = function (THREE, HOST, GL, XR, pkgUrl) {
'use strict';
${dive}
${read('vienna.js')}
return VIENNA;
};
WINGS.globe = function (THREE, HOST) {
'use strict';
const WING = { xr: false, opens: null, uRelief: { value: 1 }, get relief() { return this.uRelief.value; }, set relief(v) { this.uRelief.value = v; } };
${air}
${read('globe.js')}
return LIVING;
};
`;
  const f = path.join(out, 'outside-wings.js'); fs.writeFileSync(f, text); return f;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const f = bundle(process.argv[2] ? path.resolve(process.argv[2]) : undefined); console.log(`wrote ${f} (${(fs.statSync(f).size / 1024).toFixed(0)} KB)`); }
