// Story packages' index (tools/packages/SPEC.md, "Discovery"; docs/agents/packages.md): writes packages/index.json from
// the folders in packages/, what the shell reads at start (index.html: HOST.packages) to list and load them; and the
// extras' index, extras/index.json, from the folders in extras/ (extras/README.md; the shell's HOST.extras), below.
// usage (from the repository root): node tools/packages/scan.mjs          -> writes both indexes when they changed
//                                   node tools/packages/scan.mjs --check  -> writes nothing; exits 1 when either is not
//                                                                            current or a folder is left out
//                                   --root <dir>: another copy of the app (a test's)
// A folder is left out, with a line saying why, when its story.json is missing or wrong, its key is taken (a key of
// stories/list.js) or reserved (a word the address uses: the list in SPEC.md), or it has no main.js. Each package's files
// are fingerprinted as tools/release.mjs does a story's (index.html's HOST.fingerprint of the text; a binary file's bytes
// as one character each), its fp is the fingerprint of that list; src/, README.md and dot-files are left out of it.
// The order (4 December 2026, packages/order.json before): each of the app's own stories names its place in its own
// story.json ("order", a whole number: 10, 20, 30 ...), so a story's branch touches only its folder and this index. The
// index's order is the packages that have one, by it (ties by key), an introduction ("intro": true) always last; the
// entries list those first, in that order, then the others by key; the shell sorts HOST.list by it. The entries leave
// "order" out (the index's order carries it). Each entry also gets bytes (the sum of its files' sizes: what taking it
// for offline use costs).
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { fingerprint } from '../lib/fingerprint.mjs';
import { MODULES } from '../app-files.mjs';

const args = process.argv.slice(2), check = args.includes('--check');
const ri = args.indexOf('--root');
const root = ri >= 0 ? path.resolve(args[ri + 1]) : path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const dir = path.join(root, 'packages'), out = path.join(dir, 'index.json'), API = 1;
// (text as the browser reads it, so main.js's fingerprint is the one HOST.load computes; the rest byte for byte)
const TEXT = /\.(js|mjs|json|md|txt|css|html|svg|csv|tsv|xml|gltf|obj|mtl|glsl|vert|frag|ya?ml)$/i;
const fileFp = f => { const b = fs.readFileSync(f); return fingerprint(TEXT.test(f) ? b.toString('utf8').replace(/^﻿/, '') : b.toString('latin1')); };

// the keys taken: the app's own stories and pages (stories/list.js); the words the address uses (SPEC.md's list)
const ctx = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'stories/list.js'), 'utf8'), ctx, { filename: 'stories/list.js' });
const taken = new Set([...(ctx.self.STORY_LIST || []), ...(ctx.self.STORY_EXTRA || [])].map(m => m && m.key));
const spec = fs.readFileSync(path.join(root, 'tools/packages/SPEC.md'), 'utf8');
const words = (/never a word the address already uses \(([^)]*)\)/.exec(spec) || [])[1];
if (!words) { console.log('tools/packages/SPEC.md has no list of the words the address uses'); process.exit(1); }
const reserved = new Set([...words.matchAll(/`([a-z0-9-]+)`/g)].map(m => m[1]));

const KEY = /^[a-z][a-z0-9-]{1,30}$/, COL = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const str = v => typeof v === 'string', opt = f => v => v === undefined || f(v);
const full = v => str(v) && v.trim().length > 0 && v.length <= 600;
// story.json's fields (SPEC.md, "story.json"): what each must be; any other is wrong
// minis: the file of its own miniatures (built from src/minis.js by tools/lowpoly/build.mjs; SPEC.md "Miniatures");
// icon: its stations' miniature in a shared room (<key>.<set>): one of its own, or another package's or the shell's
// (lowpoly.js); intro: an introduction, not one of the stories (the tutorial: skipped by the default start, Repeat all
// and the count); earlier: one of the experiments whose card is on the set Earlier experiments (v404)
const MINIFILE = /^[a-z0-9][a-z0-9_-]*\.js$/, MINI = /^[a-z][a-z0-9-]*\.[a-z0-9-]+$/;
const readText = f => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return ''; } };
// the file a miniature's name points to (its package's minis file, or lowpoly.js for the shell's): whether it registers it
function miniThere(v) {
  const k = v.split('.')[0];
  let sj2 = null;
  try { sj2 = JSON.parse(readText(path.join(dir, k, 'story.json')).replace(/^\uFEFF/, '')); } catch (e) { /* not a package */ }
  const f = sj2 && MINIFILE.test(sj2.minis || '') ? path.join(dir, k, sj2.minis) : path.join(root, 'lowpoly.js');
  return readText(f).includes(`LOWPOLY_MODELS[${JSON.stringify(v)}]`) || new RegExp(`(?:add|def)\\('${v.replace('.', '\\.')}'`).test(readText(f));
}
const mini = v => str(v) && MINI.test(v);
const FIELDS = {
  key: str, api: v => Number.isInteger(v) && v >= 1, version: opt(str), title: full, kick: full, col: v => str(v) && COL.test(v), desc: full,
  len: opt(str), page: opt(full), brand: opt(full), sub: opt(str), aria: opt(full), thing: opt(full), loading: opt(full),
  authors: opt(str), life: opt(v => typeof v === 'boolean'), list: opt(v => ['stories', 'experiments', 'hidden'].includes(v)), earlier: opt(v => v === true), needs: opt(v => Number.isInteger(v) && v >= 1),
  minis: opt(v => str(v) && MINIFILE.test(v)), icon: opt(mini), intro: opt(v => v === true), order: opt(v => Number.isInteger(v) && v >= 0),
  engine: opt(v => Number.isInteger(v) && v >= 1),   // (v276: put together by the shell when it opens, from the engine's parts: SPEC.md, "engine")
  aside: opt(v => v === true),   // (23 December 2026: its program compiled away from the frames: SPEC.md, "aside")
};
const NEED = ['key', 'api', 'title', 'kick', 'col', 'desc'];

// every file a package serves, path inside the folder (with /) -> fingerprint; src/ and README.md at its top and any
// dot-file or dot-folder left out, as are links; at most 4 folders deep (the relay serves no deeper)
function files(base) {
  const all = {}, deep = [];
  (function walk(rel) {
    for (const e of fs.readdirSync(path.join(base, rel), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const r = rel ? rel + '/' + e.name : e.name;
      if (e.name.startsWith('.') || r === 'src' || r === 'README.md' || e.isSymbolicLink()) continue;
      if (e.isDirectory()) walk(r);
      else if (e.isFile()) { if (r.split('/').length > 5) deep.push(r); else all[r] = fileFp(path.join(base, r)); }
    }
  })('');
  return { all, deep };
}

const left = [], entries = [];
const dirs = fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory() && !e.name.startsWith('.')).map(e => e.name).sort() : [];
for (const name of dirs) {
  const base = path.join(dir, name), why = w => left.push(`left out packages/${name}/: ${w}`);
  if (!KEY.test(name)) { why('a key is a lower-case letter, then 1 to 30 lower-case letters, digits or -'); continue; }
  if (taken.has(name)) { why(`${name} is a key of stories/list.js`); continue; }
  if (reserved.has(name)) { why(`${name} is a word the address uses`); continue; }
  let sj;
  try { sj = JSON.parse(fs.readFileSync(path.join(base, 'story.json'), 'utf8').replace(/^﻿/, '')); } catch (e) { why(fs.existsSync(path.join(base, 'story.json')) ? 'its story.json is not JSON' : 'it has no story.json'); continue; }
  if (!sj || typeof sj !== 'object' || Array.isArray(sj)) { why('its story.json is not an object'); continue; }
  const miss = NEED.filter(k => sj[k] === undefined), bad = Object.keys(sj).filter(k => !FIELDS[k] || !FIELDS[k](sj[k]));
  if (miss.length) { why(`story.json lacks ${miss.join(', ')}`); continue; }
  if (bad.length) { why(`story.json: ${bad.map(k => (k === 'icon' ? 'icon is not a miniature\'s name (<key>.<set>; icon.png is its card\'s picture)' : FIELDS[k] ? `${k} is wrong` : `${k} is not a field`)).join('; ')}`); continue; }
  if (sj.minis !== undefined && !fs.existsSync(path.join(base, sj.minis))) { why(`story.json names minis ${sj.minis}, which is not there (node tools/lowpoly/build.mjs builds it from src/minis.js)`); continue; }
  if (sj.icon !== undefined && !miniThere(sj.icon)) { why(`story.json: icon ${sj.icon} is no miniature of ${sj.icon.split('.')[0] === name ? `its ${sj.minis || 'minis file (story.json names none)'}` : `${sj.icon.split('.')[0]}'s minis file or lowpoly.js`}`); continue; }
  if (sj.key !== name) { why(`story.json's key is ${JSON.stringify(sj.key)}, not the folder's name`); continue; }
  if (!fs.existsSync(path.join(base, 'main.js'))) { why('it has no main.js'); continue; }
  const f = files(base);
  for (const r of f.deep) console.log(`packages/${name}/${r} is not listed: at most 4 folders deep`);
  const fp = fingerprint(Object.entries(f.all).map(([p, v]) => p + ' ' + v).join('\n'));
  const bytes = Object.keys(f.all).reduce((n, r) => n + fs.statSync(path.join(base, r)).size, 0);
  const { order: place, ...rest } = sj;
  entries.push({ ...rest, fp, bytes, files: f.all, place });
}
// the order: the packages with an order in their story.json (a hidden one never), by it, then by key; an introduction
// last. One with an order and no needs gets a line (check.mjs fails it): the shell guards its own stories only by needs.
for (const e of entries) if (e.place !== undefined && e.needs === undefined) console.log(`packages/${e.key}/story.json has an order but no needs`);
const order = entries.filter(e => e.place !== undefined && e.list !== 'hidden').sort((a, b) => (!!a.intro - !!b.intro) || a.place - b.place || (a.key < b.key ? -1 : 1)).map(e => e.key);
for (const e of entries) delete e.place;
const rank = e => (order.includes(e.key) ? order.indexOf(e.key) : order.length);
entries.sort((a, b) => rank(a) - rank(b) || (a.key < b.key ? -1 : 1));
for (const l of left) console.log(l);
const text = JSON.stringify(order.length ? { api: API, order, packages: entries } : { api: API, packages: entries }, null, 2) + '\n';
const had = (() => { try { return fs.readFileSync(out, 'utf8'); } catch (e) { return null; } })();
const list = entries.map(e => e.key + (e.list === 'hidden' || e.list === 'experiments' ? ` (${e.list}${e.earlier ? ', earlier' : ''})` : '')).join(', ') || 'none';

// ---- the extras (extras/<key>/, extras/README.md: the contract; docs/agents/shell.md, "Extras"): things the shell offers
// beside the stories, a spaceship game first, each a folder of its own with extra.json, listed in extras/index.json by this
// same scan, fingerprinted as a package is, so a change inside an extra's folder needs no new shell VERSION. No extras/
// folder at all (an older tree, a test's copy): nothing written or checked. A folder is left out, with a line saying why,
// when its extra.json is missing or wrong, its key is reserved or differs from the folder's name, a file it names is not
// there. Several may claim one control (v405): the shell's slot sorts them out as it runs (HOST.extras). They are listed by
// their needs (none: 0), then by key: a shell from before v405 gives a control to the first listed that claims it only, a
// refused one counted too, so the extras such a shell knows come first. --check also names an entry whose folder is gone.
// A developer tool (dev: true, the developer tools as folders, plan row MR, row 10) names the HOST member its file sets
// (global) and may name the link it is handed (link); its needs is required, and at least DEV_SINCE, the first shell
// release that knows dev (a shell from before developer tools then lists it refused, instead of loading it as a game at a
// headset session; a lower needs would let such a shell load it), and it may not claim controls, a menu row, the room or
// load: 'xr'. Its global is left out when the shell sets that member itself (shellSets below) or an earlier extra (by
// key) names it.
const xdir = path.join(root, 'extras'), xout = path.join(xdir, 'index.json'), XAPI = 1, xleft = [], xentries = [];
// (DEV_SINCE: the release that brings developer tools into the extras' slot; if it is released under another number,
// set it to that one)
const DEV_SINCE = 377;
const SCRIPT = /^[a-z0-9][a-z0-9_-]*\.js$/, CONTROLS = ['stick2', 'a', 'b'], XRESERVED = new Set(['flight', 'index', 'shell', 'story', 'stories', 'none']);
const XFIELDS = {
  key: str, api: v => Number.isInteger(v) && v >= 1, title: v => full(v) && v.length <= 60, desc: full, entry: v => str(v) && SCRIPT.test(v),
  sounds: opt(v => str(v) && SCRIPT.test(v)), needs: opt(v => Number.isInteger(v) && v >= 1), load: opt(v => v === 'xr'),
  controls: opt(v => Array.isArray(v) && v.every(c => CONTROLS.includes(c)) && new Set(v).size === v.length),
  menu: opt(v => !!v && typeof v === 'object' && !Array.isArray(v) && full(v.label) && v.label.length <= 40 && opt(full)(v.note) && Object.keys(v).every(k => k === 'label' || k === 'note')),
  room: opt(v => v === true), version: opt(str), authors: opt(str),
  dev: opt(v => v === true), global: opt(v => str(v) && /^[A-Za-z_$][\w$]{0,40}$/.test(v)), link: opt(v => v === 'shell' || v === 'notes'),
};
// the HOST members the shell sets itself, which no developer tool's global may name: the modules of HOST.mods's table
// (tools/app-files.mjs's MODULES, and the globals they make), each HOST.<name> = in the page and shared.js and home.js, and
// the keys of the page's HOST object at its top level (a copy without those files: the modules alone)
const shellSets = (() => {
  const out = new Set(MODULES.flatMap(m => [m.key, m.makes].filter(Boolean)));
  for (const f of ['index.html', 'shared.js', 'home.js']) for (const x of readText(path.join(root, f)).matchAll(/\bHOST\.([A-Za-z_$][\w$]*)\s*=(?![=>])/g)) out.add(x[1]);
  const lit = /\nconst HOST = \{\n([^]*?)\n\};/.exec(readText(path.join(root, 'index.html')));
  if (lit) for (const x of lit[1].matchAll(/^ {2}(?:get |set |async )?([A-Za-z_$][\w$]*)\s*[:(]/gm)) out.add(x[1]);
  return out;
})();
// (key may be left out: the folder's name, so a copied folder is an extra as it is: tools/extras/template/)
const XNEED = ['api', 'title', 'desc', 'entry'];
// (an extra's tests and sources, test/ and src/, are left out of its files as a package's src/ is: served, never run)
function xfiles(base) {
  const f = files(base);
  for (const r of Object.keys(f.all)) if (/^test\//.test(r)) delete f.all[r];
  return f;
}
const hasX = fs.existsSync(xdir) && fs.statSync(xdir).isDirectory();
const xdirs = hasX ? fs.readdirSync(xdir, { withFileTypes: true }).filter(e => e.isDirectory() && !e.name.startsWith('.')).map(e => e.name).sort() : [];
const globals = {};
for (const name of xdirs) {
  const base = path.join(xdir, name), why = w => xleft.push(`left out extras/${name}/: ${w}`);
  if (!KEY.test(name)) { why('a key is a lower-case letter, then 1 to 30 lower-case letters, digits or -'); continue; }
  if (XRESERVED.has(name)) { why(`${name} is a word the shell keeps (${[...XRESERVED].join(', ')})`); continue; }
  let xj;
  try { xj = JSON.parse(fs.readFileSync(path.join(base, 'extra.json'), 'utf8').replace(/^﻿/, '')); } catch (e) { why(fs.existsSync(path.join(base, 'extra.json')) ? 'its extra.json is not JSON' : 'it has no extra.json'); continue; }
  if (!xj || typeof xj !== 'object' || Array.isArray(xj)) { why('its extra.json is not an object'); continue; }
  const miss = XNEED.filter(k => xj[k] === undefined), bad = Object.keys(xj).filter(k => !XFIELDS[k] || !XFIELDS[k](xj[k]));
  if (miss.length) { why(`extra.json lacks ${miss.join(', ')}`); continue; }
  if (bad.length) { why(`extra.json: ${bad.map(k => (XFIELDS[k] ? `${k} is wrong` : `${k} is not a field`)).join('; ')}`); continue; }
  if (xj.key !== undefined && xj.key !== name) { why(`extra.json's key is ${JSON.stringify(xj.key)}, not the folder's name`); continue; }
  if (xj.dev) {
    const no = ['controls', 'menu', 'room'].filter(k => xj[k] !== undefined).concat(xj.load === 'xr' ? ['load'] : []);
    if (no.length) { why(`a developer tool (dev: true) has no ${no.join(', ')}`); continue; }
    if (xj.global === undefined || xj.needs === undefined) { why(`a developer tool (dev: true) needs ${[xj.global === undefined && 'global', xj.needs === undefined && 'needs'].filter(Boolean).join(' and ')}`); continue; }
    if (xj.needs < DEV_SINCE) { why(`a developer tool (dev: true) needs a needs of ${DEV_SINCE} or more (an older shell does not know dev and would load it as a game)`); continue; }
    if (shellSets.has(xj.global)) { why(`global ${xj.global} is a HOST member the shell sets itself`); continue; }
    if (globals[xj.global]) { why(`global ${xj.global} is ${globals[xj.global]}'s (one extra a global: the first by key keeps it)`); continue; }
  } else if (xj.global !== undefined || xj.link !== undefined) { why('global and link are only for a developer tool (dev: true)'); continue; }
  const gone = [xj.entry, xj.sounds].filter(f => f && !fs.existsSync(path.join(base, f)));
  if (gone.length) { why(`extra.json names ${gone.join(' and ')}, not in the folder`); continue; }
  if (xj.dev) globals[xj.global] = name;
  const f = xfiles(base);
  for (const r of f.deep) console.log(`extras/${name}/${r} is not listed: at most 4 folders deep`);
  const fp = fingerprint(Object.entries(f.all).map(([p, v]) => p + ' ' + v).join('\n'));
  const bytes = Object.keys(f.all).reduce((n, r) => n + fs.statSync(path.join(base, r)).size, 0);
  xentries.push({ key: name, ...xj, fp, bytes, files: f.all });
}
xentries.sort((a, b) => (a.needs || 0) - (b.needs || 0) || (a.key < b.key ? -1 : 1));
for (const l of xleft) console.log(l);
const xtext = JSON.stringify({ api: XAPI, extras: xentries }, null, 2) + '\n';
const xhad = hasX ? (() => { try { return fs.readFileSync(xout, 'utf8'); } catch (e) { return null; } })() : xtext;
const xlist = xentries.map(e => e.key).join(', ') || 'none';
// (an entry of the index as it stands whose folder is gone: the shell leaves it out quietly, the scan names it)
const stale = (() => { try { return (JSON.parse(xhad).extras || []).map(e => e && e.key).filter(k => typeof k === 'string' && !xdirs.includes(k)); } catch (e) { return []; } })();

if (check) {
  console.log(had === text ? `packages/index.json is current (${entries.length} packages: ${list})` : 'packages/index.json is out of date: run node tools/packages/scan.mjs');
  if (hasX) console.log(xhad === xtext ? `extras/index.json is current (${xentries.length} extras: ${xlist})` : `extras/index.json is out of date${stale.length ? ` (it lists ${stale.join(', ')}, whose folder is gone)` : ''}: run node tools/packages/scan.mjs`);
  process.exit(had === text && xhad === xtext && !left.length && !xleft.length ? 0 : 1);
}
if (had !== text) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(out, text); }
console.log(`packages/index.json ${had === text ? 'is current' : 'written'} (${entries.length} packages: ${list})`);
if (hasX) {
  if (xhad !== xtext) fs.writeFileSync(xout, xtext);
  console.log(`extras/index.json ${xhad === xtext ? 'is current' : 'written'} (${xentries.length} extras: ${xlist})${stale.length ? `; ${stale.join(', ')} left out, its folder gone` : ''}`);
}
process.exit(left.length || xleft.length ? 1 : 0);
