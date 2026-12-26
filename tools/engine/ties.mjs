// What a story's offline scripts (they make its data/ files; no build runs them) read of another story: its numbers, a data file, a script of
// its own (tools/engine/SPEC.md, "Taking another story's sets: uses", "Ties of the model scripts"). No build sees such a tie and nothing is
// rebuilt by it, but whoever changes or moves the other story's file should know. Each is named in the reading story's
// packages/<key>/src/ties.json; tools/engine/uses.mjs prints them, and its --check refuses one that is not named, or named and not true.
//   { "about": "..", "ties": [{ "file": "models/stack.mjs", "from": ["packages/nmd/src/sets/data.js"], "what": "<what is taken, in words>" }] }
// from: each file, or the folder where the script takes a folder or puts the file's name together; "given": true: the script does not name it in
// its code, it is handed the path on its command line, and its first lines say so. What several stories take from one is a part to share: tools/forms/.
// Read: every .mjs, .cjs, .js, .py and .sh file of packages/<key>/src/, comments left out, but what a build reads (engine/, sets/, gen/, minis.js, build.mjs
// and the modules it names: uses.mjs answers for those), the pictures (shots/) and the tests (test-*.mjs: one that misses its file fails by itself).
// Found: a path to another story, whole or up to its folder (packages/topo, '../../../topo/data/a.bin', path.join(.., 'topo', 'src', ..)); a path whose
// story is worked out (packages/${k}, f'../../{k}/data/a.bin'): which story it is cannot be told, so it is refused until the key is written out, or named with
// "from": ["packages"]. Not found: a folder that comes in whole by another name (`${FROM}/data/a.bin`, sys.argv[1]: "given" names it by hand), a key alone
// ('topo') handed to a function that makes the path, a path inside a """text""" of Python.
// exports: TIES_FILE, buildFiles, offlineScripts, scriptReads, tiesList, tieFaults, tiesOf
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { norm } from './hooks.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
export const TIES_FILE = 'ties.json';
const slash = f => f.split(path.sep).join('/'), walk = d => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
const stories = root => fs.readdirSync(path.join(root, 'packages')).filter(k => fs.existsSync(path.join(root, 'packages', k, 'story.json'))).sort((a, b) => b.length - a.length);
// a build and the modules beside it that it names ('<name>.mjs', './<name>.mjs'): what uses.mjs looks through by itself
export function buildFiles(build) {
  const src = path.dirname(build), files = fs.existsSync(build) ? [build] : [];
  if (files.length) for (const m of fs.readFileSync(build, 'utf8').matchAll(/['"](?:\.\/)?([\w.-]+\.mjs)['"]/g)) { const f = path.join(src, m[1]); if (fs.existsSync(f) && !files.includes(f)) files.push(f); }
  return files;
}
// a story's offline scripts: the files this tool reads (the head says which)
export function offlineScripts(root, k) {
  const src = path.join(root, 'packages', k, 'src'), told = buildFiles(path.join(src, 'build.mjs'));
  return walk(src).filter(f => { const r = slash(path.relative(src, f)); return /\.(mjs|cjs|js|py|sh)$/.test(r) && !/^(engine|sets|gen|shots)\//.test(r) && r !== 'minis.js' && !/(^|\/)test-[^/]*$/.test(r) && !told.includes(f); });
}
// a line of Python, or of a shell script (there a # begins a comment only at a word's start), without its comment
const bare = (l, sh) => { let q = null; for (let i = 0; i < l.length; i++) { const c = l[i]; if (c === '\\') i++; else if (q) { if (c === q) q = null; } else if (c === "'" || c === '"') q = c; else if (c === '#' && (!sh || !i || /\s/.test(l[i - 1]))) return l.slice(0, i); } return l; };
const empty = m => m.replace(/[^\n]/g, '');
const code = (f, t) => (f.endsWith('.sh') ? t.split('\n').map(l => bare(l, true)) : f.endsWith('.py') ? t.replace(/"""[\s\S]*?"""|'''[\s\S]*?'''/g, empty).split('\n').map(l => bare(l)) : t.replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, empty).split('\n').map(l => norm(l))).join('\n');
// 'nmd', 'src', 'sets' of a path.join and '../' + 'nmd/data' as one path, each line where it was
const joined = t => t.replace(/(['"`])\s*(,|\+)\s*(['"`])/g, (m, a, s, b) => (a !== b ? m : (s === ',' ? '/' : '') + '\u0001'.repeat(m.split('\n').length - 1))).split('\n').flatMap(l => [l.replace(/\u0001/g, ''), ...Array(l.split('\u0001').length - 1).fill('')]);
const PART = '(?:src|data|models|audio)(?![\\w-])[\\w./-]*|main\\.js|story\\.json', VAR = '\\$?\\{[^{}]*\\}|\\$\\w+|%s';
const WORKED = [`(?<![\\w-])packages/(?:${VAR}|['"\`]\\s*\\+\\s*[A-Za-z_$])`, `(?<![\\w-])packages['"\`]\\s*,\\s*[A-Za-z_$]`, `(?:\\.\\./)+(?:${VAR}|['"\`]\\s*\\+\\s*[\\w.$]+\\s*\\+\\s*['"\`])/(?:${PART})`, `(?<=\\.\\./?)['"\`]\\s*,\\s*[A-Za-z_$][\\w.$]*\\s*,\\s*['"\`](?:${PART})`].map(r => new RegExp(r, 'g'));
// every place the code of an offline script names another story's file or folder: [{ key, file, line, path }]; path: packages/<story>/.. as far as it is
// written out, or 'packages' where the story itself is worked out (worked: the piece of code)
export function scriptReads(root = ROOT) {
  const K = stories(root), out = [], any = K.join('|');
  const known = new RegExp(`(?<![\\w.-])(${any})/(${PART})`, 'g'), folder = new RegExp(`(?<![\\w-])packages/(${any})(?![\\w-])/?([\\w./-]*)`, 'g'), up = new RegExp(`((?:\\.\\./)+)(${any})(?![\\w/-])`, 'g');
  for (const k of K) for (const f of offlineScripts(root, k)) {
    const file = slash(path.relative(path.join(root, 'packages', k, 'src'), f)), at = path.dirname(f);
    joined(code(f, fs.readFileSync(f, 'utf8'))).forEach((l, i) => {
      const got = new Set(), put = (of, p) => { if (of !== k) got.add(`packages/${of}${p ? '/' + p : ''}`.replace(/[./]+$/, '')); };
      for (const m of l.matchAll(known)) put(m[1], m[2]);
      for (const m of l.matchAll(folder)) put(m[1], m[2]);
      for (const m of l.matchAll(up)) { const p = path.resolve(at, m[1] + m[2]); if (!fs.existsSync(p) || p === path.join(path.resolve(root), 'packages', m[2])) put(m[2], ''); }     // (not a folder of its own that has a story's name)
      for (const p of got) if (![...got].some(q => q.startsWith(p + '/'))) out.push({ key: k, file, line: i + 1, path: p });
      for (const re of WORKED) for (const m of l.matchAll(re)) out.push({ key: k, file, line: i + 1, path: 'packages', worked: m[0].trim() });
    });
  }
  return out.sort((a, b) => (a.key + a.file < b.key + b.file ? -1 : a.key + a.file > b.key + b.file ? 1 : a.line - b.line));
}
// the ties as the stories name them: [{ key, file, from: [paths], what, given }], or { key, bad } for a list that cannot be read
export function tiesList(root = ROOT) {
  const out = [];
  for (const k of stories(root).sort()) {
    const f = path.join(root, 'packages', k, 'src', TIES_FILE); if (!fs.existsSync(f)) continue;
    try { for (const t of JSON.parse(fs.readFileSync(f, 'utf8')).ties) out.push({ key: k, file: t.file || '', from: [].concat(t.from || []), what: t.what || '', given: !!t.given }); } catch (e) { out.push({ key: k, bad: `packages/${k}/src/${TIES_FILE} cannot be read: ${e.message}` }); }
  }
  return out;
}
// what is not in order, a line each (each names a ties.json: all.mjs --check looks for that): a read that is not named, a tie to a file that is gone, a tie its
// script no longer has
export function tieFaults(root = ROOT, L = tiesList(root)) {
  const bad = L.filter(t => t.bad).map(t => t.bad), T = L.filter(t => !t.bad), R = scriptReads(root), inside = (p, t) => p === t || (t !== 'packages' && p.startsWith(t + '/'));
  for (const r of R) {
    const at = `packages/${r.key}/src/${r.file}:${r.line}`, list = `packages/${r.key}/src/${TIES_FILE}`, own = T.filter(t => t.key === r.key && t.file === r.file); if (own.some(t => t.from.some(p => inside(r.path, p)))) continue;
    if (r.worked) bad.push(`${at} works out which story it reads (${r.worked}), so it cannot be told: write the story's key out, or name it in ${list} with "from": ["packages"] and say in "what" which stories`);
    else if (own.some(t => t.from.some(p => p.startsWith(r.path + '/')))) bad.push(`${at} reads ${r.path}, a whole folder as far as it is written out, and ${list} names only a file in it: name the folder there, or write the file's name out here`);
    else bad.push(`${at} reads ${r.path}, another story's: name it in ${list}, or share what it takes in tools/forms/`);
  }
  for (const t of T) {
    const f = path.join(root, 'packages', t.key, 'src', t.file), name = `packages/${t.key}/src/${TIES_FILE}: ${t.file}`;
    if (!t.file || !fs.existsSync(f)) { bad.push(`${name} is not there`); continue; }
    if (!t.from.length || !t.what) bad.push(`${name}: a tie says from (what it reads) and what (in words)`);
    // (a path it is given stands only in its first lines: that far a comment counts, and only there)
    const text = t.given ? joined(fs.readFileSync(f, 'utf8')).join('\n') : '', said = p => [...text.matchAll(/(?<![\w-])packages\/[\w./-]+/g)].some(m => { const q = m[0].replace(/[./]+$/, ''); return q.split('/').length > 1 && (inside(p, q) || inside(q, p)); });
    for (const p of t.from) {
      if (!fs.existsSync(path.join(root, p))) bad.push(`${name} reads ${p}, which is not there`);
      else if (t.given ? !said(p) : !R.some(r => r.key === t.key && r.file === t.file && (inside(r.path, p) || inside(p, r.path)))) bad.push(`${name} no longer names ${p}${t.given ? '' : ' in its code'}: take the tie out${t.given ? ', or say in its first lines what it is given' : ' ("given": true where the path comes from its command line)'}`);
    }
  }
  return bad;
}
// the ties that read a file (a path from the root)
export const tiesOf = (file, root = ROOT) => { const f = slash(String(file)).replace(/^\.\//, ''); return tiesList(root).filter(t => !t.bad && t.from.some(p => f === p || f.startsWith(p + '/'))); };
