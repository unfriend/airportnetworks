// Writes the wings, packages/inside/wings/<name>.js: each a small program of its own, the sets of one branch (another story's, taken as they are, or ours) in a scope of their own, which the story
// fetches when the view goes there (sets/wings.js). What a description says (src/wings/<name>.mjs, export default { ... }): src/SPEC.md, section 9.3. src/build.mjs calls it; --check says what is out of step.
//   const W = await wingsOf({ here, root });   W.table   the text the story reads: which wings there are, their sets' widths, their files;   W.files   Map: name -> text
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';
// what the story hands a wing (sets/wings.js, wingGives): of these a wing's program takes the names it uses
export const GIVES = ['K', 'FX', 'FXK', 'THREE', 'HOST', 'GL', 'XR', 'APP', 'KEY', 'T', 'TEXT', 'FITS', 'ROOT', 'VIEW', 'TURN', 'late', 'late8', 'inSlices', 'bitsOf', 'inTurn', 'LENS', 'LOOK', 'D2R', 'clamp', 'smooth', 'makeKit', 'tagsOf', 'NETMAP', 'NETKIT', 'NETPROT', 'NETSHOW', 'NETSAY', 'NETDATA', 'netMapSet', 'netCellsSet', 'netSmallSet', 'PORTER', 'fetch', 'createImageBitmap'];
export const HOSTS = ['pkgUrl', 'session', 'bench'];
const PLAIN = new Set(['STORY', 'pkgMeta',   // (in MODELS: the twins', which a wing has none of)
  ...Object.getOwnPropertyNames(globalThis), 'window', 'document', 'navigator', 'location', 'localStorage', 'innerWidth', 'innerHeight', 'matchMedia', 'devicePixelRatio', 'createImageBitmap', 'Worker', 'Image', 'ImageData', 'OffscreenCanvas', 'DecompressionStream', 'requestAnimationFrame', 'getComputedStyle', 'self', 'postMessage', 'onmessage', 'importScripts', 'undefined', 'arguments', 'NaN', 'Infinity']);
export async function wingsOf({ here, root, only = null }) {
  const eng = f => import(pathToFileURL(path.join(root, 'tools', 'engine', f)).href), [{ use, refs }, { slim }, { slices }, { parts }, { topLevel }] = await Promise.all(['story.mjs', 'slim.mjs', 'slices.mjs', 'parts.mjs', 'groups.mjs'].map(eng));
  const dir = path.join(here, 'wings'), stop = m => { console.log('src/wings/' + m); process.exit(1); }, plain = t => t.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n?/m, '').trimEnd() + '\n\n', HEAD = parts('e1_head'), out = new Map(), list = {};
  // (a description is known by its export; the folder may hold a builder's tools too)
  const names = fs.readdirSync(dir).filter(f => f.endsWith('.mjs') && /^export default \{/m.test(fs.readFileSync(path.join(dir, f), 'utf8'))).map(f => f.slice(0, -4)).filter(n => !only || only.includes(n)).sort();
  for (const name of names) {
    const D = (await import(pathToFileURL(path.join(dir, name + '.mjs')).href)).default, giver = D.giver || 'inside', seen = new Set(), no = m => stop(`${name}.mjs: ${m}`);
    const read = f => (f.startsWith('own:') ? fs.readFileSync(path.join(here, 'sets', f.slice(4) + '.js'), 'utf8') : f.startsWith('wing:') ? fs.readFileSync(path.join(dir, f.slice(5) + '.js'), 'utf8') : use(f.includes('/') ? f : giver + '/' + f));
    const edited = (f, t) => (D.edits || []).filter(e => e[0] === f).reduce((s, e) => { seen.add(e); const n = s.split(e[1]).length - 1; if (n !== 1) no(`the text of its edit stands ${n} times in ${f}, not once: ${e[1].slice(0, 90)}`); return s.replace(e[1], () => e[2]); }, t);
    // (/*cut*/ SETS.heart(K): another set made inside this one goes a little at a time too. The tool's own mark knows plain names only, and hers was made in one go: 34 to 76 ms of the heart on a Quest 3, 20 to 32 of a motor)
    // (/*cut*/ FLESH.rods(K, ..): the same of a maker of ours that stands in another file of the wing and carries the mark itself)
    // (Math.max(4, ms || 8): a giver's own least for a turn, meant for a load behind a card; beside a running picture the turn is what it is)
    const cut = (f, t) => { t = t.replace(/\/\*cut\*\/ (SETS\.\w+)\(K\)/g, '(yield* $1.bits(K))').replace(/\/\*cut\*\/ ((?:FLESH|HT|MU|BR|g\.userData)(?:\.\w+)+)\(/g, 'yield* $1.bits(').replace(/Math\.max\(4, ms \|\| 8\)/g, '(ms || 8)'); try { return slim(slices(t, { loops: true })); } catch (e) { if (!/returns from inside a loop/.test(e.message)) return no(`${f}: ${e.message}`); } return slim(slices(t, {})); };   // (loops: each a small function of its own, which the browser compiles by itself)
    // (cuts: { <file>: [names] }: functions inside that file's sets that take long, made a little at a time like the sets themselves, wherever the set calls them by their names: tools/engine/slices.mjs, its mark)
    const marked = (f, t) => ((D.cuts || {})[f] || []).reduce((s, n) => { let k = 0; const o = s.replace(new RegExp(`(\\bfunction ${n} ?\\()|(\\b${n} = )(?:(\\w+)|(\\([^()]*\\))) => \\{`), (a, fn, name, one, more) => { k++; return fn ? '/*cut*/ ' + fn : `${name}/*cut*/ ${one ? `(${one})` : more} => {`; }); if (!k) no(`cuts names ${n} in ${f}, and no function of that name stands there`); return o; }, t);
    let body = '', tail = '';
    if (D.program) body = edited('program', await D.program({ root, here, read: f => plain(read(f)), slim }));
    for (const f of D.files || []) body += cut(f, marked(f, edited(f, plain(read(f)))));
    for (const e of D.edits || []) if (!seen.has(e)) no(`an edit of ${e[0]}, which is not among its files`);
    const has = n => new RegExp(`^(?:const|let|function\\*?|class|var) ${n}\\b`, 'm').test(body), json = v => JSON.stringify(v);
    // what the giver's story does at a second of its own: the params its sets read, as its timeline gives them
    let tracks = {}; const tl = path.join(root, 'packages', giver, 'src', 'timeline.json');
    if (D.giver && D.sets && fs.existsSync(tl)) { const J = JSON.parse(fs.readFileSync(tl, 'utf8')), read_ = new Set([...body.matchAll(/\bS\.(\w+)/g)].map(m => m[1])); for (const k of read_) if (k !== 'trip_at' && J.start[k] !== undefined) tracks[k] = [J.start[k], ...J.ev.filter(e => e.what === 'ramp' && e.on === k).map(e => [e.t, e.dur, e.from, e.to])]; }
    if (D.sets) {
      if (!has('TRIP')) tail += 'const TRIP = wayPath([[0, [0, 0, 0], 1, wayPath.ground(0)], [1, [0, 0, 0], 1, wayPath.ground(0)]], { far: 40 });\n';
      const site = typeof D.site === 'string' ? D.site : json(D.site || [0, 0, 0]);
      tail += `const WING_D = { sets: ${json(D.sets)}, tracks: ${json(tracks)}, site: ${site}, turn: ${json(D.turn || [0, 0, 0, 1])}, unit: ${D.unit || 1}, params: ${D.params ? D.params.toString().replace(/^(?:async )?params\s*\(/, 'function (') : 'null'} };\n` + slim(fs.readFileSync(path.join(here, 'wing.js'), 'utf8'));
    }
    // (a wing's own TRIP must stand before the sets that read it)
    const own = tail.startsWith('const TRIP') ? tail.slice(0, tail.indexOf('\n') + 1) : ''; body = own + body; tail = tail.slice(own.length);
    let head = ''; const lib = new Set(), known = t => new Set(topLevel(t).map(d => d.name));
    const at = f => `const pkgUrl = f => HOST.pkgUrl('${giver}', f);\n`; if (/\bpkgUrl\b/.test(body) || /\bMODELS\b/.test(body)) head = at();
    // the names it reads and does not say: the story's, or a part of the engine's head (its own copy: MODELS keeps this wing's files, wayPath this wing's way)
    for (let more = true; more;) {
      more = false; const all = head + body + tail, say = known(all);
      for (const n of refs(all)) { if (say.has(n) || PLAIN.has(n) || GIVES.includes(n) || lib.has(n)) continue; if (n === 'SETS' || n === 'MARK' || n === 'STOPS') { head = `const ${n} = {};\n` + head; more = true; lib.add(n); break; } if (HEAD.has(n)) { let t = HEAD.get(n) + '\n'; if (n === 'MODELS') { const a = 'return { open, twins,'; if (t.split(a).length !== 2) no('MODELS gives back other things than it did: ' + a); t = t.replace(a, "return { hand: (n, v) => { AW.got.set(n, v); }, open: names => { for (const n of names) if (!files[n]) files[n] = PORTER.read(pkgUrl('data/' + n + '.bin'), `the models of '${n}'`, true); }, twins,"); } head += slim(t); lib.add(n); more = true; break; } }
    }
    const all = head + body + tail, say = known(all), free = [...refs(all)].filter(n => !say.has(n)), miss = free.filter(n => !PLAIN.has(n) && !GIVES.includes(n) && !(D.allow || []).includes(n)); if (miss.length) no(`its program reads what nothing gives it: ${miss.join(' ')}`);
    { const h = [...new Set([...all.matchAll(/\bHOST\.(\w+)/g)].map(m => m[1]))].filter(n => !HOSTS.includes(n)); if (h.length) no(`of HOST a wing has only ${HOSTS.join(', ')} (sets/wings.js), and it uses ${h.join(' ')}`); }
    const take = free.filter(n => GIVES.includes(n)).sort(), gives = D.gives || 'WING', text = `${D.eager ? '//# allFunctionsCalledOnLoad\n' : ''}// Written by packages/inside/src/build.mjs from src/wings/${name}.mjs${D.giver ? ` and packages/${D.giver}/src, whose sets it takes as they are` : ''}: never edited by hand\ndocument.dispatchEvent(new CustomEvent('inside-wing', { detail: { name: '${name}', make: (function* (O) {\n'use strict';\nconst { ${take.join(', ')} } = O;\n${rests(all.trimEnd(), topLevel)}\nyield;\nreturn ${gives};\n}) } }));\n`;
    try { new vm.Script(text, { filename: name }); } catch (e) { const l = (/:(\d+)/.exec(e.stack || '') || [])[1]; no(`does not compile: ${e.message} (${l ? text.split('\n')[l - 1].slice(0, 160) : ''})`); }
    // (eager: the browser reads every function of the file through while it loads, beside the page, and not each at its first call: a set of a hundred lines held the page up for that before its first statement)
    // which data files its sets wait for, read from their preps where the description does not say
    for (const k of D.twin || []) if (!D.sets || !D.sets[k]) no(`twin names the set ${k}, which it does not have`);
    // (hand: what a twin of the wing worked out, sets/wings.js twinOf)
    const files = D.data || [...new Set([...body.matchAll(/MODELS\.prep\('([^']+)'/g)].flatMap(m => m[1].split(' ')))]; for (const f of files) if (!fs.existsSync(path.join(root, 'packages', giver, 'data', f + '.bin'))) no(`packages/${giver}/data/${f}.bin is missing`);
    out.set(name, text); list[name] = { organ: D.organ || '', place: D.place || '', giver, files, sets: Object.fromEntries(Object.entries(D.sets || D.widths || {}).map(([k, s]) => [k, { lw: s.lw, ...(s.fork ? { fork: s.fork } : {}), ...(s.net ? { net: true } : {}), ...(s.after ? { after: s.after } : {}) }])), ...(D.program ? { whole: true } : {}), ...(D.twin ? { twin: D.twin } : {}) };
  }
  return { files: out, table: `// what the wings hold (src/wings.mjs, from src/wings/<name>.mjs): their sets' widths, and the giver whose data they read\nconst WING_LIST = ${JSON.stringify(list)};\n` };
}
// a wing's program is put together a turn at a time (sets/wings.js): a rest before everything it works out for good, and before each helper that does so as it is made (HT.net = (() => {). All of the liver's in one held a headset's picture up for a third of a second
function rests(t, topLevel) {
  const L = t.split('\n'), at = new Set(topLevel(t).map(d => d.line)); let n = 0;
  return L.map((l, i) => { if (/^[A-Z]\w*(?:\.\w+)+ ?= ?\(\(\) ?=> ?\{/.test(l)) return 'yield;' + l; if (!at.has(i + 1) || !/^(?:const|let|var) /.test(l) || /^(?:const|let|var) [\w$]+ ?= ?(?:async )?(?:function\b|\([^()]*\) ?=>|[\w$]+ ?=>|[-\d.'"]+[^\n]{0,60}$)/.test(l)) return l; n++; return 'yield;' + l; }).join('\n');
}
// written beside main.js, or looked at
export function writeWings(here, W, check) {
  const dir = path.join(here, '..', 'wings'), bad = []; if (!check) fs.mkdirSync(dir, { recursive: true });
  for (const [n, t] of W.files) { const f = path.join(dir, n + '.js'), old = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; if (old === t) continue; if (check) bad.push(`packages/inside/wings/${n}.js`); else { fs.writeFileSync(f, t); console.log(`wrote packages/inside/wings/${n}.js (${(t.length / 1024).toFixed(0)} KB)`); } }
  return bad;
}
