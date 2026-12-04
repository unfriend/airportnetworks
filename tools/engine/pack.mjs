// Writes engine.js, the engine in the shell (v276, docs/agents/shell.md, "Stories put together when they open"): every part
// of every tools/engine/e*.js (all variants, name~2 ...) and the kit as the builds paste it, with assemble() from late.mjs
// here, its source taken as it is (Function.prototype.toString), so the shell and Node put a story together with the same
// text. engine.js sets HOST.engine = { api, parts, kit, assemble } and nothing else: no listener, no timer.
// usage (from anywhere): node tools/engine/pack.mjs          -> writes engine.js at the app's root
//                        node tools/engine/pack.mjs --check  -> exits 1 if engine.js is out of date
// (Not named build.mjs: the relay's --build takes every tools/<dir>/build.mjs for a story's.) engine.js is a shell file
// loaded on demand (HOST.mods, 'engine'): a change to it, so to any tools/engine/e*.js or kit.js, is a release (a VERSION
// bump in sw.js, then node tools/release.mjs, which stamps its fingerprint into index.html).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { assemble, kitText, partsOf } from './late.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..');
// the engine's api: a story's story.json engine (a whole number) asks for at least this; raise it when a story could need
// what an older engine.js lacks (a new parts file, a new marker)
export const API = 1;
// the parts and the kit from the sources: { parts: { <area>: { <name>: <text> } }, kit }
export function packed() {
  const parts = {};
  for (const f of fs.readdirSync(here).filter(f => /^e\d.*\.js$/.test(f)).sort()) parts[f.slice(0, -3)] = partsOf(fs.readFileSync(path.join(here, f), 'utf8'), f.slice(0, -3));
  return { parts, kit: kitText(fs.readFileSync(path.join(here, 'kit.js'), 'utf8')) };
}
export function engineText() {
  const { parts, kit } = packed();
  return `// Built by tools/engine/pack.mjs from tools/engine/ (the parts files e*.js, kit.js, late.mjs): do not edit by hand.
// The engine in the shell (v276): the shared parts the built stories use and the kit, and assemble(), which puts a story
// whose story.json says engine together from its main.js (its own code with //#from and //#use lines) when it opens
// (HOST.load; docs/agents/shell.md, "Stories put together when they open"). Nothing runs at load but setting HOST.engine.
(function () {
'use strict';
${assemble.toString()}
HOST.engine = { api: ${API}, parts: ${JSON.stringify(parts)}, kit: ${JSON.stringify(kit)}, assemble };
})();
`;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const file = path.join(root, 'engine.js'), out = engineText();
  const had = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (process.argv.includes('--check')) {
    console.log(had === out ? 'engine.js is current' : 'engine.js is out of date: run node tools/engine/pack.mjs');
    process.exit(had === out ? 0 : 1);
  }
  if (had !== out) { fs.writeFileSync(file, out); console.log(`wrote engine.js (${Math.round(out.length / 1024)} KB)`); } else console.log('engine.js is current');
}
