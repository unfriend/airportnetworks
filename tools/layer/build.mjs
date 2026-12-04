// Builds layer.js, the headset layer (HOST.layer; an experiment since v275: docs/agents/shell.md, "The layer (experiment)"):
// the example story's headset parts (tools/engine/e5_xr.js, named in e5.js here) and the few helpers they read, in one
// function a story start calls (HOST.layer.xr()), with the border of border.mjs here generated round them (make.mjs).
// usage (from anywhere): node tools/layer/build.mjs          -> writes layer.js at the app's root
//                        node tools/layer/build.mjs --check  -> exits 1 if layer.js is out of date or breaks a rule
//                        node tools/layer/build.mjs --use    -> which stories take each border item (from the sources)
// (Named build.mjs on purpose: the relay's --watch --build runs every tools/<dir>/build.mjs as a source's build, and
// tools/engine/all.mjs runs it after home.js.) layer.js is a shell file loaded on demand (HOST.mods, 'layer'): a change to
// it is a release (a VERSION bump in sw.js, then node tools/release.mjs, which stamps its fingerprint into index.html).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { layerText, layerNames, layerParts, border } from './make.mjs';
import { parts } from '../engine/parts.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..');
const args = process.argv.slice(2), check = args.includes('--check');
const file = path.join(root, 'layer.js');

if (args.includes('--use')) {
  // static, from the sources: each story's e5_xr.js (its //#use lines and its own declarations) against the border
  const P = parts('e5_xr'), pk = path.join(root, 'packages'), S = [];
  const decl = t => [...t.matchAll(/^(?:async\s+)?(?:function\s*\*?\s*|class\s+|(?:const|let|var)\s+)([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
  for (const k of fs.readdirSync(pk).sort()) {
    const f = path.join(pk, k, 'src', 'engine', 'e5_xr.js');
    if (!fs.existsSync(f)) continue;
    const t = fs.readFileSync(f, 'utf8'), used = [...t.matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/));
    const b = path.join(pk, k, 'src', 'build.mjs'), lay = fs.existsSync(b) && /\blayered\(/.test(fs.readFileSync(b, 'utf8'));
    const own = decl(t.replace(/^\/\/#use .+$/gm, ''));
    const text = used.filter(n => P.has(n)).map(n => P.get(n)).join('\n');
    S.push({ k, used, own, text, lay });
  }
  const names = layerNames(), word = n => new RegExp('(^|[^\\w$.])' + n.replace(/\$/g, '\\$') + '(?![\\w$])');
  const row = (n, it, extra) => console.log(`  ${n.padEnd(15)} ${it.mark.padEnd(4)} ${it.group.padEnd(9)}${it.temp ? ' temp' : ''} ${extra}`);
  console.log(`The border, api ${border.api} (oldest ${border.oldest}). Stories reading the sources: ${S.length}; using the layer: ${S.filter(s => s.lay).map(s => s.k).join(' ') || 'none'}`);
  console.log(`IN (${Object.keys(border.in).length}), and the optional names: which stories take a part whose text names it`);
  for (const [n, it] of [...Object.entries(border.in), ...Object.entries(border.optional)]) {
    const w = Object.keys(border.writes).find(k => border.writes[k].as === n);   // (fresh: the parts name the write it stands for)
    const who = S.filter(s => word(w || n).test(s.text)).map(s => s.k + (s.lay ? '*' : ''));
    row(n, it, `${who.length}: ${who.join(' ')}`);
  }
  console.log('OUT: the stories that take the part (base or a variant ~N), and those that replace it (leave it out and declare the name)');
  const outNames = [...Object.keys(border.out).filter(n => names.includes(n)), ...names.filter(n => !border.out[n])];
  for (const n of outNames) {
    const it = border.out[n] || border.out['*'];
    const take = S.filter(s => s.used.some(u => u === n || u.startsWith(n + '~')) || declaredBy(s, n, P)).map(s => s.k + (s.lay ? '*' : ''));
    const repl = S.filter(s => s.own.includes(n)).map(s => s.k);
    row(n, it, `takes ${take.length}${repl.length ? `, replaces ${repl.length}: ${repl.join(' ')}` : ''}`);
  }
  console.log('(* : the story takes it from the layer. The core is later chosen from the items every layer story takes unchanged and none replaces.)');
  process.exit(0);
}
// a name a story takes inside another part (XR is declared by the part XR, but _xd's part declares _xp and _xq too)
function declaredBy(s, n, P) {
  return s.used.some(u => P.has(u) && new RegExp('^(?:const|let|var|function\\s*\\*?|class)\\s+(?:[^\\n]*[,\\s])?' + n.replace(/\$/g, '\\$') + '\\b', 'm').test(P.get(u)) && u !== n);
}

const out = layerText();
// the rules a story's code is held to (tools/packages/check.mjs) that the layer must keep by itself, as check.mjs never reads it
const RULES = [['onBeforeRender', /onBeforeRender/], ['onAfterRender', /onAfterRender/], ['eval(', /\beval\(/], ['new Function', /new Function\b/],
  ['AudioContext', /AudioContext/], ['new THREE.WebGLRenderer', /new THREE\.WebGLRenderer/]];
const broken = RULES.filter(([, re]) => re.test(out)).map(([n]) => n);
// a hand-in no part reads any more (a stale border item): every IN and optional name must occur in the parts' text
const parted = layerParts().map(p => p.text).join('\n');
const stale = [...Object.keys(border.in), ...Object.keys(border.optional)].filter(n => !new RegExp('(^|[^\\w$.\'])' + n.replace(/\$/g, '\\$') + '(?![\\w$\'])').test(parted));
let had = '';
try { had = fs.readFileSync(file, 'utf8'); } catch (e) { /* none yet */ }
if (check) {
  let ok = true;
  if (had !== out) { console.log('layer.js is out of date: run node tools/layer/build.mjs'); ok = false; }
  if (broken.length) { console.log('layer.js breaks the story rules: ' + broken.join(', ')); ok = false; }
  if (stale.length) { console.log('border.mjs hands in what no part of the layer reads: ' + stale.join(' ')); ok = false; }
  if (ok) console.log('layer.js is current');
  process.exit(ok ? 0 : 1);
}
if (broken.length) { console.log('layer.js would break the story rules: ' + broken.join(', ')); process.exit(1); }
if (stale.length) console.log('warning: border.mjs hands in what no part of the layer reads: ' + stale.join(' '));
if (had !== out) { fs.writeFileSync(file, out); console.log(`wrote layer.js (${Math.round(out.length / 1024)} KB)`); } else console.log('layer.js is current');
