// Rebuilds every built story whose build uses the shared engine parts (tools/engine/parts.mjs), after a part changed.
// usage (from the repository root): node tools/engine/all.mjs          -> runs each tools/<key>/build.mjs
//                                   node tools/engine/all.mjs --check  -> exits 1 if any built story is out of date
// (Not named build.mjs: the relay's --build takes every tools/<dir>/build.mjs for a story's.)
// Then every package with a packages/<key>/src/build.mjs that uses the parts (it finds them as path.join(root, 'tools',
// 'engine', 'parts.mjs')): those packages/order.json names first, in its order (tools/stories.mjs), then the rest
// (crowds, cellstress, hello, zoom, dive ...) by name. Last, the miniatures (tools/lowpoly/build.mjs: lowpoly.js and
// every package's minis.js).
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { stories } from '../stories.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), tools = path.join(here, '..'), root = path.join(tools, '..');
const check = process.argv.includes('--check');
const uses = f => { const t = fs.readFileSync(f, 'utf8'); return t.includes("'../engine/parts.mjs'") || t.includes("/tools/engine/parts.mjs'") || t.includes("'tools', 'engine', 'parts.mjs'"); };
// (a build whose file is parked is not run: the design room's, since v217, as relay/server.mjs's PARKED; tools/design/README.md)
const PARKED = new Set(['stories/design.js']), S = stories(root), parked = k => PARKED.has(`stories/${k}.js`);
const builds = fs.readdirSync(tools).sort().filter(k => !parked(k)).map(k => path.join(tools, k, 'build.mjs'))
  .concat(S.list.filter(s => s.pkg && s.build).map(s => path.join(root, s.build)))
  .concat(fs.readdirSync(path.join(root, 'packages')).sort().map(k => path.join(root, 'packages', k, 'src', 'build.mjs')))
  .filter((f, i, a) => a.indexOf(f) === i && fs.existsSync(f) && uses(f));
// (and the miniatures: lowpoly.js and every package's minis.js, tools/lowpoly/build.mjs)
builds.push(path.join(tools, 'lowpoly', 'build.mjs'));
const keys = builds;
let bad = 0;
for (const f of builds) {
  try { execFileSync(process.execPath, [f, ...(check ? ['--check'] : [])], { cwd: root, stdio: 'inherit' }); }
  catch (e) { bad++; }
}
console.log(`${keys.length} stories ${check ? 'checked' : 'built'}${bad ? `, ${bad} ${check ? 'out of date' : 'failed'}` : ''}`);
process.exit(bad ? 1 : 0);
