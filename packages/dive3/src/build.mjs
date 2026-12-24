// All the way in 3 (dive3): its main.js, built as dive's (packages/dive/src/build.mjs) from the shared engine parts
// (tools/engine/), other stories' files pasted unchanged (REUSE and the uses of ORDER below) and the sets and engine files
// in this folder. The contract the sets keep is src/SPEC.md.
// The four shared modules (MODULES: PL, FORMS, D3, LENS) are each pasted in a scope of their own, so a helper's name in
// one never meets another's, a set's or the engine's: only the one name comes out. While src/sets/<name>.js is not there
// yet, src/stubs/<name>.js stands in for it (each part's builder brings its own file; nobody edits a stub but the spine's).
// What a headset takes in is kept short (src/SPEC.md, section 7, "The program is written slim"): of dive's facts and map (SHARED) and
// of src/stubs/stand.js, the stand-in levels' own tools, only what something here names is pasted; the big plain tables (TABLES) go into data/<name>.bin
// (src/tables.mjs), which this build writes too; and main.js and the bundle carry no comments and no needless white space (tools/engine/slim.mjs).
// usage: node packages/dive3/src/build.mjs            -> writes packages/dive3/main.js
//        node packages/dive3/src/build.mjs --check    -> exits 1 if main.js is out of date, if the program the shell puts
//                                                        together is not the whole program, or if the data or the
//                                                        textures are over their limits (--sizes alone: prints them)
//        node packages/dive3/src/build.mjs --full <file> -> writes the whole program to <file> (- : the standard output)
//        node packages/dive3/src/build.mjs --harness  -> writes src/shots/bundle.js (the kit and everything main.js pastes
//                                                        before its engine) for src/harness.html and src/test-dive3.mjs;
//                                                        git-ignored
//        node packages/dive3/src/build.mjs --where <line> [<bundle>] -> where that line of the whole program (a browser's message names it), or
//                                                        of a bundle, comes from: src/sets/cell.js:88
//        --out <file>: the whole program (with --harness the bundle) there instead
//        --stubs <a,b>: take these stubs even where the real file is there (for finding out whose fault it is)
//        --root <dir>: the app's folder, when this one is not inside it (a copy elsewhere)
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), harness = args.includes('--harness');
const opt = n => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] || '' : null; };
const fail = m => { console.log(m); process.exit(1); };
if (args.includes('--out') && !opt('out')) fail('--out needs a file name');
const outArg = opt('out') ? path.resolve(opt('out')) : null, forced = (opt('stubs') || '').split(',').filter(Boolean);
// what is pasted, in this order: '<key>/<set>' another story's file, unchanged; MODULES in their scopes; the rest this
// folder's src/sets/<name>.js. The numbers and the chain first, then the places, the forms, the light and the lens, then
// the scale and the levels from the Earth down, and last the bench's probes.
const ORDER = ['dive/facts', 'dive/geodata', 'dive', 'places', 'forms', 'look', 'lens', '+stand', 'scale', 'globe', 'region', 'city', 'park', 'picnic',
  'blanket', 'inner', 'body', 'liver', 'cells', 'lobule', 'cell', 'nucleus', 'chromatin', 'helix', 'around', 'probe'];
const MODULES = { places: 'PL', forms: 'FORMS', look: 'D3', lens: 'LENS' };
// other stories' files a set may ask for (DUSE_<NAME>()), each pasted by path inside a function of its own, run once when
// first asked: the airports of the network story for the lights, dive's chromosome table's giver
const REUSE = [
  { name: 'LBI_WEB', files: ['lbi/web'], give: 'SETS' },
  { name: 'ZOOM_NUCLEUS', files: ['zoom/nucleus'], give: '{ ZN_MB, ZN_RADIAL, ZN_NOR, ZN_DIM, ZN_NAME }' },
];
let root = opt('root') !== null ? path.resolve(opt('root') || '.') : here;
while (!fs.existsSync(path.join(root, 'tools', 'engine', 'story.mjs'))) {
  const up = path.dirname(root);
  if (opt('root') !== null || up === root) fail('No tools/engine/story.mjs found: build inside the app\'s folder (or give it with --root <dir>).');
  root = up;
}
const eng = f => import(pathToFileURL(path.join(root, 'tools', 'engine', f)).href), { build, use, useFile, buildFlags } = await eng('story.mjs'), { slim, pick, names } = await eng('slim.mjs');
const { move } = await import('./tables.mjs');
buildFlags(here, args, { harness: { type: 'boolean', help: 'writes the set harness\'s bundle (src/shots/bundle.js), not main.js' }, sizes: { type: 'boolean', help: 'prints the data and texture sums and writes nothing' },
  out: { type: 'string', value: '<file>', separate: true, help: 'with --harness: the bundle there; without: the whole program there' }, stubs: { type: 'string', value: '<names>', separate: true, help: 'take these stubs though the real files are there' }, where: { type: 'string', value: '<line>', separate: true, help: 'which source line a line of the whole program is' }, root: { type: 'string', value: '<dir>', separate: true, help: 'the app\'s folder' } });
const file = f => path.join(here, f), read = f => fs.readFileSync(file(f), 'utf8');
// (a file may be written to run in node too: its export line and the word export go)
const plain = t => t.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n?/m, '').replace(/^export (?=const |let |function |class )/gm, '').replace(/^export \{[^}]*\};?\n?/gm, '');

// ---- what goes into the program, and what does not ---------------------------------------------------------------------------
// tables: a file `const NAME = { .. };` in src/sets/ whose big lists go into data/<name>.bin; NAME is read as ever, once the files are in (FORMS.table)
const TABLES = { places: 'sets/places-data.js' };
const tabled = n => fs.existsSync(file(TABLES[n])) && ['places', 'forms'].every(m => fs.existsSync(file(`sets/${m}.js`)) && !forced.includes(m));
// the shared files of which only what is named here is pasted; an entry of GEO (dive's map of the world) only where something says GEO.<entry>
const SHARED = ['dive/facts', 'dive/geodata'];
// changed as they are pasted: [the file, its text, the text instead]. The number format is by hand (diveNum, sets/dive.js, says why)
const EDITS = [['dive/facts', "const fmt = n => Math.round(n).toLocaleString('en-GB');", "const fmt = n => String(Math.round(n)).replace(/\\B(?=(?:\\d{3})+$)/g, ',');"]];
const edited = (f, t) => EDITS.filter(e => e[0] === f).reduce((s, [, a, b]) => { if (s.split(a).length !== 2) fail(`${useFile(f).rel} no longer has the line this build changes (EDITS): ${a}`); return s.replace(a, () => b); }, t);

// ---- the data and the textures -----------------------------------------------------------------------------------------------
// The budget of src/SPEC.md, MB: target and limit a file; a third over a target is allowed only while the whole is under.
const DATA = { earth: [4.3, 5.7], city: [2.4, 3.2], park: [1.7, 2.6], person: [1.6, 2.1], blanket: [.55, .75], organs: [1.2, 1.6], tissue: [2.4, 3.2], cells: [.7, .9], cell: [1.4, 1.9], nucleus: [1.4, 1.9], dna: [1.1, 1.5], around: [.8, .9] };
// TEX_ALL was 100 until 22 December 2026: SPEC.md section 9 says why it is 120. TEX_OWN: what is drawn at the load and in no file (the grain, the noise,
// the nucleus's own grain, the city's heights, the lobules' outlines, the red cells' ways). UNSENT: pictures of the files that no material names, so they never reach the card as pictures of their own (the wool's three are the smaller copies of the fourth)
// (nuc.*: the nucleus's grain is made of them); test H files holds both to what the sets really name
const DATA_ALL = [18, 24], TEX_ALL = 120, TEX_OWN = 9.4, UNSENT = ['blanket.wool.1', 'blanket.wool.2', 'blanket.wool.3', 'cells.far', 'chrom.far', 'lob.far12', 'lob.far3', 'lob.far3n', 'nuc.clumpsA', 'nuc.clumpsB', 'nuc.cover', 'nuc.map', 'person.far'];
function sizes() {
  const dir = path.join(here, '..', 'data'), msgs = [], rows = [];
  let mb = 0, tex = TEX_OWN;
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter(x => x.endsWith('.bin')).sort() : []) {
    const name = f.slice(0, -4), b = fs.readFileSync(path.join(dir, f)), m = b.length / 1e6;
    let t = 0, st = 0;
    try {
      const u = b[0] === 0x1f && b[1] === 0x8b ? zlib.gunzipSync(b) : b;
      if (u.toString('latin1', 0, 4) !== 'D3F1') throw new Error('no D3F1 at its start');
      const h = JSON.parse(u.toString('utf8', 8, 8 + u.readUInt32LE(4)));
      st = +((h.stats || {}).standIn || 0);
      for (const [k, x] of Object.entries(h.maps || {})) if (!UNSENT.includes(k)) t += x.w * x.h * (/\.r$/.test(k) ? 1 : 4) * 4 / 3 / 1e6 * ((x.col || x.alpha ? 1 : 0) + (x.nrm ? 1 : 0));
    } catch (e) { msgs.push(`data/${f}: ${e.message}`); }
    // (a stand-in is committed small: it counts as the target its real file is held to, or the sum would say nothing)
    mb += st && DATA[name] ? DATA[name][0] : m;
    tex += t; rows.push(`${name} ${st && DATA[name] ? `${DATA[name][0]} MB planned (a stand-in, ${m.toFixed(2)})` : `${m.toFixed(2)} MB`}${t ? `, textures ${t.toFixed(1)}` : ''}`);
    if (DATA[name] && m > DATA[name][1]) msgs.push(`data/${f} is ${m.toFixed(2)} MB, its limit ${DATA[name][1]}`);
  }
  if (mb > DATA_ALL[1]) msgs.push(`the data is ${mb.toFixed(1)} MB, the limit ${DATA_ALL[1]}`);
  if (tex > TEX_ALL) msgs.push(`the textures are ${tex.toFixed(1)} MB with their mipmaps, the limit ${TEX_ALL}`);
  return { mb, tex, rows, msgs };
}
// (the tables' files first: they count too)
const TAB = {}; for (const [n, f] of Object.entries(TABLES)) if (tabled(n)) TAB[n] = move(plain(read(f)), n);
const tabFile = n => path.join(here, '..', 'data', n + '.bin'), tabOld = n => { try { return zlib.gunzipSync(fs.readFileSync(tabFile(n))); } catch (e) { return null; } };
const tabBad = () => Object.keys(TAB).filter(n => { const o = tabOld(n); return !o || !o.equals(TAB[n].raw); });   // (the bytes before gzip: another node may press them another way)
// (whole or not at all: several tools may build at once)
function tabWrite() { for (const n of tabBad()) { const d = zlib.gzipSync(TAB[n].raw, { level: 9 }), f = tabFile(n), tmp = `${f}.${process.pid}.new`; d[9] = 255; fs.writeFileSync(tmp, d); fs.renameSync(tmp, f); console.log(`wrote data/${n}.bin (${(d.length / 1024).toFixed(0)} KB: ${TAB[n].moved.join(' ')}); then node tools/packages/scan.mjs`); } }
if (!['--check', '--sizes', '--uses', '--where', '--full'].some(f => args.includes(f)) && !(outArg && !harness)) tabWrite();
const Z = sizes();
if (args.includes('--sizes')) { console.log(Z.rows.join('\n') + `${Z.rows.length ? '\n' : ''}data ${Z.mb.toFixed(1)} of ${DATA_ALL[0]} MB (limit ${DATA_ALL[1]}), textures ${Z.tex.toFixed(1)} of ${TEX_ALL} MB, ${TEX_OWN} of them made at the load; never sent: ${UNSENT.join(', ')}`); if (Z.msgs.length) fail(Z.msgs.join('\n')); process.exit(0); }

// ---- the program -------------------------------------------------------------------------------------------------------------
const stubs = [];
function module_(name) {
  const real = fs.existsSync(file(`sets/${name}.js`)) && !forced.includes(name), rel = real ? `sets/${name}.js` : `stubs/${name}.js`;
  if (!real) stubs.push(name);
  // (the places' tables, written by src/models/layout.mjs, in the same scope before them)
  const data = name === 'places' && real && fs.existsSync(file('sets/places-data.js')) ? (TAB.places ? TAB.places.program : plain(read('sets/places-data.js'))).trimEnd() + '\n' : '';
  return `// ---- src/${rel}, in a scope of its own\nconst ${MODULES[name]} = (function () {\n${data}${plain(read(rel)).trimEnd()}\nreturn ${MODULES[name]};\n})();\n\n`;
}
const own = ORDER.filter(f => !f.includes('/') && f !== '+stand' && !MODULES[f]), ownText = own.map(f => plain(read(`sets/${f}.js`)).trimEnd() + '\n\n');
if (ownText.some(t => /\bst(?:Stand|Parts)\(/.test(t))) stubs.push('stand');
const ENGS = fs.readdirSync(file('engine')).filter(f => f.endsWith('.js')).sort(), ENG = ENGS.map(f => read('engine/' + f)).join('\n'), MOD = Object.fromEntries(Object.keys(MODULES).map(m => [m, module_(m)]));
// (what everything but the shared files and stand.js names; GEO's entries as they are asked for)
const all = [...ownText, ENG, ...Object.values(MOD)], asked = new Set(all.flatMap(t => [...names(t)])), code = t => slim(t.replace(/^\/\/(?:#|@@).*$/gm, ''));
const left = [], some = (t, more = [], o) => { const r = pick(t, new Set([...asked, ...more]), o); left.push(...r.left); return r.text; };
const stand = some(plain(read('stubs/stand.js')).trimEnd() + '\n\n');
const geo = new Set([...[stand, ...all].flatMap(t => [...code(t).matchAll(/\bGEO\.(\w+)/g)].map(m => m[1])), 'ref']);   // (ref: geoLocal's)
const shared = Object.fromEntries(SHARED.map(f => [f, some(edited(f, plain(use(f)).trimEnd() + '\n\n'), names(stand), { fields: { GEO: k => geo.has(k) } })]));
// (another story's file only while a set asks for it)
const reused = REUSE.filter(r => asked.has('DUSE_' + r.name)), reuse = !reused.length ? '' : '// ================================================================= REUSE ==\n' +
  '// Other stories\' files, each pasted unchanged by src/build.mjs inside a function of its own, run once when first asked\n' +
  '// for: never edit them here.\nconst dOnce = f => { let v; return () => v || (v = f()); };\n' +
  reused.map(r => {
    const body = r.files.map(f => `// ---- ${useFile(f).rel}\n${plain(use(f)).trimEnd()}\n`).join('');
    return `// Generated at build time from ${r.files.map(f => useFile(f).rel).join(', ')}, unchanged: never edit it here.\nconst DUSE_${r.name} = dOnce(function () {\nconst SETS = {};\n${body}return ${r.give};\n});\n`;
  }).join('') + '\n';
// (the notice that stays in the built file, on one line of its own: slim.mjs keeps it)
const CREDIT = '// The light and the lens follow methods of Cloud Forest by Robin Witzner (MIT), written anew: LICENSE-cloud-forest.txt beside this file\n';
const sets = CREDIT + reuse + ORDER.map(f => {
  if (f === '+stand') return stand;
  if (MODULES[f]) return MOD[f];
  if (shared[f]) return `// ---- ${useFile(f).rel}, what is named here of it\n${shared[f]}`;
  if (f.includes('/')) return `// ---- ${useFile(f).rel}, unchanged\n${plain(use(f)).trimEnd()}\n\n`;
  return ownText[own.indexOf(f)];
}).join('');
if ((!args.includes('--check') || harness) && !args.includes('--uses') && opt('where') === null && opt('full') !== '-') console.log((stubs.length ? `stand-ins still in: ${stubs.join(', ')}` : 'no stand-in is left') + (left.length ? `; not pasted, since nothing names it: ${left.length > 8 ? `${left.length} names of ${SHARED.join(', ')} and stubs/stand.js` : left.join(' ')}` : ''));
if (opt('where') !== null) {
  // where a line of what runs comes from: looked up by its text, so a line that is written alike in two places names both
  const n = +opt('where'), b = args[args.indexOf('--where') + 2]; if (!(n > 0)) fail('--where needs the number of a line');
  const text = b && !b.startsWith('--') ? fs.readFileSync(path.resolve(b), 'utf8') : execFileSync(process.execPath, [fileURLToPath(import.meta.url), '--full', '-', '--root', root], { encoding: 'utf8', maxBuffer: 1 << 28 }).replace(/^.*?(?=\/\/ |HOST\.register)/s, '');
  const all = text.split('\n'); let k = Math.min(n, all.length) - 1; while (k > 0 && all[k].trim().length < 12) k--;   // (a lone bracket: the last line before it that says something)
  const l = all[k].trim(), hits = [], near = (show, t) => t.split('\n').forEach((x, i) => { if (x.trim() === l) hits.push(`${show}:${i + 1}`); });
  const look = (show, t) => { const s = slim(t, { where: true }); s.text.split('\n').forEach((x, i) => { if (x.trim() === l) hits.push(show(s.lines[i] + 1)); }); };
  {
    for (const f of [...ORDER.filter(f => !f.includes('/') && f !== '+stand'), '+stand']) { const r = f === '+stand' ? 'stubs/stand.js' : fs.existsSync(file(`sets/${f}.js`)) && !forced.includes(f) ? `sets/${f}.js` : `stubs/${f}.js`; look(k => `src/${r}:${k}`, read(r)); }
    for (const f of SHARED) look(k => `${useFile(f).rel}:${k}`, fs.readFileSync(path.join(root, useFile(f).rel), 'utf8'));
    look(k => { let i = 0; for (const f of ENGS) { const m = read('engine/' + f).split('\n').length; if (k <= m) return `src/engine/${f}:${k}`; k -= m; i++; } return 'src/engine'; }, ENG);
    for (const f of fs.readdirSync(path.join(root, 'tools', 'engine')).filter(f => /^(?:e\d.*|kit)\.js$/.test(f))) near(`tools/engine/${f}`, fs.readFileSync(path.join(root, 'tools', 'engine', f), 'utf8'));
  }
  console.log(`${k < n - 1 ? `(${n - 1 - k} lines before it) ` : ''}${l.slice(0, 160)}\n${hits.length ? hits.join('\n') : 'found nowhere as it stands: a line of a changed or generated part (TABLES, EDITS)'}`); process.exit(hits.length ? 0 : 1);
}
if (harness) {
  // the harness's bundle: the kit, then what main.js pastes before its engine (with SETS of its own)
  const kit = fs.readFileSync(path.join(root, 'tools', 'engine', 'kit.js'), 'utf8').replace("if (typeof module !== 'undefined') module.exports = { makeKit };\n", '')
    .replace(/^(\/\/.*\n)+/, '// Shared helpers for the 3D sets (the tour\'s kit): makeKit(THREE) returns K.\n');
  const out = outArg || file('shots/bundle.js');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `// src/build.mjs --harness: the kit and the sets, for src/harness.html (never committed)\n${kit}\nconst SETS = {}, D3_STUBS = ${JSON.stringify(stubs)};\n${slim(sets)}`);
  console.log(`wrote ${path.relative(root, out) || out} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
  process.exit(0);
}
if (Z.msgs.length) { if (args.includes('--check')) fail(Z.msgs.join('\n')); else console.log('note: ' + Z.msgs.join('\nnote: ')); }
// (--out without --harness: the whole program there, as --full)
const mine = args.filter((a, i) => !['--sizes', '--stubs'].includes(a) && args[i - 1] !== '--stubs');
{
  const n = tabBad(); if (args.includes('--check') && n.length) fail(`${n.map(x => `packages/dive3/data/${x}.bin`).join(' ')} is not what src/${n.map(x => TABLES[x]).join(' src/')} makes: run node packages/dive3/src/build.mjs`);
}
build({ src: here, sets, args: outArg ? ['--full', outArg] : mine, slim: true });
