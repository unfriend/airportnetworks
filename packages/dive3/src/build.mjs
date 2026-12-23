// All the way in 3 (dive3): its main.js, built as dive's (packages/dive/src/build.mjs) from the shared engine parts
// (tools/engine/), other stories' files pasted unchanged (REUSE and the uses of ORDER below) and the sets and engine files
// in this folder. The contract the sets keep is src/SPEC.md.
// The four shared modules (MODULES: PL, FORMS, D3, LENS) are each pasted in a scope of their own, so a helper's name in
// one never meets another's, a set's or the engine's: only the one name comes out. While src/sets/<name>.js is not there
// yet, src/stubs/<name>.js stands in for it (each part's builder brings its own file; nobody edits a stub but the spine's).
// src/stubs/stand.js, the stand-in levels' own tools, is pasted only while a set still asks for it.
// usage: node packages/dive3/src/build.mjs            -> writes packages/dive3/main.js
//        node packages/dive3/src/build.mjs --check    -> exits 1 if main.js is out of date, if the program the shell puts
//                                                        together is not the whole program, or if the data or the
//                                                        textures are over their limits (--sizes alone: prints them)
//        node packages/dive3/src/build.mjs --full <file> -> writes the whole program to <file> (- : the standard output)
//        node packages/dive3/src/build.mjs --harness  -> writes src/shots/bundle.js (the kit and everything main.js pastes
//                                                        before its engine) for src/harness.html and src/test-dive3.mjs;
//                                                        git-ignored
//        --out <file>: the whole program (with --harness the bundle) there instead
//        --stubs <a,b>: take these stubs even where the real file is there (for finding out whose fault it is)
//        --root <dir>: the app's folder, when this one is not inside it (a copy elsewhere)
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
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
  'blanket', 'inner', 'body', 'liver', 'cells', 'lobule', 'cell', 'nucleus', 'chromatin', 'helix', 'probe'];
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
const { build, use, useFile, buildFlags } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'story.mjs')).href);
buildFlags(here, args, { harness: { type: 'boolean', help: 'writes the set harness\'s bundle (src/shots/bundle.js), not main.js' }, sizes: { type: 'boolean', help: 'prints the data and texture sums and writes nothing' },
  out: { type: 'string', value: '<file>', separate: true, help: 'with --harness: the bundle there; without: the whole program there' }, stubs: { type: 'string', value: '<names>', separate: true, help: 'take these stubs though the real files are there' }, root: { type: 'string', value: '<dir>', separate: true, help: 'the app\'s folder' } });
const file = f => path.join(here, f), read = f => fs.readFileSync(file(f), 'utf8');
// (a file may be written to run in node too: its export line and the word export go)
const plain = t => t.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n?/m, '').replace(/^export (?=const |let |function |class )/gm, '').replace(/^export \{[^}]*\};?\n?/gm, '');

// ---- the data and the textures -----------------------------------------------------------------------------------------------
// The budget of src/SPEC.md, MB: target and limit a file; a third over a target is allowed only while the whole is under.
const DATA = { earth: [4.3, 5.7], city: [2.4, 3.2], park: [1.5, 2.0], person: [1.6, 2.1], blanket: [.55, .75], organs: [1.2, 1.6], tissue: [2.4, 3.2], cells: [.7, .9], cell: [1.4, 1.9], nucleus: [1.4, 1.9], dna: [1.1, 1.5] };
// TEX_ALL was 100 until 22 December 2026: SPEC.md section 9 says why it is 120. TEX_OWN: what is drawn at the load and in no file (the grain, the noise,
// the nucleus's own grain, the city's heights, the lobules' outlines, the red cells' ways). UNSENT: pictures of the files that no material names, so they never reach the card
// (nuc.*: the nucleus's grain is made of them); test H files holds both to what the sets really name
const DATA_ALL = [18, 24], TEX_ALL = 120, TEX_OWN = 11.7, UNSENT = ['cells.far', 'chrom.far', 'lob.far12', 'lob.far3', 'lob.far3n', 'nuc.chain', 'nuc.dot', 'nuc.felt', 'nuc.strand', 'person.far'];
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
      for (const [k, x] of Object.entries(h.maps || {})) if (!UNSENT.includes(k)) t += x.w * x.h * 4 * 4 / 3 / 1e6 * ((x.col || x.alpha ? 1 : 0) + (x.nrm ? 1 : 0));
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
const Z = sizes();
if (args.includes('--sizes')) { console.log(Z.rows.join('\n') + `${Z.rows.length ? '\n' : ''}data ${Z.mb.toFixed(1)} of ${DATA_ALL[0]} MB (limit ${DATA_ALL[1]}), textures ${Z.tex.toFixed(1)} of ${TEX_ALL} MB, ${TEX_OWN} of them made at the load; never sent: ${UNSENT.join(', ')}`); if (Z.msgs.length) fail(Z.msgs.join('\n')); process.exit(0); }

// ---- the program -------------------------------------------------------------------------------------------------------------
const stubs = [];
function module_(name) {
  const real = fs.existsSync(file(`sets/${name}.js`)) && !forced.includes(name), rel = real ? `sets/${name}.js` : `stubs/${name}.js`;
  if (!real) stubs.push(name);
  // (the places' tables, written by src/models/layout.mjs, in the same scope before them)
  const data = name === 'places' && real && fs.existsSync(file('sets/places-data.js')) ? plain(read('sets/places-data.js')).trimEnd() + '\n' : '';
  return `// ---- src/${rel}, in a scope of its own\nconst ${MODULES[name]} = (function () {\n${data}${plain(read(rel)).trimEnd()}\nreturn ${MODULES[name]};\n})();\n\n`;
}
const own = ORDER.filter(f => !f.includes('/') && f !== '+stand' && !MODULES[f]), ownText = own.map(f => plain(read(`sets/${f}.js`)).trimEnd() + '\n\n');
const stand = ownText.some(t => /\bst(?:Stand|Parts)\(/.test(t));
if (stand) stubs.push('stand');
const reuse = '// ================================================================= REUSE ==\n' +
  '// Other stories\' files, each pasted unchanged by src/build.mjs inside a function of its own, run once when first asked\n' +
  '// for: never edit them here.\nconst dOnce = f => { let v; return () => v || (v = f()); };\n' +
  REUSE.map(r => {
    const body = r.files.map(f => `// ---- ${useFile(f).rel}\n${plain(use(f)).trimEnd()}\n`).join('');
    return `// Generated at build time from ${r.files.map(f => useFile(f).rel).join(', ')}, unchanged: never edit it here.\nconst DUSE_${r.name} = dOnce(function () {\nconst SETS = {};\n${body}return ${r.give};\n});\n`;
  }).join('') + '\n';
const sets = reuse + ORDER.map(f => {
  if (f === '+stand') return stand ? plain(read('stubs/stand.js')).trimEnd() + '\n\n' : '';
  if (MODULES[f]) return module_(f);
  if (f.includes('/')) return `// ---- ${useFile(f).rel}, unchanged\n${plain(use(f)).trimEnd()}\n\n`;
  return ownText[own.indexOf(f)];
}).join('');
if (!args.includes('--check') || harness) console.log(stubs.length ? `stand-ins still in: ${stubs.join(', ')}` : 'no stand-in is left');
if (harness) {
  // the harness's bundle: the kit, then what main.js pastes before its engine (with SETS of its own)
  const kit = fs.readFileSync(path.join(root, 'tools', 'engine', 'kit.js'), 'utf8').replace("if (typeof module !== 'undefined') module.exports = { makeKit };\n", '')
    .replace(/^(\/\/.*\n)+/, '// Shared helpers for the 3D sets (the tour\'s kit): makeKit(THREE) returns K.\n');
  const out = outArg || file('shots/bundle.js');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `// src/build.mjs --harness: the kit and the sets, for src/harness.html (never committed)\n${kit}\nconst SETS = {}, D3_STUBS = ${JSON.stringify(stubs)};\n${sets}`);
  console.log(`wrote ${path.relative(root, out) || out} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
  process.exit(0);
}
if (Z.msgs.length) { if (args.includes('--check')) fail(Z.msgs.join('\n')); else console.log('note: ' + Z.msgs.join('\nnote: ')); }
// (--out without --harness: the whole program there, as --full)
const mine = args.filter((a, i) => !['--sizes', '--stubs'].includes(a) && args[i - 1] !== '--stubs');
build({ src: here, sets, args: outArg ? ['--full', outArg] : mine });
