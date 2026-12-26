// What a story's offline scripts (packages/<key>/src/models/ and src/data/: they make its data/ files) read of another story: its numbers, a
// data file, a script of its own (tools/engine/SPEC.md, "Taking another story's sets: uses", "Ties of the model scripts"). No build sees such a
// tie and nothing is rebuilt by it, but whoever changes or moves the other story's file should know. Each is named in the reading story's
// packages/<key>/src/ties.json; tools/engine/uses.mjs prints them, and its --check refuses one that is not named, or named and not true.
//   { "about": "..", "ties": [{ "file": "models/stack.mjs", "from": ["packages/nmd/src/sets/data.js"], "what": "<what is taken, in words>" }] }
// What several stories take from one is no tie to keep but a part to share: it belongs into tools/forms/.
// exports: TIES_FILE, scriptReads, tiesList, tieFaults, tiesOf
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { norm } from './hooks.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
export const TIES_FILE = 'ties.json';
const walk = d => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
const stories = root => fs.readdirSync(path.join(root, 'packages')).filter(k => fs.existsSync(path.join(root, 'packages', k, 'story.json'))).sort((a, b) => b.length - a.length);
// a Python line without its comment
const bare = l => { let q = null; for (let i = 0; i < l.length; i++) { const c = l[i]; if (c === '\\') i++; else if (q) { if (c === q) q = null; } else if (c === "'" || c === '"') q = c; else if (c === '#') return l.slice(0, i); } return l; };
const code = (f, t) => (f.endsWith('.py') ? t.replace(/"""[\s\S]*?"""|'''[\s\S]*?'''/g, m => m.replace(/[^\n]/g, '')).split('\n').map(bare).join('\n') : t.split('\n').map(l => norm(l)).join('\n'));
const joined = t => t.replace(/(['"])\s*,\s*(['"])/g, (m, a, b) => (a === b ? '/' : m));          // ('nmd', 'src', 'sets' of a path.join, as one path)
// every place the code of an offline script names another story's file or folder: [{ key, file, line, of, path }]; path: packages/<of>/.. as far as it is written out
export function scriptReads(root = ROOT) {
  const K = stories(root), out = [], re = new RegExp(`(?<![\\w.-])(${K.join('|')})/((?:src|data|models|audio)(?![\\w-])[\\w./-]*|main\\.js|story\\.json)`, 'g');
  for (const k of K) for (const d of ['models', 'data']) for (const f of walk(path.join(root, 'packages', k, 'src', d)).filter(f => /\.(mjs|js|py)$/.test(f))) {
    joined(code(f, fs.readFileSync(f, 'utf8'))).split('\n').forEach((l, i) => { for (const m of l.matchAll(re)) if (m[1] !== k) out.push({ key: k, file: path.relative(path.join(root, 'packages', k, 'src'), f).split(path.sep).join('/'), line: i + 1, of: m[1], path: `packages/${m[1]}/${m[2].replace(/\/$/, '')}` }); });
  }
  return out.sort((a, b) => (a.key + a.file < b.key + b.file ? -1 : a.key + a.file > b.key + b.file ? 1 : a.line - b.line));
}
// the ties as the stories name them: [{ key, file, from: [paths], what }], or { key, bad } for a list that cannot be read
export function tiesList(root = ROOT) {
  const out = [];
  for (const k of stories(root).sort()) {
    const f = path.join(root, 'packages', k, 'src', TIES_FILE); if (!fs.existsSync(f)) continue;
    try { for (const t of JSON.parse(fs.readFileSync(f, 'utf8')).ties) out.push({ key: k, file: t.file || '', from: [].concat(t.from || []), what: t.what || '' }); } catch (e) { out.push({ key: k, bad: `packages/${k}/src/${TIES_FILE} cannot be read: ${e.message}` }); }
  }
  return out;
}
// what is not in order, a line each: a read that is not named, a tie to a file that is gone, a tie its script no longer has
export function tieFaults(root = ROOT, L = tiesList(root)) {
  const bad = L.filter(t => t.bad).map(t => t.bad), T = L.filter(t => !t.bad), under = (a, b) => a === b || a.startsWith(b.replace(/\/?$/, '/')) || a.startsWith(b);
  for (const r of scriptReads(root)) if (!T.some(t => t.key === r.key && t.file === r.file && t.from.some(p => under(p, r.path) || under(r.path, p)))) bad.push(`packages/${r.key}/src/${r.file}:${r.line} reads ${r.path}, another story's: name it in packages/${r.key}/src/${TIES_FILE}, or share what it takes in tools/forms/`);
  for (const t of T) {
    const f = path.join(root, 'packages', t.key, 'src', t.file), name = `packages/${t.key}/src/${TIES_FILE}: ${t.file}`;
    if (!t.file || !fs.existsSync(f)) { bad.push(`${name} is not there`); continue; }
    if (!t.from.length || !t.what) bad.push(`${name}: a tie says from (what it reads) and what (in words)`);
    const text = joined(fs.readFileSync(f, 'utf8'));                                                   // (its comments too: a file it is given on its command line stands only there)
    for (const p of t.from) { if (!fs.existsSync(path.join(root, p))) bad.push(`${name} reads ${p}, which is not there`); else if (!text.includes(p.split('/').slice(1, 3).join('/'))) bad.push(`${name} no longer names ${p}: take the tie out`); }
  }
  return bad;
}
// the ties that read a file (a path from the root)
export const tiesOf = (file, root = ROOT) => { const f = String(file).split(path.sep).join('/').replace(/^\.\//, ''); return tiesList(root).filter(t => !t.bad && t.from.some(p => f === p || f.startsWith(p + '/'))); };
