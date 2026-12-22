// dive's own sets, run in node as they stand (packages/dive/src/sets: today's "All the way in", frozen), so that the
// shared places of dive3 are taken from its running code and never copied by hand. layout.mjs and test-places.mjs use it.
// run('expression') gives a value; J('expression') a plain copy of it.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { loadThree, threeRev } from '../../../../tools/lib/three.mjs';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
export function dive() {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '');
  const ctx = vm.createContext({ console, Math, atob, btoa, performance: { now: () => Date.now() }, setTimeout, clearTimeout });
  loadThree(ctx, threeRev(), ROOT);
  const sets = ['facts', 'dive', 'scale', 'geodata', 'globe', 'region', 'city', 'park', 'picnic', 'body', 'liver', 'lobule', 'cell', 'nucleus'].map(f => read(`packages/dive/src/sets/${f}.js`)).join('\n');
  vm.runInContext(`${read('tools/engine/kit.js').replace("if (typeof module !== 'undefined') module.exports = { makeKit };", '')}
const SETS = {}; const dOnce = f => { let v; return () => v || (v = f()); };
const DUSE_ZOOM_NUCLEUS = dOnce(function () { const SETS = {}; ${read('packages/zoom/src/sets/nucleus.js')}\nreturn { ZN_MB, ZN_RADIAL, ZN_NOR, ZN_DIM, ZN_NAME }; });
${sets}
globalThis.K0 = makeKit(THREE);`, ctx);
  const run = s => vm.runInContext(s, ctx);
  return { run, J: s => JSON.parse(run('JSON.stringify(' + s + ')')) };
}
