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
import { parts as partsMap } from './parts.mjs';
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
// late.mjs's split of a parts file and its kit are copies of what parts.mjs and the builds do: proved the same here, for
// every area and every build that pastes the kit, so neither can drift from them unnoticed (the v276 review). The list of
// what differs, empty when they agree
export function drift() {
  const bad = [], { parts } = packed();
  for (const [area, P] of Object.entries(parts)) {
    const M = partsMap(area), names = Object.keys(P);
    if (names.length !== M.size || names.some(n => M.get(n) !== P[n])) bad.push(`tools/engine/${area}.js: late.mjs's partsOf differs from parts.mjs`);
  }
  // (kitText's two replaces, as its source has them, are in every build that reads kit.js)
  const calls = kitText.toString().split('.replace(').slice(1).map(c => '.replace(' + c.split('\n')[0].replace(/[;\s]*$/, ''));
  // (every build that reads the kit, however it names the path: 'kit.js', '../engine/kit.js', path.join(..., 'kit.js');
  // a story's, the template's and each tools/<dir>/build.mjs (the studio; the design room's until it was deleted, 7
  // December 2026). Until v283 only a quoted
  // 'kit.js' was seen, so lbi's '../engine/kit.js' under a head comment of its own went unnoticed.)
  const builds = fs.readdirSync(path.join(root, 'packages')).map(k => path.join(root, 'packages', k, 'src', 'build.mjs'))
    .concat(path.join(root, 'tools', 'packages', 'template', 'build.mjs'))
    .concat(fs.readdirSync(path.join(root, 'tools')).map(d => path.join(root, 'tools', d, 'build.mjs'))).filter(f => fs.existsSync(f));
  const code = t => t.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');   // (comment lines out: a build that only names the kit in words)
  for (const f of builds) {
    const t = fs.readFileSync(f, 'utf8');
    if (/kit\.js['"`]/.test(code(t)) && calls.some(c => !t.includes(c))) bad.push(path.relative(root, f) + ' pastes the kit otherwise than late.mjs\'s kitText');
  }
  return bad;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const bad = drift();
  if (bad.length) { for (const b of bad) console.log(b); process.exit(1); }
  const file = path.join(root, 'engine.js'), out = engineText();
  const had = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (process.argv.includes('--check')) {
    console.log(had === out ? 'engine.js is current' : 'engine.js is out of date: run node tools/engine/pack.mjs');
    process.exit(had === out ? 0 : 1);
  }
  if (had !== out) { fs.writeFileSync(file, out); console.log(`wrote engine.js (${Math.round(out.length / 1024)} KB)`); } else console.log('engine.js is current');
}
